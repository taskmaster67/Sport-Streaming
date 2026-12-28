import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import {
  QUICKFIRE_DUELS,
  QUICKFIRE_LEAGUES,
  QuickfireDuel,
  QuickfireLeague,
} from '../data/editorialData';
import { HighlightItem } from '../types/sports';

interface QuickfireShelfProps {
  onPlayHighlight: (highlight: HighlightItem) => void;
  /** Inside the Highlights hub: no own heading or page padding. */
  embedded?: boolean;
}

function mapLeagueToSport(league: QuickfireDuel['league']): HighlightItem['sport'] {
  if (league === 'F1') return 'Motorsport';
  if (league === 'BBL' || league === 'T10') return 'Cricket';
  if (
    league === 'UCL' ||
    league === 'Saudi' ||
    league === 'EPL' ||
    league === 'La Liga' ||
    league === 'Bundesliga' ||
    league === 'Ligue 1' ||
    league === 'Serie A' ||
    league === 'MLS' ||
    league === 'ISL'
  ) {
    return 'Football';
  }
  return league;
}

function duelToHighlight(duel: QuickfireDuel): HighlightItem {
  return {
    id: duel.id,
    sport: mapLeagueToSport(duel.league),
    tournament: duel.tournament,
    title: duel.title,
    duration: duel.duration,
    views: duel.dateLabel,
    dateLabel: duel.dateLabel,
    imageUrl: duel.imageUrl,
    visualKey: duel.visualKey,
    summary: duel.summary,
  };
}

export function QuickfireShelf({ onPlayHighlight, embedded = false }: QuickfireShelfProps) {
  const [activeLeague, setActiveLeague] = useState<QuickfireLeague>('All');
  const scrollerRef = useRef<HTMLDivElement>(null);

  const items = QUICKFIRE_DUELS.filter((d) =>
    activeLeague === 'All' ? true : d.league === activeLeague
  );

  const scrollBy = (dir: 'left' | 'right') => {
    scrollerRef.current?.scrollBy({
      left: dir === 'left' ? -420 : 420,
      behavior: 'smooth',
    });
  };

  return (
    <section
      aria-label="Quickfire Highlights"
      className={embedded ? '' : 'mx-auto max-w-[1480px] px-4 py-10 md:px-10'}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className={embedded ? 'sr-only' : 'font-display text-xl font-extrabold tracking-tight text-white md:text-2xl'}>
          Quickfire Highlights
        </h2>

        <div className="ml-auto hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollBy('left')}
            aria-label="Scroll Quickfire highlights left"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-surface text-white/80 transition-colors hover:border-white/40 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy('right')}
            aria-label="Scroll Quickfire highlights right"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-surface text-white/80 transition-colors hover:border-white/40 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ZEE5-inspired stark white active filter button + bordered inactive league tabs */}
      <div className="no-scrollbar mb-5 flex items-center gap-2 overflow-x-auto pb-1">
        {QUICKFIRE_LEAGUES.map((league) => {
          const isActive = activeLeague === league;
          return (
            <button
              key={league}
              type="button"
              onClick={() => setActiveLeague(league)}
              className={`h-11 rounded-md border px-4 text-sm font-bold whitespace-nowrap shrink-0 transition-[color,background-color,border-color,box-shadow,transform] duration-200 ${
                isActive
                  ? 'border-white bg-white text-canvas'
                  : 'border-white/18 bg-transparent text-white/80 hover:border-white/45 hover:text-white'
              }`}
            >
              {league}
            </button>
          );
        })}
      </div>

      {/* Vertical split-color duel cards */}
      <div
        ref={scrollerRef}
        className="snap-shelf no-scrollbar flex gap-3.5 overflow-x-auto pb-3 pt-1"
      >
        {items.map((duel) => (
          <button
            key={duel.id}
            type="button"
            onClick={() => onPlayHighlight(duelToHighlight(duel))}
            className="min-h-11 group card-lift relative aspect-[2/3] w-[190px] shrink-0 overflow-hidden rounded-xl border border-white/10 text-left sm:w-[208px]"
          >
            {/* Split-color dynamic backdrop */}
            <div className="absolute inset-0 grid grid-cols-2">
              <div
                className="relative overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 50% 42%, rgba(255,255,255,0.22), transparent 65%), ${duel.homeColor}`,
                }}
              >
                <div className="flex h-full flex-col items-center justify-center pb-8">
                  <span
                    className={`font-display text-2xl font-extrabold tracking-tight ${
                      duel.homeTextDark ? 'text-canvas' : 'text-white'
                    }`}
                  >
                    {duel.homeCode}
                  </span>
                </div>
              </div>
              <div
                className="relative overflow-hidden border-l border-black/45"
                style={{
                  background: `radial-gradient(circle at 50% 42%, rgba(255,255,255,0.2), transparent 65%), ${duel.awayColor}`,
                }}
              >
                <div className="flex h-full flex-col items-center justify-center pb-8">
                  <span
                    className={`font-display text-2xl font-extrabold tracking-tight ${
                      duel.awayTextDark ? 'text-canvas' : 'text-white'
                    }`}
                  >
                    {duel.awayCode}
                  </span>
                </div>
              </div>
            </div>

            {/* Subtle image texture wash when available */}
            {duel.imageUrl && (
              <img
                loading="lazy"
                decoding="async"
                src={duel.imageUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-18 mix-blend-luminosity transition-opacity duration-300 group-hover:opacity-30"
              />
            )}

            {/* Vignette for readability */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/85" />

            {/* Top stacked QUICKFIRE HIGHLIGHTS header */}
            <div className="absolute inset-x-0 top-3.5 text-center">
              <div className="font-display text-xs font-extrabold italic leading-none tracking-[0.06em] text-white drop-shadow">
                QUICKFIRE
              </div>
              <div className="font-display mt-0.5 text-xs font-extrabold italic leading-none tracking-[0.08em] text-white/95 drop-shadow">
                HIGHLIGHTS
              </div>
            </div>

            {/* Hover Play overlay */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-canvas shadow-xl">
                <Play className="h-4.5 w-4.5 fill-current ml-0.5" />
              </span>
            </div>

            {/* Bottom duel scoreboard ribbon */}
            <div className="absolute inset-x-2.5 bottom-3 flex flex-col gap-1.5">
              <div className="flex items-center justify-between overflow-hidden rounded-md bg-black/78 px-2 py-1.5 text-xs font-bold tracking-wide text-white backdrop-blur-sm">
                <span className="truncate">{duel.homeCode}</span>
                <span className="font-score text-xs text-white/60">VS</span>
                <span className="truncate">{duel.awayCode}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-medium text-white/80 px-0.5">
                <span className="truncate">{duel.league}</span>
                <span className="font-score">{duel.duration}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
