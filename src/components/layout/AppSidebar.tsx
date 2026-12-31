'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  BarChart3,
  BookOpen,
  HelpCircle,
  Home,
  Layers,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { TeamLogo } from '@/components/shared/TeamLogo';

const NAV_ITEMS = [
  { href: '/', label: 'Overview', icon: Home, count: null },
  { href: '/simulator', label: 'Simulator', icon: Activity, count: null },
  { href: '/scenarios', label: 'Scenarios', icon: Layers, count: '10' },
  { href: '/metrics', label: 'Baselines', icon: BarChart3, count: null },
  { href: '/architecture', label: 'Architecture', icon: BookOpen, count: null },
  { href: '/help', label: 'Help', icon: HelpCircle, count: null },
] as const;

export function BrandMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#09090B"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
      <path d="M9 12l2 2 4-4" stroke="#1E3A8A" />
    </svg>
  );
}

interface SidebarContentProps {
  onNavigate?: () => void;
}

export function SidebarContent({ onNavigate }: SidebarContentProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-[#f8f8f6] px-3 py-3.5">
      <Link
        href="/"
        onClick={onNavigate}
        className="mb-3 flex items-center gap-2 border-b border-zinc-100 px-1.5 pb-3.5"
      >
        <BrandMark />
        <span className="text-[14.5px] font-bold tracking-[-0.025em] text-ink">
          AegisMesh
        </span>
        <span className="ml-auto font-mono text-[11px] font-medium text-ink-muted">
          SIM
        </span>
      </Link>

      <nav aria-label="Primary navigation" className="mt-1 flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-2.5 rounded-[6px] px-2.5 py-[7px] text-[13px] transition-colors',
                isActive
                  ? 'bg-[#f0f3fa] font-semibold text-cobalt'
                  : 'font-medium text-ink-secondary hover:bg-[#f2f2ef] hover:text-ink'
              )}
            >
              <Icon className="h-[14px] w-[14px] shrink-0" strokeWidth={1.6} />
              <span>{item.label}</span>
              {item.count ? (
                <span className="ml-auto font-mono text-[11px] text-ink-muted">
                  {item.count}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 border-t border-border pt-3 text-[11.5px] leading-[1.45] text-ink-muted">
        <div className="flex items-center gap-2">
          <TeamLogo size="sm" />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[12px] font-semibold text-ink">Encifers</div>
            <div className="font-mono text-[10.5px] text-ink-muted">Dunesday 2026 · T1</div>
          </div>
        </div>
        <div className="border-t border-border/70 pt-2.5 text-[11px] leading-[1.4] text-ink-muted">
          <span className="font-semibold text-ink">Simulation mode</span> · Round 1 JSON (<span className="font-mono">v1.0</span>). No real credentials.
        </div>
      </div>
    </div>
  );
}

export function AppSidebar() {
  return (
    <aside className="hidden w-[210px] shrink-0 border-r border-border bg-card lg:block">
      <div className="sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </div>
    </aside>
  );
}
