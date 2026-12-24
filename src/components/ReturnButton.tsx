"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { uiText } from "@/lib/ui-translations";

export function ReturnButton({ fallback = "/", label }: { fallback?: string; label?: string }) {
  const router = useRouter();
  const { lang } = useLang();
  const text = uiText[lang];
  return <button type="button" onClick={() => { if (window.history.length > 1) router.back(); else router.push(fallback); }} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-sm font-bold text-zinc-700 hover:bg-stone-50" aria-label={label || text.back}>
    <ArrowLeft className="h-4 w-4 rtl:rotate-180"/>{label || text.back}
  </button>;
}
