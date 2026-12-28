import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MatchItem } from '../types/sports';

interface LiveScoreStripProps {
  matches: MatchItem[];
  onSelectMatch: (match: MatchItem) => void;
  onViewAllScores: () => void;
}

export function LiveScoreStrip({
  matches,
  onSelectMatch,
  onViewAllScores,
}: LiveScoreStripProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const stripMatches = [...matches]
    .sort((a, b) => (a.status === 'live' ? 0 : 1) - (b.status === 'live' ? 0 : 1))
    .slice(0, 10);

  const scrollBy = (dir: 'left' | 'right') => {
    scrollerRef.current?.scrollBy({
      left: dir === 'left' ? -460 : 460,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="live-scores-strip"
      aria-label="Live Scores Ticker"
      className="bg-canvas py-6"
    >
      <div className="mx-auto max-w-[1480px] px-4 md:px-10">
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onViewAllScores}
            className="min-h-11 group inline-flex items-center gap-1 font-display text-lg font-bold tracking-tight text-white hover:opacity-90 transition-opacity"
          >
            <span>Live Scores</span>
            <ChevronRight className="h-4.5 w-4.5 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
          </button>

          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => scrollBy('left')}
              aria-label="Scroll live scores left"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-surface text-white/80 transition-colors hover:border-white/40 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy('right')}
              aria-label="Scroll live scores right"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-surface text-white/80 transition-colors hover:border-white/40 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div ref={scrollerRef} className="snap-shelf no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {stripMatches.map((match) => (
            <button
              key={match.id}
              type="button"
              onClick={() => onSelectMatch(match)}
              className="min-h-11 group flex min-w-[238px] shrink-0 flex-col justify-between rounded-xl bg-surface p-4 text-left transition-colors hover:bg-surface-elevated"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-text-secondary">
                <span className="truncate">{match.sport} · {match.matchFormat.split('·')[0].trim()}</span>
                {match.status === 'live' ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
                    <span className="font-score text-xs">{match.clockLabel ?? 'LIVE'}</span>
                  </span>
                ) : (
                  <span className="font-score text-xs shrink-0 text-text-secondary">
                    {match.startTimeIST.replace('Tomorrow · ', 'Tmrw ')}
                  </span>
                )}
              </div>

              <div className="mt-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-semibold text-white truncate">
                    <span
                      className="h-2.5 w-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: match.home.color }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{match.home.code}</span>
                  </span>
                  <span
                    key={`${match.id}-home-${match.home.score}`}
                    className="font-score text-sm font-bold text-white animate-score-bump"
                  >
                    {match.home.score}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-medium text-white/75 truncate">
                    <span
                      className="h-2.5 w-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: match.away.color }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{match.away.code}</span>
                  </span>
                  <span
                    key={`${match.id}-away-${match.away.score}`}
                    className="font-score text-sm font-medium text-white/75 animate-score-bump"
                  >
                    {match.away.score}
                  </span>
                </div>
              </div>

              <p className="mt-3 truncate border-t border-white/[0.06] pt-2.5 text-sm text-text-secondary group-hover:text-white/80">
                {match.statusLine}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
