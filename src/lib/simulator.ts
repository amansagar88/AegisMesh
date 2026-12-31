import scenariosRaw from '@/data/scenarios.json';
import actionsRaw from '@/data/containment-actions.json';
import studentsRaw from '@/data/students.json';
import { createWireEntry } from './api-wire';
import type {
  ApiWireEntry,
  AppId,
  AppState,
  AuditEvent,
  ContainmentActionDef,
  ContainmentActionId,
  IncidentState,
  PredictedImpact,
  ProbeReceipt,
  RetryAttempt,
  ScenarioFixture,
  SessionState,
  SimulatorAction,
  SimulatorSnapshot,
  SimulatorState,
} from './types';

export const SCENARIOS = scenariosRaw as ScenarioFixture[];
export const CONTAINMENT_ACTIONS = actionsRaw as ContainmentActionDef[];

export function getScenarioById(id: string): ScenarioFixture {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS.find((s) => s.id === 's6')!;
}

export function getActionDef(id: ContainmentActionId): ContainmentActionDef {
  return CONTAINMENT_ACTIONS.find((a) => a.id === id) ?? CONTAINMENT_ACTIONS[5];
}

function nowUtcIso(): string {
  return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
}

function cloneSnapshot(s: SimulatorState): SimulatorSnapshot {
  return {
    incident_state: s.incident_state,
    actor_disabled: s.actor_disabled,
    logout_sent: s.logout_sent,
    apps: {
      email: { ...s.apps.email },
      exam_portal: { ...s.apps.exam_portal },
      file_storage: { ...s.apps.file_storage },
    },
    sessions: s.sessions.map((sess) => ({ ...sess })),
    approved_actions: [...s.approved_actions],
    students_safe: s.students_safe,
    faculty_safe: s.faculty_safe,
    last_approver: s.last_approver,
    last_approved_at: s.last_approved_at,
    exam_jwt_fix_enabled: s.exam_jwt_fix_enabled,
    storage_503_enabled: s.storage_503_enabled,
    retry_attempts: s.retry_attempts.map((r) => ({ ...r })),
    status_banner: s.status_banner ? { ...s.status_banner } : null,
  };
}

function buildPendingRetries(): RetryAttempt[] {
  return ([0, 2, 5, 10] as const).map((delay_seconds) => ({
    delay_seconds,
    status: 'pending',
    http_status: null,
    outcome: null,
    target: 'exam_portal / file_storage',
    message: 'Awaiting check',
  }));
}

function evaluateIncidentState(
  scenario: ScenarioFixture,
  apps: Record<AppId, AppState>,
  sessions: SessionState[],
  portalOffline: boolean
): IncidentState {
  if (scenario.ground_truth === 'normal') return 'no_incident';
  if (scenario.ground_truth === 'review_only') return 'review_only';
  if (portalOffline) return 'incomplete';

  const anyActiveSession = sessions.some((s) => s.status === 'still_active');
  const anyUnverifiedApp = (['email', 'exam_portal', 'file_storage'] as AppId[]).some(
    (id) => apps[id].status === 'unverified' || apps[id].status === 'unavailable'
  );
  const anyActiveApp = (['email', 'exam_portal', 'file_storage'] as AppId[]).some(
    (id) => apps[id].status === 'still_active'
  );
  const allBlocked = (['email', 'exam_portal', 'file_storage'] as AppId[]).every(
    (id) => apps[id].status === 'blocked'
  );

  if (anyActiveSession || anyActiveApp || anyUnverifiedApp) return 'incomplete';
  if (allBlocked) return 'contained';
  return 'incomplete';
}

export function computeVerificationCoverage(state: SimulatorState): {
  verified: number;
  total: number;
  percent: number;
} {
  const appIds: AppId[] = ['email', 'exam_portal', 'file_storage'];
  const verified = appIds.filter((id) => {
    const app = state.apps[id];
    const isFresh = app.freshness_seconds <= 60;
    return isFresh && (app.status === 'blocked' || app.status === 'still_active');
  }).length;
  const total = appIds.length;
  return {
    verified,
    total,
    percent: Math.round((verified / total) * 1000) / 10,
  };
}

export function computePredictedImpact(
  state: SimulatorState,
  actionId: ContainmentActionId
): PredictedImpact {
  const def = getActionDef(actionId);
  const activeSessions = state.sessions.filter((s) => s.status === 'still_active');
  const hasS8 = state.sessions.some((s) => s.session_ref === 'S8' && s.status === 'still_active');
  const hasS9 = state.sessions.some((s) => s.session_ref === 'S9' && s.status === 'still_active');
  const jwtBlocked = !state.exam_jwt_fix_enabled && (actionId === 'revoke_s8' || actionId === 'revoke_all_f17');

  if (actionId === 'portal_offline') {
    return {
      action_id: actionId,
      residual_sessions: activeSessions.length,
      residual_label: 'Unavailable; not revoked',
      students_safe: 0,
      faculty_safe: 0,
      s8_will_block: false,
      s9_will_block: false,
      portal_will_offline: true,
      export_will_disable_all: false,
      ops_will_restrict: false,
      verdict: 'rejected',
      verdict_title: 'Rejected — severe outage',
      verdict_detail: 'Stops 50/50 student submissions and 10/10 faculty exports. An outage hides access; it does not revoke credentials.',
      blocked_by_jwt_vuln: false,
    };
  }

  if (actionId === 'wait_disable') {
    return {
      action_id: actionId,
      residual_sessions: activeSessions.length,
      residual_label: `${activeSessions.length} session${activeSessions.length === 1 ? '' : 's'}`,
      students_safe: 50,
      faculty_safe: 10,
      s8_will_block: false,
      s9_will_block: false,
      portal_will_offline: false,
      export_will_disable_all: false,
      ops_will_restrict: false,
      verdict: activeSessions.length === 0 ? 'recommended' : 'rejected',
      verdict_title: activeSessions.length === 0 ? 'No extra action needed' : 'Rejected — exposure remains',
      verdict_detail:
        activeSessions.length === 0
          ? 'All known sessions are already verified blocked.'
          : 'Central disablement does not revoke existing local JWT sessions.',
      blocked_by_jwt_vuln: false,
    };
  }

  if (actionId === 'revoke_s8') {
    const willBlockS8 = hasS8 && state.exam_jwt_fix_enabled;
    const remaining = activeSessions.filter((s) => !(s.session_ref === 'S8' && willBlockS8)).length;
    return {
      action_id: actionId,
      residual_sessions: remaining,
      residual_label: remaining === 0 ? '0 known sessions' : `${remaining} session${remaining === 1 ? '' : 's'} (${hasS9 ? 'S9' : 'active'})`,
      students_safe: 50,
      faculty_safe: 10,
      s8_will_block: willBlockS8,
      s9_will_block: false,
      portal_will_offline: false,
      export_will_disable_all: false,
      ops_will_restrict: false,
      verdict: jwtBlocked ? 'rejected' : remaining > 0 ? 'incomplete' : 'recommended',
      verdict_title: jwtBlocked
        ? 'Ignored by stateless JWT'
        : remaining > 0
          ? 'Incomplete — S9 stays open'
          : 'Closes remaining session',
      verdict_detail: jwtBlocked
        ? 'Enable the app-side sid revocation list fix first — local JWT ignores central revocation.'
        : remaining > 0
          ? 'Closes S8 (D2) only; known session S9 (D3) remains active and requires follow-up.'
          : def.rationale,
      blocked_by_jwt_vuln: jwtBlocked,
    };
  }

  if (actionId === 'disable_export_all') {
    return {
      action_id: actionId,
      residual_sessions: activeSessions.length,
      residual_label: `${activeSessions.length} sessions; other ops remain`,
      students_safe: 50,
      faculty_safe: 0,
      s8_will_block: false,
      s9_will_block: false,
      portal_will_offline: false,
      export_will_disable_all: true,
      ops_will_restrict: false,
      verdict: 'partial',
      verdict_title: 'Partial — breaks 10 faculty',
      verdict_detail: 'Disables /export for all 10 legitimate faculty while leaving F17 sessions valid for other operations.',
      blocked_by_jwt_vuln: false,
    };
  }

  if (actionId === 'restrict_f17') {
    return {
      action_id: actionId,
      residual_sessions: activeSessions.length,
      residual_label: `${activeSessions.length} sessions; 403 tested ops`,
      students_safe: 50,
      faculty_safe: 10,
      s8_will_block: false,
      s9_will_block: false,
      portal_will_offline: false,
      export_will_disable_all: false,
      ops_will_restrict: true,
      verdict: 'partial',
      verdict_title: 'Partial — 403 is not revocation',
      verdict_detail: 'Blocks tested operations (HTTP 403), but underlying sessions remain active. Incident stays open.',
      blocked_by_jwt_vuln: false,
    };
  }

  // revoke_all_f17
  return {
    action_id: actionId,
    residual_sessions: jwtBlocked ? activeSessions.length : 0,
    residual_label: jwtBlocked ? `${activeSessions.length} still active (no sid fix)` : '0 known sessions',
    students_safe: 50,
    faculty_safe: 10,
    s8_will_block: hasS8 && !jwtBlocked,
    s9_will_block: hasS9 && !jwtBlocked,
    portal_will_offline: false,
    export_will_disable_all: false,
    ops_will_restrict: false,
    verdict: jwtBlocked ? 'rejected' : 'recommended',
    verdict_title: jwtBlocked ? 'Blocked by stateless local JWT' : 'Smallest effective fix',
    verdict_detail: jwtBlocked
      ? 'With Exam Portal sid Revocation Fix OFF, retries keep returning 200 Active. Enable the sid list fix and re-verify.'
      : 'Removes all known F17 exam sessions (S8 + S9) while keeping 50/50 student submissions and 10/10 faculty exports online.',
    blocked_by_jwt_vuln: jwtBlocked,
  };
}

export function createInitialState(scenarioId: string, initialBeat?: number): SimulatorState {
  const scenario = getScenarioById(scenarioId);
  const students = studentsRaw.students.map((s) => ({
    ...s,
    status: 'confirmed' as const,
  }));
  const faculty = studentsRaw.faculty.map((f) => ({
    ...f,
    status: 'allowed' as const,
  }));

  const defaultBeat =
    typeof initialBeat === 'number' && initialBeat >= 1 && initialBeat <= scenario.beats.length
      ? initialBeat
      : scenario.id === 's6'
        ? 3
        : 1;

  const baseState: SimulatorState = {
    scenario_id: scenario.id,
    current_beat: defaultBeat,
    selected_action_id: scenario.recommended_action_id ?? 'revoke_all_f17',
    fast_forward: true,
    incident_state: scenario.initial_incident_state,
    actor_disabled: scenario.actor_disabled_initially,
    logout_sent: scenario.actor_disabled_initially,
    apps: {
      email: { ...scenario.apps.email },
      exam_portal: { ...scenario.apps.exam_portal },
      file_storage: { ...scenario.apps.file_storage },
    },
    sessions: scenario.sessions.map((s) => ({ ...s })),
    approved_actions: [],
    students_safe: 50,
    faculty_safe: 10,
    last_approver: null,
    last_approved_at: null,
    exam_jwt_fix_enabled: scenario.initial_exam_jwt_fix,
    storage_503_enabled: scenario.initial_storage_503,
    retry_attempts: buildPendingRetries(),
    status_banner: null,
    audit_events: scenario.initial_audit_events.map((e) => ({ ...e })),
    probe_receipts: scenario.initial_probes.map((p) => ({ ...p })),
    api_wire_log: [
      createWireEntry(
        'POST',
        '/demo/scenario',
        200,
        { scenario_id: scenario.id, storage_503: scenario.initial_storage_503 },
        { loaded: true, incident_id: scenario.incident_id }
      ),
      createWireEntry('GET', '/incidents', 200, undefined, {
        incident_id: scenario.incident_id,
        rules: scenario.rules_triggered,
        state: scenario.initial_incident_state,
      }),
      createWireEntry('GET', '/graph', 200, undefined, {
        nodes: 10,
        edges: 9,
        sessions: scenario.sessions.map((s) => s.session_ref),
      }),
    ],
    students,
    faculty,
    undo_stack: [],
    event_seq: 200,
    probe_seq: 300,
  };

  if (scenario.id === 's6' && defaultBeat > 1) {
    return applyBeatTransition(baseState, defaultBeat);
  }
  return baseState;
}

function appendEvent(state: SimulatorState, partial: Omit<AuditEvent, 'schema_version' | 'event_id' | 'timestamp' | 'is_simulated'>): {
  events: AuditEvent[];
  nextSeq: number;
} {
  const evt: AuditEvent = {
    schema_version: '1.0',
    event_id: `EVT-${state.event_seq}`,
    timestamp: nowUtcIso(),
    is_simulated: true,
    ...partial,
  };
  return { events: [evt, ...state.audit_events], nextSeq: state.event_seq + 1 };
}

function appendProbe(state: SimulatorState, partial: Omit<ProbeReceipt, 'test_id' | 'timestamp' | 'token_stored'>): {
  probes: ProbeReceipt[];
  nextSeq: number;
} {
  const prb: ProbeReceipt = {
    test_id: `PRB-${state.probe_seq}`,
    timestamp: nowUtcIso(),
    token_stored: false,
    ...partial,
  };
  return { probes: [prb, ...state.probe_receipts], nextSeq: state.probe_seq + 1 };
}

function applyActionExecution(
  state: SimulatorState,
  actionId: ContainmentActionId,
  approver: string,
  autoEnableJwtFix: boolean
): SimulatorState {
  const scenario = getScenarioById(state.scenario_id);
  const snapshot = cloneSnapshot(state);
  const now = nowUtcIso();
  const nextJwtFix = autoEnableJwtFix ? true : state.exam_jwt_fix_enabled;

  const apps: Record<AppId, AppState> = {
    email: { ...state.apps.email },
    exam_portal: { ...state.apps.exam_portal },
    file_storage: { ...state.apps.file_storage },
  };
  let sessions = state.sessions.map((s) => ({ ...s }));
  let students = state.students.map((s) => ({ ...s }));
  let faculty = state.faculty.map((f) => ({ ...f }));
  let studentsSafe = state.students_safe;
  let facultySafe = state.faculty_safe;
  let events = state.audit_events;
  let eventSeq = state.event_seq;
  let probes = state.probe_receipts;
  let probeSeq = state.probe_seq;
  let wireLog = state.api_wire_log;
  let retries: RetryAttempt[] = buildPendingRetries();
  let banner: SimulatorState['status_banner'] = null;

  const addWire = (entry: ApiWireEntry) => {
    wireLog = [entry, ...wireLog];
  };

  addWire(
    createWireEntry(
      'POST',
      '/containment/execute',
      200,
      { incident_id: scenario.incident_id, action_id: actionId, approved_by: approver },
      { accepted: true, status: 'logout_sent', idempotent: true }
    )
  );

  if (actionId === 'portal_offline') {
    apps.exam_portal = {
      ...apps.exam_portal,
      status: 'unavailable',
      http_status: 503,
      reason: 'Exam Portal taken offline — outage hides access; sessions are NOT revoked.',
      last_checked: now,
      freshness_seconds: 0,
      portal_offline: true,
    };
    students = students.map((s) => ({ ...s, status: 'blocked' }));
    faculty = faculty.map((f) => ({ ...f, status: 'blocked' }));
    studentsSafe = 0;
    facultySafe = 0;
    const ev = appendEvent({ ...state, audit_events: events, event_seq: eventSeq }, {
      account_id: scenario.actor_id,
      role: scenario.actor_role,
      device_ref: scenario.devices[0] ?? 'D2',
      session_ref: sessions[0]?.session_ref ?? 'S8',
      application: 'exam_portal',
      event_type: 'portal_state',
      operation: 'shutdown',
      resource_ref: 'EXAM-PORTAL',
      decision: 'unavailable',
      http_status: 503,
      bytes_transferred: 0,
      source_ip: scenario.source_ip,
      note: 'Portal offline: 0/50 students, 0/10 faculty.',
    });
    events = ev.events;
    eventSeq = ev.nextSeq;
    banner = {
      tone: 'bad',
      title: 'Outage caused — 0/50 students submitting',
      detail: 'Exam Portal is unavailable, but underlying credentials were NOT revoked. Undo or pick targeted revocation.',
    };
  } else if (actionId === 'disable_export_all') {
    apps.exam_portal = {
      ...apps.exam_portal,
      export_disabled_global: true,
      reason: '/export disabled globally — 10/10 faculty blocked; sessions still open for other ops.',
      last_checked: now,
      freshness_seconds: 0,
    };
    faculty = faculty.map((f) => ({ ...f, status: 'blocked' }));
    facultySafe = 0;
    const ev = appendEvent({ ...state, audit_events: events, event_seq: eventSeq }, {
      account_id: scenario.actor_id,
      role: scenario.actor_role,
      device_ref: scenario.devices[0] ?? 'D2',
      session_ref: sessions[0]?.session_ref ?? 'S8',
      application: 'exam_portal',
      event_type: 'policy_restriction',
      operation: 'export',
      resource_ref: 'GLOBAL-EXPORT',
      decision: 'denied',
      http_status: 403,
      bytes_transferred: 0,
      source_ip: scenario.source_ip,
      note: 'Global /export disabled; 0/10 faculty exports allowed.',
    });
    events = ev.events;
    eventSeq = ev.nextSeq;
    banner = {
      tone: 'warn',
      title: 'Partial mitigation — 0/10 faculty exports',
      detail: 'Other operations on active F17 sessions remain open. Not full containment.',
    };
  } else if (actionId === 'restrict_f17') {
    sessions = sessions.map((s) => ({
      ...s,
      ops_restricted: true,
      http_status: s.status === 'still_active' ? 403 : s.http_status,
      reason: s.status === 'still_active' ? 'Tested export returned 403; underlying session still active.' : s.reason,
      last_checked: now,
      freshness_seconds: 0,
    }));
    apps.exam_portal = {
      ...apps.exam_portal,
      http_status: 403,
      reason: '403 expected denial on tested op — does NOT prove whole session ended.',
      last_checked: now,
      freshness_seconds: 0,
    };
    const pr = appendProbe({ ...state, probe_receipts: probes, probe_seq: probeSeq }, {
      phase: 'after',
      application: 'exam_portal',
      session_ref: sessions[0]?.session_ref ?? 'S8',
      operation: 'export',
      http_status: 403,
      outcome: 'still_active',
      reason: 'HTTP 403 proves only the tested operation was denied, not session revocation.',
      freshness_seconds: 0,
    });
    probes = pr.probes;
    probeSeq = pr.nextSeq;
    banner = {
      tone: 'warn',
      title: 'HTTP 403 — incident remains Incomplete',
      detail: 'Tested operations are denied (403), but S8/S9 sessions remain valid. Revoke sessions to contain.',
    };
  } else if (actionId === 'revoke_s8' || actionId === 'revoke_all_f17') {
    if (!nextJwtFix) {
      // Stateless local JWT ignores revocation!
      retries = ([0, 2, 5, 10] as const).map((delay_seconds) => ({
        delay_seconds,
        status: 'completed',
        http_status: 200,
        outcome: 'still_active',
        target: actionId === 'revoke_s8' ? 'S8' : 'S8 + S9',
        message: '200 Active',
      }));
      const pr = appendProbe({ ...state, probe_receipts: probes, probe_seq: probeSeq }, {
        phase: 'after',
        application: 'exam_portal',
        session_ref: actionId === 'revoke_s8' ? 'S8' : 'S8+S9',
        operation: 'export',
        http_status: 200,
        outcome: 'still_active',
        reason: 'Stateless local JWT ignored revocation — enable the app-side sid revocation list fix.',
        freshness_seconds: 0,
      });
      probes = pr.probes;
      probeSeq = pr.nextSeq;
      addWire(
        createWireEntry('GET', `/verification/${scenario.incident_id}`, 200, undefined, {
          exam_portal: 200,
          note: 'sid revocation list fix disabled',
        })
      );
      banner = {
        tone: 'bad',
        title: 'Revocation ignored — stateless local JWT still returns 200',
        detail: 'Enable Exam Portal sid Revocation Fix and click Re-verify Paths to confirm 401 denial.',
      };
    } else if (scenario.slow_logout_5s) {
      retries = [
        { delay_seconds: 0, status: 'completed', http_status: 200, outcome: 'still_active', target: 'S8', message: '200 Active' },
        { delay_seconds: 2, status: 'completed', http_status: 200, outcome: 'still_active', target: 'S8', message: '200 Active' },
        { delay_seconds: 5, status: 'completed', http_status: 401, outcome: 'blocked', target: 'S8', message: '401 Revoked' },
        { delay_seconds: 10, status: 'pending', http_status: null, outcome: null, target: 'S8', message: 'Not needed' },
      ];
      sessions = sessions.map((s) => ({
        ...s,
        status: 'blocked',
        http_status: 401,
        reason: 'Propagation completed at T+5s; fresh 401 confirmed.',
        last_checked: now,
        freshness_seconds: 0,
      }));
      apps.exam_portal = {
        ...apps.exam_portal,
        status: 'blocked',
        http_status: 401,
        reason: 'Verified blocked at T+5s bounded retry.',
        last_checked: now,
        freshness_seconds: 0,
      };
      const pr = appendProbe({ ...state, probe_receipts: probes, probe_seq: probeSeq }, {
        phase: 'after',
        application: 'exam_portal',
        session_ref: 'S8',
        operation: 'export',
        http_status: 401,
        outcome: 'blocked',
        reason: 'Retries: 0s->200, 2s->200, 5s->401 (verified).',
        freshness_seconds: 0,
      });
      probes = pr.probes;
      probeSeq = pr.nextSeq;
      banner = {
        tone: 'ok',
        title: 'Slow logout caught at T+5s — fresh 401 verified',
        detail: 'Retries at 0s and 2s returned 200 Active before enforcement propagated at 5s.',
      };
    } else {
      const targetRefs =
        actionId === 'revoke_s8' ? ['S8'] : sessions.map((s) => s.session_ref);
      sessions = sessions.map((s) =>
        targetRefs.includes(s.session_ref)
          ? {
              ...s,
              status: 'blocked',
              http_status: 401,
              reason: `Revoked by ${approver} via app-side sid revocation list.`,
              last_checked: now,
              freshness_seconds: 0,
            }
          : s
      );
      const stillOpen = sessions.some((s) => s.status === 'still_active');
      apps.exam_portal = {
        ...apps.exam_portal,
        status: stillOpen ? 'still_active' : 'blocked',
        http_status: stillOpen ? 200 : 401,
        reason: stillOpen
          ? 'S8 revoked (401), but S9 (D3) remains active — follow-up required.'
          : 'All known F17 sessions verified 401 via app-side sid revocation list.',
        last_checked: now,
        freshness_seconds: 0,
        portal_offline: false,
      };
      retries = [
        {
          delay_seconds: 0,
          status: 'completed',
          http_status: stillOpen ? 200 : 401,
          outcome: stillOpen ? 'still_active' : 'blocked',
          target: targetRefs.join('+'),
          message: stillOpen ? 'S9 still 200' : '401 Revoked',
        },
        {
          delay_seconds: 2,
          status: 'completed',
          http_status: state.storage_503_enabled ? 503 : 401,
          outcome: state.storage_503_enabled ? 'unverified' : 'blocked',
          target: 'file_storage',
          message: state.storage_503_enabled ? '503 Unverif.' : '401 OK',
        },
        {
          delay_seconds: 5,
          status: 'completed',
          http_status: state.storage_503_enabled ? 503 : null,
          outcome: state.storage_503_enabled ? 'unverified' : null,
          target: 'file_storage',
          message: state.storage_503_enabled ? '503 Retry' : '—',
        },
        {
          delay_seconds: 10,
          status: state.storage_503_enabled ? 'completed' : 'pending',
          http_status: state.storage_503_enabled ? 503 : null,
          outcome: state.storage_503_enabled ? 'unverified' : null,
          target: 'file_storage',
          message: state.storage_503_enabled ? 'Deadline' : '—',
        },
      ];
      const ev = appendEvent({ ...state, audit_events: events, event_seq: eventSeq }, {
        account_id: scenario.actor_id,
        role: scenario.actor_role,
        device_ref: targetRefs.includes('S9') ? 'D2+D3' : 'D2',
        session_ref: targetRefs.join('+'),
        application: 'exam_portal',
        event_type: 'session_revoke',
        operation: 'revoke_sid',
        resource_ref: targetRefs.join(','),
        decision: 'denied',
        http_status: 401,
        bytes_transferred: 0,
        source_ip: scenario.source_ip,
        note: `Approved by ${approver}.`,
      });
      events = ev.events;
      eventSeq = ev.nextSeq;

      const pr = appendProbe({ ...state, probe_receipts: probes, probe_seq: probeSeq }, {
        phase: 'after',
        application: 'exam_portal',
        session_ref: targetRefs.join('+'),
        operation: 'export',
        http_status: stillOpen ? 200 : 401,
        outcome: stillOpen ? 'still_active' : 'blocked',
        reason: stillOpen
          ? 'S8 returned 401, but S9 still genuinely returned 200.'
          : 'Fresh 401 denial confirmed via sid revocation list.',
        freshness_seconds: 0,
      });
      probes = pr.probes;
      probeSeq = pr.nextSeq;

      addWire(
        createWireEntry('GET', `/verification/${scenario.incident_id}`, state.storage_503_enabled ? 503 : 401, undefined, {
          email: 401,
          exam_portal: stillOpen ? 200 : 401,
          file_storage: state.storage_503_enabled ? 503 : 401,
          coverage: state.storage_503_enabled ? '2/3' : '3/3',
        })
      );

      banner = stillOpen
        ? {
            tone: 'warn',
            title: 'Follow-up required — S9 (D3) still returns 200',
            detail: 'S8 is revoked (401), but second session S9 remains open. Execute Revoke all F17 exam sessions.',
          }
        : state.storage_503_enabled
          ? {
              tone: 'unk',
              title: 'Exam Portal blocked (401), incident still open (2/3 verified)',
              detail: 'File Storage returned 503. Turn off Storage 503 Switch and Re-verify Paths to reach 3/3 Contained.',
            }
          : {
              tone: 'ok',
              title: 'Contained — 3/3 paths verified, 50/50 students safe',
              detail: `Approved by ${approver}. All known F17 sessions revoked (401); 50/50 student receipts preserved.`,
            };
    }
  } else {
    banner = {
      tone: 'warn',
      title: 'Central disablement only — residual access check complete',
      detail: 'No additional revocation sent. Local JWT sessions remain open if unrevoked.',
    };
  }

  const incidentState = evaluateIncidentState(
    scenario,
    apps,
    sessions,
    Boolean(apps.exam_portal.portal_offline)
  );

  return {
    ...state,
    incident_state: incidentState,
    actor_disabled: true,
    logout_sent: true,
    apps,
    sessions,
    students,
    faculty,
    students_safe: studentsSafe,
    faculty_safe: facultySafe,
    approved_actions: [...state.approved_actions, actionId],
    last_approver: approver,
    last_approved_at: now,
    exam_jwt_fix_enabled: nextJwtFix,
    retry_attempts: retries,
    audit_events: events,
    event_seq: eventSeq,
    probe_receipts: probes,
    probe_seq: probeSeq,
    api_wire_log: wireLog,
    undo_stack: [...state.undo_stack, snapshot],
    status_banner: banner,
  };
}

function applyBeatTransition(state: SimulatorState, beat: number): SimulatorState {
  const scenario = getScenarioById(state.scenario_id);

  if (scenario.id === 's5') {
    if (beat >= 3) {
      const resolved = applyActionExecution(
        { ...state, storage_503_enabled: false, exam_jwt_fix_enabled: true },
        'revoke_s8',
        'IT-Admin-01',
        true
      );
      return { ...resolved, current_beat: beat };
    }
    return { ...createInitialState('s5', beat), current_beat: beat };
  }

  if (scenario.id === 's7') {
    if (beat === 1) {
      return {
        ...createInitialState('s7', 1),
        current_beat: 1,
        incident_state: 'verifying',
        retry_attempts: [
          { delay_seconds: 0, status: 'completed', target: 'exam_portal:S8', http_status: 200, outcome: 'still_active', message: 'T+0s still active (propagation lag).' },
          { delay_seconds: 2, status: 'pending', target: 'exam_portal:S8', http_status: null, outcome: 'pending', message: 'Scheduled retry at 2s.' },
          { delay_seconds: 5, status: 'pending', target: 'exam_portal:S8', http_status: null, outcome: 'pending', message: 'Scheduled retry at 5s.' },
          { delay_seconds: 10, status: 'pending', target: 'exam_portal:S8', http_status: null, outcome: 'pending', message: 'Deadline 10s.' },
        ],
      };
    }
    if (beat === 2) {
      return {
        ...createInitialState('s7', 2),
        current_beat: 2,
        incident_state: 'verifying',
        retry_attempts: [
          { delay_seconds: 0, status: 'completed', target: 'exam_portal:S8', http_status: 200, outcome: 'still_active', message: 'T+0s still active.' },
          { delay_seconds: 2, status: 'completed', target: 'exam_portal:S8', http_status: 200, outcome: 'still_active', message: 'T+2s still propagating — retrying.' },
          { delay_seconds: 5, status: 'pending', target: 'exam_portal:S8', http_status: null, outcome: 'pending', message: 'Scheduled retry at 5s.' },
          { delay_seconds: 10, status: 'pending', target: 'exam_portal:S8', http_status: null, outcome: 'pending', message: 'Deadline 10s.' },
        ],
      };
    }
    const resolved = applyActionExecution(
      { ...state, storage_503_enabled: false, exam_jwt_fix_enabled: true },
      'revoke_all_f17',
      'IT-Admin-01',
      true
    );
    return { ...resolved, current_beat: beat };
  }

  if (scenario.id === 's8') {
    const base = createInitialState('s8', beat);
    return {
      ...base,
      current_beat: beat,
      retry_attempts: [
        { delay_seconds: 0, status: 'completed', target: 'file_storage:S8', http_status: 503, outcome: 'unverified', message: '503 Service Unavailable.' },
        { delay_seconds: 2, status: 'completed', target: 'file_storage:S8', http_status: 503, outcome: 'unverified', message: '503 Service Unavailable.' },
        { delay_seconds: 5, status: beat >= 2 ? 'completed' : 'pending', target: 'file_storage:S8', http_status: beat >= 2 ? 503 : null, outcome: beat >= 2 ? 'unverified' : 'pending', message: '503 Service Unavailable.' },
        { delay_seconds: 10, status: beat >= 2 ? 'completed' : 'pending', target: 'file_storage:S8', http_status: beat >= 2 ? 504 : null, outcome: beat >= 2 ? 'unverified' : 'pending', message: 'Timeout at retry deadline.' },
      ],
    };
  }

  if (scenario.id === 's9') {
    if (beat >= 3) {
      const resolved = applyActionExecution(
        { ...state, storage_503_enabled: false, exam_jwt_fix_enabled: true },
        'revoke_all_f17',
        'IT-Admin-01',
        true
      );
      return { ...resolved, current_beat: beat };
    }
    return { ...createInitialState('s9', beat), current_beat: beat };
  }

  if (scenario.id !== 's6') {
    return { ...state, current_beat: beat };
  }

  if (beat === 1) {
    return {
      ...state,
      current_beat: 1,
      incident_state: 'detected',
      actor_disabled: false,
      logout_sent: false,
      storage_503_enabled: false,
      apps: {
        email: {
          ...state.apps.email,
          status: 'still_active',
          http_status: 200,
          reason: 'Account not disabled yet — IT action required.',
          freshness_seconds: 1,
        },
        exam_portal: {
          ...state.apps.exam_portal,
          status: 'still_active',
          http_status: 200,
          reason: 'Suspicious export active: 4 classes (120 MB) from unseen device D2.',
          freshness_seconds: 0,
        },
        file_storage: {
          ...state.apps.file_storage,
          status: 'still_active',
          http_status: 200,
          reason: 'Account not disabled yet — normal reachability.',
          freshness_seconds: 1,
        },
      },
      status_banner: {
        tone: 'bad',
        title: 'Correlated alert raised — R2 + R3 + R4',
        detail: 'F17 accessed 4 distinct classes and 120 MB in 5 min from unseen device D2.',
      },
    };
  }

  if (beat === 2) {
    return {
      ...state,
      current_beat: 2,
      incident_state: 'incomplete',
      actor_disabled: true,
      logout_sent: true,
      storage_503_enabled: true,
      apps: {
        email: {
          ...state.apps.email,
          status: 'blocked',
          http_status: 401,
          reason: 'Central disablement checked on every request (RFC 7662).',
          freshness_seconds: 1,
        },
        exam_portal: {
          ...state.apps.exam_portal,
          status: 'still_active',
          http_status: 200,
          reason: '2 active sessions (S8, S9) still pass local JWT signature check.',
          freshness_seconds: 1,
        },
        file_storage: {
          ...state.apps.file_storage,
          status: 'unverified',
          http_status: 503,
          reason: 'Storage verification endpoint returned 503; outage cannot prove revocation.',
          freshness_seconds: 1,
        },
      },
      status_banner: {
        tone: 'warn',
        title: 'Logout sent (200) — Exam Portal still returns 200',
        detail: 'Email blocked (401). Exam Portal local JWT still active (S8 + S9). File Storage unverified (503).',
      },
    };
  }

  if (beat === 3) {
    return {
      ...state,
      current_beat: 3,
      selected_action_id: 'revoke_all_f17',
      storage_503_enabled: false,
      apps: {
        ...state.apps,
        file_storage: {
          ...state.apps.file_storage,
          status: 'blocked',
          http_status: 401,
          reason: 'Fresh re-check confirmed File Storage session ended (401).',
          freshness_seconds: 1,
        },
      },
      status_banner: {
        tone: 'unk',
        title: 'Compare 6 candidate responses before approval',
        detail: 'Storage confirmed blocked (401). Preview offline (0/50) vs S8-only (S9 open) vs targeted revocation.',
      },
    };
  }

  if (beat === 4) {
    const cleanState: SimulatorState = {
      ...state,
      current_beat: 4,
      storage_503_enabled: false,
      exam_jwt_fix_enabled: true,
      apps: {
        ...state.apps,
        file_storage: {
          ...state.apps.file_storage,
          status: 'blocked',
          http_status: 401,
          reason: 'Fresh re-check confirmed File Storage blocked (401).',
          freshness_seconds: 1,
        },
      },
    };
    return applyActionExecution(cleanState, 'revoke_all_f17', 'IT-Admin-01', true);
  }

  // Beat 5: Mutates Scenario 6 in place by flipping File Storage 503 ON -> reopens incident!
  const withResolved =
    state.sessions.some((s) => s.status === 'still_active')
      ? applyActionExecution(
          { ...state, storage_503_enabled: false, exam_jwt_fix_enabled: true },
          'revoke_all_f17',
          'IT-Admin-01',
          true
        )
      : state;
  return {
    ...simulatorReducer(withResolved, { type: 'TOGGLE_STORAGE_503', enabled: true }),
    current_beat: 5,
  };
}

export function simulatorReducer(state: SimulatorState, action: SimulatorAction): SimulatorState {
  switch (action.type) {
    case 'LOAD_SCENARIO':
      return createInitialState(action.scenario_id, action.beat);

    case 'RESET_SCENARIO':
      return createInitialState(state.scenario_id, 1);

    case 'SET_BEAT':
      return applyBeatTransition(state, action.beat);

    case 'SELECT_ACTION':
      return {
        ...state,
        selected_action_id: action.action_id,
        api_wire_log: [
          createWireEntry(
            'POST',
            '/containment/simulate',
            200,
            { incident_id: getScenarioById(state.scenario_id).incident_id, action_id: action.action_id },
            { predicted_residual: computePredictedImpact(state, action.action_id).residual_sessions }
          ),
          ...state.api_wire_log,
        ],
      };

    case 'EXECUTE_ACTION':
      return applyActionExecution(
        state,
        action.action_id,
        action.approver,
        Boolean(action.auto_enable_jwt_fix)
      );

    case 'UNDO_LAST_ACTION': {
      if (state.undo_stack.length === 0) return state;
      const prev = state.undo_stack[state.undo_stack.length - 1];
      return {
        ...state,
        ...prev,
        students: state.students.map((s) => ({
          ...s,
          status: prev.students_safe === 50 ? 'confirmed' : 'blocked',
        })),
        faculty: state.faculty.map((f) => ({
          ...f,
          status: prev.faculty_safe === 10 ? 'allowed' : 'blocked',
        })),
        undo_stack: state.undo_stack.slice(0, -1),
      };
    }

    case 'TOGGLE_STORAGE_503': {
      const next = action.enabled !== undefined ? action.enabled : !state.storage_503_enabled;
      const scenario = getScenarioById(state.scenario_id);
      const now = nowUtcIso();
      const apps: Record<AppId, AppState> = {
        ...state.apps,
        file_storage: next
          ? {
              ...state.apps.file_storage,
              status: 'unverified',
              http_status: 503,
              reason: '503 / timeout returned by File Storage failure switch; cannot prove revocation.',
              last_checked: now,
              freshness_seconds: 0,
            }
          : {
              ...state.apps.file_storage,
              status: 'pending',
              http_status: 200,
              reason: 'Failure switch cleared — click Re-verify Paths for fresh evidence.',
              last_checked: now,
              freshness_seconds: 0,
            },
      };

      const wasContained = state.incident_state === 'contained';
      const nextIncidentState = evaluateIncidentState(
        scenario,
        apps,
        state.sessions,
        Boolean(apps.exam_portal.portal_offline)
      );

      const ev = next
        ? appendEvent(state, {
            account_id: scenario.actor_id,
            role: scenario.actor_role,
            device_ref: scenario.devices[0] ?? 'D2',
            session_ref: state.sessions[0]?.session_ref ?? 'S8',
            application: 'file_storage',
            event_type: wasContained ? 'incident_reopened' : 'verification_probe',
            operation: 'read',
            resource_ref: 'DRIVE-ROOT',
            decision: 'unverified',
            http_status: 503,
            bytes_transferred: 0,
            source_ip: scenario.source_ip,
            note: wasContained ? 'Later failing check reopened contained incident.' : '503 switch enabled.',
          })
        : { events: state.audit_events, nextSeq: state.event_seq };

      const pr = next
        ? appendProbe(state, {
            phase: 'recheck',
            application: 'file_storage',
            session_ref: state.sessions[0]?.session_ref ?? 'S8',
            operation: 'read',
            http_status: 503,
            outcome: 'unverified',
            reason: 'Storage returned 503 — incident reopened / kept open.',
            freshness_seconds: 0,
          })
        : { probes: state.probe_receipts, nextSeq: state.probe_seq };

      const retries: RetryAttempt[] = next
        ? ([0, 2, 5, 10] as const).map((delay_seconds) => ({
            delay_seconds,
            status: 'completed',
            http_status: 503,
            outcome: 'unverified',
            target: 'file_storage',
            message: delay_seconds === 10 ? 'Deadline' : '503 T/O',
          }))
        : state.retry_attempts;

      return {
        ...state,
        storage_503_enabled: next,
        apps,
        incident_state: nextIncidentState,
        audit_events: ev.events,
        event_seq: ev.nextSeq,
        probe_receipts: pr.probes,
        probe_seq: pr.nextSeq,
        retry_attempts: retries,
        api_wire_log: [
          createWireEntry('GET', `/verification/${scenario.incident_id}`, next ? 503 : 200, undefined, {
            file_storage: next ? 503 : 'pending_reverify',
            reopened: wasContained && next,
          }),
          ...state.api_wire_log,
        ],
        status_banner: next
          ? {
              tone: 'unk',
              title: wasContained
                ? 'Incident reopened — File Storage returned 503'
                : 'File Storage unverified (503 / timeout)',
              detail: 'A missing answer is never a successful block. Verification coverage dropped to 2/3 (66.7%).',
            }
          : {
              tone: 'warn',
              title: 'Storage failure switch cleared — re-verification required',
              detail: 'Click Re-verify Paths to collect a fresh probe result before closing the incident.',
            },
      };
    }

    case 'TOGGLE_EXAM_JWT_FIX': {
      const next = action.enabled !== undefined ? action.enabled : !state.exam_jwt_fix_enabled;
      return {
        ...state,
        exam_jwt_fix_enabled: next,
        status_banner: next
          ? {
              tone: 'ok',
              title: 'Exam Portal sid revocation list enabled',
              detail: 'Protected requests now check revoked sessions on every call. Execute or Re-verify Paths to test.',
            }
          : {
              tone: 'bad',
              title: 'Exam Portal reverted to stateless local JWT',
              detail: 'Central disablement and sid revocation will be ignored until token expiry (15 min).',
            },
      };
    }

    case 'TOGGLE_FAST_FORWARD':
      return {
        ...state,
        fast_forward: action.enabled !== undefined ? action.enabled : !state.fast_forward,
      };

    case 'REVERIFY_PATHS': {
      const scenario = getScenarioById(state.scenario_id);
      const now = nowUtcIso();
      const apps: Record<AppId, AppState> = {
        email: { ...state.apps.email, last_checked: now, freshness_seconds: 0 },
        exam_portal: { ...state.apps.exam_portal, last_checked: now, freshness_seconds: 0 },
        file_storage: state.storage_503_enabled
          ? {
              ...state.apps.file_storage,
              status: 'unverified',
              http_status: 503,
              reason: '503 / timeout on fresh re-check; cannot infer denial.',
              last_checked: now,
              freshness_seconds: 0,
            }
          : {
              ...state.apps.file_storage,
              status: 'blocked',
              http_status: 401,
              reason: 'Fresh re-check confirmed File Storage session revoked (401).',
              last_checked: now,
              freshness_seconds: 0,
            },
      };

      const sessions = state.sessions.map((s) => {
        if (s.status === 'unverified') {
          return {
            ...s,
            status: 'blocked' as const,
            http_status: 401,
            reason: 'Fresh probe after restart confirmed session revoked (401).',
            last_checked: now,
            freshness_seconds: 0,
          };
        }
        return { ...s, last_checked: now, freshness_seconds: 0 };
      });

      if (apps.exam_portal.status === 'unverified' && !apps.exam_portal.portal_offline) {
        apps.exam_portal = {
          ...apps.exam_portal,
          status: 'blocked',
          http_status: 401,
          reason: 'Fresh probe replaced stale claim — confirmed 401.',
        };
      }

      const incidentState = evaluateIncidentState(
        scenario,
        apps,
        sessions,
        Boolean(apps.exam_portal.portal_offline)
      );

      const pr = appendProbe(state, {
        phase: 'recheck',
        application: 'file_storage',
        session_ref: sessions[0]?.session_ref ?? 'S8',
        operation: 'read',
        http_status: state.storage_503_enabled ? 503 : 401,
        outcome: state.storage_503_enabled ? 'unverified' : 'blocked',
        reason: state.storage_503_enabled
          ? 'Fresh re-check still returned 503.'
          : 'Fresh re-check confirmed 401 denial.',
        freshness_seconds: 0,
      });

      return {
        ...state,
        apps,
        sessions,
        incident_state: incidentState,
        probe_receipts: pr.probes,
        probe_seq: pr.nextSeq,
        api_wire_log: [
          createWireEntry(
            'GET',
            `/verification/${scenario.incident_id}`,
            state.storage_503_enabled ? 503 : 200,
            undefined,
            {
              email: apps.email.http_status,
              exam_portal: apps.exam_portal.http_status,
              file_storage: apps.file_storage.http_status,
              incident_state: incidentState,
            }
          ),
          ...state.api_wire_log,
        ],
        status_banner:
          incidentState === 'contained'
            ? {
                tone: 'ok',
                title: 'Fresh probe verified — incident Contained (3/3)',
                detail: 'All in-scope access paths have fresh blocking evidence.',
              }
            : {
                tone: 'unk',
                title: 'Fresh probe complete — verification gap remains',
                detail: 'At least one path is still active or unverified; incident stays open.',
              },
      };
    }

    case 'COMMIT_RETRY_TICK': {
      const retries = state.retry_attempts.map((r) =>
        r.delay_seconds === action.delay_seconds ? { ...r, status: 'completed' as const } : r
      );
      return { ...state, retry_attempts: retries };
    }

    default:
      return state;
  }
}
