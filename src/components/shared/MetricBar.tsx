import { cn } from '@/lib/utils';

interface MetricBarProps {
  label: string;
  value: number;
  max: number;
  displayValue: string;
  tone?: 'ok' | 'bad' | 'warn' | 'ink';
}

export function MetricBar({
  label,
  value,
  max,
  displayValue,
  tone = 'ok',
}: MetricBarProps) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const fillColor =
    tone === 'ok'
      ? 'bg-blocked-stroke'
      : tone === 'bad'
        ? 'bg-active-stroke'
        : tone === 'warn'
          ? 'bg-partial-stroke'
          : 'bg-zinc-900';

  return (
    <div className="flex items-center gap-3 text-[12px]">
      <span className="w-[104px] shrink-0 text-ink-secondary">{label}</span>
      <div className="h-[8px] flex-1 overflow-hidden rounded-[2px] bg-zinc-200/80">
        <div
          className={cn('h-full transition-all duration-300', fillColor)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-[46px] shrink-0 text-right font-mono text-[11.5px] font-semibold tabular-nums text-ink">
        {displayValue}
      </span>
    </div>
  );
}
