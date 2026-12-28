import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Languages } from 'lucide-react';
import { AudioLanguage } from '../types/sports';

interface LanguageMenuProps {
  value: AudioLanguage;
  options: AudioLanguage[];
  onChange: (lang: AudioLanguage) => void;
  /** "full" shows the language name; "icon" is a square button for small screens. */
  variant?: 'full' | 'icon';
  className?: string;
}

/**
 * Commentary-language picker styled like the rest of the header. Follows the
 * listbox pattern: arrow keys move, Enter/Space choose, Escape or Tab close,
 * and focus returns to the button.
 */
export function LanguageMenu({ value, options, onChange, variant = 'full', className = '' }: LanguageMenuProps) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(() => Math.max(0, options.indexOf(value)));
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    setActiveIdx(Math.max(0, options.indexOf(value)));
    listRef.current?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, options, value]);

  const choose = (lang: AudioLanguage) => {
    onChange(lang);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onListKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIdx(options.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(options[activeIdx]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  const isIcon = variant === 'icon';

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`Commentary language: ${value}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={`flex h-11 items-center gap-1.5 rounded-md border bg-white/[0.06] text-sm font-medium text-white transition-colors hover:border-white/35 ${
          open ? 'border-white/40' : 'border-white/15'
        } ${isIcon ? 'w-11 justify-center' : 'pl-3 pr-2.5'}`}
      >
        <Languages className="h-4 w-4 shrink-0 text-white/80" aria-hidden="true" />
        {!isIcon && (
          <>
            <span>{value}</span>
            <ChevronDown
              className={`h-4 w-4 text-white/60 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </>
        )}
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label="Commentary language"
          aria-activedescendant={`${listId}-${activeIdx}`}
          onKeyDown={onListKeyDown}
          className="animate-fade-in absolute right-0 top-[calc(100%+8px)] z-50 w-48 overflow-hidden rounded-xl border border-white/12 bg-surface-elevated/98 p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl focus:outline-none"
        >
          <li className="px-2.5 pb-1.5 pt-1 text-xs font-semibold uppercase tracking-wider text-text-muted" aria-hidden="true">
            Commentary
          </li>
          {options.map((lang, idx) => {
            const selected = lang === value;
            const active = idx === activeIdx;
            return (
              <li
                key={lang}
                id={`${listId}-${idx}`}
                role="option"
                aria-selected={selected}
                onPointerEnter={() => setActiveIdx(idx)}
                onClick={() => choose(lang)}
                className={`flex min-h-11 cursor-pointer items-center justify-between rounded-lg px-2.5 text-sm transition-colors ${
                  active ? 'bg-white/[0.08] text-white' : 'text-text-subtle'
                } ${selected ? 'font-semibold text-white' : ''}`}
              >
                <span>{lang}</span>
                {selected && <Check className="h-4 w-4 text-white" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
