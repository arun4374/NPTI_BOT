import type { Context, MiddlewareFn } from "grammy";
import { env } from "@/config/env";

export const isAdmin = (ctx: Context): boolean =>
  !!ctx.from && env.adminIds.includes(ctx.from.id);

/** Use on admin-only commands: bot.command("stats", requireAdmin, handler) */
export const requireAdmin: MiddlewareFn<Context> = async (ctx, next) => {
  if (!isAdmin(ctx)) {
    await ctx.reply("Not allowed.");
    return;
  }
  await next();
};
