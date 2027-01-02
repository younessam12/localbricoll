"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Mail, Send } from "lucide-react";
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
          "--ptf-orange": "#ff6a1a",
        } as React.CSSProperties
      }
    >
      <div className="ptf-shell">
        <div className="ptf-lead">
          <section className="ptf-brand-block">
            <div className="ptf-brand-row">
              <Link href="/" aria-label="LocalBrico home">
                <Logo className="ptf-logo" dark />
              </Link>
              <span className="ptf-brand-label">منصة مغربية موثوقة</span>
            </div>
            <h2>المعدات المناسبة، في المكان المناسب</h2>
            <p>منصة عربية موثوقة لكراء المعدات والمولدات والأدوات والمركبات عبر المغرب.</p>
          </section>

          <section className="ptf-newsletter" aria-labelledby="ptf-newsletter-title">
            <div className="ptf-newsletter-heading">
              <span className="ptf-newsletter-icon"><Mail size={19} aria-hidden="true" /></span>
              <div>
                <p className="ptf-newsletter-eyebrow">LOCALBRICO · تحديثات أسبوعية</p>
                <h3 id="ptf-newsletter-title">جديد المعدات كل أسبوع</h3>
                <p className="ptf-newsletter-copy">ابقَ على اطلاع بأحدث المعدات والعروض الجديدة.</p>
              </div>
            </div>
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
                <label htmlFor="footer-email" className="sr-only">البريد الإلكتروني</label>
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
                  <button type="submit"><Send size={15} aria-hidden="true" />اشترك</button>
                </div>
              </form>
            )}
          </section>
        </div>

        <div className="ptf-directory">
          <section>
            <h3>التصفح</h3>
            <div className="ptf-links">
              {footerLinks.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
            </div>
          </section>

          <section>
            <h3>الفئات</h3>
            <div className="ptf-links">
              {categories.map((item) => <Link key={item.slug} href={`/equipment?category=${item.slug}`}>{item.label}</Link>)}
            </div>
          </section>

          <section className="ptf-contact-card">
            <h3>تواصل معنا</h3>
            <p>نحن هنا لمساعدتك في كل ما يخص المنصة.</p>
            <a className="ptf-contact" href={`mailto:${siteConfig.contactEmail}`}>
              <Mail size={16} aria-hidden="true" />
              {siteConfig.contactEmail}
            </a>
          </section>
        </div>

        <div className="ptf-bottom">
          <span>© {new Date().getFullYear()} لوكال بريكو — جميع الحقوق محفوظة</span>
          <span className="ptf-bottom-brand"><span aria-hidden="true" />كراء أوثق. معدات تخدم أكثر.</span>
        </div>
      </div>
    </footer>
  );
}
