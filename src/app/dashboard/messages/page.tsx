import { MessagesClient } from "@/components/dashboard/MessagesClient";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ReturnButton } from "@/components/ReturnButton";
import { RouteFailure } from "@/components/RouteFailure";

export const dynamic = "force-dynamic";

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  let user;
  try { user = await getCurrentUser(); }
  catch (error) { console.error("Messages auth lookup failed:", error); return <main dir="rtl" className="min-h-[60vh] p-4"><header className="mb-4 flex items-center gap-3"><ReturnButton fallback="/"/><h1 className="text-2xl font-black">الرسائل</h1></header><RouteFailure message="وقع مشكل فالاتصال بالحساب ديالك. تأكد من الاتصال وعاود المحاولة."/></main>; }
  if (!user) redirect(`/auth/login?next=${encodeURIComponent("/dashboard/messages")}`);
  const returnTo = from && from.startsWith("/") && !from.startsWith("//") ? from : "/";
  return <MessagesClient meId={user.id} returnTo={returnTo}/>;
}
