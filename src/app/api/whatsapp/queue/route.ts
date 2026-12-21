import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { evaluateSegment, generateId, readDbAsync, writeDbAsync } from "@/lib/db";
import {
  CHANNEL_PRIORITY,
  getConfiguredChannels,
  sendChannelMessage,
} from "@/lib/metaMessaging";
import { Customer, MessagingChannel } from "@/lib/types";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDbAsync();
  const jobs = db.messageJobs.filter((j) => j.tenantId === user.tenantId);
  return NextResponse.json({ jobs, channels: getConfiguredChannels() });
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
    const requestedChannel = String(body.channel || "auto") as "auto" | MessagingChannel;
    const messageBody = String(body.body || "").trim();
    if (!messageBody) {
      return NextResponse.json({ error: "Message content is required." }, { status: 400 });
    }

    const tenantCustomers = db.customers.filter((c) => c.tenantId === user.tenantId);
    let recipients: Customer[] = [];

    if (body.recipientPhone) {
      const targetId = String(body.recipientPhone).trim();
      const matched = tenantCustomers.find(
        (c) =>
          c.phone === targetId ||
          c.messengerId === targetId ||
          c.instagramId === targetId
      );
      recipients = [
        matched || {
          id: "manual",
          tenantId: user.tenantId,
          firstName: "Customer",
          lastName: "",
          email: "",
          phone: requestedChannel === "whatsapp" ? targetId : "",
          messengerId: requestedChannel === "messenger" || requestedChannel === "auto" ? targetId : undefined,
          instagramId: requestedChannel === "instagram" ? targetId : undefined,
          messengerConsent: true,
          instagramConsent: true,
          whatsappConsent: true,
          emailConsent: false,
          consentUpdatedAt: now,
          orders: [],
          tags: [],
          createdAt: now,
        },
      ];
    } else {
      recipients = tenantCustomers.filter((c) => {
        if (requestedChannel === "messenger") return Boolean(c.messengerId && c.messengerConsent !== false);
        if (requestedChannel === "instagram") return Boolean(c.instagramId && c.instagramConsent !== false);
        if (requestedChannel === "whatsapp") return Boolean(c.phone && c.whatsappConsent);
        // Priority Auto: Messenger -> Instagram -> WhatsApp
        return Boolean(
          (c.messengerId && c.messengerConsent !== false) ||
            (c.instagramId && c.instagramConsent !== false) ||
            (c.phone && c.whatsappConsent)
        );
      });
      if (body.segmentId) {
        const segment = db.segments.find(
          (s) => s.id === body.segmentId && s.tenantId === user.tenantId
        );
        if (segment) {
          recipients = evaluateSegment(recipients, segment.rules);
        }
      }
    }

    if (recipients.length === 0) {
      return NextResponse.json(
        { error: "No opted-in recipients match this channel/campaign." },
        { status: 400 }
      );
    }

    const configured = getConfiguredChannels();

    function resolveChannelAndRecipient(rec: Customer): { channel: MessagingChannel; target: string } {
      if (requestedChannel !== "auto") {
        const target =
          requestedChannel === "messenger"
            ? rec.messengerId || rec.phone
            : requestedChannel === "instagram"
            ? rec.instagramId || rec.phone
            : rec.phone;
        return { channel: requestedChannel, target };
      }
      // Priority 1: Messenger, Priority 2: Instagram, Priority 3: WhatsApp
      if (rec.messengerId && rec.messengerConsent !== false && configured.messenger) {
        return { channel: "messenger", target: rec.messengerId };
      }
      if (rec.instagramId && rec.instagramConsent !== false && configured.instagram) {
        return { channel: "instagram", target: rec.instagramId };
      }
      if (rec.phone && rec.whatsappConsent) {
        return { channel: "whatsapp", target: rec.phone };
      }
      for (const ch of CHANNEL_PRIORITY) {
        if (ch === "messenger" && rec.messengerId) return { channel: "messenger", target: rec.messengerId };
        if (ch === "instagram" && rec.instagramId) return { channel: "instagram", target: rec.instagramId };
        if (ch === "whatsapp" && rec.phone) return { channel: "whatsapp", target: rec.phone };
      }
      return { channel: "messenger", target: rec.messengerId || rec.instagramId || rec.phone };
    }

    const createdJobs = [];
    for (const rec of recipients) {
      const { channel, target } = resolveChannelAndRecipient(rec);
      const rendered = messageBody.replace(/\{\{name\}\}/gi, rec.firstName || "there");
      let status: "queued" | "sent" | "failed" = "queued";
      let lastError: string | undefined;

      if (body.sendLive !== false && target) {
        const res = await sendChannelMessage(channel, target, rendered);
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
        channel,
        recipientPhone: target,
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
