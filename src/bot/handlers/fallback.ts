import type { Bot } from "grammy";
import { handleSearch } from "./search";

/** Plain text = search. Must be registered LAST so commands match first. */
export function registerFallbackHandler(bot: Bot) {
  bot.on("message:text", (ctx) => {
    const text = ctx.message.text;
    if (text.startsWith("/")) return ctx.reply("Unknown command. Use /help.");
    return handleSearch(ctx, text);
  });
}
