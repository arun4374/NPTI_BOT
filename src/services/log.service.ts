import { getCollection } from "@/lib/db";
import type { SearchLog } from "@/types/student";

/** Stores a public search. Never throws, logging must not break the bot. */
export async function logSearch(entry: Omit<SearchLog, "at">): Promise<void> {
  try {
    await getCollection<SearchLog>("logs").insertOne({ ...entry, at: new Date() });
  } catch (err) {
    console.error("logSearch failed:", err);
  }
}

export async function getRecentLogs(limit = 15): Promise<SearchLog[]> {
  return getCollection<SearchLog>("logs").find({}).sort({ at: -1 }).limit(limit).toArray();
}
