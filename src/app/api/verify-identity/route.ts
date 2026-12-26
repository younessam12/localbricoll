import { del, put } from "@vercel/blob";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { identityDocuments, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { logActivity } from "@/lib/site-config";
import { validImage } from "@/lib/image-validation";
import { rateAllowed } from "@/lib/security";

export const runtime = "nodejs";
export const maxDuration = 60;
const MAX_IMAGE_BYTES = 1_310_720;

function validJpeg(file: FormDataEntryValue | null): file is File {
  return file instanceof File && file.type === "image/jpeg" && file.size > 20_000 && file.size <= MAX_IMAGE_BYTES;
}

function privateBlobIsConfigured() {
  return Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
}

type IdentityDocumentType = "id_card" | "passport" | "driving_license";

function getDocumentType(value: FormDataEntryValue | null): IdentityDocumentType | null {
  const type = typeof value === "string" ? value : "";
  return type === "id_card" || type === "passport" || type === "driving_license" ? type : null;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "خاصك تدخل للحساب ديالك." }, { status: 401 });
  return NextResponse.json({ status: user.identityStatus, reason: user.identityRejectionReason, reviewedAt: user.identityReviewedAt });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "دخل للحساب ديالك عاد صيفط الطلب." }, { status: 401 });
  if (user.isBlocked) return NextResponse.json({ error: "الحساب ديالك موقوف مؤقتاً." }, { status: 403 });
  if (user.identityStatus === "pending" || user.identityStatus === "verified") return NextResponse.json({ error: "كاين طلب كيتراجع، أو الهوية ديالك مؤكدة من قبل." }, { status: 409 });
  if (user.identityStatus !== "unverified" && user.identityStatus !== "rejected") return NextResponse.json({ error: "حالة الحساب ما كتسمحش بإرسال طلب جديد." }, { status: 409 });
  if (!privateBlobIsConfigured()) return NextResponse.json({ error: "التخزين الآمن مازال ما تفعّلش. خاص الإدارة تربط Private Blob مع المشروع فـ Vercel." }, { status: 503 });

  let uploaded: string[] = [];
  try {
    if (!await rateAllowed(request, "identity-submit", 10, 3600, user.id, true)) return NextResponse.json({ error: "حاول لاحقاً." }, { status: 429 });
    const form = await request.formData();
    const documentType = getDocumentType(form.get("document_type"));
    if (!documentType) return NextResponse.json({ error: "نوع الوثيقة غير صالح." }, { status: 400 });
    const front = form.get("id_front"); const back = form.get("id_back"); const selfie = form.get("selfie");
    const needsBack = documentType !== "passport";
    if (!validJpeg(front) || !validJpeg(selfie) || (needsBack && !validJpeg(back))) return NextResponse.json({ error: "الصور غير صالحة." }, { status: 400 });
    const frontFile = front as File;
    const selfieFile = selfie as File;
    const backFile = needsBack ? back as File : null;
    if (!await validImage(frontFile) || !await validImage(selfieFile) || (backFile && !await validImage(backFile))) return NextResponse.json({ error: "الصور غير صالحة." }, { status: 400 });
    const rawScoreValue = String(form.get("ai_face_score") ?? "").trim();
    const rawScore = Number(rawScoreValue);
    const aiFaceScore = rawScoreValue && Number.isFinite(rawScore) && rawScore >= 0 && rawScore <= 100 ? Math.round(rawScore) : null;
    const aiOcrName = String(form.get("ai_ocr_name") ?? "").trim().slice(0, 240) || null;
    const aiOcrCin = String(form.get("ai_ocr_cin") ?? "").replace(/[^A-Z0-9]/gi, "").slice(0, 32) || null;
    const aiNameMatch = form.get("ai_name_match") === "true" ? true : form.get("ai_name_match") === "false" ? false : null;
    // Browser-provided biometric results are untrusted review hints.
    const nextStatus = "pending" as const;
    const autoReason = null;
    const now = new Date();

    const entries = needsBack
      ? ([["id-front", frontFile], ["id-back", backFile as File], ["selfie", selfieFile]] as const)
      : ([["passport-page", frontFile], ["selfie", selfieFile]] as const);
    const urls: string[] = [];
    for (const [kind, file] of entries) {
      const blob = await put(`identity/${user.id}/${kind}-${crypto.randomUUID()}.jpg`, file, {
        access: "private",
        contentType: "image/jpeg",
        addRandomSuffix: true,
        allowOverwrite: false,
      });
      uploaded.push(blob.url);
      urls.push(blob.url);
    }

    const [previous] = await db.select().from(identityDocuments).where(eq(identityDocuments.userId, user.id)).limit(1);
    await db.transaction(async (tx) => {
      await tx.insert(identityDocuments).values(needsBack
        ? { userId: user.id, documentType, idFrontUrl: urls[0], idBackUrl: urls[1], selfieUrl: urls[2], aiFaceScore, aiOcrName, aiOcrCin, aiNameMatch }
        : { userId: user.id, documentType, idFrontUrl: urls[0], idBackUrl: null, selfieUrl: urls[1], aiFaceScore, aiOcrName, aiOcrCin, aiNameMatch })
        .onConflictDoUpdate({ target: identityDocuments.userId, set: needsBack
          ? { documentType, idFrontUrl: urls[0], idBackUrl: urls[1], selfieUrl: urls[2], aiFaceScore, aiOcrName, aiOcrCin, aiNameMatch, createdAt: now }
          : { documentType, idFrontUrl: urls[0], idBackUrl: null, selfieUrl: urls[1], aiFaceScore, aiOcrName, aiOcrCin, aiNameMatch, createdAt: now } });
      const updated = await tx.update(users).set({
        identityStatus: nextStatus, identitySubmittedAt: now, identityReviewedAt: null,
        identityRejectionReason: autoReason, identityNoticeSeenAt: null,
        verificationStatus: nextStatus, verificationRejectionReason: autoReason, verifiedAt: null,
      }).where(and(eq(users.id, user.id), eq(users.identityStatus, user.identityStatus))).returning({ id: users.id });
      if (!updated[0]) throw new Error("identity status changed before submission committed");
    });
    if (previous) await del([previous.idFrontUrl, previous.idBackUrl, previous.selfieUrl].filter((url): url is string => Boolean(url))).catch(() => undefined);
    await logActivity({ eventType: "identity_submit", path: "/verify-identity", userId: user.id, userName: user.name, userEmail: user.email, meta: "Private identity documents submitted" }).catch(() => undefined);
    return NextResponse.json({ ok: true, status: nextStatus, reason: autoReason, aiFaceScore, aiNameMatch, emailSent: false });
  } catch (error) {
    if (uploaded.length) await del(uploaded).catch(() => undefined);
    console.error("Identity submission failed");
    return NextResponse.json({ error: "ما قدرناش نصيفطو الطلب دابا. عاود من بعد." }, { status: 500 });
  }
}
