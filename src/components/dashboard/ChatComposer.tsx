"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Plus, Send, X } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";

export function ChatComposer({ text, onText, onSend, onImage, busy, placeholder }: {
  text: string;
  onText: (text: string) => void;
  onSend: (event: React.FormEvent) => void;
  onImage: (file: File) => Promise<boolean>;
  busy: boolean;
  placeholder: string;
}) {
  const { lang } = useLang();
  const labels = lang === "ar"
    ? { send: "إرسال الصورة", cancel: "إلغاء الصورة", attach: "إرفاق صورة", message: "إرسال الرسالة", invalid: "اختر صورة JPG أو PNG أو WebP بحجم لا يتجاوز 4 ميغابايت." }
    : lang === "fr"
      ? { send: "Envoyer la photo", cancel: "Annuler la photo", attach: "Joindre une photo", message: "Envoyer le message", invalid: "Choisissez une image JPG, PNG ou WebP de 4 Mo maximum." }
      : { send: "Send photo", cancel: "Cancel photo", attach: "Attach photo", message: "Send message", invalid: "Choose a JPG, PNG or WebP image up to 4 MB." };
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useEffect(() => {
    if (!area.current) return;
    area.current.style.height = "auto";
    area.current.style.height = Math.min(area.current.scrollHeight, 112) + "px";
  }, [text]);
  async function sendPhoto() {
    if (file && await onImage(file)) setFile(null);
  }
  return <div className="shrink-0 px-3 pb-3 pt-1 sm:px-5 sm:pb-4">
    <div className="rounded-[24px] border border-white/90 bg-white/80 p-2 shadow-[0_6px_24px_rgba(20,67,47,.12)] backdrop-blur-xl">
      {file && <div className="mb-2 flex items-start gap-3 rounded-2xl bg-emerald-50/70 p-2">
        {preview && <img src={preview} alt="Photo preview" className="h-24 w-28 rounded-xl object-cover"/>}
        <div className="flex flex-1 flex-wrap items-center gap-2 pt-1">
          <button type="button" disabled={busy} onClick={() => void sendPhoto()} className="rounded-xl bg-[#14432f] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">{labels.send}</button>
          <button type="button" onClick={() => setFile(null)} aria-label={labels.cancel} className="grid h-9 w-9 place-items-center rounded-xl text-stone-600 hover:bg-white"><X size={18}/></button>
        </div>
      </div>}
      {error && <p role="alert" className="px-3 pb-2 text-xs text-red-700">{error}</p>}
      <form onSubmit={onSend} className="flex items-end gap-2">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={event => {
          const selected = event.target.files?.[0];
          event.target.value = "";
          if (!selected) return;
          if (!["image/jpeg","image/png","image/webp"].includes(selected.type) || selected.size > 4 * 1024 * 1024) {
            setError(labels.invalid); return;
          }
          setError(""); setFile(selected);
        }}/>
        <button type="button" disabled={busy} onClick={() => input.current?.click()} aria-label={labels.attach} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#14432f] hover:bg-emerald-50"><Plus size={23}/></button>
        <textarea ref={area} rows={1} maxLength={2000} value={text} onChange={event => onText(event.target.value)} placeholder={placeholder} onKeyDown={event => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); if (text.trim() && !busy) event.currentTarget.form?.requestSubmit(); }
        }} className="min-h-11 max-h-28 flex-1 resize-none rounded-2xl border border-stone-200 bg-white/90 px-3 py-2.5 text-sm outline-none focus:border-[#14432f]"/>
        <button type="submit" aria-label={labels.message} disabled={busy || !text.trim()} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#14432f] text-white transition disabled:bg-stone-200 disabled:text-stone-400">{busy ? <Loader2 size={18} className="animate-spin"/> : <Send size={18}/>}</button>
      </form>
    </div>
  </div>;
}
