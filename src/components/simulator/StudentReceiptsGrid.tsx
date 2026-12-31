'use client';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { StatusTag } from '@/components/shared/StatusBadge';
import { getScenarioById } from '@/lib/simulator';
import { cn } from '@/lib/utils';
import type { SimulatorState } from '@/lib/types';

interface StudentReceiptsGridProps {
  state: SimulatorState;
}

export function StudentReceiptsGrid({ state }: StudentReceiptsGridProps) {
  const scenario = getScenarioById(state.scenario_id);
  const outage = state.students_safe === 0;
  const facultyBlocked = state.faculty_safe === 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-[6px] border border-border bg-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[13.5px] font-semibold text-ink">
              50 Concurrent Student Submission Receipts
            </h3>
            <p className="mt-0.5 text-[11.5px] text-ink-secondary">
              Dashed blue tiles (<span className="font-mono">STU-14..STU-20</span>) share campus
              NAT IP <span className="font-mono">192.0.2.10</span> with F17 — isolated under
              session-scoped revocation.
            </p>
          </div>
          <StatusTag tone={outage ? 'bad' : 'ok'} icon>
            {state.students_safe}/50 Receipts
          </StatusTag>
        </div>

        {scenario.nat_shared ? (
          <div className="mb-3 rounded-[6px] border border-cobalt-border bg-cobalt-soft px-3 py-2 text-[12px] text-cobalt">
            <strong>Shared IP / NAT Active (Scenario 9):</strong> F17 and 7 legitimate students
            share <span className="font-mono">192.0.2.10</span>. Blocking by IP would break
            innocent neighbours; revoking <span className="font-mono">session_ref S8</span> keeps
            all 50/50 submitting.
          </div>
        ) : null}

        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
          {state.students.map((stu) => (
            <Tooltip key={stu.id}>
              <TooltipTrigger
                render={
                  <div
                    className={cn(
                      'cursor-default rounded-[6px] border py-2 text-center font-mono text-[11px] font-semibold tabular-nums transition-colors',
                      stu.status === 'confirmed'
                        ? 'border-blocked-border bg-blocked-bg text-blocked-text'
                        : 'border-active-border bg-active-bg text-active-text',
                      stu.nat_shared && 'border-dashed border-cobalt'
                    )}
                  >
                    {stu.id.replace('STU-', '')}
                  </div>
                }
              />
              <TooltipContent className="font-mono text-[11px]">
                <div>
                  <strong>{stu.id}</strong> · {stu.receipt_id}
                </div>
                <div className="text-zinc-300">
                  IP: {stu.source_ip}
                  {stu.nat_shared ? ' (shared NAT)' : ''}
                </div>
                <div>
                  Status: {stu.status === 'confirmed' ? 'Receipt Confirmed' : 'Blocked (Outage)'}
                </div>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>

      <div className="rounded-[6px] border border-border bg-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[13.5px] font-semibold text-ink">
              10 Other Faculty Export Grants
            </h3>
            <p className="mt-0.5 text-[11.5px] text-ink-secondary">
              Shows collateral impact when <span className="font-mono">/export</span> is disabled
              globally or the portal goes offline.
            </p>
          </div>
          <StatusTag tone={facultyBlocked ? 'warn' : 'ok'}>
            {state.faculty_safe}/10 Allowed
          </StatusTag>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {state.faculty.map((fac) => (
            <div
              key={fac.id}
              className={cn(
                'rounded-[6px] border px-2.5 py-2 text-[11.5px]',
                fac.status === 'allowed'
                  ? 'border-border bg-zinc-50/70'
                  : 'border-partial-border bg-partial-bg'
              )}
            >
              <div className="flex items-center justify-between gap-1 font-mono text-[10px]">
                <span className="font-semibold text-ink">{fac.id}</span>
                <span
                  className={
                    fac.status === 'allowed' ? 'text-blocked-text' : 'text-partial-text'
                  }
                >
                  {fac.status === 'allowed' ? 'OK' : '403/503'}
                </span>
              </div>
              <div className="mt-0.5 truncate font-medium text-ink">{fac.name}</div>
              <div className="truncate text-[10px] text-ink-muted">{fac.department}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
