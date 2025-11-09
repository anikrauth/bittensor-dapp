"use client";
import { config } from "../config";
import { ChainProvider, ReactiveDotProvider } from "@reactive-dot/react";
import { Suspense, useEffect, useState } from "react";


function ClientSideProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(timer);
  }, []);

  if (!mounted) {
    return <div>Loading wallet provider...</div>;
  }

  return (
    <ReactiveDotProvider config={config}>
      <ChainProvider chainId="bittensor">
        <Suspense fallback={<div>Loading wallet data...</div>}>
          {children}
        </Suspense>
      </ChainProvider>
    </ReactiveDotProvider>
  );
}

export default function Provider({ children }: { children: React.ReactNode }) {
  if (typeof window === "undefined") {
    return <>{children}</>;
  }
  return <ClientSideProvider>{children}</ClientSideProvider>;
}
