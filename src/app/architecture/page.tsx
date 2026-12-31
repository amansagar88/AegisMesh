'use client';

import { useState } from 'react';
import { ArrowRight, ExternalLink, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { JsonViewer } from '@/components/shared/JsonViewer';
import { StatusTag } from '@/components/shared/StatusBadge';
import archData from '@/data/architecture.json';
import qaData from '@/data/qa.json';
import sourcesData from '@/data/sources.json';

export default function ArchitecturePage() {
  const [qaQuery, setQaQuery] = useState('');
  const [qaFilter, setQaFilter] = useState<'all' | 'core' | 'hard'>('all');

  const filteredQa = qaData.filter((item) => {
    if (qaFilter !== 'all' && item.category !== qaFilter) return false;
    if (!qaQuery.trim()) return true;
    const q = qaQuery.toLowerCase();
    return (
      item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q)
    );
  });

  return (
    <AppShell
      topBarLeft={
        <div className="flex min-w-0 items-center gap-2 text-[12.5px] text-ink-muted">
          <span className="shrink-0 font-medium text-ink">Architecture</span>
          <span className="hidden text-zinc-300 sm:inline">/</span>
          <span className="hidden truncate sm:inline">System · API · Q&amp;A · Sources</span>
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-5 px-4 py-6 sm:px-5 sm:py-8 lg:px-8">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">
            Architecture &amp; Reference
          </h1>
          <p className="mt-1 text-[13px] text-ink-secondary">
            Round 1 simulates this blueprint in JSON; Round 2 swaps in FastAPI + SQLite + NetworkX.
          </p>
        </div>

        <Tabs defaultValue="system" className="flex flex-col gap-5">
          <div className="w-full overflow-x-auto border-b border-border">
            <TabsList variant="line" className="h-9 flex-nowrap gap-5 rounded-none border-0 bg-transparent p-0">
              <TabsTrigger
                value="system"
                className="h-9 shrink-0 rounded-none border-0 px-0 text-[12.5px] font-medium text-ink-muted shadow-none after:bottom-0 after:h-[2px] after:bg-cobalt data-active:bg-transparent data-active:font-semibold data-active:text-ink data-active:shadow-none data-active:after:opacity-100"
              >
                System &amp; Team
              </TabsTrigger>
              <TabsTrigger
                value="api"
                className="h-9 shrink-0 rounded-none border-0 px-0 text-[12.5px] font-medium text-ink-muted shadow-none after:bottom-0 after:h-[2px] after:bg-cobalt data-active:bg-transparent data-active:font-semibold data-active:text-ink data-active:shadow-none data-active:after:opacity-100"
              >
                API Contract ({archData.api_endpoints.length})
              </TabsTrigger>
              <TabsTrigger
                value="qa"
                className="h-9 shrink-0 rounded-none border-0 px-0 text-[12.5px] font-medium text-ink-muted shadow-none after:bottom-0 after:h-[2px] after:bg-cobalt data-active:bg-transparent data-active:font-semibold data-active:text-ink data-active:shadow-none data-active:after:opacity-100"
              >
                Judge Q&amp;A (12)
              </TabsTrigger>
              <TabsTrigger
                value="sources"
                className="h-9 shrink-0 rounded-none border-0 px-0 text-[12.5px] font-medium text-ink-muted shadow-none after:bottom-0 after:h-[2px] after:bg-cobalt data-active:bg-transparent data-active:font-semibold data-active:text-ink data-active:shadow-none data-active:after:opacity-100"
              >
                Sources (12)
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="system" className="mt-0 flex flex-col gap-6">
            {/* Visual 4-Layer Pipeline Schematic */}
            <div className="grid grid-cols-1 items-stretch gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] sm:items-center">
              {archData.layers.map((layer, idx) => (
                <div key={layer.step} className="contents">
                  <div className="rounded-[6px] border border-border bg-white p-3">
                    <div className="font-mono text-[11px] font-semibold text-cobalt">
                      {layer.step}
                    </div>
                    <div className="mt-0.5 text-[13px] font-semibold text-ink">
                      {layer.title}
                    </div>
                  </div>
                  {idx < archData.layers.length - 1 ? (
                    <ArrowRight className="hidden h-4 w-4 text-ink-muted sm:block" />
                  ) : null}
                </div>
              ))}
            </div>

            <div className="divide-y divide-border overflow-hidden rounded-[6px] border border-border bg-card">
              {archData.layers.map((layer) => (
                <div
                  key={layer.step}
                  className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-baseline sm:gap-5"
                >
                  <span className="shrink-0 font-mono text-[11px] font-semibold text-cobalt">
                    {layer.step}
                  </span>
                  <div className="min-w-0 flex-1 text-[12.5px] text-ink-secondary">
                    <strong className="text-ink">{layer.title}:</strong> {layer.detail}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-ink-muted">
                9 SQLite Tables
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {archData.sqlite_tables.map((t) => (
                  <div
                    key={t.name}
                    className="rounded-[6px] border border-border bg-card px-3 py-2 text-[11.5px]"
                  >
                    <div className="font-mono font-semibold text-ink">{t.name}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-ink-muted">
                      {t.columns}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-ink-muted">
                4-Member Split &amp; Judging Weights
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {archData.team_plan.map((m) => (
                  <div
                    key={m.owner}
                    className="rounded-[6px] border border-border bg-card p-3 text-[12px]"
                  >
                    <div className="font-mono text-[11px] font-semibold uppercase text-cobalt">
                      {m.owner}
                    </div>
                    <div className="mt-0.5 font-semibold text-ink">{m.area}</div>
                    <p className="mt-0.5 text-ink-secondary">{m.scope}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {archData.judging_weights.map((w) => (
                  <span
                    key={w.label}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-white px-2.5 py-1 text-[11.5px]"
                  >
                    <span className="font-mono font-semibold text-cobalt tabular-nums">{w.pct}%</span>
                    <span className="text-ink-secondary">{w.label}</span>
                  </span>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="api" className="mt-0">
            <Accordion className="overflow-hidden rounded-[6px] border border-border bg-card">
              {archData.api_endpoints.map((ep) => (
                <AccordionItem key={ep.path} value={ep.path} className="border-b border-border last:border-b-0">
                  <AccordionTrigger className="px-4 py-3 text-left hover:no-underline">
                    <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
                      <StatusTag tone={ep.method === 'POST' ? 'cobalt' : 'ok'}>
                        {ep.method}
                      </StatusTag>
                      <span className="font-mono font-semibold text-ink">{ep.path}</span>
                      <span className="text-[12px] font-normal text-ink-secondary">
                        {ep.purpose}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {ep.sample_req ? (
                        <JsonViewer data={ep.sample_req} title="Sample Request" />
                      ) : null}
                      <JsonViewer data={ep.sample_res} title="Sample Response" />
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </TabsContent>

          <TabsContent value="qa" className="mt-0 flex flex-col gap-3">
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:w-[240px]">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-ink-muted" />
                <Input
                  value={qaQuery}
                  onChange={(e) => setQaQuery(e.target.value)}
                  placeholder="Filter Q&A..."
                  className="h-8 w-full rounded-[6px] bg-card pl-8 text-[12px]"
                />
              </div>
              <div className="overflow-x-auto">
                <Tabs value={qaFilter} onValueChange={(v) => setQaFilter(v as typeof qaFilter)}>
                  <TabsList className="h-8 flex-nowrap rounded-[6px] border border-[#e0e0dc] bg-[#ebebea] p-0.5">
                    <TabsTrigger value="all" className="h-7 shrink-0 rounded-[6px] px-2.5 text-[11.5px]">
                      All (12)
                    </TabsTrigger>
                    <TabsTrigger value="core" className="h-7 shrink-0 rounded-[6px] px-2.5 text-[11.5px]">
                      Core (6)
                    </TabsTrigger>
                    <TabsTrigger value="hard" className="h-7 shrink-0 rounded-[6px] px-2.5 text-[11.5px]">
                      Hard (6)
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>

            <Accordion
              multiple
              className="overflow-hidden rounded-[6px] border border-border bg-card"
            >
              {filteredQa.map((item) => (
                <AccordionItem key={item.id} value={item.id} className="border-b border-border last:border-b-0">
                  <AccordionTrigger className="px-4 py-3 text-left text-[13px] font-semibold text-ink hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-3.5 text-[13px] leading-[1.5] text-ink-secondary">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </TabsContent>

          <TabsContent value="sources" className="mt-0">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {sourcesData.map((src) => (
                <div
                  key={src.num}
                  className="flex items-start justify-between gap-3 rounded-[6px] border border-border bg-card px-3.5 py-2.5 text-[12px]"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-ink">
                      <span className="mr-1.5 font-mono text-cobalt">[{src.num}]</span>
                      {src.title}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-ink-secondary">{src.note}</div>
                  </div>
                  {src.url ? (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 text-ink-muted hover:text-cobalt"
                      aria-label={`Open ${src.title}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
