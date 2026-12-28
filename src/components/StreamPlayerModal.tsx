import { useState, useRef, useEffect } from 'react';
import {
  Bell,
  BellRing,
  Bookmark,
  CalendarClock,
  Check,
  Maximize2,
  Minimize2,
  Pause,
  PictureInPicture2,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AudioLanguage,
  CameraAngle,
  MatchItem,
  VideoQuality,
} from '../types/sports';
import { MatchArtwork } from './MatchArtwork';
import { backdropClose, useModal } from '../hooks/useModal';

interface StreamPlayerModalProps {
  match: MatchItem;
  isSaved: boolean;
  isReminded: boolean;
  preferredLanguage: AudioLanguage;
  onChangeLanguage: (lang: AudioLanguage) => void;
  onToggleWatchlist: (matchId: string) => void;
  onToggleReminder: (matchId: string) => void;
  onMinimize: () => void;
  onClose: () => void;
}

type SideTab = 'commentary' | 'scorecard' | 'stats' | 'lineups';

const CAMERA_ANGLES: CameraAngle[] = [
  'Main Feed',
  'Tactical Cam',
  'Dugout Cam',
  'Hero Cam',
];

const QUALITIES: VideoQuality[] = ['4K UHD', '1080p HD', '720p', 'Auto'];

const ANGLE_TRANSFORMS: Record<CameraAngle, string> = {
  'Main Feed': 'scale-100 object-center',
  'Tactical Cam': 'scale-[1.12] object-top',
  'Dugout Cam': 'scale-[1.18] object-left-bottom',
  'Hero Cam': 'scale-[1.22] object-right',
};

function getBallTone(ball: string): string {
  if (ball === '6') return 'bg-white text-canvas';
  if (ball === '4') return 'bg-emerald-600 text-white';
  if (ball === 'W') return 'bg-live text-white';
  return 'bg-white/10 text-[#E4E4E7]';
}

const PREFS_STORAGE_KEY = 'khelstream_player_prefs';

function loadPlayerPrefs(): {
  isMuted: boolean;
  cameraAngle: CameraAngle;
  quality: VideoQuality;
} {
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return { isMuted: false, cameraAngle: 'Main Feed', quality: '4K UHD' };
    const parsed = JSON.parse(raw) as Partial<{
      isMuted: boolean;
      cameraAngle: CameraAngle;
      quality: VideoQuality;
    }>;
    return {
      isMuted: typeof parsed.isMuted === 'boolean' ? parsed.isMuted : false,
      cameraAngle: CAMERA_ANGLES.includes(parsed.cameraAngle as CameraAngle)
        ? (parsed.cameraAngle as CameraAngle)
        : 'Main Feed',
      quality: QUALITIES.includes(parsed.quality as VideoQuality)
        ? (parsed.quality as VideoQuality)
        : '4K UHD',
    };
  } catch {
    return { isMuted: false, cameraAngle: 'Main Feed', quality: '4K UHD' };
  }
}

export function StreamPlayerModal({
  match,
  isSaved,
  isReminded,
  preferredLanguage,
  onChangeLanguage,
  onToggleWatchlist,
  onToggleReminder,
  onMinimize,
  onClose,
}: StreamPlayerModalProps) {
  const initialPrefs = useRef(loadPlayerPrefs()).current;
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(initialPrefs.isMuted);
  const [cameraAngle, setCameraAngle] = useState<CameraAngle>(initialPrefs.cameraAngle);
  const [quality, setQuality] = useState<VideoQuality>(initialPrefs.quality);
  const [sideTab, setSideTab] = useState<SideTab>('commentary');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const isLive = match.status === 'live';

  // Escape closes the settings popover first, then the player.
  const showSettingsRef = useRef(showSettings);
  showSettingsRef.current = showSettings;
  useModal(dialogRef, onClose, {
    onEscapeCapture: () => {
      if (showSettingsRef.current) {
        setShowSettings(false);
        return true;
      }
      return false;
    },
  });

  // Close the settings popover on any click outside it.
  useEffect(() => {
    if (!showSettings) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!settingsRef.current?.contains(e.target as Node)) setShowSettings(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [showSettings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({ isMuted, cameraAngle, quality })
      );
    } catch {
      // Ignore storage errors
    }
  }, [isMuted, cameraAngle, quality]);

  const selectedAudio = match.languages.includes(preferredLanguage)
    ? preferredLanguage
    : match.languages[0];

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    const el = playerContainerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {
        // Ignore if sandbox denies fullscreen
      });
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-0 backdrop-blur-sm md:p-6 animate-fade-in"
      onClick={backdropClose(onClose)}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={isLive ? `Watching ${match.title}` : `${match.title} — match preview`}
        tabIndex={-1}
        className="flex h-full w-full max-w-[1380px] flex-col overflow-hidden bg-surface-sunken md:h-[min(860px,92vh)] md:rounded-2xl md:border md:border-white/10">
        {/* Top theater header */}
        <div className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="min-w-0">
              <p className="text-sm text-text-secondary truncate">
                {match.sport} · {match.tournament} · {match.venue}
              </p>
              <h2 className="font-display text-sm font-semibold text-white truncate md:text-base">
                {match.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleWatchlist(match.id)}
              className="hidden h-11 items-center gap-1.5 rounded-lg border border-white/12 px-3 text-sm font-medium text-white hover:bg-white/10 sm:inline-flex"
            >
              {isSaved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
              <span>{isSaved ? 'Saved' : 'Watchlist'}</span>
            </button>
            {isLive && (
            <button
              type="button"
              onClick={onMinimize}
              aria-label="Minimize to mini player"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/12 text-text-subtle hover:bg-white/10 hover:text-white"
            >
              <PictureInPicture2 className="h-4 w-4" />
            </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close player"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/12 text-text-subtle hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Split Layout: Broadcast Viewport + Companion Match Center */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Left: Interactive Live Video Stream */}
          <div className="flex flex-1 flex-col bg-black min-w-0">
            <div
              ref={playerContainerRef}
              className="relative aspect-video w-full overflow-hidden bg-canvas lg:aspect-auto lg:flex-1"
            >
              <MatchArtwork
                imageUrl={match.imageUrl}
                visualKey={match.visualKey}
                alt={match.title}
                isHero
                className={`transition-transform duration-500 ease-out ${ANGLE_TRANSFORMS[cameraAngle]} ${
                  isPlaying ? 'opacity-100' : 'opacity-65'
                }`}
              />

              {/* Subtle cinematic broadcast vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-canvas/90 via-transparent to-canvas/45" />

              {/* Top Broadcast Score Bug */}
              <div className="absolute left-3 right-3 top-3 flex items-start justify-between gap-3 md:left-4 md:right-4 md:top-4">
                <div aria-live="polite" aria-atomic="true" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-canvas/86 px-3.5 py-2 text-xs text-white backdrop-blur-md">
                  {match.status === 'live' && (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                      <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
                      <span>LIVE</span>
                    </span>
                  )}
                  <span className="font-semibold">{match.home.code}</span>
                  <span className="font-score text-sm font-semibold">{match.home.score}</span>
                  <span className="text-white/60">vs</span>
                  <span className="font-semibold text-text-subtle">{match.away.code}</span>
                  <span className="font-score text-sm font-medium text-text-subtle">{match.away.score}</span>
                  {match.clockLabel && (
                    <span className="font-score text-xs text-text-secondary">
                      {match.clockLabel}
                    </span>
                  )}
                </div>

                <div className="hidden rounded-lg bg-canvas/82 px-2.5 py-1.5 text-xs font-medium text-text-subtle backdrop-blur-md sm:block">
                  {cameraAngle} · {selectedAudio} · {quality}
                </div>
              </div>

              {/* Pre-match overlay: upcoming matches have nothing to play yet */}
              {!isLive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/55 px-6 text-center">
                  <CalendarClock className="h-10 w-10 text-white/85" aria-hidden="true" />
                  <div>
                    <p className="text-sm md:text-base font-medium text-white/75">
                      {match.status === 'completed' ? 'Match finished' : 'Match starts'}
                    </p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-white md:text-3xl">
                      {match.status === 'completed' ? match.statusLine : match.startTimeIST}
                    </p>
                  </div>
                  {match.status === 'upcoming' && (
                    <button
                      type="button"
                      onClick={() => onToggleReminder(match.id)}
                      aria-pressed={isReminded}
                      className={`inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-bold transition-colors ${
                        isReminded ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-accent text-canvas hover:bg-accent-hover'
                      }`}
                    >
                      {isReminded ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
                      <span>{isReminded ? 'Reminder set' : 'Remind me'}</span>
                    </button>
                  )}
                </div>
              )}

              {/* Pause Overlay */}
              {isLive && !isPlaying && (
                <button
                  type="button"
                  onClick={() => setIsPlaying(true)}
                  className="absolute inset-0 flex items-center justify-center bg-black/25"
                  aria-label="Resume broadcast"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-canvas shadow-xl">
                    <Play className="h-7 w-7 fill-current ml-0.5" />
                  </span>
                </button>
              )}

              {/* Bottom Playback Controls Bar (live only) */}
              {isLive && (
              <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-2 px-3 pb-3 pt-10 md:px-4 md:pb-4">
                {/* Live progress track */}
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
                  <div className="h-full w-full bg-white" />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? 'Pause stream' : 'Play stream'}
                      className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                      className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                    >
                      {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                    <span className="ml-1 text-xs font-medium text-white/90 whitespace-nowrap">
                      {match.viewers}
                    </span>
                  </div>

                  <div ref={settingsRef} className="relative flex items-center gap-2">
                    <button
                      type="button"
                      aria-expanded={showSettings}
                      aria-haspopup="true"
                      onClick={() => setShowSettings((s) => !s)}
                      className="h-11 rounded-lg bg-white/10 px-3 text-sm font-medium text-white hover:bg-white/20 whitespace-nowrap"
                    >
                      {quality} · {selectedAudio}
                    </button>
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      aria-label="Toggle fullscreen"
                      className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                    >
                      {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                    </button>

                    {showSettings && (
                      <div className="absolute bottom-11 right-0 z-20 w-60 rounded-xl border border-white/12 bg-surface p-3.5 shadow-2xl">
                        <p className="text-sm font-semibold text-text-secondary">Video Quality</p>
                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                          {QUALITIES.map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => setQuality(q)}
                              className={`min-h-11 rounded-md px-2 py-1.5 text-sm font-medium ${
                                quality === q
                                  ? 'bg-white text-canvas'
                                  : 'bg-white/[0.06] text-text-subtle hover:bg-white/12'
                              }`}
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                        <p className="mt-3 text-sm font-semibold text-text-secondary">Audio Feed</p>
                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                          {match.languages.map((lang) => (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => onChangeLanguage(lang)}
                              className={`min-h-11 rounded-md px-2 py-1.5 text-sm font-medium ${
                                selectedAudio === lang
                                  ? 'bg-white/20 text-white'
                                  : 'bg-white/[0.06] text-text-subtle hover:bg-white/12'
                              }`}
                            >
                              {lang}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              )}
            </div>

            {/* Multi-Cam Angle Selector Bar */}
            {isLive && (
            <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] bg-surface px-4 py-2.5 overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-1.5">
                <span className="mr-2 text-xs text-text-secondary whitespace-nowrap">Camera Angle</span>
                {CAMERA_ANGLES.map((angle) => (
                  <button
                    key={angle}
                    type="button"
                    onClick={() => setCameraAngle(angle)}
                    className={`min-h-11 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                      cameraAngle === angle
                        ? 'bg-white text-canvas'
                        : 'bg-white/[0.05] text-text-subtle hover:bg-white/10'
                    }`}
                  >
                    {angle}
                  </button>
                ))}
              </div>
              {match.recentBalls && (
                <div className="hidden items-center gap-1.5 sm:flex shrink-0">
                  <span className="mr-1 text-xs text-text-secondary">Last 6</span>
                  {match.recentBalls.map((ball, i) => (
                    <span
                      key={`${ball}-${i}`}
                      className={`font-score flex h-6 w-6 items-center justify-center rounded text-xs font-semibold ${getBallTone(ball)}`}
                    >
                      {ball}
                    </span>
                  ))}
                </div>
              )}
            </div>
            )}
          </div>

          {/* Right: Live Companion Match Center */}
          <aside className="flex w-full shrink-0 flex-col border-t border-white/[0.08] bg-surface lg:w-[390px] lg:border-l lg:border-t-0 min-h-0 flex-1 lg:flex-none">
            {/* Win Probability Strip */}
            <div className="border-b border-white/[0.07] px-4 py-3">
              <div className="flex items-center justify-between text-xs font-medium text-text-subtle">
                <span>{match.home.code} Win Prob · <span className="font-score text-white">{match.winProbHome}%</span></span>
                <span>{match.away.code} · <span className="font-score text-white">{100 - match.winProbHome}%</span></span>
              </div>
              <div className="relative mt-2 h-1.5 overflow-hidden rounded-full bg-white/25">
                <div
                  className="absolute inset-0 origin-left bg-white transition-transform duration-300"
                  style={{ transform: `scaleX(${match.winProbHome / 100})` }}
                />
              </div>
              <p className="mt-2 text-sm text-text-secondary">{match.statusLine}</p>
            </div>

            {/* Companion Tabs */}
            <div className="grid grid-cols-4 border-b border-white/[0.08] text-xs font-medium">
              {(
                [
                  { id: 'commentary', label: 'Live Feed' },
                  { id: 'scorecard', label: 'Scorecard' },
                  { id: 'stats', label: 'Stats' },
                  { id: 'lineups', label: 'Lineups' },
                ] as { id: SideTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSideTab(tab.id)}
                  aria-pressed={sideTab === tab.id}
                  className={`min-h-11 relative py-3.5 text-center whitespace-nowrap transition-colors ${
                    sideTab === tab.id ? 'text-white' : 'text-text-secondary hover:text-white'
                  }`}
                >
                  {tab.label}
                  {sideTab === tab.id && (
                    <span className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-white" />
                  )}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {sideTab === 'commentary' && (
                <div className="space-y-4">
                  {match.commentary.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex gap-3 border-b border-white/[0.06] pb-3.5 last:border-b-0"
                    >
                      <div className="flex w-11 shrink-0 flex-col items-start gap-1">
                        <span className="font-score text-xs font-semibold text-white">
                          {entry.marker}
                        </span>
                        {entry.tag && entry.tag !== 'INFO' && (
                          <span
                            className={`font-score rounded px-1.5 py-0.5 text-xs font-semibold ${
                              entry.tag === '6'
                                ? 'bg-white text-canvas'
                                : entry.tag === '4' || entry.tag === 'GOAL' || entry.tag === 'PT'
                                ? 'bg-emerald-600/90 text-white'
                                : 'bg-live text-white'
                            }`}
                          >
                            {entry.tag}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm leading-relaxed text-white/90">
                          {entry.text}
                        </p>
                        <p className="mt-1 text-sm text-text-muted">
                          {entry.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {sideTab === 'scorecard' && (
                <div className="space-y-5">
                  {match.batting && match.bowling ? (
                    <>
                      <div>
                        <h3 className="mb-2 text-sm font-semibold text-text-secondary">
                          {match.home.name} Batting
                        </h3>
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="border-b border-white/10 text-sm text-text-muted">
                              <th className="py-1.5 font-medium">Batter</th>
                              <th className="py-1.5 text-right font-medium">R</th>
                              <th className="py-1.5 text-right font-medium">B</th>
                              <th className="py-1.5 text-right font-medium">SR</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/[0.06]">
                            {match.batting.map((b) => (
                              <tr key={b.name}>
                                <td className="py-2 pr-2">
                                  <div className={`font-medium ${b.isStriker ? 'text-white' : 'text-text-subtle'}`}>
                                    {b.name}
                                  </div>
                                  <div className="text-xs text-text-muted">{b.status}</div>
                                </td>
                                <td className="font-score py-2 text-right font-semibold text-white">{b.runs}</td>
                                <td className="font-score py-2 text-right text-text-secondary">{b.balls}</td>
                                <td className="font-score py-2 text-right text-text-secondary">{b.sr.toFixed(1)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div>
                        <h3 className="mb-2 text-sm font-semibold text-text-secondary">
                          {match.away.name} Bowling
                        </h3>
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="border-b border-white/10 text-sm text-text-muted">
                              <th className="py-1.5 font-medium">Bowler</th>
                              <th className="py-1.5 text-right font-medium">O</th>
                              <th className="py-1.5 text-right font-medium">R</th>
                              <th className="py-1.5 text-right font-medium">W</th>
                              <th className="py-1.5 text-right font-medium">EC</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/[0.06]">
                            {match.bowling.map((bw) => (
                              <tr key={bw.name}>
                                <td className="py-2 pr-2 text-text-subtle">{bw.name}</td>
                                <td className="font-score py-2 text-right text-text-secondary">{bw.overs}</td>
                                <td className="font-score py-2 text-right text-text-secondary">{bw.runs}</td>
                                <td className="font-score py-2 text-right font-semibold text-white">{bw.wickets}</td>
                                <td className="font-score py-2 text-right text-text-secondary">{bw.econ.toFixed(1)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-white/[0.08] bg-surface p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-white">{match.home.name}</span>
                          <span className="font-score text-2xl font-bold text-white">{match.home.score}</span>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3">
                          <span className="text-sm font-medium text-text-subtle">{match.away.name}</span>
                          <span className="font-score text-2xl font-semibold text-text-subtle">{match.away.score}</span>
                        </div>
                        <p className="mt-3 text-sm text-text-secondary">{match.statusLine}</p>
                      </div>

                      <div className="space-y-2 text-xs text-text-secondary">
                        <div className="flex justify-between border-b border-white/[0.06] py-2">
                          <span>Format</span>
                          <span className="text-white">{match.matchFormat}</span>
                        </div>
                        <div className="flex justify-between border-b border-white/[0.06] py-2">
                          <span>Venue</span>
                          <span className="text-white">{match.venue}, {match.city}</span>
                        </div>
                        <div className="flex justify-between py-2">
                          <span>Stream Quality</span>
                          <span className="text-white">{match.resolution}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {sideTab === 'stats' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-white">
                    <span>{match.home.code}</span>
                    <span className="text-text-muted">Match Comparison</span>
                    <span>{match.away.code}</span>
                  </div>
                  {match.stats.map((row) => (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-score font-semibold text-white">{row.home}</span>
                        <span className="text-text-secondary">{row.label}</span>
                        <span className="font-score font-medium text-text-subtle">{row.away}</span>
                      </div>
                      <div className="flex h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="bg-white"
                          style={{ width: `${row.homePct}%` }}
                        />
                        <div
                          className="bg-white/25"
                          style={{ width: `${100 - row.homePct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {sideTab === 'lineups' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="mb-2.5 text-sm font-semibold text-white">{match.home.name}</h3>
                    <ul className="space-y-1.5 text-sm text-text-subtle">
                      {match.lineups.home.map((player) => (
                        <li key={player} className="border-b border-white/[0.05] pb-1.5 truncate">
                          {player}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="mb-2.5 text-sm font-semibold text-white">{match.away.name}</h3>
                    <ul className="space-y-1.5 text-sm text-text-subtle">
                      {match.lineups.away.map((player) => (
                        <li key={player} className="border-b border-white/[0.05] pb-1.5 truncate">
                          {player}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
