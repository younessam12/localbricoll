import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminDisputesPage() {
  const admin = await getAdminSession();
  if (!admin) notFound();
  redirect("/admin-access");
}
