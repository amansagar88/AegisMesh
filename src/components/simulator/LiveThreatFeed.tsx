'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PlaybookStage } from './IncidentPlaybookBar';

export interface FeedEntry {
  id: string;
  time: string;
  actor: 'SYSTEM' | 'ALERT' | 'ACTION' | 'VERIFY';
  message: string;
  code: string;
  tone: 'ok' | 'bad' | 'warn' | 'unk' | 'cobalt';
}

export function buildFlagshipFeed(stage: PlaybookStage): FeedEntry[] {
  const entries: FeedEntry[] = [
    {
      id: 'f0',
      time: '03:29:48Z',
      actor: 'SYSTEM',
      message: 'Exam running normally — 50/50 students submitting, 10/10 faculty active.',
      code: '200 OK',
      tone: 'ok',
    },
  ];
  if (stage >= 1) {
    entries.unshift({
      id: 'f1',
      time: '03:30:00Z',
      actor: 'ALERT',
      message: 'F17 exported 4 classes (120 MB in 5 min) from unseen device D2 (R2 + R3 + R4).',
      code: 'EVT-128',
      tone: 'bad',
    });
  }
  if (stage >= 2) {
    entries.unshift({
      id: 'f2a',
      time: '03:30:02Z',
      actor: 'ACTION',
      message: 'IT disabled F17 centrally and sent logout requests to Email, Exam Portal, and File Storage.',
      code: 'LOGOUT 200',
      tone: 'warn',
    });
    entries.unshift({
      id: 'f2b',
      time: '03:30:03Z',
      actor: 'VERIFY',
      message: 'Email blocked (401). Exam Portal STILL OPEN on S8 & S9 (200). File Storage timed out (503).',
      code: '1/3 BLOCKED',
      tone: 'bad',
    });
  }
  if (stage >= 3) {
    entries.unshift({
      id: 'f3',
      time: '03:30:08Z',
      actor: 'ACTION',
      message: 'File Storage re-checked (401). Planner compared 6 responses — targeted revoke preserves 50/50.',
      code: 'PLANNED',
      tone: 'cobalt',
    });
  }
  if (stage >= 4) {
    entries.unshift({
      id: 'f4',
      time: '03:30:14Z',
      actor: 'VERIFY',
      message: 'IT-Admin-01 approved targeted revocation (sid fix). S8 & S9 blocked (401); 50/50 safe.',
      code: '3/3 SAFE',
      tone: 'ok',
    });
  }
  if (stage >= 5) {
    entries.unshift({
      id: 'f5',
      time: '03:30:22Z',
      actor: 'ALERT',
      message: 'File Storage returned 503 timeout. Incident reopened — missing reply is not a block.',
      code: '2/3 OPEN',
      tone: 'unk',
    });
  }
  return entries;
}

const CODE_INK: Record<FeedEntry['tone'], string> = {
  ok: 'text-blocked-text',
  bad: 'text-active-text',
  warn: 'text-partial-text',
  unk: 'text-unverified-text',
  cobalt: 'text-cobalt',
};

export function LiveThreatFeed({ entries }: { entries: FeedEntry[] }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="shrink-0 border-t border-border bg-[#f8f8f6]">
      <button
        type="button"
        onClick={() => setCollapsed((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-1.5 text-left transition-colors hover:bg-[#f0f0ec]"
      >
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-ink">
            Activity
          </span>
          <span className="font-mono text-[11px] text-ink-muted tabular-nums">
            {entries.length}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
          {collapsed ? (
            <>
              Expand <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Collapse <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </span>
      </button>
      {!collapsed ? (
        <div className="max-h-[160px] divide-y divide-border/70 overflow-y-auto border-t border-border/70 bg-white sm:max-h-[124px]">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-col gap-0.5 px-3 py-2 text-[12px] sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 sm:px-4 sm:py-1.5"
            >
              <div className="flex items-baseline justify-between gap-2 sm:hidden">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                    {entry.time}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-ink">
                    {entry.actor}
                  </span>
                </div>
                <span
                  className={cn(
                    'shrink-0 font-mono text-[11px] font-semibold tabular-nums',
                    CODE_INK[entry.tone]
                  )}
                >
                  {entry.code}
                </span>
              </div>
              <span className="text-[12px] leading-snug text-ink-secondary sm:hidden">
                {entry.message}
              </span>

              <div className="hidden min-w-0 flex-1 items-baseline gap-3 sm:flex">
                <span className="w-[68px] shrink-0 font-mono text-[11px] text-ink-muted tabular-nums">
                  {entry.time}
                </span>
                <span className="w-[54px] shrink-0 font-mono text-[11px] font-semibold text-ink">
                  {entry.actor}
                </span>
                <span className="truncate text-ink-secondary" title={entry.message}>
                  {entry.message}
                </span>
              </div>
              <span
                className={cn(
                  'hidden shrink-0 font-mono text-[11px] font-semibold tabular-nums sm:inline',
                  CODE_INK[entry.tone]
                )}
              >
                {entry.code}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
