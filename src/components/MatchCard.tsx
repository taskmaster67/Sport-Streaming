import { Bell, BellRing, Bookmark, Play } from 'lucide-react';
import { HighlightItem, MatchItem } from '../types/sports';
import { MatchArtwork } from './MatchArtwork';

interface MatchCardProps {
  match: MatchItem;
  isSaved: boolean;
  isReminded: boolean;
  onWatch: (match: MatchItem) => void;
  onToggleWatchlist: (matchId: string) => void;
  onToggleReminder: (matchId: string) => void;
}

export function MatchCard({
  match,
  isSaved,
  isReminded,
  onWatch,
  onToggleWatchlist,
  onToggleReminder,
}: MatchCardProps) {
  return (
    <article className="group flex flex-col">
      <div
        role="button"
        tabIndex={0}
        aria-label={match.status === 'live' ? `Watch ${match.title} live` : `Preview ${match.title}`}
        onClick={() => onWatch(match)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onWatch(match);
          }
        }}
        className="relative aspect-video w-full cursor-pointer overflow-hidden rounded-lg bg-surface ring-1 ring-white/10 transition-shadow duration-200 group-hover:ring-white/40"
      >
        <MatchArtwork
          imageUrl={match.imageUrl}
          visualKey={match.visualKey}
          alt={match.title}
          teamCodes={[match.home.code, match.away.code]}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

        {/* Same tags as community streams: red LIVE badge, or a white time tag */}
        {match.status === 'live' ? (
          <div className="absolute left-2 top-2 flex items-center gap-1">
            <span className="rounded bg-live px-1.5 py-0.5 text-xs font-bold uppercase tracking-wide text-white">Live</span>
            {match.clockLabel && (
              <span className="rounded bg-black/70 px-1.5 py-0.5 font-score text-xs font-semibold text-white">{match.clockLabel}</span>
            )}
          </div>
        ) : (
          <div className="absolute left-2 top-2 rounded-md bg-white px-2 py-1 text-xs font-semibold text-black">
            {match.startTimeIST}
          </div>
        )}

        {/* Score bug overlay for live matches */}
        {match.status === 'live' && (
          <div className="absolute bottom-2.5 left-3 right-3 flex items-end gap-2">
            <div className="flex items-baseline gap-2.5 text-white">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs font-semibold text-white/75">{match.home.code}</span>
                <span className="font-score text-sm font-bold">{match.home.score}</span>
              </div>
              <span className="text-xs text-white/60">vs</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs font-semibold text-white/75">{match.away.code}</span>
                <span className="font-score text-sm font-bold text-white/85">{match.away.score}</span>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Frameless typography directly on obsidian black canvas */}
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onWatch(match)}
            className="block w-full truncate text-left text-[15px] font-semibold leading-snug text-white hover:underline hover:decoration-white/40 hover:underline-offset-4"
          >
            {match.title}
          </button>
          <p className="mt-1.5 truncate text-sm text-text-subtle">{match.tournament}</p>
          <p className="truncate text-sm text-text-secondary">
            {match.statusLine}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
          {match.status === 'upcoming' && (
            <button
              type="button"
              onClick={() => onToggleReminder(match.id)}
              aria-label={isReminded ? `Remove reminder for ${match.title}` : `Remind me about ${match.title}`}
              aria-pressed={isReminded}
              className={`flex h-11 w-11 items-center justify-center rounded-md transition-colors ${
                isReminded
                  ? 'bg-white/[0.12] text-white'
                  : 'text-text-secondary hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              {isReminded ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleWatchlist(match.id)}
            aria-label={isSaved ? `Remove ${match.title} from Saved` : `Save ${match.title}`}
            aria-pressed={isSaved}
            className={`flex h-11 w-11 items-center justify-center rounded-md transition-colors ${
              isSaved
                ? 'bg-white/[0.12] text-white'
                : 'text-text-secondary hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
}

interface HighlightCardProps {
  highlight: HighlightItem;
  onPlayHighlight: (highlight: HighlightItem) => void;
}

export function HighlightCard({ highlight, onPlayHighlight }: HighlightCardProps) {
  return (
    <button
      type="button"
      onClick={() => onPlayHighlight(highlight)}
      className="min-h-11 group relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-surface text-left"
    >
      <MatchArtwork
        imageUrl={highlight.imageUrl}
        visualKey={highlight.visualKey}
        alt={highlight.title}
        className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/45 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-3.5">
        <h3 className="font-display text-sm font-bold leading-snug text-white line-clamp-1">
          {highlight.title}
        </h3>
        <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-white/80">
          <Play className="h-2.5 w-2.5 fill-current" />
          <span>Highlight · {highlight.duration}</span>
        </p>
      </div>
    </button>
  );
}
