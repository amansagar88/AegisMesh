'use client';

import { useState } from 'react';
import { RotateCcw, ShieldAlert, Undo2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { RetryTimeline } from './RetryTimeline';
import {
  CONTAINMENT_ACTIONS,
  computePredictedImpact,
  computeVerificationCoverage,
  getScenarioById,
} from '@/lib/simulator';
import { cn } from '@/lib/utils';
import type { ContainmentActionId, SimulatorState } from '@/lib/types';

interface ContainmentDrawerProps {
  state: SimulatorState;
  onSelectAction: (id: ContainmentActionId) => void;
  onExecuteAction: (id: ContainmentActionId) => void;
  onUndo: () => void;
  onReverify: () => void;
  onToggle503: () => void;
  onToggleJwtFix: () => void;
  onToggleFastForward: () => void;
  isVerifying?: boolean;
  inSheet?: boolean;
  className?: string;
}

export function ContainmentDrawer({
  state,
  onSelectAction,
  onExecuteAction,
  onUndo,
  onReverify,
  onToggle503,
  onToggleJwtFix,
  onToggleFastForward,
  isVerifying = false,
  inSheet = false,
  className,
}: ContainmentDrawerProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const scenario = getScenarioById(state.scenario_id);
  const isNonIncident =
    scenario.ground_truth === 'normal' || scenario.ground_truth === 'review_only';

  const impact = computePredictedImpact(state, state.selected_action_id);
  const coverage = computeVerificationCoverage(state);
  const selectedDef = CONTAINMENT_ACTIONS.find((a) => a.id === state.selected_action_id)!;

  const verdictInk =
    impact.verdict === 'recommended'
      ? 'text-blocked-text'
      : impact.verdict === 'rejected'
        ? 'text-active-text'
        : 'text-partial-text';

  return (
    <aside
      data-tour="containment-panel"
      className={cn(
        'flex h-full min-h-0 w-full shrink-0 flex-col bg-[#f8f8f6] xl:w-[320px] xl:border-l xl:border-border',
        className
      )}
    >
      {/* Flush Header */}
      <div
        className={cn(
          'flex shrink-0 items-baseline justify-between border-b border-border px-4 py-2.5',
          inSheet && 'pr-9'
        )}
      >
        <span className="text-[13px] font-semibold text-ink">Containment plan</span>
        {!inSheet ? (
          <span className="font-mono text-[11px] text-ink-muted">6 options</span>
        ) : null}
      </div>

      {/* Flat KPI row separated by hairlines (zero background box soup) */}
      <div className="grid shrink-0 grid-cols-3 border-b border-border bg-white">
        <div className="border-r border-border px-2 py-2 text-center">
          <div
            className={cn(
              'font-mono text-[17px] font-semibold leading-tight tabular-nums',
              impact.residual_sessions === 0 && !impact.portal_will_offline
                ? 'text-blocked-text'
                : 'text-active-text'
            )}
          >
            {impact.portal_will_offline ? 'N/A' : impact.residual_sessions}
          </div>
          <div className="text-[11px] text-ink-muted">left</div>
        </div>
        <div className="border-r border-border px-2 py-2 text-center">
          <div
            className={cn(
              'font-mono text-[17px] font-semibold leading-tight tabular-nums',
              impact.students_safe === 0 ? 'text-active-text' : 'text-ink'
            )}
          >
            {impact.students_safe}/50
          </div>
          <div className="text-[11px] text-ink-muted">students</div>
        </div>
        <div className="px-2 py-2 text-center">
          <div
            className={cn(
              'font-mono text-[17px] font-semibold leading-tight tabular-nums',
              impact.faculty_safe === 0 ? 'text-partial-text' : 'text-ink'
            )}
          >
            {impact.faculty_safe}/10
          </div>
          <div className="text-[11px] text-ink-muted">faculty</div>
        </div>
      </div>

      {/* Scrollable interior — hairline lists instead of nested bordered boxes */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="border-b border-border px-4 py-2 text-[12px] leading-[1.35] text-ink-secondary">
          {isNonIncident ? (
            <>
              <strong className="text-partial-text">No action needed. </strong>
              {scenario.ground_truth === 'review_only'
                ? 'R2 alone is review-only.'
                : 'Within baseline.'}
            </>
          ) : (
            <strong className={verdictInk}>{impact.verdict_title}</strong>
          )}
        </div>

        {/* Flush hairline radio list */}
        <div
          className="divide-y divide-border border-b border-border bg-white"
          role="radiogroup"
          aria-label="Candidate containment actions"
        >
          {CONTAINMENT_ACTIONS.map((action) => {
            const selected = state.selected_action_id === action.id;
            const predicted = computePredictedImpact(state, action.id);
            const stuPct = Math.round((predicted.students_safe / 50) * 100);
            const metaColor =
              action.verdict === 'recommended'
                ? 'text-blocked-text'
                : action.verdict === 'rejected'
                  ? 'text-active-text'
                  : 'text-partial-text';
            const barColor =
              predicted.students_safe === 0
                ? 'bg-active-stroke'
                : action.verdict === 'recommended'
                  ? 'bg-blocked-stroke'
                  : 'bg-partial-stroke';
            return (
              <button
                key={action.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onSelectAction(action.id)}
                className={cn(
                  'flex w-full flex-col gap-1 px-4 py-2 text-left text-[12px] transition-colors',
                  selected ? 'bg-[#f0f3fa]' : 'hover:bg-[#f8f8f6]'
                )}
              >
                <div className="flex w-full items-center gap-2.5">
                  <span
                    className={cn(
                      'grid h-[13px] w-[13px] shrink-0 place-items-center rounded-full border-[1.5px]',
                      selected ? 'border-cobalt' : 'border-zinc-400'
                    )}
                  >
                    {selected ? <span className="h-[5px] w-[5px] rounded-full bg-cobalt" /> : null}
                  </span>
                  <span className={cn('min-w-0 flex-1 truncate text-ink', selected && 'font-semibold')}>
                    {action.label}
                  </span>
                  <span className={cn('shrink-0 font-mono text-[11px] font-medium tabular-nums', metaColor)}>
                    {action.badge_text}
                  </span>
                </div>
                <div className="flex items-center gap-2 pl-[23px]">
                  <div className="h-[3px] flex-1 overflow-hidden bg-[#e3e3de]">
                    <div
                      className={cn('h-full transition-all duration-200', barColor)}
                      style={{ width: `${stuPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                    {predicted.students_safe}/50
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Flat test switches */}
        <div className="divide-y divide-border border-b border-border px-4">
          <label className="flex cursor-pointer items-center justify-between py-2 text-[12px]">
            <span className="font-medium text-ink">Storage 503 switch</span>
            <Switch checked={state.storage_503_enabled} onCheckedChange={onToggle503} />
          </label>
          <label className="flex cursor-pointer items-center justify-between py-2 text-[12px]">
            <span className="font-medium text-ink">sid revocation fix</span>
            <Switch checked={state.exam_jwt_fix_enabled} onCheckedChange={onToggleJwtFix} />
          </label>
          <label className="flex cursor-pointer items-center justify-between py-2 text-[12px]">
            <span className="font-medium text-ink">Fast-forward retries</span>
            <Switch checked={state.fast_forward} onCheckedChange={onToggleFastForward} />
          </label>
        </div>

        <div className="px-4 py-3">
          <RetryTimeline
            attempts={state.retry_attempts}
            verified={coverage.verified}
            total={coverage.total}
            percent={coverage.percent}
          />
        </div>
      </div>

      {/* Pinned Footer */}
      <div className="flex shrink-0 flex-col gap-1.5 border-t border-border bg-white px-4 py-3">
        <Button
          type="button"
          disabled={isVerifying}
          onClick={() => setConfirmOpen(true)}
          className="h-9 w-full rounded-[4px] bg-[#111110] text-[12.5px] font-medium text-white hover:bg-[#2a2a28]"
        >
          {isVerifying ? 'Verifying retries...' : 'Approve & Execute'}
        </Button>
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onUndo}
            disabled={state.undo_stack.length === 0}
            className="h-7 gap-1 rounded-[4px] px-1.5 text-[11.5px] text-ink-secondary"
          >
            <Undo2 className="h-3 w-3" />
            Undo
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReverify}
            className="h-7 gap-1 rounded-[4px] px-1.5 text-[11.5px] text-cobalt hover:bg-[#f0f3fa] hover:text-cobalt"
          >
            <RotateCcw className="h-3 w-3" />
            Re-verify
          </Button>
        </div>
        {state.last_approver ? (
          <div className="text-center font-mono text-[11px] text-ink-muted tabular-nums">
            {state.last_approver} · {state.last_approved_at?.slice(11, 19)}Z
          </div>
        ) : null}
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="rounded-[6px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-[16px]">
              <ShieldAlert className="h-4 w-4 text-cobalt" />
              Confirm human approval
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px] leading-[1.5]">
              Approve <strong className="text-ink">{selectedDef.label}</strong> as{' '}
              <span className="font-mono text-ink">IT-Admin-01</span> on{' '}
              <span className="font-mono text-ink">{scenario.incident_id}</span>.
              Predicted: <strong className="text-ink">{impact.residual_label}</strong>,{' '}
              <strong className="text-ink">{impact.students_safe}/50 students</strong>,{' '}
              <strong className="text-ink">{impact.faculty_safe}/10 faculty</strong>.
              {impact.blocked_by_jwt_vuln ? (
                <span className="mt-2 block border border-active-border bg-active-bg p-2 text-[12px] text-active-text">
                  Exam Portal sid revocation fix is OFF — retries will keep returning 200 Active.
                </span>
              ) : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-[4px]">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-[4px] bg-[#111110] text-white hover:bg-[#2a2a28]"
              onClick={() => {
                onExecuteAction(state.selected_action_id);
                setConfirmOpen(false);
              }}
            >
              Execute as IT-Admin-01
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );
}
