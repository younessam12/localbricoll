import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { identityVerifications, users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { getServerLang } from "@/lib/i18n-server";
import { logActivity } from "@/lib/site-config";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const lang = await getServerLang();
  const isFr = lang === "fr";
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json(
        { error: isFr ? "Accès réservé au propriétaire du site" : "للمشرف العام فقط" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const rows = await db
      .select()
      .from(identityVerifications)
      .where(eq(identityVerifications.id, id))
      .limit(1);
    const submission = rows[0];
    if (!submission) {
      return NextResponse.json(
        { error: isFr ? "Demande introuvable" : "طلب التحقق غير موجود" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const action = String(body.action ?? "");
    const now = new Date();

    if (action === "approve") {
      await db
        .update(identityVerifications)
        .set({
          status: "approved",
          rejectionReason: null,
          reviewedById: null,
          reviewedAt: now,
        })
        .where(eq(identityVerifications.id, id));

      await db
        .update(users)
        .set({
          verificationStatus: "verified",
          verificationRejectionReason: null,
          verifiedAt: now,
        })
        .where(eq(users.id, submission.userId));

      await logActivity({
        eventType: "verify_approved",
        userId: submission.userId,
        meta: "Identity approved — green verification badge granted",
      });

      return NextResponse.json({ ok: true, status: "approved", userVerificationStatus: "verified" });
    }

    if (action === "reject") {
      const reason =
        String(body.rejectionReason ?? "").trim() ||
        (isFr ? "Documents illisibles ou incomplets" : "الوثائق غير واضحة أو غير مكتملة");

      await db
        .update(identityVerifications)
        .set({
          status: "rejected",
          rejectionReason: reason,
          reviewedById: null,
          reviewedAt: now,
        })
        .where(eq(identityVerifications.id, id));

      await db
        .update(users)
        .set({
          verificationStatus: "rejected",
          verificationRejectionReason: reason,
          verifiedAt: null,
        })
        .where(eq(users.id, submission.userId));

      return NextResponse.json({
        ok: true,
        status: "rejected",
        rejectionReason: reason,
        userVerificationStatus: "rejected",
      });
    }

    return NextResponse.json(
      { error: isFr ? "Action inconnue" : "إجراء غير معروف" },
      { status: 400 }
    );
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json(
      { error: isFr ? "Échec de l'opération" : "فشل تنفيذ الإجراء" },
      { status: 500 }
    );
  }
}
