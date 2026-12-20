import { NextResponse } from "next/server";
import { generateId, readDbAsync, writeDbAsync } from "@/lib/db";

/**
 * Idempotent store & inbound WhatsApp webhook endpoint.
 * Headers: x-bikrichat-store-id, x-bikrichat-webhook-secret, x-idempotency-key
 */
export async function POST(req: Request) {
  try {
    const storeId = req.headers.get("x-bikrichat-store-id") || "";
    const secret = req.headers.get("x-bikrichat-webhook-secret") || "";
    const idempotencyKey = req.headers.get("x-idempotency-key") || "";

    const db = await readDbAsync();
    const store = db.stores.find((s) => s.id === storeId && s.webhookSecret === secret);
    if (!store) {
      return NextResponse.json({ error: "Invalid store credentials." }, { status: 401 });
    }

    if (idempotencyKey && db.processedWebhookKeys.includes(`${store.id}:${idempotencyKey}`)) {
      return NextResponse.json({ ok: true, deduplicated: true });
    }

    const payload = await req.json();
    const eventType = String(payload.event || "");
    const now = new Date().toISOString();

    if (idempotencyKey) {
      db.processedWebhookKeys.push(`${store.id}:${idempotencyKey}`);
      if (db.processedWebhookKeys.length > 5000) {
        db.processedWebhookKeys = db.processedWebhookKeys.slice(-5000);
      }
    }

    // Inbound opt-out keyword handling (STOP / UNSUBSCRIBE) + Chat Flow routing
    if (eventType === "whatsapp.inbound") {
      const phone = String(payload.phone || "").trim();
      const rawText = String(payload.text || "").trim();
      const text = rawText.toUpperCase();
      if (["STOP", "UNSUBSCRIBE", "CANCEL", "OPTOUT"].includes(text)) {
        for (const c of db.customers) {
          if (c.tenantId === store.tenantId && c.phone === phone) {
            c.whatsappConsent = false;
            c.consentUpdatedAt = now;
          }
        }
        db.consentLogs.unshift({
          id: generateId("cns"),
          tenantId: store.tenantId,
          identifier: phone,
          channel: "whatsapp",
          status: "opted_out",
          source: "keyword",
          evidence: `Inbound keyword "${text}" received via webhook`,
          createdAt: now,
        });
        await writeDbAsync(db);
        return NextResponse.json({ ok: true, optedOut: true });
      }

      // Evaluate Chat Flows rules if enabled
      const chatFlowMod = db.whatsappModules.find(
        (m) => m.tenantId === store.tenantId && m.moduleSlug === "chat-flows" && m.enabled
      );
      if (chatFlowMod && chatFlowMod.chatFlowRules?.length && phone) {
        const lower = rawText.toLowerCase();
        const matched = chatFlowMod.chatFlowRules.find((rule) =>
          lower.includes(rule.keyword.toLowerCase())
        );
        if (matched) {
          db.messageJobs.unshift({
            id: generateId("msg"),
            tenantId: store.tenantId,
            storeId: store.id,
            recipientPhone: phone,
            moduleSlug: "chat-flows",
            body: matched.reply,
            status: "queued",
            attempts: 1,
            maxAttempts: 3,
            attributedRevenue: 0,
            createdAt: now,
            updatedAt: now,
          });
          await writeDbAsync(db);
          return NextResponse.json({
            ok: true,
            routed: true,
            routeTo: matched.routeTo || "automated",
            reply: matched.reply,
          });
        }
      }
    }

    // Map store webhook events to automated WhatsApp module triggers
    const eventToModule: Record<string, string> = {
      "customer.created": "welcome-messages",
      "cart.abandoned": "cart-recovery",
      "order.created": "order-tracking",
      "order.shipped": "shipping-updates",
      "order.delivered": "surveys-reviews",
      "product.restocked": "back-in-stock-alerts",
    };

    const moduleSlug = eventToModule[eventType];
    if (moduleSlug && payload.phone) {
      const modConfig = db.whatsappModules.find(
        (m) => m.tenantId === store.tenantId && m.moduleSlug === moduleSlug && m.enabled
      );
      if (modConfig) {
        const customer = db.customers.find(
          (c) => c.tenantId === store.tenantId && c.phone === String(payload.phone)
        );
        if (!customer || customer.whatsappConsent) {
          db.messageJobs.unshift({
            id: generateId("msg"),
            tenantId: store.tenantId,
            storeId: store.id,
            customerId: customer?.id,
            recipientPhone: String(payload.phone),
            moduleSlug,
            body: `Automated ${moduleSlug} message triggered by ${eventType}`,
            status: "queued",
            attempts: 1,
            maxAttempts: 3,
            attributedRevenue: 0,
            createdAt: now,
            updatedAt: now,
          });
        }
      }
    }

    await writeDbAsync(db);
    return NextResponse.json({ ok: true, event: eventType });
  } catch {
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 400 });
  }
}
