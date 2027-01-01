"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Brush,
  Hammer,
  Lightbulb,
  MapPin,
  PaintRoller,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { useLang } from "./LanguageProvider";
import "./local-brico-home.css";

const categories = [
  { label: "Plomberie", icon: Wrench, href: "/equipment?category=household&q=plomberie" },
  { label: "Électricité", icon: Lightbulb, href: "/equipment?category=household&q=electricite" },
  { label: "Peinture", icon: PaintRoller, href: "/equipment?category=household&q=peinture" },
  { label: "Bricolage", icon: Hammer, href: "/equipment?category=household&q=bricolage" },
  { label: "Menuiserie", icon: Brush, href: "/equipment?category=household&q=menuiserie" },
  { label: "Climatisation", icon: Sparkles, href: "/equipment?category=household&q=climatisation" },
];

export function LocalBricoHomeHero({ publishHref }: { publishHref: string }) {
  const router = useRouter();
  const { lang, setLang } = useLang();
  const [service, setService] = useState("");
  const [city, setCity] = useState("Marrakech");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (service.trim()) params.set("q", service.trim());
    params.set("city", city);
    router.push(`/equipment?${params.toString()}`);
  }

  return (
    <section className="localbrico-home">
      <div className="localbrico-language-strip" dir="ltr">
        <div>
          <span>LocalBrico · Marrakech</span>
          <label>
            <span>Langue</span>
            <select value={lang} onChange={(event) => setLang(event.target.value as typeof lang)} aria-label="Choisir la langue">
              <option value="fr">FR</option>
              <option value="ar">AR</option>
              <option value="en">EN</option>
            </select>
          </label>
        </div>
      </div>
      <div className="localbrico-hero">
        <div className="localbrico-hero-photo" role="img" aria-label="Artisan professionnel réalisant des travaux chez un particulier" />
        <div className="localbrico-hero-shade" />
        <div className="localbrico-hero-inner">
          <div className="localbrico-hero-copy">
            <span className="localbrico-eyebrow"><BadgeCheck size={16} /> Artisans vérifiés à Marrakech</span>
            <h1>L&apos;artisan de confiance,<br />près de chez vous</h1>
            <p>Plomberie, électricité, peinture et bricolage à Marrakech. Artisans vérifiés, devis gratuit.</p>
            <div className="localbrico-actions">
              <a href="#localbrico-search" className="localbrico-primary">Rechercher un artisan <ArrowRight size={18} /></a>
              <Link href={publishHref} className="localbrico-secondary">Devenir artisan</Link>
            </div>
            <div className="localbrico-trust">
              <span><ShieldCheck size={17} /> Professionnels vérifiés</span>
              <span><BadgeCheck size={17} /> Devis gratuit</span>
            </div>
          </div>

          <form id="localbrico-search" className="localbrico-search" onSubmit={submit}>
            <label className="localbrico-search-field">
              <Search size={20} aria-hidden="true" />
              <input
                value={service}
                onChange={(event) => setService(event.target.value)}
                placeholder="Quel service cherchez-vous ?"
                aria-label="Quel service cherchez-vous ?"
              />
            </label>
            <label className="localbrico-search-field localbrico-city">
              <MapPin size={20} aria-hidden="true" />
              <select value={city} onChange={(event) => setCity(event.target.value)} aria-label="Ville">
                <option>Marrakech</option>
              </select>
            </label>
            <button type="submit">Rechercher</button>
          </form>
        </div>
      </div>

      <section className="localbrico-shortcuts" aria-labelledby="localbrico-categories-title">
        <div className="localbrico-section-inner">
          <div className="localbrico-section-heading">
            <div>
              <span>Nos services</span>
              <h2 id="localbrico-categories-title">Choisissez votre artisan</h2>
            </div>
            <Link href="/equipment">Tous les services <ArrowRight size={17} /></Link>
          </div>
          <div className="localbrico-category-grid">
            {categories.map(({ label, icon: Icon, href }) => (
              <Link href={href} key={label} className="localbrico-category">
                <span><Icon size={23} /></span>
                <b>{label}</b>
                <ArrowRight size={16} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="localbrico-offers" aria-labelledby="localbrico-offers-title">
        <div className="localbrico-section-inner">
          <div className="localbrico-section-heading">
            <div>
              <span>LocalBrico vous accompagne</span>
              <h2 id="localbrico-offers-title">Des travaux sereins, de la recherche au devis</h2>
            </div>
          </div>
          <div className="localbrico-offer-grid">
            <article>
              <span className="localbrico-offer-icon"><ShieldCheck /></span>
              <h3>Artisans vérifiés</h3>
              <p>Des professionnels contrôlés pour intervenir chez vous en toute confiance.</p>
            </article>
            <article>
              <span className="localbrico-offer-icon"><Sparkles /></span>
              <h3>Devis gratuit</h3>
              <p>Comparez les propositions et choisissez celle qui correspond à votre projet.</p>
            </article>
            <article>
              <span className="localbrico-offer-icon"><MapPin /></span>
              <h3>À Marrakech</h3>
              <p>Trouvez rapidement un artisan disponible près de chez vous.</p>
            </article>
          </div>
        </div>
      </section>
    </section>
  );
}
