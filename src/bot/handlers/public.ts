import type { Bot } from "grammy";
import { isAdmin } from "../auth";
import { clearChat } from "../clear";
import { helpText, welcomeText } from "../views/help";
import { HTML_OPTS } from "../views/options";
import { handleSearch } from "./search";

/** Commands available to everyone. */
export function registerPublicHandlers(bot: Bot) {
  bot.command("start", (ctx) =>
    ctx.reply(welcomeText(ctx.from?.first_name, isAdmin(ctx)), HTML_OPTS)
  );

  bot.command("help", (ctx) => ctx.reply(helpText(isAdmin(ctx)), HTML_OPTS));

  bot.command("id", (ctx) => ctx.reply(`Your Telegram ID: <code>${ctx.from?.id}</code>`, HTML_OPTS));

  bot.command("clear", clearChat);

  bot.command("search", (ctx) => {
    if (!ctx.match) return ctx.reply("Usage: /search aakash");
    return handleSearch(ctx, ctx.match);
  });
}
