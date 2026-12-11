import type { MiddlewareFn, Context } from "grammy";
import { connectDB } from "@/lib/db";
import { isRateLimited } from "@/services/ratelimit.service";
import { isAdmin } from "./auth";

/** Connects to MongoDB and rate-limits non-admin users. Runs on every update. */
export const connectAndLimit: MiddlewareFn<Context> = async (ctx, next) => {
  if (!ctx.from) return;

  await connectDB();

  if (!isAdmin(ctx) && (await isRateLimited(ctx.from.id))) {
    if (ctx.callbackQuery) {
      await ctx.answerCallbackQuery("Too many requests. Wait a minute.");
    } else {
      await ctx.reply("⏳ Too many requests. Please wait a minute.");
    }
    return;
  }

  await next();
};
