import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { evaluateSegment, generateId, readDbAsync, writeDbAsync } from "@/lib/db";
import { isWhatsAppConfigured, sendWhatsAppTextMessage } from "@/lib/whatsapp";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDbAsync();
  const jobs = db.messageJobs.filter((j) => j.tenantId === user.tenantId);
  return NextResponse.json({ jobs });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const db = await readDbAsync();
    const now = new Date().toISOString();

    // Support retrying a failed/dead-letter job or recording attribution
    if (body.action === "retry" && body.jobId) {
      const job = db.messageJobs.find((j) => j.id === body.jobId && j.tenantId === user.tenantId);
      if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });
      job.attempts += 1;
      job.status = "delivered";
      job.lastError = undefined;
      job.updatedAt = now;
      await writeDbAsync(db);
      return NextResponse.json({ job });
    }

    if (body.action === "attribute_revenue" && body.jobId) {
      const job = db.messageJobs.find((j) => j.id === body.jobId && j.tenantId === user.tenantId);
      if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });
      job.status = "clicked";
      job.attributedRevenue = Number(body.revenue || 0);
      job.updatedAt = now;
      await writeDbAsync(db);
      return NextResponse.json({ job });
    }

    const moduleSlug = String(body.moduleSlug || "bulk-messaging");
    const messageBody = String(body.body || "").trim();
    if (!messageBody) {
      return NextResponse.json({ error: "Message content is required." }, { status: 400 });
    }

    const tenantCustomers = db.customers.filter((c) => c.tenantId === user.tenantId);
    let recipients = tenantCustomers.filter((c) => c.whatsappConsent);

    if (body.segmentId) {
      const segment = db.segments.find(
        (s) => s.id === body.segmentId && s.tenantId === user.tenantId
      );
      if (segment) {
        recipients = evaluateSegment(recipients, segment.rules);
      }
    } else if (body.recipientPhone) {
      const phone = String(body.recipientPhone).trim();
      const matched = tenantCustomers.find((c) => c.phone === phone);
      if (matched && !matched.whatsappConsent) {
        return NextResponse.json(
          { error: "Recipient has opted out of WhatsApp communications." },
          { status: 403 }
        );
      }
      recipients = [
        matched || {
          id: "manual",
          tenantId: user.tenantId,
          firstName: "Customer",
          lastName: "",
          email: "",
          phone,
          whatsappConsent: true,
          emailConsent: false,
          consentUpdatedAt: now,
          orders: [],
          tags: [],
          createdAt: now,
        },
      ];
    }

    if (recipients.length === 0) {
      return NextResponse.json(
        { error: "No opted-in recipients match this campaign." },
        { status: 400 }
      );
    }

    const liveEnabled = isWhatsAppConfigured() && body.sendLive !== false;
    const createdJobs = [];
    for (const rec of recipients) {
      const rendered = messageBody.replace(/\{\{name\}\}/gi, rec.firstName || "there");
      let status: "queued" | "sent" | "failed" = "queued";
      let lastError: string | undefined;

      if (liveEnabled) {
        const res = await sendWhatsAppTextMessage(rec.phone, rendered);
        if (res.ok) {
          status = "sent";
        } else if (!res.skipped) {
          status = "failed";
          lastError = res.error;
        }
      }

      const job = {
        id: generateId("msg"),
        tenantId: user.tenantId,
        customerId: rec.id === "manual" ? undefined : rec.id,
        recipientPhone: rec.phone,
        moduleSlug,
        templateId: body.templateId ? String(body.templateId) : undefined,
        body: rendered,
        status,
        attempts: 1,
        maxAttempts: 3,
        attributedRevenue: 0,
        lastError,
        createdAt: now,
        updatedAt: now,
      };
      db.messageJobs.unshift(job);
      createdJobs.push(job);
    }

    await writeDbAsync(db);
    return NextResponse.json({ queuedCount: createdJobs.length, jobs: createdJobs }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to enqueue messages." }, { status: 400 });
  }
}
