'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { getScenarioById } from '@/lib/simulator';
import { cn } from '@/lib/utils';
import type { SimulatorState } from '@/lib/types';

interface ScriptPanelProps {
  state: SimulatorState;
  onSelectBeat: (beat: number) => void;
}

export function ScriptPanel({ state, onSelectBeat }: ScriptPanelProps) {
  const scenario = getScenarioById(state.scenario_id);
  const canPrev = state.current_beat > 1;
  const canNext = state.current_beat < scenario.beats.length;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-border bg-card px-4 py-2.5">
        <div>
          <h3 className="text-[13.5px] font-semibold text-ink">
            {scenario.id === 's6'
              ? '90-Second Demo Steps'
              : `${scenario.code} · ${scenario.title}`}
          </h3>
          <p className="mt-0.5 text-[11.5px] text-ink-muted">
            Manual step-by-step control · click any step or use Back / Next.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!canPrev}
            onClick={() => canPrev && onSelectBeat(state.current_beat - 1)}
            className="h-7 gap-1 rounded-[6px] px-2.5 text-[12px]"
          >
            <ArrowLeft className="h-3 w-3" />
            Back
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!canNext}
            onClick={() => canNext && onSelectBeat(state.current_beat + 1)}
            className="h-7 gap-1 rounded-[6px] bg-[#111110] px-2.5 text-[12px] text-white hover:bg-[#2a2a28]"
          >
            Next
            <ArrowRight className="h-3 w-3" />
          </Button>
          {scenario.id === 's6' ? (
            <Link
              href="/simulator?scenario=s8"
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'sm' }),
                'ml-1 h-7 gap-1 rounded-[6px] text-[12px] text-cobalt hover:bg-cobalt-soft hover:text-cobalt'
              )}
            >
              S8 <ArrowRight className="h-3 w-3" />
            </Link>
          ) : null}
        </div>
      </div>

      <div className="divide-y divide-border overflow-hidden rounded-[6px] border border-border bg-card">
        {scenario.beats.map((beat) => {
          const active = state.current_beat === beat.number;
          return (
            <button
              key={beat.number}
              type="button"
              onClick={() => onSelectBeat(beat.number)}
              className={cn(
                'flex w-full items-baseline gap-3 px-4 py-2.5 text-left transition-colors',
                active ? 'bg-cobalt-soft/70' : 'hover:bg-[#f8f8f6]'
              )}
            >
              <span
                className={cn(
                  'w-[58px] shrink-0 font-mono text-[11px] font-semibold tabular-nums',
                  active ? 'text-cobalt' : 'text-ink-muted'
                )}
              >
                {beat.window}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-ink">
                  {beat.title}
                </span>
                <span className="mt-0.5 block text-[12px] text-ink-secondary">
                  {beat.talking_point}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
