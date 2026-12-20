import { NextResponse } from "next/server";
import { getSessionUser, hashPassword, sanitizeUser } from "@/lib/auth";
import { appendAuditLog, generateId, readDbAsync, writeDbAsync } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDbAsync();
  const members = db.users
    .filter((u) => u.tenantId === user.tenantId)
    .map(sanitizeUser);
  const auditLogs = db.auditLogs
    .filter((a) => a.tenantId === user.tenantId)
    .slice(0, 50);
  const tenant = db.tenants.find((t) => t.id === user.tenantId) ?? null;
  return NextResponse.json({ members, auditLogs, tenant });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "merchant_admin" && user.role !== "super_admin") {
    return NextResponse.json({ error: "Only admins can manage team members." }, { status: 403 });
  }

  try {
    const body = await req.json();

    if (body.action === "update_retention") {
      const days = Math.max(30, Math.min(3650, Number(body.dataRetentionDays || 365)));
      const db = await readDbAsync();
      const tenant = db.tenants.find((t) => t.id === user.tenantId);
      if (tenant) {
        tenant.dataRetentionDays = days;
        appendAuditLog(db, {
          tenantId: user.tenantId,
          userId: user.id,
          userEmail: user.email,
          action: "tenant.retention_updated",
          details: `Updated data retention period to ${days} days`,
        });
        await writeDbAsync(db);
      }
      return NextResponse.json({ tenant });
    }

    const firstName = String(body.firstName || "").trim();
    const lastName = String(body.lastName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = body.role === "merchant_admin" ? "merchant_admin" : "merchant_member";

    if (!firstName || !email || password.length < 6) {
      return NextResponse.json(
        { error: "First name, email, and temporary password (6+ chars) are required." },
        { status: 400 }
      );
    }

    const db = await readDbAsync();
    if (db.users.some((u) => u.email === email)) {
      return NextResponse.json({ error: "Email is already registered." }, { status: 409 });
    }

    const member = {
      id: generateId("usr"),
      tenantId: user.tenantId,
      firstName,
      lastName,
      email,
      passwordHash: hashPassword(password),
      role: role as "merchant_admin" | "merchant_member",
      createdAt: new Date().toISOString(),
    };
    db.users.push(member);
    appendAuditLog(db, {
      tenantId: user.tenantId,
      userId: user.id,
      userEmail: user.email,
      action: "team.member_added",
      details: `Added ${email} as ${role}`,
    });
    await writeDbAsync(db);

    return NextResponse.json({ member: sanitizeUser(member) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to add team member." }, { status: 400 });
  }
}
