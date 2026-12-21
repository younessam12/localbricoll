import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { accountNotifications, equipment, reports, users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { sendModerationEmail } from "@/lib/mail";
import { logActivity } from "@/lib/site-config";

type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, { params }: Context) {
  if (!await getAdminSession()) return NextResponse.json({ error: "غير مسموح." }, { status: 403 });
  const { id } = await params;
  let body: { action?: string; reason?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "الطلب ما مفهومش." }, { status: 400 }); }
  const action = String(body.action ?? ""); const reason = String(body.reason ?? "").trim();
  if (!["dismiss", "warn", "ban", "delete_listing"].includes(action)) return NextResponse.json({ error: "اختار إجراء صحيح." }, { status: 400 });
  if ((action === "warn" || action === "ban") && reason.length < 4) return NextResponse.json({ error: "كتب السبب باش نعلمو صاحب الحساب." }, { status: 400 });
  const [row] = await db.select({ report: reports, reporter: users }).from(reports).innerJoin(users, eq(users.id, reports.reporterId)).where(eq(reports.id, id)).limit(1);
  if (!row) return NextResponse.json({ error: "البلاغ ما لقيناهش." }, { status: 404 });
  if (row.report.status !== "open") return NextResponse.json({ error: "هاد البلاغ تراجع من قبل." }, { status: 409 });
  const [target] = await db.select().from(users).where(eq(users.id, row.report.reportedUserId)).limit(1);
  if (!target) return NextResponse.json({ error: "الحساب المبلّغ عليه ما بقاش موجود." }, { status: 404 });
  if (action === "delete_listing") {
    if (!row.report.listingId) return NextResponse.json({ error: "هاد البلاغ ما فيهش إعلان." }, { status: 400 });
    await db.update(equipment).set({ status: "rejected", rejectionReason: reason || "تحيد الإعلان بعد مراجعة البلاغ." }).where(and(eq(equipment.id, row.report.listingId), eq(equipment.ownerId, target.id)));
  }
  const now = new Date();
  if (action === "warn") await db.update(users).set({ accountStatus: "warned", banReason: reason }).where(eq(users.id, target.id));
  if (action === "ban") await db.update(users).set({ accountStatus: "banned", isBlocked: true, banReason: reason, bannedAt: now }).where(eq(users.id, target.id));
  const reportStatus = action === "dismiss" ? "dismissed" : "action_taken";
  const note = action === "dismiss" ? "تجاهل البلاغ" : action === "delete_listing" ? reason || "تحيد الإعلان." : reason;
  const updated = await db.update(reports).set({ status: reportStatus, reviewedAt: now, adminNote: note }).where(and(eq(reports.id, id), eq(reports.status, "open"))).returning({ id: reports.id });
  if (!updated[0]) return NextResponse.json({ error: "هاد البلاغ تراجع من قبل." }, { status: 409 });
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || new URL(request.url).origin;
  const reporterTitle = action === "dismiss" ? "تراجع البلاغ ديالك" : "تراجع البلاغ ديالك واتخذنا الإجراء المناسب";
  const reporterMessage = action === "dismiss" ? "راجعنا البلاغ وما لقيناش سبب كافي لاتخاذ إجراء." : "راجعنا البلاغ واتخذنا إجراءً مناسباً حسب شروط المنصة.";
  await db.insert(accountNotifications).values({ userId: row.report.reporterId, title: reporterTitle, message: reporterMessage });
  const reporterEmailSent = await sendModerationEmail({ to: row.reporter.email, subject: reporterTitle, title: reporterTitle, message: reporterMessage, actionUrl: appUrl });
  let targetEmailSent: boolean | null = null;
  if (action === "warn" || action === "ban") {
    const title = action === "warn" ? "تحذير بخصوص الحساب ديالك" : "تم حظر الحساب ديالك";
    const message = `${reason}${action === "ban" ? " تقدر تقدم طعن عبر صفحة الدخول." : " عفاك احترم شروط المنصة."}`;
    await db.insert(accountNotifications).values({ userId: target.id, title, message });
    targetEmailSent = await sendModerationEmail({ to: target.email, subject: title, title, message, actionUrl: `${appUrl}${action === "ban" ? "/auth/login" : "/dashboard"}` });
  } else if (action === "delete_listing") {
    const title = "تحيد إعلان من الحساب ديالك";
    const message = `تحيد الإعلان من بعد ما راجعنا البلاغ. ${reason || "إلى بغيتي توضيح أكثر، تاصل بالدعم."}`;
    await db.insert(accountNotifications).values({ userId: target.id, title, message });
    targetEmailSent = await sendModerationEmail({ to: target.email, subject: title, title, message, actionUrl: `${appUrl}/dashboard/equipment` });
  }
  await logActivity({ eventType: `report_${action}`, path: `/admin/reports`, userId: target.id, userName: target.name, userEmail: target.email, meta: `Report ${id}: ${action}` }).catch(() => undefined);
  return NextResponse.json({ ok: true, status: reportStatus, reporterEmailSent, targetEmailSent });
}
