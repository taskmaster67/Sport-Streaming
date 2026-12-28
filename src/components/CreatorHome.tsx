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
          <div className="flex flex-wrap items-center gap-2.5 text-sm text-white/85">
            <LiveBadge />
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {formatCount(live.viewers)} watching
            </span>
          </div>
          <h1
            className="mt-4 font-display text-[2rem] font-extrabold leading-[1.02] tracking-[-0.02em] text-white sm:text-5xl lg:text-[3.5rem]"
            style={{ textWrap: 'balance' }}
          >
            {live.title}
          </h1>
          <a href={href} className="group/ch mt-5 flex w-fit items-center gap-3 text-white">
            <ChannelAvatar channel={active} size="md" />
            <span>
              <span className="flex items-center gap-1.5 text-base font-semibold group-hover/ch:underline group-hover/ch:underline-offset-4">
                {active.name}
                {active.verified && <BadgeCheck className="h-4 w-4 text-accent" aria-label="Verified" />}
              </span>
              <span className="block text-sm text-white/70">
                {categoryOf(active.sport).label} in {active.language}
              </span>
            </span>
          </a>
          {live.scoreboard && <ScoreBug sb={live.scoreboard} className="mt-5 w-fit" />}
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={href}
              className="inline-flex h-12 min-w-[168px] items-center justify-center gap-2 rounded-lg bg-white px-7 text-sm font-semibold text-black transition-colors hover:bg-white/85"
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

      <div className="space-y-14 pt-6 md:space-y-20">
        {followedLive.length > 0 && (
          <section aria-labelledby="h-followed">
            <h2 id="h-followed" className="rail-pad text-lg font-semibold tracking-tight text-white md:text-2xl">
              Live from channels you follow
            </h2>
            <ul className="rail-pad no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
              {followedLive.map((c) => (
                <li key={c.id} className="shrink-0">
                  <a
                    href={formatHash({ tab: 'channel', channelId: c.id })}
                    className="flex h-14 items-center gap-2.5 rounded-full bg-white/[0.06] pl-1.5 pr-4 hover:bg-white/[0.11]"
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
        <section aria-labelledby="h-create" className="relative overflow-hidden border-y border-white/[0.08] bg-surface-sunken">
          <div className="rail-pad relative py-16 md:py-24">
            <h2 id="h-create" className="max-w-xl font-display text-3xl font-extrabold leading-[1.04] tracking-[-0.02em] text-white md:text-5xl">
              Your game deserves an audience
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/80">
              Stream a gully final, a club meet or a coaching session from your phone. Anyone can start a channel, and it’s free.
            </p>
            <a
              href={formatHash({ tab: 'studio' })}
              className="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-black hover:bg-white/85"
            >
              <Radio className="h-4 w-4" aria-hidden="true" />
              Start streaming
            </a>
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
                <div className="flex h-full flex-col items-center p-2 text-center">
                  <a href={formatHash({ tab: 'channel', channelId: c.id })} className="flex flex-col items-center">
                    <ChannelAvatar channel={c} size="lg" ring />
                    <span className="mt-3 line-clamp-1 text-sm font-semibold text-white">{c.name}</span>
                    <span className="mt-0.5 text-xs text-text-secondary">
                      {formatCount(c.followers)} followers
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
