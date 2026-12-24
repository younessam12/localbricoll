"use client";

import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { uiText } from "@/lib/ui-translations";

export function RouteFailure({ message }: { message?: string }) {
  const router = useRouter();
  const { lang } = useLang();
  const text = uiText[lang];
  return <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">
    <p className="text-sm font-bold leading-6 text-amber-950">{message || text.pageLoadError}</p>
    <button onClick={() => router.refresh()} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#14432f] px-4 text-sm font-bold text-white"><RotateCw className="h-4 w-4"/>{text.retry}</button>
  </section>;
}
