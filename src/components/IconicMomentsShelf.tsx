import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronLeft, ChevronRight, Play, Share2 } from 'lucide-react';
import { ICONIC_MOMENTS, IconicMoment } from '../data/editorialData';
import { HighlightItem } from '../types/sports';
import { MatchArtwork } from './MatchArtwork';

interface IconicMomentsShelfProps {
  onPlayHighlight: (highlight: HighlightItem) => void;
  embedded?: boolean;
}

function momentToHighlight(moment: IconicMoment): HighlightItem {
  return {
    id: moment.id,
    sport: moment.sport === 'Motorsport' ? 'Motorsport' : (moment.sport as HighlightItem['sport']),
    tournament: moment.leagueTag,
    title: moment.title,
    duration: moment.duration,
    views: moment.dateLabel,
    dateLabel: moment.dateLabel,
    imageUrl: moment.imageUrl,
    visualKey: moment.visualKey,
    summary: moment.summary,
  };
}

type MomentFilter = 'All' | 'Cricket' | 'F1 · Driver of the Day' | 'Kabaddi' | 'Football';

const MOMENT_FILTERS: MomentFilter[] = [
  'All',
  'Cricket',
  'F1 · Driver of the Day',
  'Kabaddi',
  'Football',
];

interface HoveredCard {
  moment: IconicMoment;
  centerX: number;
  centerY: number;
}

const POPOVER_W = 296;
const POPOVER_H = 340;

export function IconicMomentsShelf({ onPlayHighlight, embedded = false }: IconicMomentsShelfProps) {
  const [hovered, setHovered] = useState<HoveredCard | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<MomentFilter>('All');
  const scrollerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const visibleMoments = (() => {
    if (activeFilter !== 'All') {
      return ICONIC_MOMENTS.filter((m) =>
        activeFilter === 'F1 · Driver of the Day' ? m.sport === 'Motorsport' : m.sport === activeFilter
      );
    }
    const buckets: Record<string, IconicMoment[]> = {};
    for (const m of ICONIC_MOMENTS) {
      if (!buckets[m.sport]) buckets[m.sport] = [];
      buckets[m.sport].push(m);
    }
    const keys = Object.keys(buckets);
    const interleaved: IconicMoment[] = [];
    let added = true;
    while (added) {
      added = false;
      for (const k of keys) {
        const next = buckets[k].shift();
        if (next) {
          interleaved.push(next);
          added = true;
        }
      }
    }
    return interleaved;
  })();

  useEffect(() => {
    const dismiss = () => setHovered(null);
    window.addEventListener('scroll', dismiss, { passive: true });
    return () => window.removeEventListener('scroll', dismiss);
  }, []);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setHovered(null);
    }, 100);
  };

  const handleCardEnter = (moment: IconicMoment, el: HTMLElement) => {
    if (window.innerWidth < 1024) return;
    clearCloseTimer();
    const rect = el.getBoundingClientRect();
    const rawCenterX = rect.left + rect.width / 2;
    const rawCenterY = rect.top + rect.height / 2;
    const clampedX = Math.max(
      POPOVER_W / 2 + 12,
      Math.min(window.innerWidth - POPOVER_W / 2 - 12, rawCenterX)
    );
    const clampedY = Math.max(
      POPOVER_H / 2 + 74,
      Math.min(window.innerHeight - POPOVER_H / 2 - 16, rawCenterY)
    );
    setHovered({ moment, centerX: clampedX, centerY: clampedY });
  };

  const scrollBy = (dir: 'left' | 'right') => {
    setHovered(null);
    scrollerRef.current?.scrollBy({
      left: dir === 'left' ? -420 : 420,
      behavior: 'smooth',
    });
  };

  const handleShare = (moment: IconicMoment, e: React.MouseEvent) => {
    e.stopPropagation();
    const shareText = `${moment.title} (${moment.statBig}) — Ciel Stream`;
    navigator.clipboard?.writeText(shareText).catch(() => {});
    setCopiedId(moment.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section
      aria-label="Super Centuries and Iconic Moments"
      className={embedded ? '' : 'mx-auto max-w-[1480px] px-4 py-10 md:px-10'}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className={embedded ? 'sr-only' : undefined}>
          <h2 className="font-display text-xl font-extrabold tracking-tight text-white md:text-2xl">
            Moments, Driver of the Day &amp; Super Raids
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Cricket centuries, F1 Driver of the Day drives, Kabaddi Super 10s, and football screamers.
          </p>
        </div>

        <div className="ml-auto hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollBy('left')}
            aria-label="Scroll moments left"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-surface text-white/80 transition-colors hover:border-white/40 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy('right')}
            aria-label="Scroll moments right"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-surface text-white/80 transition-colors hover:border-white/40 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Category tabs making F1 Driver of the Day & Kabaddi instantly discoverable */}
      <div className="no-scrollbar mb-5 flex items-center gap-2 overflow-x-auto pb-1">
        {MOMENT_FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => {
                setHovered(null);
                setActiveFilter(filter);
              }}
              className={`h-11 rounded-md border px-4 text-sm font-bold whitespace-nowrap shrink-0 transition-[color,background-color,border-color,box-shadow,transform] duration-200 ${
                isActive
                  ? 'border-white bg-white text-canvas'
                  : 'border-white/18 bg-transparent text-white/80 hover:border-white/45 hover:text-white'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      <div
        ref={scrollerRef}
        onScroll={() => setHovered(null)}
        className="snap-shelf no-scrollbar flex gap-4 overflow-x-auto pb-2 pt-1 px-1"
      >
        {visibleMoments.map((moment) => (
          <div
            key={moment.id}
            onMouseEnter={(e) => handleCardEnter(moment, e.currentTarget)}
            onMouseLeave={scheduleClose}
            className="relative aspect-[3/4] w-[184px] shrink-0 sm:w-[202px]"
          >
            <button
              type="button"
              onClick={() => onPlayHighlight(momentToHighlight(moment))}
              className="card-lift relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 p-4 text-left"
              style={{ background: moment.gradient }}
            >
              {moment.imageUrl && (
                <img
                  loading="lazy"
                  decoding="async"
                  src={moment.imageUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-32 mix-blend-luminosity"
                />
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 top-10 h-10 w-56 rotate-[-32deg] opacity-85"
                style={{ backgroundColor: moment.stripeColor }}
              />

              <div className="relative z-10">
                <span className="text-xs font-bold tracking-[0.16em] text-white/80">
                  {moment.leagueTag}
                </span>
                <div className="mt-2 font-display text-xs font-extrabold italic tracking-wide text-white/95">
                  {moment.kicker}
                </div>
                <div className="font-display text-4xl font-extrabold italic leading-none tracking-tight text-white drop-shadow">
                  {moment.statBig}
                </div>
              </div>

              <div className="relative z-10">
                <p className="font-display text-sm md:text-base font-bold leading-tight text-white">
                  {moment.player}
                </p>
                <p className="mt-0.5 text-sm text-white/75 line-clamp-1">
                  {moment.sport} · {moment.duration}
                </p>
              </div>
            </button>
          </div>
        ))}
      </div>

      {/* Portal-rendered hover preview popover — never clips inside overflow-x-auto */}
      {hovered &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleClose}
            onClick={() => {
              onPlayHighlight(momentToHighlight(hovered.moment));
              setHovered(null);
            }}
            style={{
              left: hovered.centerX,
              top: hovered.centerY,
              width: POPOVER_W,
            }}
            className="animate-popover-in fixed z-50 cursor-pointer overflow-hidden rounded-2xl border border-white/20 bg-surface shadow-[0_24px_60px_rgba(0,0,0,0.88)]"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
              <MatchArtwork
                imageUrl={hovered.moment.imageUrl}
                visualKey={hovered.moment.visualKey}
                alt={hovered.moment.title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-black/30" />
              <span
                className="font-display absolute left-3 top-3 rounded px-2 py-0.5 text-xs font-extrabold italic text-canvas"
                style={{ backgroundColor: hovered.moment.stripeColor }}
              >
                {hovered.moment.statBig}
              </span>
            </div>

            <div className="p-4">
              <h3 className="font-display text-sm font-bold text-white leading-snug">
                {hovered.moment.title}
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                {hovered.moment.duration} · {hovered.moment.dateLabel} · {hovered.moment.language} · {hovered.moment.sport}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayHighlight(momentToHighlight(hovered.moment));
                    setHovered(null);
                  }}
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-accent px-4 text-sm font-bold text-canvas hover:bg-accent-hover"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Play</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => handleShare(hovered.moment, e)}
                  aria-label="Share moment"
                  className="flex h-11 w-11 items-center justify-center rounded-md bg-white/10 text-white hover:bg-white/20"
                >
                  {copiedId === hovered.moment.id ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Share2 className="h-3.5 w-3.5" />
                  )}
                </button>
                {copiedId === hovered.moment.id && (
                  <span className="text-xs font-medium text-emerald-400">Copied</span>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-white/75 line-clamp-2">
                {hovered.moment.summary}
              </p>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
