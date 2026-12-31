import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { getServerLang } from "@/lib/i18n-server";
import { marqueeCategories, marqueePhoto, marqueeTitle } from "@/lib/marquee-categories";

export default async function CategoriesPage() {
  const lang = await getServerLang();
  return <SiteShell>
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-7 text-3xl font-bold text-[#1a1a1a]">{marqueeTitle(lang)}</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {marqueeCategories.map(category => <Link key={category.slug} href={`/equipment?category=${category.slug}`}
          className="overflow-hidden rounded-2xl border border-stone-200 bg-white text-[#1a1a1a]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={marqueePhoto(category.slug, 0)} alt="" className="aspect-[970/700] w-full object-cover" />
          <span className="block p-4 font-semibold">{category.names[lang]}</span>
        </Link>)}
      </div>
    </section>
  </SiteShell>;
}
