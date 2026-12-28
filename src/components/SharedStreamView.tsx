import { useEffect, useState } from 'react';
import { Loader2, Radio } from 'lucide-react';
import type { Peer as PeerType } from 'peerjs';
import { Channel, categoryOf } from '../data/channels';
import { formatHash } from '../hooks/useHashRoute';
import { BroadcastMessage, PEER_PREFIX, SharedMeta } from '../hooks/useBroadcast';
import { ChannelPlayer } from './ChannelPlayer';
import { ChannelAvatar } from './StreamBits';

type Phase = 'connecting' | 'live' | 'not-found' | 'ended' | 'blocked';

const GIVE_UP_MS = 20_000;

/** Someone else's stream, opened from a shared link (#/s/<code>). */
export function SharedStreamView({ code }: { code: string }) {
  const [phase, setPhase] = useState<Phase>('connecting');
  const [meta, setMeta] = useState<SharedMeta | null>(null);
  const [remote, setRemote] = useState<MediaStream | null>(null);

  useEffect(() => {
    let cancelled = false;
    let peer: PeerType | null = null;
    setPhase('connecting');
    setMeta(null);
    setRemote(null);

    const giveUp = window.setTimeout(() => {
      setPhase((p) => (p === 'connecting' ? 'not-found' : p));
    }, GIVE_UP_MS);

    import('peerjs').then(({ Peer }) => {
      if (cancelled) return;
      peer = new Peer();

      peer.on('open', () => {
        const conn = peer!.connect(PEER_PREFIX + code, { reliable: true });
        conn.on('data', (raw) => {
          const msg = raw as BroadcastMessage;
          if (msg.type === 'meta') {
            setMeta(msg.meta);
            setPhase((p) => (p === 'connecting' ? 'live' : p));
          } else if (msg.type === 'end') {
            setPhase('ended');
            setRemote(null);
          }
        });
        conn.on('close', () => {
          setPhase((p) => (p === 'live' ? 'ended' : p));
          setRemote(null);
        });
      });

      peer.on('call', (call) => {
        call.answer();
        call.on('stream', (stream) => setRemote(stream));
        call.on('close', () => setRemote((r) => (r && call.remoteStream === r ? null : r)));
        call.peerConnection?.addEventListener('iceconnectionstatechange', () => {
          if (call.peerConnection.iceConnectionState === 'failed') setPhase('blocked');
        });
      });

      peer.on('error', (err) => {
        if (err.type === 'peer-unavailable') setPhase('not-found');
        else if (err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error') setPhase('blocked');
      });
    });

    return () => {
      cancelled = true;
      window.clearTimeout(giveUp);
      peer?.destroy();
    };
  }, [code]);

  const channel: Channel | null = meta
    ? {
        id: `shared-${code}`,
        name: meta.name,
        sport: meta.sport,
        color: meta.color,
        bio: '',
        followers: 0,
        language: meta.language,
        location: '',
        live: {
          title: meta.title,
          viewers: meta.viewers,
          startedAt: meta.startedAt,
          tags: [],
          scoreboard: meta.scoreboard,
          paused: meta.paused,
        },
        vods: [],
      }
    : null;

  if (phase !== 'live' && phase !== 'connecting') {
    const copy = {
      'not-found': ['This stream isn’t live', 'The link may have ended, or the code is wrong. Ask the streamer for a fresh link.'],
      ended: ['The stream has ended', 'Thanks for watching. Find more live sport below.'],
      blocked: [
        'Your network blocked the stream',
        'Some office, school and mobile networks stop direct video. Try another Wi-Fi network or mobile data, then reload.',
      ],
    }[phase];
    return (
      <div className="mx-auto max-w-[1480px] px-4 py-16 md:px-10 md:py-24">
        <h1 className="max-w-2xl font-display text-3xl font-extrabold leading-tight tracking-tight text-white md:text-5xl">{copy[0]}</h1>
        <p className="mt-4 max-w-xl text-base text-text-subtle">{copy[1]}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {phase === 'blocked' && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex h-12 items-center rounded-lg bg-white px-6 text-sm font-semibold text-black hover:bg-white/85"
            >
              Reload
            </button>
          )}
          <a
            href={formatHash({ tab: 'browse' })}
            className={`inline-flex h-12 items-center rounded-lg px-6 text-sm font-semibold ${
              phase === 'blocked' ? 'border border-white/35 text-white hover:border-white/70' : 'bg-white text-black hover:bg-white/85'
            }`}
          >
            Browse live channels
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-6 md:px-10 md:py-8">
      <div className="overflow-hidden rounded-xl border border-white/[0.08]">
        {channel && remote ? (
          <ChannelPlayer channel={channel} media={remote} mirror={meta!.mirror} />
        ) : (
          <div className="relative flex aspect-video w-full flex-col items-center justify-center bg-black p-6 text-center" role="status">
            <Loader2 className="h-8 w-8 animate-spin text-white/70 motion-reduce:animate-none" aria-hidden="true" />
            <p className="mt-3 text-base font-semibold text-white">
              {phase === 'connecting' ? 'Connecting to the stream…' : meta?.hasVideo === false ? 'Waiting for the streamer’s video…' : 'Starting video…'}
            </p>
          </div>
        )}
      </div>

      {channel && meta && (
        <div className="mt-5 flex items-start gap-4">
          <ChannelAvatar channel={channel} size="lg" />
          <div className="min-w-0">
            <h1 className="text-xl font-semibold leading-snug text-white md:text-2xl">{meta.title}</h1>
            <p className="mt-1 text-sm text-text-subtle">
              {meta.name}, streaming {categoryOf(meta.sport).label.toLowerCase()} in {meta.language}
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              {meta.viewers} {meta.viewers === 1 ? 'person' : 'people'} watching through shared links
            </p>
          </div>
        </div>
      )}

      <p className="mt-8 flex items-center gap-2 text-sm text-text-secondary">
        <Radio className="h-4 w-4 shrink-0" aria-hidden="true" />
        Video comes straight from the streamer’s device. Tap the speaker to turn on sound.
      </p>
    </div>
  );
}
