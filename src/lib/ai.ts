import { parseNaturalLanguageSegment } from "./db";
import { SegmentRule } from "./types";

/**
 * Converts a natural-language audience sentence into structured SegmentRule[] locally.
 */
export async function parseSegmentWithGemini(sentence: string): Promise<SegmentRule[]> {
  return parseNaturalLanguageSegment(sentence);
}

/**
 * Generates a deterministic e-commerce assistant reply locally.
 */
export async function askGeminiAssistant(query: string, storeContext?: string): Promise<string> {
  const q = query.toLowerCase();
  const prefix = storeContext ? `[${storeContext}] ` : "";
  if (q.includes("ship") || q.includes("deliver") || q.includes("track")) {
    return `${prefix}Orders are tracked automatically via WhatsApp Shipping Updates. Share your order number to check its latest status.`;
  }
  if (q.includes("return") || q.includes("refund")) {
    return `${prefix}You can request a return or exchange within 14 days of delivery. Reply with your order ID and our team will assist you.`;
  }
  if (q.includes("discount") || q.includes("coupon") || q.includes("offer")) {
    return `${prefix}Check our active store promotions or spin the welcome wheel on-site to unlock an instant discount code.`;
  }
  return `${prefix}Thanks for your question about "${query.slice(0, 60)}". Our store team or automated WhatsApp assistant can help you pick the right item.`;
}
