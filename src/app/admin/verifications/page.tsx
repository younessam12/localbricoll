import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { identityDocuments, users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { IdentityReviewClient } from "@/components/admin/IdentityReviewClient";

export const dynamic = "force-dynamic";
export default async function IdentityReviewPage() {
  if (!await getAdminSession()) redirect("/admin-access");
  const rows = await db.select({ id: identityDocuments.id, documentType: identityDocuments.documentType, submittedAt: identityDocuments.createdAt, userId: users.id, name: users.name, email: users.email, aiFaceScore: identityDocuments.aiFaceScore, aiOcrName: identityDocuments.aiOcrName, aiOcrCin: identityDocuments.aiOcrCin, aiNameMatch: identityDocuments.aiNameMatch })
    .from(identityDocuments).innerJoin(users, eq(users.id, identityDocuments.userId))
    .where(eq(users.identityStatus, "pending")).orderBy(desc(identityDocuments.createdAt));
  return <main className="mx-auto max-w-7xl px-4 py-8"><div className="mb-6"><p className="text-xs font-bold text-[#e47724]">إدارة LocalBrico</p><h1 className="mt-2 text-2xl font-black text-zinc-900">طلبات تأكيد الهوية</h1><p className="mt-2 text-sm text-stone-600">راجع البطاقة والصورة الشخصية قبل ما تاخد القرار.</p></div><IdentityReviewClient initialRows={rows.map((r) => ({ ...r, documentType: r.documentType === "passport" || r.documentType === "driving_license" ? r.documentType : "id_card", submittedAt: r.submittedAt.toISOString() }))}/></main>;
}
