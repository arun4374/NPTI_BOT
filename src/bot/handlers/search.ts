import type { Context } from "grammy";
import { MAX_QUERY_BYTES, MIN_PUBLIC_QUERY_LENGTH } from "@/config/constants";
import { findStudents } from "@/services/student.service";
import { logSearch } from "@/services/log.service";
import type { FilterKind } from "@/types/student";
import { byteLength } from "@/utils/text";
import { isAdmin } from "../auth";
import { renderCard } from "../views/cards";
import { renderList } from "../views/list";
import { HTML_OPTS } from "../views/options";

/**
 * Runs a query and shows the result:
 *  - 0 results  -> "not found"
 *  - 1 result   -> the student card
 *  - many       -> a paged list with buttons (edited in place when paging)
 */
export async function showList(ctx: Context, kind: FilterKind, arg: string, page = 0, edit = false) {
  const admin = isAdmin(ctx);

  const result = await findStudents(kind, arg, admin, page);
  if (!result) return ctx.reply("Invalid or not allowed.");
  if (result.total === 0) return ctx.reply("No student found.");
  if (result.total === 1) return ctx.reply(renderCard(admin, result.items[0]), HTML_OPTS);

  const { text, keyboard } = renderList(result, kind, arg, admin);
  const opts = { ...HTML_OPTS, reply_markup: keyboard };
  return edit ? ctx.editMessageText(text, opts) : ctx.reply(text, opts);
}

/** Validates a free-text search typed by a user, logs public searches, then shows results. */
export async function handleSearch(ctx: Context, raw: string) {
  const q = raw.trim();
  const admin = isAdmin(ctx);

  if (!q) return ctx.reply("Send a name or roll number.");
  if (!admin && q.length < MIN_PUBLIC_QUERY_LENGTH) {
    return ctx.reply(`Please type at least ${MIN_PUBLIC_QUERY_LENGTH} characters.`);
  }
  if (byteLength(q) > MAX_QUERY_BYTES) {
    return ctx.reply(`Query too long (max ${MAX_QUERY_BYTES} characters).`);
  }

  if (!admin && ctx.from) {
    await logSearch({
      uid: ctx.from.id,
      name: [ctx.from.first_name, ctx.from.last_name].filter(Boolean).join(" "),
      username: ctx.from.username ?? null,
      query: q,
    });
  }

  return showList(ctx, "q", q);
}
