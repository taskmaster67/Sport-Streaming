import React, { useEffect, useRef, useState } from 'react';
import { Maximize, Minimize, Pause, Play, RectangleHorizontal, Settings, Users, Volume1, Volume2, VolumeX } from 'lucide-react';
import { Channel, formatCount, formatUptime } from '../data/channels';
import { LiveBadge, ScoreBug, StreamThumb, StreamVideo, videoSrc } from './StreamBits';

interface ChannelPlayerProps {
  channel: Channel;
  /** The creator's own camera or screen, when watching your own stream. */
  media?: MediaStream | null;
  theatre?: boolean;
  onToggleTheatre?: () => void;
  /** Mirror the video (a front camera). Worked out from the camera when not given. */
  mirror?: boolean;
}

const QUALITIES = ['Source', '1080p60', '720p', '480p'];

const VOLUME_KEY = 'cielstream_volume';

function savedVolume() {
  try {
    const v = Number(localStorage.getItem(VOLUME_KEY));
    return Number.isFinite(v) && v > 0 && v <= 1 ? v : 0.8;
  } catch {
    return 0.8;
  }
}

/** Keeps a video element's sound and play state in step with the player controls. */
function useMediaControls(ref: React.RefObject<HTMLVideoElement | null>, muted: boolean, volume: number, playing: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = muted;
    el.volume = volume;
  }, [ref, muted, volume]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (playing) el.play().catch(() => undefined);
    else el.pause();
  }, [ref, playing]);
}

// Older Safari only has the webkit-prefixed full-screen API, and on iPhone
// only a <video> can go full screen.
type FullscreenEl = HTMLElement & { webkitRequestFullscreen?: () => void };
type FullscreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };
type FullscreenDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };

function fullscreenElement() {
  const d = document as FullscreenDoc;
  return d.fullscreenElement ?? d.webkitFullscreenElement ?? null;
}

function exitFullscreen() {
  const d = document as FullscreenDoc;
  if (d.exitFullscreen) d.exitFullscreen().catch(() => undefined);
  else d.webkitExitFullscreen?.();
}

// Phones: turn the video sideways in full screen. Browsers that don't allow it just ignore this.
type LockableOrientation = ScreenOrientation & { lock?: (o: string) => Promise<void> };
function lockLandscape() {
  (screen.orientation as LockableOrientation | undefined)?.lock?.('landscape').catch(() => undefined);
}
function unlockOrientation() {
  try {
    screen.orientation?.unlock?.();
  } catch {
    /* not supported */
  }
}

function MediaVideo({
  stream,
  mirrored,
  muted,
  volume,
  playing,
}: {
  stream: MediaStream;
  mirrored: boolean;
  muted: boolean;
  volume: number;
  playing: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream;
  }, [stream]);
  useMediaControls(ref, muted, volume, playing);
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
export function ChannelPlayer({ channel, media, theatre = false, onToggleTheatre, mirror }: ChannelPlayerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  // Browsers only allow sound after a tap, so streams start muted.
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(savedVolume);
  const [hint, setHint] = useState('');
  const [quality, setQuality] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const live = channel.live;

  useEffect(() => {
    if (!live) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [live]);

  // `fakeFull` covers the window with the player where the browser has no
  // full-screen API for it (iPhone with no video yet).
  const [fakeFull, setFakeFull] = useState(false);

  useEffect(() => {
    const sync = () => {
      const on = fullscreenElement() === wrapRef.current;
      setFullscreen(on);
      if (!on) unlockOrientation();
    };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);

  useEffect(() => {
    if (!fakeFull) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFakeFull(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [fakeFull]);

  useEffect(() => {
    if (!hint) return;
    const t = window.setTimeout(() => setHint(''), 6000);
    return () => window.clearTimeout(t);
  }, [hint]);

  const isCamera = mirror ?? (Boolean(media) && media!.getVideoTracks()[0]?.getSettings().displaySurface === undefined);
  const silentShare = Boolean(media) && media!.getAudioTracks().length === 0;

  const changeVolume = (v: number) => {
    setVolume(v);
    setMuted(v === 0);
    if (v > 0) {
      try {
        localStorage.setItem(VOLUME_KEY, String(v));
      } catch {
        /* private mode: keep it for this visit only */
      }
    }
  };

  const toggleMute = () => {
    if (muted && silentShare) {
      setHint(
        channel.isYou
          ? 'This share has no sound. Share a browser tab and turn on “Share tab audio”, or share your entire screen with system audio.'
          : 'This stream has no sound.'
      );
      return;
    }
    if (muted && volume === 0) setVolume(0.8);
    if (muted && channel.isYou && isCamera) setHint('Wear headphones, or your mic will pick this up and echo.');
    setMuted((m) => !m);
  };

  const toggleFullscreen = () => {
    if (fakeFull) return setFakeFull(false);
    if (fullscreenElement()) return exitFullscreen();
    const wrap = wrapRef.current as FullscreenEl | null;
    if (!wrap) return;
    if (wrap.requestFullscreen) {
      wrap.requestFullscreen().then(lockLandscape, () => setFakeFull(true));
      return;
    }
    if (wrap.webkitRequestFullscreen) {
      wrap.webkitRequestFullscreen();
      return;
    }
    // iPhone: only a <video> can go full screen, in Safari's own player.
    const video = wrap.querySelector('video') as FullscreenVideo | null;
    if (video?.webkitEnterFullscreen && video.readyState > 0) {
      video.webkitEnterFullscreen();
      return;
    }
    setFakeFull(true);
  };
  const isFull = fullscreen || fakeFull;

  const ctrl =
    'flex h-11 w-11 items-center justify-center rounded-md text-white/90 transition-colors hover:bg-white/15 hover:text-white';

  if (!live) {
    return (
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <StreamThumb image={channel.image} sport={channel.sport} eager className="opacity-35 grayscale" sizes="(min-width: 1024px) 70vw, 100vw" />
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          <span className="rounded bg-white/10 px-2 py-0.5 text-sm font-semibold text-white/80">Offline</span>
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
      className={`group/player overflow-hidden bg-black ${
        fakeFull ? 'fixed inset-0 z-[100] h-[100dvh] w-screen' : 'relative aspect-video w-full'
      }`}
      onDoubleClick={toggleFullscreen}
    >
      {media ? (
        <MediaVideo stream={media} mirrored={isCamera} muted={muted} volume={volume} playing={playing} />
      ) : (
        <div className="relative h-full w-full">
          <div className={`h-full w-full ${playing ? 'animate-stream-drift' : ''}`}>
            <StreamThumb image={live.image ?? channel.image} sport={channel.sport} eager sizes="(min-width: 1024px) 70vw, 100vw" />
          </div>
          {playing && channel.video && <StreamVideo src={videoSrc(channel.video)!} muted={muted} volume={volume} />}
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

      {hint && (
        <p role="status" className="absolute inset-x-3 bottom-16 mx-auto w-fit max-w-md rounded-lg bg-black/85 px-3 py-2 text-center text-sm text-white">
          {hint}
        </p>
      )}

      {/* Controls: always visible on touch, on hover/focus elsewhere */}
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-1 px-2 pb-2 opacity-100 transition-opacity md:opacity-0 md:group-hover/player:opacity-100 md:focus-within:opacity-100">
        <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'} className={ctrl}>
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
        <div className="group/vol flex items-center">
          <button type="button" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} className={ctrl}>
            {muted || volume === 0 ? (
              <VolumeX className="h-5 w-5" />
            ) : volume < 0.5 ? (
              <Volume1 className="h-5 w-5" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </button>
          {/* Slider opens on hover or keyboard focus; phones use their volume buttons. */}
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={muted ? 0 : Math.round(volume * 100)}
            onChange={(e) => changeVolume(Number(e.target.value) / 100)}
            aria-label="Volume"
            aria-valuetext={muted ? 'Muted' : `${Math.round(volume * 100)}%`}
            disabled={silentShare}
            className="volume-slider hidden h-11 w-0 cursor-pointer opacity-0 transition-[width,opacity] duration-200 focus-visible:w-24 focus-visible:opacity-100 group-hover/vol:w-24 group-hover/vol:opacity-100 md:block"
            style={{ '--fill': `${muted ? 0 : Math.round(volume * 100)}%` } as React.CSSProperties}
          />
        </div>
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
        <button type="button" onClick={toggleFullscreen} aria-label={isFull ? 'Exit full screen' : 'Full screen'} className={ctrl}>
          {isFull ?<Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}
