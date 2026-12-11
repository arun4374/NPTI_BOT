import type { Bot } from "grammy";
import { buildFilter, getStudentById } from "@/services/student.service";
import type { FilterKind } from "@/types/student";
import { isAdmin } from "../auth";
import { renderCard } from "../views/cards";
import { PAGE_CB, STUDENT_CB } from "../views/list";
import { HTML_OPTS } from "../views/options";
import { showList } from "./search";

/** Inline-button handlers: open a student, and Prev/Next paging. */
export function registerCallbackHandlers(bot: Bot) {
  bot.callbackQuery(STUDENT_CB, async (ctx) => {
    await ctx.answerCallbackQuery();
    const student = await getStudentById(ctx.match[1]);
    if (!student) return ctx.reply("Not found.");
    return ctx.reply(renderCard(isAdmin(ctx), student), HTML_OPTS);
  });

  bot.callbackQuery(PAGE_CB, async (ctx) => {
    const kind = ctx.match[1] as FilterKind;
    const page = Number(ctx.match[2]);
    const arg = ctx.match[3];

    // Re-check permissions so a non-admin can never page an admin-only list.
    if (!buildFilter(kind, arg, isAdmin(ctx))) {
      return ctx.answerCallbackQuery("Not allowed.");
    }
    await ctx.answerCallbackQuery();
    return showList(ctx, kind, arg, page, true);
  });
}
