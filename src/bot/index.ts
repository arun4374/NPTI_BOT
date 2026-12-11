import { Bot } from "grammy";
import { env } from "@/config/env";
import { connectAndLimit } from "./middleware";
import { registerAdminHandlers } from "./handlers/admin";
import { registerCallbackHandlers } from "./handlers/callbacks";
import { registerFallbackHandler } from "./handlers/fallback";
import { registerPublicHandlers } from "./handlers/public";

let bot: Bot | null = null;

/** Creates the bot once per server instance. Order of registration matters. */
export function getBot(): Bot {
  if (bot) return bot;

  const instance = new Bot(env.botToken);

  instance.use(connectAndLimit);
  registerPublicHandlers(instance);
  registerAdminHandlers(instance);
  registerCallbackHandlers(instance);
  registerFallbackHandler(instance); // keep last

  instance.catch((err) => console.error("Bot error:", err.error));

  bot = instance;
  return bot;
}
