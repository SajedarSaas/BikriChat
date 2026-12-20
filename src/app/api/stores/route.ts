import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { appendAuditLog, generateId, generateSecret, readDbAsync, writeDbAsync } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDbAsync();
  const stores = db.stores.filter((s) => s.tenantId === user.tenantId);
  return NextResponse.json({ stores });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const domain = String(body.domain || "").trim();
    const currency = String(body.currency || "USD").trim().toUpperCase();
    const timezone = String(body.timezone || "UTC").trim();
    const whatsappNumber = String(body.whatsappNumber || "").trim();
    const keepExistingWhatsappApp = Boolean(body.keepExistingWhatsappApp);

    if (!name || !domain) {
      return NextResponse.json({ error: "Store name and domain are required." }, { status: 400 });
    }

    const db = await readDbAsync();
    const store = {
      id: generateId("str"),
      tenantId: user.tenantId,
      name,
      domain,
      currency,
      timezone,
      webhookSecret: generateSecret("whsec"),
      apiKey: generateSecret("bk_live"),
      whatsappNumber: whatsappNumber || undefined,
      keepExistingWhatsappApp,
      createdAt: new Date().toISOString(),
    };
    db.stores.unshift(store);
    appendAuditLog(db, {
      tenantId: user.tenantId,
      userId: user.id,
      userEmail: user.email,
      action: "store.created",
      details: `Connected store ${name} (${domain})`,
    });
    await writeDbAsync(db);

    return NextResponse.json({ store }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing store id" }, { status: 400 });

  const db = await readDbAsync();
  const before = db.stores.length;
  db.stores = db.stores.filter((s) => !(s.id === id && s.tenantId === user.tenantId));
  if (db.stores.length === before) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  appendAuditLog(db, {
    tenantId: user.tenantId,
    userId: user.id,
    userEmail: user.email,
    action: "store.deleted",
    details: `Removed store ${id}`,
  });
  await writeDbAsync(db);
  return NextResponse.json({ ok: true });
}
