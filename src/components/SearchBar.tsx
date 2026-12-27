"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarDays, MapPin, Search } from "lucide-react";
import { CATEGORIES, CITIES } from "@/lib/constants";
import { useLang } from "./LanguageProvider";
import { cityLabel } from "@/lib/i18n";

export function SearchBar({ variant = "hero" }: { variant?: "hero" | "compact" }) {
  const router = useRouter();
  const { lang, t } = useLang();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [date, setDate] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (city) params.set("city", city);
    if (date) params.set("date", date);
    router.push(`/equipment?${params.toString()}`);
  }

  const chipLabels: Record<"ar" | "fr" | "en", Record<string, string>> = {
    ar: {
      construction: "معدات البناء والأشغال",
      agriculture: "المعدات الفلاحية",
      photography: "التصوير والدرون",
      events: "الحفلات والمناسبات",
      household: "الأدوات والورش",
    },
    fr: {
      construction: "Construction et travaux",
      agriculture: "Agriculture et fermes",
      photography: "Photographie et drones",
      events: "Fêtes et événements",
      household: "Outils et ateliers",
    },
    en: {
      construction: "Construction and Works",
      agriculture: "Agriculture and Farms",
      photography: "Photography and drones",
      events: "Parties and Events",
      household: "Tools and Workshops",
    },
  };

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
      className="relative rounded-2xl border border-[#dce7df] bg-white p-4 sm:p-6"
    >
      <p className="relative mb-4 text-xl font-black text-[#14432f] sm:text-2xl">{t.search.whatLabel}</p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(15rem,1.7fr)_minmax(10rem,.9fr)_minmax(10rem,.9fr)_minmax(9rem,.7fr)] lg:gap-3">
        <label className="flex h-12 items-center gap-2.5 rounded-xl border border-[#dce7df] bg-white px-3 text-zinc-900">
          <Search className="h-5 w-5 shrink-0 text-[#14432f]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.search.whatPlaceholder}
            className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:font-medium placeholder:text-stone-400"
          />
        </label>

        <label className="flex h-12 items-center gap-2.5 rounded-xl border border-[#dce7df] bg-white px-3 text-zinc-900">
          <MapPin className="h-5 w-5 shrink-0 text-[#14432f]" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label={t.search.cityLabel}
            className="min-w-0 flex-1 bg-transparent text-sm font-bold outline-none"
          >
            <option value="">{t.search.allCities}</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{cityLabel(c, lang)}</option>
            ))}
          </select>
        </label>

        <label className="flex h-12 items-center gap-2.5 rounded-xl border border-[#dce7df] bg-white px-3 text-zinc-900">
          <CalendarDays className="h-5 w-5 shrink-0 text-[#14432f]" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label={t.search.dateLabel}
            className="min-w-0 flex-1 bg-transparent text-sm font-bold outline-none"
          />
        </label>

        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#18583c] px-5 text-sm font-black text-white transition hover:bg-[#12452e] active:scale-[.99] sm:mt-0"
        >
          <Search className="h-4 w-4" />
          {t.search.submit}
        </button>
      </div>

      <div className="relative mt-5 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-[#52665a]">{t.search.popularLabel}</span>
        {CATEGORIES.slice(0, 5).map((c) => (
          <button
            type="button"
            key={c.slug}
            onClick={() => router.push(`/equipment?category=${c.slug}`)}
            className="rounded-full border border-[#b8d0bf] bg-white px-3 py-2 text-xs font-bold text-[#14432f] transition hover:border-[#bcd0c3] hover:bg-[#f7faf8]"
          >
            {chipLabels[lang][c.slug]}
          </button>
        ))}
      </div>
    </form>
  );
}
