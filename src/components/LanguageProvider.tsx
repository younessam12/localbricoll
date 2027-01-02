"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { Globe } from "lucide-react";
import { copy, LANG_COOKIE, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type LangCtx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggle: () => void;
  t: (typeof copy)[Lang];
};

const LanguageContext = createContext<LangCtx>({
  lang: "ar",
  setLang: () => {},
  toggle: () => {},
  t: copy.ar,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";
    try {
      localStorage.setItem(LANG_COOKIE, "ar");
    } catch {}
    document.cookie = `${LANG_COOKIE}=ar; path=/; max-age=31536000; samesite=lax`;
  }, []);

  return (
    <LanguageContext.Provider value={{ lang: "ar", setLang: () => {}, toggle: () => {}, t: copy.ar }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}

export function LanguageOptions({ vertical = false }: { onSelect?: () => void; vertical?: boolean }) {
  return (
    <div className={cn("flex gap-1", vertical && "flex-col")}>
      <span className={cn("inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold text-[#18583c]", vertical && "w-full")}>العربية</span>
    </div>
  );
}

export function LangToggle({ className, dark = false, compact = false }: { className?: string; dark?: boolean; compact?: boolean }) {
  return (
    <span aria-label="لغة الموقع العربية" className={cn("inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold", dark ? "border-white/20 text-white" : "border-stone-200 bg-white text-zinc-700", compact && "px-2", className)}>
      <Globe className="h-4 w-4" />
      العربية
    </span>
  );
}

export function getClientLangFallback(): Lang {
  return "ar";
}
