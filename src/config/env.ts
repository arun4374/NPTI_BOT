/**
 * Environment access. Values are read lazily so `next build`
 * does not fail when env vars are missing at build time.
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

let cachedAdminIds: number[] | null = null;

export const env = {
  get botToken() {
    return required("BOT_TOKEN");
  },
  get webhookSecret() {
    return required("WEBHOOK_SECRET");
  },
  get mongoUri() {
    return required("MONGODB_URI");
  },
  get adminIds(): number[] {
    cachedAdminIds ??= (process.env.ADMIN_IDS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => !Number.isNaN(n));
    return cachedAdminIds;
  },
};
