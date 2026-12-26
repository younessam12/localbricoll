import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { signChatUpload } from "@/lib/chat-upload";
import { validImage } from "@/lib/image-validation";
import { rateAllowed } from "@/lib/security";

export const runtime = "nodejs";
const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مسموح." }, { status: 401 });
  if (!await rateAllowed(request, "chat-image", 30, 600, user.id, true)) return NextResponse.json({ error: "حاول لاحقاً." }, { status: 429 });
  if (!process.env.BLOB_READ_WRITE_TOKEN?.trim() && !process.env.BLOB_STORE_ID?.trim()) {
    return NextResponse.json({ error: "تخزين الصور غير مفعّل حالياً." }, { status: 503 });
  }
  let form: FormData;
  try { form = await request.formData(); } catch {
    return NextResponse.json({ error: "تعذّر قراءة الصورة." }, { status: 400 });
  }
  const file = form.get("image");
  if (!(file instanceof File) || !extensions[file.type] || file.size === 0 || file.size > 4 * 1024 * 1024 || !await validImage(file)) {
    return NextResponse.json({ error: "اختر صورة JPG أو PNG أو WebP بحجم لا يتجاوز 4 ميغابايت." }, { status: 400 });
  }
  try {
    const blob = await put(`chat/${user.id}/${crypto.randomUUID()}.${extensions[file.type]}`, file, {
      access: "private", contentType: file.type, addRandomSuffix: true, allowOverwrite: false,
    });
    return NextResponse.json({ url: blob.url, receipt: signChatUpload(user.id, blob.url) });
  } catch (error) {
    console.error("Private chat photo upload failed", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ error: "تعذّر رفع الصورة. حاول مجدداً." }, { status: 503 });
  }
}
