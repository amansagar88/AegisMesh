export type AppId = 'email' | 'exam_portal' | 'file_storage';

export type PathStatus =
  | 'blocked'
  | 'still_active'
  | 'unverified'
  | 'pending'
  | 'unavailable';

export type IncidentState =
  | 'detected'
  | 'approved'
  | 'logout_sent'
  | 'verifying'
  | 'contained'
  | 'incomplete'
  | 'review_only'
  | 'no_incident';

export type ContainmentActionId =
  | 'wait_disable'
  | 'portal_offline'
  | 'revoke_s8'
  | 'disable_export_all'
  | 'restrict_f17'
  | 'revoke_all_f17';

export type GroundTruthLabel = 'normal' | 'review_only' | 'incident' | 'excluded';

export type ScenarioCategory =
  | 'Baseline'
  | 'Detection'
  | 'Containment'
  | 'Failure Mode';

export type VerdictKind = 'recommended' | 'incomplete' | 'partial' | 'rejected';

/**
 * Audit event schema v1.0 (Team Brief V2, p. 6).
 * Strictly sanitized: never contains raw tokens, passwords, cookies, or session secrets.
 */
export interface AuditEvent {
  schema_version: '1.0';
  event_id: string;
  timestamp: string;
  account_id: string;
  role: 'lecturer' | 'officer' | 'student';
  device_ref: string;
  session_ref: string;
  application: AppId | 'campus_idp';
  event_type:
    | 'resource_access'
    | 'account_disable'
    | 'logout_request'
    | 'session_revoke'
    | 'verification_probe'
    | 'policy_restriction'
    | 'incident_reopened'
    | 'portal_state';
  operation: string;
  resource_ref: string;
  decision: 'allowed' | 'denied' | 'acknowledged' | 'unverified' | 'unavailable';
  http_status: number;
  bytes_transferred: number;
  source_ip: string;
  is_simulated: true;
  note?: string;
}

/**
 * Independent probe receipt (Team Brief V2, p. 11).
 * Synthetic token held only in memory by the controlled test client; never stored here.
 */
export interface ProbeReceipt {
  test_id: string;
  phase: 'before' | 'after' | 'recheck';
  timestamp: string;
  application: AppId;
  session_ref: string;
  operation: string;
  http_status: number;
  outcome: PathStatus;
  reason: string;
  freshness_seconds: number;
  token_stored: false;
}

/**
 * Simulated API Wire Log entry matching Team Brief V2 p. 13 contracts.
 */
export interface ApiWireEntry {
  id: string;
  timestamp: string;
  method: 'GET' | 'POST';
  endpoint: string;
  status: number;
  duration_ms: number;
  request?: Record<string, unknown>;
  response: Record<string, unknown>;
}

export interface RetryAttempt {
  delay_seconds: 0 | 2 | 5 | 10;
  status: 'pending' | 'running' | 'completed';
  http_status: number | null;
  outcome: PathStatus | null;
  target: string;
  message: string;
}

export interface SessionState {
  session_ref: string;
  device_ref: string;
  device_known: boolean;
  application: AppId;
  status: PathStatus;
  http_status: number;
  reason: string;
  last_checked: string;
  freshness_seconds: number;
  ops_restricted: boolean;
}

export interface AppState {
  id: AppId;
  name: string;
  auth_mode: string;
  status: PathStatus;
  http_status: number;
  reason: string;
  last_checked: string;
  freshness_seconds: number;
  portal_offline?: boolean;
  export_disabled_global?: boolean;
}

export interface ScenarioBeat {
  number: number;
  window: string;
  title: string;
  summary: string;
  talking_point: string;
  default_step_label: string;
  trigger?: 'alert' | 'disable_logout' | 'compare' | 'verify_fix' | 'replay_503' | 'resolve';
}

export interface ScenarioFixture {
  id: string;
  code: string;
  title: string;
  short_title: string;
  category: ScenarioCategory;
  ground_truth: GroundTruthLabel;
  incident_id: string;
  actor_id: string;
  actor_role: 'lecturer' | 'officer';
  actor_disabled_initially: boolean;
  devices: string[];
  rules_triggered: string[];
  classes_5m: number;
  bytes_5m_mb: number;
  source_ip: string;
  nat_shared?: boolean;
  expected_behavior: string;
  teaching_point: string;
  initial_incident_state: IncidentState;
  initial_storage_503: boolean;
  initial_exam_jwt_fix: boolean;
  stale_seconds?: number;
  slow_logout_5s?: boolean;
  recommended_action_id: ContainmentActionId | null;
  apps: Record<AppId, AppState>;
  sessions: SessionState[];
  beats: ScenarioBeat[];
  initial_audit_events: AuditEvent[];
  initial_probes: ProbeReceipt[];
}

export interface ContainmentActionDef {
  id: ContainmentActionId;
  label: string;
  short_label: string;
  badge_text: string;
  description: string;
  verdict: VerdictKind;
  rationale: string;
  reversible: boolean;
  cost_tier: 'Low' | 'Medium' | 'High' | 'Severe';
  predicted_residual_sessions: number;
  predicted_residual_label: string;
  predicted_students: number;
  predicted_faculty: number;
}

export interface RuleDef {
  id: string;
  name: string;
  description: string;
  lecturer_threshold: string;
  officer_threshold: string;
  triggers_standalone: boolean;
}

export interface StudentReceipt {
  id: string;
  receipt_id: string;
  source_ip: string;
  nat_shared: boolean;
  submitted_at: string;
  status: 'confirmed' | 'blocked';
}

export interface FacultyExport {
  id: string;
  name: string;
  department: string;
  status: 'allowed' | 'blocked';
}

export interface BaselineMetricRow {
  metric: string;
  strategy_a: string;
  strategy_b: string;
  strategy_c: string;
  highlight_c?: 'good' | 'neutral' | 'warn';
}

export interface BaselineScenarioSet {
  scenario_id: string;
  label: string;
  is_illustrative: true;
  note: string;
  summary_a: string;
  summary_b: string;
  summary_c: string;
  coverage_pct: { a: number; b: number; c: number };
  students_safe: { a: number; b: number; c: number };
  rows: BaselineMetricRow[];
}

export interface PredictedImpact {
  action_id: ContainmentActionId;
  residual_sessions: number;
  residual_label: string;
  students_safe: number;
  faculty_safe: number;
  s8_will_block: boolean;
  s9_will_block: boolean;
  portal_will_offline: boolean;
  export_will_disable_all: boolean;
  ops_will_restrict: boolean;
  verdict: VerdictKind;
  verdict_title: string;
  verdict_detail: string;
  blocked_by_jwt_vuln: boolean;
}

export interface SimulatorSnapshot {
  incident_state: IncidentState;
  actor_disabled: boolean;
  logout_sent: boolean;
  apps: Record<AppId, AppState>;
  sessions: SessionState[];
  approved_actions: ContainmentActionId[];
  students_safe: number;
  faculty_safe: number;
  last_approver: string | null;
  last_approved_at: string | null;
  exam_jwt_fix_enabled: boolean;
  storage_503_enabled: boolean;
  retry_attempts: RetryAttempt[];
  status_banner: {
    tone: 'ok' | 'bad' | 'warn' | 'unk';
    title: string;
    detail: string;
  } | null;
}

export interface SimulatorState extends SimulatorSnapshot {
  scenario_id: string;
  current_beat: number;
  selected_action_id: ContainmentActionId;
  fast_forward: boolean;
  audit_events: AuditEvent[];
  probe_receipts: ProbeReceipt[];
  api_wire_log: ApiWireEntry[];
  students: StudentReceipt[];
  faculty: FacultyExport[];
  undo_stack: SimulatorSnapshot[];
  event_seq: number;
  probe_seq: number;
}

export type SimulatorAction =
  | { type: 'LOAD_SCENARIO'; scenario_id: string; beat?: number }
  | { type: 'SET_BEAT'; beat: number }
  | { type: 'SELECT_ACTION'; action_id: ContainmentActionId }
  | {
      type: 'EXECUTE_ACTION';
      action_id: ContainmentActionId;
      approver: string;
      auto_enable_jwt_fix?: boolean;
    }
  | { type: 'UNDO_LAST_ACTION' }
  | { type: 'TOGGLE_STORAGE_503'; enabled?: boolean }
  | { type: 'TOGGLE_EXAM_JWT_FIX'; enabled?: boolean }
  | { type: 'TOGGLE_FAST_FORWARD'; enabled?: boolean }
  | { type: 'REVERIFY_PATHS' }
  | { type: 'COMMIT_RETRY_TICK'; delay_seconds: 0 | 2 | 5 | 10 }
  | { type: 'RESET_SCENARIO' };
