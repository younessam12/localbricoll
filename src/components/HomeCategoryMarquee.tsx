"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { marqueeCategories, marqueePhoto, marqueeTitle } from "@/lib/marquee-categories";
import { useLang } from "./LanguageProvider";
import "./category-showcase.css";

const categoryPhotos = {
  construction: 0,
  agriculture: 0,
  photography: 1,
  events: 1,
  household: 2,
  transport: 0,
};

export function HomeCategoryMarquee() {
  const { lang } = useLang();
  const label = { en: "Categories", fr: "Catégories", ar: "الفئات" }[lang];
  const all = { en: "See all categories", fr: "Voir toutes les catégories", ar: "شوف جميع الفئات" }[lang];

  return <section id="categories" className="category-stories" dir={lang === "ar" ? "rtl" : "ltr"}>
    <header className="category-stories-header">
      <div>
        <div className="category-stories-label"><span aria-hidden="true"/>{label}</div>
        <h2>{marqueeTitle(lang)}</h2>
      </div>
      <Link href="/categories" className="category-stories-all">{all}<ArrowUpRight size={16} aria-hidden="true"/></Link>
    </header>
    <div className="category-stories-track">
      {marqueeCategories.map(category => <Link key={category.slug} href={`/equipment?category=${category.slug}`} className="category-story">
        <span className="category-story-ring">
          <span className="category-story-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={marqueePhoto(category.slug, categoryPhotos[category.slug])} alt="" loading="lazy"/>
          </span>
        </span>
        <span className="category-story-name">{category.names[lang]}</span>
      </Link>)}
    </div>
  </section>;
}
