import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDbAsync } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "partner" && user.role !== "super_admin") {
    return NextResponse.json({ error: "Partner access required." }, { status: 403 });
  }

  const db = await readDbAsync();
  const referredTenants = db.tenants
    .filter((t) => t.referredByPartnerId === user.id)
    .map((t) => {
      const stores = db.stores.filter((s) => s.tenantId === t.id).length;
      const subs = db.subscriptions.filter(
        (s) => s.tenantId === t.id && s.status === "active"
      );
      const monthlyRevenue = subs.reduce((sum, s) => sum + s.monthlyPriceUsd, 0);
      return {
        id: t.id,
        name: t.name,
        createdAt: t.createdAt,
        stores,
        activeModules: subs.length,
        monthlyRevenue,
        estimatedCommission: Number((monthlyRevenue * 0.3).toFixed(2)),
      };
    });

  const totalCommission = referredTenants.reduce((s, t) => s + t.estimatedCommission, 0);

  return NextResponse.json({
    partnerId: user.id,
    commissionRatePercent: 30,
    referredTenants,
    totalCommission: Number(totalCommission.toFixed(2)),
  });
}
