import { MessagingChannel } from "./types";
import { isWhatsAppConfigured, sendWhatsAppTextMessage, WhatsAppSendResult } from "./whatsapp";

/**
 * Channel priority order: Facebook Messenger (#1) -> Instagram DM (#2) -> WhatsApp (#3)
 */
export const CHANNEL_PRIORITY: MessagingChannel[] = ["messenger", "instagram", "whatsapp"];

export function isMessengerConfigured(): boolean {
  return Boolean(
    process.env.MESSENGER_PAGE_ID?.trim() &&
      process.env.MESSENGER_PAGE_ACCESS_TOKEN?.trim()
  );
}

export function isInstagramConfigured(): boolean {
  return Boolean(
    process.env.INSTAGRAM_ACCOUNT_ID?.trim() &&
      process.env.INSTAGRAM_ACCESS_TOKEN?.trim()
  );
}

export function getConfiguredChannels() {
  return {
    messenger: isMessengerConfigured(),
    instagram: isInstagramConfigured(),
    whatsapp: isWhatsAppConfigured(),
    priority: CHANNEL_PRIORITY,
  };
}

/**
 * Sends a text message via Facebook Messenger Send API (Page PSID).
 */
export async function sendMessengerTextMessage(
  recipientPsid: string,
  text: string
): Promise<WhatsAppSendResult> {
  const pageId = process.env.MESSENGER_PAGE_ID?.trim();
  const token = process.env.MESSENGER_PAGE_ACCESS_TOKEN?.trim();
  const version = process.env.WHATSAPP_API_VERSION?.trim() || "v21.0";

  if (!pageId || !token) {
    return { ok: false, skipped: true, error: "Facebook Messenger credentials not configured." };
  }

  const cleanId = recipientPsid.trim();
  if (!cleanId) {
    return { ok: false, error: "Invalid Messenger recipient PSID." };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/${version}/${pageId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        recipient: { id: cleanId },
        messaging_type: "RESPONSE",
        message: { text },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return {
        ok: false,
        error: data?.error?.message || `Messenger API HTTP ${res.status}`,
      };
    }

    return { ok: true, messageId: data?.message_id };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error calling Messenger API",
    };
  }
}

/**
 * Sends a text message via Instagram Messaging API (IGSID).
 */
export async function sendInstagramTextMessage(
  recipientIgsid: string,
  text: string
): Promise<WhatsAppSendResult> {
  const igAccountId = process.env.INSTAGRAM_ACCOUNT_ID?.trim();
  const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  const version = process.env.WHATSAPP_API_VERSION?.trim() || "v21.0";

  if (!igAccountId || !token) {
    return { ok: false, skipped: true, error: "Instagram Messaging credentials not configured." };
  }

  const cleanId = recipientIgsid.trim();
  if (!cleanId) {
    return { ok: false, error: "Invalid Instagram recipient IGSID." };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/${version}/${igAccountId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        recipient: { id: cleanId },
        message: { text },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return {
        ok: false,
        error: data?.error?.message || `Instagram API HTTP ${res.status}`,
      };
    }

    return { ok: true, messageId: data?.message_id };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error calling Instagram API",
    };
  }
}

/**
 * Dispatches a message on a specific channel.
 */
export async function sendChannelMessage(
  channel: MessagingChannel,
  recipientId: string,
  text: string
): Promise<WhatsAppSendResult> {
  if (channel === "messenger") {
    return sendMessengerTextMessage(recipientId, text);
  }
  if (channel === "instagram") {
    return sendInstagramTextMessage(recipientId, text);
  }
  return sendWhatsAppTextMessage(recipientId, text);
}
