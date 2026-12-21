import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { accountNotifications, users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { sendModerationEmail } from "@/lib/mail";

type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, { params }: Context) {
  if (!await getAdminSession()) return NextResponse.json({ error: "غير مسموح." }, { status: 403 });
  const { id } = await params; let action = ""; let reason = "";
  try { const body = await request.json(); action = String(body.action ?? ""); reason = String(body.reason ?? "").trim(); } catch { return NextResponse.json({ error: "الطلب ما مفهومش." }, { status: 400 }); }
  if (!["warn", "ban", "unban"].includes(action)) return NextResponse.json({ error: "الإجراء ما معروفش." }, { status: 400 });
  if ((action === "warn" || action === "ban") && reason.length < 4) return NextResponse.json({ error: "كتب السبب." }, { status: 400 });
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!user) return NextResponse.json({ error: "الحساب ما تلقيناهش." }, { status: 404 });
  const now = new Date(); const title = action === "warn" ? "تحذير بخصوص الحساب ديالك" : action === "ban" ? "تم حظر الحساب ديالك" : "تفعّل الحساب ديالك من جديد";
  const message = action === "unban" ? "تراجع القرار وتفعّل الحساب. تقدر ترجع تستعمل المنصة." : `${reason} ${action === "ban" ? "تقدر تقدم طعن من صفحة الدخول." : "عفاك احترم شروط المنصة."}`;
  await db.update(users).set(action === "ban" ? { accountStatus: "banned", isBlocked: true, banReason: reason, bannedAt: now } : action === "warn" ? { accountStatus: "warned", banReason: reason } : { accountStatus: "active", isBlocked: false, banReason: null, bannedAt: null }).where(eq(users.id, id));
  await db.insert(accountNotifications).values({ userId: user.id, title, message });
  const emailSent = await sendModerationEmail({ to: user.email, subject: title, title, message, actionUrl: `${process.env.NEXT_PUBLIC_APP_URL?.trim() || new URL(request.url).origin}${action === "ban" ? "/auth/login" : "/dashboard"}` });
  return NextResponse.json({ ok: true, emailSent, accountStatus: action === "ban" ? "banned" : action === "warn" ? "warned" : "active" });
}
