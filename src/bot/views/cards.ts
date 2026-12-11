import type { Student } from "@/types/student";
import { esc } from "@/utils/text";
import { formatDob, shortLinkedIn, twelfthOf } from "@/utils/student";

type Row = { label: string; value: string | null };

/** Escaped text, or null when empty (so the row is hidden). */
const txt = (x: unknown): string | null =>
  x === null || x === undefined || String(x).trim() === "" ? null : esc(String(x).trim());

/** "83.2%  ·  2019", or null when both are empty. */
function score(percentage: number | null | undefined, year: number | null | undefined): string | null {
  if (percentage == null && year == null) return null;
  const p = percentage != null ? `${percentage}%` : "—";
  return year != null ? `${p}  ·  ${year}` : p;
}

const backlogs = (n: number | null | undefined): string | null =>
  n == null ? null : n === 0 ? "0 ✅" : `${n} ⚠️`;

/** Renders rows as a small tree. Empty rows are skipped; empty sections vanish. */
function section(title: string, rows: Row[]): string {
  const items = rows.filter((r) => r.value !== null);
  if (!items.length) return "";
  const body = items.map((r, i) => `${i === items.length - 1 ? "└" : "├"} ${r.label}: ${r.value}`).join("\n");
  return `${title}\n${body}`;
}

/** What non-admin users see. */
export function publicCard(s: Student): string {
  return `👤 <b>${txt(s.name) ?? "—"}</b>\n🆔 Roll No: <code>${txt(s.rollNumber) ?? "—"}</code>`;
}

/** What admins see. */
export function fullCard(s: Student): string {
  const e = s.education ?? ({} as Student["education"]);
  const eng = e.engineering;
  const dip = e.diploma;
  const tenth = e.tenth;
  const twelfth = twelfthOf(s);
  const linkedin = shortLinkedIn(s.contact?.linkedin);

  const header = [
    `👤 <b>${txt(s.name) ?? "—"}</b>${s.serialNo != null ? `  (#${s.serialNo})` : ""}`,
    `🆔 Roll No: <code>${txt(s.rollNumber) ?? "—"}</code>`,
    txt(formatDob(s.dateOfBirth)) ? `🎂 DOB: ${txt(formatDob(s.dateOfBirth))}` : "",
    "━━━━━━━━━━━━━━━",
  ]
    .filter(Boolean)
    .join("\n");

  const blocks = [
    section("📞 <b>Contact</b>", [
      { label: "Mobile", value: s.contact?.mobile ? `<code>${esc(s.contact.mobile)}</code>` : null },
      { label: "Email", value: txt(s.contact?.email) },
      { label: "Location", value: txt(s.contact?.homeState) },
      { label: "LinkedIn", value: txt(linkedin) },
    ]),
    section("👨‍👩‍👦 <b>Family</b>", [
      { label: "Father", value: txt(s.parents?.fatherName) },
      { label: "Mother", value: txt(s.parents?.motherName) },
    ]),
    section("🏫 <b>B.E / B.Tech</b>", [
      { label: "Stream", value: txt(eng?.stream) },
      { label: "College", value: txt(eng?.collegeName) },
      { label: "Percentage", value: score(eng?.percentage, eng?.passingYear) },
      { label: "Backlogs", value: backlogs(eng?.backlogs) },
    ]),
    section("🎓 <b>School</b>", [
      { label: "10th", value: score(tenth?.percentage, tenth?.passingYear) },
      { label: "12th", value: score(twelfth.percentage, twelfth.passingYear) },
    ]),
    // Diploma section only appears when there is diploma data.
    section("📘 <b>Diploma</b>", [
      { label: "Percentage", value: score(dip?.percentage, dip?.passingYear) },
      { label: "College", value: txt(dip?.collegeName) },
      { label: "Backlogs", value: backlogs(dip?.backlogs) },
      { label: "PDC in PPE", value: txt(e.pdcInPpe) },
    ]),
  ].filter(Boolean);

  return `${header}\n\n${blocks.join("\n\n")}`;
}

export const renderCard = (admin: boolean, s: Student): string =>
  admin ? fullCard(s) : publicCard(s);
