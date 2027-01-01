"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Lock, Truck } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { categoryLabel } from "@/lib/i18n";
import { useLang } from "@/components/LanguageProvider";

export function AeroHomeHero() {
  const { lang, t } = useLang();
  const [selected, setSelected] = useState(0);
  const title = lang === "ar" ? "كري المعدات اللي محتاج، قريب منك" : lang === "fr" ? "Louez le matériel qu'il vous faut, près de chez vous" : "Rent the equipment you need, near you";
  const description = lang === "ar" ? "معدات البناء والورش والفلاحة في جميع أنحاء المغرب." : lang === "fr" ? "Matériel de chantier, d’atelier et bien plus, partout au Maroc." : "Construction equipment, workshop tools and more across Morocco.";
  const search = lang === "ar" ? "قلب على المعدات" : lang === "fr" ? "Rechercher du matériel" : "Search equipment";

  return <section className="aero-home-hero">
    <div className="aero-home-photo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={selected} src={`/category-images/category-${selected + 1}.jpg`} alt={categoryLabel(CATEGORIES[selected], lang)} />
      <div className="aero-home-photo-controls">
        {CATEGORIES.map((category, index) => <button key={category.slug} onClick={() => setSelected(index)} aria-label={categoryLabel(category, lang)} aria-pressed={index === selected} />)}
      </div>
    </div>
    <div className="aero-home-copy">
      <h1>{title}</h1>
      <p>{description}</p>
      <div className="aero-home-trust">
        <span><ShieldCheck size={22}/>{t.home.trustId}</span>
        <span><Lock size={22}/>{t.home.trustPay}</span>
        <span><Truck size={22}/>{t.home.trustCities}</span>
      </div>
      <a href="#search" className="aero-home-cta"><span>{search}</span><ArrowUpRight size={21}/></a>
      <div className="aero-home-categories">
        {[0, 1].map(copy => <div className="aero-home-category-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
          {CATEGORIES.map((category, index) => <Link key={category.slug} tabIndex={copy === 1 ? -1 : undefined} href={`/equipment?category=${category.slug}`}>
            {categoryLabel(category, lang)}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/category-images/category-${index + 1}.jpg`} alt="" />
          </Link>)}
        </div>)}
      </div>
    </div>
  </section>;
}
