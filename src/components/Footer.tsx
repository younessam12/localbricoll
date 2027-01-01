"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Mail } from "lucide-react";
import { Logo } from "./Logo";
import { useSiteConfig } from "./SiteConfigProvider";
import "./PushpinTearFooter.css";

const footerLinks = [
  { label: "الرئيسية", href: "/" },
  { label: "المعدات", href: "/equipment" },
  { label: "الاشتراكات", href: "/pricing" },
  { label: "تواصل معنا", href: "/about" },
];

const categories = [
  { label: "حفارات", slug: "construction" },
  { label: "جرارات", slug: "agriculture" },
  { label: "أدوات", slug: "household" },
  { label: "مولدات", slug: "transport" },
];

export function Footer() {
  const siteConfig = useSiteConfig();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer
      className="ptf"
      dir="rtl"
      lang="ar"
      style={
        {
          "--ptf-sheet": "#14432f",
          "--ptf-sheet-ink": "#f4efe4",
          "--ptf-paper": "#f1ede4",
          "--ptf-paper-ink": "#172019",
          "--ptf-orange": "#ff6a1a",
        } as React.CSSProperties
      }
    >
      <div className="ptf-sheet">
        <div className="ptf-underprint" aria-hidden="true">
          <span>{siteConfig.siteName}</span>
          <small>المعدات المناسبة، في المكان المناسب</small>
        </div>

        <div className="ptf-paper">
          <svg
            className="ptf-tear"
            viewBox="0 0 1440 88"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 0H1440V37C1365 30 1324 47 1258 40C1192 33 1148 52 1088 43C1022 34 977 55 914 45C848 35 807 57 744 47C681 37 638 59 576 48C510 37 465 55 403 47C339 38 297 58 235 48C171 38 123 55 62 46C39 43 18 44 0 41Z" />
            <path
              className="ptf-tear-fiber"
              d="M0 41C18 44 39 43 62 46C123 55 171 38 235 48C297 58 339 38 403 47C465 55 510 37 576 48C638 59 681 37 744 47C807 57 848 35 914 45C977 55 1022 34 1088 43C1148 52 1192 33 1258 40C1324 47 1365 30 1440 37"
            />
          </svg>

          <div className="ptf-pin" aria-hidden="true">
            <span />
          </div>

          <div className="ptf-content">
            <div className="ptf-brand">
              <Logo className="ptf-logo" />
              <div>
                <strong>{siteConfig.siteName}</strong>
                <p>منصة كراء المعدات في المغرب</p>
              </div>
            </div>

            <div className="ptf-columns">
              <section>
                <h2>التصفح</h2>
                <div className="ptf-links">
                  {footerLinks.map((item) => (
                    <Link key={item.href} href={item.href}>
                      {item.label}
                    </Link>
                  ))}
                </div>
              </section>

              <section>
                <h2>الفئات</h2>
                <div className="ptf-links">
                  {categories.map((item) => (
                    <Link key={item.slug} href={`/equipment?category=${item.slug}`}>
                      {item.label}
                    </Link>
                  ))}
                </div>
              </section>

              <section className="ptf-newsletter">
                <h2>جديد المعدات كل أسبوع</h2>
                <p>ابقَ على اطلاع بأحدث المعدات والعروض الجديدة.</p>
                {subscribed ? (
                  <div className="ptf-success" role="status">
                    <Check size={18} />
                    شكراً! ستصلك الجديد قريباً.
                  </div>
                ) : (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (email.includes("@")) setSubscribed(true);
                    }}
                  >
                    <label htmlFor="footer-email" className="sr-only">
                      البريد الإلكتروني
                    </label>
                    <div className="ptf-email">
                      <Mail size={17} aria-hidden="true" />
                      <input
                        id="footer-email"
                        type="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="بريدك الإلكتروني"
                        dir="ltr"
                      />
                      <button type="submit">اشترك</button>
                    </div>
                  </form>
                )}
                <a className="ptf-contact" href={`mailto:${siteConfig.contactEmail}`}>
                  {siteConfig.contactEmail}
                </a>
              </section>
            </div>
          </div>
        </div>
      </div>

      <div className="ptf-footerline">
        <span>© {new Date().getFullYear()} {siteConfig.siteName}</span>
        <span>جميع الحقوق محفوظة</span>
      </div>
    </footer>
  );
}
