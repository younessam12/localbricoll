"use client";
import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/Media";
import { VerifiedBadge } from "@/components/VerifiedBadge";

export type NotificationRow = { id: string; title: string; message: string; type: string; href: string | null; readAt: string | null; createdAt: string; actorId: string | null; actorName: string | null; actorAvatar: string | null; identityStatus: string | null };

export function NotificationList({ initialRows }: { initialRows: NotificationRow[] }) {
  const [rows, setRows] = useState(initialRows);
  const unread = rows.some((row) => !row.readAt);
  async function markRead(row: NotificationRow) {
    if (row.readAt) return;
    setRows((all) => all.map((item) => item.id === row.id ? { ...item, readAt: new Date().toISOString() } : item));
    await fetch(`/api/notifications/${row.id}/read`, { method: "POST" });
  }
  async function allRead() {
    await fetch("/api/notifications/read-all", { method: "POST" });
    setRows((all) => all.map((row) => ({ ...row, readAt: row.readAt ?? new Date().toISOString() })));
  }
  return <div className="w-full">
    <div className="mb-3 flex justify-end">{unread && <button onClick={() => void allRead()} className="min-h-10 rounded-xl border border-stone-200 bg-white px-4 text-xs font-bold text-[#14432f] hover:bg-emerald-50">تعليم الكل كمقروء</button>}</div>
    {rows.length === 0 ? <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center text-sm text-stone-500">ما عندك حتى إشعار دابا</div> : <div className="space-y-2">{rows.map((row) => <article key={row.id} className={`rounded-2xl border p-4 transition ${row.readAt ? "border-stone-200 bg-white" : "border-emerald-200 bg-emerald-50/70"}`}>
      <div className="flex items-start gap-3">
        {row.actorId ? <Link href={`/users/${row.actorId}`} onClick={() => void markRead(row)} className="shrink-0"><Avatar name={row.actorName || ""} src={row.actorAvatar} size={44} /></Link> : <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#eaf2ec] text-xs font-black text-[#14432f]">LB</span>}
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm font-black text-zinc-900">{row.actorId && <><Link href={`/users/${row.actorId}`} onClick={() => void markRead(row)} className="hover:underline">{row.actorName}</Link>{row.identityStatus === "verified" && <VerifiedBadge size={14} />}</>}<Link href={row.href || "/notifications"} onClick={() => void markRead(row)}>{row.title}</Link></p>
          <Link href={row.href || "/notifications"} onClick={() => void markRead(row)} className="mt-1 block text-sm leading-6 text-stone-600">{row.message}<time className="mt-1 block text-[11px] text-stone-400">{new Date(row.createdAt).toLocaleString("ar-MA")}</time></Link>
        </div>
        {!row.readAt && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />}
      </div>
    </article>)}</div>}
  </div>;
}
