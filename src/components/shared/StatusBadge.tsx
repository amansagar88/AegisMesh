import {
  AlertTriangle,
  Clock,
  HelpCircle,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { IncidentState, PathStatus } from '@/lib/types';

type Tone = 'ok' | 'bad' | 'unk' | 'warn' | 'cobalt';

const TONE_CLASSES: Record<Tone, string> = {
  ok: 'border-blocked-border bg-white text-blocked-text',
  bad: 'border-active-border bg-white text-active-text',
  unk: 'border-unverified-border bg-white text-unverified-text',
  warn: 'border-partial-border bg-white text-partial-text',
  cobalt: 'border-cobalt-border bg-white text-cobalt',
};

export function StatusTag({
  tone,
  children,
  icon = false,
  className,
}: {
  tone: Tone;
  children: React.ReactNode;
  icon?: boolean;
  className?: string;
}) {
  const Icon =
    tone === 'ok'
      ? ShieldCheck
      : tone === 'bad'
        ? ShieldAlert
        : tone === 'warn'
          ? AlertTriangle
          : tone === 'cobalt'
            ? Clock
            : HelpCircle;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-[4px] border px-1.5 py-[2px] font-mono text-[11px] font-medium leading-[1.2] tabular-nums',
        TONE_CLASSES[tone],
        className
      )}
    >
      {icon ? <Icon className="h-3 w-3 shrink-0" strokeWidth={2} /> : null}
      {children}
    </span>
  );
}

export function pathStatusTone(status: PathStatus): Tone {
  if (status === 'blocked') return 'ok';
  if (status === 'still_active' || status === 'unavailable') return 'bad';
  if (status === 'pending') return 'warn';
  return 'unk';
}

export function pathStatusLabel(status: PathStatus, code?: number): string {
  const prefix = code ? `${code} ` : '';
  if (status === 'blocked') return `${prefix}Blocked`;
  if (status === 'still_active') return `${prefix}Active`;
  if (status === 'unavailable') return `${prefix}Offline`;
  if (status === 'pending') return `${prefix}Pending`;
  return `${prefix}Unverified`;
}

export function incidentStateDisplay(state: IncidentState): {
  tone: Tone;
  label: string;
} {
  switch (state) {
    case 'contained':
      return { tone: 'ok', label: 'Contained / 3 of 3 Verified' };
    case 'no_incident':
      return { tone: 'ok', label: 'No Incident / Baseline' };
    case 'review_only':
      return { tone: 'warn', label: 'Review Only (No Auto-Block)' };
    case 'detected':
      return { tone: 'bad', label: 'Detected / Action Required' };
    case 'verifying':
      return { tone: 'cobalt', label: 'Verifying / Retries Running' };
    case 'approved':
      return { tone: 'cobalt', label: 'Approved / Executing' };
    case 'logout_sent':
      return { tone: 'warn', label: 'Logout Sent (Pending Proof)' };
    default:
      return { tone: 'unk', label: 'Open / Verification Incomplete' };
  }
}
