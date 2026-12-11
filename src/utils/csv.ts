import type { Student } from "@/types/student";
import { twelfthOf } from "./student";

const HEADERS = [
  "S.No", "Name", "Roll Number", "DOB", "Father", "Mother", "Mobile", "Email", "LinkedIn", "Home State",
  "10th %", "10th Year", "12th %", "12th Year", "Diploma %", "Diploma Year", "Diploma College",
  "Diploma Backlogs", "PDC in PPE", "Stream", "College", "B.Tech %", "B.Tech Year", "B.Tech Backlogs",
];

const cell = (x: unknown): string =>
  x === null || x === undefined ? "" : `"${String(x).replace(/"/g, '""')}"`;

const row = (s: Student): unknown[] => {
  const e = s.education;
  const tw = twelfthOf(s);
  return [
    s.serialNo, s.name, s.rollNumber, s.dateOfBirth, s.parents?.fatherName, s.parents?.motherName,
    s.contact?.mobile, s.contact?.email, s.contact?.linkedin, s.contact?.homeState,
    e?.tenth?.percentage, e?.tenth?.passingYear, tw.percentage, tw.passingYear,
    e?.diploma?.percentage, e?.diploma?.passingYear, e?.diploma?.collegeName, e?.diploma?.backlogs,
    e?.pdcInPpe, e?.engineering?.stream, e?.engineering?.collegeName, e?.engineering?.percentage,
    e?.engineering?.passingYear, e?.engineering?.backlogs,
  ];
};

/** Builds a CSV string (with BOM so Excel opens it correctly). */
export function toCsv(students: Student[]): string {
  const lines = [HEADERS, ...students.map(row)].map((r) => r.map(cell).join(","));
  return "\uFEFF" + lines.join("\r\n");
}
