"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { DEFAULT_SITE_CONFIG, type SiteConfigData } from "@/lib/site-config-shared";

const SiteConfigContext = createContext<SiteConfigData>(DEFAULT_SITE_CONFIG);

export function SiteConfigProvider({
  initialConfig,
  children,
}: {
  initialConfig: SiteConfigData;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin-access")) return;
    if (lastTrackedRef.current === pathname) return;
    lastTrackedRef.current = pathname;

    const payload = JSON.stringify({ path: pathname });
    try {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Ignore tracking failures
    }
  }, [pathname]);

  return (
    <SiteConfigContext.Provider value={initialConfig}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
