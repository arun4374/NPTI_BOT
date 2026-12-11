export const PAGE_SIZE = 10;

/** Telegram callback_data is limited to 64 bytes, so queries are capped. */
export const MAX_QUERY_BYTES = 40;

/** Minimum search length for non-admin users. */
export const MIN_PUBLIC_QUERY_LENGTH = 3;

export const PUBLIC_RATE_LIMIT_PER_MIN = 20;
export const LOG_RETENTION_DAYS = 30;
export const TIMEZONE = "Asia/Kolkata";
