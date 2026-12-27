"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CATEGORIES } from "@/lib/constants";
import { categoryLabel } from "@/lib/i18n";
import { useLang } from "@/components/LanguageProvider";

export function CategoryChips({ home = false }: { home?: boolean }) {
  const params = useSearchParams();
  const { lang } = useLang();
  const active = params.get("category") ?? "";
  function href(category: string) {
    const next = new URLSearchParams(params.toString());
    if (category) next.set("category", category);
    else next.delete("category");
    next.delete("page");
    return `${home ? "/" : "/equipment"}${next.size ? "?" + next.toString() : ""}#equipment-grid`;
  }
  return (
    <nav className="flex flex-wrap gap-1.5 sm:gap-2" aria-label={lang === "ar" ? "الفئات" : lang === "fr" ? "Catégories" : "Categories"}>
      {[{ slug: "", label: lang === "ar" ? "الكل" : lang === "fr" ? "Tout" : "All" }, ...CATEGORIES.map(c => ({ slug: c.slug, label: categoryLabel(c, lang) }))].map(c => (
        <Link key={c.slug} href={href(c.slug)} aria-current={active === c.slug ? "page" : undefined}
          className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold sm:px-4 sm:text-sm ${active === c.slug ? "border-[#14432f] bg-[#14432f] text-white" : "border-stone-200 bg-white text-zinc-700 hover:bg-stone-50"}`}>{c.label}</Link>
      ))}
    </nav>
  );
}
