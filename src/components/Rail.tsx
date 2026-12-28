import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface RailProps {
  id: string;
  title: string;
  /** Makes the title a link ("Title ›"), like a "see all". */
  href?: string;
  /** Filter chips or other controls under the title. */
  controls?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Rail on a coloured band: the arrows blend into it. */
  tone?: 'canvas' | 'band';
}

/**
 * A horizontal shelf that runs edge to edge: the first card lines up with the
 * page content, the last ones peek off the right edge to show there is more.
 * Arrow buttons page through it on desktop; touch screens just swipe.
 */
export function Rail({ id, title, href, controls, children, className = '', tone = 'canvas' }: RailProps) {
  const scroller = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    update();
    const el = scroller.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update, children]);

  const page = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' });
  };

  const fade = tone === 'band' ? 'from-black/40' : 'from-canvas';
  const arrow = `absolute top-0 z-10 hidden h-full w-14 items-center md:flex opacity-0 transition-opacity duration-200 group-hover/rail:opacity-100 focus-visible:opacity-100`;

  return (
    <section aria-labelledby={id} className={`group/rail ${className}`}>
      <div className="rail-pad">
        <h2 id={id} className="text-lg font-semibold tracking-tight text-white md:text-2xl">
          {href ? (
            <a href={href} className="group/title inline-flex min-h-11 items-center gap-1 hover:text-white/80">
              {title}
              <ChevronRight className="h-5 w-5 transition-transform group-hover/title:translate-x-0.5" aria-hidden="true" />
            </a>
          ) : (
            <span className="inline-flex min-h-11 items-center">{title}</span>
          )}
        </h2>
        {controls && <div className="mt-2">{controls}</div>}
      </div>

      <div className="relative mt-3">
        <ul ref={scroller} onScroll={update} className="rail-pad snap-shelf no-scrollbar flex gap-3 overflow-x-auto pb-2 md:gap-4">
          {children}
        </ul>
        {canPrev && (
          <button
            type="button"
            onClick={() => page(-1)}
            aria-label={`Scroll ${title} back`}
            className={`${arrow} left-0 justify-start bg-gradient-to-r ${fade} to-transparent pl-2`}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-white ring-1 ring-white/15 hover:bg-black">
              <ChevronLeft className="h-6 w-6" />
            </span>
          </button>
        )}
        {canNext && (
          <button
            type="button"
            onClick={() => page(1)}
            aria-label={`Scroll ${title} forward`}
            className={`${arrow} right-0 justify-end bg-gradient-to-l ${fade} to-transparent pr-2`}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-white ring-1 ring-white/15 hover:bg-black">
              <ChevronRight className="h-6 w-6" />
            </span>
          </button>
        )}
      </div>
    </section>
  );
}

/** Filter chip: solid white when selected, outlined otherwise. */
export function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`h-11 shrink-0 rounded-lg border px-4 text-sm font-semibold transition-colors ${
        active ? 'border-white bg-white text-black' : 'border-white/20 text-white/85 hover:border-white/45 hover:bg-white/[0.06] hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}
