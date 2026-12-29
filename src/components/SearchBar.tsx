"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, PackageCheck, Search } from "lucide-react";
import { CATEGORIES, CITIES } from "@/lib/constants";
import { useLang } from "./LanguageProvider";
import { cityLabel } from "@/lib/i18n";

export function SearchBar({ variant = "hero", publishHref = "/auth/register" }: { variant?: "hero" | "compact"; publishHref?: string }) {
  const router = useRouter();
  const { lang, t } = useLang();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [date, setDate] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const words = {
    fr: { placeholder: "Quel matériel cherchez-vous ? Pelleteuse, tracteur, groupe, caméra…", cities: "Tout le Maroc", date: "jj/mm/aaaa", search: "Rechercher", popular: "Recherches fréquentes :", catalogue: "Voir tout le catalogue", publish: "Publier une annonce" },
    ar: { placeholder: "شنو المعدة اللي كتقلب عليها؟ حفارة، جرار، كاميرا…", cities: "جميع المدن", date: "يوم/شهر/سنة", search: "قلب دابا", popular: "الأكثر طلباً:", catalogue: "شوف جميع المعدات", publish: "زيد إعلانك" },
    en: { placeholder: "What equipment are you looking for? Excavator, tractor, camera…", cities: "All Morocco", date: "dd/mm/yyyy", search: "Search", popular: "Frequent searches:", catalogue: "View full catalogue", publish: "Publish a listing" },
  }[lang];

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
      className="spotlight-search relative rounded-2xl border border-[#dce7df] bg-white p-4 sm:p-6"
    >
      <p className="relative mb-4 text-xl font-black text-[#14432f] sm:text-2xl">{t.search.whatLabel}</p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(15rem,1.7fr)_minmax(10rem,.9fr)_minmax(10rem,.9fr)_minmax(9rem,.7fr)] lg:gap-3">
        <div className="relative" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setSuggestionsOpen(false); }}
          onKeyDown={e => { if (e.key === "Escape") setSuggestionsOpen(false); }}>
          <label className="flex h-12 items-center gap-2.5 rounded-xl border border-[#dce7df] bg-white px-3 text-zinc-900">
          <Search className="h-5 w-5 shrink-0 text-[#14432f]" />
          <input
            value={q}
            onFocus={() => setSuggestionsOpen(true)}
            onChange={(e) => { setQ(e.target.value); setSuggestionsOpen(true); }}
            placeholder={words.placeholder}
            aria-label={words.placeholder}
            className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:font-medium placeholder:text-stone-400"
          />
          </label>
          {suggestionsOpen && q.trim() && CATEGORIES.some(c => chipLabels[lang][c.slug].toLowerCase().includes(q.trim().toLowerCase())) && (
            <div className="spotlight-results absolute inset-x-0 top-full z-30 mt-2 rounded-2xl border border-[#dce7df] bg-white p-1.5 shadow-xl">
              {CATEGORIES.filter(c => chipLabels[lang][c.slug].toLowerCase().includes(q.trim().toLowerCase())).map(c => (
                <Link key={c.slug} href={`/equipment?category=${c.slug}`} onClick={() => setSuggestionsOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#14432f] hover:bg-[#f2f7f4] focus:bg-[#f2f7f4]">
                  <Search size={15}/>{chipLabels[lang][c.slug]}
                </Link>
              ))}
            </div>
          )}
        </div>

        <label className="flex h-12 items-center gap-2.5 rounded-xl border border-[#dce7df] bg-white px-3 text-zinc-900">
          <MapPin className="h-5 w-5 shrink-0 text-[#14432f]" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label={t.search.cityLabel}
            className="min-w-0 flex-1 bg-transparent text-sm font-bold outline-none"
          >
            <option value="">{words.cities}</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{cityLabel(c, lang)}</option>
            ))}
          </select>
        </label>

        <label className="group relative flex h-12 items-center gap-2.5 rounded-xl border border-[#dce7df] bg-white px-3 text-zinc-900">
          <CalendarDays className="h-5 w-5 shrink-0 text-[#14432f]" />
          {!date && <span className="pointer-events-none absolute start-11 text-sm font-bold text-stone-500 group-focus-within:hidden">{words.date}</span>}
          <input
            type="date"
            lang={lang}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label={t.search.dateLabel}
            className={`min-w-0 flex-1 bg-transparent text-sm font-bold outline-none ${date ? "" : "text-transparent focus:text-zinc-900"}`}
          />
        </label>

        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#18583c] px-5 text-sm font-black text-white transition hover:bg-[#12452e] active:scale-[.99] sm:mt-0"
        >
          <Search className="h-4 w-4" />
          {words.search}
        </button>
      </div>

      <div className="relative mt-5 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-[#52665a]">{words.popular}</span>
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
      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/equipment" className="inline-flex min-h-10 items-center rounded-xl border border-[#14432f] px-5 text-sm font-bold text-[#14432f] transition hover:bg-[#f2f7f4]">{words.catalogue}</Link>
        <Link href={publishHref} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#14432f] px-5 text-sm font-bold text-white transition hover:bg-[#103826]"><PackageCheck size={16}/>{words.publish}</Link>
      </div>
    </form>
  );
}
