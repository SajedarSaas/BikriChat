import { NextResponse } from "next/server";
import { appendAuditLog, generateId, readDbAsync, writeDbAsync } from "@/lib/db";
import { hashPassword, sanitizeUser, setSessionCookie } from "@/lib/auth";
import { checkRateLimit, getClientKey } from "@/lib/rateLimit";
import { UserRole } from "@/lib/types";

export async function POST(req: Request) {
  if (!checkRateLimit(getClientKey(req, "register"), 15, 60_000)) {
    return NextResponse.json({ error: "Too many registration attempts. Please try again later." }, { status: 429 });
  }
  try {
    const body = await req.json();
    const firstName = String(body.firstName || "").trim();
    const lastName = String(body.lastName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const companyName = String(body.companyName || "").trim();
    const referralCode = String(body.referralCode || "").trim();
    const requestedRole = String(body.role || "merchant_admin") as UserRole;

    if (!firstName || !email || password.length < 6) {
      return NextResponse.json(
        { error: "First name, valid email, and password (min 6 chars) are required." },
        { status: 400 }
      );
    }

    const allowedRoles: UserRole[] = ["merchant_admin", "partner", "super_admin"];
    const role: UserRole = allowedRoles.includes(requestedRole) ? requestedRole : "merchant_admin";

    const db = await readDbAsync();
    if (db.users.some((u) => u.email === email)) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const referringPartner = referralCode
      ? db.users.find((u) => u.id === referralCode && (u.role === "partner" || u.role === "super_admin"))
      : undefined;

    const now = new Date().toISOString();
    const tenantId = generateId("ten");
    db.tenants.push({
      id: tenantId,
      name: companyName || `${firstName}'s Workspace`,
      referredByPartnerId: referringPartner?.id,
      createdAt: now,
      dataRetentionDays: 365,
    });

    const user = {
      id: generateId("usr"),
      tenantId,
      firstName,
      lastName,
      email,
      passwordHash: hashPassword(password),
      role,
      createdAt: now,
    };
    db.users.push(user);

    appendAuditLog(db, {
      tenantId,
      userId: user.id,
      userEmail: user.email,
      action: "account.registered",
      details: `Registered ${role} account for ${email}`,
    });

    await writeDbAsync(db);
    await setSessionCookie(user.id);

    return NextResponse.json({ user: sanitizeUser(user) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
