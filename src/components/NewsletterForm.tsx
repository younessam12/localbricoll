"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  return (
    <form
      className="mt-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (email.includes("@")) setDone(true);
      }}
    >
      <p className="mb-2 text-xs font-bold text-slate-600">النشرة البريدية</p>
      {done ? (
        <p className="flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-2.5 text-xs font-bold text-brand-700">
          <Check className="h-4 w-4" /> شكراً! ستصلك جديد العروض قريباً.
        </p>
      ) : (
        <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-slate-50 focus-within:border-brand-500">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="بريدك الإلكتروني"
            className="w-full bg-transparent px-3 py-2.5 text-sm outline-none"
          />
          <button type="submit" className="bg-brand-600 px-4 text-sm font-bold text-white hover:bg-brand-700">
            اشترك
          </button>
        </div>
      )}
    </form>
  );
}
