import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { identityVerifications, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";
import { logActivity } from "@/lib/site-config";

const MAX_IMAGE_CHARS = 7_000_000; // ~5MB base64 data URL

function isValidImageInput(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_IMAGE_CHARS) return false;
  return (
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed) ||
    /^https:\/\/.+/.test(trimmed)
  );
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

    const rows = await db
      .select()
      .from(identityVerifications)
      .where(eq(identityVerifications.userId, user.id))
      .orderBy(desc(identityVerifications.createdAt))
      .limit(1);

    return NextResponse.json({
      verificationStatus: user.verificationStatus,
      rejectionReason: user.verificationRejectionReason,
      verifiedAt: user.verifiedAt,
      latest: rows[0] ?? null,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to load verification status" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const lang = await getServerLang();
  const isFr = lang === "fr";
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: isFr ? "Authentification requise" : "يجب تسجيل الدخول أولاً" },
        { status: 401 }
      );
    }
    if (user.isBlocked) {
      return NextResponse.json(
        { error: isFr ? "Compte suspendu" : "الحساب موقوف" },
        { status: 403 }
      );
    }
    if (user.verificationStatus === "verified") {
      return NextResponse.json(
        { error: isFr ? "Votre identité est déjà vérifiée" : "هويتك موثّقة بالفعل" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const documentType = body.documentType === "passport" ? "passport" : body.documentType === "id_card" ? "id_card" : null;
    if (!documentType) {
      return NextResponse.json(
        { error: isFr ? "Type de document invalide" : "نوع الوثيقة غير صحيح" },
        { status: 400 }
      );
    }

    if (!isValidImageInput(body.idFrontImage)) {
      return NextResponse.json(
        {
          error: isFr
            ? "La photo recto du document (ou page du passeport) est invalide ou manquante"
            : "صورة الوجه الأمامي للوثيقة (أو صفحة الجواز) غير صالحة أو مفقودة",
        },
        { status: 400 }
      );
    }

    if (documentType === "id_card" && !isValidImageInput(body.idBackImage)) {
      return NextResponse.json(
        {
          error: isFr
            ? "La photo verso de la carte d'identité est requise"
            : "صورة الوجه الخلفي لبطاقة التعريف مطلوبة",
        },
        { status: 400 }
      );
    }

    if (!isValidImageInput(body.selfieImage)) {
      return NextResponse.json(
        {
          error: isFr ? "La photo selfie est invalide ou manquante" : "صورة السيلفي غير صالحة أو مفقودة",
        },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(identityVerifications)
      .values({
        userId: user.id,
        documentType,
        idFrontImage: body.idFrontImage.trim(),
        idBackImage: documentType === "id_card" ? body.idBackImage.trim() : null,
        selfieImage: body.selfieImage.trim(),
        status: "pending",
      })
      .returning();

    await db
      .update(users)
      .set({
        verificationStatus: "pending",
        verificationRejectionReason: null,
        verifiedAt: null,
      })
      .where(eq(users.id, user.id));

    await logActivity({
      eventType: "verify_submit",
      path: "/verify-identity",
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      meta: `Submitted ${documentType} + selfie for ID verification`,
    });

    return NextResponse.json({
      ok: true,
      verificationStatus: "pending",
      verification: created,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: isFr ? "Erreur lors de l'envoi des documents" : "تعذّر إرسال وثائق التحقق" },
      { status: 500 }
    );
  }
}
