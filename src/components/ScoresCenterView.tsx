import { useState } from 'react';
import { ChevronDown, ChevronUp, Pause, Play, Radio } from 'lucide-react';
import { MatchItem, SportType } from '../types/sports';
import { SPORTS_FILTER } from '../data/sportsData';

interface ScoresCenterViewProps {
  matches: MatchItem[];
  liveUpdatesEnabled: boolean;
  onToggleLiveUpdates: () => void;
  onWatchMatch: (match: MatchItem) => void;
}

export function ScoresCenterView({
  matches,
  liveUpdatesEnabled,
  onToggleLiveUpdates,
  onWatchMatch,
}: ScoresCenterViewProps) {
  const [sportFilter, setSportFilter] = useState<SportType>('All');
  const [expandedId, setExpandedId] = useState<string | null>(matches[0]?.id ?? null);

  const filtered = matches.filter((m) =>
    sportFilter === 'All' ? true : m.sport === sportFilter
  );

  return (
    <div className="mx-auto max-w-[1480px] px-4 py-8 md:px-10">
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">
            Live Scores &amp; Scorecards
          </h1>
          <p className="mt-1.5 text-sm md:text-base text-text-secondary">
            Ball-by-ball cricket, PKL raids, ISL derbies, hockey, and badminton updates across India.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleLiveUpdates}
          className="inline-flex h-11 items-center gap-2 self-start rounded-lg border border-white/15 bg-surface px-4 text-sm font-medium text-white hover:bg-surface-elevated md:self-auto whitespace-nowrap"
        >
          {liveUpdatesEnabled ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              <span>Pause Live Updates</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Resume Live Updates</span>
            </>
          )}
        </button>
      </div>

      {/* Sport Filter Segmented Tabs */}
      <div className="no-scrollbar mt-5 flex items-center gap-1.5 overflow-x-auto pb-1">
        {SPORTS_FILTER.map((sport) => (
          <button
            key={sport}
            type="button"
            onClick={() => setSportFilter(sport)}
            className={`min-h-11 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              sportFilter === sport
                ? 'bg-white text-canvas'
                : 'bg-surface text-text-secondary hover:bg-surface-elevated hover:text-white'
            }`}
          >
            {sport}
          </button>
        ))}
      </div>

      {/* Scoreboard Rows */}
      <div className="mt-6 space-y-4">
        {filtered.map((match) => {
          const isExpanded = expandedId === match.id;
          return (
            <section
              key={match.id}
              className="overflow-hidden rounded-xl border border-white/[0.08] bg-surface"
            >
              {/* Summary Header Row */}
              <div className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between md:p-5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                    {match.status === 'live' ? (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                        <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
                        <span>Live</span>
                      </span>
                    ) : (
                      <span className="font-medium text-text-subtle">{match.startTimeIST}</span>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{match.sport}</span>
                    <span aria-hidden="true">·</span>
                    <span>{match.tournament}</span>
                    <span aria-hidden="true">·</span>
                    <span>{match.venue}</span>
                  </div>

                  {/* Teams & Scores */}
                  <div className="mt-3 grid max-w-xl gap-2.5 sm:grid-cols-2 sm:gap-6">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-3 w-3 rounded-sm shrink-0"
                          style={{ backgroundColor: match.home.color }}
                        />
                        <span className="font-display text-base font-semibold text-white truncate">
                          {match.home.name}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          key={`${match.id}-sc-h-${match.home.score}`}
                          className="font-score text-lg font-bold text-white animate-score-bump"
                        >
                          {match.home.score}
                        </span>
                        {match.home.subScore && (
                          <span className="font-score ml-1.5 text-xs text-text-secondary">
                            {match.home.subScore}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-3 w-3 rounded-sm shrink-0"
                          style={{ backgroundColor: match.away.color }}
                        />
                        <span className="font-display text-base font-medium text-text-subtle truncate">
                          {match.away.name}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          key={`${match.id}-sc-a-${match.away.score}`}
                          className="font-score text-lg font-semibold text-text-subtle animate-score-bump"
                        >
                          {match.away.score}
                        </span>
                        {match.away.subScore && (
                          <span className="font-score ml-1.5 text-xs text-text-muted">
                            {match.away.subScore}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm text-text-subtle">{match.statusLine}</p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2.5 shrink-0">
                  {match.status === 'live' && (
                    <button
                      type="button"
                      onClick={() => onWatchMatch(match)}
                      className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-bold text-canvas hover:bg-accent-hover whitespace-nowrap"
                    >
                      <Radio className="h-3.5 w-3.5" />
                      <span>Watch Live</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : match.id)}
                    className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 text-sm font-medium text-white/90 hover:bg-white/10 whitespace-nowrap"
                  >
                    <span>{isExpanded ? 'Hide Details' : 'Scorecard'}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Expanded Details Drawer */}
              {isExpanded && (
                <div className="border-t border-white/[0.07] bg-surface-sunken p-4 md:p-5">
                  <div className="grid gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                      {match.batting && match.bowling ? (
                        <div className="space-y-5">
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                              <thead>
                                <tr className="border-b border-white/10 text-sm text-text-muted">
                                  <th className="py-2 font-medium">Batter</th>
                                  <th className="py-2 text-right font-medium">R</th>
                                  <th className="py-2 text-right font-medium">B</th>
                                  <th className="py-2 text-right font-medium">4s</th>
                                  <th className="py-2 text-right font-medium">6s</th>
                                  <th className="py-2 text-right font-medium">SR</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/[0.06]">
                                {match.batting.map((b) => (
                                  <tr key={b.name}>
                                    <td className="py-2.5 pr-3">
                                      <span className={`font-medium ${b.isStriker ? 'text-white' : 'text-text-subtle'}`}>
                                        {b.name}
                                      </span>
                                      <span className="ml-2 text-xs text-text-muted">{b.status}</span>
                                    </td>
                                    <td className="font-score py-2.5 text-right font-semibold text-white">{b.runs}</td>
                                    <td className="font-score py-2.5 text-right text-text-secondary">{b.balls}</td>
                                    <td className="font-score py-2.5 text-right text-text-secondary">{b.fours}</td>
                                    <td className="font-score py-2.5 text-right text-text-secondary">{b.sixes}</td>
                                    <td className="font-score py-2.5 text-right text-text-secondary">{b.sr.toFixed(1)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {match.bowling && match.bowling.length > 0 && (
                            <div className="overflow-x-auto border-t border-white/[0.07] pt-4">
                              <table className="w-full text-left text-sm">
                                <thead>
                                  <tr className="border-b border-white/10 text-sm text-text-muted">
                                    <th className="py-2 font-medium">Bowler</th>
                                    <th className="py-2 text-right font-medium">O</th>
                                    <th className="py-2 text-right font-medium">M</th>
                                    <th className="py-2 text-right font-medium">R</th>
                                    <th className="py-2 text-right font-medium">W</th>
                                    <th className="py-2 text-right font-medium">Econ</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.06]">
                                  {match.bowling.map((bw) => (
                                    <tr key={bw.name}>
                                      <td className="py-2 pr-3 font-medium text-text-subtle">{bw.name}</td>
                                      <td className="font-score py-2 text-right text-text-secondary">{bw.overs}</td>
                                      <td className="font-score py-2 text-right text-text-secondary">{bw.maidens}</td>
                                      <td className="font-score py-2 text-right text-text-secondary">{bw.runs}</td>
                                      <td className="font-score py-2 text-right font-semibold text-white">{bw.wickets}</td>
                                      <td className="font-score py-2 text-right text-text-secondary">{bw.econ.toFixed(2)}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}

                          {match.recentBalls && (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs text-text-secondary">Recent balls:</span>
                              {match.recentBalls.map((ball, idx) => (
                                <span
                                  key={`${match.id}-ball-${idx}`}
                                  className={`font-score flex h-7 w-7 items-center justify-center rounded text-xs font-semibold ${
                                    ball === '6'
                                      ? 'bg-white text-canvas'
                                      : ball === '4'
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-white/10 text-white/90'
                                  }`}
                                >
                                  {ball}
                                </span>
                              ))}
                              {match.crr && (
                                <span className="font-score ml-auto text-xs text-text-secondary">
                                  CRR {match.crr} · RRR {match.rrr}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-3.5">
                          <h3 className="text-sm font-semibold text-text-secondary">Match Breakdown</h3>
                          {match.stats.map((stat) => (
                            <div key={stat.label} className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-score font-semibold text-white">{stat.home}</span>
                                <span className="text-text-secondary">{stat.label}</span>
                                <span className="font-score font-medium text-text-subtle">{stat.away}</span>
                              </div>
                              <div className="flex h-1.5 overflow-hidden rounded-full bg-white/10">
                                <div className="bg-white" style={{ width: `${stat.homePct}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Recent Commentary */}
                    <div className="border-t border-white/[0.07] pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-text-secondary">Latest Commentary</h3>
                        <span className="font-score text-xs text-text-secondary">
                          Win Prob: {match.home.code} {match.winProbHome}%
                        </span>
                      </div>
                      <div className="space-y-3">
                        {match.commentary.slice(0, 3).map((item) => (
                          <div key={item.id} className="flex gap-3 text-xs">
                            <span className="font-score w-10 shrink-0 font-semibold text-white">
                              {item.marker}
                            </span>
                            <p className="leading-relaxed text-text-subtle">{item.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-xl border border-white/[0.08] bg-surface px-6 py-12 text-center">
            <p className="text-sm md:text-base font-medium text-white">No matches listed for {sportFilter} right now.</p>
            <p className="mt-1 text-sm text-text-secondary">Switch back to All to explore live cricket, football, kabaddi, hockey, and badminton action.</p>
            <button
              type="button"
              onClick={() => setSportFilter('All')}
              className="mt-4 inline-flex h-11 items-center rounded-lg bg-accent px-4 text-sm font-bold text-canvas hover:bg-accent-hover"
            >
              Show All Sports
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
