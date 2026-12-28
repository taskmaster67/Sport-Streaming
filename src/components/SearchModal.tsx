import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Search, Trophy, X } from 'lucide-react';
import { HighlightItem, MatchItem } from '../types/sports';
import { TOURNAMENT_TABLES } from '../data/sportsData';
import { ICONIC_MOMENTS, QUICKFIRE_DUELS } from '../data/editorialData';
import { MatchArtwork } from './MatchArtwork';
import { useModal } from '../hooks/useModal';
import { Channel, categoryOf, formatCount } from '../data/channels';
import { ChannelAvatar } from './StreamBits';

interface SearchModalProps {
  channels: Channel[];
  onSelectChannel: (channelId: string) => void;
  matches: MatchItem[];
  highlights: HighlightItem[];
  onSelectMatch: (match: MatchItem) => void;
  onSelectHighlight: (highlight: HighlightItem) => void;
  onSelectTournament?: (tournamentId: string) => void;
  onClose: () => void;
}

const QUICK_CHIPS = ['Cricket', 'Kabaddi', 'Football', 'Badminton', 'Training', 'UCL', 'F1'];

type SearchActionItem =
  | { kind: 'channel'; id: string; channel: Channel }
  | { kind: 'match'; id: string; match: MatchItem }
  | { kind: 'highlight'; id: string; highlight: HighlightItem }
  | { kind: 'tournament'; id: string; tournamentId: string; name: string; sport: string; season: string };

export function SearchModal({
  channels,
  onSelectChannel,
  matches,
  highlights,
  onSelectMatch,
  onSelectHighlight,
  onSelectTournament,
  onClose,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useModal(dialogRef, onClose, { initialFocusRef: inputRef });

  const q = query.trim().toLowerCase();

  const allHighlights = useMemo<HighlightItem[]>(() => {
    const quickfireAsHl: HighlightItem[] = QUICKFIRE_DUELS.map((d) => ({
      id: d.id,
      sport: d.league === 'F1' ? 'Motorsport' : d.league === 'BBL' || d.league === 'T10' ? 'Cricket' : d.league === 'Kabaddi' || d.league === 'Hockey' || d.league === 'Cricket' ? d.league : 'Football',
      tournament: d.tournament,
      title: d.title,
      duration: d.duration,
      views: d.dateLabel,
      dateLabel: d.dateLabel,
      imageUrl: d.imageUrl,
      visualKey: d.visualKey,
      summary: d.summary,
    }));
    const momentsAsHl: HighlightItem[] = ICONIC_MOMENTS.map((m) => ({
      id: m.id,
      sport: m.sport === 'Motorsport' ? 'Motorsport' : (m.sport as HighlightItem['sport']),
      tournament: m.leagueTag,
      title: m.title,
      duration: m.duration,
      views: m.dateLabel,
      dateLabel: m.dateLabel,
      imageUrl: m.imageUrl,
      visualKey: m.visualKey,
      summary: m.summary,
    }));
    return [...highlights, ...quickfireAsHl, ...momentsAsHl];
  }, [highlights]);

  const matchedMatches = useMemo(() => {
    if (!q) return matches.filter((m) => m.status === 'live').slice(0, 5);
    return matches
      .filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.tournament.toLowerCase().includes(q) ||
          m.sport.toLowerCase().includes(q) ||
          m.venue.toLowerCase().includes(q) ||
          m.city.toLowerCase().includes(q) ||
          m.home.name.toLowerCase().includes(q) ||
          m.away.name.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [matches, q]);

  const matchedChannels = useMemo(() => {
    if (!q) return channels.filter((c) => c.live).sort((a, b) => b.live!.viewers - a.live!.viewers).slice(0, 4);
    return channels
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.id.includes(q) ||
          c.sport.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q) ||
          (c.live?.title.toLowerCase().includes(q) ?? false) ||
          (c.live?.tags.some((t) => t.toLowerCase().includes(q)) ?? false) ||
          (c.live?.scoreboard
            ? (c.live.scoreboard.kind === 'cricket'
                ? [c.live.scoreboard.batting, c.live.scoreboard.bowling]
                : [c.live.scoreboard.home, c.live.scoreboard.away]
              ).some((t) => t.toLowerCase().includes(q))
            : false)
      )
      .slice(0, 6);
  }, [channels, q]);

  const matchedTournaments = useMemo(() => {
    if (!q || !onSelectTournament) return [];
    return TOURNAMENT_TABLES.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.shortName.toLowerCase().includes(q) ||
        t.sport.toLowerCase().includes(q)
    ).slice(0, 4);
  }, [q, onSelectTournament]);

  const matchedHighlights = useMemo(() => {
    if (!q) return highlights.slice(0, 4);
    return allHighlights
      .filter(
        (h) =>
          h.title.toLowerCase().includes(q) ||
          h.tournament.toLowerCase().includes(q) ||
          h.sport.toLowerCase().includes(q) ||
          h.summary.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [allHighlights, highlights, q]);

  const flatItems = useMemo<SearchActionItem[]>(() => {
    const items: SearchActionItem[] = [];
    matchedChannels.forEach((channel) => items.push({ kind: 'channel', id: `c-${channel.id}`, channel }));
    matchedMatches.forEach((match) => items.push({ kind: 'match', id: `m-${match.id}`, match }));
    matchedTournaments.forEach((t) =>
      items.push({
        kind: 'tournament',
        id: `t-${t.id}`,
        tournamentId: t.id,
        name: t.name,
        sport: t.sport,
        season: t.season,
      })
    );
    matchedHighlights.forEach((highlight) =>
      items.push({ kind: 'highlight', id: `h-${highlight.id}`, highlight })
    );
    return items;
  }, [matchedChannels, matchedMatches, matchedTournaments, matchedHighlights]);

  useEffect(() => {
    setActiveIdx(0);
  }, [q]);

  const triggerItem = (item: SearchActionItem) => {
    if (item.kind === 'channel') onSelectChannel(item.channel.id);
    else if (item.kind === 'match') onSelectMatch(item.match);
    else if (item.kind === 'highlight') onSelectHighlight(item.highlight);
    else onSelectTournament?.(item.tournamentId);
    onClose();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Escape is handled by useModal (only when Search is the top-most dialog).
      if (e.key === 'ArrowDown' && flatItems.length > 0) {
        e.preventDefault();
        setActiveIdx((prev) => (prev + 1) % flatItems.length);
      } else if (e.key === 'ArrowUp' && flatItems.length > 0) {
        e.preventDefault();
        setActiveIdx((prev) => (prev - 1 + flatItems.length) % flatItems.length);
      } else if (e.key === 'Enter' && flatItems[activeIdx]) {
        e.preventDefault();
        triggerItem(flatItems[activeIdx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flatItems, activeIdx, onClose]);

  const indexOfId = (id: string) => flatItems.findIndex((i) => i.id === id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-surface animate-fade-in md:items-start md:bg-black/80 md:px-4 md:pt-24 md:backdrop-blur-md"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search channels, matches, leagues and highlights"
        className="flex h-full w-full flex-col overflow-hidden bg-surface md:h-auto md:max-h-[78vh] md:max-w-2xl md:rounded-2xl md:border md:border-white/15 md:shadow-[0_28px_80px_rgba(0,0,0,0.8)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5 md:px-5">
          <Search className="h-4.5 w-4.5 shrink-0 text-text-secondary" />
          <input
            ref={inputRef}
            type="search"
            aria-label="Search"
            aria-controls="search-results"
            aria-activedescendant={flatItems[activeIdx] ? `search-opt-${flatItems[activeIdx].id}` : undefined}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search channels, sports, teams, leagues..."
            className="w-full bg-transparent text-base text-white placeholder:text-text-muted focus:outline-none md:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="min-h-11 rounded-md px-2 py-1 text-sm font-medium text-text-secondary hover:bg-white/10 hover:text-white"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-text-secondary hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Search Chips */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-white/[0.06] px-4 py-2.5 md:px-5">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setQuery(chip)}
              className={`h-11 rounded-md border px-3 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                q === chip.toLowerCase()
                  ? 'border-white bg-white text-canvas'
                  : 'border-white/12 bg-white/[0.04] text-text-subtle hover:border-white/35 hover:text-white'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>

        <div id="search-results" className="flex-1 overflow-y-auto p-4 md:p-5 space-y-6">
          {matchedChannels.length > 0 && (
            <div>
              <p className="mb-3 text-sm font-semibold text-text-secondary">
                {q ? `Channels (${matchedChannels.length})` : 'Popular live channels'}
              </p>
              <div className="space-y-2">
                {matchedChannels.map((channel) => {
                  const idx = indexOfId(`c-${channel.id}`);
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={channel.id}
                      id={`search-opt-c-${channel.id}`}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        onSelectChannel(channel.id);
                        onClose();
                      }}
                      className={`min-h-11 flex w-full items-center gap-3.5 rounded-xl p-2.5 text-left transition-colors ${
                        isActive ? 'bg-surface-hover ring-1 ring-white/20' : 'bg-surface hover:bg-surface-hover'
                      }`}
                    >
                      <ChannelAvatar channel={channel} ring />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm font-bold text-white md:text-base">{channel.name}</p>
                        <p className="mt-0.5 truncate text-sm text-text-secondary">
                          {channel.live ? channel.live.title : `${categoryOf(channel.sport).label} · ${formatCount(channel.followers)} followers`}
                        </p>
                      </div>
                      {channel.live ? (
                        <span className="shrink-0 text-xs font-semibold text-white">
                          <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-live align-middle" aria-hidden="true" />
                          {formatCount(channel.live.viewers)}
                        </span>
                      ) : (
                        <span className="shrink-0 text-xs text-text-muted">Offline</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {matchedMatches.length > 0 && (
            <div>
              <p className="mb-3 text-sm font-semibold text-text-secondary">
                {q ? `Matches (${matchedMatches.length})` : 'Pro matches live now'}
              </p>
              <div className="space-y-2">
                {matchedMatches.map((match) => {
                  const idx = indexOfId(`m-${match.id}`);
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={match.id}
                      id={`search-opt-m-${match.id}`}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        onSelectMatch(match);
                        onClose();
                      }}
                      className={`min-h-11 group flex w-full items-center gap-3.5 rounded-xl p-2.5 text-left transition-colors ${
                        isActive ? 'bg-surface-hover ring-1 ring-white/20' : 'bg-surface hover:bg-surface-hover'
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-20 shrink-0 overflow-hidden rounded-lg bg-black">
                        <MatchArtwork
                          imageUrl={match.imageUrl}
                          visualKey={match.visualKey}
                          alt=""
                          sizes="80px"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm md:text-base font-bold text-white">
                          {match.title}
                        </p>
                        <p className="mt-0.5 truncate text-sm text-text-secondary">
                          {match.sport} · {match.tournament} · {match.venue}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        {match.status === 'live' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                            <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
                            <span>Live</span>
                          </span>
                        ) : (
                          <span className="text-xs text-text-secondary">{match.startTimeIST.split('·')[0]}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {matchedTournaments.length > 0 && (
            <div>
              <p className="mb-3 text-sm font-semibold text-text-secondary">
                League Standings ({matchedTournaments.length})
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {matchedTournaments.map((t) => {
                  const idx = indexOfId(`t-${t.id}`);
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={t.id}
                      id={`search-opt-t-${t.id}`}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        onSelectTournament?.(t.id);
                        onClose();
                      }}
                      className={`min-h-11 flex items-center gap-3 rounded-xl p-3 text-left transition-colors ${
                        isActive ? 'bg-surface-hover ring-1 ring-white/20' : 'bg-surface hover:bg-surface-hover'
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                        <Trophy className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-white">{t.name}</p>
                        <p className="truncate text-sm text-text-secondary">{t.sport} · {t.season}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {matchedHighlights.length > 0 && (
            <div>
              <p className="mb-3 text-sm font-semibold text-text-secondary">
                {q ? `Highlights & Moments (${matchedHighlights.length})` : 'Popular Highlights'}
              </p>
              <div className="space-y-2">
                {matchedHighlights.map((hl) => {
                  const idx = indexOfId(`h-${hl.id}`);
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={hl.id}
                      id={`search-opt-h-${hl.id}`}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        onSelectHighlight(hl);
                        onClose();
                      }}
                      className={`min-h-11 group flex w-full items-center gap-3.5 rounded-xl p-2.5 text-left transition-colors ${
                        isActive ? 'bg-surface-hover ring-1 ring-white/20' : 'bg-surface hover:bg-surface-hover'
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-20 shrink-0 overflow-hidden rounded-lg bg-black">
                        <MatchArtwork
                          imageUrl={hl.imageUrl}
                          visualKey={hl.visualKey}
                          alt=""
                          sizes="80px"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm md:text-base font-bold text-white">
                          {hl.title}
                        </p>
                        <p className="mt-0.5 truncate text-sm text-text-secondary">
                          {hl.sport} · {hl.tournament} · {hl.duration}
                        </p>
                      </div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white group-hover:bg-white group-hover:text-canvas transition-colors">
                        <Play className="h-3 w-3 fill-current ml-0.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {flatItems.length === 0 && (
            <div className="py-10 text-center">
              <p className="text-sm md:text-base font-medium text-white">No matches or highlights found for &ldquo;{query}&rdquo;.</p>
              <p className="mt-1 text-sm text-text-secondary">Try searching for India, UCL, Saudi, BBL, Ligue 1, Kabaddi, or F1.</p>
            </div>
          )}
        </div>

        <div className="hidden items-center justify-between border-t border-white/[0.08] bg-surface-sunken px-5 py-2.5 text-xs text-text-muted md:flex">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-white/15 bg-white/[0.05] px-1.5 py-0.5 font-score text-xs text-text-subtle">↑↓</kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-white/15 bg-white/[0.05] px-1.5 py-0.5 font-score text-xs text-text-subtle">↵</kbd>
              Open
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-white/15 bg-white/[0.05] px-1.5 py-0.5 font-score text-xs text-text-subtle">Esc</kbd>
            Close
          </span>
        </div>
      </div>
    </div>
  );
}
