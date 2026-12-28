import { RefObject, useEffect, useRef } from 'react';

/**
 * Shared dialog behaviour for every modal in the app:
 * - traps Tab focus inside the dialog and moves focus into it on open
 * - returns focus to whatever was focused before the dialog opened
 * - locks page scroll while any dialog is open
 * - Escape closes only the top-most dialog (so Search opened over the player closes alone)
 */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const dialogStack: symbol[] = [];
let lockedOverflow: string | null = null;

interface UseModalOptions {
  /** Return true if Escape was consumed (e.g. a popover inside the dialog closed). */
  onEscapeCapture?: () => boolean;
  /** Element to focus first; defaults to the first focusable element in the dialog. */
  initialFocusRef?: RefObject<HTMLElement | null>;
}

export function useModal(
  containerRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  options: UseModalOptions = {}
) {
  const onCloseRef = useRef(onClose);
  const optionsRef = useRef(options);
  onCloseRef.current = onClose;
  optionsRef.current = options;

  useEffect(() => {
    const id = Symbol('dialog');
    dialogStack.push(id);
    const previouslyFocused = document.activeElement as HTMLElement | null;

    if (dialogStack.length === 1) {
      lockedOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }

    const focusInitial = () => {
      const container = containerRef.current;
      if (!container) return;
      const target =
        optionsRef.current.initialFocusRef?.current ??
        container.querySelector<HTMLElement>(FOCUSABLE) ??
        container;
      target.focus({ preventScroll: true });
    };
    const raf = window.requestAnimationFrame(focusInitial);

    const onKeyDown = (e: KeyboardEvent) => {
      if (dialogStack[dialogStack.length - 1] !== id) return;
      const container = containerRef.current;
      if (!container) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (optionsRef.current.onEscapeCapture?.()) return;
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab') {
        const nodes = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
          (el) => el.offsetParent !== null || el === document.activeElement
        );
        if (nodes.length === 0) {
          e.preventDefault();
          container.focus();
          return;
        }
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || !container.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !container.contains(active))) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      const idx = dialogStack.indexOf(id);
      if (idx !== -1) dialogStack.splice(idx, 1);
      if (dialogStack.length === 0) {
        document.body.style.overflow = lockedOverflow ?? '';
        lockedOverflow = null;
      }
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Close when the click lands on the backdrop itself, not on the dialog content. */
export function backdropClose(onClose: () => void) {
  return (e: React.MouseEvent<HTMLElement>) => {
    if (e.target === e.currentTarget) onClose();
  };
}
