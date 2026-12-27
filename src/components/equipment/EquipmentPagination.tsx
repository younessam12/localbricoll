"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";

function pageItems(current: number, total: number): Array<number | "left-gap" | "right-gap"> {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  if (current <= 3) return [1, 2, 3, 4, 5, "right-gap", total];
  if (current >= total - 2) return [1, "left-gap", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "left-gap", current - 1, current, current + 1, "right-gap", total];
}

export function EquipmentPagination({ currentPage, totalPages, home = false }: { currentPage: number; totalPages: number; home?: boolean }) {
  const searchParams = useSearchParams();
  const { lang, t } = useLang();
  if (totalPages <= 1) return null;

  const pageHref = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (page === 1) params.delete("page");
    else params.set("page", String(page));
    const query = params.toString();
    return `${home ? "/" : "/equipment"}${query ? `?${query}` : ""}#equipment-grid`;
  };
  const previousIcon = lang === "ar" ? ChevronRight : ChevronLeft;
  const nextIcon = lang === "ar" ? ChevronLeft : ChevronRight;
  const pages = pageItems(currentPage, totalPages);

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-1.5">
      <Link
        href={pageHref(Math.max(1, currentPage - 1))}
        aria-label={t.catalogue.previous}
        aria-disabled={currentPage === 1}
        className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-bold transition ${currentPage === 1 ? "pointer-events-none border-stone-100 text-stone-300" : "border-stone-200 text-zinc-700 hover:bg-stone-50"}`}
        tabIndex={currentPage === 1 ? -1 : undefined}
      >
        {(() => {
          const Icon = previousIcon;
          return <Icon className="h-4 w-4" />;
        })()}
        <span className="hidden sm:inline">{t.catalogue.previous}</span>
      </Link>
      {pages.map((page) => typeof page === "string" ? (
        <span key={page} aria-hidden="true" className="grid h-11 min-w-7 place-items-center text-sm text-stone-400">…</span>
      ) : (
        <Link
          key={page}
          href={pageHref(page)}
          aria-current={page === currentPage ? "page" : undefined}
          aria-label={`${t.catalogue.page} ${page}`}
          className={`flex h-11 min-w-11 items-center justify-center rounded-full border border-stone-200 px-2 text-sm font-bold transition ${page === currentPage ? "bg-[#18583c] text-white" : "text-zinc-700 hover:bg-stone-100"}`}
        >
          {page}
        </Link>
      ))}
      <Link
        href={pageHref(Math.min(totalPages, currentPage + 1))}
        aria-label={t.catalogue.next}
        aria-disabled={currentPage === totalPages}
        className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-bold transition ${currentPage === totalPages ? "pointer-events-none border-stone-100 text-stone-300" : "border-stone-200 text-zinc-700 hover:bg-stone-50"}`}
        tabIndex={currentPage === totalPages ? -1 : undefined}
      >
        <span className="hidden sm:inline">{t.catalogue.next}</span>
        {(() => {
          const Icon = nextIcon;
          return <Icon className="h-4 w-4" />;
        })()}
      </Link>
    </nav>
  );
}
