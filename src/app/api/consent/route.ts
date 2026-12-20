import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateId, readDbAsync, writeDbAsync } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDbAsync();
  const logs = db.consentLogs.filter(
    (l) => !l.tenantId || l.tenantId === user.tenantId
  );
  return NextResponse.json({ logs });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const identifier = String(body.identifier || "").trim();
    const channel = (body.channel || "whatsapp") as "whatsapp" | "email" | "sms" | "all";
    const status = (body.status || "opted_out") as "opted_in" | "opted_out";
    const evidence = String(body.evidence || `Updated by ${user.email}`).trim();

    if (!identifier) {
      return NextResponse.json({ error: "Identifier is required." }, { status: 400 });
    }

    const db = await readDbAsync();
    const now = new Date().toISOString();
    const record = {
      id: generateId("cns"),
      tenantId: user.tenantId,
      identifier,
      channel,
      status,
      source: "merchant_admin" as const,
      evidence,
      createdAt: now,
    };
    db.consentLogs.unshift(record);
    await writeDbAsync(db);
    return NextResponse.json({ record }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
