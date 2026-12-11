import type { Bot } from "grammy";
import { env } from "@/config/env";

const PUBLIC = [
  { command: "start", description: "Welcome message" },
  { command: "search", description: "Search a student" },
  { command: "clear", description: "Clear this chat" },
  { command: "id", description: "Your Telegram ID" },
  { command: "help", description: "Show commands" },
];

const ADMIN = [
  ...PUBLIC,
  { command: "stream", description: "Students in a stream" },
  { command: "college", description: "Students in a college" },
  { command: "backlogs", description: "Filter by backlogs" },
  { command: "percent", description: "Filter by B.Tech %" },
  { command: "birthdays", description: "Today's birthdays" },
  { command: "stats", description: "Overall statistics" },
  { command: "export", description: "Download CSV" },
  { command: "logs", description: "Recent public searches" },
];

/** Sets the "/" command menu: short list for everyone, full list for admins. */
export async function setupCommands(bot: Bot) {
  await bot.api.setMyCommands(PUBLIC);
  await Promise.allSettled(
    env.adminIds.map((id) => bot.api.setMyCommands(ADMIN, { scope: { type: "chat", chat_id: id } }))
  );
}
