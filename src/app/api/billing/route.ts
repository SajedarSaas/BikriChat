import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { ALL_SOLUTIONS } from "@/lib/catalog";
import { appendAuditLog, generateId, readDbAsync, writeDbAsync } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDbAsync();
  const subscriptions = db.subscriptions.filter((s) => s.tenantId === user.tenantId);
  const invoices = db.invoices.filter((i) => i.tenantId === user.tenantId);
  return NextResponse.json({ subscriptions, invoices });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const moduleSlug = String(body.moduleSlug || "").trim();
    const action = String(body.action || "start_trial");

    const item = ALL_SOLUTIONS.find((s) => s.slug === moduleSlug);
    if (!item) return NextResponse.json({ error: "Unknown module" }, { status: 400 });

    const db = await readDbAsync();
    const now = new Date().toISOString();
    let sub = db.subscriptions.find(
      (s) => s.tenantId === user.tenantId && s.moduleSlug === moduleSlug
    );

    if (action === "cancel" && sub) {
      sub.status = "cancelled";
      appendAuditLog(db, {
        tenantId: user.tenantId,
        userId: user.id,
        userEmail: user.email,
        action: "billing.cancelled",
        details: `Cancelled subscription for ${item.name}`,
      });
    } else if (action === "activate" && sub) {
      sub.status = "active";
      db.invoices.unshift({
        id: generateId("inv"),
        tenantId: user.tenantId,
        amountUsd: item.monthlyPriceUsd,
        status: "draft",
        description: `Monthly subscription — ${item.name}`,
        createdAt: now,
      });
      appendAuditLog(db, {
        tenantId: user.tenantId,
        userId: user.id,
        userEmail: user.email,
        action: "billing.activated",
        details: `Activated ${item.name} ($${item.monthlyPriceUsd}/mo)`,
      });
    } else if (!sub) {
      sub = {
        id: generateId("sub"),
        tenantId: user.tenantId,
        moduleSlug,
        moduleType: item.category,
        status: "trialing",
        monthlyPriceUsd: item.monthlyPriceUsd,
        trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: now,
      };
      db.subscriptions.unshift(sub);
      appendAuditLog(db, {
        tenantId: user.tenantId,
        userId: user.id,
        userEmail: user.email,
        action: "billing.trial_started",
        details: `Started 14-day trial for ${item.name}`,
      });
    }

    await writeDbAsync(db);
    return NextResponse.json({ subscription: sub });
  } catch {
    return NextResponse.json({ error: "Failed to update billing." }, { status: 400 });
  }
}
