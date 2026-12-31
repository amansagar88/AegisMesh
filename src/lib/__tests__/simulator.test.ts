import { describe, it, expect } from 'vitest';
import {
  createInitialState,
  simulatorReducer,
  computeVerificationCoverage,
  computePredictedImpact,
  SCENARIOS,
} from '@/lib/simulator';

describe('AegisMesh simulation engine', () => {
  it('loads all 10 Team Brief V2 scenarios cleanly', () => {
    expect(SCENARIOS).toHaveLength(10);
    const ids = SCENARIOS.map((s) => s.id);
    expect(ids).toEqual(['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10']);
  });

  it('s6 Beat 2 disables F17, leaves Exam Portal 200 (S8 + S9), and emits sanitized v1.0 events', () => {
    const s = createInitialState('s6', 2);
    expect(s.actor_disabled).toBe(true);
    expect(s.apps.email.status).toBe('blocked');
    expect(s.apps.email.http_status).toBe(401);
    expect(s.apps.exam_portal.status).toBe('still_active');
    expect(s.apps.exam_portal.http_status).toBe(200);
    expect(s.sessions.filter((x) => x.status === 'still_active')).toHaveLength(2);
    expect(s.apps.file_storage.status).toBe('unverified');

    for (const evt of s.audit_events) {
      expect(evt.schema_version).toBe('1.0');
      expect(evt.is_simulated).toBe(true);
      expect(JSON.stringify(evt)).not.toMatch(/bearer|password|secret|raw_token/i);
    }
  });

  it('Review Focus 1: stateless local JWT ignores revocation when sid fix is OFF', () => {
    let s = createInitialState('s6', 3);
    s = simulatorReducer(s, { type: 'TOGGLE_EXAM_JWT_FIX', enabled: false });
    expect(computePredictedImpact(s, 'revoke_all_f17').blocked_by_jwt_vuln).toBe(true);

    s = simulatorReducer(s, {
      type: 'EXECUTE_ACTION',
      action_id: 'revoke_all_f17',
      approver: 'IT-Admin-01',
      auto_enable_jwt_fix: false,
    });
    expect(s.sessions.every((x) => x.status === 'still_active' && x.http_status === 200)).toBe(true);
    expect(s.incident_state).toBe('incomplete');
    expect(s.retry_attempts.every((r) => r.http_status === 200)).toBe(true);
  });

  it('Review Focus 2: toggling Storage 503 ON after Contained reopens incident without mutating history', () => {
    let s = createInitialState('s6', 4);
    expect(s.incident_state).toBe('contained');
    expect(computeVerificationCoverage(s)).toEqual({ verified: 3, total: 3, percent: 100 });
    const prevProbeCount = s.probe_receipts.length;
    const prevProbeSnapshot = JSON.stringify(s.probe_receipts);

    s = simulatorReducer(s, { type: 'TOGGLE_STORAGE_503', enabled: true });
    expect(s.incident_state).toBe('incomplete');
    expect(computeVerificationCoverage(s)).toEqual({ verified: 2, total: 3, percent: 66.7 });
    expect(s.probe_receipts.length).toBe(prevProbeCount + 1);
    expect(JSON.stringify(s.probe_receipts.slice(1))).toBe(prevProbeSnapshot);
  });

  it('Review Focus 3: action #5 (403) stays incomplete; S8-only leaves S9 active until follow-up', () => {
    let s = createInitialState('s6', 3);
    s = simulatorReducer(s, {
      type: 'EXECUTE_ACTION',
      action_id: 'restrict_f17',
      approver: 'IT-Admin-01',
    });
    expect(s.incident_state).toBe('incomplete');
    expect(s.apps.exam_portal.http_status).toBe(403);

    let s2 = createInitialState('s6', 3);
    s2 = simulatorReducer(s2, {
      type: 'EXECUTE_ACTION',
      action_id: 'revoke_s8',
      approver: 'IT-Admin-01',
    });
    expect(s2.sessions.find((x) => x.session_ref === 'S8')?.status).toBe('blocked');
    expect(s2.sessions.find((x) => x.session_ref === 'S9')?.status).toBe('still_active');
    expect(s2.incident_state).toBe('incomplete');

    s2 = simulatorReducer(s2, {
      type: 'EXECUTE_ACTION',
      action_id: 'revoke_all_f17',
      approver: 'IT-Admin-01',
    });
    expect(s2.sessions.every((x) => x.status === 'blocked')).toBe(true);
    expect(s2.incident_state).toBe('contained');
  });

  it('Review Focus 4: portal_offline drops students to 0/50 and faculty to 0/10; undo restores both', () => {
    let s = createInitialState('s6', 3);
    s = simulatorReducer(s, {
      type: 'EXECUTE_ACTION',
      action_id: 'portal_offline',
      approver: 'IT-Admin-01',
    });
    expect(s.students_safe).toBe(0);
    expect(s.faculty_safe).toBe(0);
    expect(s.students.every((x) => x.status === 'blocked')).toBe(true);
    expect(s.incident_state).toBe('incomplete');

    s = simulatorReducer(s, { type: 'UNDO_LAST_ACTION' });
    expect(s.students_safe).toBe(50);
    expect(s.faculty_safe).toBe(10);
    expect(s.students.every((x) => x.status === 'confirmed')).toBe(true);
  });

  it('Review Focus 5: non-incidents, slow logout 5s, and stale status 94s behave faithfully', () => {
    expect(createInitialState('s1').incident_state).toBe('no_incident');
    expect(createInitialState('s2').incident_state).toBe('no_incident');
    expect(createInitialState('s3').incident_state).toBe('review_only');

    let s7 = createInitialState('s7');
    s7 = simulatorReducer(s7, {
      type: 'EXECUTE_ACTION',
      action_id: 'revoke_all_f17',
      approver: 'IT-Admin-01',
    });
    expect(s7.retry_attempts[0].http_status).toBe(200);
    expect(s7.retry_attempts[1].http_status).toBe(200);
    expect(s7.retry_attempts[2].http_status).toBe(401);
    expect(s7.incident_state).toBe('contained');

    const s10 = createInitialState('s10');
    expect(s10.apps.exam_portal.status).toBe('unverified');
    expect(s10.apps.exam_portal.freshness_seconds).toBe(94);
    expect(s10.incident_state).toBe('incomplete');
  });

  it('Beat 5 mutates s6 in place and RESET_SCENARIO restores initial snapshot', () => {
    let s = createInitialState('s6', 4);
    expect(s.incident_state).toBe('contained');
    s = simulatorReducer(s, { type: 'SET_BEAT', beat: 5 });
    expect(s.scenario_id).toBe('s6');
    expect(s.sessions.every((x) => x.status === 'blocked')).toBe(true);
    expect(s.storage_503_enabled).toBe(true);
    expect(s.incident_state).toBe('incomplete');

    const reset = simulatorReducer(s, { type: 'RESET_SCENARIO' });
    expect(reset.current_beat).toBe(1);
    expect(reset.approved_actions).toHaveLength(0);
  });
});
