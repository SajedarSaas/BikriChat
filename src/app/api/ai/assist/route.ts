import { NextResponse } from "next/server";
import { askGeminiAssistant } from "@/lib/ai";
import { checkRateLimit, getClientKey } from "@/lib/rateLimit";

export async function POST(req: Request) {
  if (!checkRateLimit(getClientKey(req, "ai-assist"), 20, 60_000)) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const query = String(body.query || "").trim();
    const storeContext = body.storeContext ? String(body.storeContext) : undefined;

    if (!query) {
      return NextResponse.json({ error: "Query is required." }, { status: 400 });
    }

    const reply = await askGeminiAssistant(query, storeContext);
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
