"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check, Globe } from "lucide-react";
import { copy, LANG_COOKIE, normalizeLang, type Lang } from "@/lib/i18n";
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

export function LanguageProvider({ initialLang, children }: { initialLang: Lang; children: ReactNode }) {
  const router = useRouter();
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(LANG_COOKIE);
    } catch {}
    if (!stored) return;
    const savedLang = normalizeLang(stored);
    if (savedLang === lang) return;
    setLangState(savedLang);
    document.cookie = `${LANG_COOKIE}=${savedLang}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = savedLang;
    document.documentElement.dir = savedLang === "ar" ? "rtl" : "ltr";
    void fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ language: savedLang }) })
      .catch(() => undefined)
      .finally(() => router.refresh());
  }, [lang, router]);

  function setLang(next: Lang) {
    setLangState(next);
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    try {
      localStorage.setItem(LANG_COOKIE, next);
    } catch {}
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    void fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ language: next }) })
      .catch(() => undefined)
      .finally(() => router.refresh());
  }

  function toggle() {
    setLang(lang === "fr" ? "ar" : lang === "ar" ? "en" : "fr");
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggle, t: copy[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}

const languageNames: Record<Lang, string> = { fr: "Français", ar: "العربية", en: "English" };

export function LanguageOptions({ onSelect, vertical = false }: { onSelect?: () => void; vertical?: boolean }) {
  const { lang, setLang } = useLang();
  return (
    <div className={cn("flex gap-1", vertical && "flex-col")}>
      {(["fr", "ar", "en"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={lang === option}
          onClick={() => {
            setLang(option);
            onSelect?.();
          }}
          className={cn(
            "inline-flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 text-sm font-bold transition",
            vertical ? "w-full" : "",
            lang === option ? "bg-[#edf4ef] text-[#18583c]" : "text-zinc-600 hover:bg-stone-100"
          )}
        >
          <span>{languageNames[option]}</span>
          {lang === option && <Check className="h-4 w-4" />}
        </button>
      ))}
    </div>
  );
}

export function LangToggle({ className, dark = false, compact = false }: { className?: string; dark?: boolean; compact?: boolean }) {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={copy[lang].nav.language}
        aria-expanded={open}
        className={cn(
          "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold transition",
          dark ? "border-white/20 text-white hover:bg-white/10" : "border-stone-200 bg-white text-zinc-700 hover:bg-stone-50"
        )}
      >
        <Globe className="h-4 w-4" />
        {compact ? <span className="text-xs font-black">{lang.toUpperCase()}</span> : <span>{languageNames[lang]}</span>}
      </button>
      {open && (
        <div className="absolute end-0 top-full z-[80] mt-2 w-44 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-xl">
          <LanguageOptions vertical onSelect={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}

export function getClientLangFallback(): Lang {
  if (typeof document === "undefined") return "ar";
  const m = document.cookie.match(/(?:^|;\s*)rentix_lang=([^;]+)/);
  return normalizeLang(m?.[1]);
}
