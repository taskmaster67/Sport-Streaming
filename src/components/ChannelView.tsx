import { useState } from 'react';
import { BadgeCheck, CalendarClock, Flag, Globe2, MapPin, Play, Radio, Share2, ShieldCheck, Users } from 'lucide-react';
import { Channel, categoryOf, formatCount } from '../data/channels';
import { formatHash } from '../hooks/useHashRoute';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { ChannelPlayer } from './ChannelPlayer';
import { LiveChat } from './LiveChat';
import { ChannelAvatar, FollowButton, StreamThumb, YouthBadge } from './StreamBits';
import { ReportSheet } from './ReportSheet';

interface ChannelViewProps {
  channel: Channel | null;
  following: boolean;
  onToggleFollow: (id: string) => void;
  me: string | null;
  media: MediaStream | null;
  onSignIn: () => void;
  onNotice: (text: string) => void;
}

export function ChannelView({ channel, following, onToggleFollow, me, media, onSignIn, onNotice }: ChannelViewProps) {
  const [theatre, setTheatre] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [reportOpen, setReportOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<'chat' | 'about'>('chat');

  if (!channel) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-extrabold text-white">Channel not found</h1>
        <p className="mt-2 text-text-secondary">This channel may have changed its name, or the link is wrong.</p>
        <a href={formatHash({ tab: 'browse' })} className="mt-6 inline-flex h-11 items-center rounded-lg bg-accent px-5 text-sm font-bold text-canvas hover:bg-accent-hover">
          Browse channels
        </a>
      </div>
    );
  }

  const live = channel.live;
  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}${formatHash({ tab: 'channel', channelId: channel.id })}`;
    try {
      if (navigator.share) await navigator.share({ title: channel.name, url });
      else {
        await navigator.clipboard.writeText(url);
        onNotice('Channel link copied');
      }
    } catch {
      // Share sheet dismissed
    }
  };

  const info = (
    <div className="px-4 py-5 md:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <ChannelAvatar channel={channel} size="lg" ring />
        <div className="min-w-0 flex-1">
          <h1 className="flex items-center gap-1.5 font-display text-xl font-extrabold tracking-tight text-white md:text-2xl">
            {channel.name}
            {channel.verified && <BadgeCheck className="h-5 w-5 text-accent" aria-label="Verified" />}
          </h1>
          {live && <p className="mt-1 text-base font-semibold text-white/90">{live.title}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-text-secondary">
            <a href={formatHash({ tab: 'browse', sport: channel.sport })} className="font-semibold text-accent hover:text-accent-hover">
              {categoryOf(channel.sport).label}
            </a>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {formatCount(channel.followers)} followers
            </span>
            {channel.youth && <YouthBadge />}
            {(live?.tags ?? []).map((t) => (
              <span key={t} className="rounded-full bg-white/[0.06] px-2 py-0.5 text-xs text-text-subtle">
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          {channel.isYou ? (
            <a
              href={formatHash({ tab: 'studio' })}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-bold text-canvas hover:bg-accent-hover"
            >
              <Radio className="h-4 w-4" aria-hidden="true" />
              {live ? 'Stream manager' : 'Go live'}
            </a>
          ) : (
            <FollowButton following={following} onToggle={() => onToggleFollow(channel.id)} name={channel.name} />
          )}
          <button
            type="button"
            onClick={share}
            aria-label="Share channel"
            className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/[0.08] text-white hover:bg-white/[0.14]"
          >
            <Share2 className="h-4 w-4" />
          </button>
          {!channel.isYou && (
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              aria-label={`Report ${channel.name}`}
              title="Report stream"
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/[0.08] text-white hover:bg-white/[0.14]"
            >
              <Flag className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const chat = (
    <LiveChat
      key={channel.id}
      sport={channel.sport}
      active={Boolean(live)}
      viewers={live?.viewers ?? 0}
      me={me}
      isStreamer={channel.isYou}
      youth={channel.youth}
      following={following}
      channelName={channel.name}
      onFollow={() => onToggleFollow(channel.id)}
      onSignIn={onSignIn}
      onNotice={onNotice}
      className={isDesktop ? 'sticky top-[68px] h-[calc(100vh-68px)]' : 'h-[calc(100svh-56.25vw-7rem)] min-h-[320px]'}
    />
  );

  const details = <ChannelDetails channel={channel} onNotice={onNotice} />;
  const player = (
    <ChannelPlayer channel={channel} media={channel.isYou ? media : null} theatre={theatre} onToggleTheatre={() => setTheatre((t) => !t)} />
  );

  // Phones: player, info, chat, details. Desktop: chat in a column beside the
  // player; theatre mode gives the player the full width and moves chat down.
  const report = reportOpen && <ReportSheet channelName={channel.name} onClose={() => setReportOpen(false)} />;

  // Phones: the player stays pinned under the header; chat and About share
  // the space below it, like the Twitch and YouTube apps.
  if (!isDesktop) {
    return (
      <div>
        <div className="sticky top-14 z-20 bg-black">{player}</div>
        <div role="tablist" aria-label="Channel" className="grid grid-cols-2 border-b border-white/[0.08] bg-canvas">
          {(['chat', 'about'] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={mobilePane === p}
              onClick={() => setMobilePane(p)}
              className={`h-11 text-sm font-semibold ${mobilePane === p ? 'border-b-2 border-accent text-white' : 'text-text-muted'}`}
            >
              {p === 'chat' ? 'Chat' : 'About & replays'}
            </button>
          ))}
        </div>
        {mobilePane === 'chat' ? (
          <>
            <div className="border-b border-white/[0.08] px-4 py-3">
              <p className="line-clamp-1 text-sm font-semibold text-white">{live ? live.title : `${channel.name} is offline`}</p>
              <div className="mt-2 flex items-center gap-2">
                <ChannelAvatar channel={channel} size="sm" />
                <span className="min-w-0 flex-1 truncate text-sm text-text-secondary">{channel.name}</span>
                {!channel.isYou && <FollowButton compact following={following} onToggle={() => onToggleFollow(channel.id)} name={channel.name} />}
              </div>
            </div>
            {chat}
          </>
        ) : (
          <div className="pb-10">
            {info}
            {details}
          </div>
        )}
        {report}
      </div>
    );
  }

  return (
    <div className="pb-10">
      {theatre && player}
      <div className="grid grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          {!theatre && player}
          {info}
          {details}
        </div>
        <div className="border-l border-white/[0.08]">{chat}</div>
      </div>
      {report}
    </div>
  );
}

function ChannelDetails({ channel, onNotice }: { channel: Channel; onNotice: (t: string) => void }) {
  return (
    <div className="space-y-10 px-4 pt-2 md:px-6">
      <section aria-labelledby="about-h">
        <h2 id="about-h" className="text-sm font-bold uppercase tracking-wider text-text-muted">
          About {channel.name}
        </h2>
        <div className="mt-3 rounded-xl border border-white/[0.07] bg-surface p-5">
          <p className="max-w-2xl text-sm leading-relaxed text-white/85 md:text-base">{channel.bio}</p>
          <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-secondary">
            <div className="inline-flex items-center gap-1.5">
              <dt className="sr-only">Location</dt>
              {channel.youth ? <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" /> : <MapPin className="h-4 w-4" aria-hidden="true" />}
              <dd>{channel.youth ? 'Location hidden to protect young players' : channel.location}</dd>
            </div>
            <div className="inline-flex items-center gap-1.5">
              <dt className="sr-only">Language</dt>
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              <dd>{channel.language}</dd>
            </div>
            {channel.nextStream && (
              <div className="inline-flex items-center gap-1.5">
                <dt className="sr-only">Next stream</dt>
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
                <dd>Next stream: {channel.nextStream}</dd>
              </div>
            )}
          </dl>
        </div>
      </section>

      <section aria-labelledby="vods-h">
        <h2 id="vods-h" className="text-sm font-bold uppercase tracking-wider text-text-muted">
          Past broadcasts
        </h2>
        {channel.vods.length === 0 ? (
          <p className="mt-3 text-sm text-text-secondary">No past broadcasts yet. Streams are saved here when they end.</p>
        ) : (
          <ul className="mt-3 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {channel.vods.map((v) => (
              <li key={v.id}>
                <button
                  type="button"
                  onClick={() => onNotice('Replays are not playable in this prototype yet')}
                  className="group block w-full text-left"
                >
                  <div className="relative aspect-video overflow-hidden rounded-xl bg-surface ring-1 ring-white/[0.06]">
                    <StreamThumb image={v.image ?? channel.image} sport={channel.sport} className="opacity-80 transition-opacity group-hover:opacity-100" />
                    <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 font-score text-xs font-semibold text-white">{v.duration}</span>
                    <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-canvas">
                        <Play className="h-5 w-5 translate-x-0.5 fill-current" />
                      </span>
                    </span>
                  </div>
                  <p className="mt-2.5 line-clamp-2 text-sm font-semibold text-white group-hover:text-accent">{v.title}</p>
                  <p className="mt-0.5 text-sm text-text-secondary">
                    {formatCount(v.views)} views · {v.ago}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
