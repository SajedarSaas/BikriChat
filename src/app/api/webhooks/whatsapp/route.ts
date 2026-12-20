import { NextResponse } from "next/server";
import { generateId, readDbAsync, writeDbAsync } from "@/lib/db";
import { sendWhatsAppTextMessage } from "@/lib/whatsapp";

/**
 * Meta WhatsApp Cloud API Webhook Verification (GET)
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN?.trim();
  if (mode === "subscribe" && verifyToken && token === verifyToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

/**
 * Meta WhatsApp Cloud API Webhook Receiver (POST)
 * Handles inbound messages (opt-out keywords + Chat Flows) and delivery/read status updates.
 */
export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const entries = Array.isArray(payload?.entry) ? payload.entry : [];
    const db = await readDbAsync();
    const now = new Date().toISOString();

    for (const entry of entries) {
      const changes = Array.isArray(entry?.changes) ? entry.changes : [];
      for (const change of changes) {
        const value = change?.value;
        if (!value) continue;

        // 1. Delivery / Read Statuses
        const statuses = Array.isArray(value.statuses) ? value.statuses : [];
        for (const st of statuses) {
          const recipient = String(st.recipient_id || "");
          const statusVal = String(st.status || "");
          const job = db.messageJobs.find(
            (j) => j.recipientPhone.replace(/[^0-9]/g, "") === recipient
          );
          if (job && ["sent", "delivered", "read", "failed"].includes(statusVal)) {
            job.status = statusVal as "sent" | "delivered" | "read" | "failed";
            job.updatedAt = now;
          }
        }

        // 2. Inbound Messages
        const messages = Array.isArray(value.messages) ? value.messages : [];
        for (const msg of messages) {
          const fromPhone = String(msg.from || "").trim();
          const textBody = String(msg?.text?.body || "").trim();
          const upper = textBody.toUpperCase();

          if (["STOP", "UNSUBSCRIBE", "CANCEL", "OPTOUT"].includes(upper)) {
            for (const c of db.customers) {
              if (c.phone.replace(/[^0-9]/g, "") === fromPhone.replace(/[^0-9]/g, "")) {
                c.whatsappConsent = false;
                c.consentUpdatedAt = now;
              }
            }
            db.consentLogs.unshift({
              id: generateId("cns"),
              identifier: `+${fromPhone}`,
              channel: "whatsapp",
              status: "opted_out",
              source: "keyword",
              evidence: `Meta WhatsApp inbound keyword "${upper}"`,
              createdAt: now,
            });
            continue;
          }

          // Evaluate enabled Chat Flows across tenants
          const chatFlows = db.whatsappModules.filter(
            (m) => m.moduleSlug === "chat-flows" && m.enabled && m.chatFlowRules?.length
          );
          for (const flow of chatFlows) {
            const matched = flow.chatFlowRules?.find((r) =>
              textBody.toLowerCase().includes(r.keyword.toLowerCase())
            );
            if (matched) {
              const sendRes = await sendWhatsAppTextMessage(fromPhone, matched.reply);
              db.messageJobs.unshift({
                id: generateId("msg"),
                tenantId: flow.tenantId,
                recipientPhone: `+${fromPhone}`,
                moduleSlug: "chat-flows",
                body: matched.reply,
                status: sendRes.ok ? "sent" : "failed",
                attempts: 1,
                maxAttempts: 3,
                attributedRevenue: 0,
                lastError: sendRes.error,
                createdAt: now,
                updatedAt: now,
              });
              break;
            }
          }
        }
      }
    }

    await writeDbAsync(db);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }
}
