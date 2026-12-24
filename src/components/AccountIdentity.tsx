"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Media";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { cn } from "@/lib/utils";
import { useLang } from "@/components/LanguageProvider";
import { uiText } from "@/lib/ui-translations";

export function AccountIdentity({
  userId,
  name,
  avatarUrl,
  verified = false,
  size = 36,
  subtitle,
  trailing,
  online = false,
  unread = 0,
  className,
  nameClassName,
  onClick,
  asButton = false,
}: {
  userId: string;
  name: string;
  avatarUrl?: string | null;
  verified?: boolean;
  size?: number;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  online?: boolean;
  unread?: number;
  className?: string;
  nameClassName?: string;
  onClick?: () => void;
  asButton?: boolean;
}) {
  const { lang } = useLang();
  const content = <>
      <span className="relative shrink-0">
        <Avatar name={name} src={avatarUrl} size={size} className={size >= 80 ? "ring-4 ring-white shadow-lg" : undefined}/>
        {online && <i className="absolute bottom-0 left-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500"/>}
        {unread > 0 && <b className="absolute -left-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-600 px-1 text-[9px] text-white">{unread}</b>}
      </span>
      <span className="min-w-0">
        <span className="flex min-w-0 items-center gap-1">
          <span className={cn("truncate font-bold text-zinc-900", nameClassName)}>{name}</span>
          {verified && <VerifiedBadge size={Math.max(13, Math.round(size * 0.34))} label={uiText[lang].verified}/>}
        </span>
        {subtitle !== undefined && <span className="mt-0.5 block truncate text-[11px] text-stone-500">{subtitle}</span>}
      </span>
      {trailing}
    </>;
  const classes = cn("flex min-w-0 items-center gap-2.5", className);
  return asButton
    ? <button type="button" onClick={onClick} className={classes}>{content}</button>
    : <Link href={`/users/${userId}`} onClick={onClick} className={classes}>{content}</Link>;
}
