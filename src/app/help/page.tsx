'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Compass,
  Home,
  Keyboard,
  Layers,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SHORTFORM_GLOSSARY } from '@/lib/scenario-guides';
import { SCENARIOS } from '@/lib/simulator';
import { cn } from '@/lib/utils';
import { TeamLogo } from '@/components/shared/TeamLogo';

const HOW_TO_STEPS = [
  {
    num: '01',
    icon: Compass,
    title: 'Start the Spotlight Tour',
    detail: 'Open Simulator or click any scenario\'s Guide → button.',
  },
  {
    num: '02',
    icon: ArrowRight,
    title: 'Step manually (Next → Next)',
    detail: 'Nothing auto-plays. Advance at your own pace and read inline codes.',
  },
  {
    num: '03',
    icon: SlidersHorizontal,
    title: 'Compare 6 containment fixes',
    detail: 'Use the right Containment Plan panel + 503 / sid switches to test tradeoffs.',
  },
  {
    num: '04',
    icon: ShieldCheck,
    title: 'Inspect proof & student receipts',
    detail: 'Check Evidence & Logs (JSON v1.0) and 50 Students for collateral impact.',
  },
];

const PAGES_GUIDE = [
  { href: '/', icon: Home, name: 'Overview', desc: 'Problem, solution, hero diagram & rule formula.' },
  { href: '/simulator?scenario=s6&tour=1', icon: Activity, name: 'Simulator', desc: 'Interactive access graph, spotlight tour & containment planner.' },
  { href: '/scenarios', icon: Layers, name: 'Scenarios (10)', desc: 'All test cases (S1–S10) with direct Guide → launchers.' },
  { href: '/metrics', icon: BarChart3, name: 'Baselines', desc: 'Strategy A vs B vs C coverage & comparison sheet.' },
  { href: '/architecture', icon: BookOpen, name: 'Architecture', desc: '4-layer design, API contract, 12 Q&As & 12 sources.' },
];

export default function HelpPage() {
  const [query, setQuery] = useState('');

  const uniqueGlossary = Array.from(
    new Map(SHORTFORM_GLOSSARY.map((item) => [item.entry.code, item.entry])).values()
  );
  const filteredGlossary = uniqueGlossary.filter((g) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return g.code.toLowerCase().includes(q) || g.meaning.toLowerCase().includes(q);
  });

  return (
    <AppShell
      topBarLeft={
        <div className="flex min-w-0 items-center gap-2 text-[12.5px] text-ink-muted">
          <span className="shrink-0 font-medium text-ink">Help</span>
          <span className="hidden text-zinc-300 sm:inline">/</span>
          <span className="hidden truncate sm:inline">Judge &amp; User Guide</span>
        </div>
      }
      topBarRight={
        <Link
          href="/simulator?scenario=s6&tour=1"
          className={cn(
            buttonVariants({ size: 'sm' }),
            'h-8 gap-1.5 rounded-[6px] bg-[#111110] px-3 text-[12px] font-medium text-white hover:bg-[#2a2a28]'
          )}
        >
          Start Tour <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6 px-4 py-6 sm:px-5 sm:py-8 lg:px-8">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">
            Help &amp; Judge Guide
          </h1>
          <p className="mt-1 text-[13px] text-ink-secondary">
            Quick overview of what AegisMesh solves, how to navigate this prototype, and every shortform code.
          </p>
        </div>

        <Tabs defaultValue="guide" className="flex flex-col gap-5">
          <div className="w-full overflow-x-auto border-b border-border">
            <TabsList variant="line" className="h-9 flex-nowrap gap-5 rounded-none border-0 bg-transparent p-0">
              <TabsTrigger
                value="guide"
                className="h-9 shrink-0 rounded-none border-0 px-0 text-[12.5px] font-medium text-ink-muted shadow-none data-active:bg-transparent data-active:font-semibold data-active:text-ink data-active:shadow-none"
              >
                How to Use
              </TabsTrigger>
              <TabsTrigger
                value="about"
                className="h-9 shrink-0 rounded-none border-0 px-0 text-[12.5px] font-medium text-ink-muted shadow-none data-active:bg-transparent data-active:font-semibold data-active:text-ink data-active:shadow-none"
              >
                About Project
              </TabsTrigger>
              <TabsTrigger
                value="glossary"
                className="h-9 shrink-0 rounded-none border-0 px-0 text-[12.5px] font-medium text-ink-muted shadow-none data-active:bg-transparent data-active:font-semibold data-active:text-ink data-active:shadow-none"
              >
                Glossary ({uniqueGlossary.length})
              </TabsTrigger>
              <TabsTrigger
                value="scenarios"
                className="h-9 shrink-0 rounded-none border-0 px-0 text-[12.5px] font-medium text-ink-muted shadow-none data-active:bg-transparent data-active:font-semibold data-active:text-ink data-active:shadow-none"
              >
                Scenarios (10)
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab 1: How to Use */}
          <TabsContent value="guide" className="mt-0 flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {HOW_TO_STEPS.map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.num}
                    className="rounded-[8px] border border-border bg-white p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold text-cobalt">
                        STEP {s.num}
                      </span>
                      <Icon className="h-4 w-4 text-ink-muted" strokeWidth={1.7} />
                    </div>
                    <h2 className="mt-1.5 text-[14px] font-semibold text-ink">
                      {s.title}
                    </h2>
                    <p className="mt-1 text-[12.5px] text-ink-secondary">
                      {s.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-[8px] border border-border bg-white p-4">
              <div className="mb-3 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-muted">
                <Keyboard className="h-3.5 w-3.5" />
                Keyboard shortcuts
              </div>
              <div className="flex flex-wrap gap-3 text-[12px] text-ink-secondary">
                <span className="flex items-center gap-1.5">
                  <kbd className="rounded-[4px] border border-border bg-[#f8f8f6] px-1.5 py-0.5 font-mono text-[11px] text-ink">→</kbd>
                  <span>Next tour step</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <kbd className="rounded-[4px] border border-border bg-[#f8f8f6] px-1.5 py-0.5 font-mono text-[11px] text-ink">←</kbd>
                  <span>Previous tour step</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <kbd className="rounded-[4px] border border-border bg-[#f8f8f6] px-1.5 py-0.5 font-mono text-[11px] text-ink">Esc</kbd>
                  <span>Close tour</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <kbd className="rounded-[4px] border border-border bg-[#f8f8f6] px-1.5 py-0.5 font-mono text-[11px] text-ink">[</kbd>
                  <kbd className="rounded-[4px] border border-border bg-[#f8f8f6] px-1.5 py-0.5 font-mono text-[11px] text-ink">]</kbd>
                  <span>Previous / next beat</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {PAGES_GUIDE.map((p) => {
                const Icon = p.icon;
                return (
                  <Link
                    key={p.href}
                    href={p.href}
                    className="flex items-start gap-2.5 rounded-[6px] border border-border bg-white p-3 transition-colors hover:border-cobalt"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" strokeWidth={1.7} />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-ink">{p.name}</div>
                      <div className="mt-0.5 text-[12px] text-ink-secondary">{p.desc}</div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </TabsContent>

          {/* Tab 2: About Project */}
          <TabsContent value="about" className="mt-0 flex flex-col gap-4">
            <div className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-[8px] border border-border bg-white md:grid-cols-2 md:divide-x md:divide-y-0">
              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-active-text">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Problem
                </div>
                <h2 className="mt-1.5 text-[15px] font-semibold text-ink">
                  Disabled account ≠ revoked session
                </h2>
                <p className="mt-1.5 text-[12.5px] leading-[1.5] text-ink-secondary">
                  Disabling a campus account stops live-checked apps like Email (401), yet local JWT apps like Exam Portal keep existing sessions active (200). Timeouts like File Storage (503) hide whether access actually ended.
                </p>
              </div>
              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-blocked-text">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Solution
                </div>
                <h2 className="mt-1.5 text-[15px] font-semibold text-ink">
                  Map, target &amp; verify every path
                </h2>
                <p className="mt-1.5 text-[12.5px] leading-[1.5] text-ink-secondary">
                  AegisMesh correlates signals (R1 or R2+R3+R4), recommends the smallest session-scoped revocation behind human approval, and runs fresh bounded checks (0/2/5/10s) so 50/50 legitimate students stay online.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-[8px] border border-partial-border bg-partial-bg p-4">
                <div className="font-mono text-[11px] font-semibold uppercase text-partial-text">
                  Round 1 · This Prototype
                </div>
                <p className="mt-1 text-[12.5px] leading-[1.5] text-ink-secondary">
                  Interactive Next.js simulation powered strictly by predefined JSON fixtures (<span className="font-mono text-[11.5px]">is_simulated: true</span>, <span className="font-mono text-[11.5px]">schema_version: &quot;1.0&quot;</span>). Zero real campus credentials, zero backend needed.
                </p>
              </div>
              <div className="rounded-[8px] border border-border bg-white p-4">
                <div className="font-mono text-[11px] font-semibold uppercase text-cobalt">
                  Round 2 · Full Build
                </div>
                <p className="mt-1 text-[12.5px] leading-[1.5] text-ink-secondary">
                  Three real FastAPI test apps, SQLite persistence, NetworkX directed access graph, independent in-memory probe client, and async 50-student test harness.
                </p>
              </div>
            </div>

            <div className="rounded-[8px] border border-border bg-white p-4 text-[12.5px] text-ink-secondary">
              <strong className="text-ink">Key security boundary:</strong> AegisMesh never logs or displays raw tokens, passwords, cookies, or session secrets — only sanitized references (<span className="font-mono text-[11.5px]">session_ref</span>, HTTP status, timestamps). Baseline metrics are labeled <em>Illustrative Simulation Output</em>.
            </div>
          </TabsContent>

          {/* Tab 3: Complete Shortform Glossary */}
          <TabsContent value="glossary" className="mt-0 flex flex-col gap-3">
            <div className="relative w-full sm:w-[260px]">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-ink-muted" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search code or meaning..."
                className="h-8 w-full rounded-[6px] bg-white pl-8 text-[12px]"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {filteredGlossary.map((g) => (
                <div
                  key={g.code}
                  className="flex items-baseline gap-2.5 rounded-[6px] border border-border bg-white px-3 py-2.5 text-[12px]"
                >
                  <span className="shrink-0 rounded-[4px] bg-[#f8f8f6] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-cobalt">
                    {g.code}
                  </span>
                  <span className="text-ink-secondary">{g.meaning}</span>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Tab 4: Scenarios Quick Map */}
          <TabsContent value="scenarios" className="mt-0">
            <div className="divide-y divide-border overflow-hidden rounded-[8px] border border-border bg-white">
              {SCENARIOS.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-mono text-[11.5px] font-semibold text-cobalt">
                        {s.code}
                      </span>
                      <span className="text-[13px] font-semibold text-ink">
                        {s.title}
                      </span>
                      <span className="rounded-[4px] border border-border px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
                        {s.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-ink-secondary">
                      {s.expected_behavior}
                    </p>
                  </div>
                  <Link
                    href={`/simulator?scenario=${s.id}&tour=1`}
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'sm' }),
                      'h-7 shrink-0 gap-1 self-start rounded-[6px] px-2.5 text-[11.5px] sm:self-auto'
                    )}
                  >
                    Guide <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div className="flex items-center gap-2.5">
            <TeamLogo size="md" />
            <div className="leading-tight">
              <div className="text-[12.5px] font-semibold text-ink">Team Encifers</div>
              <div className="font-mono text-[11px] text-ink-muted">
                AegisMesh · Dunesday 2026 · Track 1
              </div>
            </div>
          </div>
          <span className="font-mono text-[11px] text-ink-muted">
            Round 1 Simulation Prototype
          </span>
        </footer>
      </div>
    </AppShell>
  );
}
