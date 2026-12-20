"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  equipmentId,
  initial,
  variant = "overlay",
}: {
  equipmentId: string;
  initial: boolean;
  variant?: "overlay" | "solid";
}) {
  const router = useRouter();
  const [fav, setFav] = useState(initial);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = !fav;
    setFav(next); // optimistic
    startTransition(async () => {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ equipmentId, favorited: next }),
      });
      if (res.status === 401) {
        setFav(!next);
        router.push("/auth/login");
        return;
      }
      if (!res.ok) setFav(!next);
      router.refresh();
    });
  }

  if (variant === "solid") {
    return (
      <button
        onClick={toggle}
        disabled={pending}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition active:scale-95",
          fav ? "border-rose-200 bg-rose-50 text-rose-600" : "border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:text-rose-500"
        )}
      >
        <Heart className={cn("h-4 w-4 transition", fav && "fill-rose-500 text-rose-500")} />
        {fav ? "في المفضلة" : "أضف للمفضلة"}
      </button>
    );
  }

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      aria-label="إضافة للمفضلة"
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110 active:scale-95",
        fav ? "text-rose-500" : "text-slate-400 hover:text-rose-500"
      )}
    >
      <Heart className={cn("h-4.5 w-4.5", fav && "fill-rose-500 text-rose-500")} width={18} height={18} />
    </button>
  );
}
