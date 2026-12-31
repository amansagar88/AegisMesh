'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface TourStep {
  id: string;
  stage: 0 | 1 | 2 | 3 | 4 | 5;
  /** CSS selector(s) in priority order; first visible element wins */
  selectors: string[];
  tag: string;
  title: string;
  body: string;
  nextLabel: string;
}

export const FLAGSHIP_TOUR_STEPS: TourStep[] = [
  {
    id: 'calm',
    stage: 0,
    selectors: ['[data-tour="students"]', '[data-tour="students-mob"]'],
    tag: '1 / 6 · NORMAL',
    title: '50/50 submitting live',
    body: 'Exam running normally across 3 apps.',
    nextLabel: 'Next: Threat',
  },
  {
    id: 'threat',
    stage: 1,
    selectors: ['[data-tour="s1"]', '[data-tour="s1-mob"]'],
    tag: '2 / 6 · ALERT',
    title: '120 MB from unseen D2',
    body: 'R2 + R3 + R4 fired on F17.',
    nextLabel: 'Next: Disable F17',
  },
  {
    id: 'residual',
    stage: 2,
    selectors: ['[data-tour="portal"]', '[data-tour="portal-mob"]'],
    tag: '3 / 6 · OPEN GAP',
    title: 'Disabled, still 200',
    body: 'Email 401. Exam Portal keeps S8 & S9.',
    nextLabel: 'Next: Compare Fixes',
  },
  {
    id: 'plan',
    stage: 3,
    selectors: ['[data-tour="containment-panel"]', '[data-tour="plan-btn"]'],
    tag: '4 / 6 · DECIDE',
    title: 'Smallest effective fix',
    body: 'Revoke S8 & S9 · keep 50/50 safe.',
    nextLabel: 'Next: Revoke',
  },
  {
    id: 'contained',
    stage: 4,
    selectors: ['[data-tour="status-tag"]', '[data-tour="portal"]'],
    tag: '5 / 6 · SAFE',
    title: '3/3 verified 401',
    body: 'F17 stopped. 50/50 receipts intact.',
    nextLabel: 'Next: 503 Gap',
  },
  {
    id: 'gap503',
    stage: 5,
    selectors: ['[data-tour="storage"]', '[data-tour="storage-mob"]'],
    tag: '6 / 6 · REOPENED',
    title: '503 ≠ blocked',
    body: 'Timeout leaves path unverified (2/3).',
    nextLabel: 'Done',
  },
];

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface GuidedTourOverlayProps {
  active: boolean;
  stepIndex: number;
  onStepChange: (index: number) => void;
  onClose: () => void;
  onReplay: () => void;
}

function findVisibleTarget(selectors: string[]): HTMLElement | null {
  for (const sel of selectors) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

export function GuidedTourOverlay({
  active,
  stepIndex,
  onStepChange,
  onClose,
  onReplay,
}: GuidedTourOverlayProps) {
  const step = FLAGSHIP_TOUR_STEPS[stepIndex] ?? FLAGSHIP_TOUR_STEPS[0];
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const cardRef = useRef<HTMLDivElement>(null);
  const [cardSize, setCardSize] = useState({ w: 296, h: 152 });

  // Measure target element & keep spotlight synced on resize/scroll
  useLayoutEffect(() => {
    if (!active) return;

    const measureTarget = () => {
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = window.innerHeight;
      setViewport({ w: vw, h: vh });

      const el = findVisibleTarget(step.selectors);
      if (el) {
        const r = el.getBoundingClientRect();
        const pad = 6;
        setTargetRect({
          top: Math.max(4, r.top - pad),
          left: Math.max(4, r.left - pad),
          width: Math.min(vw - 8, Math.max(0, r.width + pad * 2)),
          height: Math.min(vh - 8, Math.max(0, r.height + pad * 2)),
        });
      } else {
        setTargetRect(null);
      }

      if (cardRef.current) {
        const cr = cardRef.current.getBoundingClientRect();
        setCardSize({ w: cr.width, h: cr.height });
      }
    };

    // Scroll instantly into view first so getBoundingClientRect() is never mid-animation
    const initialEl = findVisibleTarget(step.selectors);
    if (initialEl) {
      const r = initialEl.getBoundingClientRect();
      const vh = window.innerHeight;
      const isOffscreen = r.top < 64 || r.bottom > vh - (window.innerWidth < 640 ? 190 : 24);
      if (isOffscreen) {
        initialEl.scrollIntoView({ behavior: 'auto', block: 'center', inline: 'nearest' });
      }
    }

    measureTarget();
    const raf = requestAnimationFrame(measureTarget);
    const timer = setTimeout(measureTarget, 120);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [active, step]);

  // Manual keyboard stepping only (no auto-advance!)
  useEffect(() => {
    if (!active) return;
    function onKey(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        if (stepIndex >= FLAGSHIP_TOUR_STEPS.length - 1) {
          onClose();
        } else {
          onStepChange(stepIndex + 1);
        }
      } else if (e.key === 'ArrowLeft' && stepIndex > 0) {
        e.preventDefault();
        onStepChange(stepIndex - 1);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, stepIndex, onStepChange, onClose]);

  if (!active || viewport.w === 0) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === FLAGSHIP_TOUR_STEPS.length - 1;
  const isMobile = viewport.w < 640;

  // Desktop: smart placement beside highlighted element, clamped to viewport.
  // Mobile (< 640px): pinned bottom card (inset-x-3 bottom-3) — never overflows horizontally!
  const cardWidth = Math.min(296, viewport.w - 24);
  const gap = 14;
  let cardTop = Math.max(16, viewport.h / 2 - cardSize.h / 2);
  let cardLeft = Math.max(12, viewport.w / 2 - cardWidth / 2);

  if (!isMobile && targetRect) {
    const spaceRight = viewport.w - (targetRect.left + targetRect.width);
    const spaceLeft = targetRect.left;
    const spaceBottom = viewport.h - (targetRect.top + targetRect.height);
    const spaceTop = targetRect.top;

    if (spaceRight >= cardWidth + gap + 12) {
      cardLeft = targetRect.left + targetRect.width + gap;
      cardTop = targetRect.top + targetRect.height / 2 - cardSize.h / 2;
    } else if (spaceLeft >= cardWidth + gap + 12) {
      cardLeft = targetRect.left - cardWidth - gap;
      cardTop = targetRect.top + targetRect.height / 2 - cardSize.h / 2;
    } else if (spaceBottom >= cardSize.h + gap + 12) {
      cardTop = targetRect.top + targetRect.height + gap;
      cardLeft = targetRect.left + targetRect.width / 2 - cardWidth / 2;
    } else if (spaceTop >= cardSize.h + gap + 12) {
      cardTop = targetRect.top - cardSize.h - gap;
      cardLeft = targetRect.left + targetRect.width / 2 - cardWidth / 2;
    } else {
      cardTop = viewport.h - cardSize.h - 14;
      cardLeft = viewport.w / 2 - cardWidth / 2;
    }

    cardTop = Math.min(Math.max(12, cardTop), Math.max(12, viewport.h - cardSize.h - 12));
    cardLeft = Math.min(Math.max(12, cardLeft), Math.max(12, viewport.w - cardWidth - 12));
  }

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none"
      role="dialog"
      aria-modal="false"
      aria-label={`Guided walkthrough step ${stepIndex + 1} of ${FLAGSHIP_TOUR_STEPS.length}`}
    >
      {/* Dimmed backdrop cutout around the focused element */}
      {targetRect ? (
        <div
          className="fixed rounded-[4px] border-2 border-cobalt ring-4 ring-cobalt/20 transition-all duration-150 ease-out pointer-events-none"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
            boxShadow: '0 0 0 9999px rgba(17, 17, 16, 0.46)',
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-black/45 pointer-events-none" />
      )}

      {/* Focused Text + Next Button Callout Card */}
      <div
        ref={cardRef}
        style={isMobile ? undefined : { top: cardTop, left: cardLeft, width: cardWidth }}
        className={cn(
          'pointer-events-auto fixed overflow-hidden rounded-[4px] border border-[#111110] bg-white text-ink shadow-[0_12px_32px_rgba(17,17,16,0.22)] transition-all duration-150 ease-out',
          isMobile && 'inset-x-3 bottom-3 w-auto'
        )}
      >
        <div className="h-[2px] w-full bg-[#e3e3de]">
          <div
            className="h-full bg-cobalt transition-all duration-200"
            style={{ width: `${((stepIndex + 1) / FLAGSHIP_TOUR_STEPS.length) * 100}%` }}
          />
        </div>
        <div className="p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold tracking-[0.03em] text-cobalt">
            {step.tag}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guided tour"
            className="grid h-6 w-6 place-items-center rounded-[2px] text-ink-muted transition-colors hover:bg-[#f2f2ef] hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <h3 className="mt-1.5 text-[14px] font-semibold leading-tight text-ink">
          {step.title}
        </h3>
        <p className="mt-1 text-[12.5px] leading-[1.4] text-ink-secondary">
          {step.body}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5">
          <div className="flex items-center gap-1">
            {!isFirst ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onStepChange(stepIndex - 1)}
                className="h-7 gap-1 rounded-[4px] px-2 text-[11.5px] text-ink-secondary hover:bg-[#f2f2ef] hover:text-ink"
              >
                <ArrowLeft className="h-3 w-3" />
                Back
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-7 rounded-[4px] px-2 text-[11.5px] text-ink-muted hover:bg-[#f2f2ef] hover:text-ink"
              >
                Skip
              </Button>
            )}
            {isLast ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onReplay}
                className="h-7 gap-1 rounded-[4px] px-2 text-[11.5px] text-ink-secondary hover:bg-[#f2f2ef] hover:text-ink"
              >
                <RotateCcw className="h-3 w-3" />
                Replay
              </Button>
            ) : null}
          </div>

          <Button
            type="button"
            size="sm"
            onClick={() => {
              if (isLast) {
                onClose();
              } else {
                onStepChange(stepIndex + 1);
              }
            }}
            className="h-7 gap-1 rounded-[4px] bg-[#111110] px-2.5 text-[11.5px] font-medium text-white hover:bg-[#2a2a28]"
          >
            <span>{step.nextLabel}</span>
            {!isLast ? <ArrowRight className="h-3 w-3" /> : null}
          </Button>
        </div>
        </div>
      </div>
    </div>
  );
}
