import { useEffect, useState } from 'react';
import { TOURNAMENT_TABLES } from '../data/sportsData';
import { MatchItem } from '../types/sports';
import { MatchCard } from './MatchCard';

interface TournamentsViewProps {
  matches: MatchItem[];
  watchlistIds: string[];
  remindedIds: string[];
  initialTournamentId?: string;
  onWatchMatch: (match: MatchItem) => void;
  onToggleWatchlist: (matchId: string) => void;
  onToggleReminder: (matchId: string) => void;
  onSelectTournament?: (tournamentId: string) => void;
}

export function TournamentsView({
  matches,
  watchlistIds,
  remindedIds,
  initialTournamentId,
  onWatchMatch,
  onToggleWatchlist,
  onToggleReminder,
  onSelectTournament,
}: TournamentsViewProps) {
  const [activeTournamentId, setActiveTournamentId] = useState(
    initialTournamentId ?? TOURNAMENT_TABLES[0].id
  );

  useEffect(() => {
    if (initialTournamentId) {
      setActiveTournamentId(initialTournamentId);
    }
  }, [initialTournamentId]);

  const activeTable =
    TOURNAMENT_TABLES.find((t) => t.id === activeTournamentId) ?? TOURNAMENT_TABLES[0];

  const LEAGUE_MATCHERS: Record<string, string[]> = {
    ipl: ['ipl'],
    pkl: ['kabaddi', 'pkl'],
    isl: ['indian super league', 'isl'],
    laliga: ['la liga'],
    bundesliga: ['bundesliga'],
    ucl: ['champions league', 'ucl'],
    spl: ['saudi'],
    bbl: ['big bash', 'bbl'],
    ligue1: ['ligue 1'],
    fih: ['fih', 'hockey'],
  };

  const keywords = LEAGUE_MATCHERS[activeTable.id] ?? [];
  const leagueMatches = matches.filter((m) =>
    keywords.some((kw) => m.tournament.toLowerCase().includes(kw) || m.matchFormat.toLowerCase().includes(kw))
  );
  const relatedMatches =
    leagueMatches.length > 0
      ? leagueMatches
      : matches.filter((m) => m.sport === activeTable.sport);

  return (
    <div className="mx-auto max-w-[1480px] px-4 py-8 md:px-10">
      <div className="border-b border-white/[0.08] pb-6">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white md:text-4xl">
          Tournaments &amp; Standings
        </h1>
        <p className="mt-2 text-sm md:text-base text-text-secondary">
          Official points tables, net run rates, and fixtures across Indian and global flagship leagues.
        </p>
      </div>

      {/* League Switcher Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {TOURNAMENT_TABLES.map((table) => (
          <button
            key={table.id}
            type="button"
            onClick={() => {
              setActiveTournamentId(table.id);
              onSelectTournament?.(table.id);
            }}
            className={`min-h-11 rounded-lg px-4 py-2.5 text-left transition-colors ${
              activeTournamentId === table.id
                ? 'bg-white text-canvas'
                : 'bg-surface text-white/80 hover:bg-surface-elevated hover:text-white'
            }`}
          >
            <div className="text-xs font-bold whitespace-nowrap">{table.shortName}</div>
            <div className="text-xs opacity-70 whitespace-nowrap">{table.sport} · {table.season}</div>
          </button>
        ))}
      </div>

      {/* Points Table */}
      <section className="mt-6 overflow-hidden rounded-2xl bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">{activeTable.name}</h2>
            <p className="text-sm text-text-secondary">{activeTable.season} · Top standings snapshot</p>
          </div>
          <span className="text-xs text-text-secondary">{activeTable.rows.length} teams shown</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-sm font-medium text-text-muted">
                <th className="py-3 pl-5 pr-3 w-12">Pos</th>
                <th className="py-3 pr-4">Team</th>
                <th className="py-3 px-3 text-right">P</th>
                <th className="py-3 px-3 text-right">W</th>
                <th className="py-3 px-3 text-right">L</th>
                <th className="py-3 px-3 text-right">T/D</th>
                <th className="py-3 px-3 text-right">{activeTable.metricHeader}</th>
                <th className="py-3 px-3 text-right">Pts</th>
                <th className="py-3 pl-3 pr-5 text-right">Form</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {activeTable.rows.map((row) => (
                <tr key={row.code} className="hover:bg-white/[0.03] transition-colors">
                  <td className="font-score py-3.5 pl-5 pr-3 text-sm font-semibold text-text-secondary">
                    {row.pos}
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="font-semibold text-white">{row.team}</div>
                    <div className="text-xs text-text-muted">{row.code}</div>
                  </td>
                  <td className="font-score py-3.5 px-3 text-right text-white/80">{row.played}</td>
                  <td className="font-score py-3.5 px-3 text-right text-white/80">{row.won}</td>
                  <td className="font-score py-3.5 px-3 text-right text-white/80">{row.lost}</td>
                  <td className="font-score py-3.5 px-3 text-right text-text-secondary">{row.tied}</td>
                  <td className="font-score py-3.5 px-3 text-right text-white/80">{row.metricLabel}</td>
                  <td className="font-score py-3.5 px-3 text-right font-bold text-white">{row.points}</td>
                  <td className="py-3.5 pl-3 pr-5">
                    <div className="flex items-center justify-end gap-1">
                      {row.form.map((res, idx) => (
                        <span
                          key={`${row.code}-${idx}`}
                          className={`font-score flex h-6 w-6 items-center justify-center rounded text-xs font-semibold ${
                            res === 'W'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : res === 'L'
                              ? 'bg-live/20 text-red-300'
                              : 'bg-white/10 text-white/80'
                          }`}
                        >
                          {res}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {relatedMatches.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-lg font-bold text-white">
            Featured {activeTable.shortName} Matches
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedMatches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                isSaved={watchlistIds.includes(match.id)}
                isReminded={remindedIds.includes(match.id)}
                onWatch={onWatchMatch}
                onToggleWatchlist={onToggleWatchlist}
                onToggleReminder={onToggleReminder}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
