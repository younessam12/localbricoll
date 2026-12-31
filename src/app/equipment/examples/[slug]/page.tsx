import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { homeListingExamples } from "@/lib/home-listing-examples";
import { cityLabel } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";

export default async function ExampleListing({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = homeListingExamples.find(e => e.id === slug);
  if (!item) notFound();
  const lang = await getServerLang();
  const labels = {
    en: { example: "Example listing", note: "This is an example for preview purposes. It cannot be booked.", back: "Browse real listings", day: "day" },
    fr: { example: "Annonce exemple", note: "Cet exemple est présenté à titre illustratif et ne peut pas être réservé.", back: "Voir les vraies annonces", day: "jour" },
    ar: { example: "إعلان تجريبي", note: "هاد الإعلان غير مثال وما يمكنش تحجزو.", back: "شوف الإعلانات الحقيقية", day: "النهار" },
  }[lang];
  return <SiteShell><main className="mx-auto max-w-3xl px-4 py-12">
    <p className="mb-4 text-sm font-bold text-orange-700">{labels.example}</p>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={item.image} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover"/>
    <h1 className="mt-6">{item.title}</h1>
    <p className="mt-2">{cityLabel(item.city, lang)} · {item.priceDay.toLocaleString()} MAD / {labels.day}</p>
    <p className="mt-3 text-neutral-600">{labels.note}</p>
    <Link href="/equipment" className="mt-6 inline-block rounded-full bg-orange-600 px-5 py-3 font-bold text-white">{labels.back}</Link>
  </main></SiteShell>;
}
