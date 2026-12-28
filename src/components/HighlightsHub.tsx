import { useState } from 'react';
import { HighlightItem } from '../types/sports';
import { QuickfireShelf } from './QuickfireShelf';
import { IconicMomentsShelf } from './IconicMomentsShelf';
import { SplitHighlightsShelf } from './SplitHighlightsShelf';

type HubTab = 'duels' | 'moments' | 'replays';

const TABS: { id: HubTab; label: string }[] = [
  { id: 'duels', label: 'Quick duels' },
  { id: 'moments', label: 'Iconic moments' },
  { id: 'replays', label: 'Full replays' },
];

interface HighlightsHubProps {
  onPlayHighlight: (highlight: HighlightItem) => void;
}

/** One highlights section with tabs, replacing several near-identical rows. */
export function HighlightsHub({ onPlayHighlight }: HighlightsHubProps) {
  const [tab, setTab] = useState<HubTab>('duels');

  return (
    <section aria-labelledby="highlights-title" className="mx-auto max-w-[1480px] px-4 py-8 md:px-10 md:py-10">
      <span className="horizon-rule" aria-hidden="true" />
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="highlights-title" className="font-display text-2xl font-extrabold tracking-tight text-white md:text-3xl">
            Highlights
          </h2>
          <p className="mt-1 text-sm text-text-secondary md:text-base">Catch up in minutes: duels, moments and full replays.</p>
        </div>

        <div role="tablist" aria-label="Highlight type" className="no-scrollbar flex max-w-full overflow-x-auto rounded-full bg-surface p-1">
          {TABS.map((t) => {
            const active = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`hl-tab-${t.id}`}
                aria-selected={active}
                aria-controls="hl-panel"
                onClick={() => setTab(t.id)}
                className={`h-11 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors ${
                  active ? 'bg-white text-canvas' : 'text-white/70 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div id="hl-panel" role="tabpanel" aria-labelledby={`hl-tab-${tab}`} className="mt-5 animate-fade-in" key={tab}>
        {tab === 'duels' && <QuickfireShelf embedded onPlayHighlight={onPlayHighlight} />}
        {tab === 'moments' && <IconicMomentsShelf embedded onPlayHighlight={onPlayHighlight} />}
        {tab === 'replays' && <SplitHighlightsShelf embedded onPlayHighlight={onPlayHighlight} />}
      </div>
    </section>
  );
}
