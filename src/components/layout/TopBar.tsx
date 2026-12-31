'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { SidebarContent } from './AppSidebar';

interface TopBarProps {
  left: React.ReactNode;
  right?: React.ReactNode;
}

export function TopBar({ left, right }: TopBarProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-[54px] shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-3 sm:gap-3 sm:px-4 lg:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 shrink-0 rounded-[4px] lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </Button>
            }
          />
          <SheetContent side="left" className="w-[240px] p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Navigation</SheetTitle>
            </SheetHeader>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <div className="min-w-0 flex-1">{left}</div>
      </div>
      {right ? (
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">{right}</div>
      ) : null}
    </header>
  );
}
