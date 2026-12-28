import { Maximize2, X } from 'lucide-react';
import { MatchItem } from '../types/sports';
import { MatchArtwork } from './MatchArtwork';

interface MiniPlayerProps {
  match: MatchItem;
  onExpand: () => void;
  onClose: () => void;
}

export function MiniPlayer({ match, onExpand, onClose }: MiniPlayerProps) {
  return (
    <div className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-3 z-40 w-[264px] overflow-hidden rounded-xl border border-white/15 bg-surface shadow-2xl md:bottom-5 md:right-5 md:w-[300px] animate-fade-in">
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <MatchArtwork
          imageUrl={match.imageUrl}
          visualKey={match.visualKey}
          alt={match.title}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-canvas/90 via-transparent to-canvas/50" />

        {match.status === 'live' && (
          <div className="absolute left-2.5 top-2 inline-flex items-center gap-1.5 rounded bg-canvas/82 px-2 py-0.5 text-xs font-semibold text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
            <span>LIVE</span>
          </div>
        )}

        <div className="absolute right-2 top-2 flex items-center gap-1">
          <button
            type="button"
            onClick={onExpand}
            aria-label="Expand stream player"
            className="flex h-11 w-11 items-center justify-center rounded-md bg-canvas/80 text-white hover:bg-white hover:text-canvas"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mini player"
            className="flex h-11 w-11 items-center justify-center rounded-md bg-canvas/80 text-white hover:bg-white/20"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onExpand}
          aria-label={`Expand ${match.title}`}
          className="absolute bottom-2 left-2.5 right-2.5 flex items-baseline justify-between gap-2 text-left text-white"
        >
          <span className="truncate text-xs font-semibold">{match.home.code} vs {match.away.code}</span>
          <span className="font-score text-xs font-semibold shrink-0">
            {match.home.score} – {match.away.score}
          </span>
        </button>
      </div>
    </div>
  );
}
