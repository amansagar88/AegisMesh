import type { ApiWireEntry } from './types';

let wireSeq = 1;

export function resetWireSeq(): void {
  wireSeq = 1;
}

export function createWireEntry(
  method: 'GET' | 'POST',
  endpoint: string,
  status: number,
  request?: Record<string, unknown>,
  response: Record<string, unknown> = {}
): ApiWireEntry {
  const id = `REQ-${String(wireSeq++).padStart(3, '0')}`;
  const ts = new Date().toISOString().slice(11, 19) + 'Z';
  const duration_ms = status === 503 ? 1240 : method === 'POST' ? 42 : 18;
  return {
    id,
    timestamp: ts,
    method,
    endpoint,
    status,
    duration_ms,
    ...(request ? { request } : {}),
    response,
  };
}
