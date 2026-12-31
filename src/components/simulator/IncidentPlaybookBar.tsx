'use client';

import { ArrowRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type PlaybookStage = 0 | 1 | 2 | 3 | 4 | 5;

interface IncidentPlaybookBarProps {
  stage: PlaybookStage;
  isFlagship: boolean;
  autoRunning: boolean;
  onPrimaryAction: () => void;
  onToggleAutoRun: () => void;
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
    headline: '50 students submitting normally across Email, Exam Portal, and File Storage.',
    primaryCta: '1. Trigger Threat',
  },
  1: {
    tone: 'bad',
    tag: 'STEP 1/5 · ALERT',
    headline: 'F17 exported 4 classes (120 MB) from unseen device D2 (R2 + R3 + R4).',
    primaryCta: '2. Disable & Logout',
  },
  2: {
    tone: 'warn',
    tag: 'STEP 2/5 · RESIDUAL',
    headline: 'F17 disabled centrally — Exam Portal still accepts S8 & S9 (HTTP 200).',
    primaryCta: '3. Compare Fixes',
  },
  3: {
    tone: 'cobalt',
    tag: 'STEP 3/5 · PLAN',
    headline: 'Compare 6 fixes — targeted revocation keeps 50/50 students submitting.',
    primaryCta: '4. Revoke S8 + S9',
  },
  4: {
    tone: 'ok',
    tag: 'STEP 4/5 · CONTAINED',
    headline: 'Both F17 sessions verified blocked (401); 50/50 student receipts preserved.',
    primaryCta: '5. Replay 503 Gap',
  },
  5: {
    tone: 'unk',
    tag: 'STEP 5/5 · REOPENED',
    headline: 'File Storage returned 503 timeout — incident reopened (2/3 verified).',
    primaryCta: 'Replay Demo',
  },
};

export function IncidentPlaybookBar({
  stage,
  isFlagship,
  autoRunning,
  onPrimaryAction,
  onToggleAutoRun,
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
      className="flex shrink-0 flex-col items-stretch gap-2 border-b border-border bg-[#f8f8f6] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4 sm:py-2"
    >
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
          variant="ghost"
          size="sm"
          onClick={onToggleAutoRun}
          className="h-8 gap-1.5 rounded-[4px] px-2.5 text-[12px] font-medium text-ink-secondary hover:bg-[#ecece8] hover:text-ink sm:h-7"
        >
          {autoRunning ? (
            <>
              <Pause className="h-3 w-3" /> Pause
            </>
          ) : (
            <>
              <Play className="h-3 w-3" /> Auto-Play
            </>
          )}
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
    </section>
  );
}
