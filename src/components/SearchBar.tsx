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
  const chipLabels: Record<"ar" | "fr" | "en", Record<string, string>> = {
    ar: { construction: "معدات البناء والأشغال", agriculture: "المعدات الفلاحية", photography: "التصوير والدرون", events: "الحفلات والمناسبات", household: "الأدوات والورش" },
    fr: { construction: "Construction et travaux", agriculture: "Agriculture et fermes", photography: "Photographie et drones", events: "Fêtes et événements", household: "Outils et ateliers" },
    en: { construction: "Construction and Works", agriculture: "Agriculture and Farms", photography: "Photography and drones", events: "Parties and Events", household: "Tools and Workshops" },
  };
  const matches = q.trim() ? CATEGORIES.filter(c => chipLabels[lang][c.slug]?.toLowerCase().includes(q.trim().toLowerCase())) : [];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (city) params.set("city", city);
    if (date) params.set("date", date);
    router.push(`/equipment?${params.toString()}`);
  }

  if (variant === "compact") return (
    <form onSubmit={submit} className="flex flex-wrap gap-2">
      <input value={q} onChange={e => setQ(e.target.value)} placeholder={t.search.whatPlaceholder}
        className="min-w-40 flex-1 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#14432f]"/>
      <select value={city} onChange={e => setCity(e.target.value)} className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm">
        <option value="">{t.search.allCities}</option>
        {CITIES.map(c => <option key={c} value={c}>{cityLabel(c, lang)}</option>)}
      </select>
      <button className="inline-flex items-center gap-2 rounded-xl bg-[#14432f] px-5 py-2.5 text-sm font-bold text-white"><Search size={16}/>{t.search.submit}</button>
    </form>
  );

  return (
    <form onSubmit={submit} className="spotlight-panel">
      <div className="spotlight-heading">
        <h2>{lang === "en" ? "What equipment are you looking for?" : t.search.whatLabel}</h2>
      </div>
      <div className="spotlight-fields">
        <div className="spotlight-query" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setSuggestionsOpen(false); }}
          onKeyDown={e => { if (e.key === "Escape") setSuggestionsOpen(false); }}>
          <label className="spotlight-field spotlight-keyword">
            <Search size={21} aria-hidden="true"/>
            <input value={q} onFocus={() => setSuggestionsOpen(true)}
              onChange={e => { setQ(e.target.value); setSuggestionsOpen(true); }}
              placeholder={words.placeholder} aria-label={words.placeholder}/>
          </label>
          {suggestionsOpen && matches.length > 0 && (
            <div className="spotlight-results absolute inset-x-0 top-full z-30 mt-2 rounded-2xl border border-[#dce7df] bg-white p-1.5 shadow-xl">
              {matches.map(c => (
                <Link key={c.slug} href={`/equipment?category=${c.slug}`} onClick={() => setSuggestionsOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#14432f] hover:bg-[#f2f7f4] focus:bg-[#f2f7f4]">
                  <Search size={15}/>{chipLabels[lang][c.slug]}
                </Link>
              ))}
            </div>
          )}
        </div>
        <label className="spotlight-field">
          <MapPin size={19} aria-hidden="true"/>
          <select value={city} onChange={e => setCity(e.target.value)} aria-label={t.search.cityLabel}>
            <option value="">{words.cities}</option>
            {CITIES.map(c => <option key={c} value={c}>{cityLabel(c, lang)}</option>)}
          </select>
        </label>
        <label className="spotlight-field spotlight-date">
          <CalendarDays size={19} aria-hidden="true"/>
          {!date && <span>{words.date}</span>}
          <input type="date" lang={lang} value={date} onChange={e => setDate(e.target.value)} aria-label={t.search.dateLabel}/>
        </label>
        <button type="submit" className="spotlight-submit"><Search size={19}/>{words.search}</button>
      </div>
      <div className="spotlight-popular">
        <span>{words.popular}</span>
        <div className="spotlight-tags">
        {CATEGORIES.slice(0, 5).map(c => (
          <Link key={c.slug} href={`/equipment?category=${c.slug}`} className="spotlight-tag">{chipLabels[lang][c.slug]}</Link>
        ))}
        </div>
      </div>
      <div className="spotlight-actions">
        <Link href="/equipment" className="spotlight-catalogue">{words.catalogue}</Link>
        <Link href={publishHref} className="spotlight-publish"><PackageCheck size={17}/>{words.publish}</Link>
      </div>
    </form>
  );
}
