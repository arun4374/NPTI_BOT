// Manage the Telegram webhook.
//   npm run webhook -- set https://your-app.vercel.app
//   npm run webhook -- info
//   npm run webhook -- delete
const [action, baseUrl] = process.argv.slice(2);
const { BOT_TOKEN, WEBHOOK_SECRET } = process.env;

if (!BOT_TOKEN) {
  console.error("BOT_TOKEN missing. Create .env.local from .env.example first.");
  process.exit(1);
}

const api = (method, body) =>
  fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  }).then((r) => r.json());

if (action === "set") {
  if (!baseUrl || !WEBHOOK_SECRET) {
    console.error("Usage: npm run webhook -- set https://your-app.vercel.app  (WEBHOOK_SECRET must be set)");
    process.exit(1);
  }
  const url = `${baseUrl.replace(/\/$/, "")}/api/telegram`;
  console.log(await api("setWebhook", { url, secret_token: WEBHOOK_SECRET, drop_pending_updates: true }));
  console.log(`Webhook -> ${url}`);
} else if (action === "info") {
  console.log(JSON.stringify(await api("getWebhookInfo"), null, 2));
} else if (action === "delete") {
  console.log(await api("deleteWebhook", { drop_pending_updates: true }));
} else {
  console.log("Usage: npm run webhook -- <set <url> | info | delete>");
}
