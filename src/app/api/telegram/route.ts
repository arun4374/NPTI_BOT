import { webhookCallback } from "grammy";
import { env } from "@/config/env";
import { getBot } from "@/bot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

type Handler = (req: Request) => Promise<Response>;
let handler: Handler | null = null;

/** Telegram calls this URL for every message. */
export async function POST(req: Request) {
  handler ??= webhookCallback(getBot(), "std/http", { secretToken: env.webhookSecret });
  return handler(req);
}

/** Simple health check. */
export function GET() {
  return new Response("Bot is running");
}
