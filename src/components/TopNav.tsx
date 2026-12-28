import { useEffect, useRef, useState } from 'react';
import { Compass, Heart, Home, Radio, Search, Trophy } from 'lucide-react';
import { ProfileMenu } from './ProfileMenu';
import { AppNotification, NotificationsMenu } from './NotificationsMenu';
import { Account } from './AccountSheet';
import { NavTab } from '../types/sports';
import { formatHash } from '../hooks/useHashRoute';

interface TopNavProps {
  activeTab: NavTab;
  watchlistCount: number;
  followingLiveCount: number;
  isLive: boolean;
  onOpenSearch: () => void;
  onOpenSubscribe: () => void;
  isSubscribed: boolean;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onOpenMatch: (matchId: string) => void;
  account: Account | null;
  planName: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'browse', label: 'Browse', icon: Compass },
  { id: 'following', label: 'Following', icon: Heart },
  { id: 'live', label: 'Pro', icon: Trophy },
];

/** Pro match pages share one nav item. */
const PRO_TABS: NavTab[] = ['live', 'scores', 'tournaments', 'watchlist'];
const isActiveItem = (item: NavTab, tab: NavTab) => (item === 'live' ? PRO_TABS.includes(tab) : item === tab);

/** Phones: five tabs with Go live in the middle. */
const MOBILE_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'browse', label: 'Browse', icon: Compass },
  { id: 'studio', label: 'Go live', icon: Radio },
  { id: 'following', label: 'Following', icon: Heart },
  { id: 'live', label: 'Pro', icon: Trophy },
];


export function TopNav({
  activeTab,
  followingLiveCount,
  isLive,
  onOpenSearch,
  onOpenSubscribe,
  isSubscribed,
  notifications,
  onMarkAllRead,
  onOpenMatch,
  account,
  planName,
  onSignIn,
  onSignOut,
}: TopNavProps) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [shortcutLabel, setShortcutLabel] = useState('Ctrl K');
  const keepHeaderRef = useRef(false);
  keepHeaderRef.current = activeTab === 'channel' || activeTab === 'studio';
  useEffect(() => {
    if (keepHeaderRef.current) setHidden(false);
  }, [activeTab]);

  useEffect(() => {
    // Slide the header away while scrolling down and bring it back on any
    // scroll up. Small jitters (under 8px) are ignored so it doesn't flicker.
    let lastY = window.scrollY;
    const onScroll = () => {
      // Pages with a pinned player or chat keep the header in place.
      if (keepHeaderRef.current) {
        setScrolled(window.scrollY > 28);
        setHidden(false);
        return;
      }
      const y = window.scrollY;
      setScrolled(y > 28);
      const delta = y - lastY;
      if (y < 120) setHidden(false);
      else if (delta > 8) setHidden(true);
      else if (delta < -8) setHidden(false);
      if (Math.abs(delta) > 8 || y < 120) lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    if (typeof navigator !== 'undefined' && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)) {
      setShortcutLabel('⌘K');
    }
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isOverlayHero = activeTab === 'home' && !scrolled;

  return (
    <>
      {/* 3-zone header: transparent over the hero, solid once scrolled */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 h-14 md:h-[68px] transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:translate-y-0 motion-reduce:transition-none ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          isOverlayHero
            ? 'bg-gradient-to-b from-black/80 via-black/40 to-transparent border-b border-transparent'
            : 'bg-canvas/92 backdrop-blur-md border-b border-white/[0.08]'
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1480px] items-center justify-between gap-6 px-4 md:px-10">
          <a
            href="#/"
            aria-label="Ciel Stream home"
            className="group inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
          >
            {/* Horizon mark: the sun at the sky line, in Ciel blue to dusk */}
            <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden="true">
              <defs>
                <linearGradient id="ciel-horizon" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#7DD3FC" />
                  <stop offset="1" stopColor="#A78BFA" />
                </linearGradient>
              </defs>
              <path d="M6 21a10 10 0 0 1 20 0" fill="none" stroke="url(#ciel-horizon)" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M3 25.5h26" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <span className="font-display text-lg font-extrabold tracking-tight text-white md:text-xl">
              Ciel<span className="font-semibold text-white/60"> Stream</span>
            </span>
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-5 lg:gap-8">
            {NAV_ITEMS.map((item) => {
              const isActive = isActiveItem(item.id, activeTab);
              return (
                <a
                  key={item.id}
                  href={formatHash({ tab: item.id })}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative inline-flex items-center gap-1.5 py-2 text-sm font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors ${
                    isActive ? 'text-white' : 'text-white/65 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'following' && followingLiveCount > 0 && (
                    <span className="font-score flex h-5 min-w-5 items-center justify-center rounded-full bg-live px-1 text-xs font-bold text-white">
                      {followingLiveCount}
                      <span className="sr-only"> live</span>
                    </span>
                  )}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-accent to-dusk"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={`Search channels, matches and highlights (${shortcutLabel})`}
              title={`Search (${shortcutLabel})`}
              className="group flex h-11 min-w-10 items-center justify-center gap-2 rounded-md border border-white/15 bg-white/[0.06] px-2.5 text-white transition-colors hover:bg-white hover:text-canvas lg:px-3"
            >
              <Search className="h-4 w-4 shrink-0" />
              <kbd className="hidden rounded border border-white/20 bg-white/[0.08] px-1.5 py-0.5 font-score text-xs font-medium leading-none text-white/80 transition-colors group-hover:border-black/20 group-hover:bg-black/10 group-hover:text-canvas lg:inline-flex">
                {shortcutLabel}
              </kbd>
            </button>
            <a
              href={formatHash({ tab: 'studio' })}
              aria-current={activeTab === 'studio' ? 'page' : undefined}
              className={`hidden h-11 items-center gap-2 rounded-md px-4 text-sm font-bold whitespace-nowrap shrink-0 transition-colors md:inline-flex ${
                isLive ? 'animate-live-pulse bg-live text-white hover:bg-red-500' : 'bg-accent text-canvas hover:bg-accent-hover'
              }`}
            >
              <Radio className="h-4 w-4" aria-hidden="true" />
              {isLive ? 'Live now' : 'Go live'}
            </a>
            <NotificationsMenu items={notifications} onMarkAllRead={onMarkAllRead} onOpenMatch={onOpenMatch} />
            <ProfileMenu
              account={account}
              planName={planName}
              onSignIn={onSignIn}
              onSignOut={onSignOut}
              onOpenPlans={onOpenSubscribe}
              isSubscribed={isSubscribed}
            />
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Primary (mobile)"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-[calc(3.5rem+env(safe-area-inset-bottom))] grid-cols-5 items-center pb-[env(safe-area-inset-bottom)] border-t border-white/[0.08] bg-canvas/95 backdrop-blur-md md:hidden"
      >
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = isActiveItem(item.id, activeTab);
          return (
            <a
              key={item.id}
              href={formatHash({ tab: item.id })}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex h-full flex-col items-center justify-center gap-0.5 text-xs font-medium whitespace-nowrap transition-colors ${
                isActive ? 'text-accent' : 'text-text-muted'
              }`}
            >
              {item.id === 'studio' ? (
                <span
                  className={`flex h-8 w-11 items-center justify-center rounded-lg ${isLive ? 'animate-live-pulse bg-live text-white' : 'bg-accent text-canvas'}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
                </span>
              ) : (
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
              )}
              <span>{item.id === 'studio' && isLive ? 'Live' : item.label}</span>
              {item.id === 'following' && followingLiveCount > 0 && (
                <span className="font-score absolute right-3 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-live px-1 text-xs font-bold text-white">
                  {followingLiveCount}
                  <span className="sr-only"> live</span>
                </span>
              )}
            </a>
          );
        })}
      </nav>
    </>
  );
}
