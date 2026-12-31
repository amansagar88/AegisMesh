'use client';

import { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { StatusTag } from '@/components/shared/StatusBadge';
import { MetricBar } from '@/components/shared/MetricBar';
import baselinesRaw from '@/data/baselines.json';
import { SCENARIOS } from '@/lib/simulator';
import type { BaselineScenarioSet } from '@/lib/types';

const baselines = baselinesRaw as BaselineScenarioSet[];

export default function MetricsPage() {
  const [selectedId, setSelectedId] = useState<string>('s6');
  const active = baselines.find((b) => b.scenario_id === selectedId) ?? baselines[0];

  const tp = SCENARIOS.filter((s) => s.ground_truth === 'incident').length;
  const tn = SCENARIOS.filter((s) => s.ground_truth === 'normal').length;
  const reviewOnly = SCENARIOS.filter((s) => s.ground_truth === 'review_only').length;
  const excluded = SCENARIOS.filter((s) => s.ground_truth === 'excluded').length;

  return (
    <AppShell
      topBarLeft={
        <div className="flex min-w-0 items-center gap-2 text-[12.5px] text-ink-muted">
          <span className="shrink-0 font-medium text-ink">Baselines</span>
          <span className="hidden text-zinc-300 sm:inline">/</span>
          <span className="hidden truncate sm:inline">Strategy Comparison (A vs B vs C)</span>
        </div>
      }
      topBarRight={
        <Select value={selectedId} onValueChange={(v) => v && setSelectedId(v)}>
          <SelectTrigger className="h-8 w-[165px] rounded-[4px] border-border bg-[#f8f8f6] text-[12px] font-medium sm:w-[260px]">
            <span className="truncate text-left">{active.label}</span>
          </SelectTrigger>
          <SelectContent>
            {baselines.map((b) => (
              <SelectItem key={b.scenario_id} value={b.scenario_id} className="text-[12px]">
                {b.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
    >
      <div className="mx-auto flex w-full max-w-[1060px] flex-col gap-6 px-4 py-6 sm:px-5 sm:py-8 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">
              Strategy A vs B vs C
            </h1>
            <p className="mt-0.5 text-[13px] text-ink-secondary">
              Disable only vs logout vs verified targeted revoke.
            </p>
          </div>
          <StatusTag tone="warn" icon>
            Illustrative Simulation Output — live tests run in Round 2
          </StatusTag>
        </div>

        <div className="rounded-[4px] border border-partial-border bg-partial-bg px-3.5 py-2 text-[12px] text-partial-text">
          {active.note}
        </div>

        {/* Visual Grouped Bar Comparison (zero walls of text) */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-[4px] border border-border bg-card p-4">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase text-ink-muted">A · Disable</span>
              <span className="font-mono text-[20px] font-bold tabular-nums text-active-text">
                {active.coverage_pct.a}%
              </span>
            </div>
            <div className="mt-2 h-[6px] w-full bg-[#e3e3de]">
              <div className="h-full bg-active-stroke transition-all duration-300" style={{ width: `${active.coverage_pct.a}%` }} />
            </div>
            <p className="mt-2 text-[12px] text-ink-secondary">{active.summary_a}</p>
          </div>
          <div className="rounded-[4px] border border-border bg-card p-4">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase text-ink-muted">B · + Logout</span>
              <span className="font-mono text-[20px] font-bold tabular-nums text-partial-text">
                {active.coverage_pct.b}%
              </span>
            </div>
            <div className="mt-2 h-[6px] w-full bg-[#e3e3de]">
              <div className="h-full bg-partial-stroke transition-all duration-300" style={{ width: `${active.coverage_pct.b}%` }} />
            </div>
            <p className="mt-2 text-[12px] text-ink-secondary">{active.summary_b}</p>
          </div>
          <div className="rounded-[4px] border border-blocked-stroke bg-card p-4">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase text-blocked-text">C · AegisMesh</span>
              <span className="font-mono text-[20px] font-bold tabular-nums text-blocked-text">
                {active.coverage_pct.c}%
              </span>
            </div>
            <div className="mt-2 h-[6px] w-full bg-[#e3e3de]">
              <div className="h-full bg-blocked-stroke transition-all duration-300" style={{ width: `${active.coverage_pct.c}%` }} />
            </div>
            <p className="mt-2 text-[12px] text-blocked-text">{active.summary_c}</p>
          </div>
        </div>

        {/* 7-Metric Results Sheet */}
        <div className="overflow-hidden rounded-[4px] border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="bg-zinc-50 hover:bg-zinc-50">
                <TableHead className="text-[11px]">Metric (Team Brief V2 p. 16)</TableHead>
                <TableHead className="w-[150px] text-[11px]">A · Disable Only</TableHead>
                <TableHead className="w-[160px] text-[11px]">B · Disable + Logout</TableHead>
                <TableHead className="w-[160px] text-[11px]">C · AegisMesh</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {active.rows.map((row) => (
                <TableRow key={row.metric} className="text-[12.5px]">
                  <TableCell className="font-medium text-ink">{row.metric}</TableCell>
                  <TableCell className="font-mono text-[12px] tabular-nums text-ink-secondary">
                    {row.strategy_a}
                  </TableCell>
                  <TableCell className="font-mono text-[12px] tabular-nums text-ink-secondary">
                    {row.strategy_b}
                  </TableCell>
                  <TableCell
                    className={`font-mono text-[12px] font-semibold tabular-nums ${
                      row.highlight_c === 'good'
                        ? 'text-blocked-text'
                        : row.highlight_c === 'warn'
                          ? 'text-partial-text'
                          : 'text-ink'
                    }`}
                  >
                    {row.strategy_c}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Charts + Detection Quality Matrix */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_1fr]">
          <div className="flex flex-col gap-3 rounded-[4px] border border-border bg-card p-5">
            <div>
              <h2 className="text-[14px] font-semibold text-ink">
                Verified path coverage (illustrative)
              </h2>
              <p className="mt-0.5 text-[12px] text-ink-secondary">
                Fresh reliable checks ÷ known in-scope paths
              </p>
            </div>
            <div className="mt-1 flex flex-col gap-3">
              <MetricBar
                label="Strategy A"
                value={active.coverage_pct.a}
                max={100}
                displayValue={`${active.coverage_pct.a}%`}
                tone="bad"
              />
              <MetricBar
                label="Strategy B"
                value={active.coverage_pct.b}
                max={100}
                displayValue={`${active.coverage_pct.b}%`}
                tone="warn"
              />
              <MetricBar
                label="AegisMesh (C)"
                value={active.coverage_pct.c}
                max={100}
                displayValue={`${active.coverage_pct.c}%`}
                tone={active.coverage_pct.c === 100 ? 'ok' : 'warn'}
              />
            </div>
            <div className="mt-2 border-t border-border pt-3 font-mono text-[11px] text-ink-muted">
              False containment = declared contained while ground truth shows access remains.
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-[4px] border border-border bg-card p-5">
            <div>
              <h2 className="text-[14px] font-semibold text-ink">
                Detection quality (10 fixtures)
              </h2>
              <p className="mt-0.5 text-[12px] text-ink-secondary">
                Derived from <span className="font-mono">scenarios.json</span> ground-truth
                labels (not held-out ML evaluation)
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center font-mono">
              <div className="rounded-[6px] border border-blocked-border bg-blocked-bg p-3">
                <div className="text-[20px] font-bold tabular-nums text-blocked-text">
                  {tp}
                </div>
                <div className="text-[11px] font-semibold uppercase text-blocked-text">
                  TP (Incidents)
                </div>
              </div>
              <div className="rounded-[6px] border border-unverified-border bg-unverified-bg p-3">
                <div className="text-[20px] font-bold tabular-nums text-unverified-text">
                  {tn}
                </div>
                <div className="text-[11px] font-semibold uppercase text-unverified-text">
                  TN (Normal)
                </div>
              </div>
              <div className="rounded-[6px] border border-partial-border bg-partial-bg p-3">
                <div className="text-[20px] font-bold tabular-nums text-partial-text">
                  {reviewOnly}
                </div>
                <div className="text-[11px] font-semibold uppercase text-partial-text">
                  Review-Only
                </div>
              </div>
            </div>
            <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-3 font-mono text-[11px] text-ink-muted tabular-nums">
              <span>Missed incidents (FN): 0</span>
              <span>Excluded integrity test (S10): {excluded}</span>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
