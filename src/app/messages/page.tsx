import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export default async function MessagesAlias({ searchParams }: { searchParams: Promise<{ with?: string; from?: string }> }) {
  const { with: other, from } = await searchParams;
  const query = new URLSearchParams();
  if (other) query.set("with", other);
  if (from) query.set("from", from);
  redirect(`/dashboard/messages${query.size ? `?${query.toString()}` : ""}`);
}
