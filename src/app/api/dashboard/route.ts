import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDbAsync } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await readDbAsync();
  const tid = user.tenantId;

  const stores = db.stores.filter((s) => s.tenantId === tid);
  const customers = db.customers.filter((c) => c.tenantId === tid);
  const jobs = db.messageJobs.filter((j) => j.tenantId === tid);
  const modules = db.whatsappModules.filter((m) => m.tenantId === tid && m.enabled);
  const widgets = db.widgets.filter((w) => w.tenantId === tid && w.enabled);

  const revenueGenerated = jobs.reduce((sum, j) => sum + (j.attributedRevenue || 0), 0);
  const messagesSent = jobs.filter((j) => ["sent", "delivered", "read", "clicked"].includes(j.status)).length;
  const widgetImpressions = widgets.reduce((sum, w) => sum + (w.metrics?.impressions || 0), 0);
  const widgetConversions = widgets.reduce((sum, w) => sum + (w.metrics?.conversions || 0), 0);

  // Per-module attribution breakdown
  const attributionMap: Record<string, { moduleSlug: string; messages: number; clicks: number; revenue: number }> = {};
  for (const j of jobs) {
    if (!attributionMap[j.moduleSlug]) {
      attributionMap[j.moduleSlug] = { moduleSlug: j.moduleSlug, messages: 0, clicks: 0, revenue: 0 };
    }
    attributionMap[j.moduleSlug].messages += 1;
    if (j.status === "clicked") attributionMap[j.moduleSlug].clicks += 1;
    attributionMap[j.moduleSlug].revenue += j.attributedRevenue || 0;
  }

  return NextResponse.json({
    summary: {
      revenueGenerated,
      messagesSent,
      activeStores: stores.length,
      totalCustomers: customers.length,
      activeWhatsappModules: modules.length,
      activeWidgets: widgets.length,
      widgetImpressions,
      widgetConversions,
    },
    attribution: Object.values(attributionMap),
    recentJobs: jobs.slice(0, 10),
    stores,
  });
}
