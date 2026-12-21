"use client";

import Link from "next/link";
import { Camera, HardHat, MapPin, Star, Tent, Tractor, Truck, Wheat, Wrench } from "lucide-react";
import { SmartImage, Avatar } from "./Media";
import { FavoriteButton } from "./FavoriteButton";
import { VerifiedBadge } from "./VerifiedBadge";
import { useLang } from "./LanguageProvider";
import { CATEGORY_MAP } from "@/lib/constants";
import { categoryLabel, cityLabel } from "@/lib/i18n";
import { formatMad, cn } from "@/lib/utils";

const categoryIcons = {
  construction: HardHat,
  agriculture: Tractor,
  photography: Camera,
  events: Tent,
  household: Wrench,
  transport: Truck,
};

export type CardListing = {
  id: string;
  title: string;
  category: string;
  subcategory: string | null;
  city: string;
  priceDay: number;
  priceWeek: number;
  priceMonth: number;
  images: string[];
  featured: boolean;
  status?: string;
  views?: number;
  ratingAvg: number;
  reviewCount: number;
  owner: {
    id: string;
    name: string;
    avatarUrl?: string | null;
    plan?: string;
    verificationStatus?: string;
    identityStatus?: string;
  };
};

export function EquipmentCard({ item, favorite = false }: { item: CardListing; favorite?: boolean }) {
  const { lang, t } = useLang();
  const cat = CATEGORY_MAP[item.category];
    const CategoryIcon = categoryIcons[item.category as keyof typeof categoryIcons] ?? Wheat;
  const isVerified = item.owner.identityStatus === "verified";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-stone-300 hover:shadow-xl">
      <Link href={`/equipment/${item.id}`} className="flex flex-1 flex-col">
      <div className="relative">
        <SmartImage
          src={item.images[0]}
          alt={item.title}
          gradient="from-stone-200 to-stone-300"
          className="aspect-[4/3] w-full"
          imgClassName="group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <span className="inline-flex max-w-[75%] items-center gap-1.5 truncate rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-zinc-800 shadow-xs">
            <CategoryIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            <span className="truncate">{item.subcategory ?? (cat ? categoryLabel(cat, lang) : item.category)}</span>
          </span>
          <FavoriteButton equipmentId={item.id} initial={favorite} />
        </div>

        {item.featured && (
          <div className="absolute bottom-3 start-3">
            <span className="rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-black text-zinc-950 shadow-xs">
              {t.common.featuredBadge}
            </span>
          </div>
        )}
        {item.status === "pending" && (
          <div className="absolute bottom-3 start-3">
            <span className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white">
              {t.common.pending}
            </span>
          </div>
        )}
        {item.status === "rejected" && (
          <div className="absolute bottom-3 start-3">
            <span className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white">
              {t.common.rejected}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 min-h-[2.6rem] text-sm font-extrabold leading-[1.35] text-zinc-900 group-hover:text-[#14432f]">
            {item.title}
          </h3>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
          <span className={cn("inline-flex items-center gap-1", item.ratingAvg > 0 && "font-bold text-zinc-800")}>
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {item.ratingAvg > 0 ? item.ratingAvg.toFixed(1) : t.common.newBadge}
            {item.reviewCount > 0 && <span className="font-normal text-stone-400">({item.reviewCount})</span>}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-stone-400" />
            {cityLabel(item.city, lang)}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-stone-100 pt-3">
          <div>
            <p className="text-base font-black leading-none text-zinc-900">
              {item.priceDay.toLocaleString("fr-MA")}{" "}
              <span className="text-xs font-bold text-stone-500">{t.common.madPerDay}</span>
            </p>
            <p className="mt-1 text-[11px] font-semibold text-stone-400">
              {formatMad(item.priceWeek)} {t.common.perWeek}
            </p>
          </div>
        </div>
      </div>
      </Link>
      <Link href={`/users/${item.owner.id}`} className="flex items-center gap-2.5 border-t border-stone-100 px-4 py-3 hover:bg-stone-50">
        <Avatar name={item.owner.name} src={item.owner.avatarUrl} size={30} />
        <span className="min-w-0 flex-1 truncate text-xs font-bold text-stone-700">{item.owner.name}</span>
        {isVerified && <VerifiedBadge size={16} label={t.common.verifiedOwner} />}
      </Link>
    </article>
  );
}
