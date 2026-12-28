import { ChevronRight } from 'lucide-react';
import { MatchItem, SportType } from '../types/sports';
import { MatchCard } from './MatchCard';

interface SportTileMeta {
  sport: SportType;
  label: string;
  tagline: string;
  gradient: string;
  imageUrl?: string;
}

const SPORT_TILES: SportTileMeta[] = [
  {
    sport: 'All',
    label: 'All Sports',
    tagline: 'Every live stream',
    gradient: 'linear-gradient(135deg, #272730 0%, #101014 100%)',
  },
  {
    sport: 'Cricket',
    label: 'Cricket',
    tagline: 'IPL · BBL · T10 · SA20 · ILT20',
    gradient: 'linear-gradient(135deg, #164E2E 0%, #091712 100%)',
    imageUrl: '/images/bbl_cricket_night_1798267078087-640.webp',
  },
  {
    sport: 'Kabaddi',
    label: 'Kabaddi',
    tagline: 'Pro Kabaddi League',
    gradient: 'linear-gradient(135deg, #7C2D12 0%, #1B0B08 100%)',
    imageUrl: '/images/kabaddi_match_action_1798264024174-640.webp',
  },
  {
    sport: 'Football',
    label: 'Football',
    tagline: 'UCL · Saudi · EPL · La Liga · MLS',
    gradient: 'linear-gradient(135deg, #581C87 0%, #150920 100%)',
    imageUrl: '/images/ucl_football_night_1798267077292-640.webp',
  },
  {
    sport: 'Hockey',
    label: 'Hockey',
    tagline: 'FIH Pro League',
    gradient: 'linear-gradient(135deg, #1E3A8A 0%, #091124 100%)',
    imageUrl: '/images/hockey_pro_league_1798264025332-640.webp',
  },
  {
    sport: 'Badminton',
    label: 'Badminton',
    tagline: 'BWF World Tour',
    gradient: 'linear-gradient(135deg, #0F766E 0%, #07191A 100%)',
    imageUrl: '/images/badminton_indoor_rally_1798269313250-640.webp',
  },
  {
    sport: 'Motorsport',
    label: 'Motorsport',
    tagline: 'Formula 1 Live',
    gradient: 'linear-gradient(135deg, #991B1B 0%, #1A0808 100%)',
    imageUrl: '/images/formula1_singapore_night_1798269311857-640.webp',
  },
];

function SportGlyph({ sport }: { sport: SportType }) {
  if (sport === 'Cricket') {
    return (
      <svg viewBox="0 0 64 64" className="h-9 w-9 text-white/85" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <line x1="22" y1="16" x2="22" y2="50" />
        <line x1="32" y1="16" x2="32" y2="50" />
        <line x1="42" y1="16" x2="42" y2="50" />
        <line x1="20" y1="16" x2="44" y2="16" strokeWidth="3" />
        <circle cx="48" cy="44" r="6" fill="currentColor" fillOpacity="0.2" />
      </svg>
    );
  }
  if (sport === 'Kabaddi') {
    return (
      <svg viewBox="0 0 64 64" className="h-9 w-9 text-white/85" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <rect x="8" y="16" width="48" height="32" rx="4" />
        <line x1="32" y1="16" x2="32" y2="48" />
        <line x1="20" y1="16" x2="20" y2="48" strokeDasharray="3 3" />
        <line x1="44" y1="16" x2="44" y2="48" strokeDasharray="3 3" />
      </svg>
    );
  }
  if (sport === 'Football') {
    return (
      <svg viewBox="0 0 64 64" className="h-9 w-9 text-white/85" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <circle cx="32" cy="32" r="20" />
        <polygon points="32,20 42,27 38,39 26,39 22,27" />
      </svg>
    );
  }
  if (sport === 'Hockey') {
    return (
      <svg viewBox="0 0 64 64" className="h-9 w-9 text-white/85" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M22 14v28c0 5 4 9 9 9s9-4 9-9" strokeLinecap="round" />
        <circle cx="44" cy="46" r="5" fill="currentColor" fillOpacity="0.2" />
      </svg>
    );
  }
  if (sport === 'Badminton') {
    return (
      <svg viewBox="0 0 64 64" className="h-9 w-9 text-white/85" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <ellipse cx="26" cy="24" rx="10" ry="13" transform="rotate(-30 26 24)" />
        <line x1="34" y1="36" x2="46" y2="52" strokeLinecap="round" strokeWidth="3.5" />
        <circle cx="46" cy="18" r="3" fill="currentColor" />
      </svg>
    );
  }
  if (sport === 'Motorsport') {
    return (
      <svg viewBox="0 0 64 64" className="h-9 w-9 text-white/85" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M12 44 C 24 44, 24 20, 38 20 C 50 20, 46 38, 54 38" strokeLinecap="round" />
        <circle cx="14" cy="44" r="3" fill="currentColor" />
        <circle cx="52" cy="38" r="3" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="h-9 w-9 text-white/85" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <rect x="12" y="12" width="16" height="16" rx="3" />
      <rect x="36" y="12" width="16" height="16" rx="3" />
      <rect x="12" y="36" width="16" height="16" rx="3" />
      <rect x="36" y="36" width="16" height="16" rx="3" />
    </svg>
  );
}

interface SportPickerSectionProps {
  matches: MatchItem[];
  selectedSport: SportType;
  watchlistIds: string[];
  remindedIds: string[];
  onSelectSport: (sport: SportType) => void;
  onWatchMatch: (match: MatchItem) => void;
  onToggleWatchlist: (matchId: string) => void;
  onToggleReminder: (matchId: string) => void;
  onSeeAllLive: () => void;
}

export function SportPickerSection({
  matches,
  selectedSport,
  watchlistIds,
  remindedIds,
  onSelectSport,
  onWatchMatch,
  onToggleWatchlist,
  onToggleReminder,
  onSeeAllLive,
}: SportPickerSectionProps) {
  const filteredMatches = matches.filter((m) =>
    selectedSport === 'All' ? true : m.sport === selectedSport
  );

  const countFor = (sport: SportType) => {
    const list = sport === 'All' ? matches : matches.filter((m) => m.sport === sport);
    const live = list.filter((m) => m.status === 'live').length;
    return { total: list.length, live };
  };

  return (
    <section
      id="choose-sport"
      aria-label="Choose Your Sport"
      className="mx-auto max-w-[1480px] px-4 py-10 md:px-10"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-tight text-white md:text-2xl">
            Choose Your Sport
          </h2>
          <p className="mt-1 text-sm text-text-secondary md:text-sm">
            Pick a sport to filter the matches below and the Upcoming Fixtures further down the page.
          </p>
        </div>

        <button
          type="button"
          onClick={onSeeAllLive}
          className="min-h-11 inline-flex items-center gap-1 text-sm font-semibold text-white/75 hover:text-white transition-colors whitespace-nowrap"
        >
          <span>View All Live</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Visual Sport Selector Cards */}
      <div className="snap-shelf no-scrollbar grid auto-cols-[152px] grid-flow-col gap-3 overflow-x-auto pb-2 sm:auto-cols-[164px] lg:grid-flow-row lg:grid-cols-7 lg:overflow-visible">
        {SPORT_TILES.map((tile) => {
          const isActive = selectedSport === tile.sport;
          const { total, live } = countFor(tile.sport);

          return (
            <button
              key={tile.sport}
              type="button"
              onClick={() => onSelectSport(tile.sport)}
              aria-pressed={isActive}
              className={`group relative flex h-[126px] flex-col justify-between overflow-hidden rounded-2xl p-4 text-left transition-[color,background-color,border-color,box-shadow,transform] duration-200 ${
                isActive
                  ? 'ring-2 ring-white ring-offset-2 ring-offset-canvas'
                  : 'ring-1 ring-white/[0.08] hover:ring-white/30'
              }`}
              style={{ background: tile.gradient }}
            >
              {tile.imageUrl && (
                <img
                  loading="lazy"
                  decoding="async"
                  src={tile.imageUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity transition-opacity group-hover:opacity-38"
                />
              )}

              <div className="relative z-10 flex items-start justify-between">
                <SportGlyph sport={tile.sport} />
                {live > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
                    <span className="font-score">{live}</span>
                  </span>
                )}
              </div>

              <div className="relative z-10">
                <div className="font-display text-sm font-bold text-white leading-tight">
                  {tile.label}
                </div>
                <div className="mt-0.5 text-xs text-white/65 truncate">
                  {total} {total === 1 ? 'match' : 'matches'}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filtered Matches Preview Directly Below */}
      <div className="mt-7">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-white md:text-lg">
            {selectedSport === 'All'
              ? 'Streaming & Upcoming Across All Sports'
              : `${selectedSport} Live & Upcoming`}
          </h3>
          {selectedSport !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectSport('All')}
              className="min-h-11 text-sm font-medium text-text-secondary underline underline-offset-4 hover:text-white"
            >
              Show all sports
            </button>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMatches.slice(0, selectedSport === 'All' ? 6 : 9).map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              isSaved={watchlistIds.includes(match.id)}
              isReminded={remindedIds.includes(match.id)}
              onWatch={onWatchMatch}
              onToggleWatchlist={onToggleWatchlist}
              onToggleReminder={onToggleReminder}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
