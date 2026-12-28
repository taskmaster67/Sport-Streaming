import { Bell, BellRing, Bookmark, Check, Play } from 'lucide-react';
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
        className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-surface cursor-pointer"
      >
        <MatchArtwork
          imageUrl={match.imageUrl}
          visualKey={match.visualKey}
          alt={match.title}
          teamCodes={[match.home.code, match.away.code]}
          className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

        {/* Crisp white DAZN-style top-left status/time tag */}
        {match.status === 'live' ? (
          <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded bg-white px-2 py-0.5 text-xs font-bold text-canvas">
            <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
            <span>LIVE</span>
            {match.clockLabel && (
              <span className="font-score text-canvas/80">· {match.clockLabel}</span>
            )}
          </div>
        ) : (
          <div className="absolute left-3 top-3 rounded bg-white px-2 py-0.5 text-xs font-bold text-canvas">
            {match.startTimeIST}
          </div>
        )}

        {/* Score bug overlay for live matches */}
        {match.status === 'live' && (
          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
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

            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-canvas opacity-95 transition-transform group-hover:scale-105">
              <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
            </span>
          </div>
        )}
      </div>

      {/* Frameless typography directly on obsidian black canvas */}
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onWatch(match)}
            className="block text-left font-display text-[15px] font-bold leading-snug text-white hover:text-white/80 transition-colors truncate w-full"
          >
            {match.title}
          </button>
          <p className="mt-0.5 text-sm text-text-secondary truncate">
            {match.tournament} · {match.venue}
          </p>
          <p className="mt-0.5 text-sm text-text-muted truncate">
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
                  ? 'bg-white text-canvas'
                  : 'bg-surface text-text-secondary hover:bg-surface-hover hover:text-white'
              }`}
            >
              {isReminded ? <BellRing className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleWatchlist(match.id)}
            aria-label={isSaved ? `Remove ${match.title} from watchlist` : `Add ${match.title} to watchlist`}
            aria-pressed={isSaved}
            className={`flex h-11 w-11 items-center justify-center rounded-md transition-colors ${
              isSaved
                ? 'bg-white text-canvas'
                : 'bg-surface text-text-secondary hover:bg-surface-hover hover:text-white'
            }`}
          >
            {isSaved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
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
