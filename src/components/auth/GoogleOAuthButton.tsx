"use client";

import { useLang } from "@/components/LanguageProvider";

export function GoogleOAuthButton({ next }: { next?: string | null }) {
  const { lang } = useLang();
  const label = lang === "fr" ? "Continuer avec Google" : lang === "ar" ? "المتابعة باستخدام Google" : "Continue with Google";
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : null;
  const target = `/api/auth/google${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`;

  return <a href={target} className="flex min-h-[52px] w-full items-center justify-center gap-3 rounded-xl border border-[#d7d9d7] bg-white px-4 text-sm font-semibold text-[#1d2521] shadow-sm transition hover:border-stone-400 hover:bg-stone-50">
    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.1 47 31.9 47 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.2a23.9 23.9 0 0 0 0 21.58l7.98-6.2Z" transform="translate(0 2)"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.2C6.51 42.62 14.62 48 24 48Z"/></svg>
    {label}
  </a>;
}
