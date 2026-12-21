"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { cn, initials } from "@/lib/utils";

export function SmartImage({
  src,
  alt,
  gradient = "from-slate-200 to-slate-300",
  className,
  imgClassName,
  priority,
}: {
  src?: string | null;
  alt: string;
  gradient?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={cn("relative overflow-hidden bg-slate-100", className)}>
      <div className="absolute inset-0 flex items-center justify-center bg-stone-100">
        <Package className="h-9 w-9 text-stone-500" strokeWidth={1.6} />
      </div>
      {src && !failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          onError={() => setFailed(true)}
          className={cn("relative h-full w-full object-cover transition duration-500", imgClassName)}
        />
      )}
    </div>
  );
}

export function Avatar({
  name,
  src,
  size = 40,
  className,
}: {
  name: string;
  src?: string | null;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const textSize = size < 32 ? "text-xs" : size < 48 ? "text-sm" : "text-base";
  return (
    <div
      className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#14432f] font-extrabold text-white ring-1 ring-stone-200", className)}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} width={size} height={size} onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <span className={textSize}>{initials(name)}</span>
      )}
    </div>
  );
}
