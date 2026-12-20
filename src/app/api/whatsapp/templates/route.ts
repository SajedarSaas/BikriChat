import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { appendAuditLog, generateId, readDbAsync, writeDbAsync } from "@/lib/db";
import { LocaleCode } from "@/lib/types";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDbAsync();
  const templates = db.templates.filter((t) => t.tenantId === user.tenantId);
  return NextResponse.json({ templates });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const bodyText = String(body.body || "").trim();
    if (!name || !bodyText) {
      return NextResponse.json({ error: "Template name and body are required." }, { status: 400 });
    }

    const db = await readDbAsync();
    const now = new Date().toISOString();
    const template = {
      id: generateId("tpl"),
      tenantId: user.tenantId,
      name,
      category: (body.category || "marketing") as "marketing" | "utility" | "authentication",
      language: (body.language || "en") as LocaleCode,
      headerImageUrl: body.headerImageUrl ? String(body.headerImageUrl).trim() : undefined,
      body: bodyText,
      urlButtonLabel: body.urlButtonLabel ? String(body.urlButtonLabel).trim() : undefined,
      urlButtonLink: body.urlButtonLink ? String(body.urlButtonLink).trim() : undefined,
      quickReplies: Array.isArray(body.quickReplies)
        ? body.quickReplies.map(String).filter(Boolean)
        : String(body.quickReplies || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
      status: body.submitForApproval ? ("pending_approval" as const) : ("draft" as const),
      createdAt: now,
      updatedAt: now,
    };

    db.templates.unshift(template);
    appendAuditLog(db, {
      tenantId: user.tenantId,
      userId: user.id,
      userEmail: user.email,
      action: "template.created",
      details: `Created template "${name}" (${template.status})`,
    });
    await writeDbAsync(db);

    return NextResponse.json({ template }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid template payload." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const db = await readDbAsync();
  db.templates = db.templates.filter((t) => !(t.id === id && t.tenantId === user.tenantId));
  await writeDbAsync(db);
  return NextResponse.json({ ok: true });
}
