import type { Bot } from "grammy";
import { isAdmin } from "../auth";
import { helpText } from "../views/help";
import { HTML_OPTS } from "../views/options";
import { handleSearch } from "./search";

/** Commands available to everyone. */
export function registerPublicHandlers(bot: Bot) {
  bot.command("id", (ctx) => ctx.reply(`Your Telegram ID: ${ctx.from?.id}`));

  bot.command(["start", "help"], (ctx) => ctx.reply(helpText(isAdmin(ctx)), HTML_OPTS));

  bot.command("search", (ctx) => {
    if (!ctx.match) return ctx.reply("Usage: /search aakash");
    return handleSearch(ctx, ctx.match);
  });
}
