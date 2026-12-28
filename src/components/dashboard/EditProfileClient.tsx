"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { CITIES } from "@/lib/constants";
import { cityLabel } from "@/lib/i18n";

export function EditProfileClient({ user }: { user: { name: string; phone: string | null; city: string | null; bio: string | null; role: string; avatarUrl: string | null } }) {
  const router = useRouter();
  const { lang } = useLang();
  const [form, setForm] = useState({ name: user.name, phone: user.phone ?? "", city: user.city ?? "", bio: user.bio ?? "", role: user.role, avatarUrl: user.avatarUrl ?? "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const fr = lang === "fr";
  const en = lang === "en";
  const text = fr
    ? { title: "Modifier le profil", name: "Nom complet", phone: "Numéro de téléphone", city: "Ville", role: "Type de compte", renter: "Locataire", owner: "Propriétaire", both: "Locataire et propriétaire", photo: "Lien de la photo", bio: "À propos", save: "Enregistrer", saved: "Modifications enregistrées", error: "Impossible d’enregistrer" }
    : en
      ? { title: "Edit profile", name: "Full name", phone: "Phone number", city: "City", role: "Account type", renter: "Renter", owner: "Equipment owner", both: "Renter and equipment owner", photo: "Profile photo URL", bio: "About", save: "Save", saved: "Changes saved", error: "Could not save" }
      : { title: "تعديل الملف", name: "الاسم الكامل", phone: "رقم الهاتف", city: "المدينة", role: "نوع الحساب", renter: "مستأجر", owner: "مالك المعدات", both: "مستأجر ومالك معدات", photo: "رابط الصورة", bio: "نبذة", save: "حفظ التغييرات", saved: "تم حفظ التغييرات", error: "تعذر الحفظ" };

  async function save() {
    if (saving) return;
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (!response.ok) throw new Error("save");
      setMessage(text.saved);
      router.refresh();
    } catch { setMessage(text.error); }
    finally { setSaving(false); }
  }

  const field = "h-12 w-full rounded-xl border border-[#dce7df] px-3.5 text-sm outline-none focus:border-[#134a33]";

  return (
    <div className="-m-4 min-h-[calc(100dvh-64px)] bg-white pb-10 sm:-m-7" dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className="sticky top-0 z-20 border-b border-[#dce7df] bg-white px-4 py-3">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button type="button" onClick={() => router.push("/dashboard/profile")} className="grid h-10 w-10 place-items-center text-[#134a33]" aria-label="Back"><ArrowLeft size={24}/></button>
          <span className="text-lg font-black text-[#134a33]">{text.title}</span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 pt-7 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="mb-2 block text-sm font-bold text-[#134a33]">{text.name}</span><input className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/></label>
          <label><span className="mb-2 block text-sm font-bold text-[#134a33]">{text.phone}</span><input className={field} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} dir="ltr"/></label>
          <label><span className="mb-2 block text-sm font-bold text-[#134a33]">{text.city}</span><select className={field} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}><option value="">—</option>{CITIES.map((city) => <option key={city} value={city}>{cityLabel(city, lang)}</option>)}</select></label>
          <label><span className="mb-2 block text-sm font-bold text-[#134a33]">{text.role}</span><select className={field} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="renter">{text.renter}</option><option value="owner">{text.owner}</option><option value="both">{text.both}</option></select></label>
          <label className="sm:col-span-2"><span className="mb-2 block text-sm font-bold text-[#134a33]">{text.photo}</span><input className={field} value={form.avatarUrl} onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} dir="ltr"/></label>
          <label className="sm:col-span-2"><span className="mb-2 block text-sm font-bold text-[#134a33]">{text.bio}</span><textarea className={field + " h-28 py-3"} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })}/></label>
        </div>
        {message && <p role="status" className="mt-4 text-sm font-bold text-[#134a33]">{message}</p>}
        <button type="button" onClick={() => void save()} disabled={saving} className="mt-5 inline-flex h-12 items-center justify-center rounded-xl bg-[#134a33] px-6 text-sm font-bold text-white disabled:opacity-60">{saving ? "…" : text.save}</button>
      </main>
    </div>
  );
}
