import { MessagingChannel } from "./types";

export interface ChatbotHistoryItem {
  role: "customer" | "assistant";
  text: string;
}

export interface ChatbotReplyInput {
  tenantId: string;
  tenantName?: string;
  storeDomain?: string;
  channel: MessagingChannel;
  senderId: string;
  senderName: string;
  incomingMessage: string;
  history?: ChatbotHistoryItem[];
}

export interface ChatbotReplyResult {
  reply: string | null;
  provider: "webhook" | "openai" | "anthropic" | "gemini" | "local";
}

/**
 * Returns true if an external LLM or custom chatbot webhook is configured in .env.
 */
export function isChatbotEnabled(): boolean {
  if (process.env.CHATBOT_WEBHOOK_URL?.trim()) return true;
  const provider = (process.env.AI_PROVIDER || "local").toLowerCase();
  if (provider === "openai" && process.env.OPENAI_API_KEY?.trim()) return true;
  if (provider === "anthropic" && process.env.ANTHROPIC_API_KEY?.trim()) return true;
  if (provider === "gemini" && process.env.GEMINI_API_KEY?.trim()) return true;
  return false;
}

function buildSystemPrompt(input: ChatbotReplyInput): string {
  const store = input.tenantName || "our store";
  const site = input.storeDomain ? ` (${input.storeDomain})` : "";
  return `You are a helpful, concise e-commerce customer support & sales assistant for ${store}${site}. Reply clearly in 1-3 short sentences on ${input.channel}.`;
}

function localFallbackReply(input: ChatbotReplyInput): string {
  const q = input.incomingMessage.toLowerCase();
  const prefix = input.tenantName ? `[${input.tenantName}] ` : "";
  if (q.includes("ship") || q.includes("deliver") || q.includes("track")) {
    return `${prefix}Orders are tracked automatically. Share your order number and our team will send your latest tracking link.`;
  }
  if (q.includes("return") || q.includes("refund")) {
    return `${prefix}You can request a return or exchange within 14 days of delivery. Reply with your order ID and we will help right away.`;
  }
  if (q.includes("price") || q.includes("discount") || q.includes("coupon")) {
    return `${prefix}Let us know which item you're interested in and we'll share current pricing and any active offers!`;
  }
  return `${prefix}Thanks for reaching out, ${input.senderName || "there"}! How can we help you with your order or products today?`;
}

/**
 * Unified LLM / Chatbot reply engine.
 * Supports:
 * 1. Custom Chatbot Webhook (CHATBOT_WEBHOOK_URL)
 * 2. OpenAI (AI_PROVIDER=openai + OPENAI_API_KEY)
 * 3. Anthropic (AI_PROVIDER=anthropic + ANTHROPIC_API_KEY)
 * 4. Google Gemini (AI_PROVIDER=gemini + GEMINI_API_KEY)
 * 5. Local deterministic fallback (for Inbox drafts or when allowLocalFallback=true)
 */
export async function generateChatbotReply(
  input: ChatbotReplyInput,
  options: { allowLocalFallback?: boolean } = {}
): Promise<ChatbotReplyResult> {
  const webhookUrl = process.env.CHATBOT_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const secret = process.env.CHATBOT_WEBHOOK_SECRET?.trim();
      if (secret) headers["x-chatbot-secret"] = secret;

      const res = await fetch(webhookUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(input),
      });
      if (res.ok) {
        const data = await res.json();
        const text = String(data?.reply || data?.message || "").trim();
        if (text) return { reply: text, provider: "webhook" };
      }
    } catch {
      // Fall through cleanly
    }
  }

  const provider = (process.env.AI_PROVIDER || "local").toLowerCase();
  const sysPrompt = buildSystemPrompt(input);
  const history = (input.history || []).slice(-10);

  if (provider === "openai" && process.env.OPENAI_API_KEY?.trim()) {
    try {
      const messages = [
        { role: "system", content: sysPrompt },
        ...history.map((h) => ({
          role: h.role === "customer" ? "user" : "assistant",
          content: h.text,
        })),
        { role: "user", content: input.incomingMessage },
      ];
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
          messages,
          temperature: 0.4,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = String(data?.choices?.[0]?.message?.content || "").trim();
        if (text) return { reply: text, provider: "openai" };
      }
    } catch {
      // Fall through cleanly
    }
  }

  if (provider === "anthropic" && process.env.ANTHROPIC_API_KEY?.trim()) {
    try {
      const messages = [
        ...history.map((h) => ({
          role: h.role === "customer" ? "user" : "assistant",
          content: h.text,
        })),
        { role: "user", content: input.incomingMessage },
      ];
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": process.env.ANTHROPIC_API_KEY.trim(),
          "anthropic-version": "2023-06-01",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.ANTHROPIC_MODEL?.trim() || "claude-3-5-haiku-latest",
          max_tokens: 300,
          system: sysPrompt,
          messages,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = String(data?.content?.[0]?.text || "").trim();
        if (text) return { reply: text, provider: "anthropic" };
      }
    } catch {
      // Fall through cleanly
    }
  }

  if (provider === "gemini" && process.env.GEMINI_API_KEY?.trim()) {
    try {
      const transcript = history
        .map((h) => `${h.role === "customer" ? "Customer" : "Assistant"}: ${h.text}`)
        .join("\n");
      const prompt = `${sysPrompt}\n\n${transcript ? `Conversation:\n${transcript}\n` : ""}Customer: ${
        input.incomingMessage
      }\nAssistant:`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          process.env.GEMINI_API_KEY.trim()
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
        if (text) return { reply: text, provider: "gemini" };
      }
    } catch {
      // Fall through cleanly
    }
  }

  if (options.allowLocalFallback) {
    return { reply: localFallbackReply(input), provider: "local" };
  }

  return { reply: null, provider: "local" };
}
