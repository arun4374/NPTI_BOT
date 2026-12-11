const PUBLIC_HELP =
  "👋 <b>Student Directory Bot</b>\n\n" +
  "Send a student's name or roll number (min 3 characters).\n\n" +
  "/search &lt;name or roll&gt;\n" +
  "/id - your Telegram ID";

const ADMIN_HELP =
  "\n\n🔐 <b>Admin commands</b>\n" +
  "/stream &lt;EEE&gt; - students in a stream\n" +
  "/college &lt;name&gt; - students in a college\n" +
  "/backlogs &lt;n|any&gt; - backlogs ≤ n, or any backlogs\n" +
  "/percent &lt;75&gt; - B.Tech % ≥ value\n" +
  "/birthdays - today's birthdays\n" +
  "/stats - overall statistics\n" +
  "/export [stream] - CSV download\n" +
  "/logs - recent public searches\n\n" +
  "Admin text search also matches mobile and email.";

export const helpText = (admin: boolean): string => PUBLIC_HELP + (admin ? ADMIN_HELP : "");
