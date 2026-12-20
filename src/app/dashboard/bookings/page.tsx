import { PageHeader } from "@/components/ui";
import { BookingsManager } from "@/components/dashboard/BookingsManager";
import { getBookingsFor } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function BookingsPage() {
  const user = (await getCurrentUser())!;
  const scope = user.role === "renter" ? "renter" : "owner";
  const rows = await getBookingsFor(user.id, scope);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        title={scope === "owner" ? "الحجوزات والطلبات الواردة" : "حجوزاتي"}
        description={scope === "owner" ? "أكّد الطلبات، سلّم المعدات، وأتمم عمليات الكراء" : "تابع طلباتك وتواصل مع الملاك وحمّل فواتيرك"}
      />
      <BookingsManager bookings={rows} scope={scope} />
    </div>
  );
}
