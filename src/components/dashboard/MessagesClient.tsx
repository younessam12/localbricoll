"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Ban, Check, CheckCheck, ChevronRight, ImagePlus, Loader2, MessageCircle, MoreVertical, Search, Send, UserRound, UserRoundCheck, UserRoundPlus } from "lucide-react";
import { AccountIdentity } from "@/components/AccountIdentity";
import { ReportButton } from "@/components/ReportDialog";
import { ReturnButton } from "@/components/ReturnButton";
import { EmptyState, Spinner, inputCls } from "@/components/ui";
import { cn, timeAgo } from "@/lib/utils";
import { useLang } from "@/components/LanguageProvider";
import { uiText } from "@/lib/ui-translations";
import { ChatComposer } from "./ChatComposer";

type Person = { id: string; name: string; avatarUrl?: string | null; identityStatus?: string; online?: boolean; lastSeenAt?: string | null };
type Conversation = { id: string; content: string; createdAt: string; unread: number; other: Person; typing: boolean };
type Msg = { id: string; senderId: string; receiverId: string; content: string; imageUrl?: string | null; createdAt: string | Date; read: boolean };

export function MessagesClient({ meId, returnTo = "/" }: { meId: string; returnTo?: string }) {
  const { lang } = useLang();
  const labels = uiText[lang];
  const params = useSearchParams();
  const initialWith = params.get("with");
  const [conversations, setConversations] = useState<Conversation[] | null>(null);
  const [other, setOther] = useState<Person | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [hasOlder, setHasOlder] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [active, setActive] = useState<string | null>(initialWith);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [showList, setShowList] = useState(!initialWith);
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [blockedByMe, setBlockedByMe] = useState(false);
  const [following, setFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  const loadList = useCallback(async () => {
    try {
      const response = await fetch("/api/messages", { cache: "no-store" });
      if (!response.ok) { setError(labels.pageLoadError); setConversations([]); return; }
      const data = await response.json();
      setConversations(Array.isArray(data.conversations) ? data.conversations : []);
      setError("");
    } catch { setError(labels.pageLoadError); setConversations([]); }
  }, [labels.pageLoadError]);

  const openThread = useCallback(async (id: string, silent = false) => {
    if (!silent) { setActive(id); setShowList(false); }
    try {
      const response = await fetch(`/api/messages?other=${encodeURIComponent(id)}`, { cache: "no-store" });
      if (!response.ok) { setError(labels.pageLoadError); return; }
      const data = await response.json();
      setOther({ ...data.other, online: data.online });
      if (!silent) setHasOlder(Boolean(data.hasOlder));
      setMessages((previous) => {
        if (!silent) return data.thread;
        const all = new Map([...previous, ...data.thread].map((message: Msg) => [message.id, message]));
        return [...all.values()].sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
      });
      setBlocked(Boolean(data.blockedByMe || data.blockedByOther));
      setBlockedByMe(Boolean(data.blockedByMe));
      setTyping(Boolean(data.typing));
      setFollowing(Boolean(data.following));
      setError("");
      await loadList();
    } catch { setError(labels.pageLoadError); }
  }, [labels.pageLoadError, loadList]);

  const loadOlder = useCallback(async () => {
    const first = messages[0];
    const container = scrollRef.current;
    if (!active || !first || !container || !hasOlder || loadingOlder) return;
    setLoadingOlder(true);
    const oldHeight = container.scrollHeight;
    try {
      const response = await fetch(`/api/messages?other=${encodeURIComponent(active)}&before=${encodeURIComponent(new Date(first.createdAt).toISOString())}`, { cache: "no-store" });
      if (!response.ok) throw new Error("older messages unavailable");
      const data = await response.json();
      setMessages((previous) => {
        const known = new Set(previous.map((message) => message.id));
        return [...(data.thread as Msg[]).filter((message) => !known.has(message.id)), ...previous];
      });
      setHasOlder(Boolean(data.hasOlder));
      requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop += scrollRef.current.scrollHeight - oldHeight; });
    } catch { setError(labels.pageLoadError); }
    finally { setLoadingOlder(false); }
  }, [active, hasOlder, loadingOlder, messages, labels.pageLoadError]);

  useEffect(() => { void loadList(); }, [loadList]);
  useEffect(() => { if (initialWith) void openThread(initialWith); }, [initialWith, openThread]);
  useEffect(() => {
    const timer = window.setInterval(() => { void loadList(); if (activeRef.current) void openThread(activeRef.current, true); }, 3000);
    return () => window.clearInterval(timer);
  }, [loadList, openThread]);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages[messages.length - 1]?.id, typing]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const content = text.trim();
    if (!active || !content || sending || blocked) return;
    setSending(true); setText("");
    try {
    const response = await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ receiverId: active, content }) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { setError(data.error || labels.pageLoadError); setText(content); return; }
    await openThread(active, true);
    } catch { setError(labels.pageLoadError); setText(content); }
    finally { setSending(false); }
  }

  async function sendImage(file: File): Promise<boolean> {
    if (!active || blocked || sending) return false;
    setSending(true); setError("");
    try {
    const form = new FormData(); form.set("image", file);
    const uploaded = await fetch("/api/messages/image", { method: "POST", body: form });
    const blob = await uploaded.json().catch(() => ({}));
    if (!uploaded.ok) { setError(blob.error || labels.pageLoadError); return false; }
    const sent = await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ receiverId: active, imageUrl: blob.url, imageReceipt: blob.receipt }) });
    if (!sent.ok) { setError(labels.pageLoadError); return false; }
    await openThread(active, true);
    return true;
    } catch { setError(labels.pageLoadError); return false; }
    finally { setSending(false); }
  }

  async function toggleFollow() {
    if (!other || followBusy) return;
    const previous = following;
    const next = !previous;
    setFollowing(next);
    setFollowBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/follows/${other.id}`, { method: next ? "POST" : "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) { setFollowing(previous); window.location.assign(`/auth/login?next=${encodeURIComponent(window.location.pathname)}`); return; }
      if (!response.ok) throw new Error(data.error || "ما قدرناش نبدلو المتابعة. عاود المحاولة.");
      setMenu(false);
    } catch (reason) {
      setFollowing(previous);
      setError(reason instanceof Error ? reason.message : "وقع مشكل فالأنترنت. عاود المحاولة.");
    } finally { setFollowBusy(false); }
  }
  async function toggleBlock() {
    if (!other) return;
    const response = await fetch(`/api/blocks/${other.id}`, { method: blockedByMe ? "DELETE" : "POST" });
    if (response.ok) { setBlockedByMe(!blockedByMe); setBlocked(!blockedByMe); setMenu(false); }
  }

  if (conversations === null) return <div className="grid h-full place-items-center"><Spinner className="h-7 w-7 text-[#14432f]"/></div>;
  const visible = conversations.filter((conversation) => conversation.other.name.toLowerCase().includes(search.toLowerCase()));
  return <div className="grid h-full min-h-0 grid-cols-1 overflow-hidden bg-white md:grid-cols-[320px_1fr]">
    <aside className={cn("min-h-0 flex-col border-l border-stone-100 bg-white", showList ? "flex" : "hidden md:flex")}>
      <div className="shrink-0 border-b border-stone-100 p-3 sm:p-4"><div className="flex items-center gap-3"><ReturnButton fallback={returnTo}/><div><h1 className="text-base font-black text-zinc-900">الرسائل</h1><p className="text-[11px] text-stone-400">محادثاتك كاملة</p></div></div><label className="relative mt-3 block"><Search className="absolute right-3 top-3 h-4 w-4 text-stone-400"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="قلب فالمحادثات" className="min-h-10 w-full rounded-xl border border-stone-200 pe-9 ps-3 text-sm outline-none focus:border-[#14432f]"/></label></div>
      <div className="min-h-0 flex-1 overflow-y-auto">{error && <div className="p-3 text-xs font-bold text-rose-700">{error}<button onClick={() => void loadList()} className="me-2 underline">عاود</button></div>}{visible.length === 0 ? <div className="p-6 text-center text-sm leading-6 text-stone-500">ما كايناش محادثات. تاصل بمالك المعدة من صفحة المعدة.</div> : visible.map((conversation) => <div key={conversation.other.id} className={cn("flex items-center gap-2 border-b border-stone-50 px-4 py-3 transition hover:bg-stone-50", active === conversation.other.id && "bg-emerald-50/60")}><AccountIdentity userId={conversation.other.id} name={conversation.other.name} avatarUrl={conversation.other.avatarUrl} verified={conversation.other.identityStatus === "verified"} online={conversation.other.online} unread={conversation.unread} size={46} className="min-w-0 flex-1" nameClassName="text-sm"/><button onClick={() => void openThread(conversation.other.id)} aria-label={`فتح محادثة ${conversation.other.name}`} className="min-w-0 max-w-[46%] text-right"><time className="block text-[10px] text-stone-400">{new Date(conversation.createdAt).toLocaleTimeString("ar-MA", { hour: "2-digit", minute: "2-digit" })}</time><span className={cn("mt-1 block truncate text-xs", conversation.unread ? "font-bold text-stone-700" : "text-stone-400")}>{conversation.typing ? "كيكتب..." : conversation.content || "بدا المحادثة"}</span></button></div>)}</div>
    </aside>

    <section className={cn("min-h-0 min-w-0 flex-col bg-[#f7f9f7]", !showList ? "flex" : "hidden md:flex")}>
      {!active || !other ? <div className="flex flex-1 items-center justify-center p-6"><EmptyState icon={<MessageCircle className="h-7 w-7"/>} title="اختار محادثة" description="اختار محادثة من القائمة ولا راسل مالك من صفحة المعدة."/></div> : <>
        <header className="z-10 flex shrink-0 items-center gap-2 border-b border-stone-100 bg-white px-3 py-2.5 sm:gap-3 sm:px-4"><button onClick={() => setShowList(true)} aria-label="رجع للمحادثات" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-stone-500 hover:bg-stone-100 md:hidden"><ChevronRight className="h-5 w-5"/></button><AccountIdentity userId={other.id} name={other.name} avatarUrl={other.avatarUrl} verified={other.identityStatus === "verified"} online={other.online} size={42} subtitle={other.online ? "متصل دابا" : other.lastSeenAt ? `آخر ظهور ${timeAgo(other.lastSeenAt)}` : "ما باينش دابا"} className="flex-1" nameClassName="text-sm"/><div className="relative"><button onClick={() => setMenu((value) => !value)} aria-expanded={menu} aria-label="خيارات المحادثة" className="grid h-10 w-10 place-items-center rounded-xl hover:bg-stone-100"><MoreVertical className="h-5 w-5"/></button>{menu && <div className="absolute left-0 top-11 z-30 w-52 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-xl"><Link href={`/users/${other.id}`} className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-bold hover:bg-stone-50"><UserRound className="h-4 w-4"/>عرض البروفايل</Link><button disabled={followBusy} onClick={() => void toggleFollow()} className="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-right text-sm font-bold hover:bg-stone-50 disabled:opacity-60">{followBusy ? <Loader2 className="h-4 w-4 animate-spin"/> : following ? <UserRoundCheck className="h-4 w-4"/> : <UserRoundPlus className="h-4 w-4"/>}{followBusy ? "كنحدّثو…" : following ? "كنتابعو" : "تابع"}</button>{error && <p role="alert" className="px-3 py-2 text-xs leading-5 text-rose-700">{error}</p>}<button onClick={() => void toggleBlock()} className="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-right text-sm font-bold text-rose-700 hover:bg-rose-50"><Ban className="h-4 w-4"/>{blockedByMe ? "رفع الحظر" : "حظر الحساب"}</button><div className="px-2 py-1"><ReportButton userId={other.id}/></div></div>}</div></header>
        {!conversations.some((conversation) => conversation.other.id === other.id) && <p className="mx-3 mt-2 shrink-0 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs font-bold text-amber-900">ما تصيفطش الفلوس قبل ما تشوف السلعة بعينيك</p>}
        <div dir="ltr" ref={scrollRef} onScroll={(event) => { if (event.currentTarget.scrollTop < 70) void loadOlder(); }} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">{loadingOlder && <p className="py-2 text-center text-xs text-stone-400">كنجيبو الرسائل القديمة...</p>}{messages.map((message, index) => { const mine = message.senderId === meId; const date = new Date(message.createdAt); const previous = index ? new Date(messages[index - 1].createdAt) : null; const day = date.toDateString() === new Date().toDateString() ? "اليوم" : date.toDateString() === new Date(Date.now() - 86400000).toDateString() ? "البارح" : date.toLocaleDateString("ar-MA"); const showDay = !previous || previous.toDateString() !== date.toDateString(); return <div key={message.id}>{showDay && <div className="my-3 text-center"><span className="rounded-full bg-white px-3 py-1 text-[10px] font-bold text-stone-400 shadow-sm">{day}</span></div>}<div className={cn("flex", mine ? "justify-end" : "justify-start")}><div className={cn("max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 shadow-sm sm:max-w-[72%]", mine ? "rounded-br-md bg-[#14432f] text-white" : "rounded-bl-md border border-stone-100 bg-white text-stone-800")}>{message.imageUrl && <button type="button" onClick={() => setPhoto(`/api/messages/image/${message.id}`)} aria-label="View photo fullscreen" className="block"><img src={`/api/messages/image/${message.id}`} alt="Chat photo" className="mb-2 max-h-72 w-full rounded-xl object-contain"/></button>}{message.content && <p dir="auto" className="whitespace-pre-wrap">{message.content}</p>}<span className={cn("mt-1 flex items-center justify-end gap-1 text-[10px]", mine ? "text-white/70" : "text-stone-400")}>{date.toLocaleTimeString("ar-MA", { hour: "2-digit", minute: "2-digit" })}{mine && (message.read ? <CheckCheck className="h-3.5 w-3.5 text-emerald-300"/> : <Check className="h-3 w-3"/>)}</span></div></div></div>; })}{typing && <div className="me-auto w-fit rounded-2xl bg-white px-4 py-2 text-xs text-stone-500 shadow-sm"><span className="animate-pulse">كيكتب...</span></div>}<div ref={endRef}/></div>
        {error && <p className="shrink-0 border-t border-rose-100 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800">{error}</p>}
        {blocked ? <div className="shrink-0 border-t border-rose-100 bg-rose-50 p-4 text-center text-sm font-bold text-rose-800">{blockedByMe ? "حظرت هاد الحساب. رفع الحظر باش ترجع تصيفط الرسائل." : "هاد الحساب حظرك. ما تقدرش تصيفط ليه دابا."}</div> : <ChatComposer text={text} busy={sending} onSend={send} onImage={sendImage}
          placeholder={lang === "en" ? "Write a message..." : lang === "fr" ? "Écrivez un message..." : "اكتب رسالة..."}
          onText={(value) => { setText(value); void fetch("/api/messages/presence", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ typing: Boolean(value.trim()), typingToId: active }) }).catch(() => {}); }}/>}
      </>}
    </section>
    {photo && <div role="dialog" aria-modal="true" aria-label="Photo viewer" tabIndex={-1} autoFocus onKeyDown={event => { if (event.key === "Escape") setPhoto(null); }} onClick={() => setPhoto(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
      <button type="button" onClick={() => setPhoto(null)} aria-label="Close photo" className="absolute right-4 top-4 rounded-full bg-white px-4 py-2 font-semibold text-zinc-900">Close</button>
      <img src={photo} alt="Chat photo" onClick={event => event.stopPropagation()} className="max-h-full max-w-full object-contain"/>
    </div>}
  </div>;
}
