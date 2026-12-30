"use client";

const banks = [
  { name: "CIH Bank", image: "/bank-logos/cih-bank.png" },
  { name: "Bank of Africa", image: "/bank-logos/bank-of-africa.png" },
  { name: "Banque Populaire", image: "/bank-logos/banque-populaire.svg" },
  { name: "Attijariwafa bank", image: "/bank-logos/attijariwafa.png" },
];

export function BankLogoMarquee() {
  return (
    <div className="bank-logo-window mt-6 overflow-hidden border-t border-stone-200 pt-4" aria-hidden="true" dir="ltr">
      <div className="bank-logo-track">
        {[0, 1].map(copy => <div key={copy} className="bank-logo-group">
          {banks.map(bank => <div key={bank.name} className="bank-logo-item">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={bank.image} alt="" />
          </div>)}
        </div>)}
      </div>
    </div>
  );
}
