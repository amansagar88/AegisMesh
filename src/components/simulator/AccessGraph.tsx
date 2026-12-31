'use client';

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import graphTemplate from '@/data/graph-template.json';
import { pathStatusLabel, pathStatusTone } from '@/components/shared/StatusBadge';
import { computePredictedImpact, getScenarioById } from '@/lib/simulator';
import { cn } from '@/lib/utils';
import type { ContainmentActionId, PathStatus, SimulatorState } from '@/lib/types';

interface AccessGraphProps {
  state: SimulatorState;
  previewActionId: ContainmentActionId | null;
  calmMode?: boolean;
}

interface NodePortBox {
  x: number;
  y: number;
  w: number;
  h: number;
  l: { x: number; y: number };
  r: { x: number; y: number };
  t: { x: number; y: number };
  b: { x: number; y: number };
}

interface EdgePath {
  id: string;
  d: string;
  color: string;
  marker: 'm-green' | 'm-red' | 'm-slate' | 'm-amber' | 'm-cobalt';
  dashed?: boolean;
  leakFlow?: boolean;
  label?: string;
  labelX?: number;
  labelY?: number;
}

const STROKE = {
  ok: '#0e7a51',
  bad: '#c4281d',
  unk: '#636b78',
  warn: '#a85a0c',
  cobalt: '#1d3c8c',
} as const;

const STATUS_INK = {
  ok: 'text-blocked-text',
  bad: 'text-active-text',
  unk: 'text-unverified-text',
  warn: 'text-partial-text',
  cobalt: 'text-cobalt',
} as const;

function measure(el: HTMLElement | null): NodePortBox | null {
  if (!el) return null;
  const x = el.offsetLeft;
  const y = el.offsetTop;
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  return {
    x,
    y,
    w,
    h,
    l: { x, y: y + h / 2 },
    r: { x: x + w, y: y + h / 2 },
    t: { x: x + w / 2, y },
    b: { x: x + w / 2, y: y + h },
  };
}

function hCurve(a: { x: number; y: number }, b: { x: number; y: number }, dx = 30) {
  return `M ${a.x} ${a.y} C ${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`;
}

function statusToMarker(
  tone: 'ok' | 'bad' | 'unk' | 'warn' | 'cobalt'
): EdgePath['marker'] {
  if (tone === 'ok') return 'm-green';
  if (tone === 'bad') return 'm-red';
  if (tone === 'warn') return 'm-amber';
  if (tone === 'cobalt') return 'm-cobalt';
  return 'm-slate';
}

function nodeClass(tone: 'ok' | 'bad' | 'unk' | 'warn', selected: boolean) {
  const base =
    tone === 'ok'
      ? 'border-[#b9c9c2] bg-white hover:border-blocked-stroke'
      : tone === 'bad'
        ? 'border-[#c4281d] bg-white hover:border-[#a31c13]'
        : tone === 'warn'
          ? 'border-[#c78d4a] bg-white hover:border-partial-stroke'
          : 'border-dashed border-unverified-stroke bg-[#f8f8f6] hover:border-ink';
  return cn(
    'absolute cursor-pointer rounded-[4px] border px-3 py-2.5 text-left transition-colors',
    base,
    selected && 'border-cobalt ring-1 ring-cobalt'
  );
}

interface InspectorInfo {
  title: string;
  meta: string;
  detail: string;
  freshness: string;
}

export function AccessGraph({ state, previewActionId, calmMode = false }: AccessGraphProps) {
  const scenario = getScenarioById(state.scenario_id);
  const hasTwoSessions = state.sessions.length >= 2;
  const primarySession = state.sessions[0];
  const secondarySession = state.sessions[1];

  const preview = useMemo(
    () => (previewActionId ? computePredictedImpact(state, previewActionId) : null),
    [state, previewActionId]
  );

  const boardRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [edges, setEdges] = useState<EdgePath[]>([]);
  const [selectedId, setSelectedId] = useState<string>('exam_portal');

  const emailStatus = state.apps.email.status;
  const storageStatus = state.apps.file_storage.status;
  const portalOffline = Boolean(state.apps.exam_portal.portal_offline);
  const exportDisabled = Boolean(state.apps.exam_portal.export_disabled_global);

  const studentsAffected = preview ? preview.portal_will_offline : portalOffline;
  const facultyExportBlocked = preview
    ? preview.portal_will_offline || preview.export_will_disable_all
    : portalOffline || exportDisabled;

  const emailTone =
    calmMode || scenario.ground_truth === 'normal'
      ? 'ok'
      : pathStatusTone(emailStatus) === 'cobalt'
        ? 'warn'
        : (pathStatusTone(emailStatus) as 'ok' | 'bad' | 'unk' | 'warn');

  const storageTone =
    calmMode || scenario.ground_truth === 'normal'
      ? 'ok'
      : (pathStatusTone(storageStatus) as 'ok' | 'bad' | 'unk' | 'warn');

  const s1Status: PathStatus = primarySession?.status ?? 'blocked';
  const s2Status: PathStatus = secondarySession?.status ?? 'blocked';

  const s1PreviewCut = Boolean(
    !calmMode &&
      preview &&
      s1Status !== 'blocked' &&
      ((primarySession?.session_ref === 'S8' && preview.s8_will_block) ||
        (preview.action_id === 'revoke_all_f17' && !preview.blocked_by_jwt_vuln))
  );
  const s2PreviewCut = Boolean(
    !calmMode &&
      preview &&
      s2Status !== 'blocked' &&
      preview.action_id === 'revoke_all_f17' &&
      !preview.blocked_by_jwt_vuln
  );

  const s1Tone: 'ok' | 'bad' | 'unk' | 'warn' =
    calmMode || scenario.ground_truth === 'normal'
      ? 'ok'
      : s1PreviewCut || s1Status === 'blocked'
        ? 'ok'
        : s1Status === 'unverified'
          ? 'unk'
          : primarySession?.ops_restricted || s1Status === 'pending'
            ? 'warn'
            : 'bad';

  const s2Tone: 'ok' | 'bad' | 'unk' | 'warn' =
    calmMode
      ? 'ok'
      : s2PreviewCut || s2Status === 'blocked'
        ? 'ok'
        : s2Status === 'unverified'
          ? 'unk'
          : secondarySession?.ops_restricted || s2Status === 'pending'
            ? 'warn'
            : 'bad';

  const portalTone: 'ok' | 'bad' | 'unk' | 'warn' = calmMode
    ? 'ok'
    : studentsAffected
      ? 'bad'
      : state.apps.exam_portal.status === 'unverified'
        ? 'unk'
        : s1Tone === 'ok' && (!hasTwoSessions || s2Tone === 'ok')
          ? 'ok'
          : 'warn';

  const studentTone: 'ok' | 'bad' = !calmMode && studentsAffected ? 'bad' : 'ok';
  const actorTone: 'ok' | 'bad' | 'warn' =
    calmMode || scenario.ground_truth === 'normal'
      ? 'ok'
      : scenario.ground_truth === 'review_only'
        ? 'warn'
        : state.actor_disabled
          ? 'bad'
          : 'warn';

  const activeThreatFlow = !calmMode && s1Status === 'still_active' && !s1PreviewCut;
  const activeS2ThreatFlow =
    !calmMode && hasTwoSessions && s2Status === 'still_active' && !s2PreviewCut;

  const computeEdges = useCallback(() => {
    const actor = measure(nodeRefs.current.actor);
    const students = measure(nodeRefs.current.students);
    const email = measure(nodeRefs.current.email);
    const s1 = measure(nodeRefs.current.s1);
    const s2 = measure(nodeRefs.current.s2);
    const storage = measure(nodeRefs.current.storage);
    const stusess = measure(nodeRefs.current.stusess);
    const portal = measure(nodeRefs.current.portal);
    const exp = measure(nodeRefs.current.exp);
    const sub = measure(nodeRefs.current.sub);

    if (!actor || !students || !email || !s1 || !storage || !stusess || !portal || !exp || !sub) {
      return;
    }

    const list: EdgePath[] = [];

    list.push({
      id: 'actor-email',
      d: `M ${actor.r.x} ${actor.y + 14} C ${actor.r.x + 28} ${actor.y + 14}, ${email.l.x - 28} ${email.l.y}, ${email.l.x} ${email.l.y}`,
      color: STROKE[emailTone],
      marker: statusToMarker(emailTone),
      label: calmMode || scenario.ground_truth === 'normal' ? 'live' : 'live check',
      labelX: email.l.x - 36,
      labelY: email.l.y - 10,
    });

    list.push({
      id: 'actor-s1',
      d: hCurve({ x: actor.r.x, y: actor.y + (hasTwoSessions ? 26 : 30) }, s1.l, 26),
      color: s1PreviewCut ? STROKE.cobalt : STROKE[s1Tone],
      marker: statusToMarker(s1PreviewCut ? 'cobalt' : s1Tone),
      dashed: s1PreviewCut && s1Status !== 'blocked',
      leakFlow: activeThreatFlow && s1Tone === 'bad',
    });

    if (hasTwoSessions && s2) {
      list.push({
        id: 'actor-s2',
        d: hCurve({ x: actor.r.x, y: actor.y + 38 }, s2.l, 26),
        color: s2PreviewCut ? STROKE.cobalt : STROKE[s2Tone],
        marker: statusToMarker(s2PreviewCut ? 'cobalt' : s2Tone),
        dashed: s2PreviewCut && s2Status !== 'blocked',
        leakFlow: activeS2ThreatFlow && s2Tone === 'bad',
      });
    }

    list.push({
      id: 'actor-storage',
      d: `M ${actor.b.x} ${actor.b.y} C ${actor.b.x} ${storage.l.y}, ${actor.b.x + 24} ${storage.l.y}, ${storage.l.x} ${storage.l.y}`,
      color: STROKE[storageTone],
      marker: statusToMarker(storageTone),
      dashed: !calmMode && storageStatus === 'unverified',
      label: calmMode
        ? 'healthy'
        : storageStatus === 'unverified'
          ? '503 timeout'
          : storageStatus === 'pending'
            ? 're-check'
            : `${state.apps.file_storage.http_status} check`,
      labelX: actor.b.x + 56,
      labelY: storage.l.y - 12,
    });

    list.push({
      id: 's1-portal',
      d: hCurve(s1.r, { x: portal.l.x, y: portal.y + (hasTwoSessions ? 20 : 28) }, 30),
      color: s1PreviewCut ? STROKE.cobalt : STROKE[s1Tone],
      marker: statusToMarker(s1PreviewCut ? 'cobalt' : s1Tone),
      dashed: s1PreviewCut && s1Status !== 'blocked',
      leakFlow: activeThreatFlow && s1Tone === 'bad',
    });

    if (hasTwoSessions && s2) {
      list.push({
        id: 's2-portal',
        d: hCurve(s2.r, { x: portal.l.x, y: portal.y + 34 }, 30),
        color: s2PreviewCut ? STROKE.cobalt : STROKE[s2Tone],
        marker: statusToMarker(s2PreviewCut ? 'cobalt' : s2Tone),
        dashed: s2PreviewCut && s2Status !== 'blocked',
        leakFlow: activeS2ThreatFlow && s2Tone === 'bad',
      });
    }

    const exportTone: 'ok' | 'bad' | 'warn' = calmMode
      ? 'ok'
      : facultyExportBlocked
        ? 'warn'
        : s1Tone === 'ok' && (!hasTwoSessions || s2Tone === 'ok')
          ? 'ok'
          : 'bad';
    list.push({
      id: 'portal-export',
      d: hCurve({ x: portal.r.x, y: portal.y + 18 }, exp.l, 22),
      color: STROKE[exportTone],
      marker: statusToMarker(exportTone),
      dashed: exportDisabled || Boolean(preview?.export_will_disable_all),
      leakFlow: (activeThreatFlow || activeS2ThreatFlow) && exportTone === 'bad',
    });

    list.push({
      id: 'portal-submit',
      d: hCurve({ x: portal.r.x, y: portal.y + 38 }, sub.l, 22),
      color: STROKE[studentTone],
      marker: statusToMarker(studentTone),
      dashed: studentsAffected,
    });

    list.push({
      id: 'stu-stusess',
      d: `M ${students.r.x} ${students.r.y} L ${stusess.l.x} ${stusess.l.y}`,
      color: STROKE[studentTone],
      marker: statusToMarker(studentTone),
      dashed: studentsAffected,
    });

    list.push({
      id: 'stusess-portal',
      d: `M ${stusess.r.x} ${stusess.r.y} L ${portal.b.x - 16} ${stusess.r.y} Q ${portal.b.x} ${stusess.r.y} ${portal.b.x} ${stusess.r.y - 16} L ${portal.b.x} ${portal.b.y}`,
      color: STROKE[studentTone],
      marker: statusToMarker(studentTone),
      dashed: studentsAffected,
    });

    setEdges((prev) => {
      if (
        prev.length === list.length &&
        prev.every(
          (p, i) =>
            p.id === list[i].id &&
            p.d === list[i].d &&
            p.color === list[i].color &&
            p.dashed === list[i].dashed &&
            p.leakFlow === list[i].leakFlow &&
            p.label === list[i].label
        )
      ) {
        return prev;
      }
      return list;
    });
  }, [
    activeS2ThreatFlow,
    activeThreatFlow,
    calmMode,
    emailTone,
    exportDisabled,
    facultyExportBlocked,
    hasTwoSessions,
    preview?.export_will_disable_all,
    s1PreviewCut,
    s1Status,
    s1Tone,
    s2PreviewCut,
    s2Status,
    s2Tone,
    scenario.ground_truth,
    state.apps.file_storage.http_status,
    storageStatus,
    storageTone,
    studentTone,
    studentsAffected,
  ]);

  useLayoutEffect(() => {
    computeEdges();
    const ro = new ResizeObserver(() => computeEdges());
    if (boardRef.current) ro.observe(boardRef.current);
    window.addEventListener('resize', computeEdges);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computeEdges);
    };
  }, [computeEdges]);

  const setRef = (id: string) => (el: HTMLDivElement | null) => {
    nodeRefs.current[id] = el;
  };

  const templateMap = new Map(graphTemplate.nodes.map((n) => [n.id, n]));
  const inspector: InspectorInfo = (() => {
    if (selectedId === 'actor') {
      return {
        title: `${scenario.actor_role === 'officer' ? 'Officer' : 'Faculty'} ${scenario.actor_id}`,
        meta: `account / ${scenario.actor_role}`,
        detail: templateMap.get('actor')?.description ?? '',
        freshness: calmMode ? 'active' : state.actor_disabled ? 'disabled' : 'active',
      };
    }
    if (selectedId === 'email') {
      return {
        title: 'Email App',
        meta: 'app / live check',
        detail: state.apps.email.reason,
        freshness: `${state.apps.email.freshness_seconds}s ago`,
      };
    }
    if (selectedId === 's1' && primarySession) {
      return {
        title: `${primarySession.device_ref} / ${primarySession.session_ref}`,
        meta: primarySession.device_known ? 'session / known' : 'session / unseen (R2)',
        detail: primarySession.reason,
        freshness: `${primarySession.freshness_seconds}s ago`,
      };
    }
    if (selectedId === 's2' && secondarySession) {
      return {
        title: `${secondarySession.device_ref} / ${secondarySession.session_ref}`,
        meta: secondarySession.device_known ? 'session / known' : 'session / unseen',
        detail: secondarySession.reason,
        freshness: `${secondarySession.freshness_seconds}s ago`,
      };
    }
    if (selectedId === 'storage') {
      return {
        title: 'File Storage',
        meta: 'app / separate store',
        detail: state.apps.file_storage.reason,
        freshness:
          storageStatus === 'unverified'
            ? 'timeout'
            : `${state.apps.file_storage.freshness_seconds}s ago`,
      };
    }
    if (selectedId === 'students') {
      return {
        title: '50 Students',
        meta: 'accounts / exam',
        detail: templateMap.get('students')?.description ?? '',
        freshness: studentsAffected ? 'outage' : 'live',
      };
    }
    if (selectedId === 'stusess') {
      return {
        title: 'Student Sessions',
        meta: 'sessions / isolated',
        detail: templateMap.get('student_sessions')?.description ?? '',
        freshness: studentsAffected ? 'outage' : 'live',
      };
    }
    if (selectedId === 'exp') {
      return {
        title: 'Export Records',
        meta: 'op / faculty',
        detail: templateMap.get('export_op')?.description ?? '',
        freshness: `${state.apps.exam_portal.freshness_seconds}s ago`,
      };
    }
    if (selectedId === 'sub') {
      return {
        title: 'Submit Answer',
        meta: 'op / student',
        detail: templateMap.get('submit_op')?.description ?? '',
        freshness: studentsAffected ? '0/50' : '50/50',
      };
    }
    return {
      title: 'Exam Portal',
      meta: 'shared app',
      detail: 'Validates 15m local JWT; app-side sid list blocks revoked sessions.',
      freshness: `${state.apps.exam_portal.freshness_seconds}s ago`,
    };
  })();

  const portalStatusBadge = studentsAffected
    ? '503'
    : !calmMode && (s1Status === 'still_active' || (hasTwoSessions && s2Status === 'still_active'))
      ? '200'
      : state.exam_jwt_fix_enabled
        ? 'sid'
        : 'JWT';
  const portalSubtext = studentsAffected
    ? 'Offline outage'
    : !calmMode && (s1Status === 'still_active' || (hasTwoSessions && s2Status === 'still_active'))
      ? state.exam_jwt_fix_enabled
        ? 'Local JWT · sid ready'
        : 'Local JWT only'
      : state.exam_jwt_fix_enabled
        ? 'sid list enforcing'
        : 'Local JWT only';
  const exportTone: 'ok' | 'bad' | 'warn' = facultyExportBlocked
    ? 'warn'
    : calmMode || (s1Tone === 'ok' && (!hasTwoSessions || s2Tone === 'ok'))
      ? 'ok'
      : 'bad';

  const mobileCardClass = (tone: 'ok' | 'bad' | 'unk' | 'warn', selected: boolean) =>
    cn(
      'w-full cursor-pointer rounded-[4px] border px-3 py-2 text-left transition-colors',
      tone === 'ok'
        ? 'border-[#b9c9c2] bg-white'
        : tone === 'bad'
          ? 'border-[#c4281d] bg-white'
          : tone === 'warn'
            ? 'border-[#c78d4a] bg-white'
            : 'border-dashed border-unverified-stroke bg-[#f8f8f6]',
      selected && 'border-cobalt ring-1 ring-cobalt'
    );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Mobile / Narrow vertical flow view (zero horizontal clipping!) */}
      <div className="flex flex-col gap-4 bg-white px-3 py-3 md:hidden" aria-label="Mobile access graph">
        <div className="flex flex-col gap-2">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-ink-muted">
            Faculty access path
          </div>

          <button
            type="button"
            onClick={() => setSelectedId('actor')}
            className={mobileCardClass(actorTone, selectedId === 'actor')}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-ink">
                {scenario.actor_role === 'officer' ? 'Officer' : 'Faculty'} {scenario.actor_id}
              </span>
              <span className={cn('font-mono text-[11px] font-semibold', STATUS_INK[actorTone])}>
                {calmMode ? 'ON' : state.actor_disabled ? 'OFF' : 'FLAG'}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-ink-muted">Central campus IdP</div>
          </button>

          <div className="ml-3 flex flex-col gap-2 border-l-2 border-border pl-3">
            <button
              type="button"
              onClick={() => setSelectedId('email')}
              className={mobileCardClass(emailTone, selectedId === 'email')}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-ink">Email</span>
                <span className={cn('font-mono text-[11px] font-semibold tabular-nums', STATUS_INK[emailTone])}>
                  {calmMode || scenario.ground_truth === 'normal' ? '200' : state.apps.email.http_status}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">
                {calmMode || scenario.ground_truth === 'normal' ? 'Live check · OK' : pathStatusLabel(emailStatus)}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedId('s1')}
              className={mobileCardClass(s1Tone, selectedId === 's1')}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-ink">
                  {primarySession?.device_ref ?? 'D2'} · {primarySession?.session_ref ?? 'S8'}
                </span>
                <span className={cn('font-mono text-[11px] font-semibold tabular-nums', STATUS_INK[s1PreviewCut ? 'cobalt' : s1Tone])}>
                  {calmMode
                    ? '200'
                    : s1PreviewCut && s1Status !== 'blocked'
                      ? '→ 401'
                      : primarySession?.ops_restricted && s1Status === 'still_active'
                        ? '403'
                        : primarySession?.http_status ?? 200}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">
                {primarySession?.device_known ? 'Known device' : 'Unseen device (R2)'}
              </div>
            </button>

            {hasTwoSessions && secondarySession ? (
              <button
                type="button"
                onClick={() => setSelectedId('s2')}
                className={mobileCardClass(s2Tone, selectedId === 's2')}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-ink">
                    {secondarySession.device_ref} · {secondarySession.session_ref}
                  </span>
                  <span className={cn('font-mono text-[11px] font-semibold tabular-nums', STATUS_INK[s2PreviewCut ? 'cobalt' : s2Tone])}>
                    {calmMode
                      ? '200'
                      : s2PreviewCut && s2Status !== 'blocked'
                        ? '→ 401'
                        : secondarySession.ops_restricted && s2Status === 'still_active'
                          ? '403'
                          : secondarySession.http_status}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-ink-muted">Known device</div>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setSelectedId('storage')}
              className={mobileCardClass(storageTone, selectedId === 'storage')}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-ink">File Storage</span>
                <span className={cn('font-mono text-[11px] font-semibold tabular-nums', STATUS_INK[storageTone])}>
                  {calmMode || scenario.ground_truth === 'normal' ? '200' : state.apps.file_storage.http_status}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">
                {calmMode || scenario.ground_truth === 'normal' ? 'Separate store · OK' : pathStatusLabel(storageStatus)}
              </div>
            </button>
          </div>

          <div className="grid grid-cols-[1.4fr_1fr] gap-2">
            <button
              type="button"
              onClick={() => setSelectedId('exam_portal')}
              className={mobileCardClass(portalTone, selectedId === 'exam_portal')}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-ink">Exam Portal</span>
                <span className={cn('font-mono text-[11px] font-semibold tabular-nums', STATUS_INK[portalTone])}>
                  {portalStatusBadge}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">{portalSubtext}</div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedId('exp')}
              className={mobileCardClass(exportTone, selectedId === 'exp')}
            >
              <div className="text-[12.5px] font-semibold text-ink">Export</div>
              <div className="mt-0.5 font-mono text-[11px] text-ink-muted tabular-nums">
                {facultyExportBlocked ? '0/10 fac' : 'faculty'}
              </div>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border pt-3">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-ink-muted">
            Student access path (isolated)
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setSelectedId('students')}
              className={mobileCardClass(studentTone, selectedId === 'students')}
            >
              <div className="text-[12px] font-semibold text-ink">50 Students</div>
              <div className={cn('mt-0.5 font-mono text-[11px] font-semibold tabular-nums', STATUS_INK[studentTone])}>
                {studentsAffected ? '0/50' : '50/50'}
              </div>
            </button>
            <button
              type="button"
              onClick={() => setSelectedId('stusess')}
              className={mobileCardClass(studentTone, selectedId === 'stusess')}
            >
              <div className="text-[12px] font-semibold text-ink">Sessions</div>
              <div className="mt-0.5 text-[11px] text-ink-muted">Submit only</div>
            </button>
            <button
              type="button"
              onClick={() => setSelectedId('sub')}
              className={mobileCardClass(studentTone, selectedId === 'sub')}
            >
              <div className="text-[12px] font-semibold text-ink">Submit</div>
              <div className={cn('mt-0.5 font-mono text-[11px] font-semibold tabular-nums', STATUS_INK[studentTone])}>
                {studentsAffected ? '0/50' : '50/50'}
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Tablet / Desktop dynamic port-anchored SVG graph */}
      <div className="hidden min-h-0 flex-1 overflow-auto bg-white px-4 py-3 md:flex md:items-center md:justify-start lg:justify-center">
        <div
          ref={boardRef}
          className="relative h-[452px] w-[780px] shrink-0"
          role="region"
          aria-label="Dynamic typed access graph"
        >
          <svg
            className="pointer-events-none absolute inset-0 h-[452px] w-[780px] overflow-visible"
            width="780"
            height="452"
            aria-hidden="true"
          >
            <defs>
              <marker id="m-green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill={STROKE.ok} />
              </marker>
              <marker id="m-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill={STROKE.bad} />
              </marker>
              <marker id="m-slate" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill={STROKE.unk} />
              </marker>
              <marker id="m-amber" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill={STROKE.warn} />
              </marker>
              <marker id="m-cobalt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill={STROKE.cobalt} />
              </marker>
            </defs>
            {edges.map((edge) => (
              <path
                key={edge.id}
                d={edge.d}
                fill="none"
                stroke={edge.color}
                strokeWidth={edge.leakFlow ? '1.9' : '1.5'}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={edge.dashed ? '5 4' : undefined}
                markerEnd={`url(#${edge.marker})`}
                className={cn(
                  'transition-colors duration-200',
                  edge.leakFlow && 'edge-leak-flow'
                )}
              />
            ))}
          </svg>

          {edges
            .filter((e) => e.label && e.labelX !== undefined && e.labelY !== undefined)
            .map((e) => (
              <span
                key={`lbl-${e.id}`}
                style={{ left: e.labelX, top: e.labelY }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap bg-white px-1 font-mono text-[11px] text-ink-muted"
              >
                {e.label}
              </span>
            ))}

          {/* Plain typographic lane headers */}
          <div className="pointer-events-none absolute left-[214px] top-[104px] font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-ink-muted">
            Faculty access path
          </div>
          <div className="pointer-events-none absolute left-[214px] top-[366px] font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-ink-muted">
            Student access path (isolated)
          </div>

          {/* Actor */}
          <div
            ref={setRef('actor')}
            onClick={() => setSelectedId('actor')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedId('actor')}
            className={cn(nodeClass(actorTone, selectedId === 'actor'), 'left-[8px] top-[154px] w-[160px]')}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-ink">
                {scenario.actor_role === 'officer' ? 'Officer' : 'Faculty'} {scenario.actor_id}
              </span>
              <span className={cn('font-mono text-[11px] font-semibold', STATUS_INK[actorTone])}>
                {calmMode ? 'ON' : state.actor_disabled ? 'OFF' : 'FLAG'}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-ink-muted">Central campus IdP</div>
          </div>

          {/* 50 Students */}
          <div
            ref={setRef('students')}
            onClick={() => setSelectedId('students')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedId('students')}
            className={cn(nodeClass(studentTone, selectedId === 'students'), 'left-[8px] top-[388px] w-[160px]')}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-ink">50 Students</span>
              <span className={cn('font-mono text-[11px] font-semibold tabular-nums', STATUS_INK[studentTone])}>
                {studentsAffected ? '0/50' : '50/50'}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-ink-muted">
              {studentsAffected ? 'Exam halted' : 'Submitting live'}
            </div>
          </div>

          {/* Email */}
          <div
            ref={setRef('email')}
            onClick={() => setSelectedId('email')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedId('email')}
            className={cn(nodeClass(emailTone, selectedId === 'email'), 'left-[214px] top-[18px] w-[178px]')}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-ink">Email</span>
              <span className={cn('font-mono text-[11px] font-semibold tabular-nums', STATUS_INK[emailTone])}>
                {calmMode || scenario.ground_truth === 'normal'
                  ? '200'
                  : state.apps.email.http_status}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-ink-muted">
              {calmMode || scenario.ground_truth === 'normal'
                ? 'Live check · OK'
                : pathStatusLabel(emailStatus)}
            </div>
          </div>

          {/* Session 1 */}
          <div
            ref={setRef('s1')}
            onClick={() => setSelectedId('s1')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedId('s1')}
            className={cn(
              nodeClass(s1Tone, selectedId === 's1'),
              'left-[214px] w-[178px]',
              hasTwoSessions ? 'top-[128px]' : 'top-[168px]'
            )}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-ink">
                {primarySession?.device_ref ?? 'D2'} · {primarySession?.session_ref ?? 'S8'}
              </span>
              <span
                className={cn(
                  'font-mono text-[11px] font-semibold tabular-nums',
                  STATUS_INK[s1PreviewCut ? 'cobalt' : s1Tone]
                )}
              >
                {calmMode
                  ? '200'
                  : s1PreviewCut && s1Status !== 'blocked'
                    ? '→ 401'
                    : primarySession?.ops_restricted && s1Status === 'still_active'
                      ? '403'
                      : primarySession?.http_status ?? 200}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-ink-muted">
              {primarySession?.device_known ? 'Known device' : 'Unseen device (R2)'}
            </div>
          </div>

          {/* Session 2 */}
          {hasTwoSessions && secondarySession ? (
            <div
              ref={setRef('s2')}
              onClick={() => setSelectedId('s2')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedId('s2')}
              className={cn(nodeClass(s2Tone, selectedId === 's2'), 'left-[214px] top-[204px] w-[178px]')}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-ink">
                  {secondarySession.device_ref} · {secondarySession.session_ref}
                </span>
                <span
                  className={cn(
                    'font-mono text-[11px] font-semibold tabular-nums',
                    STATUS_INK[s2PreviewCut ? 'cobalt' : s2Tone]
                  )}
                >
                  {calmMode
                    ? '200'
                    : s2PreviewCut && s2Status !== 'blocked'
                      ? '→ 401'
                      : secondarySession.ops_restricted && s2Status === 'still_active'
                        ? '403'
                        : secondarySession.http_status}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">Known device</div>
            </div>
          ) : null}

          {/* File Storage */}
          <div
            ref={setRef('storage')}
            onClick={() => setSelectedId('storage')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedId('storage')}
            className={cn(nodeClass(storageTone, selectedId === 'storage'), 'left-[214px] top-[284px] w-[178px]')}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-ink">File Storage</span>
              <span className={cn('font-mono text-[11px] font-semibold tabular-nums', STATUS_INK[storageTone])}>
                {calmMode || scenario.ground_truth === 'normal'
                  ? '200'
                  : state.apps.file_storage.http_status}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-ink-muted">
              {calmMode || scenario.ground_truth === 'normal'
                ? 'Separate store · OK'
                : pathStatusLabel(storageStatus)}
            </div>
          </div>

          {/* Student Sessions */}
          <div
            ref={setRef('stusess')}
            onClick={() => setSelectedId('stusess')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedId('stusess')}
            className={cn(nodeClass(studentTone, selectedId === 'stusess'), 'left-[214px] top-[388px] w-[178px]')}
          >
            <div className="text-[12.5px] font-semibold text-ink">Student Sessions</div>
            <div className="mt-0.5 text-[11px] text-ink-muted">50 submit-only grants</div>
          </div>

          {/* Exam Portal */}
          <div
            ref={setRef('portal')}
            onClick={() => setSelectedId('exam_portal')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedId('exam_portal')}
            className={cn(nodeClass(portalTone, selectedId === 'exam_portal'), 'left-[456px] top-[166px] w-[160px]')}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-ink">Exam Portal</span>
              <span className={cn('font-mono text-[11px] font-semibold tabular-nums', STATUS_INK[portalTone])}>
                {studentsAffected
                  ? '503'
                  : !calmMode && (s1Status === 'still_active' || (hasTwoSessions && s2Status === 'still_active'))
                    ? '200'
                    : state.exam_jwt_fix_enabled
                      ? 'sid'
                      : 'JWT'}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-ink-muted">
              {studentsAffected
                ? 'Offline outage'
                : !calmMode && (s1Status === 'still_active' || (hasTwoSessions && s2Status === 'still_active'))
                  ? state.exam_jwt_fix_enabled
                    ? 'Local JWT · sid ready'
                    : 'Local JWT only'
                  : state.exam_jwt_fix_enabled
                    ? 'sid list enforcing'
                    : 'Local JWT only'}
            </div>
          </div>

          {/* Export */}
          <div
            ref={setRef('exp')}
            onClick={() => setSelectedId('exp')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedId('exp')}
            className={cn(
              nodeClass(
                facultyExportBlocked
                  ? 'warn'
                  : calmMode || (s1Tone === 'ok' && (!hasTwoSessions || s2Tone === 'ok'))
                    ? 'ok'
                    : 'bad',
                selectedId === 'exp'
              ),
              'left-[656px] top-[132px] w-[114px]'
            )}
          >
            <div className="text-[12px] font-semibold text-ink">Export</div>
            <div className="mt-0.5 font-mono text-[11px] text-ink-muted tabular-nums">
              {facultyExportBlocked ? '0/10 fac' : 'faculty'}
            </div>
          </div>

          {/* Submit */}
          <div
            ref={setRef('sub')}
            onClick={() => setSelectedId('sub')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedId('sub')}
            className={cn(nodeClass(studentTone, selectedId === 'sub'), 'left-[656px] top-[236px] w-[114px]')}
          >
            <div className="text-[12px] font-semibold text-ink">Submit</div>
            <div className="mt-0.5 font-mono text-[11px] text-ink-muted tabular-nums">
              {studentsAffected ? '0/50' : '50/50'}
            </div>
          </div>
        </div>
      </div>

      {/* Flush hairline inspector strip (stacks cleanly on mobile, zero overlap!) */}
      <div className="flex shrink-0 flex-col items-start gap-1.5 border-t border-border bg-white px-3 py-2 text-[12px] sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4">
        <div className="flex min-w-0 w-full flex-col gap-0.5 sm:w-auto sm:flex-1 sm:flex-row sm:items-baseline sm:gap-2.5">
          <div className="flex items-baseline justify-between gap-2 sm:shrink-0">
            <span className="font-mono text-[11px] font-semibold text-cobalt">
              {inspector.meta}
            </span>
            <span className="font-mono text-[11px] text-ink-muted tabular-nums sm:hidden">
              {inspector.freshness}
            </span>
          </div>
          <span className="text-ink-secondary leading-snug sm:truncate" title={inspector.detail}>
            <strong className="text-ink">{inspector.title}:</strong> {inspector.detail}
          </span>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-muted">
          <span className="inline-flex items-center whitespace-nowrap">
            <span className="mr-1.5 inline-block h-[2px] w-[14px] bg-blocked-stroke" />
            Blocked / Safe
          </span>
          <span className="inline-flex items-center whitespace-nowrap">
            <span className="mr-1.5 inline-block h-[2px] w-[14px] bg-active-stroke" />
            Active
          </span>
          <span className="inline-flex items-center whitespace-nowrap">
            <span className="mr-1.5 inline-block h-0 w-[14px] border-t-2 border-dashed border-unverified-stroke" />
            Unverified
          </span>
          <span className="hidden border-l border-border pl-2.5 font-mono tabular-nums sm:inline">
            {inspector.freshness}
          </span>
        </div>
      </div>
    </div>
  );
}
