import { FormEvent, useEffect, useRef, useState } from 'react';
import { Camera, Check, Copy, Eye, EyeOff, Mic, MicOff, Monitor, Pause, Play, Radio, RefreshCw, Server, Share2, ShieldCheck, Square, SwitchCamera, Users, Wifi } from 'lucide-react';
import { CATEGORIES, Channel, ChannelSport, Scoreboard, formatCount, formatUptime } from '../data/channels';
import { MicMeter } from './MicMeter';
import { ScoreControls } from './ScoreControls';
import { formatHash } from '../hooks/useHashRoute';
import { Account } from './AccountSheet';
import { ChannelPlayer } from './ChannelPlayer';
import { LiveChat } from './LiveChat';
import { FilterChip } from './Rail';
import type { BroadcastState } from '../hooks/useBroadcast';

export type StreamSource = 'camera' | 'screen' | 'software';

export interface StreamSetup {
  title: string;
  sport: ChannelSport;
  tags: string[];
  source: StreamSource;
  /** Players under 18 appear in the stream. */
  youth: boolean;
  scoreboard?: Scoreboard;
}

export interface MyStream extends StreamSetup {
  startedAt: number;
  viewers: number;
  peak: number;
  newFollowers: number;
  /** On a break: viewers see "Be right back", camera and mic are off. */
  paused?: boolean;
  micMuted?: boolean;
}

export interface StreamSummary {
  title: string;
  duration: string;
  peak: number;
  newFollowers: number;
}

interface StudioViewProps {
  account: Account | null;
  handle: string;
  myChannel: Channel;
  myStream: MyStream | null;
  lastSummary: StreamSummary | null;
  media: MediaStream | null;
  onMediaChange: (stream: MediaStream | null) => void;
  onGoLive: (setup: StreamSetup) => void;
  onEndStream: () => void;
  onUpdateTitle: (title: string) => void;
  onUpdateScore: (sb: Scoreboard) => void;
  onUpdateStream: (patch: Partial<MyStream>) => void;
  /** Your stream's shareable link, while you're live. */
  broadcast?: BroadcastState;
  onSignIn: () => void;
  onNotice: (text: string) => void;
}

const SOURCES: { id: StreamSource; label: string; hint: string; icon: typeof Camera }[] = [
  { id: 'camera', label: 'Camera', hint: 'Phone or webcam, straight from the browser', icon: Camera },
  { id: 'screen', label: 'Screen', hint: 'Share a window or tab, e.g. a scoring app', icon: Monitor },
  { id: 'software', label: 'Streaming software', hint: 'OBS, Streamlabs or a hardware encoder', icon: Server },
];

function stopMedia(stream: MediaStream | null) {
  stream?.getTracks().forEach((t) => t.stop());
}

function mediaError(err: unknown, source: StreamSource): string {
  const name = err instanceof DOMException ? err.name : '';
  if (name === 'NotAllowedError') {
    return source === 'camera'
      ? 'Camera access was blocked. Allow it in your browser’s site settings, or use streaming software instead.'
      : 'Screen sharing was cancelled.';
  }
  if (name === 'NotFoundError') return 'No camera was found on this device.';
  if (name === 'NotReadableError') return 'Your camera is in use by another app. Close it and try again.';
  return 'This browser could not start the video. Try another source.';
}

/** Ask the browser for the camera or a screen. Throws if the user says no. */
async function captureSource(source: 'camera' | 'screen', face: 'user' | 'environment'): Promise<MediaStream> {
  if (!navigator.mediaDevices) throw new Error('insecure');
  return source === 'camera'
    ? navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: face }, audio: true })
    : navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
}

async function hasSeveralCameras() {
  const devices = await navigator.mediaDevices?.enumerateDevices().catch(() => []);
  return (devices ?? []).filter((d) => d.kind === 'videoinput').length > 1;
}

function randomKey() {
  const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
  return Array.from({ length: 20 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export function StudioView(props: StudioViewProps) {
  const { account, myStream, onSignIn } = props;

  if (!account) {
    return (
      <div className="mx-auto max-w-[1480px] px-4 py-14 md:px-10 md:py-24">
        <h1 className="max-w-2xl font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.02em] text-white md:text-6xl">
          Stream your sport
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-text-subtle md:text-lg">
          Local leagues, training sessions, analysis shows, school finals. Anyone can go live on Ciel, and a phone camera is
          enough to start.
        </p>
        <ol className="mt-10 grid max-w-3xl gap-x-10 gap-y-5 border-t border-white/10 pt-6 sm:grid-cols-3">
          {[
            ['Create a free account', 'Your channel gets its own link.'],
            ['Pick a sport and a title', 'So the right fans find you.'],
            ['Go live from your browser', 'Or connect OBS for more cameras.'],
          ].map(([t, d], i) => (
            <li key={t}>
              <span className="text-sm text-text-secondary">Step {i + 1}</span>
              <p className="mt-1 text-base font-semibold text-white">{t}</p>
              <p className="mt-0.5 text-sm text-text-secondary">{d}</p>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={onSignIn}
          className="mt-10 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-7 text-sm font-semibold text-black hover:bg-white/85"
        >
          <Radio className="h-4 w-4" aria-hidden="true" />
          Create your channel
        </button>
      </div>
    );
  }

  return myStream ? <LiveDashboard {...props} myStream={myStream} /> : <StreamSetupForm {...props} />;
}

function StreamSetupForm({ handle, myChannel, lastSummary, media, onMediaChange, onGoLive, onNotice }: StudioViewProps) {
  const [title, setTitle] = useState('');
  const [sport, setSport] = useState<ChannelSport | null>(null);
  const [tagText, setTagText] = useState('');
  const [source, setSource] = useState<StreamSource>('camera');
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);
  const [touched, setTouched] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [streamKey, setStreamKey] = useState(() => `live_${handle}_${randomKey()}`);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [canFlip, setCanFlip] = useState(false);
  const [youth, setYouth] = useState(false);
  const [consent, setConsent] = useState(false);
  const [rights, setRights] = useState(false);
  const [useScore, setUseScore] = useState(true);
  const [teamA, setTeamA] = useState('');
  const [teamB, setTeamB] = useState('');
  const [overs, setOvers] = useState('20');
  const goingLiveRef = useRef(false);
  const mediaRef = useRef(media);
  mediaRef.current = media;

  // Leaving the studio without going live turns the camera off.
  useEffect(
    () => () => {
      if (!goingLiveRef.current) {
        stopMedia(mediaRef.current);
        onMediaChange(null);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const tags = tagText
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 3);

  const titleError = touched && title.trim().length < 5 ? 'Give your stream a title of at least 5 characters.' : '';
  const sportError = touched && !sport ? 'Pick the sport you are streaming.' : '';
  const sourceReady = source === 'software' || Boolean(media);

  const chooseSource = (s: StreamSource) => {
    if (s === source) return;
    stopMedia(media);
    onMediaChange(null);
    setError('');
    setSource(s);
  };

  const startDevice = async (face: 'user' | 'environment' = facing) => {
    setError('');
    if (!navigator.mediaDevices) {
      setError('Video capture needs a secure (https) page. Use streaming software, or open the site over https.');
      return;
    }
    if (source === 'software') return;
    setStarting(true);
    try {
      const stream = await captureSource(source, face);
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (mediaRef.current === stream) onMediaChange(null);
      });
      onMediaChange(stream);
      if (source === 'camera') setCanFlip(await hasSeveralCameras());
    } catch (err) {
      setError(mediaError(err, source));
    } finally {
      setStarting(false);
    }
  };

  // Phones: switch between the selfie camera and the back camera.
  const flipCamera = async () => {
    const next = facing === 'user' ? 'environment' : 'user';
    setFacing(next);
    stopMedia(media);
    onMediaChange(null);
    await startDevice(next);
  };

  const stopDevice = () => {
    stopMedia(media);
    onMediaChange(null);
  };

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      goingLiveRef.current = true;
      onGoLive({ title: title.trim(), sport: sport!, tags, source, youth, scoreboard: buildScoreboard() });
      return;
    }
    const t = window.setTimeout(() => setCountdown((c) => (c === null ? null : c - 1)), 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);

  const short = (t: string, fallback: string) => (t.trim() || fallback).slice(0, 4).toUpperCase();
  const buildScoreboard = (): Scoreboard | undefined => {
    if (!useScore || !sport) return undefined;
    if (sport === 'Cricket') {
      return { kind: 'cricket', batting: short(teamA, 'HOME'), bowling: short(teamB, 'AWAY'), runs: 0, wickets: 0, balls: 0, maxOvers: Math.max(1, Math.min(50, Number(overs) || 20)) };
    }
    return { kind: 'points', home: short(teamA, 'HOME'), away: short(teamB, 'AWAY'), homeScore: 0, awayScore: 0, period: sport === 'Football' || sport === 'Kabaddi' ? '1st half' : '' };
  };
  const safetyError = touched && (!rights || (youth && !consent));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (title.trim().length < 5 || !sport || !rights || (youth && !consent)) return;
    if (!sourceReady) {
      setError(source === 'camera' ? 'Turn on your camera first.' : 'Choose a screen to share first.');
      return;
    }
    setCountdown(3);
  };

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotice(`${label} copied`);
    } catch {
      onNotice('Copy failed. Select the text and copy it instead.');
    }
  };

  const previewChannel: Channel = { ...myChannel, sport: sport ?? myChannel.sport };
  const checks = [
    { label: 'Title', done: title.trim().length >= 5 },
    { label: 'Sport', done: Boolean(sport) },
    { label: 'Video source', done: sourceReady },
    { label: 'Rights', done: rights && (!youth || consent) },
  ];

  return (
    <div className="mx-auto max-w-[1480px] px-4 py-8 md:px-10">
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white md:text-4xl">Creator studio</h1>
          <p className="mt-1.5 text-sm text-text-secondary md:text-base">
            Set up your stream, check your video, then go live on{' '}
            <a href={formatHash({ tab: 'channel', channelId: handle })} className="font-semibold text-accent hover:text-accent-hover">
              ciel.stream/{handle}
            </a>
          </p>
        </div>
      </div>

      {lastSummary && (
        <div role="status" className="mt-6 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.06] p-4">
          <p className="text-sm font-bold text-white">Stream ended: “{lastSummary.title}”</p>
          <p className="mt-1 text-sm text-text-secondary">
            {lastSummary.duration} live · peak {formatCount(lastSummary.peak)} viewers · {lastSummary.newFollowers} new followers. Saved
            to your past broadcasts.
          </p>
        </div>
      )}

      <form onSubmit={submit} noValidate className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* Preview */}
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-black">
            {media ? (
              <ChannelPlayer
                channel={{ ...previewChannel, live: { title: title || 'Preview', viewers: 0, startedAt: Date.now(), tags } }}
                media={media}
              />
            ) : (
              <div className="flex aspect-video flex-col items-center justify-center gap-3 p-6 text-center">
                {source === 'software' ? (
                  <>
                    <Server className="h-8 w-8 text-text-muted" aria-hidden="true" />
                    <p className="text-sm text-text-secondary">Your encoder’s picture appears on your channel once you go live.</p>
                  </>
                ) : (
                  <>
                    {source === 'camera' ? (
                      <Camera className="h-8 w-8 text-text-muted" aria-hidden="true" />
                    ) : (
                      <Monitor className="h-8 w-8 text-text-muted" aria-hidden="true" />
                    )}
                    <button
                      type="button"
                      onClick={() => startDevice()}
                      disabled={starting}
                      className="inline-flex h-11 items-center rounded-lg bg-white px-5 text-sm font-bold text-canvas hover:bg-white/90 disabled:opacity-60"
                    >
                      {starting ? 'Waiting for permission…' : source === 'camera' ? 'Turn on camera' : 'Choose what to share'}
                    </button>
                    <p className="max-w-sm text-xs text-text-muted">
                      Prototype: your video stays on this device and is not uploaded anywhere.
                    </p>
                  </>
                )}
              </div>
            )}
            {countdown !== null && countdown > 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70" aria-live="assertive">
                <span key={countdown} className="animate-countdown font-display text-8xl font-extrabold text-white">
                  {countdown}
                </span>
                <span className="mt-2 text-sm font-semibold text-white/80">Going live…</span>
              </div>
            )}
          </div>
          {media && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <button type="button" onClick={stopDevice} className="inline-flex h-11 items-center rounded-lg bg-white/[0.08] px-4 text-sm font-semibold text-white hover:bg-white/[0.14]">
                {source === 'camera' ? 'Turn camera off' : 'Stop sharing'}
              </button>
              {source === 'camera' && canFlip && (
                <button type="button" onClick={flipCamera} className="inline-flex h-11 items-center gap-2 rounded-lg bg-white/[0.08] px-4 text-sm font-semibold text-white hover:bg-white/[0.14]">
                  <SwitchCamera className="h-4 w-4" aria-hidden="true" />
                  {facing === 'user' ? 'Use back camera' : 'Use front camera'}
                </button>
              )}
              <MicMeter stream={media} />
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-lg border border-red-400/30 bg-red-400/[0.07] px-3.5 py-2.5 text-sm text-red-200">
              {error}
            </p>
          )}

          {source === 'software' && (
            <div className="rounded-xl border border-white/[0.08] bg-surface p-4">
              <p className="text-sm font-bold text-white">Encoder settings</p>
              <p className="mt-1 text-xs text-text-muted">Paste these into OBS → Settings → Stream → Custom.</p>
              <div className="mt-3 space-y-3">
                <KeyRow label="Server" value="rtmps://ingest.ciel.stream/live" onCopy={() => copy('rtmps://ingest.ciel.stream/live', 'Server URL')} />
                <KeyRow
                  label="Stream key"
                  value={showKey ? streamKey : '•'.repeat(28)}
                  onCopy={() => copy(streamKey, 'Stream key')}
                  extra={
                    <>
                      <button
                        type="button"
                        onClick={() => setShowKey((s) => !s)}
                        aria-label={showKey ? 'Hide stream key' : 'Show stream key'}
                        className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/[0.06] text-white hover:bg-white/[0.12]"
                      >
                        {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setStreamKey(`live_${handle}_${randomKey()}`);
                          onNotice('New stream key created. The old one no longer works.');
                        }}
                        aria-label="Reset stream key"
                        className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/[0.06] text-white hover:bg-white/[0.12]"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    </>
                  }
                />
              </div>
              <p className="mt-3 text-xs text-text-muted">Never share your stream key. Anyone with it can stream to your channel.</p>
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="space-y-6">
          <fieldset>
            <legend className="text-sm font-semibold text-white">Video source</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {SOURCES.map((s) => {
                const Icon = s.icon;
                const active = source === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => chooseSource(s.id)}
                    aria-pressed={active}
                    className={`flex min-h-11 items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                      active ? 'border-accent/60 bg-accent/[0.07]' : 'border-white/[0.08] bg-surface hover:border-white/20'
                    }`}
                  >
                    <Icon className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${active ? 'text-accent' : 'text-text-secondary'}`} aria-hidden="true" />
                    <span>
                      <span className="block text-sm font-semibold text-white">{s.label}</span>
                      <span className="block text-xs text-text-muted">{s.hint}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="st-title" className="text-sm font-semibold text-white">
              Stream title
            </label>
            <input
              id="st-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => setTouched(true)}
              maxLength={100}
              placeholder="e.g. U-16 district final, live from Shivaji Park"
              aria-invalid={Boolean(titleError)}
              aria-describedby={titleError ? 'st-title-err' : 'st-title-count'}
              className={`mt-1.5 h-12 w-full rounded-lg border bg-surface px-3.5 text-base text-white placeholder:text-text-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                titleError ? 'border-red-400' : 'border-white/12'
              }`}
            />
            {titleError ? (
              <p id="st-title-err" className="mt-1.5 text-sm text-red-300">
                {titleError}
              </p>
            ) : (
              <p id="st-title-count" className="mt-1.5 text-xs text-text-muted">
                {title.length}/100
              </p>
            )}
          </div>

          <fieldset aria-describedby={sportError ? 'st-sport-err' : undefined}>
            <legend className="text-sm font-semibold text-white">Sport</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <FilterChip key={c.id} active={sport === c.id} onClick={() => setSport(c.id)}>
                  {c.label}
                </FilterChip>
              ))}
            </div>
            {sportError && (
              <p id="st-sport-err" className="mt-1.5 text-sm text-red-300">
                {sportError}
              </p>
            )}
          </fieldset>

          <div>
            <label htmlFor="st-tags" className="text-sm font-semibold text-white">
              Tags <span className="font-normal text-text-muted">(optional, up to 3)</span>
            </label>
            <input
              id="st-tags"
              value={tagText}
              onChange={(e) => setTagText(e.target.value)}
              placeholder="Local, Hindi, U-16"
              aria-describedby="st-tags-help"
              className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-surface px-3.5 text-base text-white placeholder:text-text-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <p id="st-tags-help" className="mt-1.5 text-xs text-text-muted">
              Separate with commas. Tags help people find your stream.
            </p>
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span key={t} className="rounded-full bg-white/[0.07] px-2.5 py-0.5 text-xs font-semibold text-text-subtle">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          <fieldset className="rounded-xl border border-white/[0.08] bg-surface p-4">
            <legend className="sr-only">Live scoreboard</legend>
            <label className="flex min-h-11 items-center justify-between gap-3">
              <span>
                <span className="block text-sm font-semibold text-white">Show a live scoreboard</span>
                <span className="block text-xs text-text-muted">You tap to score; it shows on your video and in search results.</span>
              </span>
              <input type="checkbox" checked={useScore} onChange={(e) => setUseScore(e.target.checked)} className="h-5 w-5 shrink-0 accent-[#7DD3FC]" />
            </label>
            {useScore && (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="sb-a" className="text-xs font-semibold text-text-subtle">
                    {sport === 'Cricket' ? 'Batting team' : 'Home team'}
                  </label>
                  <input id="sb-a" value={teamA} onChange={(e) => setTeamA(e.target.value)} maxLength={24} placeholder="Sion Strikers" className="mt-1 h-11 w-full rounded-lg border border-white/12 bg-canvas px-3 text-base text-white placeholder:text-text-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent md:text-sm" />
                </div>
                <div>
                  <label htmlFor="sb-b" className="text-xs font-semibold text-text-subtle">
                    {sport === 'Cricket' ? 'Bowling team' : 'Away team'}
                  </label>
                  <input id="sb-b" value={teamB} onChange={(e) => setTeamB(e.target.value)} maxLength={24} placeholder="Dharavi XI" className="mt-1 h-11 w-full rounded-lg border border-white/12 bg-canvas px-3 text-base text-white placeholder:text-text-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent md:text-sm" />
                </div>
                {sport === 'Cricket' && (
                  <div>
                    <label htmlFor="sb-overs" className="text-xs font-semibold text-text-subtle">
                      Overs
                    </label>
                    <input id="sb-overs" inputMode="numeric" value={overs} onChange={(e) => setOvers(e.target.value.replace(/\D/g, '').slice(0, 2))} className="mt-1 h-11 w-full rounded-lg border border-white/12 bg-canvas px-3 text-base text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent md:text-sm" />
                  </div>
                )}
              </div>
            )}
          </fieldset>

          <fieldset className={`rounded-xl border bg-surface p-4 ${safetyError ? 'border-red-400/60' : 'border-white/[0.08]'}`}>
            <legend className="sr-only">Safety and rights</legend>
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              Safety and rights
            </p>
            <label className="mt-3 flex min-h-11 items-start gap-3 text-sm text-white">
              <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#7DD3FC]" />
              <span>
                I own this content or have permission to stream it. It is not a TV broadcast or someone else’s stream.
              </span>
            </label>
            <label className="mt-2 flex min-h-11 items-start gap-3 text-sm text-white">
              <input
                type="checkbox"
                checked={youth}
                onChange={(e) => {
                  setYouth(e.target.checked);
                  if (!e.target.checked) setConsent(false);
                }}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#7DD3FC]"
              />
              <span>
                Players under 18 appear in this stream
                <span className="block text-xs text-text-muted">School, academy and junior matches</span>
              </span>
            </label>
            {youth && (
              <div className="ml-8 mt-2 space-y-2">
                <label className="flex min-h-11 items-start gap-3 text-sm text-white">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#7DD3FC]" />
                  <span>I have permission from the players’ parents or guardians, or from the organiser who collected it.</span>
                </label>
                <p className="rounded-lg bg-emerald-400/[0.08] px-3 py-2 text-xs text-emerald-100">
                  Youth protections will be on: followers-only chat, links blocked, your location hidden.
                </p>
              </div>
            )}
            {safetyError && (
              <p className="mt-2 text-sm text-red-300" role="alert">
                {!rights ? 'Confirm you have the rights to stream this.' : 'Confirm you have permission to stream young players.'}
              </p>
            )}
          </fieldset>

          <div className="rounded-xl border border-white/[0.08] bg-surface p-4">
            <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Ready to go live">
              {checks.map((c) => (
                <li key={c.label} className={`inline-flex items-center gap-1.5 text-sm ${c.done ? 'text-white' : 'text-text-muted'}`}>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full ${c.done ? 'bg-emerald-400 text-canvas' : 'border border-white/20'}`}
                    aria-hidden="true"
                  >
                    {c.done && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  {c.label}
                  <span className="sr-only">{c.done ? ' done' : ' not done'}</span>
                </li>
              ))}
            </ul>
            <button
              type="submit"
              disabled={countdown !== null}
              className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-live px-6 text-sm font-bold text-white transition-colors hover:bg-red-500 disabled:opacity-70"
            >
              <Radio className="h-4 w-4" aria-hidden="true" />
              Go live
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function KeyRow({ label, value, onCopy, extra }: { label: string; value: string; onCopy: () => void; extra?: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold text-text-subtle">{label}</p>
      <div className="mt-1 flex gap-2">
        <code className="flex h-11 min-w-0 flex-1 items-center overflow-hidden text-ellipsis whitespace-nowrap rounded-lg border border-white/10 bg-canvas px-3 font-score text-sm text-white/90">
          {value}
        </code>
        {extra}
        <button
          type="button"
          onClick={onCopy}
          aria-label={`Copy ${label.toLowerCase()}`}
          className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/[0.06] text-white hover:bg-white/[0.12]"
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function LiveDashboard({
  handle,
  myChannel,
  myStream,
  media,
  onMediaChange,
  onEndStream,
  onUpdateTitle,
  onUpdateScore,
  onUpdateStream,
  broadcast,
  onSignIn,
  onNotice,
}: StudioViewProps & { myStream: MyStream }) {
  const [now, setNow] = useState(() => Date.now());
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [title, setTitle] = useState(myStream.title);
  const [switching, setSwitching] = useState<StreamSource | null>(null);
  const [sourceError, setSourceError] = useState('');
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [canFlip, setCanFlip] = useState(false);
  const mediaRef = useRef(media);
  mediaRef.current = media;
  const { paused = false, micMuted = false, source } = myStream;
  const browserSource = source !== 'software';
  const noVideo = browserSource && !media;

  useEffect(() => {
    if (source === 'camera') hasSeveralCameras().then(setCanFlip);
  }, [source]);

  // Pausing really turns the camera and mic off, not just the picture viewers see.
  useEffect(() => {
    if (!media) return;
    media.getVideoTracks().forEach((t) => (t.enabled = !paused));
    media.getAudioTracks().forEach((t) => (t.enabled = !paused && !micMuted));
  }, [media, paused, micMuted]);

  // If the camera or screen share stops (e.g. the browser's "Stop sharing" bar), go on a break.
  useEffect(() => {
    if (noVideo && !paused && !switching) {
      onUpdateStream({ paused: true });
      onNotice('Your video stopped, so the stream is paused. Pick a source to carry on.');
    }
  }, [noVideo, paused, switching]); // eslint-disable-line react-hooks/exhaustive-deps

  const switchTo = async (next: StreamSource, face: 'user' | 'environment' = facing) => {
    setSourceError('');
    if (next === 'software') {
      onMediaChange(null);
      onUpdateStream({ source: next });
      onNotice('Switched to streaming software. Start your encoder with the same stream key.');
      return;
    }
    if (!navigator.mediaDevices) {
      setSourceError('Video capture needs a secure (https) page.');
      return;
    }
    setSwitching(next);
    try {
      // Get the new video first, so viewers never see a gap.
      const stream = await captureSource(next, face);
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (mediaRef.current === stream) onMediaChange(null);
      });
      onMediaChange(stream);
      onUpdateStream({ source: next });
      if (next !== source) onNotice(next === 'camera' ? 'Switched to your camera' : 'Now sharing your screen');
    } catch (err) {
      // Keep streaming the old source if the new one fails or is cancelled.
      setSourceError(mediaError(err, next));
      if (mediaRef.current?.getVideoTracks().every((t) => t.readyState === 'ended')) onMediaChange(null);
    } finally {
      setSwitching(null);
    }
  };

  const flipCamera = () => {
    const next = facing === 'user' ? 'environment' : 'user';
    setFacing(next);
    // Phones can't open both cameras at once, so release the current one first.
    mediaRef.current?.getVideoTracks().forEach((t) => t.stop());
    void switchTo('camera', next);
  };

  const togglePause = () => {
    if (paused && noVideo) {
      setSourceError(source === 'camera' ? 'Turn your camera back on to resume.' : 'Choose a screen to share to resume.');
      return;
    }
    onUpdateStream({ paused: !paused });
    onNotice(paused ? 'You’re back live' : 'Stream paused. Viewers see “Be right back”.');
  };

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (!confirmEnd) return;
    const t = window.setTimeout(() => setConfirmEnd(false), 4000);
    return () => window.clearTimeout(t);
  }, [confirmEnd]);

  const stats = [
    { label: 'Watching now', value: formatCount(myStream.viewers), icon: Users },
    { label: 'Peak viewers', value: formatCount(myStream.peak), icon: Users },
    { label: 'Live for', value: formatUptime(myStream.startedAt, now), icon: Radio },
    { label: 'New followers', value: String(myStream.newFollowers), icon: Check },
  ];

  return (
    <div className="mx-auto max-w-[1480px] px-4 py-8 md:px-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {paused ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-400 px-2.5 py-1 text-sm font-bold uppercase text-canvas">
              <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Paused
            </span>
          ) : (
            <span className="animate-live-pulse inline-flex items-center gap-1.5 rounded-md bg-live px-2.5 py-1 text-sm font-bold uppercase text-white">
              <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />
              Live
            </span>
          )}
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white md:text-3xl">Stream manager</h1>
        </div>
        <div className="flex gap-2">
          <a
            href={formatHash({ tab: 'channel', channelId: handle })}
            className="inline-flex h-11 items-center rounded-lg bg-white/[0.08] px-4 text-sm font-semibold text-white hover:bg-white/[0.14]"
          >
            View channel
          </a>
          <button
            type="button"
            onClick={() => (confirmEnd ? onEndStream() : setConfirmEnd(true))}
            className={`inline-flex h-11 items-center gap-2 rounded-lg px-4 text-sm font-bold transition-colors ${
              confirmEnd ? 'bg-live text-white hover:bg-red-500' : 'border border-live/60 text-red-300 hover:bg-live/10'
            }`}
          >
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            {confirmEnd ? 'Tap again to end' : 'End stream'}
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <div className="overflow-hidden rounded-2xl border border-white/[0.08]">
            <ChannelPlayer channel={myChannel} media={media} />
          </div>

          <section aria-labelledby="broadcast-controls" className="rounded-xl border border-white/[0.07] bg-surface p-4">
            <h2 id="broadcast-controls" className="text-sm font-semibold text-white">
              Broadcast controls
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={togglePause}
                aria-pressed={paused}
                className={`inline-flex h-11 items-center gap-2 rounded-lg px-4 text-sm font-bold transition-colors ${
                  paused ? 'bg-accent text-canvas hover:bg-accent-hover' : 'bg-white/[0.08] text-white hover:bg-white/[0.14]'
                }`}
              >
                {paused ? <Play className="h-4 w-4 fill-current" aria-hidden="true" /> : <Pause className="h-4 w-4 fill-current" aria-hidden="true" />}
                {paused ? 'Resume stream' : 'Pause (be right back)'}
              </button>
              {browserSource && (
                <button
                  type="button"
                  onClick={() => onUpdateStream({ micMuted: !micMuted })}
                  aria-pressed={micMuted}
                  disabled={paused}
                  className={`inline-flex h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors disabled:opacity-50 ${
                    micMuted ? 'bg-live/15 text-red-300 hover:bg-live/25' : 'bg-white/[0.08] text-white hover:bg-white/[0.14]'
                  }`}
                >
                  {micMuted ? <MicOff className="h-4 w-4" aria-hidden="true" /> : <Mic className="h-4 w-4" aria-hidden="true" />}
                  {micMuted ? 'Mic off' : 'Mic on'}
                </button>
              )}
              {source === 'camera' && canFlip && media && (
                <button
                  type="button"
                  onClick={flipCamera}
                  disabled={switching !== null}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-white/[0.08] px-4 text-sm font-semibold text-white hover:bg-white/[0.14] disabled:opacity-50"
                >
                  <SwitchCamera className="h-4 w-4" aria-hidden="true" />
                  Flip camera
                </button>
              )}
              {media && !paused && !micMuted && <MicMeter stream={media} />}
            </div>

            <fieldset className="mt-4">
              <legend className="text-sm text-text-secondary">Switch source without ending</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {SOURCES.map((s) => {
                  const current = source === s.id && (s.id === 'software' || Boolean(media));
                  const busy = switching === s.id;
                  const Icon = s.icon;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => switchTo(s.id)}
                      disabled={current || switching !== null}
                      aria-pressed={current}
                      className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                        current
                          ? 'border-accent/60 bg-accent/10 text-white'
                          : 'border-white/10 text-text-secondary hover:border-white/25 hover:text-white disabled:opacity-50'
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${current ? 'text-accent' : ''}`} aria-hidden="true" />
                      <span className="font-semibold">{busy ? 'Waiting for permission…' : s.label}</span>
                      {current && <span className="ml-auto text-xs font-bold text-accent">On air</span>}
                    </button>
                  );
                })}
              </div>
              {sourceError && (
                <p role="alert" className="mt-2 text-sm text-red-300">
                  {sourceError}
                </p>
              )}
            </fieldset>
          </section>

          {broadcast && <SharePanel broadcast={broadcast} title={myStream.title} software={source === 'software'} onNotice={onNotice} />}

          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-white/[0.07] bg-surface p-4">
                <dt className="text-sm text-text-secondary">{s.label}</dt>
                <dd className="mt-1 font-score text-2xl font-bold text-white">{s.value}</dd>
              </div>
            ))}
          </dl>

          {myStream.scoreboard && <ScoreControls sb={myStream.scoreboard} onChange={onUpdateScore} />}

          <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-surface px-4 py-3 text-sm text-text-secondary">
            <Wifi className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>
              Stream health: <span className="font-semibold text-white">Excellent</span> ·{' '}
              {myStream.source === 'software' ? '6,000 kbps · 1080p60 from your encoder' : `Browser ${myStream.source} · 720p30`}
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (title.trim().length >= 5) onUpdateTitle(title.trim());
            }}
            className="rounded-xl border border-white/[0.07] bg-surface p-4"
          >
            <label htmlFor="live-title" className="text-sm font-semibold text-white">
              Stream title
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="live-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                className="h-11 min-w-0 flex-1 rounded-lg border border-white/12 bg-canvas px-3 text-base text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent md:text-sm"
              />
              <button
                type="submit"
                disabled={title.trim() === myStream.title || title.trim().length < 5}
                className="h-11 rounded-lg bg-accent px-4 text-sm font-bold text-canvas hover:bg-accent-hover disabled:bg-white/[0.08] disabled:text-text-muted"
              >
                Update
              </button>
            </div>
          </form>
        </div>

        <LiveChat
          sport={myStream.sport}
          active={myStream.viewers > 0}
          viewers={myStream.viewers}
          me={handle}
          isStreamer
          youth={myStream.youth}
          onSignIn={onSignIn}
          onNotice={onNotice}
          className="h-[520px] overflow-hidden rounded-2xl border border-white/[0.08] lg:sticky lg:top-[84px] lg:h-[calc(100vh-110px)]"
        />
      </div>
    </div>
  );
}

/** Your stream's link: copy it or send it, and see how many people are watching through it. */
function SharePanel({
  broadcast,
  title,
  software,
  onNotice,
}: {
  broadcast: BroadcastState;
  title: string;
  software: boolean;
  onNotice: (text: string) => void;
}) {
  const { status, link, watchers, error, retry } = broadcast;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      onNotice('Couldn’t copy. Select the link and copy it yourself.');
    }
  };

  const share = async () => {
    if (!link) return;
    try {
      await navigator.share({ title, text: `Watch live: ${title}`, url: link });
    } catch {
      /* closed the share sheet */
    }
  };

  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const btn = 'inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors';

  return (
    <section aria-labelledby="share-h" className="rounded-xl border border-white/[0.07] bg-surface p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="share-h" className="text-sm font-semibold text-white">
          Share your stream
        </h2>
        {status === 'ready' && (
          <p className="text-sm text-text-secondary" aria-live="polite">
            {watchers === 0 ? 'No one has opened your link yet' : `${watchers} watching through your link`}
          </p>
        )}
      </div>

      {software ? (
        <p className="mt-2 text-sm text-text-secondary">
          Links work with your camera or screen. Streaming software needs a streaming server, which this prototype doesn’t
          have yet. Switch source above to share a link.
        </p>
      ) : status === 'error' ? (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
          <button type="button" onClick={retry} className={`${btn} bg-white/[0.08] text-white hover:bg-white/[0.14]`}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : status !== 'ready' || !link ? (
        <p className="mt-2 text-sm text-text-secondary" role="status">
          Creating your link…
        </p>
      ) : (
        <>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <label htmlFor="share-link" className="sr-only">
              Stream link
            </label>
            <input
              id="share-link"
              readOnly
              value={link}
              onFocus={(e) => e.currentTarget.select()}
              className="h-11 min-w-0 flex-1 rounded-lg border border-white/12 bg-canvas px-3 text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <div className="flex gap-2">
              <button type="button" onClick={copy} className={`${btn} bg-white text-black hover:bg-white/85`}>
                {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
              {canShare ? (
                <button type="button" onClick={share} className={`${btn} border border-white/35 text-white hover:border-white/70`}>
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  Share
                </button>
              ) : (
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Watch live: ${title} ${link}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`${btn} border border-white/35 text-white hover:border-white/70`}
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  WhatsApp
                </a>
              )}
            </div>
          </div>
          <p className="mt-2 text-sm text-text-secondary">
            Video goes straight from this device to each viewer, so keep this tab open. Works best for up to about 5 viewers.
            The link stops when you end the stream.
          </p>
        </>
      )}
    </section>
  );
}
