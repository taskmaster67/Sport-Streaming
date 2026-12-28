import { CSSProperties, ReactNode, useEffect, useMemo, useState } from 'react';
import { BadgeCheck, ChevronLeft, ChevronRight, Play, Radio, Users } from 'lucide-react';
import { CATEGORIES, Channel, ChannelSport, categoryOf, categoryStats, formatCount } from '../data/channels';
import { formatHash } from '../hooks/useHashRoute';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  CategoryCard,
  ChannelAvatar,
  FollowButton,
  LiveBadge,
  ReplayCard,
  ScoreBug,
  StreamCard,
  StreamThumb,
  StreamVideo,
  UpcomingCard,
  videoSrc,
} from './StreamBits';
import { FilterChip, Rail } from './Rail';

interface CreatorHomeProps {
  channels: Channel[];
  followedIds: string[];
  onToggleFollow: (id: string) => void;
  /** Pro match coverage, rendered between the community sections. */
  officialSlot?: ReactNode;
}

const SLIDE_MS = 7000;

/** Full-bleed featured streams that rotate, with dots and arrows. */
function HeroCarousel({
  slides,
  followedIds,
  onToggleFollow,
}: {
  slides: Channel[];
  followedIds: string[];
  onToggleFollow: (id: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const count = slides.length;
  const active = slides[Math.min(index, count - 1)];
  const autoplay = count > 1 && !held && !reduceMotion;

  useEffect(() => {
    if (!autoplay) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % count), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [autoplay, index, count]);

  if (!active?.live) return null;
  const go = (i: number) => setIndex((i + count) % count);
  const live = active.live;
  const href = formatHash({ tab: 'channel', channelId: active.id });

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured live streams"
      className={`relative overflow-hidden ${held ? 'hero-paused' : ''}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHeld(false)}
      style={{ '--slide-ms': `${SLIDE_MS}ms` } as CSSProperties}
    >
      {/* Backgrounds cross-fade; only the visible one plays its clip. */}
      <div className="absolute inset-0" aria-hidden="true">
        {slides.map((c, i) => (
          <div
            key={c.id}
            className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${i === index ? 'opacity-100' : 'opacity-0'}`}
          >
            <div className="hero-parallax h-full w-full">
              <StreamThumb image={c.live?.image ?? c.image} sport={c.sport} eager={i === 0} sizes="100vw" className="animate-stream-drift" />
              {i === index && c.video && <StreamVideo src={videoSrc(c.video)!} />}
            </div>
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/10 to-black/50" />
        <div className="absolute inset-0 shadow-[inset_0_0_160px_60px_rgba(0,0,0,0.55)]" />
      </div>

      <div className="relative mx-auto flex min-h-[560px] max-w-[1480px] flex-col justify-end px-4 pb-10 pt-28 md:min-h-[min(80svh,760px)] md:px-10 md:pb-14">
        <div key={active.id} className="hero-fade max-w-2xl" aria-live={autoplay ? 'off' : 'polite'}>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <LiveBadge />
            <a href={formatHash({ tab: 'browse', sport: active.sport })} className="font-semibold text-white hover:text-white/80">
              {categoryOf(active.sport).label}
            </a>
            <span className="text-white/50" aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1 text-white/85">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {formatCount(live.viewers)} watching
            </span>
            <span className="text-white/50" aria-hidden="true">•</span>
            <span className="text-white/85">{active.language}</span>
          </div>
          <h1
            className="mt-3 text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]"
            style={{ textWrap: 'balance' }}
          >
            {live.title}
          </h1>
          <a href={href} className="mt-4 inline-flex items-center gap-2.5 text-white">
            <ChannelAvatar channel={active} size="sm" />
            <span className="text-base font-semibold">{active.name}</span>
            {active.verified && <BadgeCheck className="h-4 w-4 text-accent" aria-label="Verified" />}
            <span className="text-sm text-white/70">· {formatCount(active.followers)} followers</span>
          </a>
          {live.scoreboard && <ScoreBug sb={live.scoreboard} className="mt-4 w-fit" />}
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={href}
              className="inline-flex h-12 min-w-[180px] items-center justify-center gap-2 rounded-lg bg-white px-7 text-sm font-bold text-black transition-colors hover:bg-white/85"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Watch live
            </a>
            <FollowButton following={followedIds.includes(active.id)} onToggle={() => onToggleFollow(active.id)} name={active.name} />
          </div>
        </div>

        {count > 1 && (
          <div className="mt-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2" role="group" aria-label="Choose a featured stream">
            {slides.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`${c.name}${i === index ? ' (showing)' : ''}`}
                aria-current={i === index}
                className="flex h-11 items-center"
              >
                <span
                  className={`relative block h-1.5 overflow-hidden rounded-full transition-[width] duration-300 ${
                    i === index ? 'w-10 bg-white/30' : 'w-1.5 bg-white/40 hover:bg-white/70'
                  }`}
                >
                  {i === index && <span key={`${index}-${autoplay}`} className={`absolute inset-0 rounded-full bg-white ${autoplay ? 'dot-fill' : ''}`} />}
                </span>
              </button>
            ))}
          </div>
          <div className="hidden gap-2 md:flex">
            {([-1, 1] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => go(index + d)}
                aria-label={d < 0 ? 'Previous featured stream' : 'Next featured stream'}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white ring-1 ring-white/20 backdrop-blur-sm hover:bg-black/80"
              >
                {d < 0 ? <ChevronLeft className="h-6 w-6" /> : <ChevronRight className="h-6 w-6" />}
              </button>
            ))}
          </div>
          </div>
        )}
      </div>

    </section>
  );
}

export function CreatorHome({ channels, followedIds, onToggleFollow, officialSlot }: CreatorHomeProps) {
  const live = useMemo(
    () => channels.filter((c) => c.live).sort((a, b) => (b.live!.viewers ?? 0) - (a.live!.viewers ?? 0)),
    [channels]
  );
  // Keep the carousel's slide order stable while viewer counts drift.
  const featuredIds = useMemo(() => live.slice(0, 5).map((c) => c.id), [live.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const featured = featuredIds.map((id) => live.find((c) => c.id === id)).filter((c): c is Channel => Boolean(c));

  const [filter, setFilter] = useState<ChannelSport | 'All'>('All');
  const liveSports = CATEGORIES.filter((c) => live.some((ch) => ch.sport === c.id));
  const filtered = live.filter((c) => filter === 'All' || c.sport === filter);

  const followedLive = live.filter((c) => followedIds.includes(c.id));
  const upcoming = channels.filter((c) => !c.live && c.nextStream);
  const replays = channels.flatMap((c) => c.vods.map((v) => ({ channel: c, vod: v }))).sort((a, b) => b.vod.views - a.vod.views).slice(0, 12);
  const toFollow = channels.filter((c) => !followedIds.includes(c.id) && !c.isYou).slice(0, 12);

  return (
    <>
      {featured.length > 0 && <HeroCarousel slides={featured} followedIds={followedIds} onToggleFollow={onToggleFollow} />}

      <div className="space-y-12 pt-4 md:space-y-16">
        {followedLive.length > 0 && (
          <section aria-labelledby="h-followed">
            <h2 id="h-followed" className="rail-pad text-sm font-semibold uppercase tracking-wider text-text-muted">
              Live from channels you follow
            </h2>
            <ul className="rail-pad no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
              {followedLive.map((c) => (
                <li key={c.id} className="shrink-0">
                  <a
                    href={formatHash({ tab: 'channel', channelId: c.id })}
                    className="flex h-14 items-center gap-2.5 rounded-full border border-white/15 pl-1.5 pr-4 hover:border-white/40 hover:bg-white/[0.04]"
                  >
                    <ChannelAvatar channel={c} ring />
                    <span className="max-w-[160px]">
                      <span className="block truncate text-sm font-semibold text-white">{c.name}</span>
                      <span className="block truncate text-xs text-text-secondary">{formatCount(c.live!.viewers)} watching</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Rail
          id="h-live"
          title="Live now"
          href={formatHash({ tab: 'browse' })}
          controls={
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter by sport">
              {(['All', ...liveSports.map((c) => c.id)] as (ChannelSport | 'All')[]).map((s) => (
                <FilterChip key={s} active={filter === s} onClick={() => setFilter(s)}>
                  {s === 'All' ? 'All' : categoryOf(s).label}
                </FilterChip>
              ))}
            </div>
          }
        >
          {filtered.map((c, i) => (
            <li key={c.id} className="w-[78vw] max-w-[340px] shrink-0 sm:w-[300px] md:w-[340px]">
              <StreamCard channel={c} eager={i < 2} />
            </li>
          ))}
        </Rail>

        <Rail id="h-sports" title="Browse by sport" href={formatHash({ tab: 'browse' })}>
          {CATEGORIES.map((c) => (
            <li key={c.id} className="w-[148px] shrink-0 md:w-[196px]">
              <CategoryCard category={c} {...categoryStats(channels, c.id)} />
            </li>
          ))}
        </Rail>

        {upcoming.length > 0 && (
          <Rail id="h-upcoming" title="Coming up">
            {upcoming.map((c) => (
              <li key={c.id} className="w-[220px] shrink-0 md:w-[280px]">
                <UpcomingCard channel={c} following={followedIds.includes(c.id)} onToggleFollow={() => onToggleFollow(c.id)} />
              </li>
            ))}
          </Rail>
        )}

        {/* Go-live band: the platform is open to anyone */}
        <section aria-labelledby="h-create" className="relative overflow-hidden bg-gradient-to-r from-[#0B4F75] via-[#1E3A8A] to-[#4C1D95]">
          <div aria-hidden="true" className="absolute inset-0 opacity-40" style={{ background: 'radial-gradient(60% 120% at 85% 10%, rgba(125,211,252,0.45), transparent 60%)' }} />
          <div className="rail-pad relative grid gap-8 py-10 md:grid-cols-[1.1fr_1fr] md:items-center md:py-14">
            <div>
              <h2 id="h-create" className="text-3xl font-bold tracking-tight text-white md:text-5xl">
                Your game deserves an audience
              </h2>
              <p className="mt-3 max-w-lg text-base text-white/80">
                Stream a gully final, a club meet or your coaching session. Go live from your browser, or connect OBS for
                multi-camera shows.
              </p>
              <a
                href={formatHash({ tab: 'studio' })}
                className="mt-6 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-sm font-bold text-black hover:bg-white/85"
              >
                <Radio className="h-4 w-4" aria-hidden="true" />
                Start streaming
              </a>
            </div>
            <ol className="grid gap-3">
              {[
                ['Create your channel', 'Free, and takes a minute.'],
                ['Set up your stream', 'Title, sport and camera or OBS.'],
                ['Go live', 'Chat with viewers as they arrive.'],
              ].map(([t, d], i) => (
                <li key={t} className="flex items-center gap-4 rounded-xl bg-black/25 p-4 ring-1 ring-white/15 backdrop-blur-sm">
                  <span className="font-score text-lg font-bold text-white">0{i + 1}</span>
                  <span>
                    <span className="block text-sm font-semibold text-white">{t}</span>
                    <span className="block text-sm text-white/75">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {replays.length > 0 && (
          <Rail id="h-replays" title="Popular replays">
            {replays.map(({ channel, vod }) => (
              <li key={vod.id} className="w-[78vw] max-w-[340px] shrink-0 sm:w-[300px] md:w-[340px]">
                <ReplayCard channel={channel} vod={vod} />
              </li>
            ))}
          </Rail>
        )}
      </div>

      {officialSlot}

      {toFollow.length > 0 && (
        <div className="mt-4">
          <Rail id="h-follow" title="Channels to follow">
            {toFollow.map((c) => (
              <li key={c.id} className="w-[150px] shrink-0 md:w-[170px]">
                <div className="flex h-full flex-col items-center rounded-xl border border-white/10 p-4 text-center">
                  <a href={formatHash({ tab: 'channel', channelId: c.id })} className="flex flex-col items-center">
                    <ChannelAvatar channel={c} size="lg" ring />
                    <span className="mt-3 line-clamp-1 text-sm font-semibold text-white">{c.name}</span>
                    <span className="mt-0.5 text-xs text-text-secondary">
                      {categoryOf(c.sport).label} • {formatCount(c.followers)}
                    </span>
                  </a>
                  <div className="mt-3">
                    <FollowButton compact following={false} onToggle={() => onToggleFollow(c.id)} name={c.name} />
                  </div>
                </div>
              </li>
            ))}
          </Rail>
        </div>
      )}
    </>
  );
}
