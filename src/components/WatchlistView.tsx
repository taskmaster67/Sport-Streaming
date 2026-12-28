import { AudioLanguage, MatchItem } from '../types/sports';
import { ALL_AUDIO_LANGUAGES } from '../data/sportsData';
import { MatchCard } from './MatchCard';

interface WatchlistViewProps {
  matches: MatchItem[];
  watchlistIds: string[];
  remindedIds: string[];
  preferredLanguage: AudioLanguage;
  onChangeLanguage: (lang: AudioLanguage) => void;
  onWatchMatch: (match: MatchItem) => void;
  onToggleWatchlist: (matchId: string) => void;
  onToggleReminder: (matchId: string) => void;
  onClearWatchlist?: () => void;
  onBrowseHome: () => void;
}

export function WatchlistView({
  matches,
  watchlistIds,
  remindedIds,
  preferredLanguage,
  onChangeLanguage,
  onWatchMatch,
  onToggleWatchlist,
  onToggleReminder,
  onClearWatchlist,
  onBrowseHome,
}: WatchlistViewProps) {
  const savedMatches = matches.filter((m) => watchlistIds.includes(m.id));
  const remindedMatches = matches.filter(
    (m) => remindedIds.includes(m.id) && !watchlistIds.includes(m.id)
  );

  return (
    <div className="mx-auto max-w-[1480px] px-4 py-8 md:px-10">
      <div className="flex flex-col gap-5 border-b border-white/[0.08] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">
            Watchlist &amp; Reminders
          </h1>
          <p className="mt-1.5 text-sm md:text-base text-text-secondary">
            Your saved streams, kickoff reminders, and default regional commentary language.
          </p>
        </div>

        {/* Default Audio Preference */}
        <div>
          <p className="mb-2 text-sm text-text-secondary">Preferred Commentary Language</p>
          <div className="flex flex-wrap gap-1.5">
            {ALL_AUDIO_LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onChangeLanguage(lang)}
                className={`min-h-11 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  preferredLanguage === lang
                    ? 'bg-white text-canvas'
                    : 'bg-surface text-text-subtle hover:bg-surface-elevated hover:text-white'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Saved Matches */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-white">
            Saved Matches ({savedMatches.length})
          </h2>
          {savedMatches.length > 0 && onClearWatchlist && (
            <button
              type="button"
              onClick={onClearWatchlist}
              className="min-h-11 text-sm font-medium text-text-secondary underline underline-offset-4 hover:text-white"
            >
              Clear all
            </button>
          )}
        </div>
        {savedMatches.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {savedMatches.map((match) => (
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
        ) : (
          <div className="rounded-xl border border-white/[0.08] bg-surface px-6 py-12 text-center">
            <p className="text-sm md:text-base font-medium text-white">Your watchlist is empty</p>
            <p className="mt-1 text-sm text-text-secondary">
              Bookmark any live match or upcoming fixture to keep it right here.
            </p>
            <button
              type="button"
              onClick={onBrowseHome}
              className="mt-5 inline-flex h-11 items-center rounded-lg bg-accent px-5 text-sm font-bold text-canvas hover:bg-accent-hover"
            >
              Browse Live Sports
            </button>
          </div>
        )}
      </section>

      {/* Reminders (non-duplicate upcoming alerts) */}
      {remindedMatches.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-lg font-semibold text-white">
            Upcoming Reminders ({remindedMatches.length})
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {remindedMatches.map((match) => (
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
