import mongoose from "mongoose";
import { env } from "@/config/env";
import { LOG_RETENTION_DAYS } from "@/config/constants";

interface DbCache {
  promise: Promise<typeof mongoose> | null;
  indexed: boolean;
}

// Cached on globalThis so warm serverless invocations reuse the connection.
const g = globalThis as typeof globalThis & { __mongoose?: DbCache };
const cache: DbCache = (g.__mongoose ??= { promise: null, indexed: false });

export async function connectDB(): Promise<typeof mongoose> {
  cache.promise ??= mongoose.connect(env.mongoUri, { bufferCommands: false });

  let conn: typeof mongoose;
  try {
    conn = await cache.promise;
  } catch (err) {
    cache.promise = null; // allow retry on next request
    throw err;
  }

  if (!cache.indexed) {
    await ensureIndexes();
    cache.indexed = true;
  }
  return conn;
}

/** Raw collection access (rate limits, logs). */
export const getCollection = <T extends mongoose.AnyObject = mongoose.AnyObject>(name: string) =>
  mongoose.connection.collection<T>(name);

async function ensureIndexes(): Promise<void> {
  try {
    await getCollection("ratelimits").createIndex({ expireAt: 1 }, { expireAfterSeconds: 0 });
    await getCollection("logs").createIndex(
      { at: 1 },
      { expireAfterSeconds: 60 * 60 * 24 * LOG_RETENTION_DAYS }
    );
  } catch (err) {
    console.error("ensureIndexes failed:", err);
  }
}
