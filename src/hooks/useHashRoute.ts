import { useCallback, useEffect, useState } from 'react';
import { NavTab } from '../types/sports';

/**
 * Minimal hash router. Hash URLs work on any static host without server rewrites.
 *
 *   #/                         home
 *   #/live  #/scores  #/watchlist
 *   #/tournaments/ipl          a tournament's standings
 *   #/browse  #/browse/Cricket sports categories and their channels
 *   #/channel/raidroom         a creator's channel (live player + chat)
 *   #/following  #/studio      followed channels, creator studio (go live)
 *   #/s/<code>                 someone's stream, from a link they shared
 *   ...?watch=<matchId>        full-screen player open on top of the current page
 */

export interface Route {
  tab: NavTab;
  tournamentId?: string;
  sport?: string;
  channelId?: string;
  /** Share-link code for #/s/<code>. */
  streamCode?: string;
  watch?: string;
}

const TABS: NavTab[] = ['home', 'browse', 'following', 'channel', 'studio', 'live', 'scores', 'tournaments', 'watchlist'];

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, '');
  const [pathPart, queryPart = ''] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const tab: NavTab =
    segments[0] === 's' ? 'shared' : (TABS as string[]).includes(segments[0] ?? '') ? (segments[0] as NavTab) : 'home';
  const params = new URLSearchParams(queryPart);
  return {
    tab,
    tournamentId: tab === 'tournaments' && segments[1] ? decodeURIComponent(segments[1]) : undefined,
    sport: tab === 'browse' && segments[1] ? decodeURIComponent(segments[1]) : undefined,
    channelId: tab === 'channel' && segments[1] ? decodeURIComponent(segments[1]) : undefined,
    streamCode: tab === 'shared' && segments[1] ? decodeURIComponent(segments[1]) : undefined,
    watch: params.get('watch') ?? undefined,
  };
}

export function formatHash(route: Route): string {
  let path = route.tab === 'home' ? '#/' : route.tab === 'shared' ? '#/s' : `#/${route.tab}`;
  if (route.tab === 'tournaments' && route.tournamentId) {
    path += `/${encodeURIComponent(route.tournamentId)}`;
  }
  if (route.tab === 'browse' && route.sport) path += `/${encodeURIComponent(route.sport)}`;
  if (route.tab === 'channel' && route.channelId) path += `/${encodeURIComponent(route.channelId)}`;
  if (route.tab === 'shared' && route.streamCode) path += `/${encodeURIComponent(route.streamCode)}`;
  if (route.watch) path += `?watch=${encodeURIComponent(route.watch)}`;
  return path;
}

export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const sync = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  /** Push (default) or replace a history entry and update state. */
  const navigate = useCallback((next: Route, opts: { replace?: boolean } = {}) => {
    const hash = formatHash(next);
    if (hash === (window.location.hash || '#/')) {
      setRoute(next);
      return;
    }
    if (opts.replace) {
      window.history.replaceState(window.history.state, '', hash);
    } else {
      window.history.pushState({ cielPushed: true }, '', hash);
    }
    setRoute(next);
  }, []);

  return { route, navigate };
}

/** True when the current history entry was created by in-app navigation (safe to history.back()). */
export function currentEntryWasPushed(): boolean {
  return Boolean((window.history.state as { cielPushed?: boolean } | null)?.cielPushed);
}
