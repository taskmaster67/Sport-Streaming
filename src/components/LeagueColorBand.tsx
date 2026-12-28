import { Play } from 'lucide-react';
import { RIVALRY_BAND_ITEMS } from '../data/editorialData';
import { HighlightItem } from '../types/sports';
import { MatchArtwork } from './MatchArtwork';

interface LeagueColorBandProps {
  onPlayHighlight: (highlight: HighlightItem) => void;
  onExploreTournaments: () => void;
}

export function LeagueColorBand({
  onPlayHighlight,
  onExploreTournaments,
}: LeagueColorBandProps) {
  return (
    <section
      aria-label="India Rivalry Nights"
      className="my-8 w-full overflow-hidden border-y border-white/[0.08] bg-gradient-to-r from-[#23090D] via-[#541219] to-[#1A070A] py-8 md:py-10"
    >
      <div className="mx-auto flex max-w-[1480px] flex-col gap-6 px-4 lg:flex-row lg:items-center lg:gap-8 md:px-10">
        {/* Left Anchor Column (ZEE5 Super League Kerala band style) */}
        <div className="shrink-0 lg:w-56">
          <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-white md:text-[1.7rem]">
            Indian Rivalry Nights
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/85">
            Finals, derbies, and knockout highlights from across India&apos;s biggest leagues.
          </p>
          <button
            type="button"
            onClick={onExploreTournaments}
            className="mt-4 inline-flex h-11 items-center rounded-md bg-accent px-4 text-sm font-bold text-canvas transition-colors hover:bg-accent-hover whitespace-nowrap"
          >
            View Standings
          </button>
        </div>

        {/* Scrollable Vertical Highlight Cards popping off the crimson band */}
        <div className="snap-shelf no-scrollbar flex min-w-0 flex-1 gap-3.5 overflow-x-auto pb-1">
          {RIVALRY_BAND_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onPlayHighlight(item)}
              className="min-h-11 group card-lift relative aspect-[3/4] w-[178px] shrink-0 overflow-hidden rounded-xl bg-surface-sunken text-left shadow-xl sm:w-[192px]"
            >
              <MatchArtwork
                imageUrl={item.imageUrl}
                visualKey={item.visualKey}
                alt={item.title}
                className="transition-transform duration-300 ease-out group-hover:scale-[1.06]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10" />

              {/* Signature bold red center/bottom HIGHLIGHTS banner */}
              <div className="absolute inset-x-2.5 bottom-4 flex flex-col items-center text-center">
                <div className="w-full rounded-md bg-[#C8101A] px-2 py-2 shadow-lg">
                  <div className="text-xs font-bold tracking-[0.14em] text-white/90 truncate">
                    {item.tournament.toUpperCase()}
                  </div>
                  <div className="font-display text-lg font-extrabold leading-none tracking-tight text-white mt-0.5">
                    HIGHLIGHTS
                  </div>
                </div>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-white/90">
                  <Play className="h-2.5 w-2.5 fill-current" />
                  <span>{item.title}</span>
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
