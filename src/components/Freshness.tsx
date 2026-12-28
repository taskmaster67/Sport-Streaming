import { useEffect, useState } from 'react';

interface FreshnessProps {
  /** Epoch ms of the last successful live-data update. */
  lastUpdated: number;
  /** True when the user has paused live updates on purpose. */
  paused?: boolean;
  /** Seconds without an update before the data counts as delayed. */
  staleAfter?: number;
}

/**
 * "Updated 3s ago" label with its own one-second clock, so the rest of the
 * page does not re-render every second. Turns into a warning when data stops.
 */
export function Freshness({ lastUpdated, paused = false, staleAfter = 15 }: FreshnessProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const seconds = Math.max(0, Math.round((now - lastUpdated) / 1000));
  const label = seconds < 2 ? 'just now' : seconds < 60 ? `${seconds}s ago` : `${Math.floor(seconds / 60)}m ago`;

  if (paused) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary">
        <span className="h-1.5 w-1.5 rounded-full bg-text-muted" aria-hidden="true" />
        Live updates paused
      </span>
    );
  }

  if (seconds > staleAfter) {
    return (
      <span role="status" className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 px-2.5 py-1 text-xs font-semibold text-amber-300">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-300 motion-safe:animate-pulse" aria-hidden="true" />
        Live data delayed · last update {label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary">
      <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
      </span>
      Updated {label}
    </span>
  );
}
