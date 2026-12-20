import { NextResponse } from "next/server";
import { getSessionUser, sanitizeUser } from "@/lib/auth";
import { readDb } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  const db = readDb();
  const tenant = db.tenants.find((t) => t.id === user.tenantId) ?? null;
  return NextResponse.json({ user: sanitizeUser(user), tenant });
}
