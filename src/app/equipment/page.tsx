import Link from "next/link";
import type { Metadata } from "next";
import { Camera, HardHat, PackageSearch, Tent, Tractor, Truck, Wheat, Wrench } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { EquipmentCard } from "@/components/EquipmentCard";
import { CatalogSidebar } from "@/components/equipment/CatalogSidebar";
import { CatalogSort } from "@/components/equipment/CatalogSort";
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
  const price = (key: string) => get(key) && Number.isFinite(Number(get(key))) && Number(get(key)) >= 0 ? Number(get(key)) : undefined;
  const filters = { q, city, category, minPrice: price("min"), maxPrice: price("max") };
  const sort = (get("sort") || "newest") as "newest" | "popular" | "price_asc" | "price_desc";
  const requestedPage = Math.max(1, Number.parseInt(get("page") || "1", 10) || 1);

  const [lang, user, totalCount] = await Promise.all([
    getServerLang(),
    getCurrentUser(),
    getListingCount(filters),
  ]);
  const totalPages = getPageCount(totalCount, PAGE_SIZE);
  const currentPage = totalPages ? Math.min(requestedPage, totalPages) : 1;
  const [listings, favSet] = await Promise.all([
    getListings({ ...filters, sort, limit: PAGE_SIZE, offset: (currentPage - 1) * PAGE_SIZE }),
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

        <header className="mb-6 rounded-xl bg-[#edf4ef] px-5 py-5 text-center">
          <h1 className="text-2xl font-black text-[#14432f] sm:text-3xl">{lang === "ar" ? "كتالوج المعدات" : lang === "fr" ? "Catalogue du matériel" : "Equipment catalog"}</h1>
        </header>
        <div dir="ltr" className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <Suspense><CatalogSidebar /></Suspense>
          <main dir={lang === "ar" ? "rtl" : "ltr"} className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-stone-600">{totalCount} {resultWord}</p>
              <Suspense><CatalogSort /></Suspense>
            </div>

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
            <div id="equipment-grid" className="mt-5 grid scroll-mt-24 grid-cols-3 items-stretch gap-2 sm:gap-3 lg:gap-4">
              {listings.map((item) => (
                <EquipmentCard key={item.id} item={item} favorite={favSet.has(item.id)} />
              ))}
            </div>
            <EquipmentPagination currentPage={currentPage} totalPages={totalPages} />
          </>
        )}
          </main>
        </div>
      </div>
    </SiteShell>
  );
}
