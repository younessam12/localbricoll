import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { EquipmentForm } from "@/components/equipment/EquipmentForm";
import { getListingById } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export default async function EditEquipmentPage({ params }: Ctx) {
  const user = (await getCurrentUser())!;
  const { id } = await params;
  const item = await getListingById(id);
  if (!item) notFound();
  if (item.ownerId !== user.id && !user.isAdmin) redirect("/dashboard/equipment");

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="تعديل الإعلان" description={item.title} />
      <EquipmentForm
        initial={{
          id: item.id,
          title: item.title,
          description: item.description,
          category: item.category,
          subcategory: item.subcategory ?? "",
          city: item.city,
          address: item.address ?? "",
          priceDay: item.priceDay,
          priceWeek: item.priceWeek,
          priceMonth: item.priceMonth,
          manufacturer: item.manufacturer ?? "",
          yearMade: item.yearMade ?? 0,
          weight: item.weight ?? "",
          consumption: item.consumption ?? "",
          images: item.images,
        }}
      />
    </div>
  );
}
