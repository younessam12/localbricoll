import { del, put } from "@vercel/blob";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { equipment, listingComments, reports } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { validImage } from "@/lib/image-validation";
import { rateAllowed } from "@/lib/security";

export const runtime = "nodejs";
const allowedReasons = new Set(["كينصب", "كيكذب في الإعلان", "حساب مزور", "كيطلب الفلوس قبل", "تحرش ولا سبان", "صور مسروقة", "سبب آخر"]);
const maxImage = 2 * 1024 * 1024;

export async function POST(request: Request) {
  const reporter = await getCurrentUser();
  if (!reporter) return NextResponse.json({ error: "دخل للحساب ديالك باش تبلغ." }, { status: 401 });
  const uploaded: string[] = [];
  try {
    if (!await rateAllowed(request, "report", 20, 3600, reporter.id, true)) return NextResponse.json({ error: "حاول لاحقاً." }, { status: 429 });
    const form = await request.formData();
    const reportedUserId = String(form.get("reported_user_id") ?? "");
    const listingId = String(form.get("listing_id") ?? "") || null;
    const commentId = String(form.get("comment_id") ?? "") || null;
    const reason = String(form.get("reason") ?? ""); const details = String(form.get("details") ?? "").trim();
    if (!reportedUserId || reportedUserId === reporter.id) return NextResponse.json({ error: "ما تقدرش تبلغ على الحساب ديالك." }, { status: 400 });
    if (!allowedReasons.has(reason) || details.length < 10 || details.length > 2000) return NextResponse.json({ error: "اختار السبب وكتب شرح من 10 حتى 2000 حرف." }, { status: 400 });
    if (commentId) { const [comment] = await db.select({ userId: listingComments.userId, listingId: listingComments.listingId }).from(listingComments).where(eq(listingComments.id, commentId)).limit(1); if (!comment || comment.userId !== reportedUserId || (listingId && comment.listingId !== listingId)) return NextResponse.json({ error: "التعليق ما مربوطش بهاد الحساب." }, { status: 400 }); }
    else if (listingId) { const [item] = await db.select({ ownerId: equipment.ownerId }).from(equipment).where(eq(equipment.id, listingId)).limit(1); if (!item || item.ownerId !== reportedUserId) return NextResponse.json({ error: "الإعلان ما مربوطش بهاد الحساب." }, { status: 400 }); }
    const [open] = await db.select({ id: reports.id }).from(reports).where(and(eq(reports.reporterId, reporter.id), eq(reports.reportedUserId, reportedUserId), eq(reports.status, "open"))).limit(1);
    if (open) return NextResponse.json({ error: "راك بلغتي على هاد الحساب، البلاغ قيد المراجعة" }, { status: 409 });
    const evidence = form.getAll("evidence").filter((entry): entry is File => entry instanceof File && entry.size > 0).slice(0, 3);
    if (evidence.length && !process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) return NextResponse.json({ error: "التخزين الخاص ما مفعّلش دابا. صيفط البلاغ بلا صور ولا تاصل بالدعم." }, { status: 503 });
    for (const file of evidence) {
      if (file.size > maxImage || !await validImage(file)) return NextResponse.json({ error: "كل صورة خاصها تكون JPG ولا PNG ولا WebP وما تفوتش 2 ميغا." }, { status: 400 });
    }
    const evidenceUrls: string[] = [];
    for (const file of evidence) { const blob = await put(`reports/${reporter.id}/${crypto.randomUUID()}.${file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"}`, file, { access: "private", contentType: file.type, addRandomSuffix: true, allowOverwrite: false }); uploaded.push(blob.url); evidenceUrls.push(blob.url); }
    try { await db.insert(reports).values({ reporterId: reporter.id, reportedUserId, listingId, commentId, reason, details, evidenceUrls }); }
    catch (error) { if ((error as { code?: string }).code === "23505") return NextResponse.json({ error: "راك بلغتي على هاد الحساب، البلاغ قيد المراجعة" }, { status: 409 }); throw error; }
    return NextResponse.json({ ok: true, message: "توصلنا بالبلاغ ديالك، غادي نراجعوه ونعلموك بالنتيجة" });
  } catch (error) {
    if (uploaded.length) await del(uploaded).catch(() => undefined);
    console.error("Report submission failed");
    return NextResponse.json({ error: "ما قدرناش نصيفطو البلاغ دابا." }, { status: 500 });
  }
}
