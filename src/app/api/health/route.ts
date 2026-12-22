import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { isChatbotEnabled } from "@/lib/chatbot";
import { getConfiguredChannels } from "@/lib/metaMessaging";

export async function GET() {
  let postgres = "not_configured";
  const dbUrl = process.env.DATABASE_URL?.trim();
  if (dbUrl) {
    try {
      const sql = neon(dbUrl);
      await sql`SELECT 1`;
      postgres = "ok";
    } catch {
      postgres = "error";
    }
  }

  const channels = getConfiguredChannels();

  return NextResponse.json({
    ok: true,
    integrations: {
      postgres,
      objectStorage: Boolean(
        process.env.S3_ENDPOINT?.trim() &&
          process.env.S3_BUCKET?.trim() &&
          process.env.S3_ACCESS_KEY_ID?.trim()
      ),
      messenger: channels.messenger,
      instagram: channels.instagram,
      whatsappCloudApi: channels.whatsapp,
      chatbotEnabled: isChatbotEnabled(),
      channelPriority: channels.priority,
    },
  });
}
