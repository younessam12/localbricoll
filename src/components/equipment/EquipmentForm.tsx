"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Bot, Camera, ImagePlus, Loader2, Minus, Sparkles, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import { Button, inputCls, labelCls, cardCls, Spinner } from "@/components/ui";
import { CATEGORIES, CITIES } from "@/lib/constants";
import { cn, formatMad } from "@/lib/utils";
import { useLang } from "@/components/LanguageProvider";

type Initial = {
  id?: string;
  title: string;
  description: string;
  category: string;
  subcategory: string | null;
  city: string;
  address: string | null;
  priceDay: number;
  priceWeek: number;
  priceMonth: number;
  manufacturer: string | null;
  yearMade: number | null;
  weight: string | null;
  consumption: string | null;
  images: string[];
} | null;

type AiSuggestion = {
  day: number;
  week: number;
  month: number;
  demand: string;
  confidence: number;
  factors: Array<{ label: string; impact: number; detail: string }>;
};

export function EquipmentForm({ initial, initialCategory }: { initial: Initial; initialCategory?: string }) {
  const { lang } = useLang();
  const router = useRouter();
  const editing = !!initial?.id;
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    category: initial?.category ?? initialCategory ?? "construction",
    subcategory: initial?.subcategory ?? "",
    city: initial?.city ?? "الدار البيضاء",
    address: initial?.address ?? "",
    priceDay: initial?.priceDay ?? "",
    priceWeek: initial?.priceWeek ?? "",
    priceMonth: initial?.priceMonth ?? "",
    manufacturer: initial?.manufacturer ?? "",
    yearMade: initial?.yearMade ?? "",
    weight: initial?.weight ?? "",
    consumption: initial?.consumption ?? "",
  });
  const [images, setImages] = useState<string[]>([...(initial?.images ?? []), "", "", "", ""].slice(0, 4));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [ai, setAi] = useState<AiSuggestion | null>(null);

  const set = (k: keyof typeof form, v: string | number) => setForm((f) => ({ ...f, [k]: v }));

  async function suggest() {
    setAiLoading(true);
    setAi(null);
    const qs = new URLSearchParams({ category: form.category, city: form.city, title: form.title });
    const res = await fetch(`/api/ai/price?${qs}`);
    const data = await res.json().catch(() => null);
    setAiLoading(false);
    if (res.ok && data) {
      setAi(data);
      set("priceDay", data.day);
      set("priceWeek", data.week);
      set("priceMonth", data.month);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const payload = {
      ...form,
      priceDay: Number(form.priceDay),
      priceWeek: Number(form.priceWeek),
      priceMonth: Number(form.priceMonth),
      yearMade: form.yearMade ? Number(form.yearMade) : null,
      images: images.filter((i) => i.trim().startsWith("http") || i.trim().startsWith("data:image/")),
    };
    const url = editing ? `/api/equipment/${initial!.id}` : "/api/equipment";
    const res = await fetch(url, {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "تعذّر الحفظ");
    router.push("/dashboard/equipment");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-5 lg:grid-cols-3">
      <div className={cn(cardCls, "space-y-4 p-6 lg:col-span-2")}>
        {error && <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600">
          {error}
          <Link href="/pricing" className="ms-2 underline underline-offset-2">{lang === "ar" ? "الذهاب إلى الاشتراكات" : lang === "fr" ? "Voir les abonnements" : "View subscriptions"}</Link>
        </div>}

        <div>
          <label className={labelCls}>عنوان المعدة *</label>
          <input required value={form.title} onChange={(e) => set("title", e.target.value)} className={inputCls} placeholder="مثال: حفارة كوماتسو PC200 بحالة ممتازة" />
        </div>

        <div>
          <label className={labelCls}>وصف تفصيلي *</label>
          <textarea required rows={5} value={form.description} onChange={(e) => set("description", e.target.value)} className={inputCls + " resize-none"} placeholder="الحالة، الملحقات، شروط التسليم، ما يميز معدتك…" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>الفئة *</label>
            <select value={form.category} onChange={(e) => set("category", e.target.value)} className={inputCls}>
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>تصنيف فرعي</label>
            <input value={form.subcategory} onChange={(e) => set("subcategory", e.target.value)} className={inputCls} placeholder="حفارات، سقالات…" />
          </div>
          <div>
            <label className={labelCls}>المدينة *</label>
            <select value={form.city} onChange={(e) => set("city", e.target.value)} className={inputCls}>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>العنوان / الحي</label>
            <input value={form.address} onChange={(e) => set("address", e.target.value)} className={inputCls} placeholder="مثال: حي المعاريف" />
          </div>
        </div>

        {/* Pricing + AI */}
        <div className="rounded-2xl border border-stone-200 bg-[#fafaf9] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-black text-zinc-900">
              <Bot className="h-4.5 w-4.5 text-[#14432f]" width={18} height={18} /> التسعير المقترح
            </p>
            <button type="button" onClick={suggest} disabled={aiLoading} className="inline-flex items-center gap-1.5 rounded-xl bg-[#14432f] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#0d2e1f] disabled:opacity-60">
              {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              اقترح أسعاراً حسب السوق
            </button>
          </div>
          {ai && (
            <div className="mb-3 rounded-xl bg-white p-3 text-xs animate-fade-up">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-black text-emerald-700">الطلب: {ai.demand}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 font-bold text-slate-500">ثقة النموذج: {ai.confidence}%</span>
              </div>
              <ul className="space-y-1">
                {ai.factors.map((f, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-slate-600">
                    <span className="mt-0.5">{f.impact > 0 ? <TrendingUp className="h-4 w-4" /> : f.impact < 0 ? <TrendingDown className="h-4 w-4" /> : <Minus className="h-4 w-4" />}</span>
                    <span><b>{f.label}:</b> {f.detail}{f.impact !== 0 && <span className={f.impact > 0 ? "text-emerald-600" : "text-rose-600"}> ({f.impact > 0 ? "+" : ""}{f.impact}%)</span>}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className={labelCls}>السعر اليومي (درهم) *</span>
              <input required type="number" min={1} value={form.priceDay} onChange={(e) => set("priceDay", e.target.value)} className={inputCls} />
            </label>
            <label className="block">
              <span className={labelCls}>الأسبوعي</span>
              <input type="number" min={1} value={form.priceWeek} onChange={(e) => set("priceWeek", e.target.value)} className={inputCls} placeholder="تلقائي: ×6" />
            </label>
            <label className="block">
              <span className={labelCls}>الشهري</span>
              <input type="number" min={1} value={form.priceMonth} onChange={(e) => set("priceMonth", e.target.value)} className={inputCls} placeholder="تلقائي: ×22" />
            </label>
          </div>
          {form.priceDay ? (
            <p className="mt-2 text-[11px] font-semibold text-slate-400">
              مقترح تلقائي: أسبوعي {formatMad(Number(form.priceDay) * 6, lang)} · شهري {formatMad(Number(form.priceDay) * 22, lang)}
            </p>
          ) : null}
        </div>

        {/* Specs */}
        <h3 className="pt-2 text-sm font-black text-slate-800">المواصفات</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>الشركة المصنّعة</label>
            <input value={form.manufacturer} onChange={(e) => set("manufacturer", e.target.value)} className={inputCls} placeholder="كوماتسو، بوش، DJI…" />
          </div>
          <div>
            <label className={labelCls}>سنة الصنع</label>
            <input type="number" min={1990} max={2026} value={form.yearMade} onChange={(e) => set("yearMade", e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>الوزن</label>
            <input value={form.weight} onChange={(e) => set("weight", e.target.value)} className={inputCls} placeholder="مثال: 1.2 طن" />
          </div>
          <div>
            <label className={labelCls}>الاستهلاك / الطاقة</label>
            <input value={form.consumption} onChange={(e) => set("consumption", e.target.value)} className={inputCls} placeholder="ديزل، كهرباء، بطارية…" />
          </div>
        </div>
      </div>

      {/* Side column: images + submit */}
      <div className="space-y-5">
        <div className={cn(cardCls, "p-6")}>
          <p className="flex items-center gap-2 text-sm font-black text-slate-900">
            <ImagePlus className="h-4.5 w-4.5" width={18} height={18} /> صور المعدة
          </p>
          <p className="mt-1 text-xs leading-6 text-slate-400">ألصق روابط صور (حتى 4). إن تركتها فارغة ستُستخدم صورة الفئة تلقائياً.</p>
          <div className="mt-4 space-y-2.5">
            {images.map((src, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                  {src.startsWith("http") || src.startsWith("data:image/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt="" className="h-full w-full object-cover" onError={(e) => ((e.target as HTMLImageElement).style.opacity = "0")} />
                  ) : (
                    <div className="flex h-full items-center justify-center text-slate-300"><Camera className="h-8 w-8" strokeWidth={1.7} /></div>
                  )}
                </div>
                <input
                  value={src.startsWith("data:image/") ? "Uploaded photo" : src}
                  readOnly={src.startsWith("data:image/")}
                  onChange={(e) => setImages((arr) => arr.map((v, j) => (j === i ? e.target.value : v)))}
                  className={inputCls + " !py-2 text-xs"}
                  dir="ltr"
                  placeholder={`https://…/image${i + 1}.jpg`}
                />
                <label className="shrink-0 cursor-pointer rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-2 text-[11px] font-bold text-zinc-700 hover:bg-stone-100">
                  رفع
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const r = new FileReader();
                      r.onload = () => {
                        const img = new Image();
                        img.onload = () => {
                          const maxDim = 1000;
                          let { width, height } = img;
                          if (width > maxDim || height > maxDim) {
                            const ratio = Math.min(maxDim / width, maxDim / height);
                            width = Math.round(width * ratio);
                            height = Math.round(height * ratio);
                          }
                          const canvas = document.createElement("canvas");
                          canvas.width = width;
                          canvas.height = height;
                          const ctx = canvas.getContext("2d");
                          ctx?.drawImage(img, 0, 0, width, height);
                          const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
                          setImages((arr) => arr.map((v, j) => (j === i ? dataUrl : v)));
                        };
                        img.src = String(r.result || "");
                      };
                      r.readAsDataURL(f);
                    }}
                  />
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className={cn(cardCls, "space-y-3 p-6")}>
          <Button type="submit" loading={loading} className="w-full py-3 text-base">
            {editing ? "حفظ التعديلات" : "نشر الإعلان"} {!loading && <ArrowRight className="h-4 w-4" />}
          </Button>
          <p className="text-center text-[11px] leading-5 text-slate-400">
            الإعلانات الجديدة في الخطة المجانية تخضع لمراجعة سريعة قبل النشر. خطط Pro و Business تُنشر فوراً.
          </p>
          {editing && (
            <LinkBack />
          )}
        </div>
      </div>
    </form>
  );
}

function LinkBack() {
  return (
    <a href="/dashboard/equipment" className="block text-center text-xs font-bold text-slate-500 hover:text-brand-700">
      ← العودة لمعداتي
    </a>
  );
}
