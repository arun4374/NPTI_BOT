import type { Context } from "grammy";

const RANGE = 1000; // how many recent message ids to try
const BATCH = 100; // Telegram allows 100 ids per deleteMessages call

/**
 * Deletes recent messages in a private chat (both yours and the bot's).
 * Message ids in a private chat are sequential, so we delete downwards from
 * the /clear message. Ids that don't exist are skipped by Telegram.
 * Telegram only lets bots delete messages newer than 48 hours.
 */
export async function clearChat(ctx: Context) {
  const chatId = ctx.chat?.id;
  const lastId = ctx.message?.message_id;
  if (!chatId || !lastId) return;

  if (ctx.chat?.type !== "private") {
    return ctx.reply("/clear works only in a private chat with the bot.");
  }

  const floor = Math.max(0, lastId - RANGE);
  const batches: number[][] = [];
  for (let end = lastId; end > floor; end -= BATCH) {
    const ids: number[] = [];
    for (let id = end; id > Math.max(floor, end - BATCH); id--) ids.push(id);
    batches.push(ids);
  }

  await Promise.allSettled(batches.map((ids) => ctx.api.deleteMessages(chatId, ids)));

  return ctx.reply("🧹 Chat cleared.\nSend a student's name or roll number to search.");
}
