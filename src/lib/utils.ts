export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatMad(value: number, lang: "ar" | "en" | "fr" = "ar"): string {
  const amount = Math.round(value).toLocaleString(lang === "fr" ? "fr-MA" : "en-US");
  return lang === "ar" ? `${amount} درهم` : `${amount} MAD`;
}

export function formatMadShort(value: number, lang: "ar" | "en" | "fr" = "ar"): string {
  const amount = value >= 1000
    ? `${(value / 1000).toLocaleString(lang === "fr" ? "fr-MA" : "en-US", { maximumFractionDigits: 1 })}k`
    : Math.round(value).toLocaleString(lang === "fr" ? "fr-MA" : "en-US");
  return lang === "ar" ? `${amount} درهم` : `${amount} MAD`;
}

const dateFmt = new Intl.DateTimeFormat("ar-MA", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const dateFmtLong = new Intl.DateTimeFormat("ar-MA", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
});

export function formatDate(value: Date | string, long = false): string {
  const d = typeof value === "string" ? new Date(value + (value.length === 10 ? "T00:00:00" : "")) : value;
  return long ? dateFmtLong.format(d) : dateFmt.format(d);
}

export function formatDateTime(value: Date | string): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("ar-MA", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function toDateInput(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function addDays(d: Date, days: number): Date {
  const n = new Date(d);
  n.setDate(n.getDate() + days);
  return n;
}

/** Inclusive count of rental days between two YYYY-MM-DD dates */
export function daysBetween(start: string, end: string): number {
  const s = new Date(start + "T00:00:00");
  const e = new Date(end + "T00:00:00");
  return Math.max(1, Math.round((e.getTime() - s.getTime()) / 86_400_000) + 1);
}

/** Best-price quote combining daily / weekly / monthly rates */
export function quoteRental(days: number, pDay: number, pWeek: number, pMonth: number): number {
  const dailyOnly = days * pDay;
  const months = Math.floor(days / 30);
  const weeks = Math.floor((days - months * 30) / 7);
  const remDays = days - months * 30 - weeks * 7;
  const combo = months * pMonth + weeks * pWeek + remDays * pDay;
  return Math.min(dailyOnly, combo);
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
}

const AVATAR_COLORS = [
  "bg-emerald-600",
  "bg-sky-600",
  "bg-violet-600",
  "bg-amber-600",
  "bg-rose-600",
  "bg-teal-600",
  "bg-indigo-600",
  "bg-pink-600",
];

export function avatarColor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export function timeAgo(value: Date | string): string {
  const d = typeof value === "string" ? new Date(value) : value;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  const map: Array<[number, string]> = [
    [60, "ثانية"],
    [3600, "دقيقة"],
    [86400, "ساعة"],
    [2592000, "يوم"],
    [31536000, "شهر"],
    [Infinity, "سنة"],
  ];
  let divisor = 1;
  let label = "ثانية";
  for (const [limit, l] of map) {
    if (seconds < limit) {
      label = l;
      break;
    }
    divisor = limit;
  }
  const n = Math.floor(seconds / divisor);
  if (n < 1) return "الآن";
  return `قبل ${n} ${label}`;
}
