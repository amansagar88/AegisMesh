import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Database,
  KeyRound,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { TeamLogo } from '@/components/shared/TeamLogo';

const VISUAL_STEPS = [
  { beat: 1, num: '1', label: 'Alert', metric: '120 MB', tone: 'bad' as const },
  { beat: 2, num: '2', label: 'Gap', metric: '200 Open', tone: 'warn' as const },
  { beat: 3, num: '3', label: 'Plan', metric: '6 Fixes', tone: 'cobalt' as const },
  { beat: 4, num: '4', label: 'Safe', metric: '3/3 401', tone: 'ok' as const },
  { beat: 5, num: '5', label: '503', metric: 'Reopen', tone: 'unk' as const },
];

const STEP_BAR: Record<string, string> = {
  bad: 'bg-active-stroke',
  warn: 'bg-partial-stroke',
  cobalt: 'bg-cobalt',
  ok: 'bg-blocked-stroke',
  unk: 'bg-unverified-stroke',
};

export default function HomePage() {
  return (
    <AppShell
      topBarLeft={
        <div className="flex min-w-0 items-center gap-2 text-[12.5px] text-ink-muted">
          <span className="shrink-0 font-medium text-ink">AegisMesh</span>
          <span className="hidden text-zinc-300 sm:inline">/</span>
          <span className="hidden truncate sm:inline">Round 1 Prototype</span>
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
          Start Guide <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <div className="mx-auto flex w-full max-w-[1060px] flex-col gap-10 px-4 py-8 sm:px-5 sm:py-10 lg:px-8">
        {/* Hero — big visual schematic, minimal words */}
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <h1 className="text-balance text-[32px] font-bold leading-[1.06] tracking-[-0.035em] text-ink sm:text-[42px]">
              Disabled account. Open exam records.
            </h1>
            <p className="mt-3 max-w-[38ch] text-[15px] leading-[1.45] text-ink-secondary">
              Interactive step-by-step guide to closing residual sessions while 50/50 students stay online.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/simulator?scenario=s6&tour=1"
                className={cn(
                  buttonVariants(),
                  'h-10 gap-2 rounded-[6px] bg-[#111110] px-5 text-[13px] font-medium text-white hover:bg-[#2a2a28]'
                )}
              >
                Start Guided Tour <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/scenarios"
                className={cn(
                  buttonVariants({ variant: 'outline' }),
                  'h-10 rounded-[6px] bg-card px-4 text-[13px] font-medium'
                )}
              >
                10 Scenarios
              </Link>
            </div>
            <div className="mt-6 inline-flex items-center gap-3.5 rounded-[8px] border border-border bg-white px-3.5 py-2.5">
              <TeamLogo size="lg" />
              <div className="leading-tight">
                <div className="text-[11px] font-mono font-medium uppercase tracking-[0.04em] text-ink-muted">
                  Built by
                </div>
                <div className="text-[16px] font-bold tracking-[-0.02em] text-ink">
                  Team Encifers
                </div>
                <div className="font-mono text-[11px] text-ink-secondary">
                  Dunesday 2026 · Track 1
                </div>
              </div>
            </div>
          </div>

          {/* Crisp Inline Hero Access-Flow Schematic SVG */}
          <div className="overflow-hidden rounded-[8px] border border-border bg-white p-3 sm:p-4">
            <svg
              viewBox="0 0 460 228"
              className="h-auto w-full"
              role="img"
              aria-label="F17 disabled leads to Email 401 blocked, Exam Portal 200 active, File Storage 503 unverified, while 50 students keep submitting 50/50"
            >
              <defs>
                <marker id="h-ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill="#0e7a51" />
                </marker>
                <marker id="h-bad" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill="#c4281d" />
                </marker>
                <marker id="h-unk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill="#636b78" />
                </marker>
              </defs>

              {/* Edges */}
              <path d="M 118 68 C 165 68, 175 34, 212 34" fill="none" stroke="#0e7a51" strokeWidth="1.6" markerEnd="url(#h-ok)" />
              <path d="M 118 82 L 212 82" fill="none" stroke="#c4281d" strokeWidth="2.2" strokeDasharray="6 4" className="edge-leak-flow" markerEnd="url(#h-bad)" />
              <path d="M 118 96 C 165 96, 175 130, 212 130" fill="none" stroke="#636b78" strokeWidth="1.6" strokeDasharray="5 4" markerEnd="url(#h-unk)" />
              <path d="M 358 82 L 388 82" fill="none" stroke="#c4281d" strokeWidth="2" markerEnd="url(#h-bad)" />

              {/* Isolated Student Path */}
              <line x1="12" y1="168" x2="448" y2="168" stroke="#e3e3de" strokeWidth="1" />
              <path d="M 148 198 L 320 198" fill="none" stroke="#0e7a51" strokeWidth="1.8" markerEnd="url(#h-ok)" />

              {/* Actor Node */}
              <rect x="12" y="56" width="106" height="52" rx="6" fill="#ffffff" stroke="#c4281d" strokeWidth="1.3" />
              <text x="24" y="79" fontSize="12" fontWeight="600" fill="#111110" fontFamily="var(--font-ibm-plex-sans)">Faculty F17</text>
              <text x="24" y="96" fontSize="10.5" fontWeight="600" fill="#a31c13" fontFamily="var(--font-ibm-plex-mono)">DISABLED</text>

              {/* Email */}
              <rect x="214" y="14" width="144" height="40" rx="6" fill="#ffffff" stroke="#b9c9c2" strokeWidth="1.2" />
              <text x="226" y="38" fontSize="12" fontWeight="600" fill="#111110" fontFamily="var(--font-ibm-plex-sans)">Email</text>
              <text x="346" y="38" fontSize="11" fontWeight="600" fill="#0a5c3d" textAnchor="end" fontFamily="var(--font-ibm-plex-mono)">401</text>

              {/* Exam Portal */}
              <rect x="214" y="62" width="144" height="40" rx="6" fill="#faf4f3" stroke="#c4281d" strokeWidth="1.5" />
              <text x="226" y="86" fontSize="12" fontWeight="600" fill="#111110" fontFamily="var(--font-ibm-plex-sans)">Exam Portal</text>
              <text x="346" y="86" fontSize="11" fontWeight="600" fill="#a31c13" textAnchor="end" fontFamily="var(--font-ibm-plex-mono)">200</text>

              {/* Gap badge */}
              <rect x="390" y="68" width="58" height="28" rx="4" fill="#c4281d" />
              <text x="419" y="86" fontSize="10.5" fontWeight="600" fill="#ffffff" textAnchor="middle" fontFamily="var(--font-ibm-plex-mono)">GAP</text>

              {/* File Storage */}
              <rect x="214" y="110" width="144" height="40" rx="6" fill="#f8f8f6" stroke="#636b78" strokeWidth="1.2" strokeDasharray="4 3" />
              <text x="226" y="134" fontSize="12" fontWeight="600" fill="#111110" fontFamily="var(--font-ibm-plex-sans)">Storage</text>
              <text x="346" y="134" fontSize="11" fontWeight="600" fill="#3d434f" textAnchor="end" fontFamily="var(--font-ibm-plex-mono)">503</text>

              {/* Students Isolated */}
              <rect x="12" y="180" width="136" height="36" rx="6" fill="#ffffff" stroke="#b9c9c2" strokeWidth="1.2" />
              <text x="24" y="202" fontSize="12" fontWeight="600" fill="#111110" fontFamily="var(--font-ibm-plex-sans)">50 Students</text>
              <text x="136" y="202" fontSize="11" fontWeight="600" fill="#0a5c3d" textAnchor="end" fontFamily="var(--font-ibm-plex-mono)">50/50</text>

              <rect x="322" y="180" width="126" height="36" rx="6" fill="#f3f8f6" stroke="#0e7a51" strokeWidth="1.2" />
              <text x="385" y="202" fontSize="11.5" fontWeight="600" fill="#0a5c3d" textAnchor="middle" fontFamily="var(--font-ibm-plex-mono)">SUBMIT SAFE</text>
            </svg>
          </div>
        </section>

        {/* Problem / Solution — ultra-concise 2-column hairline strip */}
        <section
          aria-label="Problem and solution"
          className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-[8px] border border-border bg-white md:grid-cols-2 md:divide-x md:divide-y-0"
        >
          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-active-text">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              Problem
            </div>
            <h2 className="mt-1.5 text-[15px] font-semibold tracking-[-0.015em] text-ink">
              Disabling an account doesn&apos;t stop every session.
            </h2>
            <ul className="mt-2 space-y-1.5 text-[12.5px] leading-[1.45] text-ink-secondary">
              <li>
                • <strong className="font-medium text-ink">Exam Portal (200):</strong> local JWT tokens keep old sessions open after disablement.
              </li>
              <li>
                • <strong className="font-medium text-ink">File Storage (503):</strong> timeouts hide access without proving revocation.
              </li>
            </ul>
          </div>

          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-blocked-text">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              Solution
            </div>
            <h2 className="mt-1.5 text-[15px] font-semibold tracking-[-0.015em] text-ink">
              AegisMesh maps, targets, and verifies every app.
            </h2>
            <ul className="mt-2 space-y-1.5 text-[12.5px] leading-[1.45] text-ink-secondary">
              <li>
                • <strong className="font-medium text-ink">Smallest fix:</strong> correlates <span className="font-mono text-[11.5px]">R1</span> or <span className="font-mono text-[11.5px]">R2+R3+R4</span>, revokes only bad sessions.
              </li>
              <li>
                • <strong className="font-medium text-ink">Live proof:</strong> retries at <span className="font-mono text-[11.5px]">0/2/5/10s</span> while keeping <strong className="font-medium text-blocked-text">50/50</strong> students online.
              </li>
            </ul>
          </div>
        </section>

        {/* Visual 5-Step Guided Timeline */}
        <section>
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-ink">
              5-step guided flow
            </h2>
            <Link
              href="/simulator?scenario=s6&tour=1"
              className="font-mono text-[11px] font-semibold text-cobalt hover:underline"
            >
              Launch interactive →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {VISUAL_STEPS.map((s) => (
              <Link
                key={s.beat}
                href={`/simulator?scenario=s6&beat=${s.beat}&tour=1`}
                className="group overflow-hidden rounded-[6px] border border-border bg-white transition-colors hover:border-cobalt"
              >
                <div className={cn('h-[3px] w-full', STEP_BAR[s.tone])} />
                <div className="flex items-baseline justify-between gap-2 px-3 py-2.5">
                  <span className="text-[13px] font-semibold text-ink">
                    {s.num}. {s.label}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                    {s.metric}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Visual R1–R4 Detection Formula + Threshold Bars */}
        <section className="rounded-[8px] border border-border bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <span className="flex items-center gap-1.5 text-[14px] font-semibold text-ink">
              <ShieldAlert className="h-4 w-4 text-active-stroke" strokeWidth={1.8} />
              Detection formula
            </span>
            <span className="font-mono text-[11px] text-ink-muted">
              5-min window · human approval required
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[12px]">
            <span className="rounded-[6px] border border-active-border bg-active-bg px-2.5 py-1 font-semibold text-active-text">
              R1 Policy
            </span>
            <span className="text-ink-muted">OR</span>
            <span className="rounded-[6px] border border-cobalt-border bg-cobalt-soft px-2.5 py-1 font-semibold text-cobalt">
              R2 Unseen Device
            </span>
            <span className="text-ink-muted">+</span>
            <span className="rounded-[6px] border border-cobalt-border bg-cobalt-soft px-2.5 py-1 font-semibold text-cobalt">
              R3 Classes
            </span>
            <span className="text-ink-muted">+</span>
            <span className="rounded-[6px] border border-cobalt-border bg-cobalt-soft px-2.5 py-1 font-semibold text-cobalt">
              R4 Volume
            </span>
            <ArrowRight className="mx-1 h-3.5 w-3.5 text-ink-muted" />
            <span className="rounded-[6px] bg-[#111110] px-2.5 py-1 font-semibold text-white">
              HIGH RISK
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between font-mono text-[11.5px]">
                <span className="text-ink-secondary">R3 · Distinct classes (F17 vs baseline)</span>
                <span className="font-semibold text-active-text tabular-nums">4 / 3</span>
              </div>
              <div className="relative h-[6px] w-full bg-[#e3e3de]">
                <div className="h-full w-full bg-active-stroke" />
                <div className="absolute top-[-2px] left-[75%] h-[10px] w-[2px] bg-[#111110]" title="Lecturer limit: 3" />
              </div>
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between font-mono text-[11.5px]">
                <span className="text-ink-secondary">R4 · Export volume (F17 vs baseline)</span>
                <span className="font-semibold text-active-text tabular-nums">120 / 100 MB</span>
              </div>
              <div className="relative h-[6px] w-full bg-[#e3e3de]">
                <div className="h-full w-full bg-active-stroke" />
                <div className="absolute top-[-2px] left-[83%] h-[10px] w-[2px] bg-[#111110]" title="Lecturer limit: 100 MB" />
              </div>
            </div>
          </div>
        </section>

        {/* Compact Icon Legend Strip */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="flex items-center gap-2 rounded-[6px] border border-border bg-white px-3 py-2 text-[12px]">
            <Mail className="h-3.5 w-3.5 shrink-0 text-blocked-stroke" />
            <span className="font-medium text-ink">Email</span>
            <span className="ml-auto font-mono text-[11px] text-blocked-text">401</span>
          </div>
          <div className="flex items-center gap-2 rounded-[6px] border border-border bg-white px-3 py-2 text-[12px]">
            <KeyRound className="h-3.5 w-3.5 shrink-0 text-active-stroke" />
            <span className="font-medium text-ink">Exam</span>
            <span className="ml-auto font-mono text-[11px] text-active-text">JWT</span>
          </div>
          <div className="flex items-center gap-2 rounded-[6px] border border-border bg-white px-3 py-2 text-[12px]">
            <Database className="h-3.5 w-3.5 shrink-0 text-unverified-stroke" />
            <span className="font-medium text-ink">Storage</span>
            <span className="ml-auto font-mono text-[11px] text-unverified-text">503</span>
          </div>
          <div className="flex items-center gap-2 rounded-[6px] border border-border bg-white px-3 py-2 text-[12px]">
            <Users className="h-3.5 w-3.5 shrink-0 text-blocked-stroke" />
            <span className="font-medium text-ink">Students</span>
            <span className="ml-auto font-mono text-[11px] text-blocked-text">50/50</span>
          </div>
        </section>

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
            Simulated data only
          </span>
        </footer>
      </div>
    </AppShell>
  );
}
