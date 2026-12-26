import { NextResponse } from "next/server";
import { getAdminSession, getOrInitAdminConfig, updateAdminCredentials } from "@/lib/admin-auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const config = await getOrInitAdminConfig();
  return NextResponse.json({
    email: config.email,
    updatedAt: config.updatedAt.toISOString(),
  });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const currentPassword = String(body.currentPassword ?? "");
    const newEmail = body.newEmail !== undefined ? String(body.newEmail) : undefined;
    const newPassword = body.newPassword !== undefined ? String(body.newPassword) : undefined;

    if (!currentPassword) {
      return NextResponse.json(
        { error: "Current password is required to save changes." },
        { status: 400 }
      );
    }

    const result = await updateAdminCredentials({
      currentPassword,
      newEmail,
      newPassword,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      email: result.email,
      message: "Admin credentials updated. Use your new email and password from now on.",
    });
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json({ error: "Failed to update settings." }, { status: 500 });
  }
}
