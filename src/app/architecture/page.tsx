'use client';

import { useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
          <span className="hidden truncate sm:inline">System Design, API Contract, Judge Q&amp;A &amp; Sources</span>
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-[1060px] flex-col gap-8 px-4 py-6 sm:gap-10 sm:px-5 sm:py-8 lg:px-8">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[28px]">
            Architecture, API contract &amp; research rationale
          </h1>
          <p className="mt-1 max-w-[68ch] text-[13.5px] text-ink-secondary">
            Round 1 simulates this exact blueprint in JSON. Round 2 replaces the client-side
            reducer with three real FastAPI test apps, SQLite, NetworkX, and an async
            50-student test harness.
          </p>
        </div>

        {/* 4-Layer Architecture */}
        <section>
          <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">
            Final-round system layers (p. 12)
          </h2>
          <div className="mt-4 divide-y divide-border overflow-hidden rounded-[4px] border border-border bg-card">
            {archData.layers.map((layer) => (
              <div
                key={layer.step}
                className="flex flex-col gap-1 px-4 py-3.5 sm:flex-row sm:items-baseline sm:gap-5"
              >
                <span className="shrink-0 font-mono text-[11px] font-semibold text-cobalt">
                  {layer.step}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold text-ink">{layer.title}</div>
                  <div className="mt-0.5 text-[12.5px] text-ink-secondary">{layer.detail}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.05em] text-ink-muted">
              9 Minimal SQLite Tables (foreign keys, unique event IDs)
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
        </section>

        {/* 9 API Contracts */}
        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">
              Minimum API surface (p. 13)
            </h2>
            <span className="text-[12px] text-ink-muted">
              Reset and failure-injection routes are test-only
            </span>
          </div>
          <Accordion className="mt-4 overflow-hidden rounded-[4px] border border-border bg-card">
            {archData.api_endpoints.map((ep) => (
              <AccordionItem key={ep.path} value={ep.path} className="border-b border-border last:border-b-0">
                <AccordionTrigger className="px-4 py-3 text-left hover:no-underline">
                  <div className="flex flex-wrap items-center gap-2.5 text-[12.5px]">
                    <StatusTag tone={ep.method === 'POST' ? 'cobalt' : 'ok'}>
                      {ep.method}
                    </StatusTag>
                    <span className="font-mono font-semibold text-ink">{ep.path}</span>
                    <span className="text-[12px] font-normal text-ink-secondary">
                      — {ep.purpose}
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
        </section>

        {/* 4-Member Build Plan */}
        <section className="border-t border-border pt-8">
          <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">
            Four-member build plan &amp; scope discipline (p. 14)
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {archData.team_plan.map((m) => (
              <div
                key={m.owner}
                className="rounded-[4px] border border-border bg-card p-3.5 text-[12.5px]"
              >
                <div className="font-mono text-[11px] font-semibold uppercase text-cobalt">
                  {m.owner}
                </div>
                <div className="mt-1 font-semibold text-ink">{m.area}</div>
                <p className="mt-1 text-[12px] leading-[1.45] text-ink-secondary">{m.scope}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12.5px] text-ink-secondary">
            <strong className="text-ink">Cut order:</strong> {archData.cut_order}
          </p>
        </section>

        {/* 12 Judge Q&As */}
        <section className="border-t border-border pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">
              Judge Q&amp;A (pp. 19–20)
            </h2>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-auto">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-ink-muted" />
                <Input
                  value={qaQuery}
                  onChange={(e) => setQaQuery(e.target.value)}
                  placeholder="Filter questions..."
                  className="h-8 w-full rounded-[4px] bg-card pl-8 text-[12px] sm:w-[200px]"
                />
              </div>
              <div className="overflow-x-auto">
                <Tabs value={qaFilter} onValueChange={(v) => setQaFilter(v as typeof qaFilter)}>
                  <TabsList className="h-8 flex-nowrap rounded-[4px] border border-[#e0e0dc] bg-[#ebebea] p-0.5">
                    <TabsTrigger value="all" className="h-7 shrink-0 rounded-[2px] px-2.5 text-[11.5px]">
                      All (12)
                    </TabsTrigger>
                    <TabsTrigger value="core" className="h-7 shrink-0 rounded-[2px] px-2.5 text-[11.5px]">
                      Core (6)
                    </TabsTrigger>
                    <TabsTrigger value="hard" className="h-7 shrink-0 rounded-[2px] px-2.5 text-[11.5px]">
                      Hard (6)
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>
          </div>

          <Accordion
            multiple
            className="mt-4 overflow-hidden rounded-[4px] border border-border bg-card"
          >
            {filteredQa.map((item) => (
              <AccordionItem key={item.id} value={item.id} className="border-b border-border last:border-b-0">
                <AccordionTrigger className="px-4 py-3 text-left text-[13px] font-semibold text-ink hover:no-underline">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-3.5 text-[13px] leading-[1.55] text-ink-secondary">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* 12 Research Citations */}
        <section className="border-t border-border pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">
              Evidence behind the pitch (p. 21)
            </h2>
            <span className="text-[12px] text-ink-muted">
              Supports design rationale, not prototype performance
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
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
                  <div className="mt-0.5 text-[12px] text-ink-secondary">{src.note}</div>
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
        </section>
      </div>
    </AppShell>
  );
}
