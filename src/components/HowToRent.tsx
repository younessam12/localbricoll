"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLang } from "./LanguageProvider";
import "./how-to-rent.css";

const copy = {
  en: {
    eyebrow: "SIMPLY",
    title: "How to rent in three steps",
    subtitle: "Book equipment near you in minutes, with ID verification and clear rental terms.",
    steps: [
      { title: "Search by city and date", text: "Choose equipment near you, compare daily and weekly prices and reviews.", link: "Browse equipment" },
      { title: "Book and verify your ID", text: "Verify once with your national ID and a selfie. It builds trust with owners.", link: "How verification works" },
      { title: "Agree on payment and collect it", text: "Agree directly with the owner on payment, then inspect the equipment at pickup.", link: "Clear payment terms" },
    ],
  },
  fr: {
    eyebrow: "SIMPLEMENT",
    title: "Louer en trois étapes",
    subtitle: "Réservez du matériel près de chez vous en quelques minutes, avec identité vérifiée et des conditions claires.",
    steps: [
      { title: "Recherchez par ville et date", text: "Choisissez du matériel proche, comparez les tarifs journaliers et hebdomadaires et les avis.", link: "Parcourir le matériel" },
      { title: "Réservez et vérifiez votre identité", text: "Vérifiez une seule fois votre identité avec votre CIN et un selfie pour rassurer les propriétaires.", link: "Comment fonctionne la vérification" },
      { title: "Convenez du paiement et récupérez le matériel", text: "Convenez directement du paiement avec le propriétaire, puis vérifiez le matériel à la remise.", link: "Conditions de paiement" },
    ],
  },
  ar: {
    eyebrow: "خطوات واضحة",
    title: "كيف تستأجر المعدات في ثلاث خطوات",
    subtitle: "ابحث عن المعدات المناسبة، وثّق هويتك، واتفق على شروط الكراء بكل وضوح.",
    steps: [
      { title: "ابحث حسب المدينة والتاريخ", text: "اختر المعدات القريبة منك، وقارن الأسعار اليومية والأسبوعية والتقييمات.", link: "تصفح المعدات" },
      { title: "احجز ووثّق هويتك", text: "وثّق هويتك مرة واحدة بالبطاقة الوطنية والصورة الذاتية لتعزيز الثقة مع المالكين.", link: "كيف يعمل التوثيق" },
      { title: "اتفق على الأداء واستلم المعدات", text: "اتفق مباشرة مع المالك على طريقة الأداء، وتحقق من حالة المعدات عند الاستلام.", link: "شروط أداء واضحة" },
    ],
  },
};

export function HowToRent() {
  const { lang, t } = useLang();
  const words = copy[lang];
  const photos = ["search", "verify", "handover"];
  const info = (index: number) => `/#:~:text=${encodeURIComponent(t.home.trustCards[index].title)}`;
  const hrefs = ["/equipment", info(0), info(1)];
  return <section id="how" className="how-to-rent" dir={lang === "ar" ? "rtl" : "ltr"}>
    <div className="how-to-rent-inner">
      <header className="how-to-rent-heading">
        <p className="how-to-rent-eyebrow section-eyebrow">{words.eyebrow}</p>
        <h2>{words.title}</h2>
        <p className="how-to-rent-subtitle">{words.subtitle}</p>
      </header>
      <div className="how-to-rent-grid">
        {words.steps.map((step, index) => <article className="how-to-rent-card" key={photos[index]}>
          <div className="how-to-rent-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/how-to-rent/${photos[index]}.webp`} alt="" />
            <span className="how-to-rent-number">{index + 1}</span>
          </div>
          <div className="how-to-rent-content">
            <h3>{step.title}</h3>
            <p>{step.text}</p>
            {index === 0 ? <Link href={hrefs[index]}>{step.link} <ArrowRight size={17}/></Link> :
              <a href={hrefs[index]}>{step.link} <ArrowRight size={17}/></a>}
          </div>
        </article>)}
      </div>
    </div>
  </section>;
}
