'use client';

import { ArrowRight, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { GuideStep } from '@/lib/scenario-guides';

export type PlaybookStage = 0 | 1 | 2 | 3 | 4 | 5;

interface IncidentPlaybookBarProps {
  steps: GuideStep[];
  activeIndex: number;
  tourActive: boolean;
  onPrimaryAction: () => void;
  onToggleTour: () => void;
}

export function IncidentPlaybookBar({
  steps,
  activeIndex,
  tourActive,
  onPrimaryAction,
  onToggleTour,
}: IncidentPlaybookBarProps) {
  const safeIdx = Math.min(Math.max(0, activeIndex), steps.length - 1);
  const current = steps[safeIdx];
  if (!current) return null;

  const tagColor =
    current.tone === 'bad'
      ? 'text-active-text'
      : current.tone === 'warn'
        ? 'text-partial-text'
        : current.tone === 'cobalt'
          ? 'text-cobalt'
          : current.tone === 'ok'
            ? 'text-blocked-text'
            : current.tone === 'unk'
              ? 'text-unverified-text'
              : 'text-ink-muted';

  return (
    <section
      aria-label="Guided step-by-step response bar"
      className="flex shrink-0 flex-col border-b border-border bg-[#f8f8f6]"
    >
      {/* N-segment flat progress rail for ANY scenario (S1–S10) */}
      <div
        className="grid h-[3px] w-full gap-[2px] bg-white"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map((s, idx) => (
          <div
            key={s.id}
            className={cn(
              'h-full transition-colors duration-200',
              idx < safeIdx
                ? 'bg-blocked-stroke'
                : idx === safeIdx
                  ? current.tone === 'bad'
                    ? 'bg-active-stroke'
                    : current.tone === 'warn'
                      ? 'bg-partial-stroke'
                      : current.tone === 'ok'
                        ? 'bg-blocked-stroke'
                        : current.tone === 'unk'
                          ? 'bg-unverified-stroke'
                          : 'bg-cobalt'
                  : 'bg-[#e3e3de]'
            )}
          />
        ))}
      </div>

      <div className="flex flex-col items-stretch gap-2 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2.5">
          <span
            className={cn(
              'shrink-0 font-mono text-[11px] font-semibold tracking-[0.02em]',
              tagColor
            )}
          >
            {current.tag}
          </span>
          <span className="min-w-0 text-[13px] font-medium leading-snug text-ink">
            {current.headline}
          </span>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleTour}
            className={cn(
              'h-8 gap-1.5 rounded-[6px] bg-white px-2.5 text-[12px] font-medium sm:h-7',
              tourActive
                ? 'border-cobalt text-cobalt hover:bg-cobalt-soft'
                : 'border-border text-ink-secondary hover:text-ink'
            )}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{tourActive ? 'Exit Guide' : 'Step Guide'}</span>
          </Button>
          <Button
            type="button"
            onClick={onPrimaryAction}
            className="h-8 gap-1.5 rounded-[6px] bg-[#111110] px-3 text-[12px] font-medium text-white hover:bg-[#2a2a28] sm:h-7"
          >
            <span className="whitespace-nowrap">{current.ctaLabel}</span>
            <ArrowRight className="h-3 w-3 shrink-0" />
          </Button>
        </div>
      </div>
    </section>
  );
}
