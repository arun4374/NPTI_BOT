import { TIMEZONE } from "@/config/constants";

/** Escape text for Telegram HTML parse mode. */
export const esc = (s: unknown): string =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Safe display value: escapes and shows "—" for empty values. */
export const val = (x: unknown): string =>
  x === null || x === undefined || x === "" ? "—" : esc(x);

export const pct = (x: number | null | undefined): string =>
  x === null || x === undefined ? "—" : `${x}%`;

export const escapeRegex = (s: string): string =>
  s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const byteLength = (s: string): number => Buffer.byteLength(s, "utf8");

/** Today's date in IST as YYYY-MM-DD. */
export const todayIST = (): string =>
  new Date().toLocaleDateString("en-CA", { timeZone: TIMEZONE });

export const formatDateTime = (d: Date): string =>
  d.toLocaleString("en-IN", {
    timeZone: TIMEZONE,
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
