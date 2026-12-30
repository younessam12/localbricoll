"use client";

import { useState } from "react";
import { Check, Copy, Eye } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import styles from "./PaymentWallet.module.css";

type Method = readonly [string, string, string, string];

export function PaymentWallet({ methods, selected, onSelect }: {
  methods: readonly Method[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  const { lang } = useLang();
  const [open, setOpen] = useState<number | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const t = lang === "fr"
    ? { title: "Paiement par virement", holder: "Titulaire", reveal: "Afficher les comptes", close: "Fermer", copy: "Copier le numéro", copied: "Copié", error: "Copie impossible. Sélectionnez le numéro." }
    : lang === "en"
      ? { title: "Bank transfer payment", holder: "Account holder", reveal: "Show accounts", close: "Close", copy: "Copy number", copied: "Copied", error: "Copy failed. Select the number manually." }
      : { title: "الدفع بالتحويل البنكي", holder: "صاحب الحساب", reveal: "عرض الحسابات", close: "إغلاق", copy: "نسخ الرقم", copied: "تم النسخ", error: "تعذّر النسخ. نسخ الرقم يدوياً." };
  const groups = Array.from({ length: Math.ceil(methods.length / 3) }, (_, i) => methods.slice(i * 3, i * 3 + 3));
  async function copyNumber(number: string) {
    try {
      await navigator.clipboard.writeText(number);
      setCopyError(null);
      setCopied(number);
      window.setTimeout(() => setCopied(current => current === number ? null : current), 2000);
    } catch { setCopyError(number); }
  }

  return <div className={styles.wallets} dir="ltr">
    {groups.map((group, groupIndex) => <div key={groupIndex} className={styles.wallet} data-open={open === groupIndex}>
      <div className={styles.back} />
      {group.map(([id, name, number], index) => <div
        key={id}
        className={`${styles.card} ${styles["card" + index]}`}
        data-method={id}
        data-selected={selected === id && open === groupIndex}
      >
        <button type="button" className={styles.top} aria-pressed={selected === id}
          onClick={() => { setOpen(groupIndex); onSelect(id); }}>
          <strong>{name}</strong><span className={styles.chip} aria-hidden="true" />
        </button>
        <span className={styles.details}>
          <span><small>{t.holder}</small><b>Mohamed Aboussouf</b></span>
          <span className={styles.numberRow}>
            <span className={styles.number} dir="ltr">{number}</span>
            <button type="button" className={styles.copy} aria-label={copied === number ? t.copied : t.copy}
              title={copied === number ? t.copied : t.copy} onClick={() => void copyNumber(number)}>
              {copied === number ? <Check size={14}/> : <Copy size={14}/>}
            </button>
          </span>
          {copied === number && <small role="status">{t.copied}</small>}
          {copyError === number && <small role="alert">{t.error}</small>}
        </span>
      </div>)}
      <div className={styles.pocket}>
        <svg viewBox="0 0 280 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 20 Q0 5 12 10 Q25 10 40 25 H240 Q255 25 268 10 Q280 5 280 20 V120 Q280 160 240 160 H40 Q0 160 0 120Z" fill="#ffffff"/>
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
