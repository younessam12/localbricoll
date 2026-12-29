"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import styles from "./PaymentWallet.module.css";

type Method = readonly [string, string, string, string];

export function PaymentWallet({ methods, selected, onSelect, expanded = false }: {
  methods: readonly Method[];
  selected: string;
  onSelect: (id: string) => void;
  expanded?: boolean;
}) {
  const { lang } = useLang();
  const [open, setOpen] = useState<number | null>(null);
  const t = lang === "fr"
    ? { title: "Paiement par virement", holder: "Titulaire", reveal: "Afficher les comptes", close: "Fermer" }
    : lang === "en"
      ? { title: "Bank transfer payment", holder: "Account holder", reveal: "Show accounts", close: "Close" }
      : { title: "الدفع بالتحويل البنكي", holder: "صاحب الحساب", reveal: "عرض الحسابات", close: "إغلاق" };
  const groups = Array.from({ length: Math.ceil(methods.length / 3) }, (_, i) => methods.slice(i * 3, i * 3 + 3));

  if (expanded) return <div className={styles.accountCards} dir={lang === "ar" ? "rtl" : "ltr"}>
    {methods.map(([id, name, number, logo]) => <button key={id} type="button"
      className={styles.accountCard} data-method={id} aria-pressed={selected === id}
      onClick={() => onSelect(id)}>
      <span className={styles.accountHeading}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" className={styles.bankLogo}/>
        <strong>{name}</strong>
      </span>
      <span className={styles.accountHolder}><small>{t.holder}</small><b>Mohamed Aboussouf</b></span>
      <span className={styles.accountNumber} dir="ltr">{number}</span>
    </button>)}
  </div>;

  return <div className={styles.wallets} dir="ltr">
    {groups.map((group, groupIndex) => <div key={groupIndex} className={styles.wallet} data-open={open === groupIndex}>
      <div className={styles.back} />
      {group.map(([id, name, number], index) => <button
        key={id}
        type="button"
        className={`${styles.card} ${styles["card" + index]}`}
        aria-pressed={selected === id}
        onClick={() => { setOpen(groupIndex); onSelect(id); }}
      >
        <span className={styles.top}><strong>{name}</strong><span className={styles.chip} aria-hidden="true" /></span>
        <span className={styles.details}>
          <span><small>{t.holder}</small><b>Mohamed Aboussouf</b></span>
          <span className={styles.number} dir="ltr">{number}</span>
        </span>
        <span className={styles.mask} aria-hidden="true">•••• {number.slice(-4)}</span>
      </button>)}
      <div className={styles.pocket}>
        <svg viewBox="0 0 280 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 20 Q0 5 12 10 Q25 10 40 25 H240 Q255 25 268 10 Q280 5 280 20 V120 Q280 160 240 160 H40 Q0 160 0 120Z" fill="#14432f"/>
          <path d="M8 22 Q8 12 16 16 Q28 29 40 29 H240 Q252 29 264 16 Q272 12 272 22 V120 Q272 152 240 152 H40 Q8 152 8 120Z" fill="none" stroke="#83b58c" strokeWidth="1.5" strokeDasharray="6 4"/>
        </svg>
        <button type="button" className={styles.reveal} aria-expanded={open === groupIndex}
          onClick={() => setOpen(open === groupIndex ? null : groupIndex)}>
          <strong>{t.title}</strong><span><Eye size={18}/>{open === groupIndex ? t.close : t.reveal}</span>
        </button>
      </div>
    </div>)}
  </div>;
}
