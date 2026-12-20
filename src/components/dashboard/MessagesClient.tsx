"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronRight, MessagesSquare, MessageCircle, Send, Loader2 } from "lucide-react";
import { Avatar } from "@/components/Media";
import { EmptyState, Spinner, cardCls, inputCls } from "@/components/ui";
import { cn, timeAgo } from "@/lib/utils";

type Person = { id: string; name: string; avatarUrl?: string | null; city?: string | null };
type Conversation = {
  id: string;
  content: string;
  createdAt: string;
  unread: number;
  other: Person;
  equipment?: { id: string; title: string } | null;
};
type Msg = { id: string; senderId: string; receiverId: string; content: string; createdAt: string };

export function MessagesClient({ meId }: { meId: string }) {
  const params = useSearchParams();
  const initialWith = params.get("with");
  const [convs, setConvs] = useState<Conversation[] | null>(null);
  const [other, setOther] = useState<Person | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [active, setActive] = useState<string | null>(initialWith);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [showList, setShowList] = useState(!initialWith);
  const endRef = useRef<HTMLDivElement>(null);

  const loadList = useCallback(async () => {
    const res = await fetch("/api/messages");
    if (res.ok) {
      const data = await res.json();
      setConvs(data.conversations);
    }
  }, []);

  const openThread = useCallback(
    async (otherId: string) => {
      setActive(otherId);
      setShowList(false);
      const res = await fetch(`/api/messages?other=${otherId}`);
      if (res.ok) {
        const data = await res.json();
        setOther(data.other);
        setMessages(data.thread);
      }
      loadList();
    },
    [loadList]
  );

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    if (initialWith) openThread(initialWith);
  }, [initialWith, openThread]);

  // polling
  useEffect(() => {
    const t = setInterval(() => {
      loadList();
      if (active) fetch(`/api/messages?other=${active}&silent=1`).then(async (r) => {
        if (r.ok) {
          const data = await r.json();
          setMessages(data.thread);
          setOther(data.other);
        }
      });
    }, 8000);
    return () => clearInterval(t);
  }, [active, loadList]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const content = text.trim();
    if (!content || !active || sending) return;
    setSending(true);
    setText("");
    const conv = convs?.find((c) => c.other.id === active);
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId: active, content, equipmentId: conv?.equipment?.id ?? null }),
    });
    setSending(false);
    if (res.ok) openThread(active);
  }

  if (!convs) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner className="h-7 w-7 text-brand-600" />
      </div>
    );
  }

  return (
    <div className={cn(cardCls, "grid h-[calc(100vh-220px)] min-h-[480px] grid-cols-1 overflow-hidden md:grid-cols-[320px_1fr]")}>
      {/* Conversation list */}
      <div className={cn("flex-col border-l border-slate-100", showList ? "flex" : "hidden md:flex")}>
        <div className="border-b border-slate-100 px-4 py-3.5">
          <h2 className="text-sm font-black text-slate-900">المحادثات</h2>
          <p className="text-[11px] text-slate-400">{convs.length} محادثة</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {convs.length === 0 ? (
            <div className="p-6 text-center text-xs leading-6 text-slate-400">
              لا توجد رسائل بعد.
              <br />
              ابدأ بمراسلة مالك أي معدة من صفحتها.
            </div>
          ) : (
            convs.map((c) => (
              <button
                key={c.other.id}
                onClick={() => openThread(c.other.id)}
                className={cn(
                  "flex w-full items-start gap-3 border-b border-slate-50 px-4 py-3 text-right transition hover:bg-slate-50",
                  active === c.other.id && "bg-brand-50/70"
                )}
              >
                <div className="relative">
                  <Avatar name={c.other.name} src={c.other.avatarUrl} size={44} />
                  {c.unread > 0 && (
                    <span className="absolute -left-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white">
                      {c.unread}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-extrabold text-slate-900">{c.other.name}</p>
                    <span className="shrink-0 text-[10px] text-slate-400">{timeAgo(c.createdAt)}</span>
                  </div>
                  <p className={cn("mt-0.5 line-clamp-2 text-xs leading-5", c.unread ? "font-bold text-slate-700" : "text-slate-400")}>
                    {c.content}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Thread */}
      <div className={cn("flex-col", !showList ? "flex" : "hidden md:flex")}>
        {!active || !other ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <EmptyState icon={<MessageCircle className="h-7 w-7" />} title="اختر محادثة" description="اختر محادثة من القائمة أو راسل مالكاً من صفحة المعدة." />
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
              <button onClick={() => setShowList(true)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 md:hidden">
                <ChevronRight className="h-5 w-5" />
              </button>
              <Avatar name={other.name} src={other.avatarUrl} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-slate-900">{other.name}</p>
                <p className="text-[11px] text-emerald-600">● متصل عادة بسرعة</p>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4">
              {convs.find((c) => c.other.id === other.id)?.equipment && (
                <div className="mx-auto w-fit rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-slate-500 shadow-sm">
                  بخصوص: {convs.find((c) => c.other.id === other.id)?.equipment?.title}
                </div>
              )}
              {messages.map((m) => {
                const mine = m.senderId === meId;
                return (
                  <div key={m.id} className={cn("flex", mine ? "justify-start" : "justify-end")}>
                    <div
                      className={cn(
                        "max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-7 shadow-sm",
                        mine ? "rounded-bl-md bg-brand-600 text-white" : "rounded-br-md bg-white text-slate-700 ring-1 ring-slate-100"
                      )}
                    >
                      {m.content}
                      <span className={cn("mt-0.5 block text-[10px]", mine ? "text-white/70" : "text-slate-400")}>{timeAgo(m.createdAt)}</span>
                    </div>
                  </div>
                );
              })}
              <div ref={endRef} />
            </div>

            <form onSubmit={send} className="flex items-center gap-2 border-t border-slate-100 p-3">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="اكتب رسالتك…"
                className={inputCls + " flex-1"}
              />
              <button type="submit" disabled={sending || !text.trim()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 disabled:opacity-50">
                {sending ? <Loader2 className="h-4.5 w-4.5 animate-spin" width={18} height={18} /> : <Send className="h-4.5 w-4.5 -scale-x-100" width={18} height={18} />}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
