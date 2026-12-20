export interface WhatsAppSendResult {
  ok: boolean;
  messageId?: string;
  error?: string;
  skipped?: boolean;
}

export function isWhatsAppConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_ACCESS_TOKEN?.trim() &&
      process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()
  );
}

/**
 * Sends a text message via the official Meta WhatsApp Cloud API.
 */
export async function sendWhatsAppTextMessage(
  toPhone: string,
  text: string
): Promise<WhatsAppSendResult> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const version = process.env.WHATSAPP_API_VERSION?.trim() || "v21.0";

  if (!token || !phoneNumberId) {
    return { ok: false, skipped: true, error: "WhatsApp Cloud API credentials not configured." };
  }

  const normalizedTo = toPhone.replace(/[^0-9]/g, "");
  if (!normalizedTo) {
    return { ok: false, error: "Invalid recipient phone number." };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: normalizedTo,
        type: "text",
        text: { body: text },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return {
        ok: false,
        error: data?.error?.message || `Meta API HTTP ${res.status}`,
      };
    }

    return {
      ok: true,
      messageId: data?.messages?.[0]?.id,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error calling Meta Cloud API",
    };
  }
}
