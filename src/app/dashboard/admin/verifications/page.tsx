import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminVerificationsPage() {
  const admin = await getAdminSession();
  if (!admin) notFound();
  redirect("/admin-access");
}
