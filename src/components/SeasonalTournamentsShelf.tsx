import { ChevronRight, Play } from 'lucide-react';
import { HighlightItem, VisualKey } from '../types/sports';

interface SeasonalEvent {
  id: string;
  title: string;
  sport: HighlightItem['sport'];
  dates: string;
  location: string;
  tag: string;
  meta: string;
  imageUrl?: string;
  visualKey: VisualKey;
  gradient: string;
  summary: string;
}

const SEASONAL_EVENTS: SeasonalEvent[] = [
  {
    id: 'se-asian-games',
    title: '20th Asian Games',
    sport: 'Hockey',
    dates: 'Sep 19 – Oct 4, 2026',
    location: 'Aichi-Nagoya, Japan',
    tag: 'Replays & Gold Runs',
    meta: '43 sports · 469 medal events · Cricket & Esports',
    imageUrl: '/images/asian_games_stadium_1798267076175.webp',
    visualKey: 'hockey',
    gradient: 'linear-gradient(180deg, rgba(16,185,129,0.1) 0%, rgba(4,47,46,0.94) 100%)',
    summary: 'Relive India\'s athletics, hockey, kabaddi, badminton, and cricket medal runs from Aichi-Nagoya 2026.',
  },
  {
    id: 'se-olympics',
    title: 'Summer Olympics LA28',
    sport: 'Cricket',
    dates: 'Jul 14 – Jul 30, 2028',
    location: 'Los Angeles, USA',
    tag: 'Road to LA28',
    meta: 'Qualifiers & Paris 2024 Classic Finals',
    imageUrl: '/images/olympics_athletics_stadium_1798267078259.webp',
    visualKey: 'hockey',
    gradient: 'linear-gradient(180deg, rgba(239,68,68,0.1) 0%, rgba(69,10,10,0.94) 100%)',
    summary: 'Follow India\'s javelin, shooting, hockey, and track athletes on the road to Los Angeles 2028.',
  },
  {
    id: 'se-fifa-wc',
    title: 'FIFA World Cup 2026',
    sport: 'Football',
    dates: 'Jun 11 – Jul 19, 2026',
    location: 'USA · Mexico · Canada',
    tag: 'Full Tournament Archive',
    meta: '48 teams · 104 matches · Spain beat Argentina in Final',
    imageUrl: '/images/epl_london_night_match_1798269312841.webp',
    visualKey: 'football',
    gradient: 'linear-gradient(180deg, rgba(59,130,246,0.1) 0%, rgba(23,37,84,0.94) 100%)',
    summary: 'Every knockout thriller and MetLife Stadium final moment from the first-ever 48-team World Cup.',
  },
  {
    id: 'se-cwg',
    title: 'Commonwealth Games',
    sport: 'Hockey',
    dates: 'Jul 23 – Aug 2, 2026',
    location: 'Glasgow, Scotland',
    tag: 'Highlights On Demand',
    meta: '10 core sports · Streamlined city-wide arena format',
    imageUrl: '/images/hockey_pro_league_1798264025332.webp',
    visualKey: 'hockey',
    gradient: 'linear-gradient(180deg, rgba(168,85,247,0.12) 0%, rgba(46,16,101,0.94) 100%)',
    summary: 'Track, swimming, boxing, weightlifting, and netball highlights from Glasgow 2026.',
  },
];

const GLOBAL_CRICKET_LEAGUES = [
  { name: 'Big Bash League', country: 'Australia · T20', teams: '8 teams · Stars, Sixers, Scorchers, Heat', season: 'Dec – Jan', imageUrl: '/images/bbl_cricket_night_1798267078087.webp', visualKey: 'cricket-t20' as VisualKey },
  { name: 'Abu Dhabi T10', country: 'UAE · T10', teams: 'Zayed Stadium · 10-over blitz', season: 'Nov – Dec', imageUrl: '/images/t10_cricket_abu_dhabi_1798267078718.webp', visualKey: 'cricket-t20' as VisualKey },
  { name: 'SA20', country: 'South Africa · T20', teams: 'MI Cape Town, Sunrisers EC, Joburg SK', season: 'Jan – Feb', imageUrl: '/images/sa20_newlands_twilight_1798268190128.webp', visualKey: 'cricket-ipl' as VisualKey },
  { name: 'ILT20', country: 'UAE · T20', teams: 'Dubai Capitals, MI Emirates, Gulf Giants', season: 'Jan – Feb', imageUrl: '/images/t10_cricket_abu_dhabi_1798267078718.webp', visualKey: 'cricket-t20' as VisualKey },
  { name: 'CPL', country: 'Caribbean · T20', teams: 'TKR, Guyana AW, Barbados Royals', season: 'Aug – Sep', imageUrl: '/images/cpl_caribbean_cricket_night_1798269314831.webp', visualKey: 'cricket-women' as VisualKey },
  { name: 'PSL', country: 'Pakistan · T20', teams: 'Lahore, Islamabad, Karachi, Peshawar', season: 'Feb – Mar', imageUrl: '/images/ipl_wankhede_night_1798268189064.webp', visualKey: 'cricket-ipl' as VisualKey },
];

interface SeasonalTournamentsShelfProps {
  onPlayHighlight: (highlight: HighlightItem) => void;
  onExploreTournaments: () => void;
  onOpenTournament?: (tournamentId: string) => void;
}

export function SeasonalTournamentsShelf({
  onPlayHighlight,
  onExploreTournaments,
  onOpenTournament,
}: SeasonalTournamentsShelfProps) {
  return (
    <div className="mx-auto max-w-[1480px] space-y-12 px-4 py-10 md:px-10">
      {/* 1. Seasonal Global Multi-Sport Events (Olympics, Asian Games, World Cup, Commonwealth) */}
      <section aria-label="Seasonal Global Tournaments">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold tracking-tight text-white md:text-2xl">
              Olympics, Asian Games &amp; Global Specials
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Seasonal multi-sport showcases, medal runs, and tournament archives.
            </p>
          </div>
          <button
            type="button"
            onClick={onExploreTournaments}
            className="min-h-11 hidden items-center gap-1 text-sm font-semibold text-white/75 hover:text-white sm:inline-flex whitespace-nowrap"
          >
            <span>All Leagues</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SEASONAL_EVENTS.map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() =>
                onPlayHighlight({
                  id: ev.id,
                  sport: ev.sport,
                  tournament: ev.title,
                  title: `${ev.title} — ${ev.location}`,
                  duration: '12:40',
                  views: ev.dates,
                  dateLabel: ev.dates,
                  imageUrl: ev.imageUrl,
                  visualKey: ev.visualKey,
                  summary: ev.summary,
                })
              }
              className="min-h-11 group card-lift relative flex aspect-[16/11] flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-surface p-4 text-left"
            >
              {ev.imageUrl && (
                <img
                  loading="lazy"
                  decoding="async"
                  src={ev.imageUrl}
                  alt={ev.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                />
              )}
              <div className="absolute inset-0" style={{ background: ev.gradient }} />

              <div className="absolute left-3 top-3 rounded bg-white px-2 py-0.5 text-xs font-bold text-canvas">
                {ev.tag}
              </div>

              <div className="relative z-10">
                <p className="font-score text-sm font-medium text-white/80">
                  {ev.dates} · {ev.location}
                </p>
                <h3 className="mt-1 font-display text-lg font-extrabold leading-tight text-white">
                  {ev.title}
                </h3>
                <p className="mt-1 text-sm text-white/75 line-clamp-1">
                  {ev.meta}
                </p>
                <span className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-white">
                  <Play className="h-3 w-3 fill-current" />
                  <span>Watch Collection</span>
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Global Cricket Leagues Strip (BBL, Abu Dhabi T10, SA20, ILT20, CPL, PSL) */}
      <section aria-label="Global Cricket Leagues">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold tracking-tight text-white md:text-2xl">
              Global Cricket Leagues — T20 &amp; T10
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Big Bash League, Abu Dhabi T10, SA20, ILT20, Caribbean Premier League &amp; PSL.
            </p>
          </div>
        </div>

        <div className="snap-shelf no-scrollbar grid auto-cols-[235px] grid-flow-col gap-3.5 overflow-x-auto pb-2 lg:grid-flow-row lg:grid-cols-6 lg:overflow-visible">
          {GLOBAL_CRICKET_LEAGUES.map((lg) => (
            <button
              key={lg.name}
              type="button"
              onClick={() => {
                if (lg.name === 'Big Bash League' && onOpenTournament) {
                  onOpenTournament('bbl');
                  return;
                }
                onPlayHighlight({
                  id: `gcl-${lg.name}`,
                  sport: 'Cricket',
                  tournament: lg.name,
                  title: `${lg.name} — Season Highlights`,
                  duration: '08:15',
                  views: lg.season,
                  dateLabel: lg.season,
                  imageUrl: lg.imageUrl,
                  visualKey: lg.visualKey,
                  summary: `${lg.country}. Featured franchises: ${lg.teams}.`,
                });
              }}
              className="min-h-11 group card-lift flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-surface text-left"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-sunken">
                {lg.imageUrl ? (
                  <img
                    loading="lazy"
                    decoding="async"
                    src={lg.imageUrl}
                    alt={lg.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.06]"
                  />
                ) : (
                  <div
                    className="h-full w-full"
                    style={{
                      background:
                        'radial-gradient(ellipse at 70% 25%, rgba(250,204,21,0.28), transparent 60%), linear-gradient(155deg, #134E4A 0%, #09090C 100%)',
                    }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <span className="font-score absolute bottom-2 left-2.5 text-xs font-semibold text-white/90">
                  {lg.season}
                </span>
              </div>
              <div className="p-3">
                <div className="font-display text-sm font-bold text-white truncate">
                  {lg.name}
                </div>
                <div className="mt-0.5 text-xs text-text-secondary truncate">
                  {lg.country}
                </div>
                <div className="mt-1 text-xs text-text-muted truncate">
                  {lg.teams}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
