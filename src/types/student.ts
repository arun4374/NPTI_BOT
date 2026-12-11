import type { Types } from "mongoose";

type Nullable<T> = T | null;

export interface Student {
  serialNo: Nullable<number>;
  name: Nullable<string>;
  rollNumber: string;
  dateOfBirth: Nullable<string>; // YYYY-MM-DD
  parents: {
    fatherName: Nullable<string>;
    motherName: Nullable<string>;
  };
  contact: {
    mobile: Nullable<string>;
    email: Nullable<string>;
    linkedin: Nullable<string>;
    homeState: Nullable<string>;
  };
  education: {
    tenth: { percentage: Nullable<number>; passingYear: Nullable<number> };
    twelfth?: { percentage: Nullable<number>; passingYear: Nullable<number> };
    /** Misspelled key present in some uploaded data. Read via twelfthOf(). */
    twelth?: { percentage: Nullable<number>; passingYear: Nullable<number> };
    diploma: {
      percentage: Nullable<number>;
      passingYear: Nullable<number>;
      collegeName: Nullable<string>;
      backlogs: Nullable<number>;
    };
    pdcInPpe: Nullable<string>;
    engineering: {
      stream: Nullable<string>;
      collegeName: Nullable<string>;
      percentage: Nullable<number>;
      passingYear: Nullable<number>;
      backlogs: Nullable<number>;
    };
  };
}

/** Student as returned by `.lean()` (includes Mongo _id). */
export type StudentLean = Student & { _id: Types.ObjectId };

/**
 * q  = text search      st = stream
 * co = college          bk = backlogs
 * pc = percentage
 */
export type FilterKind = "q" | "st" | "co" | "bk" | "pc";

export interface StudentPage {
  total: number;
  page: number;
  pages: number;
  items: StudentLean[];
}

export interface Stats {
  total: number;
  avgPercentage: number | null;
  zeroBacklogs: number;
  withBacklogs: number;
  streams: { stream: string | null; count: number; avg: number | null }[];
}

export interface SearchLog {
  uid: number;
  name: string;
  username: string | null;
  query: string;
  at: Date;
}
