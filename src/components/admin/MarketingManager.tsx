"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, ImagePlus, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import type { PromoBanner, SiteConfigData } from "@/lib/site-config-shared";

type Language = "fr" | "ar" | "en";
const languages: Array<{ id: Language; label: string }> = [{ id: "fr", label: "Français" }, { id: "ar", label: "العربية" }, { id: "en", label: "English" }];
const blankCopy = () => ({ fr: { label: "", title: "", subtitle: "", buttonText: "" }, ar: { label: "", title: "", subtitle: "", buttonText: "" }, en: { label: "", title: "", subtitle: "", buttonText: "" } });
const emptyBanner = (order: number): PromoBanner => ({
  id: typeof crypto !== "undefined" ? crypto.randomUUID() : `${Date.now()}`,
  copy: blankCopy(), buttonLink: "/equipment", backgroundColor: "#14432f", imageUrl: null,
  startsAt: null, endsAt: null, active: true, order,
});
const inputClass = "w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500";
const fieldLabelClass = "mb-1.5 block text-xs font-bold text-zinc-300";

function imageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire cette image."));
    reader.onload = () => {
      const source = String(reader.result ?? "");
      if (file.type === "image/svg+xml") return resolve(source);
      const image = new Image();
      image.onerror = () => reject(new Error("Format d’image non valide."));
      image.onload = () => {
        const scale = Math.min(1, 1440 / image.width, 1000 / image.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) return reject(new Error("Impossible de traiter cette image."));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      image.src = source;
    };
    reader.readAsDataURL(file);
  });
}

function localDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function isoDate(value: string) {
  return value ? new Date(value).toISOString() : null;
}

export function MarketingManager({ initialConfig }: { initialConfig: SiteConfigData }) {
  const [announcementText, setAnnouncementText] = useState({
    fr: initialConfig.announcementTranslations.fr ?? initialConfig.announcementText ?? "",
    ar: initialConfig.announcementTranslations.ar ?? "",
    en: initialConfig.announcementTranslations.en ?? "",
  });
  const [announcementLink, setAnnouncementLink] = useState(initialConfig.announcementLink || "/equipment");
  const [announcementEndsAt, setAnnouncementEndsAt] = useState(localDate(initialConfig.announcementEndsAt));
  const [announcementEnabled, setAnnouncementEnabled] = useState(initialConfig.announcementEnabled);
  const [banners, setBanners] = useState<PromoBanner[]>(initialConfig.promoBanners ?? []);
  const [draft, setDraft] = useState<PromoBanner | null>(null);
  const [language, setLanguage] = useState<Language>("fr");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function updateCopy(key: "label" | "title" | "subtitle" | "buttonText", value: string) {
    if (!draft) return;
    setDraft((current) => current ? { ...current, copy: { ...current.copy, [language]: { ...current.copy[language], [key]: value } } } : current);
  }

  function editBanner(banner: PromoBanner) {
    setDraft(structuredClone(banner));
    setLanguage("fr");
  }

  async function saveAll(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/site-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          announcementText: announcementText.fr || null,
          announcementTranslations: announcementText,
          announcementLink,
          announcementEndsAt: isoDate(announcementEndsAt),
          announcementEnabled,
          promoBanners: banners,
        }),
      });
      const output = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(output.error || "Enregistrement impossible.");
      setMessage({ ok: true, text: "Les annonces et les bannières ont été enregistrées." });
    } catch (error) {
      setMessage({ ok: false, text: error instanceof Error ? error.message : "Erreur réseau." });
    } finally {
      setSaving(false);
    }
  }

  function saveDraft(event: React.FormEvent) {
    event.preventDefault();
    if (!draft) return;
    const missingLocale = languages.find(({ id }) => !draft.copy[id].title.trim() || !draft.copy[id].buttonText.trim());
    if (missingLocale) {
      setLanguage(missingLocale.id);
      setMessage({ ok: false, text: `Ajoutez le titre et le texte du bouton en ${missingLocale.label}.` });
      return;
    }
    const ordered = [...banners];
    const at = ordered.findIndex((item) => item.id === draft.id);
    if (at < 0) ordered.push({ ...draft, order: ordered.length });
    else ordered[at] = draft;
    setBanners(ordered.map((item, order) => ({ ...item, order })));
    setDraft(null);
  }

  function reorder(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= banners.length) return;
    const reordered = [...banners];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setBanners(reordered.map((item, order) => ({ ...item, order })));
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-fade-up">
      {message && <div role="status" className={`rounded-xl border px-4 py-3 text-sm font-bold ${message.ok ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-rose-500/30 bg-rose-500/10 text-rose-300"}`}>{message.text}</div>}

      <form onSubmit={saveAll} className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-white">Barre d’annonce</h2>
            <p className="mt-1 text-xs leading-5 text-zinc-400">Texte multilingue, lien et compte à rebours affichés tout en haut du site.</p>
          </div>
          <button type="button" onClick={() => setAnnouncementEnabled((value) => !value)} aria-pressed={announcementEnabled} className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-xs font-extrabold ${announcementEnabled ? "bg-emerald-500/15 text-emerald-300" : "bg-zinc-800 text-zinc-400"}`}>
            {announcementEnabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}{announcementEnabled ? "Visible" : "Masquée"}
          </button>
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          {languages.map((item) => <button key={item.id} type="button" onClick={() => setLanguage(item.id)} className={`rounded-lg px-3 py-2 text-xs font-bold ${language === item.id ? "bg-emerald-500 text-zinc-950" : "bg-zinc-800 text-zinc-400 hover:text-white"}`}>{item.label}</button>)}
        </div>
        <label className={fieldLabelClass}>Texte · {languages.find((item) => item.id === language)?.label}</label>
        <input value={announcementText[language]} onChange={(event) => setAnnouncementText((current) => ({ ...current, [language]: event.target.value }))} placeholder={language === "fr" ? "Offres de la semaine" : language === "ar" ? "عروض الأسبوع" : "Weekly deals"} className={inputClass} dir={language === "ar" ? "rtl" : "ltr"} />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label><span className={fieldLabelClass}>Lien du bouton</span><input value={announcementLink} onChange={(event) => setAnnouncementLink(event.target.value)} placeholder="/equipment" className={inputClass} dir="ltr" /></label>
          <label><span className={fieldLabelClass}>Fin du compte à rebours</span><input type="datetime-local" value={announcementEndsAt} onChange={(event) => setAnnouncementEndsAt(event.target.value)} className={inputClass} /></label>
        </div>

        <div className="mt-7 border-t border-zinc-800 pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-lg font-black text-white">Publicités / Bannières</h2><p className="mt-1 text-xs text-zinc-400">Ajoutez des campagnes, choisissez leur ordre et programmez leur diffusion.</p></div>
            <button type="button" onClick={() => { setDraft(emptyBanner(banners.length)); setLanguage("fr"); }} className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-3.5 py-2.5 text-xs font-black text-zinc-950 hover:bg-emerald-400"><Plus className="h-4 w-4" /> Ajouter une bannière</button>
          </div>

          {banners.length === 0 ? <div className="rounded-xl border border-dashed border-zinc-700 p-6 text-center text-sm text-zinc-500">Aucune bannière enregistrée. Une bannière LocalBrico sera affichée par défaut.</div> : (
            <div className="space-y-3">
              {banners.map((banner, index) => <div key={banner.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 sm:flex-nowrap">
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-zinc-700" style={{ backgroundColor: banner.backgroundColor }}>{banner.imageUrl && <img src={banner.imageUrl} alt="" className="h-full w-full object-contain" />}</div>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-extrabold text-white">{banner.copy.fr.title || "Nouvelle bannière"}</p><p className="mt-1 truncate text-xs text-zinc-500">{banner.buttonLink}</p><span className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${banner.active ? "bg-emerald-500/15 text-emerald-300" : "bg-zinc-800 text-zinc-400"}`}>{banner.active ? "Active" : "Masquée"}</span></div>
                <div className="flex items-center gap-1">
                  <button type="button" title="Monter" disabled={index === 0} onClick={() => reorder(index, -1)} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" title="Descendre" disabled={index === banners.length - 1} onClick={() => reorder(index, 1)} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setBanners((items) => items.map((item) => item.id === banner.id ? { ...item, active: !item.active } : item))} title={banner.active ? "Masquer" : "Activer"} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800">{banner.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                  <button type="button" onClick={() => editBanner(banner)} className="rounded-lg px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/10">Modifier</button>
                  <button type="button" onClick={() => setBanners((items) => items.filter((item) => item.id !== banner.id).map((item, order) => ({ ...item, order })))} title="Supprimer" className="rounded-lg p-2 text-rose-300 hover:bg-rose-500/10"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>)}
            </div>
          )}
        </div>
        <button disabled={saving} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-black text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Enregistrer les annonces et bannières</button>
      </form>

      {draft && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-6">
          <form onSubmit={saveDraft} className="my-auto max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-900 p-5 shadow-2xl sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3"><div><h2 className="text-lg font-black text-white">{banners.some((item) => item.id === draft.id) ? "Modifier la bannière" : "Nouvelle bannière"}</h2><p className="mt-1 text-xs text-zinc-400">Ajoutez le texte dans les trois langues pour garder le bon sens en français, arabe et anglais.</p></div><button type="button" onClick={() => setDraft(null)} className="rounded-xl p-2 text-zinc-400 hover:bg-zinc-800"><X className="h-5 w-5" /></button></div>
            <div className="mb-4 flex flex-wrap gap-2">{languages.map((item) => <button key={item.id} type="button" onClick={() => setLanguage(item.id)} className={`rounded-lg px-3 py-2 text-xs font-bold ${language === item.id ? "bg-emerald-500 text-zinc-950" : "bg-zinc-800 text-zinc-400"}`}>{item.label}</button>)}</div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label><span className={fieldLabelClass}>Petit label · {language.toUpperCase()}</span><input value={draft.copy[language].label} onChange={(event) => updateCopy("label", event.target.value)} className={inputClass} dir={language === "ar" ? "rtl" : "ltr"} /></label>
              <label><span className={fieldLabelClass}>Titre · {language.toUpperCase()}</span><input required value={draft.copy[language].title} onChange={(event) => updateCopy("title", event.target.value)} className={inputClass} dir={language === "ar" ? "rtl" : "ltr"} /></label>
              <label className="sm:col-span-2"><span className={fieldLabelClass}>Sous-titre · {language.toUpperCase()}</span><input value={draft.copy[language].subtitle} onChange={(event) => updateCopy("subtitle", event.target.value)} className={inputClass} dir={language === "ar" ? "rtl" : "ltr"} /></label>
              <label><span className={fieldLabelClass}>Texte du bouton · {language.toUpperCase()}</span><input required value={draft.copy[language].buttonText} onChange={(event) => updateCopy("buttonText", event.target.value)} className={inputClass} dir={language === "ar" ? "rtl" : "ltr"} /></label>
              <label><span className={fieldLabelClass}>Lien du bouton</span><input required value={draft.buttonLink} onChange={(event) => setDraft((current) => current ? { ...current, buttonLink: event.target.value } : current)} className={inputClass} dir="ltr" /></label>
              <label><span className={fieldLabelClass}>Couleur du fond</span><div className="flex gap-2"><input type="color" value={draft.backgroundColor} onChange={(event) => setDraft((current) => current ? { ...current, backgroundColor: event.target.value } : current)} className="h-11 w-14 rounded-lg border border-zinc-700 bg-zinc-950 p-1" /><input value={draft.backgroundColor} onChange={(event) => setDraft((current) => current ? { ...current, backgroundColor: event.target.value } : current)} className={inputClass} /></div></label>
              <label><span className={fieldLabelClass}>Image de la bannière</span><span className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 text-sm font-bold text-zinc-300 hover:border-emerald-500"><ImagePlus className="h-4 w-4 text-emerald-400" />{draft.imageUrl ? "Remplacer l’image" : "Importer une image"}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 12_000_000) { setMessage({ ok: false, text: "L’image dépasse la taille maximale de 12 Mo." }); return; } try { const imageUrl = await imageToDataUrl(file); setDraft((current) => current ? { ...current, imageUrl } : current); } catch (error) { setMessage({ ok: false, text: error instanceof Error ? error.message : "Image invalide." }); } }} /></span></label>
              <label><span className={fieldLabelClass}>Début d’affichage</span><input type="datetime-local" value={localDate(draft.startsAt)} onChange={(event) => setDraft((current) => current ? { ...current, startsAt: isoDate(event.target.value) } : current)} className={inputClass} /></label>
              <label><span className={fieldLabelClass}>Fin d’affichage</span><input type="datetime-local" value={localDate(draft.endsAt)} onChange={(event) => setDraft((current) => current ? { ...current, endsAt: isoDate(event.target.value) } : current)} className={inputClass} /></label>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm font-bold text-zinc-300"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft((current) => current ? { ...current, active: event.target.checked } : current)} className="h-4 w-4 accent-emerald-500" /> Bannière active</label>
            {draft.imageUrl && <div className="mt-4 flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3"><img src={draft.imageUrl} alt="Aperçu de la bannière" className="h-16 w-24 rounded-lg object-contain" style={{ backgroundColor: draft.backgroundColor }} /><button type="button" onClick={() => setDraft((current) => current ? { ...current, imageUrl: null } : current)} className="text-xs font-bold text-rose-300 hover:underline">Retirer l’image</button></div>}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setDraft(null)} className="rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-bold text-zinc-300 hover:bg-zinc-800">Annuler</button><button className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-black text-zinc-950 hover:bg-emerald-400"><Check className="h-4 w-4" /> Enregistrer la bannière</button></div>
          </form>
        </div>
      )}
    </div>
  );
}
