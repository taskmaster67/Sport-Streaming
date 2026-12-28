import { AudioLanguage, NavTab } from '../types/sports';
import { formatHash } from '../hooks/useHashRoute';
import { LanguageMenu } from './LanguageMenu';

const TABS: { id: NavTab; label: string }[] = [
  { id: 'live', label: 'Live' },
  { id: 'scores', label: 'Scores' },
  { id: 'tournaments', label: 'Tournaments' },
  { id: 'watchlist', label: 'Saved' },
];

const LANGUAGES: AudioLanguage[] = ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Bengali'];

/**
 * Sub-navigation for Ciel's own pro coverage. Commentary language lives here
 * because it only applies to pro matches, not community streams.
 */
export function ProTabs({
  activeTab,
  savedCount,
  language,
  onChangeLanguage,
}: {
  activeTab: NavTab;
  savedCount: number;
  language: AudioLanguage;
  onChangeLanguage: (l: AudioLanguage) => void;
}) {
  return (
    <div className="border-b border-white/[0.08] bg-surface-sunken">
      <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-3 px-4 md:px-10">
        <nav aria-label="Pro sports" className="no-scrollbar -mb-px flex gap-1 overflow-x-auto">
          <span className="mr-3 hidden items-center font-display text-sm font-extrabold uppercase tracking-wider text-text-subtle sm:inline-flex">
            Ciel Pro
          </span>
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <a
                key={t.id}
                href={formatHash({ tab: t.id })}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex h-12 shrink-0 items-center gap-1.5 border-b-2 px-3 text-sm font-semibold transition-colors ${
                  active ? 'border-accent text-white' : 'border-transparent text-text-muted hover:text-white'
                }`}
              >
                {t.label}
                {t.id === 'watchlist' && savedCount > 0 && (
                  <span className="font-score rounded-full bg-white/[0.1] px-1.5 text-xs text-white/80">{savedCount}</span>
                )}
              </a>
            );
          })}
        </nav>
        <LanguageMenu variant="icon" className="sm:hidden" value={language} options={LANGUAGES} onChange={onChangeLanguage} />
        <LanguageMenu className="hidden sm:block" value={language} options={LANGUAGES} onChange={onChangeLanguage} />
      </div>
    </div>
  );
}
