import { NextResponse } from "next/server";
import { generateChatbotReply, isChatbotEnabled } from "@/lib/chatbot";
import { generateId, readDbAsync, writeDbAsync } from "@/lib/db";
import { sendChannelMessage } from "@/lib/metaMessaging";
import { MessagingChannel } from "@/lib/types";

/**
 * Unified Meta Webhook Verification (GET) for Facebook Messenger & Instagram Messaging.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const verifyToken =
    process.env.META_WEBHOOK_VERIFY_TOKEN?.trim() ||
    process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN?.trim();

  if (mode === "subscribe" && verifyToken && token === verifyToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

/**
 * Unified Meta Webhook Receiver (POST) for Facebook Messenger (object="page") & Instagram (object="instagram").
 */
export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const obj = String(payload?.object || "");
    if (obj !== "page" && obj !== "instagram") {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const channel: MessagingChannel = obj === "instagram" ? "instagram" : "messenger";
    const entries = Array.isArray(payload?.entry) ? payload.entry : [];
    const db = await readDbAsync();
    const now = new Date().toISOString();

    for (const entry of entries) {
      const messagingEvents = Array.isArray(entry?.messaging) ? entry.messaging : [];
      for (const ev of messagingEvents) {
        const senderId = String(ev?.sender?.id || "").trim();
        if (!senderId) continue;

        // Ignore echo messages sent by our own Page/IG account
        if (ev?.message?.is_echo) continue;

        // Delivery / Read receipts
        if (ev?.delivery || ev?.read) {
          const job = db.messageJobs.find(
            (j) => j.channel === channel && j.recipientPhone === senderId
          );
          if (job) {
            job.status = ev.read ? "read" : "delivered";
            job.updatedAt = now;
          }
          continue;
        }

        const textBody = String(ev?.message?.text || "").trim();
        if (!textBody) continue;
        const upper = textBody.toUpperCase();

        // Ensure sender exists in CRM so merchants can reply/target them
        let customer = db.customers.find((c) =>
          channel === "messenger" ? c.messengerId === senderId : c.instagramId === senderId
        );
        if (!customer && db.tenants.length > 0) {
          customer = {
            id: generateId("cus"),
            tenantId: db.tenants[0].id,
            firstName: channel === "messenger" ? "Messenger User" : "Instagram User",
            lastName: senderId.slice(-4),
            email: "",
            phone: "",
            messengerId: channel === "messenger" ? senderId : undefined,
            instagramId: channel === "instagram" ? senderId : undefined,
            messengerConsent: channel === "messenger",
            instagramConsent: channel === "instagram",
            whatsappConsent: false,
            emailConsent: false,
            consentUpdatedAt: now,
            orders: [],
            tags: [channel],
            createdAt: now,
          };
          db.customers.unshift(customer);
        }

        const tenantId = customer?.tenantId || db.tenants[0]?.id || "default";
        const senderName = customer
          ? `${customer.firstName} ${customer.lastName}`.trim()
          : `${channel === "messenger" ? "Messenger User" : "Instagram User"} ${senderId.slice(-4)}`;

        // Save inbound message to Live Inbox
        db.messages.push({
          id: generateId("cmsg"),
          tenantId,
          customerId: customer?.id,
          channel,
          senderId,
          senderName,
          direction: "inbound",
          body: textBody,
          status: "received",
          createdAt: now,
        });

        // Opt-out keywords
        if (["STOP", "UNSUBSCRIBE", "CANCEL", "OPTOUT"].includes(upper)) {
          if (customer) {
            if (channel === "messenger") customer.messengerConsent = false;
            if (channel === "instagram") customer.instagramConsent = false;
            customer.consentUpdatedAt = now;
          }
          db.consentLogs.unshift({
            id: generateId("cns"),
            tenantId: customer?.tenantId,
            identifier: senderId,
            channel,
            status: "opted_out",
            source: "keyword",
            evidence: `${channel} inbound keyword "${upper}"`,
            createdAt: now,
          });
          continue;
        }

        // Evaluate enabled Chat Flows (supports comma-separated keywords and "*" catch-all)
        let handledByFlow = false;
        const chatFlows = db.whatsappModules.filter(
          (m) => m.moduleSlug === "chat-flows" && m.enabled && m.chatFlowRules?.length
        );
        for (const flow of chatFlows) {
          const lowerMsg = textBody.toLowerCase();
          const specificMatch = flow.chatFlowRules?.find((r) => {
            const kw = r.keyword.trim();
            if (!kw || kw === "*") return false;
            return kw
              .split(",")
              .map((k) => k.trim().toLowerCase())
              .filter(Boolean)
              .some((k) => lowerMsg.includes(k));
          });
          const fallbackMatch = flow.chatFlowRules?.find((r) => r.keyword.trim() === "*");
          const matched = specificMatch || fallbackMatch;
          if (matched) {
            handledByFlow = true;
            const sendRes = await sendChannelMessage(channel, senderId, matched.reply);
            db.messages.push({
              id: generateId("cmsg"),
              tenantId: flow.tenantId,
              customerId: customer?.id,
              channel,
              senderId,
              senderName,
              direction: "outbound",
              body: matched.reply,
              status: sendRes.ok ? "sent" : "failed",
              replySource: "chat_flow",
              error: sendRes.error,
              createdAt: now,
            });
            db.messageJobs.unshift({
              id: generateId("msg"),
              tenantId: flow.tenantId,
              customerId: customer?.id,
              channel,
              recipientPhone: senderId,
              moduleSlug: "chat-flows",
              body: matched.reply,
              status: sendRes.ok ? "sent" : sendRes.skipped ? "queued" : "failed",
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

        // If no Chat Flow rule matched and an external LLM / Chatbot is configured, auto-reply via LLM
        if (!handledByFlow && isChatbotEnabled()) {
          const tenant = db.tenants.find((t) => t.id === tenantId);
          const store = db.stores.find((s) => s.tenantId === tenantId);
          const history = db.messages
            .filter((m) => m.tenantId === tenantId && m.channel === channel && m.senderId === senderId)
            .slice(-11, -1)
            .map((m) => ({
              role: (m.direction === "inbound" ? "customer" : "assistant") as "customer" | "assistant",
              text: m.body,
            }));

          const aiRes = await generateChatbotReply({
            tenantId,
            tenantName: tenant?.name,
            storeDomain: store?.domain,
            channel,
            senderId,
            senderName,
            incomingMessage: textBody,
            history,
          });

          if (aiRes.reply) {
            const sendRes = await sendChannelMessage(channel, senderId, aiRes.reply);
            db.messages.push({
              id: generateId("cmsg"),
              tenantId,
              customerId: customer?.id,
              channel,
              senderId,
              senderName,
              direction: "outbound",
              body: aiRes.reply,
              status: sendRes.ok ? "sent" : "failed",
              replySource: "llm",
              error: sendRes.error,
              createdAt: now,
            });
            db.messageJobs.unshift({
              id: generateId("msg"),
              tenantId,
              customerId: customer?.id,
              channel,
              recipientPhone: senderId,
              moduleSlug: "ai-chatbot",
              body: aiRes.reply,
              status: sendRes.ok ? "sent" : sendRes.skipped ? "queued" : "failed",
              attempts: 1,
              maxAttempts: 3,
              attributedRevenue: 0,
              lastError: sendRes.error,
              createdAt: now,
              updatedAt: now,
            });
          }
        }
      }
    }

    await writeDbAsync(db);
    return NextResponse.json({ ok: true, channel });
  } catch {
    return NextResponse.json({ error: "Invalid Meta webhook payload" }, { status: 400 });
  }
}
