import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  return NextResponse.json({ verificationStatus: user.identityStatus, rejectionReason: user.identityRejectionReason, verifiedAt: user.identityReviewedAt });
}

// The legacy endpoint accepted unprotected document data.
export async function POST() {
  return NextResponse.json({ error: "Please use the secure identity verification page." }, { status: 410 });
}
