import { getCollection } from "@/lib/db";
import { PUBLIC_RATE_LIMIT_PER_MIN } from "@/config/constants";

interface Bucket {
  _id: string;
  n: number;
  expireAt: Date;
}

/** Counts a request and returns true if the user exceeded the per-minute limit. */
export async function isRateLimited(userId: number): Promise<boolean> {
  const bucketId = `${userId}:${Math.floor(Date.now() / 60_000)}`;

  const doc = await getCollection<Bucket>("ratelimits").findOneAndUpdate(
    { _id: bucketId },
    { $inc: { n: 1 }, $setOnInsert: { expireAt: new Date(Date.now() + 120_000) } },
    { upsert: true, returnDocument: "after" }
  );

  return (doc?.n ?? 0) > PUBLIC_RATE_LIMIT_PER_MIN;
}
