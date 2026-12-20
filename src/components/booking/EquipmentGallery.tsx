"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { SmartImage } from "@/components/Media";

export function EquipmentGallery({
  images,
  gradient,
  title,
}: {
  images: string[];
  gradient: string;
  title: string;
}) {
  const [idx, setIdx] = useState(0);
  const safe = images ?? [];

  return (
    <div>
      <SmartImage
        src={safe[idx]}
        alt={title}
        gradient={gradient}
        className="aspect-[4/3] w-full rounded-3xl shadow-sm ring-1 ring-slate-200"
        imgClassName="rounded-3xl"
        priority
      />
      {safe.length > 1 && (
        <div className="mt-3 flex gap-2.5 overflow-x-auto no-scrollbar">
          {safe.map((src, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={cn(
                "relative h-20 w-28 shrink-0 overflow-hidden rounded-xl ring-2 transition",
                idx === i ? "ring-brand-500" : "ring-transparent hover:ring-slate-300"
              )}
            >
              <SmartImage src={src} alt={`${title} ${i + 1}`} gradient={gradient} className="h-full w-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
