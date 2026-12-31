import { Suspense } from 'react';
import { SimulatorClient } from '@/components/simulator/SimulatorClient';

export default function SimulatorPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-[13px] text-ink-secondary">
          Loading AegisMesh simulation cockpit...
        </div>
      }
    >
      <SimulatorClient />
    </Suspense>
  );
}
