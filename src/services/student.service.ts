import { isValidObjectId, type FilterQuery } from "mongoose";
import { StudentModel } from "@/models/student.model";
import { MAX_QUERY_BYTES, MIN_PUBLIC_QUERY_LENGTH, PAGE_SIZE } from "@/config/constants";
import { byteLength, escapeRegex } from "@/utils/text";
import type { FilterKind, Stats, Student, StudentLean, StudentPage } from "@/types/student";

const ENG = "education.engineering";

type Sort = Record<string, 1 | -1>;

const SORT: Record<FilterKind, Sort> = {
  q: { name: 1 },
  st: { name: 1 },
  co: { name: 1 },
  bk: { name: 1 },
  pc: { [`${ENG}.percentage`]: -1 },
};

/**
 * Builds a Mongo filter for a query type.
 * Returns null when the query is invalid or the user is not allowed to run it.
 * This is the single place that enforces public vs admin rules.
 */
export function buildFilter(kind: FilterKind, rawArg: string, admin: boolean): FilterQuery<Student> | null {
  const arg = rawArg.trim();
  if (!arg || byteLength(arg) > MAX_QUERY_BYTES) return null;
  if (kind !== "q" && !admin) return null;

  switch (kind) {
    case "q": {
      if (!admin && arg.length < MIN_PUBLIC_QUERY_LENGTH) return null;
      const rx = new RegExp(escapeRegex(arg), "i");
      // Public users can only search name and roll number.
      const fields: FilterQuery<Student>[] = [{ name: rx }, { rollNumber: rx }];
      if (admin) fields.push({ "contact.mobile": rx }, { "contact.email": rx });
      return { $or: fields };
    }
    case "st":
      return { [`${ENG}.stream`]: new RegExp(`^${escapeRegex(arg)}$`, "i") };

    case "co":
      return { [`${ENG}.collegeName`]: new RegExp(escapeRegex(arg), "i") };

    case "bk": {
      if (arg.toLowerCase() === "any") return { [`${ENG}.backlogs`]: { $gt: 0 } };
      const n = Number(arg);
      if (!Number.isInteger(n) || n < 0) return null;
      return { [`${ENG}.backlogs`]: { $lte: n } };
    }
    case "pc": {
      const n = Number(arg);
      if (Number.isNaN(n) || n < 0 || n > 100) return null;
      return { [`${ENG}.percentage`]: { $gte: n } };
    }
    default:
      return null;
  }
}

/** One page of results for a query. Returns null for invalid / forbidden queries. */
export async function findStudents(
  kind: FilterKind,
  arg: string,
  admin: boolean,
  page = 0
): Promise<StudentPage | null> {
  const filter = buildFilter(kind, arg, admin);
  if (!filter) return null;

  const total = await StudentModel.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(Math.max(page, 0), pages - 1);

  const items = total
    ? await StudentModel.find(filter)
        .sort(SORT[kind])
        .skip(safePage * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean<StudentLean[]>()
    : [];

  return { total, page: safePage, pages, items };
}

export async function getStudentById(id: string): Promise<StudentLean | null> {
  if (!isValidObjectId(id)) return null;
  return StudentModel.findById(id).lean<StudentLean>();
}

/** Students whose birthday falls on the given MM-DD. */
export async function getBirthdays(monthDay: string): Promise<StudentLean[]> {
  return StudentModel.find({ dateOfBirth: new RegExp(`-${escapeRegex(monthDay)}$`) })
    .sort({ name: 1 })
    .lean<StudentLean[]>();
}

/** All students (optionally one stream) for CSV export. Null = invalid stream. */
export async function getStudentsForExport(stream?: string): Promise<StudentLean[] | null> {
  const filter = stream ? buildFilter("st", stream, true) : {};
  if (!filter) return null;
  return StudentModel.find(filter).sort({ serialNo: 1 }).lean<StudentLean[]>();
}

export async function getStats(): Promise<Stats> {
  const [r] = await StudentModel.aggregate<{
    total: { n: number }[];
    avg: { avg: number | null }[];
    clear: { n: number }[];
    withBk: { n: number }[];
    streams: { _id: string | null; n: number; avg: number | null }[];
  }>([
    {
      $facet: {
        total: [{ $count: "n" }],
        avg: [{ $group: { _id: null, avg: { $avg: `$${ENG}.percentage` } } }],
        clear: [{ $match: { [`${ENG}.backlogs`]: 0 } }, { $count: "n" }],
        withBk: [{ $match: { [`${ENG}.backlogs`]: { $gt: 0 } } }, { $count: "n" }],
        streams: [
          { $group: { _id: `$${ENG}.stream`, n: { $sum: 1 }, avg: { $avg: `$${ENG}.percentage` } } },
          { $sort: { n: -1 } },
        ],
      },
    },
  ]);

  return {
    total: r.total[0]?.n ?? 0,
    avgPercentage: r.avg[0]?.avg ?? null,
    zeroBacklogs: r.clear[0]?.n ?? 0,
    withBacklogs: r.withBk[0]?.n ?? 0,
    streams: r.streams.map((s) => ({ stream: s._id, count: s.n, avg: s.avg })),
  };
}
