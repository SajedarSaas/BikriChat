import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDbAsync, writeDbAsync } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "super_admin") {
    return NextResponse.json({ error: "Super-admin access required." }, { status: 403 });
  }

  const db = await readDbAsync();
  return NextResponse.json({
    tenants: db.tenants,
    templates: db.templates,
    partnerApplications: db.partnerApplications,
    contactSubmissions: db.contactSubmissions,
    totalUsers: db.users.length,
    totalStores: db.stores.length,
    totalJobs: db.messageJobs.length,
  });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "super_admin") {
    return NextResponse.json({ error: "Super-admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const db = await readDbAsync();

    if (body.type === "template" && body.id && body.status) {
      const tpl = db.templates.find((t) => t.id === body.id);
      if (tpl) {
        tpl.status = body.status;
        tpl.updatedAt = new Date().toISOString();
      }
    }

    if (body.type === "partner" && body.id && body.status) {
      const app = db.partnerApplications.find((p) => p.id === body.id);
      if (app) {
        app.status = body.status;
      }
    }

    await writeDbAsync(db);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Update failed." }, { status: 400 });
  }
}
