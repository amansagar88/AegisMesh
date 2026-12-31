import { cn } from '@/lib/utils';
import type { RetryAttempt } from '@/lib/types';

interface RetryTimelineProps {
  attempts: RetryAttempt[];
  verified: number;
  total: number;
  percent: number;
}

export function RetryTimeline({
  attempts,
  verified,
  total,
  percent,
}: RetryTimelineProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
        <span>Retry Verification</span>
        <span className="font-mono normal-case tabular-nums text-ink-secondary">
          {verified}/{total} · {percent}%
        </span>
      </div>
      <div className="grid grid-cols-4 divide-x divide-border border border-border bg-white font-mono text-[11px] tabular-nums">
        {attempts.map((a) => {
          const isOk = a.outcome === 'blocked';
          const isBad = a.outcome === 'still_active';
          const isUnk = a.outcome === 'unverified';
          return (
            <div
              key={a.delay_seconds}
              className="px-1 py-1.5 text-center"
              title={`${a.target}: ${a.message}`}
            >
              <div className="text-ink-muted">{a.delay_seconds}s</div>
              <div
                className={cn(
                  'mt-0.5 text-[11px] font-semibold leading-tight',
                  isOk
                    ? 'text-blocked-text'
                    : isBad
                      ? 'text-active-text'
                      : isUnk
                        ? 'text-unverified-text'
                        : 'text-ink-secondary'
                )}
              >
                {a.http_status ? a.http_status : '—'}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 h-[3px] w-full overflow-hidden bg-[#e3e3de]">
        <div
          className={cn(
            'h-full transition-all duration-300',
            percent === 100
              ? 'bg-blocked-stroke'
              : percent >= 66
                ? 'bg-partial-stroke'
                : 'bg-active-stroke'
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
