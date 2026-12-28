import { useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { backdropClose, useModal } from '../hooks/useModal';

interface ReportSheetProps {
  channelName: string;
  onClose: () => void;
}

const REASONS = [
  { id: 'minor', label: 'A child may be at risk', hint: 'Unsafe situations, exposure or contact with young players' },
  { id: 'rights', label: 'Rebroadcasting TV or another stream', hint: 'Content the streamer doesn’t have the rights to' },
  { id: 'violence', label: 'Violence or dangerous acts', hint: 'Fights, injuries shown for shock, self-harm' },
  { id: 'hate', label: 'Hate or harassment', hint: 'Abuse of players, officials or viewers' },
  { id: 'gambling', label: 'Betting or match fixing', hint: 'Promoting bets, spot-fixing, betting links' },
  { id: 'spam', label: 'Spam or scam', hint: 'Fake giveaways, misleading titles' },
  { id: 'other', label: 'Something else', hint: '' },
];

/**
 * Report a stream. Prototype only: nothing is sent; a real build posts this to
 * the trust and safety queue, with "child at risk" reviewed first.
 */
export function ReportSheet({ channelName, onClose }: ReportSheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, onClose);
  const [reason, setReason] = useState<string | null>(null);
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState(false);
  const [tried, setTried] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4"
      onClick={backdropClose(onClose)}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-title"
        tabIndex={-1}
        className="sheet-in relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-white/12 bg-surface-sunken p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:rounded-2xl sm:p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-lg text-text-secondary hover:bg-white/10 hover:text-white"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        {sent ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" aria-hidden="true" />
            <h2 id="report-title" className="mt-3 font-display text-2xl font-extrabold text-white">
              Thanks for telling us
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-text-secondary">
              {reason === 'minor'
                ? 'Reports about children go to the front of the queue and are reviewed straight away.'
                : 'Our safety team reviews reports within 24 hours. The streamer won’t see who reported them.'}
            </p>
            <button type="button" onClick={onClose} className="mt-6 inline-flex h-11 items-center rounded-lg bg-white/[0.08] px-5 text-sm font-bold text-white hover:bg-white/[0.14]">
              Done
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setTried(true);
              if (reason) setSent(true);
            }}
          >
            <h2 id="report-title" className="pr-10 font-display text-2xl font-extrabold tracking-tight text-white">
              Report {channelName}
            </h2>
            <p className="mt-1.5 text-sm text-text-secondary">What’s wrong with this stream? Reports are anonymous.</p>
            <fieldset className="mt-5" aria-describedby={tried && !reason ? 'report-err' : undefined}>
              <legend className="sr-only">Reason</legend>
              <div className="space-y-2">
                {REASONS.map((r) => (
                  <label
                    key={r.id}
                    className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                      reason === r.id ? 'border-accent/60 bg-accent/[0.07]' : 'border-white/[0.08] bg-surface hover:border-white/20'
                    }`}
                  >
                    <input type="radio" name="reason" value={r.id} checked={reason === r.id} onChange={() => setReason(r.id)} className="mt-0.5 h-4 w-4 accent-[#7DD3FC]" />
                    <span>
                      <span className="block text-sm font-semibold text-white">{r.label}</span>
                      {r.hint && <span className="block text-xs text-text-muted">{r.hint}</span>}
                    </span>
                  </label>
                ))}
              </div>
              {tried && !reason && (
                <p id="report-err" className="mt-2 text-sm text-red-300">
                  Choose a reason.
                </p>
              )}
            </fieldset>
            <label htmlFor="report-details" className="mt-5 block text-sm font-semibold text-white">
              Details <span className="font-normal text-text-muted">(optional)</span>
            </label>
            <textarea
              id="report-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="When did it happen? What did you see?"
              className="mt-1.5 w-full rounded-lg border border-white/12 bg-surface px-3.5 py-3 text-base text-white placeholder:text-text-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            {reason === 'minor' && (
              <p className="mt-3 rounded-lg border border-amber-400/30 bg-amber-400/[0.07] px-3.5 py-2.5 text-sm text-amber-100">
                If a child is in immediate danger, call 112 or Childline 1098 first.
              </p>
            )}
            <button type="submit" className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-lg bg-accent text-sm font-bold text-canvas hover:bg-accent-hover">
              Send report
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
