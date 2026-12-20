import { NextResponse } from "next/server";
import { generateId, readDbAsync, writeDbAsync } from "@/lib/db";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const storeId = String(body.storeId || "");
    const widgetId = String(body.widgetId || "");
    const eventType = String(body.eventType || "impression");

    const db = await readDbAsync();
    const store = db.stores.find((s) => s.id === storeId);
    if (!store) {
      return NextResponse.json({ error: "Unknown store" }, { status: 404, headers: CORS_HEADERS });
    }

    const widget = db.widgets.find((w) => w.id === widgetId && w.tenantId === store.tenantId);
    if (widget) {
      if (eventType === "impression") widget.metrics.impressions += 1;
      if (eventType === "click") widget.metrics.clicks += 1;
      if (eventType === "conversion") widget.metrics.conversions += 1;
    }

    // If lead capture or spin-to-win submitted email/phone, store in CRM + consent log
    if (eventType === "lead_capture" && (body.email || body.phone)) {
      const now = new Date().toISOString();
      if (widget) widget.metrics.conversions += 1;
      db.customers.unshift({
        id: generateId("cus"),
        tenantId: store.tenantId,
        storeId: store.id,
        firstName: String(body.name || "Store Visitor"),
        lastName: "",
        email: String(body.email || "").toLowerCase(),
        phone: String(body.phone || ""),
        whatsappConsent: Boolean(body.phone),
        emailConsent: Boolean(body.email),
        consentUpdatedAt: now,
        orders: [],
        tags: ["widget-lead"],
        createdAt: now,
      });
      db.consentLogs.unshift({
        id: generateId("cns"),
        tenantId: store.tenantId,
        identifier: String(body.phone || body.email),
        channel: body.phone ? "whatsapp" : "email",
        status: "opted_in",
        source: "lead_capture",
        evidence: `Submitted via on-site widget ${widget?.widgetSlug || widgetId}`,
        createdAt: now,
      });
    }

    // If exit-intent survey submitted a response
    if (eventType === "survey_response" && body.choice) {
      if (widget) widget.metrics.conversions += 1;
      db.surveyResponses.unshift({
        id: generateId("srv"),
        tenantId: store.tenantId,
        storeId: store.id,
        widgetId,
        choice: String(body.choice).trim(),
        comment: body.comment ? String(body.comment).trim() : undefined,
        createdAt: new Date().toISOString(),
      });
    }

    await writeDbAsync(db);
    return NextResponse.json({ ok: true }, { headers: CORS_HEADERS });
  } catch {
    return NextResponse.json({ error: "Invalid event" }, { status: 400, headers: CORS_HEADERS });
  }
}
