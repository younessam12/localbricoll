import { del, put } from "@vercel/blob";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { identityDocuments, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { logActivity } from "@/lib/site-config";

export const runtime = "nodejs";
export const maxDuration = 60;
const MAX_IMAGE_BYTES = 1_310_720;

function validJpeg(file: FormDataEntryValue | null): file is File {
  return file instanceof File && file.type === "image/jpeg" && file.size > 20_000 && file.size <= MAX_IMAGE_BYTES;
}

function privateBlobIsConfigured() {
  return Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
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
    const form = await request.formData();
    const front = form.get("id_front"); const back = form.get("id_back"); const selfie = form.get("selfie");
    if (!validJpeg(front) || !validJpeg(back) || !validJpeg(selfie)) return NextResponse.json({ error: "خاص الصور الثلاثة يكونو واضحين وبصيغة صحيحة، وكل وحدة ما تفوتش 1.25 ميغا." }, { status: 400 });

    const entries = [
      ["id-front", front], ["id-back", back], ["selfie", selfie],
    ] as const;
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
      await tx.insert(identityDocuments).values({ userId: user.id, idFrontUrl: urls[0], idBackUrl: urls[1], selfieUrl: urls[2] })
        .onConflictDoUpdate({ target: identityDocuments.userId, set: { idFrontUrl: urls[0], idBackUrl: urls[1], selfieUrl: urls[2], createdAt: new Date() } });
      const updated = await tx.update(users).set({
        identityStatus: "pending", identitySubmittedAt: new Date(), identityReviewedAt: null,
        identityRejectionReason: null, identityNoticeSeenAt: null,
        verificationStatus: "pending", verificationRejectionReason: null, verifiedAt: null,
      }).where(and(eq(users.id, user.id), eq(users.identityStatus, user.identityStatus))).returning({ id: users.id });
      if (!updated[0]) throw new Error("identity status changed before submission committed");
    });
    if (previous) await del([previous.idFrontUrl, previous.idBackUrl, previous.selfieUrl]).catch(() => undefined);
    await logActivity({ eventType: "identity_submit", path: "/verify-identity", userId: user.id, userName: user.name, userEmail: user.email, meta: "Private identity documents submitted" }).catch(() => undefined);
    return NextResponse.json({ ok: true, status: "pending" });
  } catch (error) {
    if (uploaded.length) await del(uploaded).catch(() => undefined);
    console.error("Identity submission failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "ما قدرناش نصيفطو الطلب دابا. عاود من بعد." }, { status: 500 });
  }
}
