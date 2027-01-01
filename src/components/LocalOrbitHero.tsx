"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Camera, HardHat, PartyPopper, Play, ShieldCheck, Tractor, Truck, Wrench } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { categoryLabel } from "@/lib/i18n";
import { useLang } from "./LanguageProvider";
import { SearchBar } from "./SearchBar";
import "./local-orbit.css";

const icons = [HardHat, Tractor, Camera, PartyPopper, Wrench, Truck];

export function LocalOrbitHero({ publishHref, avatars }: { publishHref: string; avatars: string[] }) {
  const { lang } = useLang();
  const [videoInfo, setVideoInfo] = useState(false);
  const fr = lang === "fr", ar = lang === "ar";
  const title = ar ? ["كري المعدات،", "لمشاريعك الكبيرة."] : fr ? ["Louez le matériel,", "pour vos grands projets."] : ["Rent the equipment,", "for your biggest projects."];
  const subtitle = ar ? "كري المعدات اللي محتاج قريب منك فالمغرب." : fr ? "Louez facilement le matériel dont vous avez besoin, près de chez vous au Maroc." : "Rent the equipment you need, close to you in Morocco.";

  return <section className="local-orbit local-orbit-pro" dir={ar ? "rtl" : "ltr"}>
    <div className="local-orbit-heading">
      <div className="local-orbit-eyebrow"><ShieldCheck size={16}/>{ar ? "معدات موثقة وملائمة لمشروعك" : fr ? "Matériel vérifié, prêt pour votre projet" : "Verified equipment, ready for your project"}</div>
      <h1>{title[0]}<em>{title[1]}</em></h1>
      <p>{subtitle}</p>
      <div className="local-orbit-actions">
        <a href="#orbit-search" className="local-orbit-primary">{ar ? "بدا الكراء" : fr ? "Commencer à louer" : "Start renting"} <ArrowRight size={18}/></a>
        <button type="button" onClick={() => setVideoInfo(true)} className="local-orbit-secondary"><Play size={15}/>{ar ? "شوف الفيديو" : fr ? "Voir la vidéo" : "Watch the video"}</button>
      </div>
      {videoInfo && <div className="local-orbit-dialog" role="dialog" aria-modal="true" aria-label={fr ? "Vidéo LocalBrico" : "LocalBrico video"} onClick={() => setVideoInfo(false)} onKeyDown={e => { if (e.key === "Escape") setVideoInfo(false); }}>
        <div onClick={e => e.stopPropagation()}>
          <button type="button" autoFocus onClick={() => setVideoInfo(false)}>{ar ? "إغلاق" : fr ? "Fermer" : "Close"} ×</button>
          <video controls autoPlay playsInline src="/videos/localbrico-hero.mp4" />
        </div>
      </div>}
    </div>
    <div className="local-orbit-visual">
      <div className="local-orbit-photo-frame" aria-hidden="true"/>
      <div className="local-orbit-halo" aria-hidden="true"/>
      <div className="local-orbit-path" aria-hidden="true"/>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="local-orbit-person" src="/worker-portrait.png" alt={ar ? "عامل بناء يرتدي خوذة واقية" : fr ? "Ouvrier avec casque de chantier" : "Construction worker wearing a safety helmet"} fetchPriority="high"/>
      <div className="local-orbit-floats" aria-label={ar ? "معدات حسب الفئة" : fr ? "Équipements par catégorie" : "Equipment categories"}>
        {CATEGORIES.map((category, i) => {
          const Icon = icons[i];
          return <Link className="local-orbit-float" style={{ "--orbit-index": i } as React.CSSProperties} href={`/equipment?category=${category.slug}`} key={category.slug}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/category-images/category-${i + 1}.jpg`} alt=""/>
            <span><Icon size={15} aria-hidden="true"/><b>{categoryLabel(category, lang)}</b></span>
          </Link>;
        })}
      </div>
    </div>
    <div className="local-orbit-proof">
      <span><ShieldCheck size={17}/>{ar ? "مستخدمون موثقون" : fr ? "Utilisateurs vérifiés" : "Verified users"}</span>
      <span><BadgeCheck size={17}/>{ar ? "في 12 مدينة مغربية" : fr ? "Dans 12 villes marocaines" : "In 12 Moroccan cities"}</span>
      {avatars.length > 0 && <span className="local-orbit-avatars">{avatars.slice(0, 3).map((src, i) => <img src={src} alt="" key={i}/>)}</span>}
    </div>
    <div id="orbit-search" className="local-orbit-search"><SearchBar variant="compact" publishHref={publishHref}/></div>
  </section>;
}
