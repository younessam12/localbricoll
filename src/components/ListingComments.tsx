"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Heart, MessageCircle, Send, Trash2 } from "lucide-react";
import { Avatar } from "@/components/Media";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { ReportButton } from "@/components/ReportDialog";
import { timeAgo } from "@/lib/utils";

type Comment = { id: string; listingId: string; userId: string; parentId: string | null; body: string; createdAt: string | Date; userName: string; avatarUrl: string | null; identityStatus: string; likeCount: number; liked: boolean };

export function ListingComments({ listingId, ownerId, viewerId }: { listingId: string; ownerId: string; viewerId?: string }) {
  const [rows, setRows] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const roots = useMemo(() => rows.filter((row) => !row.parentId), [rows]);
  async function load() { const response = await fetch(`/api/equipment/${listingId}/comments`); if (response.ok) setRows((await response.json()).comments); }
  useEffect(() => { void load(); }, [listingId]);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); if (!text.trim()) return; setBusy(true); setError("");
    const response = await fetch(`/api/equipment/${listingId}/comments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body: text, parentId: reply }) });
    const data = await response.json().catch(() => ({})); setBusy(false);
    if (!response.ok) { setError(data.error || "ما قدرناش نصيفطو التعليق."); return; }
    setText(""); setReply(null); await load();
  }
  async function like(id: string) {
    if (!viewerId) { window.location.assign(`/auth/login?next=${encodeURIComponent(`${window.location.pathname}#comments`)}`); return; }
    await fetch(`/api/equipment/${listingId}/comments/${id}`, { method: "POST" }); await load();
  }
  async function remove(id: string) { await fetch(`/api/equipment/${listingId}/comments/${id}`, { method: "DELETE" }); await load(); }

  return <section id="comments" dir="rtl" className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
    <header className="mb-4"><h2 className="text-base font-black text-zinc-900">التعليقات</h2><p className="mt-1 text-xs text-stone-500">سول على المعدة ولا شارك تجربتك</p></header>
    <form onSubmit={submit} className="mb-5 flex items-start gap-2"><textarea value={text} onChange={(event) => setText(event.target.value)} maxLength={2000} rows={2} placeholder={reply ? "كتب الرد ديالك..." : "كتب تعليقك..."} className="min-h-12 flex-1 resize-y rounded-xl border border-stone-200 p-3 text-sm outline-none focus:border-[#14432f]"/><button disabled={busy || !text.trim()} aria-label="صيفط التعليق" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#14432f] text-white disabled:opacity-50"><Send className="h-4 w-4"/></button></form>
    {reply && <p className="-mt-3 mb-3 text-xs font-bold text-[#14432f]">كتجاوب على تعليق <button onClick={() => setReply(null)} className="underline">حيد الرد</button></p>}
    {error && <p role="alert" className="mb-3 rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-800">{error}</p>}
    <div className="space-y-4">{roots.map((comment) => <article key={comment.id} className="border-b border-stone-100 pb-4 last:border-0">
      <div className="flex items-start gap-2.5"><Link href={`/users/${comment.userId}`}><Avatar name={comment.userName} src={comment.avatarUrl} size={36}/></Link><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-1.5"><Link href={`/users/${comment.userId}`} className="text-xs font-black text-zinc-900 hover:underline">{comment.userName}</Link>{comment.identityStatus === "verified" && <VerifiedBadge size={13}/>}<span className="text-[10px] text-stone-400">· {timeAgo(comment.createdAt)}</span></div><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-stone-700">{comment.body}</p><div className="mt-2 flex flex-wrap items-center gap-3"><button onClick={() => void like(comment.id)} className={`inline-flex items-center gap-1 text-xs font-bold ${comment.liked ? "text-rose-600" : "text-stone-500"}`}><Heart className={`h-3.5 w-3.5 ${comment.liked ? "fill-current" : ""}`}/>{comment.likeCount || "عجبني"}</button><button onClick={() => setReply(comment.id)} className="inline-flex items-center gap-1 text-xs font-bold text-stone-500"><MessageCircle className="h-3.5 w-3.5"/>جاوب</button><ReportButton userId={comment.userId} listingId={listingId} commentId={comment.id} ownProfile={viewerId === comment.userId}/>{viewerId && (viewerId === comment.userId || viewerId === ownerId) && <button onClick={() => void remove(comment.id)} className="inline-flex items-center gap-1 text-xs font-bold text-rose-700"><Trash2 className="h-3.5 w-3.5"/>حذف</button>}</div></div></div>
      <div className="me-10 mt-3 space-y-3 border-r-2 border-emerald-100 pe-3">{rows.filter((row) => row.parentId === comment.id).map((child) => <div key={child.id} className="flex items-start gap-2"><Link href={`/users/${child.userId}`}><Avatar name={child.userName} src={child.avatarUrl} size={28}/></Link><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-1"><Link href={`/users/${child.userId}`} className="text-xs font-bold text-zinc-900">{child.userName}</Link>{child.identityStatus === "verified" && <VerifiedBadge size={12}/>}<span className="text-[10px] text-stone-400">· {timeAgo(child.createdAt)}</span></div><p className="mt-1 text-xs leading-5 text-stone-700">{child.body}</p><div className="mt-1 flex flex-wrap items-center gap-3"><button onClick={() => void like(child.id)} className={`inline-flex items-center gap-1 text-[11px] font-bold ${child.liked ? "text-rose-600" : "text-stone-500"}`}><Heart className={`h-3 w-3 ${child.liked ? "fill-current" : ""}`}/>{child.likeCount||"عجبني"}</button><ReportButton userId={child.userId} listingId={listingId} commentId={child.id} ownProfile={viewerId === child.userId}/>{viewerId && (viewerId === child.userId || viewerId === ownerId) && <button onClick={() => void remove(child.id)} className="text-[11px] font-bold text-rose-700">حذف</button>}</div></div></div>)}</div>
    </article>)}{roots.length === 0 && <p className="py-5 text-center text-sm text-stone-500">مازال ما كاين حتى تعليق. كون أول واحد يسول.</p>}</div>
  </section>;
}
