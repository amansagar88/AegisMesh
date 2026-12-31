'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { JsonViewer } from '@/components/shared/JsonViewer';
import { StatusTag, pathStatusLabel, pathStatusTone } from '@/components/shared/StatusBadge';
import type { SimulatorState } from '@/lib/types';

interface EvidencePanelProps {
  state: SimulatorState;
}

export function EvidencePanel({ state }: EvidencePanelProps) {
  const [selectedEventId, setSelectedEventId] = useState<string>(
    state.audit_events[0]?.event_id ?? ''
  );
  const activeEvent =
    state.audit_events.find((e) => e.event_id === selectedEventId) ??
    state.audit_events[0];

  const [selectedWireId, setSelectedWireId] = useState<string>(
    state.api_wire_log[0]?.id ?? ''
  );
  const activeWire =
    state.api_wire_log.find((w) => w.id === selectedWireId) ?? state.api_wire_log[0];

  return (
    <div className="flex flex-col gap-3">
      <Tabs defaultValue="audit" className="flex flex-col gap-3">
        <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
          <div className="w-full overflow-x-auto sm:w-auto">
            <TabsList className="h-8 flex-nowrap rounded-[4px] border border-border bg-[#ebebea] p-0.5">
              <TabsTrigger value="audit" className="h-7 shrink-0 rounded-[2px] px-3 text-[12px]">
                Audit Events (JSON v1.0)
              </TabsTrigger>
              <TabsTrigger value="probes" className="h-7 shrink-0 rounded-[2px] px-3 text-[12px]">
                Probe Receipts ({state.probe_receipts.length})
              </TabsTrigger>
              <TabsTrigger value="wire" className="h-7 shrink-0 rounded-[2px] px-3 text-[12px]">
                API Wire Log ({state.api_wire_log.length})
              </TabsTrigger>
            </TabsList>
          </div>
          <StatusTag tone="ok" icon>
            No raw tokens or secrets logged
          </StatusTag>
        </div>

        <TabsContent value="audit" className="mt-0 flex flex-col gap-3">
          <div className="overflow-hidden rounded-[4px] border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-zinc-50 hover:bg-zinc-50">
                  <TableHead className="text-[11px]">Event ID</TableHead>
                  <TableHead className="text-[11px]">Account</TableHead>
                  <TableHead className="text-[11px]">Device / Session</TableHead>
                  <TableHead className="text-[11px]">App</TableHead>
                  <TableHead className="text-[11px]">Operation</TableHead>
                  <TableHead className="text-[11px]">Bytes</TableHead>
                  <TableHead className="text-[11px]">Decision</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.audit_events.map((evt) => {
                  const isSelected = activeEvent?.event_id === evt.event_id;
                  const tone =
                    evt.decision === 'denied'
                      ? 'ok'
                      : evt.decision === 'allowed'
                        ? 'bad'
                        : evt.decision === 'acknowledged'
                          ? 'warn'
                          : 'unk';
                  return (
                    <TableRow
                      key={evt.event_id}
                      onClick={() => setSelectedEventId(evt.event_id)}
                      className={`cursor-pointer text-[12px] ${
                        isSelected ? 'bg-cobalt-soft/60 hover:bg-cobalt-soft/60' : ''
                      }`}
                    >
                      <TableCell className="font-mono text-[11.5px] font-medium">
                        {evt.event_id}
                      </TableCell>
                      <TableCell>{evt.account_id}</TableCell>
                      <TableCell className="font-mono text-[11.5px] text-ink-secondary">
                        {evt.device_ref} / {evt.session_ref}
                      </TableCell>
                      <TableCell className="font-mono text-[11.5px]">{evt.application}</TableCell>
                      <TableCell>{evt.operation}</TableCell>
                      <TableCell className="font-mono text-[11.5px] tabular-nums text-ink-secondary">
                        {evt.bytes_transferred >= 1000000
                          ? `${Math.round(evt.bytes_transferred / 1000000)} MB`
                          : '0 KB'}
                      </TableCell>
                      <TableCell>
                        <StatusTag tone={tone}>
                          {evt.http_status} {evt.decision}
                        </StatusTag>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          {activeEvent ? (
            <JsonViewer
              data={activeEvent}
              title={`AUDIT EVENT · ${activeEvent.event_id}`}
              subtitle="Team Brief V2 p. 6 contract · is_simulated: true"
            />
          ) : null}
        </TabsContent>

        <TabsContent value="probes" className="mt-0 flex flex-col gap-3">
          <div className="rounded-[6px] border border-border bg-card px-3.5 py-2.5 text-[12px] text-ink-secondary">
            <strong className="text-ink">Controlled in-memory test client:</strong> Synthetic test
            credentials stay only in client RAM. AegisMesh receives only non-secret{' '}
            <span className="font-mono">session_ref</span>, timestamp, HTTP status, and denial
            reason.
          </div>
          <div className="overflow-hidden rounded-[4px] border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-zinc-50 hover:bg-zinc-50">
                  <TableHead className="text-[11px]">Test ID</TableHead>
                  <TableHead className="text-[11px]">Phase</TableHead>
                  <TableHead className="text-[11px]">App / Session</TableHead>
                  <TableHead className="text-[11px]">Outcome</TableHead>
                  <TableHead className="text-[11px]">Freshness</TableHead>
                  <TableHead className="text-[11px]">Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.probe_receipts.map((p) => (
                  <TableRow key={p.test_id} className="text-[12px]">
                    <TableCell className="font-mono text-[11.5px] font-medium">
                      {p.test_id}
                    </TableCell>
                    <TableCell className="font-mono text-[11px] uppercase text-ink-secondary">
                      {p.phase}
                    </TableCell>
                    <TableCell className="font-mono text-[11.5px]">
                      {p.application} / {p.session_ref}
                    </TableCell>
                    <TableCell>
                      <StatusTag tone={pathStatusTone(p.outcome)}>
                        {pathStatusLabel(p.outcome, p.http_status)}
                      </StatusTag>
                    </TableCell>
                    <TableCell className="font-mono text-[11.5px] tabular-nums text-ink-secondary">
                      {p.freshness_seconds}s
                    </TableCell>
                    <TableCell className="text-ink-secondary">{p.reason}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="wire" className="mt-0 flex flex-col gap-3">
          <div className="overflow-hidden rounded-[4px] border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-zinc-50 hover:bg-zinc-50">
                  <TableHead className="text-[11px]">Request</TableHead>
                  <TableHead className="text-[11px]">Endpoint (p. 13 Contract)</TableHead>
                  <TableHead className="text-[11px]">Status</TableHead>
                  <TableHead className="text-[11px]">Latency</TableHead>
                  <TableHead className="text-[11px]">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.api_wire_log.map((w) => {
                  const isSel = activeWire?.id === w.id;
                  const tone = w.status >= 500 ? 'unk' : w.status === 401 ? 'ok' : 'cobalt';
                  return (
                    <TableRow
                      key={w.id}
                      onClick={() => setSelectedWireId(w.id)}
                      className={`cursor-pointer text-[12px] ${
                        isSel ? 'bg-cobalt-soft/60 hover:bg-cobalt-soft/60' : ''
                      }`}
                    >
                      <TableCell className="font-mono text-[11px] font-semibold">
                        {w.method}
                      </TableCell>
                      <TableCell className="font-mono text-[11.5px]">{w.endpoint}</TableCell>
                      <TableCell>
                        <StatusTag tone={tone}>{w.status}</StatusTag>
                      </TableCell>
                      <TableCell className="font-mono text-[11px] tabular-nums text-ink-secondary">
                        {w.duration_ms}ms
                      </TableCell>
                      <TableCell className="font-mono text-[11px] tabular-nums text-ink-muted">
                        {w.timestamp}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          {activeWire ? (
            <JsonViewer
              data={{
                method: activeWire.method,
                endpoint: activeWire.endpoint,
                status: activeWire.status,
                ...(activeWire.request ? { request: activeWire.request } : {}),
                response: activeWire.response,
              }}
              title={`${activeWire.method} ${activeWire.endpoint}`}
              subtitle="Simulated local wire log (no live HTTP backend in Round 1)"
            />
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}
