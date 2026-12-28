import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SPLIT_HIGHLIGHTS, QuickfireDuel } from '../data/editorialData';
import { HighlightItem } from '../types/sports';

interface SplitHighlightsShelfProps {
  onPlayHighlight: (highlight: HighlightItem) => void;
  onExplore?: () => void;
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

function splitToHighlight(duel: QuickfireDuel): HighlightItem {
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

export function SplitHighlightsShelf({ onPlayHighlight, onExplore, embedded = false }: SplitHighlightsShelfProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: 'left' | 'right') => {
    scrollerRef.current?.scrollBy({
      left: dir === 'left' ? -420 : 420,
      behavior: 'smooth',
    });
  };

  return (
    <section
      aria-label="Extended and Match Highlights"
      className={embedded ? '' : 'mx-auto max-w-[1480px] px-4 py-10 md:px-10'}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExplore}
          hidden={embedded}
          className="min-h-11 group inline-flex items-center gap-1 font-display text-xl font-extrabold tracking-tight text-white md:text-2xl"
        >
          <span>Match Highlights &amp; Extended Replays</span>
          <ChevronRight className="h-5 w-5 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
        </button>

        <div className="ml-auto hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollBy('left')}
            aria-label="Scroll highlights left"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-surface text-white/80 hover:border-white/40 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy('right')}
            aria-label="Scroll highlights right"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-surface text-white/80 hover:border-white/40 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="snap-shelf no-scrollbar flex gap-4 overflow-x-auto pb-2"
      >
        {SPLIT_HIGHLIGHTS.map((duel) => (
          <button
            key={duel.id}
            type="button"
            onClick={() => onPlayHighlight(splitToHighlight(duel))}
            className="min-h-11 group flex w-[280px] shrink-0 flex-col text-left sm:w-[306px]"
          >
            <div className="card-lift relative aspect-video w-full overflow-hidden rounded-xl border border-white/[0.08] bg-surface">
              {/* Subtle dual-team accent bar along top edge */}
              <div className="absolute inset-x-0 top-0 z-10 grid h-1 grid-cols-2">
                <div style={{ backgroundColor: duel.homeColor }} />
                <div style={{ backgroundColor: duel.awayColor }} />
              </div>

              {duel.imageUrl ? (
                <img
                  loading="lazy"
                  decoding="async"
                  src={duel.imageUrl}
                  alt={duel.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                />
              ) : (
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(135deg, ${duel.homeColor}55 0%, #0E0E13 50%, ${duel.awayColor}55 100%)`,
                  }}
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/40 to-black/25" />

              {/* Center matchup code lockup */}
              <div className="relative z-10 flex h-full flex-col justify-between p-3.5 pt-4">
                <span className="self-start rounded bg-black/60 px-2 py-0.5 text-xs font-bold tracking-[0.08em] text-white/90 backdrop-blur-sm">
                  {duel.tournament}
                </span>

                <div className="flex items-end justify-between gap-2">
                  <div>
                    <div className="font-display text-lg font-extrabold tracking-tight text-white drop-shadow">
                      {duel.homeCode} <span className="text-xs font-medium text-white/60">vs</span> {duel.awayCode}
                    </div>
                    <div className="text-xs font-medium text-white/75">
                      {duel.league}
                    </div>
                  </div>
                  <span className="font-score rounded bg-black/82 px-2 py-0.5 text-xs font-semibold text-white">
                    {duel.duration}
                  </span>
                </div>
              </div>
            </div>

            {/* Clean unboxed metadata below */}
            <h3 className="mt-2.5 font-display text-sm font-bold text-white transition-colors group-hover:text-white/80 truncate">
              {duel.title}
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary truncate">
              {duel.duration.split(':')[0]}m · {duel.dateLabel} · {duel.language} · {duel.league}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}
