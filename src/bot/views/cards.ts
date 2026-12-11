import type { Student } from "@/types/student";
import { pct, val, esc } from "@/utils/text";

/** What non-admin users see. */
export function publicCard(s: Student): string {
  return `👤 <b>${val(s.name)}</b>
🆔 Roll No: <code>${val(s.rollNumber)}</code>`;
}

/** What admins see. */
export function fullCard(s: Student): string {
  const { tenth, twelfth, diploma, engineering: eng, pdcInPpe } = s.education ?? {};
  const p = s.parents ?? {};
  const c = s.contact ?? {};

  return `👤 <b>${val(s.name)}</b>  (#${val(s.serialNo)})
🆔 Roll No: <code>${val(s.rollNumber)}</code>
🎂 DOB: ${val(s.dateOfBirth)}

👨‍👩‍👦 <b>Family</b>
Father: ${val(p.fatherName)}
Mother: ${val(p.motherName)}

📞 <b>Contact</b>
Mobile: <code>${val(c.mobile)}</code>
Email: ${val(c.email)}
State: ${val(c.homeState)}
LinkedIn: ${c.linkedin ? esc(c.linkedin) : "—"}

🎓 <b>School &amp; Diploma</b>
10th: ${pct(tenth?.percentage)} (${val(tenth?.passingYear)})
12th: ${pct(twelfth?.percentage)} (${val(twelfth?.passingYear)})
Diploma: ${pct(diploma?.percentage)} (${val(diploma?.passingYear)})
Diploma College: ${val(diploma?.collegeName)}
Diploma Backlogs: ${val(diploma?.backlogs)}
PDC in PPE: ${val(pdcInPpe)}

🏫 <b>B.E / B.Tech</b>
Stream: ${val(eng?.stream)}
College: ${val(eng?.collegeName)}
Percentage: ${pct(eng?.percentage)}
Passing Year: ${val(eng?.passingYear)}
Backlogs: ${val(eng?.backlogs)}`;
}

export const renderCard = (admin: boolean, s: Student): string =>
  admin ? fullCard(s) : publicCard(s);
