'use client';

import { ArrowRight, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type PlaybookStage = 0 | 1 | 2 | 3 | 4 | 5;

interface IncidentPlaybookBarProps {
  stage: PlaybookStage;
  isFlagship: boolean;
  tourActive: boolean;
  onPrimaryAction: () => void;
  onToggleTour: () => void;
}

const STAGE_COPY: Record<
  PlaybookStage,
  {
    tone: 'calm' | 'bad' | 'warn' | 'cobalt' | 'ok' | 'unk';
    tag: string;
    headline: string;
    primaryCta: string;
  }
> = {
  0: {
    tone: 'calm',
    tag: 'NORMAL',
    headline: 'Exam active · 50/50 submitting',
    primaryCta: '1. Trigger Threat',
  },
  1: {
    tone: 'bad',
    tag: 'STEP 1/5 · ALERT',
    headline: 'F17 anomaly · 120 MB from unseen D2',
    primaryCta: '2. Disable F17',
  },
  2: {
    tone: 'warn',
    tag: 'STEP 2/5 · GAP',
    headline: 'Email 401 · Exam Portal still 200 (S8, S9)',
    primaryCta: '3. Compare Fixes',
  },
  3: {
    tone: 'cobalt',
    tag: 'STEP 3/5 · PLAN',
    headline: '6 fixes ready · revoke keeps 50/50 safe',
    primaryCta: '4. Revoke S8 + S9',
  },
  4: {
    tone: 'ok',
    tag: 'STEP 4/5 · SAFE',
    headline: '3/3 verified 401 · 50/50 safe',
    primaryCta: '5. Test 503 Gap',
  },
  5: {
    tone: 'unk',
    tag: 'STEP 5/5 · 503',
    headline: 'File Storage 503 · reopened (2/3)',
    primaryCta: 'Replay',
  },
};

export function IncidentPlaybookBar({
  stage,
  isFlagship,
  tourActive,
  onPrimaryAction,
  onToggleTour,
}: IncidentPlaybookBarProps) {
  if (!isFlagship) {
    return null;
  }

  const copy = STAGE_COPY[stage];

  const tagColor =
    copy.tone === 'bad'
      ? 'text-active-text'
      : copy.tone === 'warn'
        ? 'text-partial-text'
        : copy.tone === 'cobalt'
          ? 'text-cobalt'
          : copy.tone === 'ok'
            ? 'text-blocked-text'
            : copy.tone === 'unk'
              ? 'text-unverified-text'
              : 'text-ink-muted';

  return (
    <section
      aria-label="Guided IT incident response bar"
      className="flex shrink-0 flex-col border-b border-border bg-[#f8f8f6]"
    >
      {/* 6-segment flat progress rail (visual step indicator, zero pill dots!) */}
      <div className="grid h-[3px] w-full grid-cols-6 gap-[2px] bg-white">
        {([0, 1, 2, 3, 4, 5] as const).map((idx) => (
          <div
            key={idx}
            className={cn(
              'h-full transition-colors duration-200',
              idx < stage
                ? 'bg-blocked-stroke'
                : idx === stage
                  ? copy.tone === 'bad'
                    ? 'bg-active-stroke'
                    : copy.tone === 'warn'
                      ? 'bg-partial-stroke'
                      : copy.tone === 'ok'
                        ? 'bg-blocked-stroke'
                        : copy.tone === 'unk'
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
            {copy.tag}
          </span>
          <span className="min-w-0 text-[13px] font-medium leading-snug text-ink">
            {copy.headline}
          </span>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleTour}
            className={cn(
              'h-8 gap-1.5 rounded-[4px] bg-white px-2.5 text-[12px] font-medium sm:h-7',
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
            className="h-8 gap-1.5 rounded-[4px] bg-[#111110] px-3 text-[12px] font-medium text-white hover:bg-[#2a2a28] sm:h-7"
          >
            <span className="whitespace-nowrap">{copy.primaryCta}</span>
            <ArrowRight className="h-3 w-3 shrink-0" />
          </Button>
        </div>
      </div>
    </section>
  );
}
