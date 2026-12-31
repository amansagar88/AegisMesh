'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusTag } from '@/components/shared/StatusBadge';
import { SCENARIOS } from '@/lib/simulator';
import type { ScenarioCategory } from '@/lib/types';

type Filter = 'All' | ScenarioCategory;

export default function ScenariosPage() {
  const [filter, setFilter] = useState<Filter>('All');
  const [matrixChecked, setMatrixChecked] = useState(false);

  const visible =
    filter === 'All' ? SCENARIOS : SCENARIOS.filter((s) => s.category === filter);

  return (
    <AppShell
      topBarLeft={
        <div className="flex min-w-0 items-center gap-2 text-[12.5px] text-ink-muted">
          <span className="shrink-0 font-medium text-ink">Scenarios</span>
          <span className="hidden text-zinc-300 sm:inline">/</span>
          <span className="hidden truncate sm:inline">Controlled Test Matrix (Team Brief V2 p. 15)</span>
        </div>
      }
      topBarRight={
        <Button
          type="button"
          size="sm"
          onClick={() => setMatrixChecked((v) => !v)}
          className="h-8 shrink-0 gap-1.5 rounded-[4px] bg-[#111110] px-2.5 text-[12px] font-medium text-white hover:bg-[#2a2a28] sm:px-3"
        >
          <PlayCircle className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">
            {matrixChecked ? 'Hide Fixture Checks' : 'Run Simulated Matrix Check'}
          </span>
          <span className="sm:hidden">{matrixChecked ? 'Hide' : 'Check'}</span>
        </Button>
      }
    >
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-5 px-4 py-6 sm:px-5 sm:py-8 lg:px-8">
        <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">
              Ten scenarios to run
            </h1>
            <p className="mt-1 max-w-[66ch] text-[13.5px] text-ink-secondary">
              Reset to the same state before each comparison. In Round 2, an independent
              async test script serves as ground truth rather than the dashboard itself.
            </p>
          </div>
          <div className="w-full overflow-x-auto sm:w-auto">
            <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
              <TabsList className="h-8 flex-nowrap rounded-[4px] border border-[#e0e0dc] bg-[#ebebea] p-0.5">
                {(['All', 'Baseline', 'Detection', 'Containment', 'Failure Mode'] as const).map(
                  (cat) => (
                    <TabsTrigger
                      key={cat}
                      value={cat}
                      className="h-7 shrink-0 rounded-[2px] px-2.5 text-[11.5px]"
                    >
                      {cat}
                    </TabsTrigger>
                  )
                )}
              </TabsList>
            </Tabs>
          </div>
        </div>

        {matrixChecked ? (
          <div className="rounded-[6px] border border-partial-border bg-partial-bg px-3.5 py-2.5 text-[12.5px] text-partial-text">
            <strong>Simulated Fixtures — Not Live Test Harness:</strong> Showing expected
            fixture states defined in <span className="font-mono">src/data/scenarios.json</span>.
            Actual HTTP measurements require the Round 2 FastAPI apps.
          </div>
        ) : null}

        <div className="overflow-hidden rounded-[4px] border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="bg-zinc-50 hover:bg-zinc-50">
                <TableHead className="w-[52px] text-[11px]">ID</TableHead>
                <TableHead className="w-[180px] text-[11px]">Scenario</TableHead>
                <TableHead className="w-[96px] text-[11px]">Category</TableHead>
                <TableHead className="w-[94px] text-[11px]">Rules</TableHead>
                <TableHead className="w-[96px] text-[11px]">Label</TableHead>
                <TableHead className="text-[11px]">Expected Behavior</TableHead>
                {matrixChecked ? (
                  <TableHead className="w-[82px] text-[11px]">Fixture</TableHead>
                ) : null}
                <TableHead className="w-[88px] text-right text-[11px]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((s) => {
                const labelTone =
                  s.ground_truth === 'incident'
                    ? 'bad'
                    : s.ground_truth === 'review_only'
                      ? 'warn'
                      : s.ground_truth === 'excluded'
                        ? 'unk'
                        : 'ok';
                return (
                  <TableRow key={s.id} className="text-[12.5px]">
                    <TableCell className="font-mono font-semibold text-cobalt">
                      {s.code}
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-ink">{s.title}</div>
                      <div className="font-mono text-[11px] text-ink-muted">
                        {s.actor_id} · {s.devices.join(', ')} ·{' '}
                        {s.sessions.map((x) => x.session_ref).join('+')}
                      </div>
                    </TableCell>
                    <TableCell className="text-[12px] text-ink-secondary">
                      {s.category}
                    </TableCell>
                    <TableCell className="font-mono text-[11px] text-ink-secondary">
                      {s.rules_triggered.length > 0 ? s.rules_triggered.join(' + ') : 'None'}
                    </TableCell>
                    <TableCell>
                      <StatusTag tone={labelTone}>{s.ground_truth}</StatusTag>
                    </TableCell>
                    <TableCell className="max-w-[260px] text-[12px] text-ink-secondary">
                      {s.expected_behavior}
                    </TableCell>
                    {matrixChecked ? (
                      <TableCell>
                        <StatusTag tone="ok">Loaded</StatusTag>
                      </TableCell>
                    ) : null}
                    <TableCell className="text-right">
                      <Link
                        href={`/simulator?scenario=${s.id}`}
                        className={cn(
                          buttonVariants({ variant: 'outline', size: 'sm' }),
                          'h-7 gap-1 rounded-[5px] px-2.5 text-[11.5px]'
                        )}
                      >
                        Run <ArrowRight className="h-3 w-3" />
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </AppShell>
  );
}
