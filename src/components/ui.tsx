"use client";

import { X } from "lucide-react";
import { PackageSearch } from "lucide-react";
import { useEffect, type ReactNode, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const cardCls = "rounded-xl border border-stone-200 bg-white shadow-xs";

export const inputCls =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-stone-400 focus:border-[#14432f] focus:ring-2 focus:ring-[#14432f]/15 disabled:bg-stone-100 disabled:text-stone-400";

export const labelCls = "mb-1.5 block text-xs font-extrabold text-zinc-700";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-extrabold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-700 hover:shadow-md hover:shadow-orange-600/20 active:scale-[.98] disabled:pointer-events-none disabled:opacity-60";
export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-bold text-zinc-800 transition-all duration-200 hover:-translate-y-0.5 hover:bg-stone-50 hover:shadow-xs active:scale-[.98] disabled:pointer-events-none disabled:opacity-60";
export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-stone-600 transition-all duration-200 hover:bg-stone-100 active:scale-[.98] disabled:pointer-events-none disabled:opacity-60";
export const btnDanger =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-rose-700 hover:shadow-md active:scale-[.98] disabled:pointer-events-none disabled:opacity-60";

export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cn("animate-spin", className)} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ring-inset",
        className
      )}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-xl", className)} />;
}

export function EmptyState({
  icon = <PackageSearch className="h-7 w-7" strokeWidth={1.7} />,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf4ef] text-[#18583c]">
        {icon}
      </div>
      <h3 className="text-lg font-extrabold text-zinc-900">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-7 text-stone-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="fixed inset-0 bg-zinc-950/55" onClick={onClose} />
      <div
        className={cn(
          "relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-xl animate-scale-in sm:rounded-2xl",
          wide ? "sm:max-w-2xl" : "sm:max-w-md"
        )}
      >
        {title && (
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-white px-6 py-4">
            <h3 className="text-base font-extrabold text-zinc-900">{title}</h3>
            <button onClick={onClose} className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-zinc-700" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function Stars({
  value,
  size = 16,
  interactive,
  onChange,
  className,
}: {
  value: number;
  size?: number;
  interactive?: boolean;
  onChange?: (v: number) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-0.5", className)} dir="ltr">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(i)}
          className={cn(interactive ? "cursor-pointer transition hover:scale-110" : "cursor-default")}
          aria-label={`${i} stars`}
        >
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            className={i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "fill-stone-200 text-stone-200"}
          >
            <path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.8 5.9 21.4l1.4-6.8L2.2 9.9l6.9-.8L12 2z" />
          </svg>
        </button>
      ))}
    </div>
  );
}

export function StatCard({
  icon,
  label,
  value,
  sub,
  gradient,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  gradient?: string;
}) {
  return (
    <div className={cn(cardCls, "relative overflow-hidden p-5")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold text-stone-500 sm:text-sm">{label}</p>
          <p className="mt-2 truncate text-2xl font-black text-zinc-900">{value}</p>
          {sub && <div className="mt-1 text-xs font-semibold text-stone-500">{sub}</div>}
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#14432f] text-white",
            gradient && gradient.includes("rose") && "bg-rose-600",
            gradient && gradient.includes("amber") && "bg-orange-600"
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  loading?: boolean;
};

export function Button({ variant = "primary", loading, className, children, disabled, ...rest }: BtnProps) {
  const map = { primary: btnPrimary, secondary: btnSecondary, ghost: btnGhost, danger: btnDanger };
  return (
    <button className={cn(map[variant], className)} disabled={disabled || loading} {...rest}>
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-xl font-black text-zinc-900 sm:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-stone-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}
