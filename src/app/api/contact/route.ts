import { NextResponse } from "next/server";
import { generateId, readDbAsync, writeDbAsync } from "@/lib/db";
import { checkRateLimit, getClientKey } from "@/lib/rateLimit";

export async function POST(req: Request) {
  if (!checkRateLimit(getClientKey(req, "contact"), 10, 60_000)) {
    return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  }
  try {
    const body = await req.json();
    const firstName = String(body.firstName || "").trim();
    const lastName = String(body.lastName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phoneCountryCode = String(body.phoneCountryCode || "+1").trim();
    const phone = String(body.phone || "").trim();
    const website = String(body.website || "").trim();
    const company = String(body.company || "").trim();
    const referralSource = String(body.referralSource || "").trim();
    const message = String(body.message || "").trim();
    const privacyAccepted = Boolean(body.privacyAccepted);
    const marketingConsent = Boolean(body.marketingConsent);

    if (!firstName || !lastName || !email || !phone || !message) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }
    if (!privacyAccepted) {
      return NextResponse.json(
        { error: "You must acknowledge the Privacy Notice to submit." },
        { status: 400 }
      );
    }

    const db = await readDbAsync();
    const now = new Date().toISOString();
    const submission = {
      id: generateId("cnt"),
      firstName,
      lastName,
      email,
      phoneCountryCode,
      phone,
      website,
      company,
      referralSource,
      message,
      privacyAccepted,
      marketingConsent,
      createdAt: now,
    };
    db.contactSubmissions.unshift(submission);

    if (marketingConsent) {
      db.consentLogs.unshift({
        id: generateId("cns"),
        identifier: email,
        channel: "all",
        status: "opted_in",
        source: "contact_form",
        evidence: "Optional marketing consent checkbox checked on public contact form",
        createdAt: now,
      });
    }

    await writeDbAsync(db);
    return NextResponse.json({ ok: true, id: submission.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid contact submission." }, { status: 400 });
  }
}
