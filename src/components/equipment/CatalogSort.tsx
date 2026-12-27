"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useLang } from "@/components/LanguageProvider";

export function CatalogSort() {
  const { t } = useLang();
  const router = useRouter();
  const params = useSearchParams();
  return <select aria-label={t.catalogue.sort} value={params.get("sort") ?? "newest"} onChange={event => {
    const next = new URLSearchParams(params.toString());
    next.set("sort", event.target.value);
    next.delete("page");
    router.push(`/equipment?${next.toString()}`);
  }} className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm">
    <option value="newest">{t.catalogue.sortNewest}</option>
    <option value="popular">{t.catalogue.sortPopular}</option>
    <option value="price_asc">{t.catalogue.priceAscending}</option>
    <option value="price_desc">{t.catalogue.priceDescending}</option>
  </select>;
}
