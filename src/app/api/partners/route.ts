import { NextResponse } from "next/server";
import { generateId, readDbAsync, writeDbAsync } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const company = String(body.company || "").trim();
    const website = String(body.website || "").trim();
    const clientCount = String(body.clientCount || "").trim();
    const notes = String(body.notes || "").trim();

    if (!name || !email || !company) {
      return NextResponse.json(
        { error: "Name, email, and company are required." },
        { status: 400 }
      );
    }

    const db = await readDbAsync();
    const application = {
      id: generateId("prt"),
      name,
      email,
      company,
      website,
      clientCount,
      notes,
      status: "pending" as const,
      createdAt: new Date().toISOString(),
    };
    db.partnerApplications.unshift(application);
    await writeDbAsync(db);

    return NextResponse.json({ ok: true, id: application.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
