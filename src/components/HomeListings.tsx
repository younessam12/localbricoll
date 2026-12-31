"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Heart, PackageSearch, ShieldCheck, Star } from "lucide-react";
import { useLang } from "./LanguageProvider";
import { Avatar } from "./Media";
import { FavoriteButton } from "./FavoriteButton";
import type { CardListing } from "./EquipmentCard";
import { cityLabel } from "@/lib/i18n";
import { marqueeCategories } from "@/lib/marquee-categories";
import { homeListingExamples } from "@/lib/home-listing-examples";
import "./home-listings.css";

const labels = {
  en: { title: "Equipment near you", subtitle: "Real listings from verified owners in Morocco", all: "All", see: "See all listings", verified: "Verified owner", id: "ID verified", day: "day", week: "week", book: "Book", more: "Load more equipment", empty: "No equipment here yet", publish: "Publish yours", example: "Example listing" },
  fr: { title: "Matériel près de chez vous", subtitle: "De vraies annonces de propriétaires vérifiés au Maroc", all: "Tout", see: "Voir toutes les annonces", verified: "Propriétaire vérifié", id: "Identité vérifiée", day: "jour", week: "semaine", book: "Réserver", more: "Charger plus de matériel", empty: "Aucun matériel pour le moment", publish: "Publier une annonce", example: "Annonce exemple" },
  ar: { title: "معدات قريبة منك", subtitle: "إعلانات حقيقية من مالكين موثّقين في المغرب", all: "الكل", see: "شوف جميع الإعلانات", verified: "مالك موثّق", id: "هوية موثقة", day: "النهار", week: "السيمانة", book: "احجز", more: "عرض معدات إضافية", empty: "ما كايناش معدات هنا دابا", publish: "زيد إعلانك", example: "إعلان تجريبي" },
};
const favoriteLabel = { en: "Favorite", fr: "Favori", ar: "المفضلة" };

export function HomeListings({ listings, favoriteIds, initialCategory, publishHref }: {
  listings: CardListing[]; favoriteIds: string[]; initialCategory: string; publishHref: string;
}) {
  const { lang } = useLang();
  const t = labels[lang];
  const [category, setCategory] = useState(initialCategory);
  const [limit, setLimit] = useState(8);
  const [exampleFavorites, setExampleFavorites] = useState<string[]>([]);
  const examples = listings.length === 0;
  const items = examples ? homeListingExamples.map(e => ({
    ...e, images: [e.image], priceWeek: 0, reviewCount: 1, owner: null,
  })) : listings;
  const filtered = items.filter(item => !category || item.category === category);
  const categoryName = (slug: string) => marqueeCategories.find(c => c.slug === slug)?.names[lang] ?? slug;
  const money = (n: number) => n.toLocaleString(lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-MA" : "en-US");
  return <section id="featured" className="home-listings" dir={lang === "ar" ? "rtl" : "ltr"}>
    <div className="home-listings-inner">
      <header className="home-listings-header">
        <div><h2>{t.title}</h2><p>{t.subtitle}</p></div>
        <Link className="home-listings-see" href="/equipment">{t.see} <ArrowRight size={17}/></Link>
      </header>
      <div className="home-listings-filters" aria-label={t.all}>
        {[{ slug: "", name: t.all }, ...marqueeCategories.map(c => ({ slug: c.slug, name: c.names[lang] }))].map(c =>
          <button key={c.slug} type="button" aria-pressed={category === c.slug} onClick={() => { setCategory(c.slug); setLimit(8); }}>{c.name}</button>
        )}
      </div>
      <div id="equipment-grid">
        {filtered.length ? <div className="home-listings-grid">
          {filtered.slice(0, limit).map(item => {
            const verified = item.owner?.identityStatus === "verified";
            const href = examples ? `/equipment/examples/${item.id}` : `/equipment/${item.id}`;
            const discount = item.priceWeek > 0 && item.priceDay > 0 ? Math.round((1 - item.priceWeek / (item.priceDay * 7)) * 100) : 0;
            return <article className="home-listing-card" key={item.id}>
              <div className="home-listing-image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {item.images[0] ? <img src={item.images[0]} alt="" loading="lazy"/> : <PackageSearch size={36}/>}
                {verified && <span className="home-listing-verified"><ShieldCheck size={14}/> {t.verified}</span>}
                <div className="home-listing-favorite">{examples ?
                  <button type="button" aria-label={favoriteLabel[lang]} aria-pressed={exampleFavorites.includes(item.id)}
                    onClick={() => setExampleFavorites(current => current.includes(item.id) ? current.filter(id => id !== item.id) : [...current, item.id])}>
                    <Heart size={18} fill={exampleFavorites.includes(item.id) ? "#ea6200" : "none"}/>
                  </button> :
                  <FavoriteButton equipmentId={item.id} initial={favoriteIds.includes(item.id)}/>}</div>
                <span className="home-listing-city">{cityLabel(item.city, lang)}</span>
              </div>
              <div className="home-listing-body">
                <div className="home-listing-meta"><span>{categoryName(item.category)}</span>
                  {item.reviewCount > 0 && <span className="home-listing-rating"><Star size={15} fill="currentColor"/> {item.ratingAvg.toFixed(1)}{!examples && ` (${item.reviewCount})`}</span>}
                </div>
                <h3><Link href={href}>{item.title}</Link></h3>
                <div className="home-listing-owner">
                  {item.owner ? <><Avatar name={item.owner.name} src={item.owner.avatarUrl} size={24}/><span>{item.owner.name}{verified && ` - ${t.id}`}</span></> : <span>{t.example}</span>}
                </div>
                <div className="home-listing-price"><span><strong>{money(item.priceDay)} MAD</strong> /{t.day}</span><span className="home-listing-book">{t.book} <ArrowRight size={16}/></span></div>
                {discount > 0 && <p className="home-listing-discount">{money(item.priceWeek)} MAD/{t.week} −{discount}%</p>}
              </div>
            </article>;
          })}
        </div> : <div className="home-listings-empty"><PackageSearch size={34}/><h3>{t.empty}</h3><Link href={publishHref}>{t.publish}</Link></div>}
      </div>
      {filtered.length > 0 && <div className="home-listings-more">{filtered.length > limit ?
        <button onClick={() => setLimit(n => n + 8)}>{t.more}</button> :
        <Link href={category ? `/equipment?category=${encodeURIComponent(category)}` : "/equipment"}>{t.more}</Link>}</div>}
    </div>
  </section>;
}
