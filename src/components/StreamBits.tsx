import { useState } from 'react';
import { BadgeCheck, Bell, BellRing, Heart, Play, ShieldCheck, Users } from 'lucide-react';
import { Channel, PastBroadcast, Scoreboard, SportCategory, categoryOf, formatCount, formatOvers, scoreLine } from '../data/channels';
import { formatHash } from '../hooks/useHashRoute';

/** Readable text colour (dark or white) for a background hex. */
export function readableOn(hex: string): string {
  const v = hex.replace('#', '');
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#0A0A0C' : '#FFFFFF';
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

const AVATAR_SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-xl',
  xl: 'h-24 w-24 text-3xl md:h-28 md:w-28',
};

export function ChannelAvatar({
  channel,
  size = 'md',
  ring = false,
}: {
  channel: Pick<Channel, 'name' | 'color'> & { live?: unknown };
  size?: keyof typeof AVATAR_SIZES;
  ring?: boolean;
}) {
  const live = ring && Boolean(channel.live);
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full font-display font-extrabold ${AVATAR_SIZES[size]} ${
        live ? 'ring-2 ring-live ring-offset-2 ring-offset-canvas' : ''
      }`}
      style={{ backgroundColor: channel.color, color: readableOn(channel.color) }}
      aria-hidden="true"
    >
      {initials(channel.name)}
    </span>
  );
}

/** Stream preview art: the photo when there is one, otherwise the sport's gradient. */
export function StreamThumb({
  image,
  sport,
  eager = false,
  className = '',
  sizes = '(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw',
  plain = false,
}: {
  image?: string;
  sport: Channel['sport'];
  eager?: boolean;
  className?: string;
  sizes?: string;
  /** Leave out the sport-name watermark, for cards that print their own text. */
  plain?: boolean;
}) {
  const cat = categoryOf(sport);
  const src = image ?? cat.image;
  if (src) {
    return (
      <img
        src={src}
        srcSet={`${src.replace(/\.webp$/, '-640.webp')} 640w, ${src} 1600w`}
        sizes={sizes}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  return (
    <div
      className={`flex h-full w-full items-end p-4 ${className}`}
      style={{ background: `radial-gradient(120% 90% at 20% 10%, ${cat.tint[0]}55, transparent 60%), linear-gradient(135deg, ${cat.tint[1]}, #0A0A0C)` }}
    >
      {!plain && <span className="font-display text-3xl font-extrabold uppercase tracking-tight text-white/15 md:text-4xl">{cat.label}</span>}
    </div>
  );
}

/**
 * A looping muted clip over the stream art. If the file is missing or the
 * browser blocks autoplay, the photo underneath stays visible.
 */
export function StreamVideo({ src, className = '' }: { src: string; className?: string }) {
  const [ready, setReady] = useState(false);
  return (
    <video
      src={src}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      onPlaying={() => setReady(true)}
      onError={() => setReady(false)}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );
}

export const videoSrc = (file?: string) => (file ? `/videos/${file}` : undefined);

/** Broadcast-style score overlay for the player. */
export function ScoreBug({ sb, className = '' }: { sb: Scoreboard; className?: string }) {
  if (sb.kind === 'cricket') {
    const need = sb.target !== undefined ? sb.target - sb.runs : null;
    const ballsLeft = sb.maxOvers * 6 - sb.balls;
    return (
      <div className={`overflow-hidden rounded-md bg-black/75 text-white shadow-lg backdrop-blur-sm ${className}`} aria-label={`Score: ${scoreLine(sb)}`}>
        <div className="flex items-center gap-3 px-3 py-1.5">
          <span className="font-display text-sm font-extrabold">{sb.batting}</span>
          <span className="font-score text-base font-bold tabular-nums">
            {sb.runs}/{sb.wickets}
          </span>
          <span className="font-score text-xs text-white/70">{formatOvers(sb.balls)} ov</span>
          <span className="text-xs text-white/50">v {sb.bowling}</span>
        </div>
        {need !== null && need > 0 && ballsLeft > 0 && sb.wickets < 10 && (
          <div className="bg-accent px-3 py-0.5 text-xs font-semibold text-canvas">
            Need {need} from {ballsLeft} {ballsLeft === 1 ? 'ball' : 'balls'}
          </div>
        )}
      </div>
    );
  }
  return (
    <div
      className={`flex items-center overflow-hidden rounded-md bg-black/75 text-white shadow-lg backdrop-blur-sm ${className}`}
      aria-label={`Score: ${scoreLine(sb)}, ${sb.period}`}
    >
      <span className="px-2.5 py-1.5 font-display text-sm font-extrabold">{sb.home}</span>
      <span className="bg-white px-2 py-1.5 font-score text-sm font-bold tabular-nums text-canvas">
        {sb.homeScore}–{sb.awayScore}
      </span>
      <span className="px-2.5 py-1.5 font-display text-sm font-extrabold">{sb.away}</span>
      {sb.period && <span className="border-l border-white/15 px-2.5 py-1.5 font-score text-xs text-white/75">{sb.period}</span>}
    </div>
  );
}

export function YouthBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-xs font-semibold text-emerald-300 ${className}`}
      title="Players under 18: followers-only chat, links off, location hidden"
    >
      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
      Youth sport
    </span>
  );
}

export function LiveBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded bg-live px-1.5 py-0.5 text-xs font-bold uppercase tracking-wide text-white ${className}`}>
      Live
    </span>
  );
}

/** Meta line in the "27m • English • Cricket" style. */
function Meta({ parts, className = '' }: { parts: (string | false | null | undefined)[]; className?: string }) {
  return <p className={`truncate text-sm text-text-secondary ${className}`}>{parts.filter(Boolean).join(' • ')}</p>;
}

export function StreamCard({ channel, eager }: { channel: Channel; eager?: boolean }) {
  const live = channel.live;
  const [hover, setHover] = useState(false);
  const clip = live ? videoSrc(channel.video) : undefined;
  const href = formatHash({ tab: 'channel', channelId: channel.id });
  return (
    <article className="group">
      <a
        href={href}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        className="block rounded-lg focus-visible:outline-offset-4"
        aria-label={`${channel.name}: ${live ? live.title : 'offline'}${live?.scoreboard ? `, ${scoreLine(live.scoreboard)}` : ''}`}
      >
        <div className="relative aspect-video overflow-hidden rounded-lg bg-surface ring-1 ring-white/10 transition-[transform,box-shadow] duration-300 group-hover:ring-white/30 motion-reduce:transition-none">
          <StreamThumb
            image={live?.image ?? channel.image}
            sport={channel.sport}
            eager={eager}
            className="transition-transform duration-500 group-hover:scale-[1.05] motion-reduce:transition-none"
          />
          {hover && clip && <StreamVideo src={clip} />}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />
          {live ? (
            <>
              <LiveBadge className="absolute left-2 top-2" />
              <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 font-score text-xs font-bold text-white">
                {live.scoreboard ? scoreLine(live.scoreboard) : (
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3" aria-hidden="true" />
                    {formatCount(live.viewers)}
                  </span>
                )}
              </span>
            </>
          ) : (
            <span className="absolute left-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-xs font-semibold text-white/80">Offline</span>
          )}
          {live?.paused && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm font-bold text-white">Be right back</span>
          )}
          {channel.isYou && <span className="absolute right-2 top-2 rounded-md bg-accent px-1.5 py-0.5 text-xs font-bold text-canvas">You</span>}
        </div>
      </a>
      <a href={href} tabIndex={-1} className="mt-2.5 line-clamp-2 text-[15px] font-bold leading-snug text-white hover:text-white/80 md:text-base">
        {live ? live.title : `${channel.name} is offline`}
      </a>
      <p className="mt-1 flex items-center gap-1 truncate text-sm font-medium text-text-subtle">
        {channel.name}
        {channel.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-accent" aria-label="Verified" />}
      </p>
      <Meta parts={[live && `${formatCount(live.viewers)} watching`, channel.language, categoryOf(channel.sport).label]} className="mt-0.5" />
      {channel.youth && <YouthBadge className="mt-1.5" />}
    </article>
  );
}

/** Tall sport poster, like a tournament tile. */
export function CategoryCard({
  category,
  viewers,
  liveCount,
}: {
  category: SportCategory;
  viewers: number;
  liveCount: number;
}) {
  const [a, b] = category.tint;
  return (
    <a href={formatHash({ tab: 'browse', sport: category.id })} className="group block rounded-lg focus-visible:outline-offset-4">
      <div style={{ containerType: 'inline-size' }} className="relative aspect-[2/3] overflow-hidden rounded-lg bg-surface ring-1 ring-white/10 transition-[box-shadow] duration-300 group-hover:ring-white/35">
        <StreamThumb
          plain
          image={category.image}
          sport={category.id}
          sizes="(min-width: 1024px) 14vw, (min-width: 640px) 25vw, 45vw"
          className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
        />
        <div className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(to top, ${b} 0%, ${b}cc 22%, transparent 62%)` }} />
        <span className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, ${a}, ${b})` }} aria-hidden="true" />
        {liveCount > 0 && (
          <span className="absolute left-2 top-3 inline-flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-xs font-bold text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
            {liveCount} live
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 p-3 text-center">
          <p className="font-display font-extrabold uppercase leading-[0.95] tracking-tight text-white" style={{ fontSize: 'clamp(0.95rem, 13cqw, 1.75rem)' }}>{category.label}</p>
          <p className="mt-1.5 text-xs font-medium text-white/80">{liveCount > 0 ? `${formatCount(viewers)} watching` : 'No one live'}</p>
        </div>
      </div>
    </a>
  );
}

/** A past broadcast: 16:9 with the running time in the corner. */
export function ReplayCard({ channel, vod }: { channel: Channel; vod: PastBroadcast }) {
  const href = formatHash({ tab: 'channel', channelId: channel.id });
  return (
    <article className="group">
      <a href={href} className="block rounded-lg focus-visible:outline-offset-4" aria-label={`Replay: ${vod.title}, ${channel.name}, ${vod.duration}`}>
        <div className="relative aspect-video overflow-hidden rounded-lg bg-surface ring-1 ring-white/10 transition-[box-shadow] duration-300 group-hover:ring-white/30">
          <StreamThumb
            image={vod.image ?? channel.image}
            sport={channel.sport}
            className="transition-transform duration-500 group-hover:scale-[1.05] motion-reduce:transition-none"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 font-score text-xs font-bold text-white">{vod.duration}</span>
          <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-black">
              <Play className="h-5 w-5 translate-x-0.5 fill-current" aria-hidden="true" />
            </span>
          </span>
        </div>
      </a>
      <a href={href} tabIndex={-1} className="mt-2.5 line-clamp-2 text-[15px] font-bold leading-snug text-white hover:text-white/80 md:text-base">
        {vod.title}
      </a>
      <Meta parts={[channel.name, `${formatCount(vod.views)} views`, vod.ago]} className="mt-1" />
    </article>
  );
}

/** A scheduled stream, tinted in the channel's colour with the time up top. */
export function UpcomingCard({
  channel,
  following,
  onToggleFollow,
}: {
  channel: Channel;
  following: boolean;
  onToggleFollow: () => void;
}) {
  const href = formatHash({ tab: 'channel', channelId: channel.id });
  return (
    <article className="group relative">
      <a href={href} className="block rounded-xl focus-visible:outline-offset-4" aria-label={`${channel.name}, next stream ${channel.nextStream}`}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl ring-1 ring-white/10 transition-[box-shadow] duration-300 group-hover:ring-white/30">
          <StreamThumb plain image={channel.image} sport={channel.sport} className="grayscale transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none" />
          <div className="absolute inset-0 mix-blend-multiply" style={{ backgroundColor: channel.color }} />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/90" />
          <div className="absolute inset-x-0 top-0 px-14 py-4 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/80">{channel.youth ? 'Youth sport' : channel.location}</p>
            <p className="mt-1 font-display text-lg font-extrabold uppercase leading-tight text-white md:text-xl">{channel.nextStream}</p>
          </div>
          <div className="absolute inset-x-0 bottom-0 p-4 text-center">
            <span className="mx-auto mb-2 block h-0.5 w-10 rounded-full" style={{ backgroundColor: channel.color }} aria-hidden="true" />
            <p className="font-display text-xl font-extrabold uppercase leading-[1.02] text-white md:text-2xl">{channel.name}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.25em] text-white/70">{categoryOf(channel.sport).label}</p>
          </div>
        </div>
      </a>
      <button
        type="button"
        onClick={onToggleFollow}
        aria-pressed={following}
        aria-label={following ? `Turn off alerts for ${channel.name}` : `Alert me when ${channel.name} goes live`}
        className={`absolute right-2.5 top-2.5 flex h-11 w-11 items-center justify-center rounded-full ring-1 transition-colors ${
          following ? 'bg-white text-black ring-white' : 'bg-black/55 text-white ring-white/25 hover:bg-black/80'
        }`}
      >
        {following ? <BellRing className="h-4.5 w-4.5" /> : <Bell className="h-4.5 w-4.5" />}
      </button>
    </article>
  );
}

export function FollowButton({
  following,
  onToggle,
  name,
  compact = false,
}: {
  following: boolean;
  onToggle: () => void;
  name: string;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={following}
      aria-label={following ? `Unfollow ${name}` : `Follow ${name}`}
      className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-bold transition-colors ${
        compact ? 'w-11' : 'px-4'
      } ${following ? 'bg-white/[0.08] text-white hover:bg-white/[0.14]' : 'bg-accent text-canvas hover:bg-accent-hover'}`}
    >
      <Heart className={`h-4 w-4 ${following ? 'fill-current text-live' : ''}`} aria-hidden="true" />
      {!compact && <span>{following ? 'Following' : 'Follow'}</span>}
    </button>
  );
}
