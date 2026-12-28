import { useMemo, useState } from 'react';
import { ArrowLeft, Radio } from 'lucide-react';
import { CATEGORIES, Channel, categoryOf, categoryStats, formatCount } from '../data/channels';
import { formatHash } from '../hooks/useHashRoute';
import { FilterChip } from './Rail';
import { CategoryCard, ChannelAvatar, FollowButton, StreamCard, StreamThumb } from './StreamBits';

interface BrowseViewProps {
  channels: Channel[];
  sport?: string;
  followedIds: string[];
  onToggleFollow: (id: string) => void;
}

type Sort = 'viewers' | 'recent';


function sortLive(list: Channel[], sort: Sort) {
  return [...list].sort((a, b) =>
    sort === 'viewers' ? (b.live?.viewers ?? 0) - (a.live?.viewers ?? 0) : (b.live?.startedAt ?? 0) - (a.live?.startedAt ?? 0)
  );
}

interface Filters {
  language: string | null;
  city: string | null;
}

function applyFilters(list: Channel[], f: Filters) {
  return list.filter(
    (c) =>
      (!f.language || c.language === f.language) &&
      // Youth channels hide their location, so they never match a city filter.
      (!f.city || (c.location === f.city && !c.youth))
  );
}

function ChipRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="w-20 shrink-0 text-xs font-bold uppercase tracking-wider text-text-muted">{label}</span>
      <div role="group" aria-label={label} className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
        {[null, ...options].map((o) => (
          <FilterChip key={o ?? 'any'} active={value === o} onClick={() => onChange(o)}>
            {o ?? 'Any'}
          </FilterChip>
        ))}
      </div>
    </div>
  );
}

function FilterBar({ channels, filters, onChange }: { channels: Channel[]; filters: Filters; onChange: (f: Filters) => void }) {
  const languages = [...new Set(channels.map((c) => c.language))].sort();
  const cities = [...new Set(channels.filter((c) => !c.youth).map((c) => c.location))].sort();
  return (
    <div className="mt-6 space-y-2">
      <ChipRow label="Language" options={languages} value={filters.language} onChange={(language) => onChange({ ...filters, language })} />
      <ChipRow label="Near" options={cities} value={filters.city} onChange={(city) => onChange({ ...filters, city })} />
    </div>
  );
}

function NoMatches({ onClear }: { onClear: () => void }) {
  return (
    <div className="mt-5 rounded-2xl border border-white/[0.08] bg-surface px-6 py-12 text-center">
      <p className="text-base font-semibold text-white">No live channels match these filters</p>
      <button type="button" onClick={onClear} className="mt-4 inline-flex h-11 items-center rounded-lg bg-white/[0.08] px-5 text-sm font-bold text-white hover:bg-white/[0.14]">
        Clear filters
      </button>
    </div>
  );
}

function SortControl({ value, onChange }: { value: Sort; onChange: (s: Sort) => void }) {
  return (
    <div role="group" aria-label="Sort live channels" className="inline-flex rounded-lg bg-surface p-1">
      {(['viewers', 'recent'] as Sort[]).map((s) => (
        <button
          key={s}
          type="button"
          aria-pressed={value === s}
          onClick={() => onChange(s)}
          className={`h-9 rounded-md px-3 text-sm font-semibold transition-colors ${
            value === s ? 'bg-white text-canvas' : 'text-text-subtle hover:text-white'
          }`}
        >
          {s === 'viewers' ? 'Most watched' : 'Just started'}
        </button>
      ))}
    </div>
  );
}

export function BrowseView({ channels, sport, followedIds, onToggleFollow }: BrowseViewProps) {
  const [sort, setSort] = useState<Sort>('viewers');
  const [filters, setFilters] = useState<Filters>({ language: null, city: null });
  const clear = () => setFilters({ language: null, city: null });
  const category = CATEGORIES.find((c) => c.id.toLowerCase() === sport?.toLowerCase());

  const liveAll = useMemo(() => sortLive(applyFilters(channels.filter((c) => c.live), filters), sort), [channels, sort, filters]);

  if (!category) {
    return (
      <div className="mx-auto max-w-[1480px] px-4 py-8 md:px-10">
        <span className="horizon-rule" aria-hidden="true" />
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white md:text-4xl">Browse</h1>
        <p className="mt-2 text-sm text-text-secondary md:text-base">
          {channels.filter((c) => c.live).length} channels live right now across {CATEGORIES.length} sports.
        </p>
        <FilterBar channels={channels} filters={filters} onChange={setFilters} />

        <h2 className="sr-only">Sports</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-10">
          {CATEGORIES.map((c) => (
            <CategoryCard key={c.id} category={c} {...categoryStats(channels, c.id)} />
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold tracking-tight text-white md:text-2xl">All live channels</h2>
          <SortControl value={sort} onChange={setSort} />
        </div>
        {liveAll.length === 0 ? (
          <NoMatches onClear={clear} />
        ) : (
          <div className="mt-5 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {liveAll.map((c) => (
              <StreamCard key={c.id} channel={c} />
            ))}
          </div>
        )}
      </div>
    );
  }

  const inSportAll = channels.filter((c) => c.sport === category.id);
  const inSport = applyFilters(inSportAll, filters);
  const filtering = Boolean(filters.language || filters.city);
  const live = sortLive(inSport.filter((c) => c.live), sort);
  const offline = inSport.filter((c) => !c.live);
  const stats = categoryStats(channels, category.id);

  return (
    <div>
      <div className="relative h-44 overflow-hidden md:h-56">
        <StreamThumb image={category.image} sport={category.id} eager sizes="100vw" className="opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1480px] px-4 pb-5 md:px-10">
          <a href={formatHash({ tab: 'browse' })} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All sports
          </a>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white md:text-5xl">{category.label}</h1>
          <p className="mt-1 text-sm text-white/80 md:text-base">
            {stats.liveCount > 0 ? `${formatCount(stats.viewers)} watching · ${stats.liveCount} live channels` : 'No one is live right now'}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1480px] px-4 py-8 md:px-10">
        {inSportAll.length > 1 && (
          <div className="-mt-6 mb-8">
            <FilterBar channels={inSportAll} filters={filters} onChange={setFilters} />
          </div>
        )}
        {live.length === 0 && filtering ? (
          <NoMatches onClear={clear} />
        ) : live.length > 0 ? (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold tracking-tight text-white md:text-2xl">Live channels</h2>
              <SortControl value={sort} onChange={setSort} />
            </div>
            <div className="mt-5 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {live.map((c) => (
                <StreamCard key={c.id} channel={c} />
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-white/[0.08] bg-surface px-6 py-14 text-center">
            <p className="text-lg font-semibold text-white">No one is streaming {category.label.toLowerCase()} right now</p>
            <p className="mt-1.5 text-sm text-text-secondary md:text-base">Be the first. A phone camera is enough to go live.</p>
            <a
              href={formatHash({ tab: 'studio' })}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-bold text-canvas hover:bg-accent-hover"
            >
              <Radio className="h-4 w-4" aria-hidden="true" />
              Start streaming {category.label.toLowerCase()}
            </a>
          </div>
        )}

        {offline.length > 0 && (
          <section className="mt-12" aria-labelledby="offline-h">
            <h2 id="offline-h" className="font-display text-xl font-extrabold tracking-tight text-white md:text-2xl">
              More {category.label.toLowerCase()} channels
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {offline.map((c) => (
                <li key={c.id} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-surface p-3">
                  <a href={formatHash({ tab: 'channel', channelId: c.id })} className="flex min-w-0 flex-1 items-center gap-3">
                    <ChannelAvatar channel={c} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-white">{c.name}</span>
                      <span className="block truncate text-xs text-text-secondary">
                        {formatCount(c.followers)} followers{c.nextStream ? ` · Next: ${c.nextStream}` : ''}
                      </span>
                    </span>
                  </a>
                  <FollowButton compact following={followedIds.includes(c.id)} onToggle={() => onToggleFollow(c.id)} name={c.name} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export function FollowingView({
  channels,
  followedIds,
  onToggleFollow,
}: {
  channels: Channel[];
  followedIds: string[];
  onToggleFollow: (id: string) => void;
}) {
  const followed = channels.filter((c) => followedIds.includes(c.id));
  const live = sortLive(followed.filter((c) => c.live), 'viewers');
  const offline = followed.filter((c) => !c.live);
  const suggestions = channels.filter((c) => !followedIds.includes(c.id) && !c.isYou).slice(0, 6);

  return (
    <div className="mx-auto max-w-[1480px] px-4 py-8 md:px-10">
      <span className="horizon-rule" aria-hidden="true" />
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white md:text-4xl">Following</h1>
      <p className="mt-2 text-sm text-text-secondary md:text-base">
        {followed.length === 0
          ? 'Follow channels to see them here the moment they go live.'
          : `${live.length} of ${followed.length} channels you follow ${live.length === 1 ? 'is' : 'are'} live.`}
      </p>

      {live.length > 0 && (
        <section className="mt-8" aria-labelledby="f-live">
          <h2 id="f-live" className="text-sm font-bold uppercase tracking-wider text-text-muted">
            Live now
          </h2>
          <div className="mt-4 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {live.map((c) => (
              <StreamCard key={c.id} channel={c} />
            ))}
          </div>
        </section>
      )}

      {offline.length > 0 && (
        <section className="mt-12" aria-labelledby="f-off">
          <h2 id="f-off" className="text-sm font-bold uppercase tracking-wider text-text-muted">
            Offline
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {offline.map((c) => (
              <li key={c.id} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-surface p-3">
                <a href={formatHash({ tab: 'channel', channelId: c.id })} className="flex min-w-0 flex-1 items-center gap-3">
                  <ChannelAvatar channel={c} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-white">{c.name}</span>
                    <span className="block truncate text-xs text-text-secondary">
                      {categoryOf(c.sport).label}
                      {c.nextStream ? ` · Next: ${c.nextStream}` : ''}
                    </span>
                  </span>
                </a>
                <FollowButton compact following onToggle={() => onToggleFollow(c.id)} name={c.name} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {suggestions.length > 0 && (
        <section className="mt-12" aria-labelledby="f-sugg">
          <h2 id="f-sugg" className="text-sm font-bold uppercase tracking-wider text-text-muted">
            Channels you might like
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((c) => (
              <li key={c.id} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-surface p-3">
                <a href={formatHash({ tab: 'channel', channelId: c.id })} className="flex min-w-0 flex-1 items-center gap-3">
                  <ChannelAvatar channel={c} ring />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-white">{c.name}</span>
                    <span className="block truncate text-xs text-text-secondary">
                      {c.live ? `Live · ${formatCount(c.live.viewers)} watching` : `${formatCount(c.followers)} followers`}
                    </span>
                  </span>
                </a>
                <FollowButton compact following={false} onToggle={() => onToggleFollow(c.id)} name={c.name} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
