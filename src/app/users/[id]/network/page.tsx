import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { db } from "@/db";
import { follows, users } from "@/db/schema";
import { AccountIdentity } from "@/components/AccountIdentity";
import { FollowButton } from "@/components/FollowButton";
import { SiteShell } from "@/components/SiteShell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NetworkPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ type?: string }> }) {
  const [{ id }, { type }] = await Promise.all([params, searchParams]);
  const [person] = await db.select({ id: users.id, name: users.name, accountStatus: users.accountStatus, isBlocked: users.isBlocked }).from(users).where(eq(users.id, id)).limit(1);
  if (!person || person.accountStatus === "banned" || person.isBlocked) notFound();
  const followers = type !== "following";
  const rows = await db.select({ id: users.id, name: users.name, avatarUrl: users.avatarUrl, identityStatus: users.identityStatus }).from(follows)
    .innerJoin(users, eq(users.id, followers ? follows.followerId : follows.followingId))
    .where(and(eq(followers ? follows.followingId : follows.followerId, id), ne(users.accountStatus, "banned"), eq(users.isBlocked, false)))
    .orderBy(desc(follows.createdAt));
  const visitor = await getCurrentUser();
  const followedIds = visitor && rows.length && visitor.id !== id
    ? new Set((await db.select({ id: follows.followingId }).from(follows).where(and(eq(follows.followerId, visitor.id), inArray(follows.followingId, rows.map((row) => row.id))))).map((row) => row.id))
    : new Set<string>();

  return <SiteShell><main dir="rtl" className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
    <Link href={`/users/${id}`} className="inline-flex min-h-10 items-center text-sm font-bold text-[#14432f]">رجع للملف الشخصي</Link>
    <h1 className="mt-2 text-2xl font-black text-zinc-900">{followers ? "المتابعين" : "كيتابع"} · {person.name}</h1>
    <div className="mt-5 space-y-2">{rows.map((row) => <div key={row.id} className="flex items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white p-3 hover:border-emerald-200 hover:shadow-sm"><AccountIdentity userId={row.id} name={row.name} avatarUrl={row.avatarUrl} verified={row.identityStatus === "verified"} size={44} className="min-w-0 flex-1" nameClassName="text-sm"/>{visitor?.id !== row.id && <FollowButton userId={row.id} initialFollowing={followedIds.has(row.id)}/>}</div>)}
      {rows.length === 0 && <p className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">مازال ما كاين حتى حساب هنا.</p>}
    </div>
  </main></SiteShell>;
}
