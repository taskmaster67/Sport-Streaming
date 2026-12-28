import { ChevronRight } from 'lucide-react';

interface LeaguePoster {
  id: string;
  tournamentTabId: string;
  location: string;
  dateRange: string;
  line1: string;
  line2: string;
  season: string;
  gradient: string;
  accentBar: string;
  imageUrl?: string;
  contour: 'cricket' | 'kabaddi' | 'football' | 'hockey';
}

const LEAGUE_POSTERS: LeaguePoster[] = [
  {
    id: 'poster-ipl',
    tournamentTabId: 'ipl',
    location: 'MUMBAI · WANKHEDE',
    dateRange: 'MARCH – MAY',
    line1: 'TATA IPL',
    line2: 'CHAMPIONSHIP',
    season: '2026',
    gradient: 'linear-gradient(180deg, #1E4609 0%, #0A1406 60%, #050705 100%)',
    accentBar: '#E11D48',
    imageUrl: '/images/ipl_wankhede_night_1798268189064.webp',
    contour: 'cricket',
  },
  {
    id: 'poster-pkl',
    tournamentTabId: 'pkl',
    location: 'PUNE · BALEWADI',
    dateRange: 'SEASON 12',
    line1: 'PRO KABADDI',
    line2: 'LEAGUE',
    season: '2026',
    gradient: 'linear-gradient(180deg, #5C0A15 0%, #1F060A 62%, #090506 100%)',
    accentBar: '#EF4444',
    imageUrl: '/images/kabaddi_match_action_1798264024174.webp',
    contour: 'kabaddi',
  },
  {
    id: 'poster-isl',
    tournamentTabId: 'isl',
    location: 'KOLKATA · SALT LAKE',
    dateRange: 'OCT – APRIL',
    line1: 'INDIAN SUPER',
    line2: 'LEAGUE',
    season: '2026–27',
    gradient: 'linear-gradient(180deg, #4B0A4B 0%, #19061E 62%, #080509 100%)',
    accentBar: '#F43F5E',
    imageUrl: '/images/isl_football_derby_1798264023832.webp',
    contour: 'football',
  },
  {
    id: 'poster-fih',
    tournamentTabId: 'fih',
    location: 'ROURKELA · BIRSA MUNDA',
    dateRange: 'FEB – JUNE',
    line1: 'FIH HOCKEY',
    line2: 'PRO LEAGUE',
    season: '2026',
    gradient: 'linear-gradient(180deg, #274A08 0%, #0D1B06 62%, #060905 100%)',
    accentBar: '#EF4444',
    imageUrl: '/images/hockey_pro_league_1798264025332.webp',
    contour: 'hockey',
  },
];

function CourtContour({ type }: { type: LeaguePoster['contour'] }) {
  if (type === 'cricket') {
    return (
      <svg viewBox="0 0 240 160" className="h-36 w-full max-w-[220px]" aria-hidden="true">
        <ellipse cx="120" cy="80" rx="96" ry="64" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeOpacity="0.92" />
        <ellipse cx="120" cy="80" rx="54" ry="38" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="8 6" strokeOpacity="0.85" />
        <rect x="108" y="54" width="24" height="52" rx="3" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
        <line x1="102" y1="62" x2="138" y2="62" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="102" y1="98" x2="138" y2="98" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
    );
  }
  if (type === 'kabaddi') {
    return (
      <svg viewBox="0 0 240 160" className="h-36 w-full max-w-[220px]" aria-hidden="true">
        <rect x="20" y="24" width="200" height="112" rx="14" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeOpacity="0.92" />
        <line x1="120" y1="24" x2="120" y2="136" stroke="#FFFFFF" strokeWidth="5" />
        <line x1="72" y1="24" x2="72" y2="136" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="7 5" strokeOpacity="0.8" />
        <line x1="168" y1="24" x2="168" y2="136" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="7 5" strokeOpacity="0.8" />
        <line x1="20" y1="42" x2="220" y2="42" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.65" />
        <line x1="20" y1="118" x2="220" y2="118" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.65" />
      </svg>
    );
  }
  if (type === 'football') {
    return (
      <svg viewBox="0 0 240 160" className="h-36 w-full max-w-[220px]" aria-hidden="true">
        <rect x="18" y="22" width="204" height="116" rx="10" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeOpacity="0.92" />
        <line x1="120" y1="22" x2="120" y2="138" stroke="#FFFFFF" strokeWidth="4" />
        <circle cx="120" cy="80" r="26" fill="none" stroke="#FFFFFF" strokeWidth="4" />
        <rect x="18" y="50" width="32" height="60" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
        <rect x="190" y="50" width="32" height="60" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 160" className="h-36 w-full max-w-[220px]" aria-hidden="true">
      <rect x="18" y="22" width="204" height="116" rx="10" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeOpacity="0.92" />
      <line x1="120" y1="22" x2="120" y2="138" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M 18 46 A 34 34 0 0 1 18 114" fill="none" stroke="#FFFFFF" strokeWidth="4.5" />
      <path d="M 222 46 A 34 34 0 0 0 222 114" fill="none" stroke="#FFFFFF" strokeWidth="4.5" />
      <circle cx="120" cy="80" r="4" fill="#FFFFFF" />
    </svg>
  );
}

interface TournamentPosterGridProps {
  onOpenTournament: (tournamentId: string) => void;
}

export function TournamentPosterGrid({ onOpenTournament }: TournamentPosterGridProps) {
  return (
    <section className="mx-auto max-w-[1480px] px-4 py-10 md:px-10">
      <button
        type="button"
        onClick={() => onOpenTournament('ipl')}
        className="min-h-11 group mb-5 inline-flex items-center gap-1 font-display text-lg font-bold tracking-tight text-white md:text-xl"
      >
        <span>Catch Every Major League of 2026</span>
        <ChevronRight className="h-5 w-5 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
      </button>

      {/* Apple TV F1 Grand Prix-inspired 4-column tall vertical poster cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LEAGUE_POSTERS.map((poster) => (
          <button
            key={poster.id}
            type="button"
            onClick={() => onOpenTournament(poster.tournamentTabId)}
            className="min-h-11 group relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-2xl p-6 text-center transition-transform duration-300 ease-out hover:scale-[1.015]"
            style={{ background: poster.gradient }}
          >
            {/* Subtle tinted photo texture underneath the duotone wash */}
            {poster.imageUrl && (
              <img
                loading="lazy"
                decoding="async"
                src={poster.imageUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22 mix-blend-luminosity transition-opacity duration-300 group-hover:opacity-32"
              />
            )}

            {/* Top Venue & Dates */}
            <div className="relative z-10 pt-2">
              <p className="text-sm font-medium tracking-[0.22em] text-white/80">
                {poster.location}
              </p>
              <p className="mt-1 font-display text-lg font-extrabold tracking-tight text-white">
                {poster.dateRange}
              </p>
            </div>

            {/* Center Crisp Vector Field/Court Outline */}
            <div className="relative z-10 flex items-center justify-center drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-105">
              <CourtContour type={poster.contour} />
            </div>

            {/* Bottom Bold Event Wordmark with Apple TV Red Racing Stripe */}
            <div className="relative z-10 -mx-6 pb-1">
              <div className="flex items-center justify-center gap-3">
                <span className="h-2.5 flex-1" style={{ backgroundColor: poster.accentBar }} />
                <div className="px-1">
                  <div className="font-display text-xl font-extrabold italic leading-none tracking-tight text-white">
                    {poster.line1}
                  </div>
                  <div className="mt-1 font-display text-sm font-extrabold italic leading-none tracking-wide text-white/95">
                    {poster.line2}
                  </div>
                </div>
                <span className="h-2.5 flex-1" style={{ backgroundColor: poster.accentBar }} />
              </div>
              <p className="font-score mt-2 text-sm font-medium tracking-[0.18em] text-white/75">
                {poster.season}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
