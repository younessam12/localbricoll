export default function EquipmentLoading() {
  return (
    <main dir="rtl" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8" aria-label="كنحمّلو الإعلانات">
      <div className="mb-5 h-9 w-56 animate-pulse rounded-lg bg-stone-200" />
      <div className="mb-6 h-16 animate-pulse rounded-2xl bg-stone-100" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 12 }, (_, index) => (
          <article key={index} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="aspect-[4/3] animate-pulse bg-stone-200" />
            <div className="space-y-3 p-3.5 sm:p-4">
              <div className="h-4 animate-pulse rounded bg-stone-200" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-stone-100" />
              <div className="h-5 w-1/2 animate-pulse rounded bg-emerald-100" />
              <div className="mt-4 h-9 animate-pulse rounded-lg bg-stone-100" />
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
