"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarDays, MapPin, Search, X } from "lucide-react";
import { CATEGORIES, CITIES } from "@/lib/constants";
import { useLang } from "./LanguageProvider";
import { categoryLabel, cityLabel } from "@/lib/i18n";

export function SearchBar({ variant = "hero" }: { variant?: "hero" | "compact" }) {
  const router = useRouter();
  const { lang, t } = useLang();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (city) params.set("city", city);
    if (category) params.set("category", category);
    if (date) params.set("date", date);
    router.push(`/equipment?${params.toString()}`);
  }

  if (variant === "compact") {
    return (
      <form onSubmit={submit} className="flex flex-wrap gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.search.whatPlaceholder}
          className="min-w-40 flex-1 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#14432f]"
        />
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none"
        >
          <option value="">{t.search.allCities}</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {cityLabel(c, lang)}
            </option>
          ))}
        </select>
        <button className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-orange-700">
          <Search className="h-4 w-4" /> {t.search.submit}
        </button>
      </form>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border-2 border-white/90 bg-white p-3 shadow-[0_18px_55px_-18px_rgba(15,60,37,.55)] sm:p-4"
    >
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto]">
        <label className="flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 transition hover:bg-stone-50 focus-within:border-stone-200 focus-within:bg-stone-50">
          <Search className="h-5 w-5 shrink-0 text-[#14432f]" />
          <span className="flex flex-1 flex-col">
            <span className="text-[11px] font-extrabold text-stone-500">{t.search.whatLabel}</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.search.whatPlaceholder}
              className="w-full bg-transparent py-1 text-base font-bold text-zinc-900 outline-none placeholder:font-medium placeholder:text-stone-500 sm:text-lg"
            />
          </span>
        </label>

        <label className="flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 transition hover:bg-stone-50 lg:border-s lg:border-stone-200">
          <MapPin className="h-5 w-5 shrink-0 text-[#14432f]" />
          <span className="flex flex-1 flex-col">
            <span className="text-[11px] font-extrabold text-stone-500">{t.search.cityLabel}</span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-transparent py-0.5 text-sm font-bold text-zinc-900 outline-none"
            >
              <option value="">{t.search.allCities}</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {cityLabel(c, lang)}
                </option>
              ))}
            </select>
          </span>
        </label>

        <label className="flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 transition hover:bg-stone-50 lg:border-s lg:border-stone-200">
          <CalendarDays className="h-5 w-5 shrink-0 text-[#14432f]" />
          <span className="flex flex-1 flex-col">
            <span className="text-[11px] font-extrabold text-stone-500">{t.search.dateLabel}</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-transparent py-0.5 text-sm font-bold text-zinc-900 outline-none"
            />
          </span>
        </label>

        <button
          type="submit"
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#18583c] px-7 py-3.5 text-base font-black text-white shadow-sm transition hover:bg-[#12452e] active:scale-[.99] lg:w-auto"
        >
          <Search className="h-4.5 w-4.5" width={18} height={18} />
          {t.search.submit}
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-stone-100 px-2 pt-2.5">
        <span className="text-[11px] font-bold text-stone-400">{t.search.popularLabel}</span>
        {CATEGORIES.slice(0, 5).map((c) => {
          const active = category === c.slug;
          return (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCategory(active ? "" : c.slug)}
              className={
                active
                  ? "rounded-lg bg-[#14432f] px-2.5 py-1 text-[11px] font-bold text-white"
                  : "rounded-lg bg-stone-100 px-2.5 py-1 text-[11px] font-bold text-zinc-700 transition hover:bg-stone-200"
              }
            >
              {categoryLabel(c, lang)}
            </button>
          );
        })}
        {category && (
          <button
            type="button"
            onClick={() => setCategory("")}
            className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600"
          >
            <X className="h-3.5 w-3.5" /> {t.search.clearCat}
          </button>
        )}
      </div>
    </form>
  );
}
