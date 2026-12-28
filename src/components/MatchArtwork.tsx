import { useEffect, useState } from 'react';
import { VisualKey } from '../types/sports';

interface MatchArtworkProps {
  imageUrl?: string;
  visualKey: VisualKey;
  alt: string;
  className?: string;
  teamCodes?: [string, string];
  isHero?: boolean;
  /** Load eagerly with high fetch priority (use for the first visible hero image only). */
  priority?: boolean;
  /** Override the responsive `sizes` attribute (e.g. small search thumbnails). */
  sizes?: string;
}

function StadiumBroadcastIllustration({
  visualKey,
  teamCodes,
  isHero,
}: {
  visualKey: VisualKey;
  teamCodes?: [string, string];
  isHero?: boolean;
}) {
  if (visualKey === 'cricket-t20' || visualKey === 'cricket-ipl' || visualKey === 'cricket-women') {
    const accent =
      visualKey === 'cricket-ipl'
        ? '#FACC15'
        : visualKey === 'cricket-women'
        ? '#38BDF8'
        : '#1D6CF6';
    const secondary =
      visualKey === 'cricket-ipl' ? '#1D6CF6' : visualKey === 'cricket-women' ? '#EC4899' : '#22C55E';

    return (
      <div className="relative h-full w-full overflow-hidden bg-[#0A1120]">
        {/* Atmospheric floodlight sky */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 85% 65% at 72% 18%, ${accent}38 0%, transparent 60%), radial-gradient(ellipse 65% 55% at 22% 14%, #ffffff1c 0%, transparent 55%), linear-gradient(180deg, #090F1E 0%, #0E1B31 48%, #0C2A24 72%, #071A18 100%)`,
          }}
        />
        <svg
          viewBox="0 0 1200 675"
          className="absolute inset-0 h-full w-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`beam-l-${visualKey}`} x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#1D6CF6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`beam-r-${visualKey}`} x1="1" y1="0" x2="0.6" y2="1">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.24" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`turf-${visualKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#134E4A" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#0F3B36" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#071B1A" stopOpacity="1" />
            </linearGradient>
            <linearGradient id={`pitch-${visualKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C4A97D" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#7C633F" stopOpacity="0.72" />
            </linearGradient>
          </defs>

          {/* Stadium bowl rings */}
          <ellipse cx="600" cy="400" rx="760" ry="185" fill="#0B1324" stroke="#334155" strokeOpacity="0.4" strokeWidth="2" />
          <ellipse cx="600" cy="415" rx="700" ry="160" fill="#0F1930" stroke="#64748B" strokeOpacity="0.2" strokeWidth="1.5" />
          <ellipse cx="600" cy="430" rx="640" ry="135" fill="#0C1427" />

          {/* Floodlight towers & beams */}
          <polygon points="165,92 315,92 640,560 80,560" fill={`url(#beam-l-${visualKey})`} />
          <polygon points="885,92 1035,92 1120,560 560,560" fill={`url(#beam-r-${visualKey})`} />
          <rect x="175" y="76" width="128" height="22" rx="4" fill="#F8FAFC" fillOpacity="0.92" />
          <rect x="897" y="76" width="128" height="22" rx="4" fill="#FEF9C3" fillOpacity="0.92" />
          <rect x="233" y="98" width="12" height="240" fill="#1E293B" />
          <rect x="955" y="98" width="12" height="240" fill="#1E293B" />

          {/* Turf dome & mown stripes */}
          <ellipse cx="600" cy="610" rx="820" ry="240" fill={`url(#turf-${visualKey})`} />
          <ellipse cx="600" cy="595" rx="480" ry="128" fill="none" stroke="#ECFDF5" strokeOpacity="0.22" strokeWidth="2.5" strokeDasharray="12 10" />
          <ellipse cx="600" cy="620" rx="660" ry="175" fill="none" stroke="#F8FAFC" strokeOpacity="0.12" strokeWidth="2" />

          {/* Perspective cricket pitch & popping crease */}
          <polygon points="565,425 635,425 710,675 490,675" fill={`url(#pitch-${visualKey})`} />
          <line x1="518" y1="628" x2="682" y2="628" stroke="#FFFFFF" strokeOpacity="0.72" strokeWidth="2.5" />
          <line x1="560" y1="452" x2="640" y2="452" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.5" />

          {/* Glowing LED Stumps */}
          <g transform="translate(588,578)">
            <rect x="0" y="0" width="4" height="44" rx="2" fill="#FDE047" />
            <rect x="10" y="0" width="4" height="44" rx="2" fill="#FDE047" />
            <rect x="20" y="0" width="4" height="44" rx="2" fill="#FDE047" />
            <rect x="0" y="-3" width="24" height="3.5" rx="1.5" fill="#EF4444" />
          </g>

          {/* Lofted ball trajectory arc (broadcast Hawk-Eye style) */}
          <path
            d="M 615 568 Q 765 260 1055 210"
            fill="none"
            stroke={secondary}
            strokeWidth={isHero ? '4' : '3'}
            strokeDasharray="10 8"
            strokeOpacity="0.88"
          />
          <circle cx="1055" cy="210" r="8" fill="#FFFFFF" />
          <circle cx="1055" cy="210" r="18" fill={secondary} fillOpacity="0.28" />
        </svg>

        {teamCodes && !isHero && (
          <div className="absolute right-4 top-4 flex items-center gap-2 font-display text-xs font-semibold tracking-wider text-white/75">
            <span>{teamCodes[0]}</span>
            <span className="text-white/60">vs</span>
            <span>{teamCodes[1]}</span>
          </div>
        )}
      </div>
    );
  }

  if (visualKey === 'badminton') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#08121B]">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 55% at 50% 15%, rgba(16,185,129,0.28) 0%, transparent 65%), linear-gradient(180deg, #070C15 0%, #091B20 65%, #062825 100%)',
          }}
        />
        <svg viewBox="0 0 1200 675" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {/* Overhead spotlight cones */}
          <polygon points="480,0 720,0 980,675 220,675" fill="#A7F3D0" fillOpacity="0.06" />
          {/* Perspective green badminton court */}
          <polygon points="270,350 930,350 1120,655 80,655" fill="#0B5F4E" fillOpacity="0.78" stroke="#D1FAE5" strokeWidth="3" strokeOpacity="0.7" />
          <line x1="600" y1="350" x2="600" y2="655" stroke="#ECFDF5" strokeWidth="2.5" strokeOpacity="0.55" />
          <line x1="175" y1="502" x2="1025" y2="502" stroke="#ECFDF5" strokeWidth="2" strokeOpacity="0.45" />
          <line x1="340" y1="350" x2="210" y2="655" stroke="#ECFDF5" strokeWidth="2" strokeOpacity="0.4" />
          <line x1="860" y1="350" x2="990" y2="655" stroke="#ECFDF5" strokeWidth="2" strokeOpacity="0.4" />
          {/* Net line */}
          <line x1="180" y1="422" x2="1020" y2="422" stroke="#FFFFFF" strokeWidth="4" strokeOpacity="0.85" />
          {/* Smash arc */}
          <path d="M 380 260 Q 610 155 895 495" fill="none" stroke="#38BDF8" strokeWidth="4" strokeDasharray="8 8" strokeOpacity="0.8" />
          <circle cx="895" cy="495" r="7" fill="#FFFFFF" />
          <circle cx="895" cy="495" r="18" fill="#38BDF8" fillOpacity="0.28" />
        </svg>
      </div>
    );
  }

  if (visualKey === 'football') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#07120E]">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 55% at 50% 18%, rgba(56,189,248,0.22) 0%, transparent 62%), linear-gradient(180deg, #070A12 0%, #0A1B14 55%, #072617 100%)',
          }}
        />
        <svg viewBox="0 0 1200 675" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <ellipse cx="600" cy="390" rx="760" ry="180" fill="#0B1320" stroke="#334155" strokeOpacity="0.35" strokeWidth="2" />
          <polygon points="150,80 310,80 620,560 70,560" fill="#E0F2FE" fillOpacity="0.06" />
          <polygon points="890,80 1050,80 1130,560 580,560" fill="#E0F2FE" fillOpacity="0.06" />
          <polygon points="160,390 1040,390 1180,675 20,675" fill="#0F4C2E" fillOpacity="0.92" stroke="#E4E4E7" strokeWidth="3" strokeOpacity="0.55" />
          <line x1="600" y1="390" x2="600" y2="675" stroke="#F8FAFC" strokeWidth="3" strokeOpacity="0.6" />
          <ellipse cx="600" cy="525" rx="135" ry="52" fill="none" stroke="#F8FAFC" strokeWidth="3" strokeOpacity="0.58" />
          <polygon points="110,480 280,480 240,625 60,625" fill="none" stroke="#F8FAFC" strokeWidth="2.5" strokeOpacity="0.5" />
          <polygon points="920,480 1090,480 1140,625 960,625" fill="none" stroke="#F8FAFC" strokeWidth="2.5" strokeOpacity="0.5" />
          <path d="M 320 510 Q 600 220 880 420" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeDasharray="10 8" strokeOpacity="0.72" />
          <circle cx="880" cy="420" r="7" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }

  if (visualKey === 'kabaddi') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#140A0B]">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 55% at 50% 20%, rgba(249,115,22,0.28) 0%, transparent 62%), linear-gradient(180deg, #090609 0%, #240F10 58%, #3B120C 100%)',
          }}
        />
        <svg viewBox="0 0 1200 675" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <polygon points="180,360 1020,360 1150,655 50,655" fill="#9A3412" fillOpacity="0.75" stroke="#FED7AA" strokeWidth="3" strokeOpacity="0.65" />
          <polygon points="340,360 860,360 950,655 250,655" fill="#1D4ED8" fillOpacity="0.55" />
          <line x1="600" y1="360" x2="600" y2="655" stroke="#FFFFFF" strokeWidth="4" strokeOpacity="0.88" />
          <line x1="420" y1="360" x2="360" y2="655" stroke="#FDE047" strokeWidth="3" strokeDasharray="10 8" strokeOpacity="0.8" />
          <line x1="780" y1="360" x2="840" y2="655" stroke="#FDE047" strokeWidth="3" strokeDasharray="10 8" strokeOpacity="0.8" />
        </svg>
      </div>
    );
  }

  if (visualKey === 'hockey') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#061322]">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 55% at 50% 20%, rgba(56,189,248,0.28) 0%, transparent 62%), linear-gradient(180deg, #070C18 0%, #0C2B54 60%, #0B3A75 100%)',
          }}
        />
        <svg viewBox="0 0 1200 675" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <polygon points="150,380 1050,380 1180,675 20,675" fill="#0369A1" fillOpacity="0.82" stroke="#E0F2FE" strokeWidth="3" strokeOpacity="0.65" />
          <line x1="600" y1="380" x2="600" y2="675" stroke="#FFFFFF" strokeWidth="3" strokeOpacity="0.78" />
          <path d="M 105 460 A 150 90 0 0 1 105 630" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeOpacity="0.75" />
          <path d="M 1095 460 A 150 90 0 0 0 1095 630" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeOpacity="0.75" />
        </svg>
      </div>
    );
  }

  // Formula 1 / Motorsport night street circuit
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0A0D16]">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 75% 25%, rgba(249,115,22,0.28) 0%, transparent 60%), radial-gradient(ellipse 65% 50% at 25% 70%, rgba(220,38,38,0.22) 0%, transparent 55%), linear-gradient(180deg, #070709 0%, #111827 100%)',
        }}
      />
      <svg viewBox="0 0 1200 675" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path
          d="M -60 560 C 260 520, 460 320, 680 300 C 890 280, 1020 380, 1280 220"
          fill="none"
          stroke="#1E293B"
          strokeWidth="128"
        />
        <path
          d="M -60 560 C 260 520, 460 320, 680 300 C 890 280, 1020 380, 1280 220"
          fill="none"
          stroke="#EF4444"
          strokeWidth="6"
          strokeDasharray="24 18"
          strokeOpacity="0.7"
          transform="translate(0,-62)"
        />
        <path
          d="M -60 560 C 260 520, 460 320, 680 300 C 890 280, 1020 380, 1280 220"
          fill="none"
          stroke="#F97316"
          strokeWidth="5"
          strokeOpacity="0.85"
        />
        <path
          d="M -60 572 C 260 532, 460 332, 680 312 C 890 292, 1020 392, 1280 232"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeOpacity="0.65"
        />
      </svg>
    </div>
  );
}

export function MatchArtwork({
  imageUrl,
  visualKey,
  alt,
  className = '',
  teamCodes,
  isHero = false,
  priority = false,
  sizes,
}: MatchArtworkProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  if (imageUrl && !failed) {
    // Local images ship in two widths: name.webp (1600w) and name-640.webp (640w).
    const localWebp = /^\/images\/[^/]+\.webp$/.test(imageUrl) && !imageUrl.endsWith('-640.webp');
    const srcSet = localWebp
      ? `${imageUrl.replace(/\.webp$/, '-640.webp')} 640w, ${imageUrl} 1600w`
      : undefined;
    return (
      <img
        src={imageUrl}
        srcSet={srcSet}
        sizes={srcSet ? sizes ?? (isHero ? '100vw' : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw') : undefined}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div className={`h-full w-full ${className}`}>
      <StadiumBroadcastIllustration
        visualKey={visualKey}
        teamCodes={teamCodes}
        isHero={isHero}
      />
    </div>
  );
}
