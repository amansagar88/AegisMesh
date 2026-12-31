import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { StatusTag } from '@/components/shared/StatusBadge';
import rulesData from '@/data/rules.json';
import demoScript from '@/data/demo-script.json';
import archData from '@/data/architecture.json';
import type { RuleDef } from '@/lib/types';

const rules = rulesData as RuleDef[];

export default function HomePage() {
  return (
    <AppShell
      topBarLeft={
        <div className="flex min-w-0 items-center gap-2 text-[12.5px] text-ink-muted">
          <span className="shrink-0 font-medium text-ink">AegisMesh</span>
          <span className="hidden text-zinc-300 sm:inline">/</span>
          <span className="hidden truncate sm:inline">Dunesday 2026 · Track 1 · Round 1 Prototype</span>
        </div>
      }
      topBarRight={
        <Link
          href="/simulator"
          className={cn(
            buttonVariants({ size: 'sm' }),
            'h-8 gap-1.5 rounded-[4px] bg-[#111110] px-3 text-[12px] font-medium text-white hover:bg-[#2a2a28]'
          )}
        >
          Launch Simulator <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <div className="mx-auto flex w-full max-w-[1060px] flex-col gap-10 px-4 py-7 sm:gap-12 sm:px-5 sm:py-10 lg:px-8 lg:py-12">
        {/* Hero */}
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <h1 className="text-balance text-[34px] font-bold leading-[1.08] tracking-[-0.035em] text-ink sm:text-[42px]">
              The account is disabled. Can it still open exam records?
            </h1>
            <p className="mt-4 max-w-[58ch] text-[15px] leading-[1.6] text-ink-secondary">
              A lecturer&apos;s account starts exporting exam records from a new device. IT
              disables it, but one app still allows the old session. AegisMesh detects the
              incident, maps who depends on the service, recommends the smallest effective
              fix, and checks what actually happened while 50 students keep submitting.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/simulator?scenario=s6"
                className={cn(
                  buttonVariants(),
                  'h-10 gap-2 rounded-[4px] bg-[#111110] px-5 text-[13px] font-medium text-white hover:bg-[#2a2a28]'
                )}
              >
                Watch Threat → IT Response <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/scenarios"
                className={cn(
                  buttonVariants({ variant: 'outline' }),
                  'h-10 rounded-[4px] bg-card px-4 text-[13px] font-medium'
                )}
              >
                Explore 10 Scenarios
              </Link>
            </div>
          </div>

          {/* Crisp Mini Topology Card */}
          <div className="rounded-[4px] border border-border bg-card p-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <div className="text-[13px] font-semibold text-ink">
                  Campus Login · F17 Disabled
                </div>
                <div className="text-[12px] text-ink-muted">
                  Illustrative scenario · 50 students submitting
                </div>
              </div>
              <span className="font-mono text-[11px] text-ink-muted">T+25s</span>
            </div>
            <div className="mt-3 flex flex-col divide-y divide-zinc-100">
              <div className="flex items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-[13px] font-medium text-ink">Email</div>
                  <div className="text-[12px] text-ink-secondary">
                    Live central validation
                  </div>
                </div>
                <StatusTag tone="ok" icon>
                  401 Blocked
                </StatusTag>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-[13px] font-medium text-ink">Exam portal</div>
                  <div className="text-[12px] text-ink-secondary">
                    Local JWT · S8 &amp; S9 open
                  </div>
                </div>
                <StatusTag tone="bad" icon>
                  200 Active
                </StatusTag>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-[13px] font-medium text-ink">File storage</div>
                  <div className="text-[12px] text-ink-secondary">
                    Separate store · no fresh reply
                  </div>
                </div>
                <StatusTag tone="unk" icon>
                  503 Unverified
                </StatusTag>
              </div>
            </div>
            <div className="mt-2 border-t border-border pt-3 text-[12px] leading-[1.45] text-ink-secondary">
              The goal is not to stop every app. It is to stop prohibited access and preserve
              legitimate exam submissions.
            </div>
          </div>
        </section>

        {/* Three Apps — Hairline Editorial Strip (No Card Grid!) */}
        <section className="border-y border-border py-8">
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
            Three campus apps, three real authentication behaviors
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
            <div className="md:pr-6">
              <div className="text-[14px] font-semibold text-ink">
                Email · Live validation
              </div>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-ink-secondary">
                Checks central account or session status on every protected request (RFC 7662).
                If F17 is disabled, the existing credential is rejected immediately. If the
                status service fails, it fails closed and reports uncertainty.
              </p>
            </div>
            <div className="md:px-6">
              <div className="text-[14px] font-semibold text-ink">
                Exam portal · Local JWT
              </div>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-ink-secondary">
                Validates signature, issuer, audience, and 15-minute expiry locally, so central
                disablement alone does not stop it. The fix checks an app-side{' '}
                <span className="font-mono text-[12px]">sid</span> revoked-session list on
                every request.
              </p>
            </div>
            <div className="md:pl-6">
              <div className="text-[14px] font-semibold text-ink">
                File storage · Independent store
              </div>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-ink-secondary">
                Keeps a separate session store with a test-only failure switch returning{' '}
                <span className="font-mono text-[12px]">503</span> or timeout. An outage does
                not prove the session ended — the incident remains open.
              </p>
            </div>
          </div>
          <p className="mt-5 text-[12.5px] text-ink-muted">
            Context: During the May 2026 Canvas outage, Rutgers warned that exams and
            submissions might be interrupted. That illustrates the cost of downtime; our
            fictional account incident has a different technical cause.
          </p>
        </section>

        {/* Explainable Detection Rules */}
        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
              Explainable detection rules (R1–R4)
            </h2>
            <span className="text-[12px] text-ink-secondary">
              High-risk incident = R1 or correlated R2 + R3 + R4
            </span>
          </div>
          <div className="mt-4 overflow-hidden rounded-[4px] border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-zinc-50 hover:bg-zinc-50">
                  <TableHead className="w-[56px] text-[11px]">Rule</TableHead>
                  <TableHead className="w-[145px] text-[11px]">Name</TableHead>
                  <TableHead className="text-[11px]">Implementation</TableHead>
                  <TableHead className="w-[155px] text-[11px]">Lecturer</TableHead>
                  <TableHead className="w-[175px] text-[11px]">Officer</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((r) => (
                  <TableRow key={r.id} className="text-[12.5px]">
                    <TableCell className="font-mono font-semibold text-cobalt">{r.id}</TableCell>
                    <TableCell className="font-medium text-ink">{r.name}</TableCell>
                    <TableCell className="text-ink-secondary">{r.description}</TableCell>
                    <TableCell className="font-mono text-[11.5px] text-ink-secondary">
                      {r.lecturer_threshold}
                    </TableCell>
                    <TableCell className="font-mono text-[11.5px] text-ink-muted">
                      {r.officer_threshold}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p className="mt-2.5 text-[12px] text-ink-muted">
            Thresholds are experimental, not universal. Do not add overlapping anomalies as
            independent probabilities. Human approval is always required for containment.
          </p>
        </section>

        {/* 5-Beat 90-Second Demo Strip */}
        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
              The 90-second demo
            </h2>
            <Link
              href="/simulator?scenario=s6&beat=1"
              className="text-[12.5px] font-medium text-cobalt hover:underline"
            >
              Start interactive walkthrough →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {demoScript.map((beat) => (
              <Link
                key={beat.number}
                href={`/simulator?scenario=s6&beat=${beat.number}`}
                className="flex flex-col gap-1.5 rounded-[4px] border border-border bg-card p-3.5 transition-colors hover:border-cobalt"
              >
                <span className="font-mono text-[11px] font-semibold text-cobalt tabular-nums">
                  {beat.window}
                </span>
                <span className="text-[13px] font-semibold leading-[1.3] text-ink">
                  {beat.title}
                </span>
                <span className="text-[12px] leading-[1.4] text-ink-secondary">
                  {beat.summary}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Round 1 vs Final Round + Judging Weights */}
        <section className="grid grid-cols-1 gap-8 border-t border-border pt-8 lg:grid-cols-2">
          <div>
            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">
              Round 1 simulation → Final round build
            </h2>
            <dl className="mt-4 divide-y divide-border text-[13px]">
              <div className="py-3">
                <dt className="font-semibold text-ink">Now · Round 1 Prototype</dt>
                <dd className="mt-1 text-ink-secondary">
                  Static Next.js website and interactive cockpit driven by typed JSON fixtures
                  matching pages 6 and 13, verifying all 10 scenarios and failure states.
                </dd>
              </div>
              <div className="py-3">
                <dt className="font-semibold text-ink">Next · Final Round Submission</dt>
                <dd className="mt-1 text-ink-secondary">
                  Three real FastAPI test apps with SQLite persistence, NetworkX directed
                  access graph, independent in-memory probe client, and async 50-student test
                  harness.
                </dd>
              </div>
            </dl>
          </div>
          <div>
            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">
              Track 1 judging criteria
            </h2>
            <div className="mt-4 flex flex-col gap-2.5">
              {archData.judging_weights.map((w) => (
                <div key={w.label} className="flex items-start gap-3 text-[12.5px]">
                  <span className="w-[40px] shrink-0 font-mono text-[12px] font-semibold tabular-nums text-ink">
                    {w.pct}%
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-ink">{w.label}</span>
                    <span className="text-ink-secondary"> — {w.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <footer className="border-t border-border pt-6 text-[12px] text-ink-muted">
          AegisMesh · Dunesday 2026 / Project Doomsday / Track 1 · Team Brief V2 (31 Dec 2026)
          · Simulated data only; no real campus credentials or records.
        </footer>
      </div>
    </AppShell>
  );
}
