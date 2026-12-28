import { useEffect, useRef, useState } from 'react';
import { Bookmark, Crown, LogOut, Radio, User, UserCircle } from 'lucide-react';
import { formatHash } from '../hooks/useHashRoute';
import { Account } from './AccountSheet';

interface ProfileMenuProps {
  account: Account | null;
  planName: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenPlans: () => void;
  isSubscribed?: boolean;
}

/** Header avatar: "Sign in" when signed out, a small account menu when signed in. */
export function ProfileMenu({ account, planName, onSignIn, onSignOut, onOpenPlans }: ProfileMenuProps) {
  const itemClass =
    'flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm text-text-subtle hover:bg-white/[0.08] hover:text-white focus:bg-white/[0.08] focus:text-white focus:outline-none';
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstItemRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    firstItemRef.current?.focus();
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

  if (!account) {
    return (
      <button
        type="button"
        onClick={onSignIn}
        aria-label="Sign in"
        className="flex h-11 items-center gap-2 rounded-md border border-white/15 bg-white/[0.06] px-3 text-sm font-semibold text-white transition-colors hover:border-white/35 max-sm:w-11 max-sm:justify-center max-sm:px-0"
      >
        <User className="h-4 w-4" aria-hidden="true" />
        <span className="hidden lg:inline">Sign in</span>
      </button>
    );
  }

  const initial = account.name.charAt(0).toUpperCase();

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account: ${account.name}`}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-accent to-dusk font-display text-base font-extrabold text-canvas ring-offset-2 ring-offset-canvas transition-shadow hover:ring-2 hover:ring-white/40"
      >
        {initial}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Account"
          className="animate-fade-in absolute right-0 top-[calc(100%+8px)] z-50 w-64 overflow-hidden rounded-xl border border-white/12 bg-surface-elevated/98 p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl"
        >
          <div className="px-3 pb-2.5 pt-2">
            <p className="truncate text-sm font-semibold text-white">{account.name}</p>
            <p className="truncate text-xs text-text-muted">ciel.stream/{account.handle}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/12 px-2 py-0.5 text-xs font-semibold text-text-subtle">
              {planName ? <Crown className="h-3.5 w-3.5 text-accent" aria-hidden="true" /> : null}
              {planName ? `${planName} plan` : 'No plan yet'}
            </p>
          </div>
          <div className="my-1 h-px bg-white/[0.08]" />
          <a ref={firstItemRef} role="menuitem" href={formatHash({ tab: 'channel', channelId: account.handle })} onClick={() => setOpen(false)} className={itemClass}>
            <UserCircle className="h-4 w-4" aria-hidden="true" />
            Your channel
          </a>
          <a role="menuitem" href={formatHash({ tab: 'studio' })} onClick={() => setOpen(false)} className={itemClass}>
            <Radio className="h-4 w-4" aria-hidden="true" />
            Creator studio
          </a>
          <a role="menuitem" href={formatHash({ tab: 'watchlist' })} onClick={() => setOpen(false)} className={itemClass}>
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            Watchlist
          </a>
          <div className="my-1 h-px bg-white/[0.08]" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onOpenPlans();
            }}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm text-text-subtle hover:bg-white/[0.08] hover:text-white focus:bg-white/[0.08] focus:text-white focus:outline-none"
          >
            <Crown className="h-4 w-4" aria-hidden="true" />
            {planName ? 'Manage plan' : 'See plans'}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm text-text-subtle hover:bg-white/[0.08] hover:text-white focus:bg-white/[0.08] focus:text-white focus:outline-none"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
