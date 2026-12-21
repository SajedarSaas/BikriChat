import { NextResponse } from "next/server";
import { generateId, readDbAsync, writeDbAsync } from "@/lib/db";
import { checkRateLimit, getClientKey } from "@/lib/rateLimit";

export async function POST(req: Request) {
  if (!checkRateLimit(getClientKey(req, "unsubscribe"), 20, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }
  try {
    const body = await req.json();
    const identifier = String(body.identifier || "").trim();
    const channel = (body.channel || "messenger") as
      | "messenger"
      | "instagram"
      | "whatsapp"
      | "email"
      | "sms"
      | "all";
    const status = (body.status || "opted_out") as "opted_in" | "opted_out";

    if (!identifier) {
      return NextResponse.json({ error: "Phone, email, or Messenger/IG ID is required." }, { status: 400 });
    }

    const db = await readDbAsync();
    const now = new Date().toISOString();
    const normalized = identifier.toLowerCase();

    // Update any matching customer records across tenants
    for (const c of db.customers) {
      if (
        c.email.toLowerCase() === normalized ||
        c.phone.replace(/\s+/g, "") === identifier.replace(/\s+/g, "") ||
        c.messengerId === identifier ||
        c.instagramId === identifier
      ) {
        if (channel === "messenger" || channel === "all") {
          c.messengerConsent = status === "opted_in";
        }
        if (channel === "instagram" || channel === "all") {
          c.instagramConsent = status === "opted_in";
        }
        if (channel === "whatsapp" || channel === "all") {
          c.whatsappConsent = status === "opted_in";
        }
        if (channel === "email" || channel === "all") {
          c.emailConsent = status === "opted_in";
        }
        c.consentUpdatedAt = now;
      }
    }

    const record = {
      id: generateId("cns"),
      identifier,
      channel,
      status,
      source: "unsubscribe_page" as const,
      evidence: `Self-service preference updated via /unsubscribe (${channel}: ${status})`,
      createdAt: now,
    };
    db.consentLogs.unshift(record);
    await writeDbAsync(db);

    return NextResponse.json({ ok: true, record }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to update preferences." }, { status: 400 });
  }
}
