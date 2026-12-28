import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { backdropClose, useModal } from '../hooks/useModal';
import { handleFromName } from '../data/channels';

export interface Account {
  name: string;
  email: string;
  /** Channel handle, used at ciel.stream/<handle>. */
  handle?: string;
}

interface AccountSheetProps {
  onSignIn: (account: Account) => void;
  isTaken: TakenCheck;
  onClose: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HANDLE_RE = /^[a-z0-9_]{3,20}$/;

/** Handles taken by existing channels in the demo. */
export type TakenCheck = (handle: string) => boolean;

/**
 * Sign-in UI for the prototype. There is no backend yet: the profile is kept
 * on this device only and no password is asked for. Swap `onSignIn` for your
 * real auth provider when it exists.
 */
export function AccountSheet({ onSignIn, isTaken, onClose }: AccountSheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  useModal(ref, onClose, { initialFocusRef: nameRef });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [handle, setHandle] = useState('');
  const [handleEdited, setHandleEdited] = useState(false);
  const [touched, setTouched] = useState({ name: false, email: false, handle: false });
  const effectiveHandle = handleEdited ? handle : handleFromName(name);
  const handleProblem = !HANDLE_RE.test(effectiveHandle)
    ? 'Use 3 to 20 lowercase letters, numbers or underscores.'
    : isTaken(effectiveHandle)
    ? 'That channel name is taken. Try another.'
    : '';

  const nameError = touched.name && name.trim().length < 2 ? 'Enter your name.' : '';
  const emailError = touched.email && !EMAIL_RE.test(email.trim()) ? 'Enter a valid email, like you@example.com.' : '';
  const handleError = (touched.handle || handleEdited) && name ? handleProblem : '';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, handle: true });
    if (name.trim().length < 2 || !EMAIL_RE.test(email.trim()) || handleProblem) return;
    onSignIn({ name: name.trim(), email: email.trim(), handle: effectiveHandle });
  };

  const field =
    'mt-1.5 h-12 w-full rounded-lg border bg-surface px-3.5 text-base text-white placeholder:text-text-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4"
      onClick={backdropClose(onClose)}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-title"
        tabIndex={-1}
        className="sheet-in relative w-full max-w-md rounded-t-2xl border border-white/12 bg-surface-sunken p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:rounded-2xl sm:p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-lg text-text-secondary hover:bg-white/10 hover:text-white"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <span className="horizon-rule" aria-hidden="true" />
        <h2 id="account-title" className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white">
          Join Ciel Stream
        </h2>
        <p className="mt-1.5 text-sm text-text-secondary md:text-base">
          Watch, chat and follow channels, and get your own channel to go live.
        </p>

        <form onSubmit={submit} noValidate className="mt-5 space-y-4">
          <div>
            <label htmlFor="acc-name" className="text-sm font-semibold text-white">
              Name
            </label>
            <input
              ref={nameRef}
              id="acc-name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? 'acc-name-err' : undefined}
              className={`${field} ${nameError ? 'border-red-400' : 'border-white/12'}`}
            />
            {nameError && (
              <p id="acc-name-err" className="mt-1.5 text-sm text-red-300">
                {nameError}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="acc-email" className="text-sm font-semibold text-white">
              Email
            </label>
            <input
              id="acc-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'acc-email-err' : 'acc-email-help'}
              className={`${field} ${emailError ? 'border-red-400' : 'border-white/12'}`}
            />
            {emailError ? (
              <p id="acc-email-err" className="mt-1.5 text-sm text-red-300">
                {emailError}
              </p>
            ) : (
              <p id="acc-email-help" className="mt-1.5 text-sm text-text-muted">
                Demo sign-in: your details stay on this device.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="acc-handle" className="text-sm font-semibold text-white">
              Channel name
            </label>
            <div
              className={`mt-1.5 flex h-12 items-center rounded-lg border bg-surface focus-within:ring-2 focus-within:ring-accent ${
                handleError ? 'border-red-400' : 'border-white/12'
              }`}
            >
              <span className="pl-3.5 text-base text-text-muted" aria-hidden="true">
                ciel.stream/
              </span>
              <input
                id="acc-handle"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={effectiveHandle}
                onChange={(e) => {
                  setHandleEdited(true);
                  setHandle(e.target.value.toLowerCase().replace(/\s+/g, ''));
                }}
                onBlur={() => setTouched((t) => ({ ...t, handle: true }))}
                aria-invalid={Boolean(handleError)}
                aria-describedby={handleError ? 'acc-handle-err' : 'acc-handle-help'}
                className="h-full min-w-0 flex-1 bg-transparent pr-3.5 text-base text-white focus:outline-none"
              />
            </div>
            {handleError ? (
              <p id="acc-handle-err" className="mt-1.5 text-sm text-red-300">
                {handleError}
              </p>
            ) : (
              <p id="acc-handle-help" className="mt-1.5 text-sm text-text-muted">
                Your channel’s web address. You can stream to it straight away.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-accent px-6 text-sm font-bold text-canvas transition-colors hover:bg-accent-hover"
          >
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}
