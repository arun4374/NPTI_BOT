import type { Student } from "@/types/student";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** 12th marks, whether the data uses `twelfth` or the misspelled `twelth`. */
export function twelfthOf(s: Student) {
  const a = s.education?.twelfth;
  const b = s.education?.twelth;
  const hasData = (x?: { percentage: number | null; passingYear: number | null }) =>
    !!x && (x.percentage != null || x.passingYear != null);
  return hasData(a) ? a! : hasData(b) ? b! : { percentage: null, passingYear: null };
}

/**
 * Removes tracking params from a LinkedIn URL:
 * https://www.linkedin.com/in/name?utm_source=... -> https://www.linkedin.com/in/name
 * Already-short links are returned unchanged.
 */
export function shortLinkedIn(url: string | null | undefined): string | null {
  if (!url) return null;
  const raw = url.trim();
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (!u.search && !u.hash) return raw;
    return `${u.origin}${u.pathname.replace(/\/$/, "")}`;
  } catch {
    return raw;
  }
}

/** 2003-11-20 -> 20 Nov 2003 (falls back to the raw value). */
export function formatDob(dob: string | null | undefined): string | null {
  if (!dob) return null;
  const m = dob.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return dob;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? m[2]} ${m[1]}`;
}
