"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, CITIES } from "@/lib/constants";
import { categoryLabel, cityLabel } from "@/lib/i18n";
import { useLang } from "@/components/LanguageProvider";
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";

export function CatalogSidebar() {
  const { lang, t } = useLang();
  const params = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const words = {
    ar: { search: "ابحث عن المعدات", price: "الثمن اليومي", min: "من", max: "إلى", filter: "تصفية", categories: "الفئات", all: "الكل" },
    fr: { search: "Rechercher du matériel", price: "Prix par jour", min: "Min", max: "Max", filter: "Filtrer", categories: "Catégories", all: "Tout" },
    en: { search: "Search equipment", price: "Daily price", min: "Min", max: "Max", filter: "Filter", categories: "Categories", all: "All" },
  }[lang];
  function update(values: Record<string, string>) {
    const next = new URLSearchParams(params.toString());
    Object.entries(values).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key));
    next.delete("page");
    router.push(`/equipment${next.size ? "?" + next.toString() : ""}`);
  }
  return (
    <aside dir={lang === "ar" ? "rtl" : "ltr"} className="catalog-filters rounded-2xl border border-stone-200 bg-white p-4">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex min-h-10 w-full items-center justify-between gap-2 text-sm font-bold lg:hidden">
        <span className="inline-flex items-center gap-2"><SlidersHorizontal size={17}/>{words.filter}</span>
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <div className={`${open ? "block" : "hidden"} space-y-6 lg:block`}>
      <form onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        update({ q: String(data.get("q") ?? "").trim() });
      }}>
        <input key={params.get("q") ?? ""} name="q" type="search" defaultValue={params.get("q") ?? ""} placeholder={words.search} aria-label={words.search} className="h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm outline-[#14432f]"/>
      </form>
      <section>
        <h2 className="text-base font-black text-[#14432f]">{words.price}</h2>
        <div className="my-3 h-0.5 w-8 bg-[#19965b]"/>
        <form key={`${params.get("min")}-${params.get("max")}`} className="space-y-3" onSubmit={event => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          update({ min: String(data.get("min") ?? ""), max: String(data.get("max") ?? "") });
        }}>
          <div className="grid grid-cols-2 gap-2">
            <input name="min" aria-label={words.min} type="number" min="0" defaultValue={params.get("min") ?? ""} placeholder={words.min} className="min-w-0 rounded-lg border border-stone-200 bg-white p-2 text-sm"/>
            <input name="max" aria-label={words.max} type="number" min="0" defaultValue={params.get("max") ?? ""} placeholder={words.max} className="min-w-0 rounded-lg border border-stone-200 bg-white p-2 text-sm"/>
          </div>
          <button className="rounded-lg bg-[#14432f] px-4 py-2 text-sm font-bold text-white">{words.filter}</button>
        </form>
      </section>
      <section>
        <h2 className="text-base font-black text-[#14432f]">{words.categories}</h2>
        <div className="my-3 h-0.5 w-8 bg-[#19965b]"/>
        {[{ slug: "", label: words.all }, ...CATEGORIES.map(c => ({ slug: c.slug, label: categoryLabel(c, lang) }))].map(c => (
          <button key={c.slug} type="button" onClick={() => update({ category: c.slug })} className={`block w-full border-b border-stone-200 py-2.5 text-start text-sm ${(params.get("category") ?? "") === c.slug ? "font-bold text-[#14432f]" : "text-stone-600 hover:text-[#14432f]"}`}>{c.label}</button>
        ))}
      </section>
      <section>
        <h2 className="text-base font-black text-[#14432f]">{t.catalogue.city}</h2>
        <select aria-label={t.catalogue.city} value={params.get("city") ?? ""} onChange={event => update({ city: event.target.value })} className="mt-3 w-full rounded-lg border border-stone-200 bg-white p-2 text-sm">
          <option value="">{t.catalogue.allCities}</option>
          {CITIES.map(city => <option key={city} value={city}>{cityLabel(city, lang)}</option>)}
        </select>
      </section>
      </div>
    </aside>
  );
}
