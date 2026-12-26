import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { identityDocuments, users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET() {
  if (!await getAdminSession()) return NextResponse.json({ error: "هاد الصفحة غير للإدارة." }, { status: 403 });
  const rows = await db.select({ id: identityDocuments.id, documentType: identityDocuments.documentType, submittedAt: identityDocuments.createdAt, userId: users.id, name: users.name, email: users.email, aiFaceScore: identityDocuments.aiFaceScore, aiOcrName: identityDocuments.aiOcrName, aiOcrCin: identityDocuments.aiOcrCin, aiNameMatch: identityDocuments.aiNameMatch })
    .from(identityDocuments).innerJoin(users, eq(users.id, identityDocuments.userId))
    .where(eq(users.identityStatus, "pending")).orderBy(desc(identityDocuments.createdAt));
  return NextResponse.json({ submissions: rows });
}
