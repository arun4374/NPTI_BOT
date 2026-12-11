import { InputFile, type Bot, type CommandContext, type Context } from "grammy";
import { MAX_QUERY_BYTES } from "@/config/constants";
import { getBirthdays, getStats, getStudentsForExport } from "@/services/student.service";
import { getRecentLogs } from "@/services/log.service";
import { toCsv } from "@/utils/csv";
import { byteLength, todayIST } from "@/utils/text";
import type { FilterKind } from "@/types/student";
import { requireAdmin } from "../auth";
import { renderBirthdays, renderLogs, renderStats } from "../views/admin";
import { HTML_OPTS } from "../views/options";
import { showList } from "./search";

type Cmd = CommandContext<Context>;

/** Commands that take one argument and show a filtered list. */
const LIST_COMMANDS: { name: string; kind: FilterKind; usage: string }[] = [
  { name: "stream", kind: "st", usage: "Usage: /stream EEE" },
  { name: "college", kind: "co", usage: "Usage: /college dhanalakshmi" },
  { name: "backlogs", kind: "bk", usage: "Usage: /backlogs 0   (or /backlogs any)" },
  { name: "percent", kind: "pc", usage: "Usage: /percent 75" },
];

async function handleBirthdays(ctx: Cmd) {
  const monthDay = todayIST().slice(5); // MM-DD
  const students = await getBirthdays(monthDay);
  if (!students.length) return ctx.reply("🎂 No birthdays today.");
  return ctx.reply(renderBirthdays(students), HTML_OPTS);
}

async function handleStats(ctx: Cmd) {
  return ctx.reply(renderStats(await getStats()), HTML_OPTS);
}

async function handleLogs(ctx: Cmd) {
  const logs = await getRecentLogs(15);
  if (!logs.length) return ctx.reply("No public searches yet.");
  return ctx.reply(renderLogs(logs), HTML_OPTS);
}

async function handleExport(ctx: Cmd) {
  const stream = String(ctx.match).trim();
  const students = await getStudentsForExport(stream || undefined);

  if (!students) return ctx.reply("Invalid stream.");
  if (!students.length) return ctx.reply("No students to export.");

  const suffix = stream ? `-${stream.replace(/[^\w-]/g, "")}` : "";
  const file = new InputFile(Buffer.from(toCsv(students), "utf8"), `students${suffix}.csv`);
  return ctx.replyWithDocument(file, { caption: `📁 ${students.length} students` });
}

/** Admin-only commands. Every command is guarded by `requireAdmin`. */
export function registerAdminHandlers(bot: Bot) {
  for (const { name, kind, usage } of LIST_COMMANDS) {
    bot.command(name, requireAdmin, async (ctx) => {
      const arg = String(ctx.match).trim();
      if (!arg) return ctx.reply(usage);
      if (byteLength(arg) > MAX_QUERY_BYTES) return ctx.reply(`Query too long (max ${MAX_QUERY_BYTES} characters).`);
      return showList(ctx, kind, arg);
    });
  }

  bot.command("birthdays", requireAdmin, handleBirthdays);
  bot.command("stats", requireAdmin, handleStats);
  bot.command("export", requireAdmin, handleExport);
  bot.command("logs", requireAdmin, handleLogs);
}
