import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateChatbotReply } from "@/lib/chatbot";
import { generateId, readDbAsync, writeDbAsync } from "@/lib/db";
import { sendChannelMessage } from "@/lib/metaMessaging";
import { ConversationMessage, MessagingChannel } from "@/lib/types";

interface ConversationThread {
  key: string;
  channel: MessagingChannel;
  senderId: string;
  senderName: string;
  customerId?: string;
  lastMessage: string;
  lastAt: string;
  messages: ConversationMessage[];
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await readDbAsync();
  const tid = user.tenantId;
  const map = new Map<string, ConversationThread>();

  function ensureThread(
    channel: MessagingChannel,
    senderId: string,
    senderName: string,
    customerId?: string,
    fallbackAt?: string
  ) {
    const key = `${channel}:${senderId}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        channel,
        senderId,
        senderName,
        customerId,
        lastMessage: "",
        lastAt: fallbackAt || new Date(0).toISOString(),
        messages: [],
      });
    }
    return map.get(key)!;
  }

  // 1. Seed threads from existing CRM customers with Messenger/IG/WhatsApp IDs
  for (const c of db.customers.filter((c) => c.tenantId === tid)) {
    const fullName = `${c.firstName} ${c.lastName}`.trim() || "Customer";
    if (c.messengerId) ensureThread("messenger", c.messengerId, fullName, c.id, c.createdAt);
    if (c.instagramId) ensureThread("instagram", c.instagramId, fullName, c.id, c.createdAt);
    if (c.phone) ensureThread("whatsapp", c.phone, fullName, c.id, c.createdAt);
  }

  // 2. Include all recorded ConversationMessages
  for (const m of db.messages.filter((m) => m.tenantId === tid)) {
    const thread = ensureThread(m.channel, m.senderId, m.senderName, m.customerId, m.createdAt);
    thread.messages.push(m);
    if (m.createdAt >= thread.lastAt) {
      thread.lastAt = m.createdAt;
      thread.lastMessage = m.body;
    }
  }

  // 3. Sort messages chronologically inside each thread, and threads newest-first
  const threads = Array.from(map.values())
    .map((t) => {
      t.messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      return t;
    })
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));

  return NextResponse.json({ threads });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const db = await readDbAsync();

    // LLM-ready reply draft hook (uses configured LLM/chatbot or local fallback)
    if (body.action === "suggest_reply") {
      const tenant = db.tenants.find((t) => t.id === user.tenantId);
      const store = db.stores.find((s) => s.tenantId === user.tenantId);
      const channel = (body.channel || "messenger") as MessagingChannel;
      const senderId = String(body.senderId || "");
      const history = senderId
        ? db.messages
            .filter((m) => m.tenantId === user.tenantId && m.channel === channel && m.senderId === senderId)
            .slice(-10)
            .map((m) => ({
              role: (m.direction === "inbound" ? "customer" : "assistant") as "customer" | "assistant",
              text: m.body,
            }))
        : [];

      const result = await generateChatbotReply(
        {
          tenantId: user.tenantId,
          tenantName: tenant?.name,
          storeDomain: store?.domain,
          channel,
          senderId: senderId || "draft",
          senderName: String(body.senderName || "Customer"),
          incomingMessage: String(body.lastMessage || "Hello"),
          history,
        },
        { allowLocalFallback: true }
      );
      return NextResponse.json({ draft: result.reply, provider: result.provider });
    }

    const channel = String(body.channel || "messenger") as MessagingChannel;
    const senderId = String(body.senderId || "").trim();
    const text = String(body.body || "").trim();
    const senderName = String(body.senderName || senderId).trim();

    if (!senderId || !text) {
      return NextResponse.json(
        { error: "Recipient ID and reply message are required." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const sendRes = await sendChannelMessage(channel, senderId, text);
    const status = sendRes.ok ? "sent" : "failed";

    const customer = db.customers.find(
      (c) =>
        c.tenantId === user.tenantId &&
        (c.messengerId === senderId || c.instagramId === senderId || c.phone === senderId)
    );

    const msg: ConversationMessage = {
      id: generateId("cmsg"),
      tenantId: user.tenantId,
      customerId: customer?.id,
      channel,
      senderId,
      senderName: customer ? `${customer.firstName} ${customer.lastName}`.trim() : senderName,
      direction: "outbound",
      body: text,
      status,
      replySource: body.replySource === "llm" ? "llm" : "manual",
      error: sendRes.error,
      createdAt: now,
    };
    db.messages.push(msg);

    db.messageJobs.unshift({
      id: generateId("msg"),
      tenantId: user.tenantId,
      customerId: customer?.id,
      channel,
      recipientPhone: senderId,
      moduleSlug: "inbox-reply",
      body: text,
      status: sendRes.ok ? "sent" : sendRes.skipped ? "queued" : "failed",
      attempts: 1,
      maxAttempts: 3,
      attributedRevenue: 0,
      lastError: sendRes.error,
      createdAt: now,
      updatedAt: now,
    });

    await writeDbAsync(db);
    return NextResponse.json({ message: msg, sendResult: sendRes }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to send reply." }, { status: 400 });
  }
}
