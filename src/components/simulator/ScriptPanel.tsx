'use client';

import Link from 'next/link';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { getScenarioById } from '@/lib/simulator';
import { cn } from '@/lib/utils';
import type { SimulatorState } from '@/lib/types';

interface ScriptPanelProps {
  state: SimulatorState;
  autoPlaying: boolean;
  onSelectBeat: (beat: number) => void;
  onToggleAutoPlay: () => void;
}

export function ScriptPanel({
  state,
  autoPlaying,
  onSelectBeat,
  onToggleAutoPlay,
}: ScriptPanelProps) {
  const scenario = getScenarioById(state.scenario_id);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-border bg-card px-4 py-3">
        <div>
          <h3 className="text-[13.5px] font-semibold text-ink">
            {scenario.id === 's6'
              ? '90-Second Demo Script (Team Brief V2 p. 17)'
              : `${scenario.code} · ${scenario.title} Walkthrough`}
          </h3>
          <p className="mt-0.5 text-[11.5px] text-ink-secondary">
            {scenario.teaching_point}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleAutoPlay}
            className="h-8 gap-1.5 rounded-[6px] text-[12px]"
          >
            {autoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {autoPlaying ? 'Pause' : 'Auto-Play'}
          </Button>
          {scenario.id === 's6' ? (
            <Link
              href="/simulator?scenario=s8"
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'sm' }),
                'h-8 gap-1 rounded-[6px] text-[12px] text-cobalt hover:bg-cobalt-soft hover:text-cobalt'
              )}
            >
              Open standalone S8 <ArrowRight className="h-3 w-3" />
            </Link>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {scenario.beats.map((beat) => {
          const active = state.current_beat === beat.number;
          return (
            <button
              key={beat.number}
              type="button"
              onClick={() => onSelectBeat(beat.number)}
              className={cn(
                'flex w-full items-start gap-3 rounded-[4px] border p-3.5 text-left transition-colors',
                active
                  ? 'border-cobalt bg-cobalt-soft/70'
                  : 'border-border bg-card hover:border-zinc-400'
              )}
            >
              <span
                className={cn(
                  'shrink-0 rounded-[4px] border px-2 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums',
                  active
                    ? 'border-cobalt bg-cobalt text-white'
                    : 'border-border bg-zinc-50 text-ink-secondary'
                )}
              >
                {beat.window}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-ink">
                  {beat.title}
                </span>
                <span className="mt-1 block text-[12px] leading-[1.45] text-ink-secondary">
                  {beat.summary}
                </span>
                <span className="mt-1.5 block border-t border-border/80 pt-1.5 text-[11.5px] italic text-ink-muted">
                  Presenter cue: {beat.talking_point}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
