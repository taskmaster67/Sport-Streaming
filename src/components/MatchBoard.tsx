import { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { MatchItem, SportType } from '../types/sports';
import { CompactMatchTile } from './CompactMatchTile';

interface MatchBoardProps {
  id?: string;
  title: string;
  subtitle?: string;
  matches: MatchItem[];
  watchlistIds: string[];
  remindedIds: string[];
  /** Sport chips; omit to hide the filter row. */
  sports?: SportType[];
  selectedSport?: SportType;
  onSelectSport?: (sport: SportType) => void;
  /** Right side of the heading, e.g. the freshness label. */
  meta?: ReactNode;
  seeAllHref?: string;
  seeAllLabel?: string;
  /** Show at most this many tiles (the rest live behind "See all"). */
  limit?: number;
  emptyText: string;
  onWatch: (match: MatchItem) => void;
  onToggleWatchlist: (id: string) => void;
  onToggleReminder: (id: string) => void;
}

/** A titled grid of compact match tiles, optionally filtered by sport. */
export function MatchBoard({
  id,
  title,
  subtitle,
  matches,
  watchlistIds,
  remindedIds,
  sports,
  selectedSport = 'All',
  onSelectSport,
  meta,
  seeAllHref,
  seeAllLabel = 'See all',
  limit,
  emptyText,
  onWatch,
  onToggleWatchlist,
  onToggleReminder,
}: MatchBoardProps) {
  const shown = limit ? matches.slice(0, limit) : matches;
  const headingId = id ? `${id}-title` : undefined;

  return (
    <section id={id} aria-labelledby={headingId} className="mx-auto max-w-[1480px] px-4 py-8 md:px-10 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <span className="horizon-rule" aria-hidden="true" />
          <h2 id={headingId} className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white md:text-3xl">
            {title}
            <span className="ml-2 align-middle font-score text-base font-semibold text-text-muted">{matches.length}</span>
          </h2>
          {subtitle && <p className="mt-1 text-sm text-text-secondary md:text-base">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-4">
          {meta}
          {seeAllHref && (
            <a
              href={seeAllHref}
              className="group inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-white/80 transition-colors hover:text-white"
            >
              {seeAllLabel}
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {sports && onSelectSport && (
        <div className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by sport">
          {sports.map((sport) => {
            const active = sport === selectedSport;
            return (
              <button
                key={sport}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectSport(sport)}
                className={`h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors ${
                  active ? 'bg-white text-canvas' : 'bg-surface text-white/75 hover:bg-surface-elevated hover:text-white'
                }`}
              >
                {sport}
              </button>
            );
          })}
        </div>
      )}

      {shown.length > 0 ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {shown.map((m) => (
            <CompactMatchTile
              key={m.id}
              match={m}
              isSaved={watchlistIds.includes(m.id)}
              isReminded={remindedIds.includes(m.id)}
              onWatch={onWatch}
              onToggleWatchlist={onToggleWatchlist}
              onToggleReminder={onToggleReminder}
            />
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-white/12 px-6 py-10 text-center">
          <p className="text-sm text-text-secondary">{emptyText}</p>
          {selectedSport !== 'All' && onSelectSport && (
            <button
              type="button"
              onClick={() => onSelectSport('All')}
              className="mt-3 min-h-11 px-3 text-sm font-semibold text-white underline underline-offset-4"
            >
              Show all sports
            </button>
          )}
        </div>
      )}
    </section>
  );
}
