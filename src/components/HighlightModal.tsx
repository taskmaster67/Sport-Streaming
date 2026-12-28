import { useEffect, useRef, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';
import { HighlightItem } from '../types/sports';
import { MatchArtwork } from './MatchArtwork';
import { backdropClose, useModal } from '../hooks/useModal';

interface HighlightModalProps {
  highlight: HighlightItem;
  onClose: () => void;
}

export function HighlightModal({ highlight, onClose }: HighlightModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(24);
  const dialogRef = useRef<HTMLDivElement>(null);
  useModal(dialogRef, onClose);

  useEffect(() => {
    if (!isPlaying) return;
    const t = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 2));
    }, 500);
    return () => window.clearInterval(t);
  }, [isPlaying]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm animate-fade-in"
      onClick={backdropClose(onClose)}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={highlight.title}
        tabIndex={-1}
        className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/12 bg-surface">
        <div className="relative aspect-video w-full bg-black">
          <MatchArtwork
            imageUrl={highlight.imageUrl}
            visualKey={highlight.visualKey}
            alt={highlight.title}
            isHero
            className={isPlaying ? 'opacity-100' : 'opacity-70'}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-canvas/90 via-transparent to-canvas/45" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close highlight"
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-lg bg-canvas/80 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 space-y-2">
            <button
              type="button"
              aria-label={`Seek highlight (${progress}% played)`}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                if (rect.width <= 0) return;
                const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                setProgress(Math.round(pct));
              }}
              className="group flex h-6 w-full items-center"
            >
              <div className="h-1.5 w-full origin-center scale-y-[0.67] overflow-hidden rounded-full bg-white/25 transition-transform group-hover:scale-y-100">
                <div
                  className="h-full w-full origin-left bg-white transition-transform duration-200"
                  style={{ transform: `scaleX(${progress / 100})` }}
                />
              </div>
            </button>
            <div className="flex items-center justify-between text-xs text-white">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex h-11 items-center gap-1.5 rounded-md bg-white/15 px-4 font-medium hover:bg-white/25"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <span className="font-score text-text-subtle">{highlight.duration}</span>
            </div>
          </div>
        </div>

        <div className="p-5">
          <p className="text-sm text-text-secondary">
            {highlight.sport} · {highlight.tournament} · {highlight.views} · {highlight.dateLabel}
          </p>
          <h2 className="mt-1.5 font-display text-lg font-bold text-white">
            {highlight.title}
          </h2>
          <p className="mt-2 text-sm md:text-base leading-relaxed text-text-subtle">
            {highlight.summary}
          </p>
        </div>
      </div>
    </div>
  );
}
