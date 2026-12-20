import { NextResponse } from "next/server";
import { appendAuditLog, readDbAsync, writeDbAsync } from "@/lib/db";
import { sanitizeUser, setSessionCookie, verifyPassword } from "@/lib/auth";
import { checkRateLimit, getClientKey } from "@/lib/rateLimit";

export async function POST(req: Request) {
  if (!checkRateLimit(getClientKey(req, "login"), 20, 60_000)) {
    return NextResponse.json({ error: "Too many login attempts. Please wait a minute." }, { status: 429 });
  }
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const db = await readDbAsync();
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    appendAuditLog(db, {
      tenantId: user.tenantId,
      userId: user.id,
      userEmail: user.email,
      action: "account.login",
      details: `Signed in from web dashboard`,
    });
    await writeDbAsync(db);

    await setSessionCookie(user.id);
    return NextResponse.json({ user: sanitizeUser(user) });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
