import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { parseSegmentWithGemini } from "@/lib/ai";
import {
  evaluateSegment,
  generateId,
  readDbAsync,
  writeDbAsync,
} from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await readDbAsync();
  const customers = db.customers.filter((c) => c.tenantId === user.tenantId);
  const segments = db.segments
    .filter((s) => s.tenantId === user.tenantId)
    .map((seg) => ({
      ...seg,
      matchCount: evaluateSegment(customers, seg.rules).length,
    }));

  return NextResponse.json({ segments });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const naturalLanguageQuery = String(body.naturalLanguageQuery || "").trim();

    if (!name && !naturalLanguageQuery) {
      return NextResponse.json(
        { error: "Provide a segment name or natural-language audience sentence." },
        { status: 400 }
      );
    }

    const rules = Array.isArray(body.rules) && body.rules.length > 0
      ? body.rules
      : await parseSegmentWithGemini(naturalLanguageQuery || name);

    const db = await readDbAsync();
    const segment = {
      id: generateId("seg"),
      tenantId: user.tenantId,
      name: name || naturalLanguageQuery.slice(0, 48),
      naturalLanguageQuery: naturalLanguageQuery || undefined,
      rules,
      createdAt: new Date().toISOString(),
    };
    db.segments.unshift(segment);
    await writeDbAsync(db);

    const customers = db.customers.filter((c) => c.tenantId === user.tenantId);
    return NextResponse.json(
      { segment: { ...segment, matchCount: evaluateSegment(customers, rules).length } },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to create segment." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const db = await readDbAsync();
  db.segments = db.segments.filter((s) => !(s.id === id && s.tenantId === user.tenantId));
  await writeDbAsync(db);
  return NextResponse.json({ ok: true });
}
