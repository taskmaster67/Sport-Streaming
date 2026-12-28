import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  GripHorizontal,
  Play,
  X,
} from 'lucide-react';
import { MatchItem } from '../types/sports';

interface LiveScoreFlyoverProps {
  liveMatches: MatchItem[];
  bottomRightReservePx?: number;
  onWatchMatch: (match: MatchItem) => void;
}

interface Position {
  x: number;
  y: number;
}

// New key on purpose: earlier saved positions often sat over the match grid.
const POS_STORAGE_KEY = 'cielstream_flyover_pos';
const MARGIN = 8;
const SNAP_MARGIN = 16;

function loadSavedPosition(): Position | null {
  try {
    const raw = window.localStorage.getItem(POS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Position;
    if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function LiveScoreFlyover({
  liveMatches,
  bottomRightReservePx = 16,
  onWatchMatch,
}: LiveScoreFlyoverProps) {
  const [index, setIndex] = useState(0);
  // Starts as a small score pill; the full card opens only when asked for.
  const [collapsed, setCollapsed] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const [flashText, setFlashText] = useState<string | null>(null);

  const [position, setPosition] = useState<Position | null>(() => loadSavedPosition());
  const [isDragging, setIsDragging] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const prevScoresRef = useRef<Record<string, string>>({});
  const dragOriginRef = useRef<{
    pointerId: number;
    startPointerX: number;
    startPointerY: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  const safeIndex = liveMatches.length > 0 ? index % liveMatches.length : 0;
  const activeMatch = liveMatches[safeIndex];

  const clampPosition = useCallback((x: number, y: number): Position => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    const width = rect?.width ?? 160;
    const height = rect?.height ?? 48;
    const isMobile = window.innerWidth < 768;
    const topMin = isMobile ? 64 : 76;
    const onRightHalf = x + width / 2 >= window.innerWidth / 2;
    const bottomMin = isMobile
      ? 68
      : onRightHalf
      ? Math.max(16, bottomRightReservePx)
      : 16;
    const maxX = Math.max(MARGIN, window.innerWidth - width - MARGIN);
    const maxY = Math.max(topMin, window.innerHeight - height - bottomMin);
    return {
      x: Math.max(MARGIN, Math.min(maxX, x)),
      y: Math.max(topMin, Math.min(maxY, y)),
    };
  }, [bottomRightReservePx]);

  const snapToSide = useCallback((x: number, y: number): Position => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    const width = rect?.width ?? 160;
    const height = rect?.height ?? 48;
    const isMobile = window.innerWidth < 768;
    const edgeGap = isMobile ? 12 : SNAP_MARGIN;
    const topMin = isMobile ? 64 : 76;
    const centerX = x + width / 2;
    const snapLeft = centerX < window.innerWidth / 2;
    const snapX = snapLeft
      ? edgeGap
      : Math.max(edgeGap, window.innerWidth - width - edgeGap);
    const bottomMin = isMobile
      ? 68
      : !snapLeft
      ? Math.max(16, bottomRightReservePx)
      : 16;
    const maxY = Math.max(topMin, window.innerHeight - height - bottomMin);
    return {
      x: snapX,
      y: Math.max(topMin, Math.min(maxY, y)),
    };
  }, [bottomRightReservePx]);

  // Re-snap on viewport resize or state size change so it stays docked cleanly to its side
  useEffect(() => {
    const reSnap = () => {
      setPosition((prev) => (prev ? snapToSide(prev.x, prev.y) : null));
    };
    window.addEventListener('resize', reSnap);
    return () => window.removeEventListener('resize', reSnap);
  }, [snapToSide]);

  useEffect(() => {
    if (position) {
      const id = window.requestAnimationFrame(() => {
        setPosition((prev) => (prev ? snapToSide(prev.x, prev.y) : null));
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [collapsed, dismissed, bottomRightReservePx, snapToSide]);

  // Persist position whenever user finishes moving it
  useEffect(() => {
    if (!isDragging && position) {
      try {
        window.localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(position));
      } catch {
        // Ignore storage errors
      }
    }
  }, [isDragging, position]);

  // Auto-cycle slowly through live matches unless collapsed/dismissed/dragging
  useEffect(() => {
    if (dismissed || collapsed || isDragging || liveMatches.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % liveMatches.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [dismissed, collapsed, isDragging, liveMatches.length]);

  // Detect live score changes on active match
  useEffect(() => {
    if (!activeMatch) return;
    const key = activeMatch.id;
    const signature = `${activeMatch.home.score}|${activeMatch.away.score}|${activeMatch.clockLabel ?? ''}`;
    const prev = prevScoresRef.current[key];
    prevScoresRef.current[key] = signature;

    if (prev && prev !== signature) {
      const latest = activeMatch.commentary[0];
      const tagLabel =
        latest?.tag && latest.tag !== 'INFO'
          ? latest.tag === '4'
            ? 'FOUR!'
            : latest.tag === '6'
            ? 'SIX!'
            : latest.tag === 'GOAL'
            ? 'GOAL!'
            : latest.tag === 'PT'
            ? 'POINT!'
            : latest.tag
          : 'Score updated';
      setFlashText(tagLabel);
      const t = window.setTimeout(() => setFlashText(null), 2600);
      return () => window.clearTimeout(t);
    }
  }, [activeMatch?.id, activeMatch?.home.score, activeMatch?.away.score, activeMatch?.clockLabel]);

  const startDrag = (e: React.PointerEvent<HTMLElement>) => {
    // Only drag with primary button on mouse
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginRef.current = {
      pointerId: e.pointerId,
      startPointerX: e.clientX,
      startPointerY: e.clientY,
      startX: rect.left,
      startY: rect.top,
      moved: false,
    };
    setIsDragging(true);
  };

  const moveDrag = (e: React.PointerEvent<HTMLElement>) => {
    const origin = dragOriginRef.current;
    if (!origin || origin.pointerId !== e.pointerId) return;
    const dx = e.clientX - origin.startPointerX;
    const dy = e.clientY - origin.startPointerY;
    if (Math.hypot(dx, dy) > 5) {
      origin.moved = true;
    }
    setPosition(clampPosition(origin.startX + dx, origin.startY + dy));
  };

  const endDrag = (e: React.PointerEvent<HTMLElement>, onTap?: () => void) => {
    const origin = dragOriginRef.current;
    if (!origin || origin.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
    const wasMoved = origin.moved;
    const dx = e.clientX - origin.startPointerX;
    const dy = e.clientY - origin.startPointerY;
    dragOriginRef.current = null;
    setIsDragging(false);
    if (wasMoved) {
      setPosition(snapToSide(origin.startX + dx, origin.startY + dy));
    } else if (onTap) {
      onTap();
    }
  };

  if (!activeMatch) return null;

  // Fixed positioning: custom saved coords when moved, otherwise bottom-left default
  const wrapperStyle: React.CSSProperties | undefined = position
    ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' }
    : undefined;

  const defaultAnchorClass = position
    ? ''
    : 'bottom-16 left-3 md:bottom-5 md:left-5';

  const snapTransitionClass = isDragging
    ? ''
    : 'motion-safe:transition-[left,top] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]';

  // Tiny draggable floating icon when dismissed
  if (dismissed) {
    return (
      <div
        ref={wrapperRef}
        style={wrapperStyle}
        className={`fixed z-40 select-none ${defaultAnchorClass} ${snapTransitionClass}`}
      >
        <button
          type="button"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={(e) =>
            endDrag(e, () => {
              setDismissed(false);
              setCollapsed(false);
            })
          }
          onPointerCancel={(e) => endDrag(e)}
          style={{ touchAction: 'none' }}
          title="Drag to move · Click to open Live Score"
          className={`min-h-11 inline-flex items-center gap-2 rounded-full border border-white/20 bg-surface/94 px-3.5 py-2 text-sm font-semibold text-white shadow-2xl backdrop-blur-md transition-colors hover:border-white/45 ${
            isDragging ? 'cursor-grabbing scale-[1.03]' : 'cursor-grab'
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
          <span>Live Score</span>
          <GripHorizontal className="h-3.5 w-3.5 text-white/60" />
        </button>
      </div>
    );
  }

  // Collapsed draggable single-line chip
  if (collapsed) {
    return (
      <button
        type="button"
        ref={wrapperRef as unknown as React.RefObject<HTMLButtonElement>}
        aria-label={`Live score: ${activeMatch.home.code} ${activeMatch.home.score}, ${activeMatch.away.code} ${activeMatch.away.score}. Open live scores`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setCollapsed(false);
          }
        }}
        style={{ ...wrapperStyle, touchAction: 'none' }}
        className={`fixed z-40 flex min-h-11 select-none items-center gap-2 rounded-full border border-white/20 bg-surface/95 px-3.5 py-2 text-sm text-white shadow-2xl backdrop-blur-md ${defaultAnchorClass} ${snapTransitionClass} ${
          isDragging ? 'cursor-grabbing scale-[1.02]' : 'cursor-grab'
        }`}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={(e) => endDrag(e, () => setCollapsed(false))}
        onPointerCancel={(e) => endDrag(e)}
        title="Drag to move · Click to expand"
      >
        <GripHorizontal className="h-3.5 w-3.5 text-white/60 shrink-0" />
        <span className="h-1.5 w-1.5 rounded-full bg-live shrink-0" aria-hidden="true" />
        <span className="flex items-center gap-1.5 whitespace-nowrap font-semibold">
          <span>{activeMatch.home.code}</span>
          <span className="font-score">{activeMatch.home.score}</span>
          <span className="text-white/60">–</span>
          <span>{activeMatch.away.code}</span>
          <span className="font-score text-white/85">{activeMatch.away.score}</span>
        </span>
        <ChevronUp className="ml-0.5 h-3.5 w-3.5 text-white/65 shrink-0" aria-hidden="true" />
      </button>
    );
  }

  // Expanded draggable Live Score Flyover card
  return (
    <aside
      ref={wrapperRef}
      style={wrapperStyle}
      aria-label="Live Score Flyover"
      className={`fixed z-40 w-[min(328px,calc(100vw-24px))] select-none overflow-hidden rounded-2xl border border-white/15 bg-surface/95 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl ${defaultAnchorClass} ${snapTransitionClass} ${
        isDragging ? 'ring-1 ring-white/40' : 'animate-fade-in'
      }`}
    >
      {/* Draggable Top Strip */}
      <div
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={(e) => endDrag(e)}
        onPointerCancel={(e) => endDrag(e)}
        style={{ touchAction: 'none' }}
        title="Drag to move Live Score anywhere"
        className={`flex items-center justify-between gap-2 border-b border-white/[0.08] px-3.5 py-2 ${
          isDragging ? 'cursor-grabbing bg-white/[0.06]' : 'cursor-grab'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 text-xs">
          <GripHorizontal className="h-3.5 w-3.5 text-white/60 shrink-0" />
          <span className="inline-flex items-center gap-1.5 font-bold text-white shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
            <span>LIVE</span>
          </span>
          <span className="text-white/60" aria-hidden="true">·</span>
          <span className="truncate text-text-secondary">{activeMatch.sport}</span>
          {flashText && (
            <span className="rounded bg-white px-1.5 py-0.5 text-xs font-bold text-canvas animate-score-bump shrink-0">
              {flashText}
            </span>
          )}
        </div>

        <div
          className="flex items-center gap-1 shrink-0"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Minimize live score flyover"
            className="flex h-11 w-11 items-center justify-center rounded-md text-white/60 hover:bg-white/10 hover:text-white"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss live score flyover"
            className="flex h-11 w-11 items-center justify-center rounded-md text-white/60 hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Live Score Body (announced politely when the score changes) */}
      <div className="p-3.5">
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {`${activeMatch.home.name} ${activeMatch.home.score}, ${activeMatch.away.name} ${activeMatch.away.score}`}
        </span>
        <button
          type="button"
          onClick={() => onWatchMatch(activeMatch)}
          className="min-h-11 block w-full text-left group"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-1.5 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-bold text-white truncate">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: activeMatch.home.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{activeMatch.home.name}</span>
                </span>
                <span
                  key={`${activeMatch.id}-fly-h-${activeMatch.home.score}`}
                  className="font-score text-sm font-bold text-white animate-score-bump shrink-0"
                >
                  {activeMatch.home.score}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-medium text-white/75 truncate">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: activeMatch.away.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{activeMatch.away.name}</span>
                </span>
                <span
                  key={`${activeMatch.id}-fly-a-${activeMatch.away.score}`}
                  className="font-score text-sm font-semibold text-white/80 animate-score-bump shrink-0"
                >
                  {activeMatch.away.score}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-2.5 truncate text-sm text-text-secondary group-hover:text-white/85 transition-colors">
            {activeMatch.statusLine}
          </p>
        </button>

        {/* Bottom bar: Prev/Next match cycle + crisp white Watch trigger */}
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                setIndex((prev) => (prev - 1 + liveMatches.length) % liveMatches.length)
              }
              aria-label="Previous live match"
              className="flex h-11 w-11 items-center justify-center rounded-md bg-white/[0.06] text-white/80 hover:bg-white/15 hover:text-white"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % liveMatches.length)}
              aria-label="Next live match"
              className="flex h-11 w-11 items-center justify-center rounded-md bg-white/[0.06] text-white/80 hover:bg-white/15 hover:text-white"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <span className="font-score ml-1.5 text-xs text-text-secondary">
              {safeIndex + 1}/{liveMatches.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onWatchMatch(activeMatch)}
            className="inline-flex h-11 items-center gap-1.5 rounded-md bg-accent px-4 text-sm font-bold text-canvas hover:bg-accent-hover whitespace-nowrap"
          >
            <Play className="h-2.5 w-2.5 fill-current" />
            <span>Watch</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
