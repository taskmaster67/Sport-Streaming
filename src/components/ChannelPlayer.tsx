import { useEffect, useRef, useState } from 'react';
import { Maximize, Minimize, Pause, Play, RectangleHorizontal, Settings, Users, Volume2, VolumeX } from 'lucide-react';
import { Channel, formatCount, formatUptime } from '../data/channels';
import { LiveBadge, ScoreBug, StreamThumb, StreamVideo, videoSrc } from './StreamBits';

interface ChannelPlayerProps {
  channel: Channel;
  /** The creator's own camera or screen, when watching your own stream. */
  media?: MediaStream | null;
  theatre?: boolean;
  onToggleTheatre?: () => void;
}

const QUALITIES = ['Source', '1080p60', '720p', '480p'];

function MediaVideo({ stream, mirrored }: { stream: MediaStream; mirrored: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream;
  }, [stream]);
  return (
    <video
      ref={ref}
      autoPlay
      muted
      playsInline
      className={`h-full w-full bg-black object-contain ${mirrored ? '-scale-x-100' : ''}`}
    />
  );
}

/**
 * Prototype player. Community streams show the stream's art with live
 * overlays; your own stream shows your real camera or screen.
 */
export function ChannelPlayer({ channel, media, theatre = false, onToggleTheatre }: ChannelPlayerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [quality, setQuality] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const live = channel.live;

  useEffect(() => {
    if (!live) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [live]);

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === wrapRef.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else wrapRef.current?.requestFullscreen?.().catch(() => undefined);
  };

  const ctrl =
    'flex h-11 w-11 items-center justify-center rounded-md text-white/90 transition-colors hover:bg-white/15 hover:text-white';

  if (!live) {
    return (
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <StreamThumb image={channel.image} sport={channel.sport} eager className="opacity-35 grayscale" sizes="(min-width: 1024px) 70vw, 100vw" />
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          <span className="rounded bg-white/10 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-white/80">Offline</span>
          <p className="mt-3 font-display text-xl font-extrabold text-white md:text-3xl">{channel.name} is offline</p>
          {channel.nextStream && (
            <p className="mt-1.5 text-sm text-white/75 md:text-base">Next stream: {channel.nextStream}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="group/player relative aspect-video w-full overflow-hidden bg-black"
      onDoubleClick={toggleFullscreen}
    >
      {media ? (
        <MediaVideo stream={media} mirrored={media.getVideoTracks()[0]?.getSettings().displaySurface === undefined} />
      ) : (
        <div className="relative h-full w-full">
          <div className={`h-full w-full ${playing ? 'animate-stream-drift' : ''}`}>
            <StreamThumb image={live.image ?? channel.image} sport={channel.sport} eager sizes="(min-width: 1024px) 70vw, 100vw" />
          </div>
          {playing && channel.video && <StreamVideo src={videoSrc(channel.video)!} />}
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/40" />

      {live.paused && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-canvas/90 p-6 text-center backdrop-blur-sm" role="status">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-white">
            <Pause className="h-6 w-6 fill-current" aria-hidden="true" />
          </span>
          <p className="mt-3 font-display text-xl font-extrabold text-white md:text-3xl">Be right back</p>
          <p className="mt-1 text-sm text-white/75 md:text-base">
            {channel.isYou ? 'Viewers see this screen. Your camera and mic are off.' : `${channel.name} paused the stream. Stay in chat.`}
          </p>
        </div>
      )}

      <div className="absolute left-3 top-3 flex items-center gap-2">
        <LiveBadge />
        <span className="inline-flex items-center gap-1 rounded bg-black/60 px-1.5 py-0.5 font-score text-xs font-semibold text-white">
          <Users className="h-3 w-3" aria-hidden="true" />
          {formatCount(live.viewers)}
          <span className="sr-only"> watching</span>
        </span>
        <span className="rounded bg-black/60 px-1.5 py-0.5 font-score text-xs text-white/85" aria-label="Stream uptime">
          {formatUptime(live.startedAt, now)}
        </span>
      </div>

      {live.scoreboard && <ScoreBug sb={live.scoreboard} className="absolute right-3 top-3" />}

      {!playing && (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label="Play"
          className="absolute inset-0 flex items-center justify-center bg-black/40"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-canvas">
            <Play className="h-7 w-7 translate-x-0.5 fill-current" />
          </span>
        </button>
      )}

      {/* Controls: always visible on touch, on hover/focus elsewhere */}
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-1 px-2 pb-2 opacity-100 transition-opacity md:opacity-0 md:group-hover/player:opacity-100 md:focus-within:opacity-100">
        <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'} className={ctrl}>
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
        <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Unmute' : 'Mute'} className={ctrl}>
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        <div className="flex-1" />
        <button
          type="button"
          onClick={() => setQuality((q) => (q + 1) % QUALITIES.length)}
          aria-label={`Quality: ${QUALITIES[quality]}. Change quality`}
          className="inline-flex h-11 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold text-white/90 hover:bg-white/15"
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          {QUALITIES[quality]}
        </button>
        {onToggleTheatre && (
          <button
            type="button"
            onClick={onToggleTheatre}
            aria-pressed={theatre}
            aria-label="Theatre mode"
            className={`${ctrl} hidden lg:flex`}
          >
            <RectangleHorizontal className="h-5 w-5" />
          </button>
        )}
        <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit full screen' : 'Full screen'} className={ctrl}>
          {fullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}
