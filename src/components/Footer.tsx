"use client";

import Link from "next/link";
import { Logo } from "./Logo";
import { CATEGORIES, CITIES } from "@/lib/constants";
import { Mail, MapPin, Phone } from "lucide-react";
import { NewsletterForm } from "./NewsletterForm";
import { useLang } from "./LanguageProvider";
import { useSiteConfig } from "./SiteConfigProvider";
import { categoryLabel, cityLabel } from "@/lib/i18n";

export function Footer() {
  const { lang, t } = useLang();
  const siteConfig = useSiteConfig();

  return (
    <footer className="site-footer mt-16 border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-7 text-stone-300">{t.footer.desc}</p>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-black text-white">{t.footer.catsTitle}</h4>
            <ul className="space-y-2.5">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/equipment?category=${c.slug}`}
                    className="text-sm font-medium text-stone-300 transition hover:text-orange-400"
                  >
                    {categoryLabel(c, lang)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-black text-white">{t.footer.linksTitle}</h4>
            <ul className="space-y-2.5 text-sm font-medium text-stone-300">
              <li>
                <Link href="/equipment" className="hover:text-[#14432f]">
                  {t.nav.browse}
                </Link>
              </li>
              <li>
                <Link href="/#how" className="hover:text-[#14432f]">
                  {t.nav.howItWorks}
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-[#14432f]">
                  {t.nav.pricing}
                </Link>
              </li>
              <li>
                <Link href="/verify-identity" className="hover:text-[#14432f]">
                  {t.nav.verifyIdentity}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#14432f]">
                  {lang === "ar" ? "من نحن" : lang === "fr" ? "À propos" : "About us"}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#14432f]">
                  {t.common.dashboard}
                </Link>
              </li>
            </ul>
            <h4 className="mb-3 mt-6 text-sm font-black text-white">{t.footer.citiesTitle}</h4>
            <div className="flex flex-wrap gap-1.5">
              {CITIES.slice(0, 6).map((c) => (
                <Link
                  key={c}
                  href={`/equipment?city=${encodeURIComponent(c)}`}
                  className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-bold text-stone-200 hover:bg-white/15"
                >
                  {cityLabel(c, lang)}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-black text-white">{t.footer.contactTitle}</h4>
            <ul className="space-y-3 text-sm text-stone-300">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#14432f]" />
                <span dir="ltr">{siteConfig.contactPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#14432f]" />
                <span>{siteConfig.contactEmail}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-[#14432f]" />
                <span>{siteConfig.contactCity}</span>
              </li>
            </ul>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-stone-300 pt-6 text-xs text-stone-600 sm:flex-row">
          <p>{t.footer.copyright}</p>
          <div className="flex gap-4">
            <Link href="/equipment" className="hover:text-zinc-900">
              {t.nav.browse}
            </Link>
            <Link href="/verify-identity" className="hover:text-zinc-900">
              {t.nav.verifyIdentity}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
