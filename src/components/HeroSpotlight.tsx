import { useEffect, useState } from 'react';
import { Bookmark, Check, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { AudioLanguage, MatchItem } from '../types/sports';
import { MatchArtwork } from './MatchArtwork';

interface HeroSpotlightProps {
  matches: MatchItem[];
  watchlistIds: string[];
  preferredLanguage: AudioLanguage;
  onWatch: (match: MatchItem) => void;
  onToggleWatchlist: (matchId: string) => void;
}

export function HeroSpotlight({
  matches,
  watchlistIds,
  preferredLanguage,
  onWatch,
  onToggleWatchlist,
}: HeroSpotlightProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  // Hover/touch/focus pause temporarily; the pause button pauses until pressed again.
  const [isPaused, setIsPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const safeIndex = activeIndex % matches.length;
  const activeMatch = matches[safeIndex];
  const isSaved = watchlistIds.includes(activeMatch.id);

  useEffect(() => {
    if (isPaused || userPaused || matches.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % matches.length);
    }, 8500);
    return () => window.clearInterval(timer);
  }, [isPaused, userPaused, matches.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + matches.length) % matches.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % matches.length);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    setTouchStartX(e.changedTouches[0]?.clientX ?? null);
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX === null) {
      setIsPaused(false);
      return;
    }
    const endX = e.changedTouches[0]?.clientX ?? touchStartX;
    const deltaX = endX - touchStartX;
    if (deltaX > 48) {
      handlePrev();
    } else if (deltaX < -48) {
      handleNext();
    }
    setTouchStartX(null);
    setIsPaused(false);
  };

  const selectedAudio = activeMatch.languages.includes(preferredLanguage)
    ? preferredLanguage
    : activeMatch.languages[0];

  return (
    <section
      className="relative w-full overflow-hidden bg-canvas"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsPaused(false);
      }}
      aria-roledescription="carousel"
      aria-label="Featured matches"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Full-bleed edge-to-edge hero matching DAZN proportion */}
      <div className="relative h-[540px] sm:h-[600px] lg:h-[680px] w-full">
        <div className="hero-parallax absolute inset-0">
        <div key={activeMatch.id} className="absolute inset-0 animate-fade-in overflow-hidden">
          <div className="h-full w-full animate-hero-pan">
            <MatchArtwork
              imageUrl={activeMatch.imageUrl}
              visualKey={activeMatch.visualKey}
              alt={activeMatch.title}
              isHero
              priority={safeIndex === 0}
              teamCodes={[activeMatch.home.code, activeMatch.away.code]}
            />
          </div>
        </div>
        </div>

        {/* Pure black atmospheric edge scrims matching DAZN hero */}
        <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/68 to-canvas/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/25 to-canvas/35" />

        {/* Bottom-left editorial hero lockup */}
        <div className="hero-fade relative z-10 mx-auto flex h-full max-w-[1480px] flex-col justify-end px-4 pb-10 md:px-10 md:pb-14">
          <div className="max-w-xl">
            {/* Clean league wordmark kicker */}
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-white/90 md:text-sm">
              {activeMatch.status === 'live' && (
                <>
                  <span className="inline-flex items-center gap-1.5 text-white">
                    <span className="h-2 w-2 rounded-full bg-live" aria-hidden="true" />
                    <span>Live</span>
                  </span>
                  <span aria-hidden="true" className="text-white/60">·</span>
                </>
              )}
              <span className="font-display tracking-tight">{activeMatch.tournament}</span>
              <span aria-hidden="true" className="text-white/60">·</span>
              <span className="text-white/75 font-medium">{activeMatch.city}</span>
            </div>

            <h1
              className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              {activeMatch.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-white/75 md:text-base">
              {activeMatch.statusLine} · {activeMatch.status === 'live' ? 'Watch live' : 'Streams'} in{' '}
              {activeMatch.resolution} with {selectedAudio} commentary.
              {selectedAudio !== preferredLanguage && (
                <span className="text-white/60"> {preferredLanguage} isn't available for this match.</span>
              )}
            </p>

            {/* Clean subtitle without duplicate inline score block */}
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/65">
              <span>{activeMatch.viewers}</span>
              <span aria-hidden="true">·</span>
              <span>{activeMatch.matchFormat}</span>
            </div>

            {/* DAZN-style stark solid white primary CTA */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onWatch(activeMatch)}
                className="inline-flex h-12 min-w-[168px] items-center justify-center gap-2 rounded-md bg-accent px-7 text-sm font-bold text-canvas whitespace-nowrap shrink-0 hover:bg-accent-hover transition-colors"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>
                  {activeMatch.status === 'live' ? 'Watch Live' : 'Preview Match'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWatchlist(activeMatch.id)}
                className="inline-flex h-12 items-center gap-2 rounded-md bg-white/14 px-5 text-sm font-semibold text-white backdrop-blur-sm whitespace-nowrap shrink-0 hover:bg-white/22 transition-colors"
              >
                {isSaved ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>In Watchlist</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" />
                    <span>Watchlist</span>
                  </>
                )}
              </button>
            </div>

            {/* Elongated bar + dot pagination indicator (exact DAZN reference) */}
            <div className="mt-8 flex items-center gap-1">
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? 'Resume automatic slide rotation' : 'Pause automatic slide rotation'}
                className="mr-1 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white hover:border-white/55"
              >
                {userPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured match"
                className="mr-1 hidden h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white transition-colors hover:border-white/55 hover:bg-black/70 sm:flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured match"
                className="mr-1 hidden h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white transition-colors hover:border-white/55 hover:bg-black/70 sm:flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <div className="flex items-center" role="group" aria-label="Choose featured match">
              {matches.map((item, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'true' : undefined}
                    aria-label={`Slide ${idx + 1} of ${matches.length}: ${item.title}`}
                    onClick={() => setActiveIndex(idx)}
                    className="group/dot flex h-11 items-center px-1.5"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-colors duration-300 ${
                        isActive ? 'w-7 origin-left animate-dot-grow bg-white' : 'w-1.5 bg-white/60 group-hover/dot:bg-white/85'
                      }`}
                    />
                  </button>
                );
              })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
