import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { appendAuditLog, generateId, readDbAsync, writeDbAsync } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDbAsync();
  const customers = db.customers.filter((c) => c.tenantId === user.tenantId);
  return NextResponse.json({ customers });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();

    // Support adding an order to an existing customer
    if (body.action === "add_order" && body.customerId) {
      const db = await readDbAsync();
      const customer = db.customers.find(
        (c) => c.id === body.customerId && c.tenantId === user.tenantId
      );
      if (!customer) return NextResponse.json({ error: "Customer not found" }, { status: 404 });

      const order = {
        id: generateId("ord"),
        amount: Number(body.amount || 0),
        currency: String(body.currency || "USD"),
        status: (body.status || "received") as "received" | "preparing" | "shipped" | "delivered" | "cancelled",
        trackingUrl: body.trackingUrl ? String(body.trackingUrl) : undefined,
        items: Array.isArray(body.items) ? body.items.map(String) : [String(body.itemName || "Item")],
        createdAt: new Date().toISOString(),
      };
      customer.orders.unshift(order);
      await writeDbAsync(db);
      return NextResponse.json({ customer }, { status: 201 });
    }

    const firstName = String(body.firstName || "").trim();
    const lastName = String(body.lastName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const messengerId = body.messengerId ? String(body.messengerId).trim() : undefined;
    const instagramId = body.instagramId ? String(body.instagramId).trim() : undefined;
    const birthday = body.birthday ? String(body.birthday).trim() : undefined;
    const messengerConsent = body.messengerConsent !== undefined ? Boolean(body.messengerConsent) : Boolean(messengerId);
    const instagramConsent = body.instagramConsent !== undefined ? Boolean(body.instagramConsent) : Boolean(instagramId);
    const whatsappConsent = Boolean(body.whatsappConsent);
    const emailConsent = Boolean(body.emailConsent);
    const tags = Array.isArray(body.tags)
      ? body.tags.map((t: unknown) => String(t).trim()).filter(Boolean)
      : String(body.tags || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

    if (!firstName || (!phone && !messengerId && !instagramId)) {
      return NextResponse.json(
        { error: "First name and at least one contact ID (Messenger PSID, Instagram ID, or Phone) are required." },
        { status: 400 }
      );
    }

    const db = await readDbAsync();
    const now = new Date().toISOString();
    const customer = {
      id: generateId("cus"),
      tenantId: user.tenantId,
      storeId: body.storeId ? String(body.storeId) : undefined,
      firstName,
      lastName,
      email,
      phone,
      messengerId,
      instagramId,
      birthday,
      messengerConsent,
      instagramConsent,
      whatsappConsent,
      emailConsent,
      consentUpdatedAt: now,
      orders: [],
      tags,
      createdAt: now,
    };
    db.customers.unshift(customer);

    db.consentLogs.unshift({
      id: generateId("cns"),
      tenantId: user.tenantId,
      identifier: messengerId || instagramId || phone,
      channel: messengerId ? "messenger" : instagramId ? "instagram" : "whatsapp",
      status: (messengerId ? messengerConsent : instagramId ? instagramConsent : whatsappConsent)
        ? "opted_in"
        : "opted_out",
      source: "merchant_admin",
      evidence: `Customer added by ${user.email}`,
      createdAt: now,
    });

    appendAuditLog(db, {
      tenantId: user.tenantId,
      userId: user.id,
      userEmail: user.email,
      action: "customer.created",
      details: `Added customer ${firstName} ${lastName} (${phone})`,
    });

    await writeDbAsync(db);
    return NextResponse.json({ customer }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid customer data." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing customer id" }, { status: 400 });

  const db = await readDbAsync();
  const target = db.customers.find((c) => c.id === id && c.tenantId === user.tenantId);
  if (!target) return NextResponse.json({ error: "Customer not found" }, { status: 404 });

  db.customers = db.customers.filter((c) => !(c.id === id && c.tenantId === user.tenantId));
  appendAuditLog(db, {
    tenantId: user.tenantId,
    userId: user.id,
    userEmail: user.email,
    action: "customer.deleted_gdpr",
    details: `Deleted customer profile ${target.id} (${target.phone}) per GDPR/KVKK workflow`,
  });
  await writeDbAsync(db);
  return NextResponse.json({ ok: true });
}
