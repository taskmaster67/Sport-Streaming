import { ChevronRight, Play } from 'lucide-react';
import { HighlightItem } from '../types/sports';
import { MatchArtwork } from './MatchArtwork';

interface EditorialHighlightsShelfProps {
  highlights: HighlightItem[];
  onPlayHighlight: (highlight: HighlightItem) => void;
  onExplore?: () => void;
}

const RECAP_GRADIENTS = [
  'linear-gradient(180deg, rgba(16,185,129,0.08) 0%, rgba(21,128,61,0.72) 72%, rgba(20,83,45,0.96) 100%)',
  'linear-gradient(180deg, rgba(225,29,72,0.08) 0%, rgba(159,18,57,0.75) 72%, rgba(127,29,29,0.96) 100%)',
  'linear-gradient(180deg, rgba(168,85,247,0.08) 0%, rgba(126,34,206,0.75) 72%, rgba(88,28,135,0.96) 100%)',
  'linear-gradient(180deg, rgba(59,130,246,0.08) 0%, rgba(29,78,216,0.75) 72%, rgba(30,58,138,0.96) 100%)',
  'linear-gradient(180deg, rgba(132,204,22,0.08) 0%, rgba(77,124,15,0.75) 72%, rgba(54,83,20,0.96) 100%)',
];

const RECAP_LABELS = [
  { date: 'DEC 24, 2026', title: 'Bernabéu: UCL in 15', matchLabel: 'RMA vs MCI' },
  { date: 'DEC 23, 2026', title: 'Riyadh: Derby in 15', matchLabel: 'NAS vs HIL' },
  { date: 'DEC 22, 2026', title: 'MCG: BBL Night in 15', matchLabel: 'STA vs HUR' },
  { date: 'DEC 21, 2026', title: 'Paris: Rain Derby in 15', matchLabel: 'PSG vs OM' },
  { date: 'DEC 20, 2026', title: 'Newlands: SA20 in 15', matchLabel: 'MICT vs SEC' },
];

export function EditorialHighlightsShelf({
  highlights,
  onPlayHighlight,
  onExplore,
}: EditorialHighlightsShelfProps) {
  const recapHighlights = highlights.length >= 10 ? highlights.slice(5, 10) : highlights.slice(0, 5);
  return (
    <div className="mx-auto max-w-[1480px] space-y-12 px-4 py-10 md:px-10">
      {/* Shelf 1: Apple TV "Up to Speed on F1" overlay editorial cards */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onExplore}
            className="min-h-11 group inline-flex items-center gap-1 font-display text-lg font-bold tracking-tight text-white md:text-xl"
          >
            <span>Up to Speed on Indian Sports</span>
            <ChevronRight className="h-5 w-5 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {highlights.slice(0, 5).map((hl) => (
            <button
              key={hl.id}
              type="button"
              onClick={() => onPlayHighlight(hl)}
              className="min-h-11 group relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-surface text-left"
            >
              <MatchArtwork
                imageUrl={hl.imageUrl}
                visualKey={hl.visualKey}
                alt={hl.title}
                className="transition-transform duration-300 ease-out group-hover:scale-[1.04]"
              />
              {/* Bottom gradient scrim housing title, summary, and play metadata (Apple TV style) */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/10" />

              <div className="absolute inset-x-0 bottom-0 flex flex-col p-4">
                <h3 className="font-display text-sm font-bold leading-snug text-white line-clamp-1">
                  {hl.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-white/75 line-clamp-2">
                  {hl.summary}
                </p>
                <div className="mt-2.5 flex items-center justify-between text-xs font-medium text-white/90">
                  <span className="inline-flex items-center gap-1.5">
                    <Play className="h-2.5 w-2.5 fill-current" />
                    <span>Highlight · {hl.duration}</span>
                  </span>
                  <span className="text-xs font-semibold text-white/75 group-hover:text-white transition-colors">
                    Watch
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Shelf 2: Apple TV "Race in 30" vivid color-fade Final recap cards */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onExplore}
            className="min-h-11 group inline-flex items-center gap-1 font-display text-lg font-bold tracking-tight text-white md:text-xl"
          >
            <span>Match in 15: Global &amp; League Recaps</span>
            <ChevronRight className="h-5 w-5 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {recapHighlights.map((hl, idx) => {
            const meta = RECAP_LABELS[idx % RECAP_LABELS.length];
            const wash = RECAP_GRADIENTS[idx % RECAP_GRADIENTS.length];
            return (
              <button
                key={`${hl.id}-recap`}
                type="button"
                onClick={() => onPlayHighlight(hl)}
                className="min-h-11 group relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-surface text-left"
              >
                <MatchArtwork
                  imageUrl={hl.imageUrl}
                  visualKey={hl.visualKey}
                  alt={meta.title}
                  className="transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                />
                {/* Saturated color wash */}
                <div className="absolute inset-0" style={{ background: wash }} />

                {/* Top-left subtle glass Final label + brand mark */}
                <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                  <span className="rounded-md bg-black/50 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
                    Final
                  </span>
                  <span className="font-display text-xs font-extrabold tracking-tight text-white/90">
                    CS
                  </span>
                </div>

                {/* Centered bold stacked graphic typography */}
                <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
                  <span className="text-xs font-semibold tracking-[0.2em] text-white/85">
                    {meta.matchLabel}
                  </span>
                  <span className="font-display mt-0.5 text-xl font-extrabold italic tracking-tight text-white drop-shadow">
                    MATCH IN 15
                  </span>
                </div>

                {/* Bottom date + title inside wash */}
                <div className="absolute inset-x-3.5 bottom-3">
                  <p className="font-score text-sm font-medium text-white/80">
                    {meta.date}
                  </p>
                  <p className="font-display text-sm font-bold text-white truncate">
                    {meta.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
