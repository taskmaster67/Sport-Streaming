import { useState } from 'react';
import { Undo2 } from 'lucide-react';
import { Scoreboard, cricketDone, formatOvers } from '../data/channels';
import { ScoreBug } from './StreamBits';

/** One-tap scoring for creators, built for a phone held at the boundary. */
export function ScoreControls({ sb, onChange }: { sb: Scoreboard; onChange: (sb: Scoreboard) => void }) {
  const [history, setHistory] = useState<Scoreboard[]>([]);
  const [period, setPeriod] = useState(sb.kind === 'points' ? sb.period : '');

  const apply = (next: Scoreboard) => {
    setHistory((h) => [...h.slice(-30), sb]);
    onChange(next);
  };
  const undo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    onChange(prev);
  };

  const btn = 'h-12 rounded-lg bg-white/[0.08] font-score text-base font-bold text-white hover:bg-white/[0.16] disabled:opacity-40';

  return (
    <div className="rounded-xl border border-white/[0.07] bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold text-white">Live scoreboard</p>
        <ScoreBug sb={sb} />
      </div>

      {sb.kind === 'cricket' ? (
        <>
          <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8" role="group" aria-label="Score this ball">
            {[0, 1, 2, 3, 4, 6].map((r) => (
              <button
                key={r}
                type="button"
                disabled={cricketDone(sb)}
                onClick={() => apply({ ...sb, runs: sb.runs + r, balls: sb.balls + 1 })}
                aria-label={r === 0 ? 'Dot ball' : `${r} run${r === 1 ? '' : 's'}`}
                className={`${btn} ${r === 4 || r === 6 ? 'text-accent' : ''}`}
              >
                {r === 0 ? '•' : r}
              </button>
            ))}
            <button type="button" disabled={cricketDone(sb)} onClick={() => apply({ ...sb, runs: sb.runs + 1 })} aria-label="Wide or no-ball, 1 extra" className={btn}>
              Wd
            </button>
            <button
              type="button"
              disabled={cricketDone(sb)}
              onClick={() => apply({ ...sb, wickets: sb.wickets + 1, balls: sb.balls + 1 })}
              aria-label="Wicket"
              className={`${btn} bg-live/80 hover:bg-live`}
            >
              W
            </button>
          </div>
          <p className="mt-2 text-xs text-text-muted">
            {formatOvers(sb.balls)} of {sb.maxOvers} overs{cricketDone(sb) ? ' · innings complete' : ''}
          </p>
        </>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {(['home', 'away'] as const).map((side) => {
              const key = side === 'home' ? 'homeScore' : 'awayScore';
              return (
                <div key={side}>
                  <p className="text-xs font-semibold text-text-subtle">{side === 'home' ? sb.home : sb.away}</p>
                  <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                    <button type="button" onClick={() => apply({ ...sb, [key]: Math.max(0, sb[key] - 1) })} aria-label={`${side === 'home' ? sb.home : sb.away} minus 1`} className={btn}>
                      −1
                    </button>
                    <button type="button" onClick={() => apply({ ...sb, [key]: sb[key] + 1 })} aria-label={`${side === 'home' ? sb.home : sb.away} plus 1`} className={`${btn} text-accent`}>
                      +1
                    </button>
                    <button type="button" onClick={() => apply({ ...sb, [key]: sb[key] + 2 })} aria-label={`${side === 'home' ? sb.home : sb.away} plus 2`} className={btn}>
                      +2
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              apply({ ...sb, period: period.trim().slice(0, 16) });
            }}
          >
            <label htmlFor="sb-period" className="sr-only">
              Period or clock
            </label>
            <input
              id="sb-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="Period, e.g. 2nd half or 67′"
              maxLength={16}
              className="h-11 min-w-0 flex-1 rounded-lg border border-white/12 bg-canvas px-3 text-base text-white placeholder:text-text-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent md:text-sm"
            />
            <button type="submit" className="h-11 rounded-lg bg-white/[0.08] px-4 text-sm font-semibold text-white hover:bg-white/[0.14]">
              Set
            </button>
          </form>
        </>
      )}
      <button
        type="button"
        onClick={undo}
        disabled={history.length === 0}
        className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-text-subtle hover:bg-white/[0.08] hover:text-white disabled:opacity-40"
      >
        <Undo2 className="h-4 w-4" aria-hidden="true" />
        Undo last
      </button>
    </div>
  );
}
