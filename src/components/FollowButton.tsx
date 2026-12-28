"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, UserRoundPlus } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { uiText } from "@/lib/ui-translations";

function publishCount(userId: string, count: number | undefined) {
  if (typeof count === "number") window.dispatchEvent(new CustomEvent("localbrico:follow-count", { detail: { userId, count } }));
}

export function FollowButton({
  userId,
  initialFollowing,
  initialFollowerCount,
  profileStyle = false,
}: {
  userId: string;
  initialFollowing: boolean;
  initialFollowerCount?: number;
  profileStyle?: boolean;
}) {
  const { lang } = useLang();
  const text = uiText[lang];
  const [following, setFollowing] = useState(initialFollowing);
  const [followerCount, setFollowerCount] = useState(initialFollowerCount);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    setFollowing(initialFollowing);
    setFollowerCount(initialFollowerCount);
  }, [initialFollowing, initialFollowerCount]);

  async function toggle() {
    if (busy) return;
    const nextFollowing = !following;
    const previousFollowing = following;
    const previousCount = followerCount;
    setFollowing(nextFollowing);
    if (typeof previousCount === "number") setFollowerCount(Math.max(0, previousCount + (nextFollowing ? 1 : -1)));
    if (typeof previousCount === "number") publishCount(userId, Math.max(0, previousCount + (nextFollowing ? 1 : -1)));
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/follows/${encodeURIComponent(userId)}`, { method: nextFollowing ? "POST" : "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        setFollowing(previousFollowing);
        setFollowerCount(previousCount);
        publishCount(userId, previousCount);
        window.location.assign(`/auth/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      if (!response.ok) throw new Error(data.error || "ما قدرناش نبدلو المتابعة. عاود المحاولة.");
      if (typeof data.followerCount === "number") { setFollowerCount(data.followerCount); publishCount(userId, data.followerCount); }
      router.refresh();
    } catch (reason) {
      setFollowing(previousFollowing);
      setFollowerCount(previousCount);
      publishCount(userId, previousCount);
      setError(reason instanceof Error ? reason.message : text.followError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={busy}
        onClick={() => void toggle()}
        aria-pressed={following}
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition disabled:cursor-wait disabled:opacity-65 ${following ? "border border-emerald-200 bg-emerald-50 text-[#14432f]" : profileStyle ? "bg-[#c6e640] text-[#14432f] hover:bg-[#b9d735]" : "bg-[#14432f] text-white hover:bg-[#103624]"}`}
      >
        {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : following ? <Check className="h-4 w-4" /> : <UserRoundPlus className="h-4 w-4" />}
        {busy ? text.followBusy : following ? text.unfollow : text.follow}
        {!profileStyle && typeof followerCount === "number" && <span className="border-s border-current/20 ps-2 tabular-nums">{followerCount}</span>}
      </button>
      {error && <span role="alert" className="max-w-56 text-start text-xs leading-5 text-rose-700">{error}</span>}
    </div>
  );
}

export function FollowerCount({ userId, initialCount }: { userId: string; initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  useEffect(() => setCount(initialCount), [initialCount]);
  useEffect(() => {
    const update = (event: Event) => {
      const detail = (event as CustomEvent<{ userId: string; count: number }>).detail;
      if (detail?.userId === userId) setCount(detail.count);
    };
    window.addEventListener("localbrico:follow-count", update);
    return () => window.removeEventListener("localbrico:follow-count", update);
  }, [userId]);
  return <>{count}</>;
}
