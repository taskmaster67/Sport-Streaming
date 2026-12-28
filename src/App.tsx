import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, ChevronRight, Search } from 'lucide-react';
import {
  HIGHLIGHTS,
  INITIAL_MATCHES,
  SPORTS_FILTER,
  SUBSCRIPTION_PLANS,
} from './data/sportsData';
import {
  AudioLanguage,
  HighlightItem,
  MatchItem,
  NavTab,
  SportType,
  SubscriptionPlan,
} from './types/sports';
import { advanceLiveMatch } from './utils/liveEngine';
import { currentEntryWasPushed, formatHash, useHashRoute } from './hooks/useHashRoute';
import { useBroadcast } from './hooks/useBroadcast';
import { TopNav } from './components/TopNav';
import { LiveScoreFlyover } from './components/LiveScoreFlyover';
import { MatchCard } from './components/MatchCard';
import { FilterChip } from './components/Rail';
import { MiniPlayer } from './components/MiniPlayer';
import { MatchBoard } from './components/MatchBoard';
import { Freshness } from './components/Freshness';
import { Account } from './components/AccountSheet';
import { Toast, ToastMessage } from './components/Toast';
import { CreatorHome } from './components/CreatorHome';
import {
  CHANNELS,
  Channel,
  DEFAULT_FOLLOWS,
  SCHEDULED_GO_LIVE,
  advanceScoreboard,
  driftViewers,
  formatUptime,
  handleFromName,
} from './data/channels';
import { ProTabs } from './components/ProTabs';
import { AppNotification } from './components/NotificationsMenu';
import { initials } from './components/StreamBits';
import type { MyStream, StreamSetup, StreamSummary } from './components/StudioView';

// Pages and overlays that are not on the home screen load on demand, so the
// first visit only downloads what the home page needs.
const loadPlayer = () => import('./components/StreamPlayerModal');
const loadSearch = () => import('./components/SearchModal');
const StreamPlayerModal = lazy(() => loadPlayer().then((m) => ({ default: m.StreamPlayerModal })));
const SearchModal = lazy(() => loadSearch().then((m) => ({ default: m.SearchModal })));
const AccountSheet = lazy(() => import('./components/AccountSheet').then((m) => ({ default: m.AccountSheet })));
const SubscribeModal = lazy(() => import('./components/SubscribeModal').then((m) => ({ default: m.SubscribeModal })));
const HighlightModal = lazy(() => import('./components/HighlightModal').then((m) => ({ default: m.HighlightModal })));
const ScoresCenterView = lazy(() => import('./components/ScoresCenterView').then((m) => ({ default: m.ScoresCenterView })));
const TournamentsView = lazy(() => import('./components/TournamentsView').then((m) => ({ default: m.TournamentsView })));
const BrowseView = lazy(() => import('./components/BrowseView').then((m) => ({ default: m.BrowseView })));
const FollowingView = lazy(() => import('./components/BrowseView').then((m) => ({ default: m.FollowingView })));
const ChannelView = lazy(() => import('./components/ChannelView').then((m) => ({ default: m.ChannelView })));
const StudioView = lazy(() => import('./components/StudioView').then((m) => ({ default: m.StudioView })));
const SharedStreamView = lazy(() => import('./components/SharedStreamView').then((m) => ({ default: m.SharedStreamView })));
const WatchlistView = lazy(() => import('./components/WatchlistView').then((m) => ({ default: m.WatchlistView })));

// Warm the most-used overlays once the browser is idle, so opening them later is instant.
function prefetchWhenIdle() {
  const run = () => {
    loadPlayer();
    loadSearch();
    import('./components/ChannelView');
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 4000 });
  else setTimeout(run, 2500);
}

// Placeholder layout while a page downloads: a title bar and a grid of card shapes.
const PageFallback = () => (
  <div className="mx-auto max-w-[1480px] px-4 py-8 md:px-10" aria-busy="true" aria-label="Loading">
    <div className="h-8 w-56 rounded-md bg-surface motion-safe:animate-pulse md:h-10" />
    <div className="mt-3 h-4 w-80 max-w-full rounded bg-surface motion-safe:animate-pulse" />
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i}>
          <div className="aspect-[16/10] rounded-2xl bg-surface motion-safe:animate-pulse" />
          <div className="mt-3 h-4 w-3/4 rounded bg-surface motion-safe:animate-pulse" />
          <div className="mt-2 h-3 w-1/2 rounded bg-surface motion-safe:animate-pulse" />
        </div>
      ))}
    </div>
  </div>
);

const STORAGE_KEYS = {
  watchlist: 'cielstream_watchlist',
  reminders: 'cielstream_reminders',
  language: 'cielstream_audio_lang',
  plan: 'cielstream_plan',
  account: 'cielstream_account',
  follows: 'cielstream_follows',
};

/** Keys used before the rename, read once so existing users keep their data. */
const LEGACY_KEYS: Record<keyof typeof STORAGE_KEYS, string> = {
  watchlist: 'khelstream_watchlist',
  reminders: 'khelstream_reminders',
  language: 'khelstream_audio_lang',
  plan: 'khelstream_plan',
  account: 'cielstream_account',
  follows: 'cielstream_follows',
};

function readJson<T>(name: keyof typeof STORAGE_KEYS, fallback: T): T {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEYS[name]) ??
      window.localStorage.getItem(LEGACY_KEYS[name]);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(name: keyof typeof STORAGE_KEYS, value: unknown) {
  try {
    window.localStorage.setItem(STORAGE_KEYS[name], JSON.stringify(value));
    window.localStorage.removeItem(LEGACY_KEYS[name]);
  } catch {
    // Ignore storage errors (private mode, quota)
  }
}

const DEFAULT_TOURNAMENT_ID = 'ipl';

export default function App() {
  const { route, navigate } = useHashRoute();
  const activeTab = route.tab;
  const selectedTournamentId = route.tournamentId ?? DEFAULT_TOURNAMENT_ID;

  const [matches, setMatches] = useState<MatchItem[]>(INITIAL_MATCHES);
  // Each page keeps its own sport filter so choosing one on Home doesn't silently filter Live.
  const [homeSport, setHomeSport] = useState<SportType>('All');
  const [liveSport, setLiveSport] = useState<SportType>('All');
  const [liveUpdatesEnabled, setLiveUpdatesEnabled] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(() => Date.now());
  const [account, setAccount] = useState<Account | null>(() => readJson<Account | null>('account', null));
  const [accountOpen, setAccountOpen] = useState(false);

  // Community channels: viewer counts drift, the viewer's own stream lives here too.
  const [channels, setChannels] = useState<Channel[]>(CHANNELS);
  const [followedIds, setFollowedIds] = useState<string[]>(() => readJson<string[]>('follows', DEFAULT_FOLLOWS));
  const [myStream, setMyStream] = useState<MyStream | null>(null);
  const [media, setMedia] = useState<MediaStream | null>(null);
  const [lastSummary, setLastSummary] = useState<StreamSummary | null>(null);
  const [myVods, setMyVods] = useState<Channel['vods']>([]);
  const anonFollowsRef = useRef(0);

  // Alerts: followed channels that are live when you arrive, then any that go live while you're here.
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const follows = readJson<string[]>('follows', DEFAULT_FOLLOWS);
    return CHANNELS.filter((c) => c.live && follows.includes(c.id))
      .sort((a, b) => b.live!.startedAt - a.live!.startedAt)
      .map((c) => ({
        id: `live-${c.id}-${c.live!.startedAt}`,
        channelId: c.id,
        title: `${c.name} is live`,
        body: c.live!.title,
        at: c.live!.startedAt,
        read: Date.now() - c.live!.startedAt > 30 * 60_000,
        color: c.color,
        initials: initials(c.name),
      }));
  });
  const followedRef = useRef<string[]>([]);

  const [watchlistIds, setWatchlistIds] = useState<string[]>(() =>
    readJson<string[]>('watchlist', ['ind-aus-t20-3'])
  );
  const [remindedIds, setRemindedIds] = useState<string[]>(() =>
    readJson<string[]>('reminders', ['ipl-mi-csk-upcoming'])
  );
  const [preferredLanguage, setPreferredLanguage] = useState<AudioLanguage>(() =>
    readJson<AudioLanguage>('language', 'Hindi')
  );
  const [activePlanId, setActivePlanId] = useState<SubscriptionPlan['id'] | null>(() =>
    readJson<SubscriptionPlan['id'] | null>('plan', null)
  );

  // The full player is driven by the URL (?watch=id); the mini player lives in memory.
  const [miniPlayerId, setMiniPlayerId] = useState<string | null>(null);
  const [activeHighlight, setActiveHighlight] = useState<HighlightItem | null>(null);
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [pastScoreStrip, setPastScoreStrip] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastIdRef = useRef(0);

  const showToast = useCallback((text: string, actionLabel?: string, onAction?: () => void) => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, text, actionLabel, onAction });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 520);
      // On home the Live Scores strip already shows every score, so the
      // floating pill waits until the strip has scrolled out of view.
      const strip = document.getElementById('live-now');
      setPastScoreStrip(!strip || strip.getBoundingClientRect().bottom < 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => writeJson('watchlist', watchlistIds), [watchlistIds]);
  useEffect(() => writeJson('reminders', remindedIds), [remindedIds]);
  useEffect(() => writeJson('language', preferredLanguage), [preferredLanguage]);
  useEffect(() => writeJson('plan', activePlanId), [activePlanId]);
  useEffect(() => writeJson('account', account), [account]);
  useEffect(() => writeJson('follows', followedIds), [followedIds]);
  followedRef.current = followedIds;

  // Demo: a couple of offline channels come online during the visit.
  useEffect(() => {
    const timers = SCHEDULED_GO_LIVE.map((g) =>
      window.setTimeout(() => {
        const ch = CHANNELS.find((c) => c.id === g.channelId);
        if (!ch) return;
        const startedAt = Date.now();
        const viewers = Math.round(ch.followers * 0.01);
        setChannels((prev) =>
          prev.map((c) => (c.id === g.channelId ? { ...c, live: { title: g.title, tags: g.tags, startedAt, viewers } } : c))
        );
        if (followedRef.current.includes(g.channelId)) {
          setNotifications((prev) => [
            { id: `live-${ch.id}-${startedAt}`, channelId: ch.id, title: `${ch.name} just went live`, body: g.title, at: startedAt, read: false, color: ch.color, initials: initials(ch.name) },
            ...prev,
          ]);
          showToast(`${ch.name} just went live`, 'Watch', () => navigate({ tab: 'channel', channelId: ch.id }));
        }
      }, g.afterSeconds * 1000)
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [showToast, navigate]);

  // Live channel numbers move every few seconds; your own audience builds up.
  useEffect(() => {
    const t = window.setInterval(() => {
      setChannels((prev) =>
        prev.map((c) =>
          c.live
            ? {
                ...c,
                live: {
                  ...c.live,
                  viewers: driftViewers(c.live.viewers),
                  scoreboard: c.live.scoreboard && advanceScoreboard(c.live.scoreboard, c.sport),
                },
              }
            : c
        )
      );
      setMyStream((s) => {
        if (!s) return s;
        // On a break some viewers drift away; they come back once you resume.
        const target = s.paused ? s.viewers * 0.9 : 40 + Math.min(260, (Date.now() - s.startedAt) / 1000);
        const viewers = Math.max(0, Math.round(s.viewers + (target - s.viewers) * 0.15 + (Math.random() * 6 - 2)));
        return {
          ...s,
          viewers,
          peak: Math.max(s.peak, viewers),
          newFollowers: s.newFollowers + (Math.random() < viewers / 600 ? 1 : 0),
        };
      });
    }, 3000);
    return () => window.clearInterval(t);
  }, []);

  // Warn before closing the tab mid-stream.
  useEffect(() => {
    if (!myStream) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [Boolean(myStream)]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-check scroll-dependent UI after the new page has rendered.
  useEffect(() => {
    const id = requestAnimationFrame(() => window.dispatchEvent(new Event('scroll')));
    return () => cancelAnimationFrame(id);
  }, [activeTab]);

  // Scroll to top whenever the page (not just the overlay) changes.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab, route.tournamentId, route.channelId, route.sport]);

  useEffect(() => {
    if (!liveUpdatesEnabled) return;
    const interval = window.setInterval(() => {
      setMatches((prev) =>
        prev.map((m) => (m.status === 'live' ? advanceLiveMatch(m) : m))
      );
      setLastUpdated(Date.now());
    }, 4500);
    return () => window.clearInterval(interval);
  }, [liveUpdatesEnabled]);

  const findMatches = (ids: string[]) =>
    ids
      .map((id) => matches.find((m) => m.id === id))
      .filter((m): m is MatchItem => Boolean(m));



  const fullPlayerMatch = useMemo(
    () => (route.watch ? matches.find((m) => m.id === route.watch) ?? null : null),
    [route.watch, matches]
  );
  const miniPlayerMatch = useMemo(
    () =>
      !fullPlayerMatch && miniPlayerId ? matches.find((m) => m.id === miniPlayerId) ?? null : null,
    [fullPlayerMatch, miniPlayerId, matches]
  );

  const liveMatches = useMemo(() => matches.filter((m) => m.status === 'live'), [matches]);
  const homeLive = useMemo(
    () => liveMatches.filter((m) => homeSport === 'All' || m.sport === homeSport),
    [liveMatches, homeSport]
  );
  const hasPlan = activePlanId !== null;
  const planName = SUBSCRIPTION_PLANS.find((p) => p.id === activePlanId)?.name ?? null;

  const handle = account ? account.handle ?? handleFromName(account.name) : '';
  const myChannel = useMemo<Channel>(
    () => ({
      id: handle || 'you',
      name: account?.name ?? 'You',
      sport: myStream?.sport ?? 'Cricket',
      color: '#7DD3FC',
      bio: 'New on Ciel Stream. Follow to know when I go live.',
      followers: myStream?.newFollowers ?? 0,
      language: 'English',
      location: 'India',
      isYou: true,
      youth: myStream?.youth,
      live: myStream
        ? {
            title: myStream.title,
            viewers: myStream.viewers,
            startedAt: myStream.startedAt,
            tags: myStream.tags,
            scoreboard: myStream.scoreboard,
            paused: myStream.paused,
          }
        : null,
      vods: myVods,
    }),
    [handle, account, myStream, myVods]
  );
  // While you're live, your stream gets a link others can open to watch it.
  const broadcast = useBroadcast(
    Boolean(myStream),
    media,
    myStream
      ? {
          name: myChannel.name,
          color: myChannel.color,
          sport: myStream.sport,
          language: myChannel.language,
          title: myStream.title,
          startedAt: myStream.startedAt,
          scoreboard: myStream.scoreboard,
          paused: myStream.paused,
        }
      : null
  );
  const allChannels = useMemo(() => (account ? [myChannel, ...channels] : channels), [account, myChannel, channels]);
  const followingLiveCount = channels.filter((c) => c.live && followedIds.includes(c.id)).length;
  const channelById = (id: string) => allChannels.find((c) => c.id === id) ?? null;

  const toggleFollow = (id: string) => {
    const wasFollowing = followedIds.includes(id);
    const name = channelById(id)?.name ?? 'channel';
    const apply = (follow: boolean) =>
      setFollowedIds((prev) => (follow ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((x) => x !== id)));
    apply(!wasFollowing);
    if (!wasFollowing && !account) {
      anonFollowsRef.current += 1;
      // After a second follow, suggest an account so follows aren't stuck on this device.
      if (anonFollowsRef.current === 2) {
        showToast(`Following ${name}. Sign up to keep your follows on every device.`, 'Sign up', () => setAccountOpen(true));
        return;
      }
    }
    showToast(wasFollowing ? `Unfollowed ${name}` : `Following ${name}. You’ll get an alert when they go live.`, 'Undo', () => apply(wasFollowing));
  };

  const releaseMedia = useCallback((next: MediaStream | null) => {
    setMedia((prev) => {
      if (prev && prev !== next) prev.getTracks().forEach((t) => t.stop());
      return next;
    });
  }, []);

  const goLive = (setup: StreamSetup) => {
    setLastSummary(null);
    setMyStream({ ...setup, startedAt: Date.now(), viewers: 0, peak: 0, newFollowers: 0 });
    showToast('You’re live! Share your channel link to bring viewers in.', 'View channel', () =>
      navigate({ tab: 'channel', channelId: handle })
    );
  };

  const endStream = () => {
    if (!myStream) return;
    const duration = formatUptime(myStream.startedAt);
    setLastSummary({ title: myStream.title, duration, peak: myStream.peak, newFollowers: myStream.newFollowers });
    setMyVods((prev) => [
      { id: `me-${myStream.startedAt}`, title: myStream.title, duration, views: myStream.peak, ago: 'Just now' },
      ...prev,
    ]);
    setMyStream(null);
    releaseMedia(null);
    if (activeTab !== 'studio') navigate({ tab: 'studio' });
  };

  // Page titles for history and tabs.
  useEffect(() => {
    const ch = activeTab === 'channel' && route.channelId ? channelById(route.channelId) : null;
    const titles: Partial<Record<NavTab, string>> = {
      browse: route.sport ? `${route.sport} streams` : 'Browse',
      following: 'Following',
      studio: 'Creator studio',
      shared: 'Live stream',
      live: 'Pro sports',
      scores: 'Scores',
      tournaments: 'Tournaments',
      watchlist: 'Watchlist',
    };
    const page = ch ? (ch.live ? `${ch.name} · ${ch.live.title}` : ch.name) : titles[activeTab];
    document.title = page ? `${page} · Ciel Stream` : 'Ciel Stream · Live sports, streamed by everyone';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, route.channelId, route.sport, Boolean(channelById(route.channelId ?? '')?.live)]);

  const matchTitle = (matchId: string) =>
    matches.find((m) => m.id === matchId)?.title ?? 'Match';

  const toggleWatchlist = (matchId: string) => {
    const wasSaved = watchlistIds.includes(matchId);
    const apply = (save: boolean) =>
      setWatchlistIds((prev) =>
        save ? (prev.includes(matchId) ? prev : [...prev, matchId]) : prev.filter((id) => id !== matchId)
      );
    apply(!wasSaved);
    showToast(
      wasSaved ? `Removed “${matchTitle(matchId)}” from Watchlist` : `Added “${matchTitle(matchId)}” to Watchlist`,
      'Undo',
      () => apply(wasSaved)
    );
  };

  const toggleReminder = (matchId: string) => {
    const wasSet = remindedIds.includes(matchId);
    const apply = (set: boolean) =>
      setRemindedIds((prev) =>
        set ? (prev.includes(matchId) ? prev : [...prev, matchId]) : prev.filter((id) => id !== matchId)
      );
    apply(!wasSet);
    showToast(
      wasSet ? `Reminder removed for “${matchTitle(matchId)}”` : `We’ll remind you before “${matchTitle(matchId)}”`,
      'Undo',
      () => apply(wasSet)
    );
  };

  const clearWatchlist = () => {
    const previous = watchlistIds;
    setWatchlistIds([]);
    showToast('Watchlist cleared', 'Undo', () => setWatchlistIds(previous));
  };

  const goTo = useCallback(
    (tab: NavTab, tournamentId?: string) => navigate({ tab, tournamentId }),
    [navigate]
  );

  useEffect(prefetchWhenIdle, []);


  const openStream = (match: MatchItem) => {
    setMiniPlayerId(null);
    navigate({ ...route, watch: match.id });
  };

  const closeStream = () => {
    setMiniPlayerId(null);
    if (currentEntryWasPushed()) {
      window.history.back();
    } else {
      navigate({ ...route, watch: undefined }, { replace: true });
    }
  };

  const minimizeStream = () => {
    if (!route.watch) return;
    setMiniPlayerId(route.watch);
    navigate({ ...route, watch: undefined }, { replace: true });
  };

  const expandMiniPlayer = () => {
    if (!miniPlayerId) return;
    navigate({ ...route, watch: miniPlayerId });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !e.repeat) {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const playerOpen = Boolean(fullPlayerMatch);

  return (
    <div className="min-h-screen bg-canvas pb-[calc(4rem+env(safe-area-inset-bottom))] text-white md:pb-0">
      {/* A button rather than #anchor, because the hash is used for routing */}
      <button
        type="button"
        onClick={() => document.getElementById('main-content')?.focus()}
        className="min-h-11 sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-canvas"
      >
        Skip to content
      </button>

      <TopNav
        activeTab={activeTab}
        watchlistCount={watchlistIds.length}
        followingLiveCount={followingLiveCount}
        isLive={Boolean(myStream)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSubscribe={() => setSubscribeOpen(true)}
        isSubscribed={hasPlan}
        account={account}
        planName={planName}
        onSignIn={() => setAccountOpen(true)}
        onSignOut={() => {
          if (myStream) endStream();
          setAccount(null);
          showToast('Signed out');
        }}
        notifications={notifications}
        onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
        onOpenMatch={(id) => navigate({ ...route, watch: id })}
      />

      <main id="main-content" tabIndex={-1} className={activeTab === 'home' ? '' : 'pt-14 md:pt-[68px]'}>
        {['live', 'scores', 'tournaments', 'watchlist'].includes(activeTab) && (
          <ProTabs activeTab={activeTab} savedCount={watchlistIds.length} language={preferredLanguage} onChangeLanguage={setPreferredLanguage} />
        )}
        {activeTab === 'home' && (
          <>
            <CreatorHome
              channels={allChannels}
              followedIds={followedIds}
              onToggleFollow={toggleFollow}
              officialSlot={
                <MatchBoard
                  id="live-now"
                  title="Pro sports, live"
                  subtitle="League and international matches, produced by Ciel."
                  matches={homeLive}
                  watchlistIds={watchlistIds}
                  remindedIds={remindedIds}
                  sports={SPORTS_FILTER}
                  selectedSport={homeSport}
                  onSelectSport={setHomeSport}
                  meta={<Freshness lastUpdated={lastUpdated} paused={!liveUpdatesEnabled} />}
                  seeAllHref={formatHash({ tab: 'live' })}
                  seeAllLabel="All pro sports"
                  limit={4}
                  emptyText={`No ${homeSport} matches are live right now.`}
                  onWatch={openStream}
                  onToggleWatchlist={toggleWatchlist}
                  onToggleReminder={toggleReminder}
                />
              }
            />
          </>
        )}

        {activeTab === 'live' && (
          <div className="mx-auto max-w-[1480px] px-4 py-8 md:px-10">
            <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-end md:justify-between">
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-white md:text-4xl">
                  Live pro matches
                </h1>
                <p className="mt-2 text-sm md:text-base text-text-secondary">
                  League and international matches produced by Ciel, in up to 4K with regional commentary.
                </p>
              </div>
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by sport">
                {SPORTS_FILTER.map((sport) => (
                  <FilterChip key={sport} active={liveSport === sport} onClick={() => setLiveSport(sport)}>
                    {sport}
                  </FilterChip>
                ))}
              </div>
            </div>

            {(() => {
              const filteredLive = liveMatches.filter(
                (m) => liveSport === 'All' || m.sport === liveSport
              );
              return filteredLive.length > 0 ? (
                <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredLive.map((match) => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      isSaved={watchlistIds.includes(match.id)}
                      isReminded={remindedIds.includes(match.id)}
                      onWatch={openStream}
                      onToggleWatchlist={toggleWatchlist}
                      onToggleReminder={toggleReminder}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-7 rounded-2xl border border-white/[0.08] bg-surface px-6 py-14 text-center">
                  <p className="text-base font-semibold text-white">
                    No live streams for {liveSport} right now.
                  </p>
                  <p className="mt-1.5 text-sm md:text-base text-text-secondary">
                    Switch back to All to catch live cricket, football, kabaddi, hockey, and badminton.
                  </p>
                  <button
                    type="button"
                    onClick={() => setLiveSport('All')}
                    className="mt-5 inline-flex h-11 items-center rounded-lg bg-accent px-5 text-sm font-bold text-canvas hover:bg-accent-hover"
                  >
                    Show all live sports
                  </button>
                </div>
              );
            })()}
          </div>
        )}

        <Suspense fallback={<PageFallback />}>
        {activeTab === 'browse' && (
          <BrowseView channels={allChannels} sport={route.sport} followedIds={followedIds} onToggleFollow={toggleFollow} />
        )}

        {activeTab === 'following' && (
          <FollowingView channels={allChannels} followedIds={followedIds} onToggleFollow={toggleFollow} />
        )}

        {activeTab === 'channel' && (
          <ChannelView
            key={route.channelId}
            channel={channelById(route.channelId ?? '')}
            following={followedIds.includes(route.channelId ?? '')}
            onToggleFollow={toggleFollow}
            me={account ? handle : null}
            media={media}
            onSignIn={() => setAccountOpen(true)}
            onNotice={(t) => showToast(t)}
          />
        )}

        {activeTab === 'studio' && (
          <StudioView
            account={account}
            handle={handle}
            myChannel={myChannel}
            myStream={myStream}
            lastSummary={lastSummary}
            media={media}
            onMediaChange={releaseMedia}
            onGoLive={goLive}
            onEndStream={endStream}
            onUpdateScore={(scoreboard) => setMyStream((s) => (s ? { ...s, scoreboard } : s))}
            onUpdateStream={(patch) => setMyStream((s) => (s ? { ...s, ...patch } : s))}
            broadcast={broadcast}
            onUpdateTitle={(title) => {
              setMyStream((s) => (s ? { ...s, title } : s));
              showToast('Stream title updated');
            }}
            onSignIn={() => setAccountOpen(true)}
            onNotice={(t) => showToast(t)}
          />
        )}

        {activeTab === 'shared' && route.streamCode && <SharedStreamView key={route.streamCode} code={route.streamCode} />}

        {activeTab === 'scores' && (
          <ScoresCenterView
            matches={matches}
            liveUpdatesEnabled={liveUpdatesEnabled}
            onToggleLiveUpdates={() => setLiveUpdatesEnabled((v) => !v)}
            onWatchMatch={openStream}
          />
        )}

        {activeTab === 'tournaments' && (
          <TournamentsView
            matches={matches}
            watchlistIds={watchlistIds}
            remindedIds={remindedIds}
            initialTournamentId={selectedTournamentId}
            onWatchMatch={openStream}
            onToggleWatchlist={toggleWatchlist}
            onToggleReminder={toggleReminder}
            onSelectTournament={(id) => navigate({ tab: 'tournaments', tournamentId: id }, { replace: true })}
          />
        )}

        {activeTab === 'watchlist' && (
          <WatchlistView
            matches={matches}
            watchlistIds={watchlistIds}
            remindedIds={remindedIds}
            preferredLanguage={preferredLanguage}
            onChangeLanguage={setPreferredLanguage}
            onWatchMatch={openStream}
            onToggleWatchlist={toggleWatchlist}
            onToggleReminder={toggleReminder}
            onClearWatchlist={clearWatchlist}
            onBrowseHome={() => goTo('home')}
          />
        )}
        </Suspense>
      </main>

      <footer className="mt-16 border-t border-white/[0.08] bg-surface-sunken">
        <div className="mx-auto grid max-w-[1480px] gap-10 px-4 py-12 md:grid-cols-[2fr_1fr_1fr] md:px-10">
          <div>
            <a href="#/" className="font-display text-lg font-extrabold tracking-tight text-white">
              Ciel Stream
            </a>
            <p className="mt-2 max-w-sm text-sm md:text-base leading-relaxed text-text-secondary">
              The live-streaming home for sport. Watch community channels and pro matches, or go live with your own.
            </p>
          </div>

          <nav aria-label="Browse">
            <h2 className="text-base font-semibold text-white">Browse</h2>
            <ul className="mt-2 text-sm text-text-secondary">
              <li><a href={formatHash({ tab: 'browse' })} className="inline-flex min-h-11 items-center hover:text-white">Browse channels</a></li>
              <li><a href={formatHash({ tab: 'live' })} className="inline-flex min-h-11 items-center hover:text-white">Pro sports</a></li>
              <li><a href={formatHash({ tab: 'scores' })} className="inline-flex min-h-11 items-center hover:text-white">Scores</a></li>
              <li><a href={formatHash({ tab: 'tournaments' })} className="inline-flex min-h-11 items-center hover:text-white">Tournaments</a></li>
            </ul>
          </nav>

          <nav aria-label="Account">
            <h2 className="text-base font-semibold text-white">Account</h2>
            <ul className="mt-2 text-sm text-text-secondary">
              <li><a href={formatHash({ tab: 'studio' })} className="inline-flex min-h-11 items-center hover:text-white">Creator studio</a></li>
              <li><a href={formatHash({ tab: 'following' })} className="inline-flex min-h-11 items-center hover:text-white">Following</a></li>
              <li><a href={formatHash({ tab: 'watchlist' })} className="inline-flex min-h-11 items-center hover:text-white">Saved</a></li>
              <li>
                <button type="button" onClick={() => setSubscribeOpen(true)} className="inline-flex min-h-11 items-center hover:text-white">
                  Plans and pricing
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setSearchOpen(true)} className="inline-flex min-h-11 items-center hover:text-white">
                  Search
                </button>
              </li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-white/[0.06]">
          <p className="mx-auto max-w-[1480px] px-4 py-5 text-sm text-text-muted md:px-10">© 2026 Ciel Stream</p>
        </div>
      </footer>

      <Suspense fallback={null}>
      {fullPlayerMatch && (
        <StreamPlayerModal
          match={fullPlayerMatch}
          isSaved={watchlistIds.includes(fullPlayerMatch.id)}
          isReminded={remindedIds.includes(fullPlayerMatch.id)}
          preferredLanguage={preferredLanguage}
          onChangeLanguage={setPreferredLanguage}
          onToggleWatchlist={toggleWatchlist}
          onToggleReminder={toggleReminder}
          onMinimize={minimizeStream}
          onClose={closeStream}
        />
      )}

      {miniPlayerMatch && (
        <MiniPlayer
          match={miniPlayerMatch}
          onExpand={expandMiniPlayer}
          onClose={() => setMiniPlayerId(null)}
        />
      )}

      {activeHighlight && (
        <HighlightModal
          highlight={activeHighlight}
          onClose={() => setActiveHighlight(null)}
        />
      )}

      {accountOpen && (
        <AccountSheet
          isTaken={(h) => CHANNELS.some((c) => c.id === h)}
          onClose={() => setAccountOpen(false)}
          onSignIn={(acc) => {
            setAccount(acc);
            setAccountOpen(false);
            showToast(`Signed in as ${acc.name}`);
          }}
        />
      )}

      {subscribeOpen && (
        <SubscribeModal
          activePlanId={activePlanId}
          onConfirmPlan={(planId) => setActivePlanId(planId)}
          onClose={() => setSubscribeOpen(false)}
        />
      )}

      {searchOpen && (
        <SearchModal
          channels={allChannels}
          onSelectChannel={(id) => navigate({ tab: 'channel', channelId: id })}
          matches={matches}
          highlights={HIGHLIGHTS}
          onSelectMatch={openStream}
          onSelectHighlight={setActiveHighlight}
          onSelectTournament={(id) => goTo('tournaments', id)}
          onClose={() => setSearchOpen(false)}
        />
      )}

      </Suspense>

      {/* Floating live score pill: hidden while a player (full or mini) already shows
          the score, and on the Scores page, which lists every score itself. */}
      {!playerOpen && !miniPlayerMatch && !['scores', 'channel', 'studio', 'browse', 'following', 'shared'].includes(activeTab) && (activeTab !== 'home' || pastScoreStrip) && (
        <LiveScoreFlyover
          liveMatches={liveMatches}
          bottomRightReservePx={showScrollTop ? 70 : 16}
          onWatchMatch={openStream}
        />
      )}

      {showScrollTop && !miniPlayerMatch && !playerOpen && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-11 w-11 items-center justify-center rounded-md border border-white/15 bg-surface/90 text-white/85 shadow-xl backdrop-blur-md transition-[color,background-color,border-color,box-shadow,transform] hover:border-white/40 hover:bg-white hover:text-canvas md:bottom-5 md:right-5 animate-fade-in"
        >
          <ArrowUp className="h-4.5 w-4.5" />
        </button>
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
