import type { ScenarioFixture, SimulatorState } from './types';

export interface GuideStep {
  id: string;
  /** Mapped simulator stage (0 = calm flagship only; 1..N = scenario beat) */
  stage: number;
  selectors: string[];
  tag: string;
  headline: string;
  ctaLabel: string;
  tone: 'calm' | 'bad' | 'warn' | 'cobalt' | 'ok' | 'unk';
  /** Spotlight Tour card copy (ultra-short, <= 10 words body) */
  title: string;
  body: string;
  nextLabel: string;
  /** Graph visual focus hierarchy */
  focusNodes: string[] | null;
  primaryFocusId: string | null;
  focusEdges: string[] | null;
}

export interface ScenarioFeedItem {
  id: string;
  time: string;
  actor: 'SYSTEM' | 'ALERT' | 'ACTION' | 'PLAN' | 'VERIFY';
  message: string;
  code: string;
  tone: 'ok' | 'bad' | 'warn' | 'unk' | 'cobalt';
}

export const SCENARIO_GUIDES: Record<string, GuideStep[]> = {
  s1: [
    {
      id: 's1-1',
      stage: 1,
      selectors: ['[data-tour="s1"]', '[data-tour="s1-mob"]'],
      tag: '1 / 3 · BASELINE',
      headline: 'F12 normal · 1 class (12 MB)',
      ctaLabel: 'Next: Rule Check',
      tone: 'ok',
      title: 'Normal lecturer traffic',
      body: '12 MB / 100 MB limit from known D1.',
      nextLabel: 'Next: Rule Check',
      focusNodes: ['actor', 's1', 'portal'],
      primaryFocusId: 's1',
      focusEdges: ['actor-s1', 's1-portal'],
    },
    {
      id: 's1-2',
      stage: 2,
      selectors: ['[data-tour="status-tag"]', '[data-tour="portal"]'],
      tag: '2 / 3 · RULES',
      headline: 'R1–R4 quiet · no incident',
      ctaLabel: 'Next: Confirm Safe',
      tone: 'ok',
      title: 'Zero alerts fired',
      body: 'All signals stay below baseline.',
      nextLabel: 'Next: Confirm Safe',
      focusNodes: null,
      primaryFocusId: null,
      focusEdges: null,
    },
    {
      id: 's1-3',
      stage: 3,
      selectors: ['[data-tour="students"]', '[data-tour="students-mob"]'],
      tag: '3 / 3 · SAFE',
      headline: 'No lockout · 50/50 submitting',
      ctaLabel: 'Replay',
      tone: 'ok',
      title: 'Zero disruption',
      body: 'No containment needed. 50/50 & 10/10 OK.',
      nextLabel: 'Done',
      focusNodes: ['students', 'stusess', 'sub'],
      primaryFocusId: 'students',
      focusEdges: ['stu-stusess', 'stusess-portal', 'portal-submit'],
    },
  ],

  s2: [
    {
      id: 's2-1',
      stage: 1,
      selectors: ['[data-tour="s1"]', '[data-tour="s1-mob"]'],
      tag: '1 / 3 · EXPORT',
      headline: 'Officer O04 · 6 classes (180 MB)',
      ctaLabel: 'Next: Role Check',
      tone: 'cobalt',
      title: 'High-volume officer export',
      body: '180 MB looks high for lecturers, not officers.',
      nextLabel: 'Next: Role Check',
      focusNodes: ['actor', 's1', 'portal', 'exp'],
      primaryFocusId: 's1',
      focusEdges: ['actor-s1', 's1-portal', 'portal-export'],
    },
    {
      id: 's2-2',
      stage: 2,
      selectors: ['[data-tour="status-tag"]', '[data-tour="actor"]', '[data-tour="actor-mob"]'],
      tag: '2 / 3 · ROLE',
      headline: 'Within officer limit (500 MB)',
      ctaLabel: 'Next: Confirm Allowed',
      tone: 'ok',
      title: 'Role-aware threshold',
      body: '180 / 500 MB OK. R1 still enforced.',
      nextLabel: 'Next: Confirm Allowed',
      focusNodes: ['actor', 's1', 'portal'],
      primaryFocusId: 'actor',
      focusEdges: ['actor-s1', 's1-portal'],
    },
    {
      id: 's2-3',
      stage: 3,
      selectors: ['[data-tour="students"]', '[data-tour="students-mob"]'],
      tag: '3 / 3 · ALLOWED',
      headline: 'Logged cleanly · no block',
      ctaLabel: 'Replay',
      tone: 'ok',
      title: 'False positive avoided',
      body: 'Officer continues · 50/50 unaffected.',
      nextLabel: 'Done',
      focusNodes: null,
      primaryFocusId: null,
      focusEdges: null,
    },
  ],

  s3: [
    {
      id: 's3-1',
      stage: 1,
      selectors: ['[data-tour="s1"]', '[data-tour="s1-mob"]'],
      tag: '1 / 3 · R2 ONLY',
      headline: 'F09 on unseen D5 (8 MB)',
      ctaLabel: 'Next: Review State',
      tone: 'warn',
      title: 'New device alone',
      body: 'Only R2 fired. Normal 1 class / 8 MB.',
      nextLabel: 'Next: Review State',
      focusNodes: ['actor', 's1', 'portal'],
      primaryFocusId: 's1',
      focusEdges: ['actor-s1', 's1-portal'],
    },
    {
      id: 's3-2',
      stage: 2,
      selectors: ['[data-tour="status-tag"]', '[data-tour="portal"]'],
      tag: '2 / 3 · REVIEW',
      headline: 'Queued for review · no auto-lock',
      ctaLabel: 'Next: Safe Default',
      tone: 'warn',
      title: 'Review only, not blocked',
      body: 'New laptop is not proof of compromise.',
      nextLabel: 'Next: Safe Default',
      focusNodes: ['s1', 'portal'],
      primaryFocusId: 'portal',
      focusEdges: ['s1-portal'],
    },
    {
      id: 's3-3',
      stage: 3,
      selectors: ['[data-tour="containment-panel"]', '[data-tour="plan-btn"]'],
      tag: '3 / 3 · HELD',
      headline: 'Human gate keeps access open',
      ctaLabel: 'Replay',
      tone: 'ok',
      title: 'No unnecessary lockout',
      body: 'Human review required before any block.',
      nextLabel: 'Done',
      focusNodes: null,
      primaryFocusId: null,
      focusEdges: null,
    },
  ],

  s4: [
    {
      id: 's4-1',
      stage: 1,
      selectors: ['[data-tour="s1"]', '[data-tour="s1-mob"]'],
      tag: '1 / 3 · ALERT',
      headline: 'F17 disabled · R2+R3+R4 fired',
      ctaLabel: 'Next: Verify All 3',
      tone: 'cobalt',
      title: 'Same alert as S6',
      body: 'Tests whether AegisMesh over-acts.',
      nextLabel: 'Next: Verify All 3',
      focusNodes: ['actor', 's1'],
      primaryFocusId: 's1',
      focusEdges: ['actor-s1'],
    },
    {
      id: 's4-2',
      stage: 2,
      selectors: ['[data-tour="portal"]', '[data-tour="portal-mob"]'],
      tag: '2 / 3 · 401×3',
      headline: 'All 3 apps returned 401',
      ctaLabel: 'Next: Stop Cleanly',
      tone: 'ok',
      title: '3/3 verified immediately',
      body: 'Email, Exam, and Storage all blocked.',
      nextLabel: 'Next: Stop Cleanly',
      focusNodes: null,
      primaryFocusId: null,
      focusEdges: null,
    },
    {
      id: 's4-3',
      stage: 3,
      selectors: ['[data-tour="status-tag"]', '[data-tour="students"]'],
      tag: '3 / 3 · STOP',
      headline: 'No extra action · 50/50 safe',
      ctaLabel: 'Replay',
      tone: 'ok',
      title: 'No redundant follow-up',
      body: 'Stops cleanly when paths prove 401.',
      nextLabel: 'Done',
      focusNodes: null,
      primaryFocusId: null,
      focusEdges: null,
    },
  ],

  s5: [
    {
      id: 's5-1',
      stage: 1,
      selectors: ['[data-tour="s1"]', '[data-tour="s1-mob"]'],
      tag: '1 / 3 · GAP',
      headline: '2/3 blocked · S8 still 200',
      ctaLabel: 'Next: Plan Fix',
      tone: 'bad',
      title: 'Single residual session',
      body: 'Email & Storage 401. S8 stays open (200).',
      nextLabel: 'Next: Plan Fix',
      focusNodes: ['actor', 's1', 'portal'],
      primaryFocusId: 's1',
      focusEdges: ['actor-s1', 's1-portal'],
    },
    {
      id: 's5-2',
      stage: 2,
      selectors: ['[data-tour="containment-panel"]', '[data-tour="plan-btn"]'],
      tag: '2 / 3 · PLAN',
      headline: 'Target S8 only · keep 50/50 safe',
      ctaLabel: 'Next: Revoke S8',
      tone: 'cobalt',
      title: 'Targeted revoke wins',
      body: 'Taking portal offline hurts 50 students.',
      nextLabel: 'Next: Revoke S8',
      focusNodes: ['s1', 'portal', 'students', 'stusess', 'sub'],
      primaryFocusId: 's1',
      focusEdges: ['s1-portal', 'stu-stusess', 'stusess-portal', 'portal-submit'],
    },
    {
      id: 's5-3',
      stage: 3,
      selectors: ['[data-tour="status-tag"]', '[data-tour="portal"]'],
      tag: '3 / 3 · SAFE',
      headline: 'S8 revoked 401 · 3/3 verified',
      ctaLabel: 'Replay',
      tone: 'ok',
      title: 'Contained · 3/3 verified',
      body: 'S8 closed (401). 50/50 receipts intact.',
      nextLabel: 'Done',
      focusNodes: null,
      primaryFocusId: null,
      focusEdges: null,
    },
  ],

  s6: [
    {
      id: 's6-0',
      stage: 0,
      selectors: ['[data-tour="students"]', '[data-tour="students-mob"]'],
      tag: '1 / 6 · NORMAL',
      headline: 'Exam active · 50/50 submitting',
      ctaLabel: '1. Trigger Threat',
      tone: 'calm',
      title: '50/50 submitting live',
      body: 'Exam running normally across 3 apps.',
      nextLabel: 'Next: Threat',
      focusNodes: null,
      primaryFocusId: null,
      focusEdges: null,
    },
    {
      id: 's6-1',
      stage: 1,
      selectors: ['[data-tour="s1"]', '[data-tour="s1-mob"]'],
      tag: '2 / 6 · ALERT',
      headline: 'F17 anomaly · 120 MB from unseen D2',
      ctaLabel: '2. Disable F17',
      tone: 'bad',
      title: '120 MB from unseen D2',
      body: 'R2 + R3 + R4 fired on F17.',
      nextLabel: 'Next: Disable F17',
      focusNodes: ['actor', 's1', 'portal', 'exp'],
      primaryFocusId: 's1',
      focusEdges: ['actor-s1', 's1-portal', 'portal-export'],
    },
    {
      id: 's6-2',
      stage: 2,
      selectors: ['[data-tour="portal"]', '[data-tour="portal-mob"]'],
      tag: '3 / 6 · OPEN GAP',
      headline: 'Email 401 · Exam Portal still 200 (S8, S9)',
      ctaLabel: '3. Compare Fixes',
      tone: 'warn',
      title: 'Disabled, still 200',
      body: 'Email 401. Exam Portal keeps S8 & S9.',
      nextLabel: 'Next: Compare Fixes',
      focusNodes: ['email', 's1', 's2', 'portal', 'storage'],
      primaryFocusId: 'portal',
      focusEdges: ['actor-email', 'actor-s1', 'actor-s2', 's1-portal', 's2-portal', 'actor-storage'],
    },
    {
      id: 's6-3',
      stage: 3,
      selectors: ['[data-tour="containment-panel"]', '[data-tour="plan-btn"]'],
      tag: '4 / 6 · DECIDE',
      headline: '6 fixes ready · revoke keeps 50/50 safe',
      ctaLabel: '4. Revoke S8 + S9',
      tone: 'cobalt',
      title: 'Smallest effective fix',
      body: 'Revoke S8 & S9 · keep 50/50 safe.',
      nextLabel: 'Next: Revoke',
      focusNodes: ['s1', 's2', 'portal', 'students', 'stusess', 'sub'],
      primaryFocusId: 's1',
      focusEdges: ['s1-portal', 's2-portal', 'stu-stusess', 'stusess-portal', 'portal-submit'],
    },
    {
      id: 's6-4',
      stage: 4,
      selectors: ['[data-tour="status-tag"]', '[data-tour="portal"]'],
      tag: '5 / 6 · SAFE',
      headline: '3/3 verified 401 · 50/50 safe',
      ctaLabel: '5. Test 503 Gap',
      tone: 'ok',
      title: '3/3 verified 401',
      body: 'F17 stopped. 50/50 receipts intact.',
      nextLabel: 'Next: 503 Gap',
      focusNodes: null,
      primaryFocusId: null,
      focusEdges: null,
    },
    {
      id: 's6-5',
      stage: 5,
      selectors: ['[data-tour="storage"]', '[data-tour="storage-mob"]'],
      tag: '6 / 6 · REOPENED',
      headline: 'File Storage 503 · reopened (2/3)',
      ctaLabel: 'Replay',
      tone: 'unk',
      title: '503 ≠ blocked',
      body: 'Timeout leaves path unverified (2/3).',
      nextLabel: 'Done',
      focusNodes: ['storage', 'actor'],
      primaryFocusId: 'storage',
      focusEdges: ['actor-storage'],
    },
  ],

  s7: [
    {
      id: 's7-1',
      stage: 1,
      selectors: ['[data-tour="s1"]', '[data-tour="s1-mob"]'],
      tag: '1 / 3 · T+0s',
      headline: 'Logout sent · probe at 0s still 200',
      ctaLabel: 'Next: Retry T+2s',
      tone: 'warn',
      title: 'Receipt ≠ revoked',
      body: 'T+0s still returns 200 during lag.',
      nextLabel: 'Next: Retry T+2s',
      focusNodes: ['actor', 's1', 'portal'],
      primaryFocusId: 's1',
      focusEdges: ['actor-s1', 's1-portal'],
    },
    {
      id: 's7-2',
      stage: 2,
      selectors: ['[data-tour="portal"]', '[data-tour="portal-mob"]'],
      tag: '2 / 3 · T+2s',
      headline: 'Retry at 2s still 200 · verifying',
      ctaLabel: 'Next: Retry T+5s',
      tone: 'cobalt',
      title: 'Bounded retry running',
      body: 'T+2s still 200 · keeps verifying.',
      nextLabel: 'Next: Retry T+5s',
      focusNodes: ['s1', 'portal'],
      primaryFocusId: 'portal',
      focusEdges: ['s1-portal'],
    },
    {
      id: 's7-3',
      stage: 3,
      selectors: ['[data-tour="status-tag"]', '[data-tour="portal"]'],
      tag: '3 / 3 · T+5s',
      headline: 'T+5s confirms 401 · 3/3 verified',
      ctaLabel: 'Replay',
      tone: 'ok',
      title: 'Lag caught at 5s',
      body: 'Fresh 401 closes S8 · 50/50 safe.',
      nextLabel: 'Done',
      focusNodes: null,
      primaryFocusId: null,
      focusEdges: null,
    },
  ],

  s8: [
    {
      id: 's8-1',
      stage: 1,
      selectors: ['[data-tour="storage"]', '[data-tour="storage-mob"]'],
      tag: '1 / 3 · 2/3 GAP',
      headline: 'Email & Exam 401 · Storage 503',
      ctaLabel: 'Next: Hit Deadline',
      tone: 'unk',
      title: 'Storage stopped replying',
      body: 'Reachable apps 401. Storage returns 503.',
      nextLabel: 'Next: Hit Deadline',
      focusNodes: ['actor', 'storage'],
      primaryFocusId: 'storage',
      focusEdges: ['actor-storage'],
    },
    {
      id: 's8-2',
      stage: 2,
      selectors: ['[data-tour="containment-panel"]', '[data-tour="plan-btn"]'],
      tag: '2 / 3 · 10s STOP',
      headline: 'Retries 0/2/5/10s hit deadline',
      ctaLabel: 'Next: Keep Open',
      tone: 'unk',
      title: 'Bounded retries stop',
      body: 'No infinite loop · gap stays visible.',
      nextLabel: 'Next: Keep Open',
      focusNodes: ['storage', 'actor'],
      primaryFocusId: 'storage',
      focusEdges: ['actor-storage'],
    },
    {
      id: 's8-3',
      stage: 3,
      selectors: ['[data-tour="status-tag"]', '[data-tour="storage"]'],
      tag: '3 / 3 · OPEN',
      headline: 'Locked 2/3 (67%) · incident open',
      ctaLabel: 'Replay',
      tone: 'unk',
      title: '503 ≠ blocked',
      body: 'Turn off 503 switch & re-verify to close.',
      nextLabel: 'Done',
      focusNodes: ['storage', 'actor'],
      primaryFocusId: 'storage',
      focusEdges: ['actor-storage'],
    },
  ],

  s9: [
    {
      id: 's9-1',
      stage: 1,
      selectors: ['[data-tour="students"]', '[data-tour="students-mob"]'],
      tag: '1 / 3 · NAT IP',
      headline: 'F17 shares IP 192.0.2.10 with 7 students',
      ctaLabel: 'Next: Target S8',
      tone: 'warn',
      title: 'Shared campus NAT',
      body: 'Banning IP breaks STU-14..STU-20.',
      nextLabel: 'Next: Target S8',
      focusNodes: ['actor', 's1', 'students'],
      primaryFocusId: 'students',
      focusEdges: ['actor-s1', 'stu-stusess'],
    },
    {
      id: 's9-2',
      stage: 2,
      selectors: ['[data-tour="containment-panel"]', '[data-tour="plan-btn"]'],
      tag: '2 / 3 · TARGET',
      headline: 'Revoke session S8 · never ban IP',
      ctaLabel: 'Next: Verify 50/50',
      tone: 'cobalt',
      title: 'Session-scoped block',
      body: 'Revokes S8 only · ignores shared IP.',
      nextLabel: 'Next: Verify 50/50',
      focusNodes: ['s1', 'portal', 'students', 'stusess', 'sub'],
      primaryFocusId: 's1',
      focusEdges: ['s1-portal', 'stu-stusess', 'stusess-portal', 'portal-submit'],
    },
    {
      id: 's9-3',
      stage: 3,
      selectors: ['[data-tour="students"]', '[data-tour="students-mob"]'],
      tag: '3 / 3 · SAFE',
      headline: 'S8 blocked 401 · NAT neighbors 50/50',
      ctaLabel: 'Replay',
      tone: 'ok',
      title: 'Neighbors stay online',
      body: 'S8 stopped. All 7 NAT students submit.',
      nextLabel: 'Done',
      focusNodes: null,
      primaryFocusId: null,
      focusEdges: null,
    },
  ],

  s10: [
    {
      id: 's10-1',
      stage: 1,
      selectors: ['[data-tour="portal"]', '[data-tour="portal-mob"]'],
      tag: '1 / 3 · STALE',
      headline: 'Cached claim 94s old (> 60s limit)',
      ctaLabel: 'Next: Mark Unknown',
      tone: 'unk',
      title: 'Stale claim after restart',
      body: '94s-old status cannot close incident.',
      nextLabel: 'Next: Mark Unknown',
      focusNodes: ['portal', 's1'],
      primaryFocusId: 'portal',
      focusEdges: ['s1-portal'],
    },
    {
      id: 's10-2',
      stage: 2,
      selectors: ['[data-tour="status-tag"]', '[data-tour="portal"]'],
      tag: '2 / 3 · UNVERIFIED',
      headline: 'Marked Unverified · excluded from P/R',
      ctaLabel: 'Next: Re-verify Hint',
      tone: 'unk',
      title: 'Never trust stale proof',
      body: 'Tracked separately as integrity test.',
      nextLabel: 'Next: Re-verify Hint',
      focusNodes: ['portal', 's1'],
      primaryFocusId: 'portal',
      focusEdges: ['s1-portal'],
    },
    {
      id: 's10-3',
      stage: 3,
      selectors: ['[data-tour="containment-panel"]', '[data-tour="plan-btn"]'],
      tag: '3 / 3 · RE-VERIFY',
      headline: 'Use Re-verify to fetch fresh probe',
      ctaLabel: 'Replay',
      tone: 'cobalt',
      title: 'Repeat probe once online',
      body: 'Fresh checks replace stale cache.',
      nextLabel: 'Done',
      focusNodes: null,
      primaryFocusId: null,
      focusEdges: null,
    },
  ],
};

export interface GlossaryEntry {
  code: string;
  meaning: string;
}

/**
 * Single source of truth for every shortform/code shown inside Spotlight Tour modals.
 * Automatically matched against each step's text so users never have to guess codes.
 */
export const SHORTFORM_GLOSSARY: { pattern: RegExp; entry: GlossaryEntry }[] = [
  // Accounts
  { pattern: /\bF17\b/, entry: { code: 'F17', meaning: 'Lecturer account #17 (suspect)' } },
  { pattern: /\bF12\b/, entry: { code: 'F12', meaning: 'Normal lecturer account #12' } },
  { pattern: /\bF09\b/, entry: { code: 'F09', meaning: 'Lecturer account #09' } },
  { pattern: /\bO04\b/, entry: { code: 'O04', meaning: 'Exam officer account #04' } },
  // Devices
  { pattern: /\bD1\b/, entry: { code: 'D1', meaning: 'Known device #1' } },
  { pattern: /\bD2\b/, entry: { code: 'D2', meaning: 'Unseen device #2 (new login)' } },
  { pattern: /\bD3\b/, entry: { code: 'D3', meaning: 'Known device #3' } },
  { pattern: /\bD4\b/, entry: { code: 'D4', meaning: 'Known officer device #4' } },
  { pattern: /\bD5\b/, entry: { code: 'D5', meaning: 'Unseen laptop #5 (new login)' } },
  // Sessions
  { pattern: /\bS8\b/, entry: { code: 'S8', meaning: 'Session #8 (on device D2)' } },
  { pattern: /\bS9\b/, entry: { code: 'S9', meaning: 'Session #9 (on device D3)' } },
  { pattern: /\bS6\b/, entry: { code: 'S6', meaning: 'Scenario #6 (two active sessions)' } },
  // Detection rules
  { pattern: /\bR1\b/, entry: { code: 'R1', meaning: 'Policy / denied-access violation' } },
  { pattern: /\bR2\b/, entry: { code: 'R2', meaning: 'Sign-in from an unseen device' } },
  { pattern: /\bR3\b/, entry: { code: 'R3', meaning: 'Too many classes (limit: 3 / 5m)' } },
  { pattern: /\bR4\b/, entry: { code: 'R4', meaning: 'High export volume (limit: 100 MB / 5m)' } },
  // HTTP status codes
  { pattern: /\b200\b/, entry: { code: '200', meaning: 'HTTP OK — access still allowed' } },
  { pattern: /\b401\b/, entry: { code: '401', meaning: 'HTTP Unauthorized — blocked' } },
  { pattern: /\b403\b/, entry: { code: '403', meaning: 'HTTP Forbidden — op restricted only' } },
  { pattern: /\b503\b/, entry: { code: '503', meaning: 'Service error / timeout (unknown)' } },
  // Auth & network terms
  { pattern: /\bJWT\b/, entry: { code: 'JWT', meaning: 'Local signed token (15m expiry)' } },
  { pattern: /\bsid\b/i, entry: { code: 'sid', meaning: 'Session ID revocation list check' } },
  { pattern: /\bNAT\b/, entry: { code: 'NAT', meaning: 'Shared campus IP (many users)' } },
  { pattern: /\bIdP\b/, entry: { code: 'IdP', meaning: 'Central campus login server' } },
  { pattern: /STU-14\.\.STU-20/, entry: { code: 'STU-14..20', meaning: '7 innocent students on same IP' } },
  // Time / metric codes
  { pattern: /T\+0s/, entry: { code: 'T+0s', meaning: 'Check immediately after logout' } },
  { pattern: /T\+2s/, entry: { code: 'T+2s', meaning: 'Retry check 2 seconds later' } },
  { pattern: /T\+5s/, entry: { code: 'T+5s', meaning: 'Retry check 5 seconds later' } },
  { pattern: /\b50\/50\b/, entry: { code: '50/50', meaning: 'All 50 students submitting' } },
  { pattern: /\b10\/10\b/, entry: { code: '10/10', meaning: 'All 10 other faculty working' } },
  { pattern: /\b3\/3\b/, entry: { code: '3/3', meaning: 'All 3 apps verified blocked' } },
  { pattern: /\b2\/3\b/, entry: { code: '2/3', meaning: '2 of 3 apps verified (1 gap)' } },
  { pattern: /\b94s\b/, entry: { code: '94s', meaning: 'Age of cached status (>60s stale)' } },
  { pattern: /P\/R/, entry: { code: 'P/R', meaning: 'Precision & Recall accuracy score' } },
];

export function getStepGlossary(step: GuideStep): GlossaryEntry[] {
  const haystack = `${step.tag} ${step.title} ${step.body} ${step.nextLabel}`;
  const seen = new Set<string>();
  const matches: GlossaryEntry[] = [];
  for (const item of SHORTFORM_GLOSSARY) {
    if (seen.has(item.entry.code)) continue;
    if (item.pattern.test(haystack)) {
      seen.add(item.entry.code);
      matches.push(item.entry);
    }
  }
  return matches;
}

export function getGuideStepsForScenario(scenario: ScenarioFixture): GuideStep[] {
  return (
    SCENARIO_GUIDES[scenario.id] ??
    scenario.beats.map((b, i) => ({
      id: `${scenario.id}-${b.number}`,
      stage: b.number,
      selectors: ['[data-tour="portal"]', '[data-tour="portal-mob"]'],
      tag: `${b.number} / ${scenario.beats.length}`,
      headline: b.title,
      ctaLabel: i === scenario.beats.length - 1 ? 'Replay' : 'Next',
      tone: 'cobalt' as const,
      title: b.title,
      body: b.summary,
      nextLabel: i === scenario.beats.length - 1 ? 'Done' : 'Next',
      focusNodes: null,
      primaryFocusId: null,
      focusEdges: null,
    }))
  );
}

export function buildScenarioFeed(
  state: SimulatorState,
  activeStep: GuideStep
): ScenarioFeedItem[] {
  const fromAudit: ScenarioFeedItem[] = state.audit_events.slice(0, 6).map((evt) => ({
    id: evt.event_id,
    time: evt.timestamp.slice(11, 19) + 'Z',
    actor:
      evt.decision === 'allowed'
        ? 'ALERT'
        : evt.decision === 'denied'
          ? 'VERIFY'
          : evt.decision === 'acknowledged'
            ? 'ACTION'
            : 'SYSTEM',
    message: `${evt.account_id} · ${evt.application} (${evt.session_ref}) ${evt.operation}`,
    code: `${evt.http_status} ${evt.decision.toUpperCase()}`,
    tone:
      evt.decision === 'denied'
        ? 'ok'
        : evt.decision === 'allowed'
          ? 'bad'
          : evt.decision === 'acknowledged'
            ? 'warn'
            : 'unk',
  }));

  if (state.scenario_id === 's6') {
    const base: ScenarioFeedItem[] = [
      { id: 'f0', time: '03:29:48Z', actor: 'SYSTEM', message: 'Exam normal · 50/50 submitting', code: '200 OK', tone: 'ok' },
    ];
    if (activeStep.stage >= 1) base.unshift({ id: 'f1', time: '03:30:00Z', actor: 'ALERT', message: 'F17: 4 classes (120 MB) on unseen D2', code: 'R2+R3+R4', tone: 'bad' });
    if (activeStep.stage >= 2) {
      base.unshift({ id: 'f2a', time: '03:30:02Z', actor: 'ACTION', message: 'F17 disabled · logout sent (3 apps)', code: 'LOGOUT', tone: 'warn' });
      base.unshift({ id: 'f2b', time: '03:30:03Z', actor: 'VERIFY', message: 'Email 401 · Exam 200 · Storage 503', code: '1/3 OK', tone: 'bad' });
    }
    if (activeStep.stage >= 3) base.unshift({ id: 'f3', time: '03:30:08Z', actor: 'PLAN', message: 'Storage 401 · 6 options ready', code: 'COMPARE', tone: 'cobalt' });
    if (activeStep.stage >= 4) base.unshift({ id: 'f4', time: '03:30:14Z', actor: 'VERIFY', message: 'S8 & S9 revoked (401) · 50/50 safe', code: '3/3 SAFE', tone: 'ok' });
    if (activeStep.stage >= 5) base.unshift({ id: 'f5', time: '03:30:22Z', actor: 'ALERT', message: 'Storage 503 · reopened', code: '2/3 OPEN', tone: 'unk' });
    return base;
  }

  return fromAudit;
}
