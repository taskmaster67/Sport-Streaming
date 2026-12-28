import { FormEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, Ban, Clock, EyeOff, Flag, Heart, Link2Off, MessageSquare, Send, Settings2, ShieldCheck, Trash2 } from 'lucide-react';
import { CHAT_COLORS, CHAT_USERS, ChannelSport, chatLineFor } from '../data/channels';

interface ChatMessage {
  id: number;
  user: string;
  color: string;
  text: string;
  kind: 'chat' | 'system' | 'self';
  badge?: 'Streamer' | 'Mod';
  removed?: boolean;
}

interface LiveChatProps {
  sport: ChannelSport;
  /** Simulated audience is talking. */
  active: boolean;
  /** Roughly how many viewers, to set the pace of chat. */
  viewers: number;
  /** Signed-in viewer's handle, or null when signed out. */
  me: string | null;
  isStreamer?: boolean;
  /** Players under 18 are in the stream: followers-only and links off, locked. */
  youth?: boolean;
  following?: boolean;
  channelName?: string;
  onFollow?: () => void;
  onSignIn: () => void;
  onNotice?: (text: string) => void;
  className?: string;
}

const MAX_MESSAGES = 120;
const QUICK = ['🔥', '👏', 'GG', '😮'];
const LINK_RE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|in|net|org|io|gg|tv|ly)\b)/i;
const TIMEOUT_MS = 5 * 60_000;
let nextId = 1;

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]!;

function fakeMessage(sport: ChannelSport): ChatMessage {
  const user = pick(CHAT_USERS);
  if (Math.random() < 0.06) {
    return { id: nextId++, user, color: '', text: `${user} just followed`, kind: 'system' };
  }
  return {
    id: nextId++,
    user,
    color: CHAT_COLORS[user.length % CHAT_COLORS.length]!,
    text: chatLineFor(sport),
    kind: 'chat',
    badge: Math.random() < 0.05 ? 'Mod' : undefined,
  };
}

const system = (text: string): ChatMessage => ({ id: nextId++, user: 'Ciel', color: '', text, kind: 'system' });

/**
 * Live chat with moderation. The audience is simulated for the prototype;
 * messages you send, and moderation actions, stay on this device.
 */
export function LiveChat({
  sport,
  active,
  viewers,
  me,
  isStreamer = false,
  youth = false,
  following = false,
  channelName = 'this channel',
  onFollow,
  onSignIn,
  onNotice,
  className = '',
}: LiveChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    system('Welcome to the chat. Be kind, keep it about the sport, and no links.'),
    ...(active ? Array.from({ length: 8 }, () => fakeMessage(sport)) : []),
  ]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [pinned, setPinned] = useState(true);
  const [unseen, setUnseen] = useState(0);
  const [openId, setOpenId] = useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Chat modes. Youth streams lock followers-only and links-off on.
  const [slowMode, setSlowMode] = useState(isStreamer ? 0 : viewers > 3000 ? 5 : 0);
  const [followersOnlySetting, setFollowersOnly] = useState(false);
  const [linksOffSetting, setLinksOff] = useState(true);
  const followersOnly = youth || followersOnlySetting;
  const linksOff = youth || linksOffSetting;
  const [lastSent, setLastSent] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  const listRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(true);
  pinnedRef.current = pinned;
  // user -> muted until (epoch ms). Bans use Infinity. Viewers' "hide" uses the same list.
  const mutedRef = useRef(new Map<string, number>());

  const isMuted = (user: string) => (mutedRef.current.get(user) ?? 0) > Date.now();

  // Simulated audience: busier channels chat faster.
  useEffect(() => {
    if (!active) return;
    let timer: number;
    const base = viewers > 3000 ? 650 : viewers > 1000 ? 1100 : viewers > 100 ? 1800 : 3200;
    const tick = () => {
      const msg = fakeMessage(sport);
      if (!isMuted(msg.user)) {
        setMessages((prev) => [...prev, msg].slice(-MAX_MESSAGES));
        if (!pinnedRef.current) setUnseen((n) => n + 1);
      }
      timer = window.setTimeout(tick, base * (slowMode ? 1.8 : 1) * (0.4 + Math.random() * 1.2));
    };
    timer = window.setTimeout(tick, base);
    return () => window.clearTimeout(timer);
  }, [active, sport, slowMode, viewers > 3000, viewers > 1000, viewers > 100]); // eslint-disable-line react-hooks/exhaustive-deps

  // Count down slow mode for the send button.
  const cooldown = slowMode ? Math.max(0, Math.ceil((lastSent + slowMode * 1000 - now) / 1000)) : 0;
  useEffect(() => {
    if (!slowMode || !lastSent) return;
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [slowMode, lastSent]);

  useLayoutEffect(() => {
    if (pinned && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, pinned]);

  const onScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    setPinned(atBottom);
    if (atBottom) setUnseen(0);
  };

  const announce = (text: string) => setMessages((prev) => [...prev, system(text)].slice(-MAX_MESSAGES));

  const removeMessage = (id: number) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, removed: true } : m)));
    setOpenId(null);
  };

  const muteUser = (user: string, ms: number, label: string) => {
    mutedRef.current.set(user, Date.now() + ms);
    setMessages((prev) => prev.map((m) => (m.user === user && m.kind === 'chat' ? { ...m, removed: true } : m)));
    setOpenId(null);
    if (isStreamer) announce(`${user} ${label}`);
    else onNotice?.(`You won’t see messages from ${user}`);
  };

  const send = (text: string) => {
    const clean = text.trim().slice(0, 200);
    if (!clean || !me) return;
    if (cooldown > 0) return;
    if (linksOff && !isStreamer && LINK_RE.test(clean)) {
      setError('Links are turned off in this chat.');
      return;
    }
    setError('');
    setMessages((prev) =>
      [
        ...prev,
        { id: nextId++, user: me, color: '#7DD3FC', text: clean, kind: 'self' as const, badge: isStreamer ? ('Streamer' as const) : undefined },
      ].slice(-MAX_MESSAGES)
    );
    setDraft('');
    setPinned(true);
    if (!isStreamer && slowMode) {
      setLastSent(Date.now());
      setNow(Date.now());
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };

  const modes = [
    slowMode ? { icon: Clock, label: `Slow mode ${slowMode}s` } : null,
    followersOnly ? { icon: Heart, label: 'Followers-only' } : null,
    linksOff ? { icon: Link2Off, label: 'No links' } : null,
  ].filter(Boolean) as { icon: typeof Clock; label: string }[];

  const action =
    'inline-flex h-9 items-center gap-1.5 rounded-md bg-white/[0.08] px-2.5 text-xs font-semibold text-white hover:bg-white/[0.16]';

  const gated = !isStreamer && followersOnly && !following;

  return (
    <section aria-label="Live chat" className={`relative flex min-h-0 flex-col bg-surface-sunken ${className}`}>
      <header className="shrink-0 border-b border-white/[0.08] px-4 py-2.5">
        <div className="flex min-h-8 items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-text-subtle">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            Stream chat
          </h2>
          {isStreamer ? (
            <button
              type="button"
              onClick={() => setSettingsOpen((o) => !o)}
              aria-expanded={settingsOpen}
              aria-controls="chat-settings"
              className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold text-text-subtle hover:bg-white/[0.08] hover:text-white"
            >
              <Settings2 className="h-4 w-4" aria-hidden="true" />
              Chat settings
            </button>
          ) : (
            !active && <span className="text-xs text-text-muted">Chat is quiet while offline</span>
          )}
        </div>
        {modes.length > 0 && (
          <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label="Chat modes">
            {modes.map((m) => (
              <li key={m.label} className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] font-semibold text-text-subtle">
                <m.icon className="h-3 w-3" aria-hidden="true" />
                {m.label}
              </li>
            ))}
            {youth && (
              <li className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Youth protections
              </li>
            )}
          </ul>
        )}
      </header>

      {isStreamer && settingsOpen && (
        <div id="chat-settings" className="shrink-0 space-y-3 border-b border-white/[0.08] bg-surface px-4 py-3">
          <div>
            <p className="text-xs font-semibold text-text-subtle">Slow mode</p>
            <div className="mt-1.5 flex gap-1.5" role="group" aria-label="Slow mode">
              {[0, 5, 30].map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={slowMode === s}
                  onClick={() => {
                    setSlowMode(s);
                    announce(s ? `Slow mode is on: one message every ${s} seconds` : 'Slow mode is off');
                  }}
                  className={`h-9 rounded-md px-3 text-xs font-semibold ${slowMode === s ? 'bg-white text-canvas' : 'bg-white/[0.06] text-white hover:bg-white/[0.12]'}`}
                >
                  {s ? `${s}s` : 'Off'}
                </button>
              ))}
            </div>
          </div>
          {[
            { label: 'Followers-only chat', on: followersOnly, set: setFollowersOnly },
            { label: 'Block links', on: linksOff, set: setLinksOff },
          ].map((t) => (
            <label key={t.label} className={`flex min-h-9 items-center justify-between gap-3 text-sm ${youth ? 'text-text-muted' : 'text-white'}`}>
              <span>
                {t.label}
                {youth && <span className="block text-xs">Always on for youth streams</span>}
              </span>
              <input
                type="checkbox"
                checked={t.on}
                disabled={youth}
                onChange={(e) => {
                  t.set(e.target.checked);
                  announce(`${t.label} is ${e.target.checked ? 'on' : 'off'}`);
                }}
                className="h-5 w-5 accent-[#7DD3FC]"
              />
            </label>
          ))}
        </div>
      )}

      <div className="relative min-h-0 flex-1">
        <div
          ref={listRef}
          onScroll={onScroll}
          role="log"
          aria-live="off"
          aria-label="Chat messages"
          tabIndex={0}
          className="h-full space-y-1 overflow-y-auto overscroll-contain px-4 py-3 text-sm leading-relaxed"
        >
          {messages.map((m) => {
            if (m.kind === 'system') {
              return (
                <p key={m.id} className="py-0.5 text-xs text-text-muted">
                  {m.text}
                </p>
              );
            }
            const open = openId === m.id;
            const canAct = !m.removed && (m.kind === 'chat' || isStreamer || m.kind === 'self');
            return (
              <div key={m.id} className={m.kind === 'self' ? '-mx-2 rounded-md bg-accent/[0.08] px-2 py-1' : ''}>
                <p className="break-words">
                  {m.badge && (
                    <span
                      className={`mr-1.5 rounded px-1 py-px align-[1px] text-[11px] font-bold uppercase ${
                        m.badge === 'Streamer' ? 'bg-live text-white' : 'bg-emerald-500/90 text-canvas'
                      }`}
                    >
                      {m.badge}
                    </span>
                  )}
                  {canAct ? (
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : m.id)}
                      aria-expanded={open}
                      aria-label={`${m.user}: message options`}
                      className="font-bold hover:underline"
                      style={{ color: m.color }}
                    >
                      {m.user}
                    </button>
                  ) : (
                    <span className="font-bold" style={{ color: m.color }}>
                      {m.user}
                    </span>
                  )}
                  <span className="text-text-muted">: </span>
                  {m.removed ? (
                    <span className="italic text-text-muted">message removed</span>
                  ) : (
                    <span className="text-white/90">{m.text}</span>
                  )}
                </p>
                {open && (
                  <div className="mt-1 flex flex-wrap gap-1.5 pb-1">
                    {(isStreamer || m.kind === 'self') && (
                      <button type="button" onClick={() => removeMessage(m.id)} className={action}>
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    )}
                    {isStreamer && m.kind === 'chat' && (
                      <>
                        <button type="button" onClick={() => muteUser(m.user, TIMEOUT_MS, 'was timed out for 5 minutes')} className={action}>
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          Timeout 5 min
                        </button>
                        <button type="button" onClick={() => muteUser(m.user, Infinity, 'was banned from chat')} className={`${action} text-red-300`}>
                          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                          Ban
                        </button>
                      </>
                    )}
                    {!isStreamer && m.kind === 'chat' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            removeMessage(m.id);
                            onNotice?.('Thanks. The message is hidden and our moderators will review it.');
                          }}
                          className={action}
                        >
                          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                          Report
                        </button>
                        <button type="button" onClick={() => muteUser(m.user, Infinity, '')} className={action}>
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          Hide {m.user}
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {!pinned && (
          <button
            type="button"
            onClick={() => {
              setPinned(true);
              setUnseen(0);
            }}
            className="absolute bottom-3 left-1/2 inline-flex h-9 -translate-x-1/2 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-bold text-canvas shadow-lg"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            {unseen > 0 ? `${unseen} new message${unseen === 1 ? '' : 's'}` : 'Latest messages'}
          </button>
        )}
      </div>

      <div className="shrink-0 border-t border-white/[0.08] p-3">
        {!me ? (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-white/[0.08] text-sm font-bold text-white transition-colors hover:bg-white/[0.14]"
          >
            Sign in to chat
          </button>
        ) : gated ? (
          <div className="text-center">
            <p className="text-sm text-text-secondary">
              {youth ? 'To protect young players, only followers can chat here.' : 'This chat is followers-only.'}
            </p>
            {onFollow && (
              <button
                type="button"
                onClick={onFollow}
                className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent text-sm font-bold text-canvas hover:bg-accent-hover"
              >
                <Heart className="h-4 w-4" aria-hidden="true" />
                Follow {channelName} to chat
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-2">
            <div className="flex gap-2">
              <label htmlFor="chat-input" className="sr-only">
                Send a message
              </label>
              <input
                id="chat-input"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (error) setError('');
                }}
                maxLength={200}
                autoComplete="off"
                placeholder={cooldown > 0 ? `Slow mode: wait ${cooldown}s` : 'Send a message'}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'chat-error' : undefined}
                className="h-11 min-w-0 flex-1 rounded-lg border border-white/12 bg-surface px-3 text-base text-white placeholder:text-text-muted focus:border-accent/60 focus:outline-none md:text-sm"
              />
              <button
                type="submit"
                disabled={!draft.trim() || cooldown > 0}
                aria-label={cooldown > 0 ? `Wait ${cooldown} seconds` : 'Send message'}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent font-score text-sm font-bold text-canvas transition-colors hover:bg-accent-hover disabled:bg-white/[0.08] disabled:text-text-muted"
              >
                {cooldown > 0 ? cooldown : <Send className="h-4 w-4" />}
              </button>
            </div>
            {error && (
              <p id="chat-error" role="alert" className="text-xs text-red-300">
                {error}
              </p>
            )}
            <div className="flex gap-1.5" role="group" aria-label="Quick reactions">
              {QUICK.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={cooldown > 0}
                  onClick={() => send(q)}
                  className="h-9 min-w-11 rounded-md bg-white/[0.06] px-2 text-sm text-white hover:bg-white/[0.12] disabled:opacity-40"
                >
                  {q}
                </button>
              ))}
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
