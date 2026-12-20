import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { identityDocuments, users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { logActivity } from "@/lib/site-config";
import { sendIdentityResultEmail } from "@/lib/mail";

type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, { params }: Context) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "هاد الصفحة غير للإدارة." }, { status: 403 });
  const { id } = await params;
  let body: { action?: string; reason?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "الطلب ما مفهومش." }, { status: 400 }); }
  const approved = body.action === "approve";
  if (!approved && body.action !== "reject") return NextResponse.json({ error: "اختار القبول ولا الرفض." }, { status: 400 });
  const reason = String(body.reason ?? "").trim();
  if (!approved && (reason.length < 4 || reason.length > 500)) return NextResponse.json({ error: "كتب سبب الرفض، من 4 حتى 500 حرف." }, { status: 400 });

  const [row] = await db.select({ document: identityDocuments, user: users }).from(identityDocuments)
    .innerJoin(users, eq(users.id, identityDocuments.userId)).where(eq(identityDocuments.id, id)).limit(1);
  if (!row) return NextResponse.json({ error: "الطلب ما لقيناهش." }, { status: 404 });
  if (row.user.identityStatus !== "pending") return NextResponse.json({ error: "هاد الطلب تراجع من قبل." }, { status: 409 });
  const now = new Date(); const nextStatus = approved ? "verified" : "rejected";
  const changed = await db.update(users).set({ identityStatus: nextStatus, identityReviewedAt: now, identityRejectionReason: approved ? null : reason, identityNoticeSeenAt: null, verificationStatus: nextStatus, verificationRejectionReason: approved ? null : reason, verifiedAt: approved ? now : null }).where(and(eq(users.id, row.user.id), eq(users.identityStatus, "pending"))).returning({ id: users.id });
  if (!changed[0]) return NextResponse.json({ error: "هاد الطلب تراجع من قبل." }, { status: 409 });
  await logActivity({ eventType: approved ? "identity_approved" : "identity_rejected", path: "/admin/verifications", userId: row.user.id, userName: row.user.name, userEmail: row.user.email, meta: approved ? "Identity review approved" : "Identity review rejected" }).catch(() => undefined);
  const appOrigin = process.env.NEXT_PUBLIC_APP_URL?.trim() || new URL(request.url).origin;
  const emailSent = await sendIdentityResultEmail({ to: row.user.email, name: row.user.name, approved, reason, retryUrl: `${appOrigin}/verify-identity` });
  return NextResponse.json({ ok: true, status: nextStatus, emailSent });
}
