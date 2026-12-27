"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Camera,
  HardHat,
  Search,
  SlidersHorizontal,
  Tent,
  Tractor,
  Truck,
  Wheat,
  Wrench,
  X,
} from "lucide-react";
import { CATEGORIES, CITIES } from "@/lib/constants";
import { categoryLabel, cityLabel } from "@/lib/i18n";
import { useLang } from "@/components/LanguageProvider";

const categoryIcons = {
  construction: HardHat,
  agriculture: Tractor,
  photography: Camera,
  events: Tent,
  household: Wrench,
  transport: Truck,
};

export function EquipmentFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const { lang, t } = useLang();
  const [open, setOpen] = useState(false);
  const value = (key: string) => params.get(key) ?? "";
  const searchValue = value("q");
  const activeCount = ["q", "city", "category", "subcategory", "maxPrice"].filter((key) => value(key)).length;

  const update = useCallback(
    (patch: Record<string, string>) => {
      const next = new URLSearchParams(params.toString());
      for (const [key, nextValue] of Object.entries(patch)) {
        if (nextValue) next.set(key, nextValue);
        else next.delete(key);
      }
      if (!Object.hasOwn(patch, "page")) next.delete("page");
      const query = next.toString();
      router.push(query ? `/equipment?${query}` : "/equipment");
    },
    [params, router]
  );

  const reset = () => {
    setOpen(false);
    router.push("/equipment");
  };

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    update({ q: String(formData.get("q") ?? "").trim() });
  }

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const controls = (
    <>
      <form onSubmit={submitSearch} className="relative lg:col-span-2">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" strokeWidth={1.8} />
        <input
          key={searchValue}
          name="q"
          defaultValue={searchValue}
          type="search"
          placeholder={t.catalogue.searchInput}
          className="h-11 w-full rounded-xl border border-stone-200 bg-white ps-10 pe-3 text-sm outline-none transition focus:border-[#18583c] focus:ring-2 focus:ring-[#18583c]/10"
        />
        <button type="submit" className="sr-only">{t.search.submit}</button>
      </form>
      <select
        aria-label={t.catalogue.category}
        value={value("category")}
        onChange={(event) => update({ category: event.target.value })}
        className="h-11 min-w-0 rounded-xl border border-stone-200 bg-white px-3 text-sm font-semibold text-zinc-700 outline-none focus:border-[#18583c]"
      >
        <option value="">{t.catalogue.allCategories}</option>
        {CATEGORIES.map((category) => (
          <option key={category.slug} value={category.slug}>{categoryLabel(category, lang)}</option>
        ))}
      </select>
      <select
        aria-label={t.catalogue.city}
        value={value("city")}
        onChange={(event) => update({ city: event.target.value })}
        className="h-11 min-w-0 rounded-xl border border-stone-200 bg-white px-3 text-sm font-semibold text-zinc-700 outline-none focus:border-[#18583c]"
      >
        <option value="">{t.catalogue.allCities}</option>
        {CITIES.map((city) => <option key={city} value={city}>{cityLabel(city, lang)}</option>)}
      </select>
      {value("category") && (
        <select
          aria-label="التصنيف الفرعي"
          value={value("subcategory")}
          onChange={(event) => update({ subcategory: event.target.value })}
          className="h-11 min-w-0 rounded-xl border border-stone-200 bg-white px-3 text-sm font-semibold text-zinc-700 outline-none focus:border-[#18583c]"
        >
          <option value="">كل التصنيفات الفرعية</option>
          {(value("category") === "construction"
            ? ["حفارات", "سقالات", "شاحنات قلاب", "خلاطات"]
            : value("category") === "agriculture"
              ? ["جرارات", "مضخات", "مواد حصاد", "رشاشات"]
              : value("category") === "transport"
                ? ["شاحنات", "سيارات", "مركبات خفيفة", "مقطورات"]
                : value("category") === "events"
                  ? ["خيام", "تجهيزات صوت", "إضاءة", "أثاث مناسبات"]
                  : value("category") === "photography"
                    ? ["كاميرات", "إضاءة تصوير", "درون", "ميكروفونات"]
                    : ["مثاقب", "مولدات", "أدوات لحام", "معدات ورش"]
          ).map((sub) => <option key={sub} value={sub}>{sub}</option>)}
        </select>
      )}
      <select
        aria-label="السعر اليومي"
        value={value("maxPrice")}
        onChange={(event) => update({ maxPrice: event.target.value })}
        className="h-11 min-w-0 rounded-xl border border-stone-200 bg-white px-3 text-sm font-semibold text-zinc-700 outline-none focus:border-[#18583c]"
      >
        <option value="">السعر: كل الأسعار</option>
        <option value="300">أقل من 300 درهم</option>
        <option value="600">أقل من 600 درهم</option>
        <option value="1000">أقل من 1000 درهم</option>
        <option value="2000">أقل من 2000 درهم</option>
      </select>
      <select
        aria-label={t.catalogue.sort}
        value={value("sort") || "newest"}
        onChange={(event) => update({ sort: event.target.value === "newest" ? "" : event.target.value })}
        className="h-11 min-w-0 rounded-xl border border-stone-200 bg-white px-3 text-sm font-semibold text-zinc-700 outline-none focus:border-[#18583c]"
      >
        <option value="newest">{t.catalogue.sortNewest}</option>
        <option value="popular">{t.catalogue.sortPopular}</option>
        <option value="price_asc">{t.catalogue.priceAscending}</option>
        <option value="price_desc">{t.catalogue.priceDescending}</option>
      </select>
      {activeCount > 0 && (
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold text-stone-600 transition hover:bg-stone-100 hover:text-zinc-900"
        >
          <X className="h-4 w-4" strokeWidth={1.8} />
          {t.catalogue.clearFilters} <span>({activeCount})</span>
        </button>
      )}
    </>
  );

  return (
    <div className="sticky top-16 z-30 -mx-4 mt-4 bg-[#f8faf8]/95 px-4 py-2 backdrop-blur sm:top-[72px] sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="hidden rounded-2xl border border-stone-200 bg-stone-50/70 p-3 lg:block">
        <div className="grid gap-2.5 lg:grid-cols-[minmax(12rem,2fr)_minmax(8rem,1fr)_minmax(8rem,1fr)_minmax(8rem,1fr)_minmax(8rem,1fr)_minmax(8rem,1fr)_auto]">
          {controls}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 border-t border-stone-200/80 pt-3">
          {CATEGORIES.map((category) => {
            const Icon = categoryIcons[category.slug as keyof typeof categoryIcons] ?? Wheat;
            const selected = value("category") === category.slug;
            return (
              <button
                key={category.slug}
                type="button"
                onClick={() => update({ category: selected ? "" : category.slug })}
                aria-pressed={selected}
                className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 text-xs font-bold transition ${selected ? "border-[#18583c] bg-[#18583c] text-white" : "border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:bg-stone-50"}`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.8} /> {categoryLabel(category, lang)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 text-sm font-bold text-zinc-700 shadow-xs"
        >
          <SlidersHorizontal className="h-4 w-4" strokeWidth={1.8} /> {t.catalogue.filters}
          {activeCount > 0 && <span className="rounded-full bg-[#18583c] px-2 py-0.5 text-xs text-white">{activeCount}</span>}
        </button>
        <span className="truncate text-xs font-semibold text-stone-500">
          {value("category") ? categoryLabel(CATEGORIES.find((category) => category.slug === value("category")) ?? CATEGORIES[0], lang) : t.catalogue.allCategories}
        </span>
      </div>

      {open && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <button type="button" className="absolute inset-0 bg-zinc-950/45" onClick={() => setOpen(false)} aria-label="Close filters" />
          <section className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-2xl bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl animate-fade-in sm:inset-x-auto sm:end-0 sm:top-0 sm:h-full sm:max-h-none sm:w-[min(26rem,92vw)] sm:rounded-none sm:p-6">
            <header className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-zinc-900">{t.catalogue.filters}</h2>
              <button type="button" onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-stone-100" aria-label="Close filters">
                <X className="h-5 w-5" />
              </button>
            </header>
            <div className="grid gap-3">{controls}</div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" onClick={reset} className="min-h-11 rounded-xl border border-stone-300 px-3 text-sm font-bold text-zinc-700">{t.catalogue.clearFilters}</button>
              <button type="button" onClick={() => setOpen(false)} className="min-h-11 rounded-xl bg-[#18583c] px-3 text-sm font-bold text-white">{t.catalogue.applyFilters}</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
