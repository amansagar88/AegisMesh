'use client';

import { useEffect, useReducer, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, PanelRightOpen, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusTag, incidentStateDisplay } from '@/components/shared/StatusBadge';
import { AccessGraph } from './AccessGraph';
import { ContainmentDrawer } from './ContainmentDrawer';
import { EvidencePanel } from './EvidencePanel';
import { StudentReceiptsGrid } from './StudentReceiptsGrid';
import { ScriptPanel } from './ScriptPanel';
import { IncidentPlaybookBar, type PlaybookStage } from './IncidentPlaybookBar';
import {
  LiveThreatFeed,
  buildFlagshipFeed,
} from './LiveThreatFeed';
import {
  FLAGSHIP_TOUR_STEPS,
  GuidedTourOverlay,
} from './GuidedTourOverlay';
import {
  SCENARIOS,
  createInitialState,
  getScenarioById,
  simulatorReducer,
} from '@/lib/simulator';
import { cn } from '@/lib/utils';
import type { ContainmentActionId } from '@/lib/types';

export function SimulatorClient() {
  const searchParams = useSearchParams();
  const initialScenario = searchParams.get('scenario') ?? 's6';
  const rawBeat = Number(searchParams.get('beat'));
  const initialBeat = Number.isFinite(rawBeat) && rawBeat >= 1 ? rawBeat : undefined;

  const [state, dispatch] = useReducer(
    simulatorReducer,
    undefined,
    () => createInitialState(initialScenario, initialBeat ?? (initialScenario === 's6' ? 1 : undefined))
  );
  const [calmMode, setCalmMode] = useState<boolean>(
    initialScenario === 's6' && !initialBeat
  );
  const [previewEnabled, setPreviewEnabled] = useState<boolean>(
    Boolean(initialBeat && initialBeat >= 3) || initialScenario !== 's6'
  );
  const [activeTab, setActiveTab] = useState<'graph' | 'evidence' | 'students' | 'script'>(
    'graph'
  );
  // Manual spotlight tour (never auto-advances — "next next krke chize aaye, khud na krde")
  const [tourActive, setTourActive] = useState<boolean>(
    initialScenario === 's6' && (!initialBeat || searchParams.get('tour') === '1')
  );
  const [tourStepIndex, setTourStepIndex] = useState<number>(
    initialBeat ? Math.min(FLAGSHIP_TOUR_STEPS.length - 1, initialBeat) : 0
  );
  const [isVerifying, setIsVerifying] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const scenario = getScenarioById(state.scenario_id);
  const isFlagship = scenario.id === 's6';
  const playbookStage: PlaybookStage = !isFlagship
    ? (state.current_beat as PlaybookStage)
    : calmMode
      ? 0
      : (Math.min(5, Math.max(1, state.current_beat)) as PlaybookStage);
  const stateMeta =
    isFlagship && calmMode
      ? { tone: 'ok' as const, label: 'Normal / 50 of 50 Submitting' }
      : incidentStateDisplay(state.incident_state);

  // Sync URL query params if changed via Next.js Link navigation
  useEffect(() => {
    const paramScenario = searchParams.get('scenario');
    if (paramScenario && paramScenario !== state.scenario_id) {
      const b = Number(searchParams.get('beat'));
      const hasBeat = Number.isFinite(b) && b >= 1;
      setCalmMode(paramScenario === 's6' && !hasBeat);
      setTourActive(paramScenario === 's6' && searchParams.get('tour') === '1');
      setTourStepIndex(0);
      dispatch({
        type: 'LOAD_SCENARIO',
        scenario_id: paramScenario,
        beat: hasBeat ? b : undefined,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  function handleTourStepChange(nextIndex: number) {
    const targetStep = FLAGSHIP_TOUR_STEPS[nextIndex];
    if (!targetStep) return;
    setActiveTab('graph');
    setTourStepIndex(nextIndex);
    jumpToStage(targetStep.stage);
  }

  function handleToggleTour() {
    if (!isFlagship) return;
    if (tourActive) {
      setTourActive(false);
      return;
    }
    setActiveTab('graph');
    setTourStepIndex(playbookStage);
    setTourActive(true);
  }

  function jumpToStage(stage: PlaybookStage) {
    if (stage === 0) {
      setCalmMode(true);
      setPreviewEnabled(false);
      dispatch({ type: 'RESET_SCENARIO' });
      return;
    }
    setCalmMode(false);
    setPreviewEnabled(stage >= 3);
    dispatch({ type: 'SET_BEAT', beat: stage });
  }

  function handlePrimaryPlaybookAction() {
    if (activeTab !== 'graph') setActiveTab('graph');
    if (playbookStage === 0) {
      setCalmMode(false);
      setPreviewEnabled(false);
      dispatch({ type: 'SET_BEAT', beat: 1 });
      toast.error('Threat detected: F17 exported 120 MB from unseen device D2');
    } else if (playbookStage === 1) {
      setPreviewEnabled(false);
      dispatch({ type: 'SET_BEAT', beat: 2 });
      toast.warning('F17 disabled — Exam Portal still returns 200 (S8 & S9)');
    } else if (playbookStage === 2) {
      setPreviewEnabled(true);
      dispatch({ type: 'SET_BEAT', beat: 3 });
      toast.info('Compare 6 fixes — targeted revocation keeps 50/50 safe');
    } else if (playbookStage === 3) {
      setPreviewEnabled(false);
      dispatch({ type: 'SET_BEAT', beat: 4 });
      toast.success('Contained — S8 & S9 revoked (401), 50/50 students safe');
    } else if (playbookStage === 4) {
      setPreviewEnabled(false);
      dispatch({ type: 'SET_BEAT', beat: 5 });
      toast.warning('Incident reopened — File Storage stopped replying (503)');
    } else {
      jumpToStage(0);
      toast.info('Reset to calm exam day — ready to replay');
    }
  }

  // Keyboard shortcuts: [ and ] for prev/next beat
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === '[' && state.current_beat > 1) {
        dispatch({ type: 'SET_BEAT', beat: state.current_beat - 1 });
      }
      if (e.key === ']' && state.current_beat < scenario.beats.length) {
        dispatch({ type: 'SET_BEAT', beat: state.current_beat + 1 });
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.current_beat, scenario.beats.length]);

  // Clear pending retry timers on unmount
  useEffect(() => {
    return () => {
      timerRef.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  function handleExecute(actionId: ContainmentActionId) {
    timerRef.current.forEach((t) => clearTimeout(t));
    timerRef.current = [];

    if (!state.fast_forward && (actionId === 'revoke_all_f17' || actionId === 'revoke_s8')) {
      setIsVerifying(true);
      toast.info('Running timed bounded retries (0s, 2s, 5s, 10s)...');
      // Scaled real-time feel (0, 600, 1400, 2600ms) so presenters feel the lag without stalling 10 full seconds
      const t = setTimeout(() => {
        dispatch({
          type: 'EXECUTE_ACTION',
          action_id: actionId,
          approver: 'IT-Admin-01',
          auto_enable_jwt_fix: false,
        });
        setIsVerifying(false);
      }, 1800);
      timerRef.current.push(t);
      return;
    }

    dispatch({
      type: 'EXECUTE_ACTION',
      action_id: actionId,
      approver: 'IT-Admin-01',
      auto_enable_jwt_fix: false,
    });

    if (actionId === 'portal_offline') {
      toast.error('Portal taken offline — 0/50 students submitting');
    } else if (!state.exam_jwt_fix_enabled && (actionId === 'revoke_all_f17' || actionId === 'revoke_s8')) {
      toast.error('Stateless local JWT ignored revocation — enable sid fix');
    } else if (actionId === 'revoke_s8' && state.sessions.length >= 2) {
      toast.warning('S8 revoked (401), but S9 (D3) remains active');
    } else if (actionId === 'restrict_f17') {
      toast.warning('HTTP 403 set on tested ops — incident stays open');
    } else if (actionId === 'disable_export_all') {
      toast.warning('Global /export disabled — 0/10 faculty exports allowed');
    } else if (state.storage_503_enabled) {
      toast.info('Exam Portal blocked, File Storage still 503 Unverified');
    } else {
      toast.success('Contained — 3/3 paths verified, 50/50 students safe');
    }
  }

  function handleToggle503() {
    const next = !state.storage_503_enabled;
    const wasContained = state.incident_state === 'contained';
    dispatch({ type: 'TOGGLE_STORAGE_503', enabled: next });
    if (next && wasContained) {
      toast.warning('Incident reopened — File Storage returned 503');
    } else if (next) {
      toast.info('File Storage 503 switch enabled (Unverified)');
    } else {
      toast.info('Storage 503 cleared — click Re-verify Paths');
    }
  }

  const topBarLeft = (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <Breadcrumb className="hidden lg:block">
        <BreadcrumbList className="flex-nowrap gap-1.5 text-[12.5px]">
          <BreadcrumbItem className="text-ink-muted">Incidents</BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="font-mono text-[12px] text-ink-secondary">
            {scenario.incident_id}
          </BreadcrumbItem>
          <BreadcrumbSeparator />
        </BreadcrumbList>
      </Breadcrumb>
      <Select
        value={state.scenario_id}
        onValueChange={(val) => {
          if (!val) return;
          setTourActive(false);
          setTourStepIndex(0);
          setCalmMode(val === 's6');
          setPreviewEnabled(val !== 's6');
          dispatch({ type: 'LOAD_SCENARIO', scenario_id: val });
        }}
      >
        <SelectTrigger className="h-8 w-full min-w-0 max-w-[245px] rounded-[4px] border-border bg-[#f8f8f6] text-[12px] font-medium">
          <span className="truncate text-left">
            <span className="font-mono text-ink-muted">{scenario.code}</span> · {scenario.short_title}
          </span>
        </SelectTrigger>
        <SelectContent>
          {SCENARIOS.map((s) => (
            <SelectItem key={s.id} value={s.id} className="text-[12px]">
              <span className="font-mono text-ink-muted">{s.code}</span> · {s.short_title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  const topBarRight = (
    <>
      <div
        className="hidden items-center gap-0.5 rounded-[4px] border border-border bg-[#f8f8f6] p-0.5 md:flex"
        aria-label="Scenario step progression"
      >
        {scenario.beats.map((b) => {
          const active = !calmMode && state.current_beat === b.number;
          const done = !calmMode && state.current_beat > b.number;
          return (
            <button
              key={b.number}
              type="button"
              onClick={() => jumpToStage(b.number as PlaybookStage)}
              className={cn(
                'inline-flex items-center gap-1 rounded-[2px] px-2 py-1 text-[11.5px] font-medium transition-colors tabular-nums',
                active
                  ? 'bg-cobalt font-semibold text-white'
                  : done
                    ? 'text-blocked-text hover:bg-blocked-bg'
                    : 'text-ink-secondary hover:bg-[#e9e9e4] hover:text-ink'
              )}
            >
              {done ? <Check className="h-3 w-3" strokeWidth={2.5} /> : null}
              <span>{active ? b.default_step_label : b.number}</span>
            </button>
          );
        })}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          setTourActive(false);
          setTourStepIndex(0);
          setCalmMode(scenario.id === 's6');
          dispatch({ type: 'RESET_SCENARIO' });
          toast.info(
            scenario.id === 's6'
              ? 'Reset to calm exam day'
              : 'Scenario reset'
          );
        }}
        className="h-8 w-8 shrink-0 gap-1 rounded-[4px] px-0 text-[12px] sm:w-auto sm:px-2.5"
        aria-label="Reset scenario"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Reset</span>
      </Button>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-tour="plan-btn"
              className="h-8 shrink-0 gap-1 rounded-[4px] px-2 text-[12px] font-medium sm:gap-1.5 sm:px-2.5 xl:hidden"
            >
              <PanelRightOpen className="h-3.5 w-3.5" />
              <span>
                Plan<span className="hidden sm:inline"> (6)</span>
              </span>
            </Button>
          }
        />
        <SheetContent side="right" className="w-[340px] max-w-[95vw] overflow-y-auto p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Containment Plan</SheetTitle>
          </SheetHeader>
          <ContainmentDrawer
            state={state}
            onSelectAction={(id) => dispatch({ type: 'SELECT_ACTION', action_id: id })}
            onExecuteAction={handleExecute}
            onUndo={() => dispatch({ type: 'UNDO_LAST_ACTION' })}
            onReverify={() => dispatch({ type: 'REVERIFY_PATHS' })}
            onToggle503={handleToggle503}
            onToggleJwtFix={() => dispatch({ type: 'TOGGLE_EXAM_JWT_FIX' })}
            onToggleFastForward={() => dispatch({ type: 'TOGGLE_FAST_FORWARD' })}
            isVerifying={isVerifying}
            inSheet
            className="border-0 shadow-none"
          />
        </SheetContent>
      </Sheet>

      <div
        className="hidden h-7 w-7 shrink-0 place-items-center rounded-full bg-[#18181b] font-mono text-[11px] font-semibold text-white sm:grid"
        title="Approving Analyst: IT-Admin-01"
      >
        IT
      </div>
    </>
  );

  return (
    <AppShell topBarLeft={topBarLeft} topBarRight={topBarRight} fullBleed>
      <div className="flex min-h-0 flex-1 flex-col xl:h-[calc(100dvh-54px)] xl:overflow-hidden">
        <IncidentPlaybookBar
          stage={playbookStage}
          isFlagship={isFlagship}
          tourActive={tourActive}
          onPrimaryAction={handlePrimaryPlaybookAction}
          onToggleTour={handleToggleTour}
        />

        {/* Compact mobile step jumper (replaces desktop top-bar stepper < md) */}
        <div
          className="flex items-center gap-1 overflow-x-auto border-b border-border bg-white px-3 py-1.5 md:hidden"
          aria-label="Mobile step progression"
        >
          <span className="mr-1 shrink-0 font-mono text-[11px] text-ink-muted">Steps</span>
          {scenario.beats.map((b) => {
            const active = !calmMode && state.current_beat === b.number;
            const done = !calmMode && state.current_beat > b.number;
            return (
              <button
                key={`mob-${b.number}`}
                type="button"
                onClick={() => jumpToStage(b.number as PlaybookStage)}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1 rounded-[2px] border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums transition-colors',
                  active
                    ? 'border-cobalt bg-cobalt font-semibold text-white'
                    : done
                      ? 'border-blocked-border bg-white text-blocked-text'
                      : 'border-border bg-[#f8f8f6] text-ink-secondary'
                )}
              >
                {done ? <Check className="h-3 w-3" strokeWidth={2.5} /> : null}
                <span>{active ? b.default_step_label : b.number}</span>
              </button>
            );
          })}
        </div>

        <div className="flex min-h-0 flex-1 bg-white xl:overflow-hidden">
          <div className="flex min-w-0 flex-1 flex-col xl:overflow-hidden">
            <Tabs
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as typeof activeTab)}
              className="flex min-h-0 flex-1 flex-col gap-0"
            >
              {/* Clean architectural underline tabs — scrollable on narrow phones */}
              <div className="flex shrink-0 flex-col items-stretch gap-2 border-b border-border bg-white px-3 pt-1 pb-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4 sm:py-0">
                <div className="w-full overflow-x-auto sm:w-auto">
                  <TabsList variant="line" className="h-9 flex-nowrap gap-4 rounded-none border-0 bg-transparent p-0 sm:gap-5">
                    <TabsTrigger
                      value="graph"
                      className="h-9 shrink-0 rounded-none border-0 px-0 text-[12.5px] font-medium text-ink-muted shadow-none after:bottom-0 after:h-[2px] after:bg-cobalt data-active:bg-transparent data-active:font-semibold data-active:text-ink data-active:shadow-none data-active:after:opacity-100"
                    >
                      Access Graph
                    </TabsTrigger>
                    <TabsTrigger
                      value="evidence"
                      className="h-9 shrink-0 rounded-none border-0 px-0 text-[12.5px] font-medium text-ink-muted shadow-none after:bottom-0 after:h-[2px] after:bg-cobalt data-active:bg-transparent data-active:font-semibold data-active:text-ink data-active:shadow-none data-active:after:opacity-100"
                    >
                      Evidence &amp; Logs
                    </TabsTrigger>
                    <TabsTrigger
                      value="students"
                      className="h-9 shrink-0 rounded-none border-0 px-0 text-[12.5px] font-medium text-ink-muted shadow-none after:bottom-0 after:h-[2px] after:bg-cobalt data-active:bg-transparent data-active:font-semibold data-active:text-ink data-active:shadow-none data-active:after:opacity-100"
                    >
                      50 Students
                    </TabsTrigger>
                    <TabsTrigger
                      value="script"
                      className="h-9 shrink-0 rounded-none border-0 px-0 text-[12.5px] font-medium text-ink-muted shadow-none after:bottom-0 after:h-[2px] after:bg-cobalt data-active:bg-transparent data-active:font-semibold data-active:text-ink data-active:shadow-none data-active:after:opacity-100"
                    >
                      90s Script
                    </TabsTrigger>
                  </TabsList>
                </div>
                <span data-tour="status-tag" className="self-start sm:self-auto">
                  <StatusTag tone={stateMeta.tone}>
                    {stateMeta.label}
                  </StatusTag>
                </span>
              </div>

              {!isFlagship && state.status_banner ? (
                <div
                  className={cn(
                    'border-b border-border px-4 py-2 text-[12px] leading-[1.4]',
                    state.status_banner.tone === 'ok'
                      ? 'bg-blocked-bg text-blocked-text'
                      : state.status_banner.tone === 'bad'
                        ? 'bg-active-bg text-active-text'
                        : state.status_banner.tone === 'warn'
                          ? 'bg-partial-bg text-partial-text'
                          : 'bg-unverified-bg text-unverified-text'
                  )}
                >
                  <strong>{state.status_banner.title}</strong> — {state.status_banner.detail}
                </div>
              ) : null}

              <TabsContent value="graph" className="mt-0 flex min-h-0 flex-1 flex-col">
                <AccessGraph
                  state={state}
                  previewActionId={calmMode || !previewEnabled ? null : state.selected_action_id}
                  calmMode={calmMode}
                  focusStage={isFlagship ? playbookStage : undefined}
                />
                {isFlagship ? (
                  <LiveThreatFeed entries={buildFlagshipFeed(playbookStage)} />
                ) : null}
              </TabsContent>

              <TabsContent value="evidence" className="mt-0 min-h-0 flex-1 overflow-auto bg-[#f8f8f6] p-4">
                <EvidencePanel state={state} />
              </TabsContent>

              <TabsContent value="students" className="mt-0 min-h-0 flex-1 overflow-auto bg-[#f8f8f6] p-4">
                <StudentReceiptsGrid state={state} />
              </TabsContent>

              <TabsContent value="script" className="mt-0 min-h-0 flex-1 overflow-auto bg-[#f8f8f6] p-4">
                <ScriptPanel
                  state={state}
                  onSelectBeat={(beat) => {
                    setCalmMode(false);
                    setPreviewEnabled(beat >= 3);
                    dispatch({ type: 'SET_BEAT', beat });
                  }}
                />
              </TabsContent>
            </Tabs>
          </div>

          {/* Flush 320px Right Containment Plan Panel (Desktop >= xl) */}
          <div className="hidden h-full min-h-0 xl:flex">
            <ContainmentDrawer
              state={state}
              onSelectAction={(id) => {
                if (calmMode) setCalmMode(false);
                setPreviewEnabled(true);
                dispatch({ type: 'SELECT_ACTION', action_id: id });
              }}
              onExecuteAction={(id) => {
                if (calmMode) setCalmMode(false);
                setPreviewEnabled(false);
                handleExecute(id);
              }}
              onUndo={() => dispatch({ type: 'UNDO_LAST_ACTION' })}
              onReverify={() => dispatch({ type: 'REVERIFY_PATHS' })}
              onToggle503={() => {
                if (calmMode) setCalmMode(false);
                handleToggle503();
              }}
              onToggleJwtFix={() => dispatch({ type: 'TOGGLE_EXAM_JWT_FIX' })}
              onToggleFastForward={() => dispatch({ type: 'TOGGLE_FAST_FORWARD' })}
              isVerifying={isVerifying}
            />
          </div>
        </div>
      </div>

      <GuidedTourOverlay
        active={isFlagship && tourActive}
        stepIndex={tourStepIndex}
        onStepChange={handleTourStepChange}
        onClose={() => setTourActive(false)}
        onReplay={() => handleTourStepChange(0)}
      />
    </AppShell>
  );
}
