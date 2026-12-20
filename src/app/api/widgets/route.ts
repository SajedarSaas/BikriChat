import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { ONSITE_MODULES } from "@/lib/catalog";
import { appendAuditLog, generateId, readDbAsync, writeDbAsync } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDbAsync();
  const widgets = db.widgets.filter((w) => w.tenantId === user.tenantId);
  const surveyResponses = db.surveyResponses.filter((r) => r.tenantId === user.tenantId).slice(0, 50);
  return NextResponse.json({ widgets, surveyResponses });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const widgetSlug = String(body.widgetSlug || "").trim();
    const catalogItem = ONSITE_MODULES.find((m) => m.slug === widgetSlug);
    if (!catalogItem) {
      return NextResponse.json({ error: "Unknown on-site widget module." }, { status: 400 });
    }

    const db = await readDbAsync();
    const now = new Date().toISOString();
    let widget = db.widgets.find(
      (w) => w.tenantId === user.tenantId && w.widgetSlug === widgetSlug
    );

    if (!widget) {
      widget = {
        id: generateId("wdg"),
        tenantId: user.tenantId,
        storeId: body.storeId ? String(body.storeId) : undefined,
        widgetSlug,
        enabled: Boolean(body.enabled),
        theme: {
          primaryColor: String(body.theme?.primaryColor || "#16a34a"),
          backgroundColor: String(body.theme?.backgroundColor || "#ffffff"),
          textColor: String(body.theme?.textColor || "#0f172a"),
          position: body.theme?.position || "bottom-right",
        },
        targeting: {
          pagePattern: String(body.targeting?.pagePattern || "*"),
          device: body.targeting?.device || "all",
          visitorType: body.targeting?.visitorType || "all",
        },
        trigger: {
          type: body.trigger?.type || "delay",
          value: Number(body.trigger?.value ?? 3),
        },
        abTestEnabled: Boolean(body.abTestEnabled),
        variantBHeadline: body.variantBHeadline ? String(body.variantBHeadline) : undefined,
        content: {
          headline: String(body.content?.headline || catalogItem.name),
          subtext: String(body.content?.subtext || catalogItem.shortDesc),
          ctaText: String(body.content?.ctaText || "Claim Offer"),
          couponCode: body.content?.couponCode ? String(body.content.couponCode) : undefined,
          prizes: Array.isArray(body.content?.prizes) ? body.content.prizes : undefined,
          surveyOptions: Array.isArray(body.content?.surveyOptions) ? body.content.surveyOptions : undefined,
          announcements: Array.isArray(body.content?.announcements) ? body.content.announcements : undefined,
        },
        metrics: {
          impressions: 0,
          clicks: 0,
          conversions: 0,
        },
        updatedAt: now,
      };
      db.widgets.push(widget);
    } else {
      if (body.enabled !== undefined) widget.enabled = Boolean(body.enabled);
      if (body.storeId !== undefined) widget.storeId = body.storeId ? String(body.storeId) : undefined;
      if (body.theme) widget.theme = { ...widget.theme, ...body.theme };
      if (body.targeting) widget.targeting = { ...widget.targeting, ...body.targeting };
      if (body.trigger) widget.trigger = { ...widget.trigger, ...body.trigger };
      if (body.abTestEnabled !== undefined) widget.abTestEnabled = Boolean(body.abTestEnabled);
      if (body.variantBHeadline !== undefined) widget.variantBHeadline = String(body.variantBHeadline);
      if (body.content) widget.content = { ...widget.content, ...body.content };
      widget.updatedAt = now;
    }

    if (widget.enabled) {
      const existingSub = db.subscriptions.find(
        (s) => s.tenantId === user.tenantId && s.moduleSlug === widgetSlug
      );
      if (!existingSub) {
        const trialEnd = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
        db.subscriptions.unshift({
          id: generateId("sub"),
          tenantId: user.tenantId,
          moduleSlug: widgetSlug,
          moduleType: "onsite",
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
      action: "widget.updated",
      details: `${widget.enabled ? "Enabled" : "Disabled"} widget ${catalogItem.name}`,
    });

    await writeDbAsync(db);
    return NextResponse.json({ widget });
  } catch {
    return NextResponse.json({ error: "Failed to save widget." }, { status: 400 });
  }
}
