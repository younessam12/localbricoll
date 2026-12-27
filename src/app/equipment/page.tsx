import Link from "next/link";
import type { Metadata } from "next";
import { Camera, HardHat, PackageSearch, Tent, Tractor, Truck, Wheat, Wrench } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { EquipmentCard } from "@/components/EquipmentCard";
import { EquipmentFilters } from "@/components/equipment/EquipmentFilters";
import { EquipmentPagination } from "@/components/equipment/EquipmentPagination";
import { EmptyState } from "@/components/ui";
import { Suspense } from "react";
import { getListingCount, getListings, getFavoriteIds } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { CATEGORY_MAP } from "@/lib/constants";
import { categoryLabel, copy } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";
import { getPageCount } from "@/lib/pagination";

export const metadata: Metadata = { title: "Catalogue des équipements | LocalBrico" };
export const dynamic = "force-dynamic";
const PAGE_SIZE = 12;

const categoryIcons = {
  construction: HardHat,
  agriculture: Tractor,
  photography: Camera,
  events: Tent,
  household: Wrench,
  transport: Truck,
};

type SP = Record<string, string | string[] | undefined>;

export default async function EquipmentPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const q = get("q");
  const city = get("city");
  const category = get("category");
  const subcategory = get("subcategory");
  const maxPrice = Number.parseInt(get("maxPrice") || "0", 10) || 0;
  const sort = (get("sort") || "newest") as "newest" | "popular" | "price_asc" | "price_desc";
  const requestedPage = Math.max(1, Number.parseInt(get("page") || "1", 10) || 1);

  const [lang, user, totalCount] = await Promise.all([
    getServerLang(),
    getCurrentUser(),
    getListingCount({ q, city, category, subcategory, maxPrice }),
  ]);
  const totalPages = getPageCount(totalCount, PAGE_SIZE);
  const currentPage = totalPages ? Math.min(requestedPage, totalPages) : 1;
  const [listings, favSet] = await Promise.all([
    getListings({ q, city, category, subcategory, maxPrice, sort, limit: PAGE_SIZE, offset: (currentPage - 1) * PAGE_SIZE }),
    user ? getFavoriteIds(user.id) : Promise.resolve(new Set<string>()),
  ]);
  const cat = category ? CATEGORY_MAP[category] : null;
  const t = copy[lang];
  const CategoryIcon = cat ? categoryIcons[cat.slug as keyof typeof categoryIcons] ?? Wheat : PackageSearch;
  const resultWord = totalCount === 1 ? t.catalogue.resultSingular : t.catalogue.resultPlural;

  return (
    <SiteShell>
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-sm font-medium text-stone-500">
          <Link href="/" className="hover:text-[#18583c]">{t.catalogue.breadcrumbHome}</Link>
          <span>/</span>
          <span className="text-zinc-800">{cat ? categoryLabel(cat, lang) : t.catalogue.allTitle}</span>
        </nav>

        {cat && (
          <section className="relative mb-6 min-h-[220px] overflow-hidden rounded-[24px] bg-[#103826] text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cat.image} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-l from-[#103826]/90 via-[#103826]/55 to-transparent" />
            <div className="relative z-10 flex min-h-[220px] items-end p-6 sm:p-8">
              <div>
                <p className="text-xs font-black text-orange-300">متجر المعدات</p>
                <h1 className="mt-2 text-3xl font-black sm:text-5xl">{categoryLabel(cat, lang)}</h1>
                <Link href={user ? `/dashboard/equipment/new?category=${cat.slug}` : "/auth/register"} className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[#ef7b22] px-5 text-sm font-black text-white">
                  أضف معدة في هذا التصنيف
                </Link>
              </div>
            </div>
          </section>
        )}

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#edf4ef] text-[#18583c]">
              <CategoryIcon className="h-7 w-7" strokeWidth={1.7} />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-black text-zinc-900 sm:text-3xl">
                {cat ? categoryLabel(cat, lang) : t.catalogue.allTitle}
              </h1>
              <p className="mt-1 text-sm text-stone-500">
                {q && <>{lang === "en" ? "Results for" : lang === "fr" ? "Résultats pour" : "نتائج البحث عن"} <span className="font-bold text-[#18583c]">“{q}”</span> · </>}
                {city && <>{lang === "en" ? "in" : lang === "fr" ? "à" : "في"} <span className="font-bold">{city}</span> · </>}
                <span className="font-bold text-zinc-700">{totalCount}</span> {resultWord}
              </p>
            </div>
          </div>
        </div>

        <Suspense fallback={<div className="h-24 animate-pulse rounded-2xl bg-stone-100" />}>
          <EquipmentFilters />
        </Suspense>

        {listings.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={<PackageSearch className="h-7 w-7" strokeWidth={1.7} />}
              title={t.catalogue.emptyTitle}
              description={t.catalogue.emptyDescription}
              action={<div className="flex flex-wrap justify-center gap-2">
                <Link href="/equipment" className="inline-flex min-h-11 items-center rounded-xl border border-stone-300 px-5 text-sm font-bold text-zinc-700 hover:bg-stone-50">
                  {t.catalogue.clearFilters}
                </Link>
                <Link href={user ? "/dashboard/equipment/new" : "/auth/register"} className="inline-flex min-h-11 items-center rounded-xl bg-[#18583c] px-5 text-sm font-bold text-white hover:bg-[#14432f]">
                  {t.catalogue.listEquipment}
                </Link>
              </div>}
            />
          </div>
        ) : (
          <>
            <div id="equipment-grid" className="mt-5 grid scroll-mt-24 grid-cols-2 items-stretch gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
              {listings.map((item) => (
                <EquipmentCard key={item.id} item={item} favorite={favSet.has(item.id)} />
              ))}
            </div>
            <EquipmentPagination currentPage={currentPage} totalPages={totalPages} />
          </>
        )}
      </div>
    </SiteShell>
  );
}
