import { AppSidebar } from './AppSidebar';
import { TopBar } from './TopBar';

interface AppShellProps {
  topBarLeft: React.ReactNode;
  topBarRight?: React.ReactNode;
  children: React.ReactNode;
  /** Set true on /simulator where the workspace fills the remaining viewport height */
  fullBleed?: boolean;
}

export function AppShell({
  topBarLeft,
  topBarRight,
  children,
  fullBleed = false,
}: AppShellProps) {
  return (
    <div
      className={
        fullBleed
          ? 'flex min-h-dvh bg-canvas text-ink xl:h-dvh xl:overflow-hidden'
          : 'flex min-h-dvh bg-canvas text-ink'
      }
    >
      <AppSidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <TopBar left={topBarLeft} right={topBarRight} />
        <main
          className={
            fullBleed
              ? 'flex min-h-0 flex-1 flex-col xl:overflow-hidden'
              : 'flex-1'
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}
