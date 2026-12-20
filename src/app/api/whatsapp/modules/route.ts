import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { WHATSAPP_MODULES } from "@/lib/catalog";
import { appendAuditLog, generateId, readDbAsync, writeDbAsync } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await readDbAsync();
  const configs = db.whatsappModules.filter((m) => m.tenantId === user.tenantId);
  return NextResponse.json({ configs });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const moduleSlug = String(body.moduleSlug || "").trim();
    const catalogItem = WHATSAPP_MODULES.find((m) => m.slug === moduleSlug);
    if (!catalogItem) {
      return NextResponse.json({ error: "Unknown WhatsApp module." }, { status: 400 });
    }

    const db = await readDbAsync();
    const now = new Date().toISOString();
    let config = db.whatsappModules.find(
      (m) => m.tenantId === user.tenantId && m.moduleSlug === moduleSlug
    );

    if (!config) {
      config = {
        id: generateId("wam"),
        tenantId: user.tenantId,
        moduleSlug,
        enabled: Boolean(body.enabled),
        delayMinutes: Number(body.delayMinutes ?? 15),
        frequencyCapPerWeek: Number(body.frequencyCapPerWeek ?? 3),
        quietHoursEnabled: body.quietHoursEnabled ?? true,
        quietHoursStart: String(body.quietHoursStart || "22:00"),
        quietHoursEnd: String(body.quietHoursEnd || "08:00"),
        templateId: body.templateId ? String(body.templateId) : undefined,
        couponCode: body.couponCode ? String(body.couponCode) : undefined,
        discountPercent: body.discountPercent ? Number(body.discountPercent) : undefined,
        chatFlowRules: Array.isArray(body.chatFlowRules) ? body.chatFlowRules : [],
        updatedAt: now,
      };
      db.whatsappModules.push(config);
    } else {
      if (body.enabled !== undefined) config.enabled = Boolean(body.enabled);
      if (body.delayMinutes !== undefined) config.delayMinutes = Number(body.delayMinutes);
      if (body.frequencyCapPerWeek !== undefined) config.frequencyCapPerWeek = Number(body.frequencyCapPerWeek);
      if (body.quietHoursEnabled !== undefined) config.quietHoursEnabled = Boolean(body.quietHoursEnabled);
      if (body.quietHoursStart !== undefined) config.quietHoursStart = String(body.quietHoursStart);
      if (body.quietHoursEnd !== undefined) config.quietHoursEnd = String(body.quietHoursEnd);
      if (body.templateId !== undefined) config.templateId = body.templateId ? String(body.templateId) : undefined;
      if (body.couponCode !== undefined) config.couponCode = body.couponCode ? String(body.couponCode) : undefined;
      if (body.discountPercent !== undefined) config.discountPercent = Number(body.discountPercent);
      if (Array.isArray(body.chatFlowRules)) config.chatFlowRules = body.chatFlowRules;
      config.updatedAt = now;
    }

    // Auto-create 14-day trial subscription if enabled for the first time
    if (config.enabled) {
      const existingSub = db.subscriptions.find(
        (s) => s.tenantId === user.tenantId && s.moduleSlug === moduleSlug
      );
      if (!existingSub) {
        const trialEnd = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
        db.subscriptions.unshift({
          id: generateId("sub"),
          tenantId: user.tenantId,
          moduleSlug,
          moduleType: "whatsapp",
          status: "trialing",
          monthlyPriceUsd: catalogItem.monthlyPriceUsd,
          trialEndsAt: trialEnd,
          createdAt: now,
        });
      }
    }

    appendAuditLog(db, {
      tenantId: user.tenantId,
      userId: user.id,
      userEmail: user.email,
      action: "whatsapp_module.updated",
      details: `${config.enabled ? "Enabled" : "Disabled"} ${catalogItem.name}`,
    });

    await writeDbAsync(db);
    return NextResponse.json({ config });
  } catch {
    return NextResponse.json({ error: "Failed to save module configuration." }, { status: 400 });
  }
}
