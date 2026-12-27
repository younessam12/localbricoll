"use client";

import Link from "next/link";
import { Camera, Crown, HardHat, MapPin, Star, Tent, Tractor, Truck, Wheat, Wrench } from "lucide-react";
import { SmartImage } from "./Media";
import { AccountIdentity } from "./AccountIdentity";
import { VerifiedBadge } from "./VerifiedBadge";
import { FavoriteButton } from "./FavoriteButton";
import { useLang } from "./LanguageProvider";
import { CATEGORY_MAP } from "@/lib/constants";
import { categoryLabel, cityLabel } from "@/lib/i18n";
import { formatMad, cn, timeAgo } from "@/lib/utils";

const categoryIcons = { construction: HardHat, agriculture: Tractor, photography: Camera, events: Tent, household: Wrench, transport: Truck };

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
  createdAt?: Date | string;
  ratingAvg: number;
  reviewCount: number;
  owner: {
    id: string;
    name: string;
    avatarUrl?: string | null;
    plan?: string;
    subscriptionStatus?: string;
    subscriptionEndAt?: Date | string | null;
    verificationStatus?: string;
    identityStatus?: string;
  };
};

export function EquipmentCard({ item, favorite = false }: { item: CardListing; favorite?: boolean }) {
  const { lang, t } = useLang();
  const category = CATEGORY_MAP[item.category];
  const CategoryIcon = categoryIcons[item.category as keyof typeof categoryIcons] ?? Wheat;
  const verified = item.owner.identityStatus === "verified";
  const isActivePro = item.owner.plan === "pro" &&
    item.owner.subscriptionStatus === "active" &&
    !!item.owner.subscriptionEndAt &&
    new Date(item.owner.subscriptionEndAt).getTime() > new Date().getTime();

  return (
    <article className="group flex h-full min-h-[310px] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg active:scale-[.99]">
      <div className="relative">
        <Link href={`/equipment/${item.id}`} aria-label={item.title} className="block overflow-hidden">
          <SmartImage
            src={item.images[0]}
            alt={item.title}
            gradient="from-stone-200 to-stone-300"
            className="aspect-[4/3] w-full"
            imgClassName="transition duration-500 group-hover:scale-[1.035]"
          />
        </Link>
        <span className="absolute start-2 top-2 inline-flex max-w-[calc(100%-3.5rem)] items-center gap-1 rounded-lg bg-white/95 px-2 py-1 text-[10px] font-extrabold text-zinc-800 shadow-sm sm:start-3 sm:top-3 sm:text-[11px]">
          <CategoryIcon className="h-3.5 w-3.5 shrink-0 text-[#14432f]" strokeWidth={1.8} />
          <span className="truncate">{item.subcategory ?? (category ? categoryLabel(category, lang) : item.category)}</span>
        </span>
        <div className="absolute end-2 top-2 sm:end-3 sm:top-3"><FavoriteButton equipmentId={item.id} initial={favorite} /></div>
        {verified && <span className="absolute bottom-2 start-2 grid h-9 w-9 place-items-center rounded-full bg-white shadow-md"><span className="sr-only">{t.common.verified}</span><VerifiedBadge size={24}/></span>}
        {isActivePro && <span className="absolute bottom-2 start-12 inline-flex items-center gap-1 rounded-lg bg-[#14432f] px-2 py-1 text-[10px] font-black text-white shadow-sm"><Crown className="h-3 w-3 text-amber-300"/>Pro</span>}
        {item.featured && <span className="absolute bottom-2 end-2 rounded-lg bg-orange-400 px-2 py-1 text-[10px] font-black text-zinc-950 shadow-sm">{t.common.featuredBadge}</span>}
      </div>

      <Link href={`/equipment/${item.id}`} className="flex flex-1 flex-col px-3.5 pb-3 pt-3.5 sm:px-4">
        <h3 className="line-clamp-2 min-h-[2.6rem] text-sm font-extrabold leading-[1.35] text-zinc-900 group-hover:text-[#14432f] sm:text-[15px]">{item.title}</h3>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-base font-black text-[#14432f] sm:text-lg">
            {lang === "ar" ? item.priceDay.toLocaleString("ar-MA") : formatMad(item.priceDay, lang).replace(/ (MAD|درهم)$/, "")}
            <span className="ms-1 text-[11px] font-bold text-stone-500">{lang === "ar" ? "درهم / نهار" : lang === "fr" ? "MAD / jour" : "MAD / day"}</span>
          </p>
          {item.ratingAvg > 0 && <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-zinc-700"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400"/>{item.ratingAvg.toFixed(1)}<span className="font-normal text-stone-400">({item.reviewCount})</span></span>}
        </div>
        <div className="mt-2 flex min-w-0 items-center gap-2 text-[11px] text-stone-500">
          <span className="inline-flex min-w-0 items-center gap-1 truncate"><MapPin className="h-3.5 w-3.5 shrink-0 text-stone-400"/>{cityLabel(item.city, lang)}</span>
          {item.createdAt && <><span className="text-stone-300">·</span><span className="shrink-0">{timeAgo(item.createdAt)}</span></>}
        </div>
        <p className={cn("mt-auto pt-2 text-[10px] font-semibold text-stone-400", !item.createdAt && "hidden")}>{formatMad(item.priceWeek, lang)} {t.common.perWeek}</p>
      </Link>

      <div className="px-3.5 pb-3 sm:px-4">
        <Link
          href={`/equipment/${item.id}`}
          className="flex min-h-10 w-full items-center justify-center rounded-xl bg-[#ef7b22] text-sm font-black text-white transition hover:bg-[#d96a18]"
        >
          احجز الآن
        </Link>
      </div>
      <AccountIdentity userId={item.owner.id} name={item.owner.name} avatarUrl={item.owner.avatarUrl} verified={verified} size={30} className="min-h-12 border-t border-stone-100 px-3.5 py-2.5 hover:bg-stone-50 sm:px-4" nameClassName="text-xs text-stone-700" />
    </article>
  );
}
