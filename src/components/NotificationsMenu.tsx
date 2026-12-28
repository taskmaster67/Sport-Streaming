import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { formatHash } from '../hooks/useHashRoute';

export interface AppNotification {
  id: string;
  /** Channel to open, or a pro match id (opens the player). */
  channelId?: string;
  matchId?: string;
  title: string;
  body: string;
  at: number;
  read: boolean;
  color?: string;
  initials?: string;
}

interface NotificationsMenuProps {
  items: AppNotification[];
  onMarkAllRead: () => void;
  onOpenMatch: (matchId: string) => void;
}

function ago(at: number) {
  const s = Math.max(0, Math.round((Date.now() - at) / 1000));
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  return `${Math.round(m / 60)} h ago`;
}

/** Header bell: go-live alerts from followed channels and match reminders. */
export function NotificationsMenu({ items, onMarkAllRead, onOpenMatch }: NotificationsMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const unread = items.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Opening the panel counts as seeing everything in it.
  const close = () => {
    setOpen(false);
    if (unread) onMarkAllRead();
  };
  const toggle = () => (open ? close() : setOpen(true));

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'}
        className="relative flex h-11 w-11 items-center justify-center rounded-md border border-white/15 bg-white/[0.06] text-white transition-colors hover:border-white/35"
      >
        <Bell className="h-4.5 w-4.5" aria-hidden="true" />
        {unread > 0 && (
          <span className="font-score absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-live px-1 text-xs font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="animate-fade-in fixed inset-x-3 top-16 z-50 overflow-hidden rounded-xl border border-white/12 bg-surface-elevated/98 shadow-[0_16px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+8px)] sm:w-[360px]"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
            <p className="text-sm font-bold text-white">Notifications</p>
            {unread > 0 && (
              <button type="button" onClick={onMarkAllRead} className="min-h-9 text-xs font-semibold text-accent hover:text-accent-hover">
                Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <BellOff className="mx-auto h-6 w-6 text-text-muted" aria-hidden="true" />
              <p className="mt-2 text-sm text-text-secondary">Follow channels and we’ll tell you here when they go live.</p>
            </div>
          ) : (
            <ul className="max-h-[60vh] overflow-y-auto py-1">
              {items.map((n) => {
                const body = (
                  <>
                    <span
                      className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-xs font-extrabold text-canvas"
                      style={{ backgroundColor: n.color ?? '#7DD3FC' }}
                      aria-hidden="true"
                    >
                      {n.initials ?? '•'}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-white">
                        <span className="font-semibold">{n.title}</span>
                      </span>
                      <span className="block truncate text-sm text-text-secondary">{n.body}</span>
                      <span className="mt-0.5 block text-xs text-text-muted">{ago(n.at)}</span>
                    </span>
                    {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" aria-label="New" />}
                  </>
                );
                const cls = 'flex w-full gap-3 px-4 py-3 text-left hover:bg-white/[0.06]';
                return (
                  <li key={n.id}>
                    {n.channelId ? (
                      <a href={formatHash({ tab: 'channel', channelId: n.channelId })} onClick={close} className={cls}>
                        {body}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          if (n.matchId) onOpenMatch(n.matchId);
                        }}
                        className={cls}
                      >
                        {body}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
