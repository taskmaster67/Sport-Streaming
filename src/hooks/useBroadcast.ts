import { useCallback, useEffect, useRef, useState } from 'react';
import type { DataConnection, MediaConnection, Peer as PeerType } from 'peerjs';
import type { ChannelSport, Scoreboard } from '../data/channels';

/**
 * Peer-to-peer sharing of your own stream. Video and sound go straight from
 * your browser to each viewer's (WebRTC). The free PeerJS service only helps
 * the two browsers find each other; it never carries the video.
 *
 * Messages on the data channel:
 *   broadcaster -> viewer  { type: 'meta', meta }   title, score, pause, viewer count
 *   broadcaster -> viewer  { type: 'end' }          the stream has ended
 * After a viewer connects, the broadcaster calls them with the media stream,
 * and calls again whenever the camera or screen changes.
 */

export interface BroadcastInfo {
  name: string;
  color: string;
  sport: ChannelSport;
  language: string;
  title: string;
  startedAt: number;
  scoreboard?: Scoreboard;
  paused?: boolean;
}

export interface SharedMeta extends BroadcastInfo {
  /** Real people watching through the link. */
  viewers: number;
  /** A front camera is shown mirrored, like on the broadcaster's own screen. */
  mirror: boolean;
  hasVideo: boolean;
}

export type BroadcastMessage = { type: 'meta'; meta: SharedMeta } | { type: 'end' };

export type BroadcastStatus = 'off' | 'starting' | 'ready' | 'error';

export interface BroadcastState {
  status: BroadcastStatus;
  link: string | null;
  watchers: number;
  error: string;
  retry: () => void;
}

/** Link codes start with this so they can't clash with other apps on the shared PeerJS service. */
export const PEER_PREFIX = 'cielstream-';

function randomCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => (b % 36).toString(36)).join('');
}

export function shareLinkFor(code: string) {
  return `${window.location.origin}${window.location.pathname}#/s/${code}`;
}

function isMirrored(media: MediaStream | null) {
  const settings = media?.getVideoTracks()[0]?.getSettings();
  if (!settings) return false;
  // Cameras have no displaySurface; the back camera isn't mirrored.
  return settings.displaySurface === undefined && settings.facingMode !== 'environment';
}

export function useBroadcast(active: boolean, media: MediaStream | null, info: BroadcastInfo | null): BroadcastState {
  const [status, setStatus] = useState<BroadcastStatus>('off');
  const [code, setCode] = useState<string | null>(null);
  const [watchers, setWatchers] = useState(0);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  const peerRef = useRef<PeerType | null>(null);
  const viewers = useRef(new Map<string, { conn: DataConnection; call?: MediaConnection }>());
  const mediaRef = useRef(media);
  mediaRef.current = media;
  const metaRef = useRef<SharedMeta | null>(null);

  const meta: SharedMeta | null = info
    ? { ...info, viewers: watchers, mirror: isMirrored(media), hasVideo: Boolean(media?.getVideoTracks().length) }
    : null;
  metaRef.current = meta;

  const callViewer = useCallback((id: string) => {
    const peer = peerRef.current;
    const v = viewers.current.get(id);
    if (!peer || !v) return;
    v.call?.close();
    v.call = undefined;
    const stream = mediaRef.current;
    if (stream) v.call = peer.call(id, stream);
  }, []);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const map = viewers.current;
    setStatus('starting');
    setError('');

    const drop = (id: string) => {
      map.get(id)?.call?.close();
      map.delete(id);
      setWatchers(map.size);
    };

    import('peerjs').then(({ Peer }) => {
      if (cancelled) return;
      const peer = new Peer(PEER_PREFIX + randomCode());
      peerRef.current = peer;

      peer.on('open', (id) => {
        setCode(id.slice(PEER_PREFIX.length));
        setStatus('ready');
      });

      peer.on('connection', (conn) => {
        conn.on('open', () => {
          map.set(conn.peer, { conn });
          setWatchers(map.size);
          if (metaRef.current) conn.send({ type: 'meta', meta: { ...metaRef.current, viewers: map.size } } satisfies BroadcastMessage);
          callViewer(conn.peer);
        });
        conn.on('close', () => drop(conn.peer));
        conn.on('error', () => drop(conn.peer));
      });

      // Lost touch with the matchmaking service: viewers already watching keep
      // their direct connection; reconnect so new viewers can join.
      peer.on('disconnected', () => {
        if (!peer.destroyed) peer.reconnect();
      });

      peer.on('error', (err) => {
        // A viewer who left mid-handshake: not a problem for the stream.
        if (err.type === 'peer-unavailable') return;
        if (err.type === 'unavailable-id') {
          // Code already taken (very unlikely): make a new one.
          setAttempt((a) => a + 1);
          return;
        }
        setError(
          err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error'
            ? 'Couldn’t reach the link service. Check your internet connection, then try again.'
            : err.type === 'browser-incompatible'
              ? 'This browser can’t share streams. Use a recent Chrome, Edge, Firefox or Safari.'
              : 'Your share link stopped working. Try again.'
        );
        setStatus('error');
      });
    });

    return () => {
      cancelled = true;
      map.forEach(({ conn }) => {
        if (conn.open) conn.send({ type: 'end' } satisfies BroadcastMessage);
      });
      const peer = peerRef.current;
      peerRef.current = null;
      // Let the "ended" message leave before closing the connections.
      window.setTimeout(() => peer?.destroy(), 300);
      map.clear();
      setCode(null);
      setWatchers(0);
      setStatus('off');
    };
  }, [active, attempt, callViewer]);

  // New camera or screen: call everyone again with it.
  useEffect(() => {
    viewers.current.forEach((_, id) => callViewer(id));
  }, [media, callViewer]);

  // Title, score, pause or audience changed: tell the viewers.
  const metaKey = meta ? JSON.stringify(meta) : '';
  useEffect(() => {
    if (!metaRef.current) return;
    const msg: BroadcastMessage = { type: 'meta', meta: metaRef.current };
    viewers.current.forEach(({ conn }) => {
      if (conn.open) conn.send(msg);
    });
  }, [metaKey]);

  return {
    status,
    link: code ? shareLinkFor(code) : null,
    watchers,
    error,
    retry: () => setAttempt((a) => a + 1),
  };
}
