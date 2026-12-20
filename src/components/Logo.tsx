"use client";

import { cn } from "@/lib/utils";
import { useSiteConfig } from "./SiteConfigProvider";

export function Logo({ className, dark }: { className?: string; dark?: boolean }) {
  const config = useSiteConfig();
  const siteName = config.siteName || "LocalBrico";
  return (
    <span className={cn("inline-flex items-center", className)}>
      {/* Use the supplied official artwork unchanged. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={dark ? "/logo-white.png?v=2" : "/logo.png?v=2"}
        alt={siteName}
        className="h-10 w-auto max-w-[52vw] object-contain sm:h-12 sm:max-w-[220px]"
      />
    </span>
  );
}
