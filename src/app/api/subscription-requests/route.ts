import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { subscriptionRequests } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { put, del } from "@vercel/blob";

export const runtime = "nodejs";

const paymentMethods = new Set([
  "Barid Bank",
  "CIH Bank",
  "Société Générale",
  "Soge",
  "Wafacash",
  "Cash Plus",
  "Simple",
]);

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  let uploadedUrl: string | null = null;
  try {
    const form = await request.formData();
    const paymentMethod = String(form.get("paymentMethod") ?? "").trim();
    const durationMonths = Number(form.get("durationMonths"));
    const submittedPrice = Number(form.get("priceMad"));
    if (![1, 3, 6, 12].includes(durationMonths)) return NextResponse.json({ error: "Durée invalide." }, { status: 400 });
    const exactPrices: Record<number, number> = { 1: 93, 3: 249, 6: 449, 12: 799 };
    const priceMad = exactPrices[durationMonths];
    if (!Number.isInteger(submittedPrice) || submittedPrice !== priceMad) {
      return NextResponse.json({ error: "Montant invalide." }, { status: 400 });
    }
    const receipt = form.get("receipt");
    if (!paymentMethods.has(paymentMethod)) return NextResponse.json({ error: "Sélectionnez une méthode de paiement." }, { status: 400 });
    if (!(receipt instanceof File) || receipt.size === 0) return NextResponse.json({ error: "Le reçu de paiement est requis." }, { status: 400 });
    if (receipt.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Le reçu ne doit pas dépasser 5 Mo." }, { status: 400 });
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(receipt.type)) return NextResponse.json({ error: "Format accepté : image ou PDF." }, { status: 400 });
    if (!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN)) return NextResponse.json({ error: "Le stockage privé n’est pas configuré." }, { status: 503 });

  const [existing] = await db
    .select()
    .from(subscriptionRequests)
    .where(and(eq(subscriptionRequests.userId, user.id), eq(subscriptionRequests.status, "pending")))
    .orderBy(desc(subscriptionRequests.requestedAt))
    .limit(1);
  if (existing) return NextResponse.json({ ok: true, alreadyRequested: true });

  const extension = receipt.type === "application/pdf" ? "pdf" : receipt.type === "image/png" ? "png" : receipt.type === "image/webp" ? "webp" : "jpg";
  const blob = await put(`subscription-receipts/${user.id}/${crypto.randomUUID()}.${extension}`, receipt, {
    access: "private",
    contentType: receipt.type,
    addRandomSuffix: true,
    allowOverwrite: false,
  });
  uploadedUrl = blob.url;
  await db.insert(subscriptionRequests).values({
    userId: user.id,
    plan: "pro",
    status: "pending",
    paymentMethod,
    receiptReference: blob.url,
    durationMonths,
    priceMad,
  });
  return NextResponse.json({ ok: true, alreadyRequested: false });
  } catch {
    if (uploadedUrl) await del(uploadedUrl).catch(() => undefined);
    return NextResponse.json({ error: "Impossible d’envoyer la demande pour le moment." }, { status: 500 });
  }
}
