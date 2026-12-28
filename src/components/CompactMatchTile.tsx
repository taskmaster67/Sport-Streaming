import { useEffect, useRef, useState } from 'react';
import { Bell, BellRing, Bookmark, BookmarkCheck, Play } from 'lucide-react';
import { MatchItem, TeamScore } from '../types/sports';

interface CompactMatchTileProps {
  match: MatchItem;
  isSaved: boolean;
  isReminded: boolean;
  onWatch: (match: MatchItem) => void;
  onToggleWatchlist: (id: string) => void;
  onToggleReminder: (id: string) => void;
}

/** Score changes since the last render flash briefly so they are noticed. */
function useScoreFlash(score: string) {
  const prev = useRef(score);
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (prev.current !== score) {
      prev.current = score;
      setFlash((n) => n + 1);
    }
  }, [score]);
  return flash;
}

/** Black or white crest text, whichever reads better on the team colour. */
function readableOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#FFFFFF";
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? "#070709" : "#FFFFFF";
}

function TeamRow({ team, live, leading }: { team: TeamScore; live: boolean; leading: boolean }) {
  const flash = useScoreFlash(team.score);
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[0.625rem] font-bold ring-1 ring-white/15"
          style={{ backgroundColor: team.color, color: readableOn(team.color) }}
          aria-hidden="true"
        >
          {team.code.slice(0, 3)}
        </span>
        <span className={`truncate text-sm ${leading ? 'font-semibold text-white' : 'text-text-subtle'}`}>{team.name}</span>
      </div>
      {live && (
        <span
          key={flash}
          className={`font-score shrink-0 rounded px-1.5 text-sm font-bold ${
            flash > 0 ? 'animate-score-flash' : ''
          } ${leading ? 'text-white' : 'text-text-subtle'}`}
        >
          {team.score}
        </span>
      )}
    </div>
  );
}

const leadingSide = (m: MatchItem): 'home' | 'away' | null => {
  const a = parseFloat(m.home.score);
  const b = parseFloat(m.away.score);
  if (Number.isNaN(a) || Number.isNaN(b) || a === b) return null;
  return a > b ? 'home' : 'away';
};

/**
 * Dense, photo-free match tile for scanning many games at once:
 * tournament, state, both teams with scores, and the main action.
 */
export function CompactMatchTile({
  match,
  isSaved,
  isReminded,
  onWatch,
  onToggleWatchlist,
  onToggleReminder,
}: CompactMatchTileProps) {
  const live = match.status === 'live';
  const lead = live ? leadingSide(match) : null;

  return (
    <article className="group flex flex-col rounded-xl border border-white/[0.07] bg-surface p-3.5 transition-colors hover:border-white/20 hover:bg-surface-elevated">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 text-xs">
          {live ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 font-bold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
              LIVE
              {match.clockLabel && <span className="font-score font-medium text-text-secondary">{match.clockLabel}</span>}
            </span>
          ) : (
            <span className="shrink-0 font-semibold text-white">{match.startTimeIST}</span>
          )}
          <span className="truncate text-text-muted">{match.tournament}</span>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <TeamRow team={match.home} live={live} leading={lead === 'home'} />
        <TeamRow team={match.away} live={live} leading={lead === 'away'} />
      </div>

      <p className="mt-2.5 truncate text-xs text-text-secondary">{match.statusLine}</p>

      <div className="mt-3 flex items-center gap-2 border-t border-white/[0.06] pt-3">
        <button
          type="button"
          onClick={() => onWatch(match)}
          className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-bold transition-colors ${
            live
              ? 'bg-accent text-canvas hover:bg-accent-hover'
              : 'bg-white/[0.08] text-white hover:bg-white/[0.14]'
          }`}
        >
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          <span>{live ? 'Watch' : 'Preview'}</span>
          <span className="sr-only">{match.title}</span>
        </button>
        {!live && (
          <button
            type="button"
            onClick={() => onToggleReminder(match.id)}
            aria-pressed={isReminded}
            aria-label={isReminded ? `Cancel reminder for ${match.title}` : `Remind me about ${match.title}`}
            className={`flex h-11 w-11 items-center justify-center rounded-lg transition-colors ${
              isReminded ? 'bg-white text-canvas' : 'bg-white/[0.06] text-white hover:bg-white/[0.12]'
            }`}
          >
            {isReminded ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
          </button>
        )}
        <button
          type="button"
          onClick={() => onToggleWatchlist(match.id)}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${match.title} from watchlist` : `Save ${match.title} to watchlist`}
          className={`flex h-11 w-11 items-center justify-center rounded-lg transition-colors ${
            isSaved ? 'bg-white text-canvas' : 'bg-white/[0.06] text-white hover:bg-white/[0.12]'
          }`}
        >
          {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
        </button>
      </div>
    </article>
  );
}
