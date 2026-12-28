import { useRef } from 'react';
import { CalendarClock, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { MatchItem } from '../types/sports';
import { MatchArtwork } from './MatchArtwork';

interface ShowcaseBandProps {
  matches: MatchItem[];
  onWatchMatch: (match: MatchItem) => void;
  onSeeMore: () => void;
}

export function ShowcaseBand({
  matches,
  onWatchMatch,
  onSeeMore,
}: ShowcaseBandProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === 'left' ? -360 : 360,
      behavior: 'smooth',
    });
  };

  return (
    <section className="relative overflow-hidden bg-canvas py-12 md:py-16">
      {/* Full-bleed atmospheric arena backdrop (global night clashes) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[400px] overflow-hidden md:h-[460px]">
        <img
          loading="lazy"
          decoding="async"
          src="/images/ucl_football_night_1798267077292.webp"
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-right opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/82 to-canvas/25" />
        <div className="absolute inset-0 bg-gradient-to-b from-canvas via-transparent to-canvas" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1480px] px-4 md:px-10">
        {/* Headline Block + Top-Right Controls */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-lg pt-12 md:pt-24">
            <h2
              className="font-display text-3xl font-extrabold tracking-tight text-white md:text-[2.65rem] md:leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              Front row seats for every Match Night
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75 md:text-base">
              Stream global night clashes including Abu Dhabi T10, Saudi Pro League, La Liga, Bundesliga, and Ligue 1 live with multi-language commentary.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onSeeMore}
              className="h-11 rounded-full border border-white/25 bg-black/50 px-4 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-white/50 hover:bg-black/80 whitespace-nowrap"
            >
              See more
            </button>
            <button
              type="button"
              onClick={() => scrollBy('left')}
              aria-label="Scroll matches left"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-sm hover:border-white/50 hover:bg-black/80"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy('right')}
              aria-label="Scroll matches right"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-sm hover:border-white/50 hover:bg-black/80"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Overlapping 4-column frameless poster cards (DAZN reference style) */}
        <div
          ref={scrollerRef}
          className="snap-shelf no-scrollbar mt-7 grid auto-cols-[82%] grid-flow-col gap-4 overflow-x-auto pb-2 sm:auto-cols-[46%] lg:grid-flow-row lg:grid-cols-4 lg:overflow-visible"
        >
          {matches.slice(0, 4).map((match) => (
            <button
              key={match.id}
              type="button"
              onClick={() => onWatchMatch(match)}
              className="min-h-11 group flex flex-col text-left"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-surface">
                <MatchArtwork
                  imageUrl={match.imageUrl}
                  visualKey={match.visualKey}
                  alt={match.title}
                  teamCodes={[match.home.code, match.away.code]}
                  className="transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                {/* Top-left crisp DAZN-style white timestamp / live chip */}
                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  {match.status === 'live' ? (
                    <span className="inline-flex items-center gap-1.5 rounded bg-white px-2 py-0.5 text-xs font-bold text-canvas">
                      <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
                      <span className="font-score">{match.clockLabel ?? 'LIVE'}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 text-xs font-bold text-canvas">
                      <CalendarClock className="h-3 w-3" />
                      <span className="font-score">{match.startTimeIST.replace('Tomorrow · ', 'TMRW ')}</span>
                    </span>
                  )}
                </div>

                {/* Bottom score or preview action overlay */}
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                  {match.status === 'live' ? (
                    <div className="flex items-baseline gap-2.5 text-white">
                      <span className="font-score text-sm font-bold">
                        {match.home.code} {match.home.score}
                      </span>
                      <span className="text-xs text-white/60">–</span>
                      <span className="font-score text-sm font-bold text-white/85">
                        {match.away.code} {match.away.score}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs font-semibold text-white/85">
                      Match Preview
                    </span>
                  )}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-canvas opacity-90 transition-transform group-hover:scale-105">
                    <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                  </span>
                </div>
              </div>

              {/* Clean typography directly on pure black canvas — no card border box! */}
              <h3 className="mt-3 font-display text-[15px] font-bold text-white transition-colors group-hover:text-white/80 truncate">
                {match.title}
              </h3>
              <p className="mt-0.5 text-sm text-text-secondary truncate">
                {match.tournament}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
