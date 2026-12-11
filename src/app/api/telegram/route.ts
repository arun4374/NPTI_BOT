import { webhookCallback } from "grammy";
import { env } from "@/config/env";
import { getBot } from "@/bot";
import { setupCommands } from "@/bot/commands";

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

/**
 * Health check.
 * Visit /api/telegram?setup=<WEBHOOK_SECRET> once to refresh the "/" command menu.
 */
export async function GET(req: Request) {
  const setup = new URL(req.url).searchParams.get("setup");
  if (setup) {
    if (setup !== env.webhookSecret) return new Response("Forbidden", { status: 403 });
    await setupCommands(getBot());
    return new Response("Command menu updated");
  }
  return new Response("Bot is running");
}
