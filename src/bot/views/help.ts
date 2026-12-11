import { esc } from "@/utils/text";

const PUBLIC_COMMANDS =
  "/search &lt;name or roll&gt; — find a student\n" +
  "/clear — clear this chat\n" +
  "/id — your Telegram ID\n" +
  "/help — show this list";

const ADMIN_COMMANDS =
  "\n\n🔐 <b>Admin</b>\n" +
  "/stream &lt;EEE&gt; — students in a stream\n" +
  "/college &lt;name&gt; — students in a college\n" +
  "/backlogs &lt;n|any&gt; — backlogs ≤ n, or any\n" +
  "/percent &lt;75&gt; — B.Tech % ≥ value\n" +
  "/birthdays — today's birthdays\n" +
  "/stats — overall statistics\n" +
  "/export [stream] — CSV download\n" +
  "/logs — recent public searches\n\n" +
  "<i>Admin search also matches mobile and email.</i>";

export const helpText = (admin: boolean): string =>
  `📖 <b>Commands</b>\n\n${PUBLIC_COMMANDS}${admin ? ADMIN_COMMANDS : ""}`;

export function welcomeText(firstName: string | undefined, admin: boolean): string {
  const hi = firstName ? `Hi <b>${esc(firstName)}</b>! 👋` : "Hi there! 👋";
  return (
    `${hi}\n` +
    `Welcome to the <b>Student Directory Bot</b>.\n\n` +
    `🔎 <b>How to search</b>\n` +
    `Just send a student's name or roll number.\n` +
    `Example: <code>Abirami</code> or <code>37APGDC02</code>\n` +
    `<i>(minimum 3 characters)</i>\n\n` +
    `⌨️ <b>Commands</b>\n${PUBLIC_COMMANDS}` +
    (admin ? ADMIN_COMMANDS : "")
  );
}
