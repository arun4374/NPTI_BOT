// Converts data/students.xlsx -> data/students.json
// Usage: npm run convert
import XLSX from "xlsx";
import fs from "fs";

const INPUT = "data/students.xlsx";
const OUTPUT = "data/students.json";

const str = (v) => {
  if (v == null) return null;
  const s = String(v).trim();
  return s === "" || s.toUpperCase() === "NA" ? null : s;
};

const num = (v) => {
  const s = str(v);
  if (s == null) return null;
  const n = parseFloat(s);
  return Number.isNaN(n) ? null : n;
};

// 31-10-2003 -> 2003-10-31
const dob = (v) => {
  const s = str(v);
  if (!s) return null;
  const m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : s;
};

function toStudent(raw) {
  // normalize headers: trim + lowercase
  const r = {};
  for (const k in raw) r[k.trim().toLowerCase()] = raw[k];

  return {
    serialNo: num(r["s.no"]),
    name: str(r["name"]),
    rollNumber: str(r["roll number"]),
    dateOfBirth: dob(r["d.o.b"]),
    parents: {
      fatherName: str(r["father name"]),
      motherName: str(r["mother name"]),
    },
    contact: {
      mobile: str(r["mobile number"]),
      email: str(r["email"]),
      linkedin: str(r["linkedin"]),
      homeState: str(r["location (home state)"]),
    },
    education: {
      tenth: { percentage: num(r["10th %"]), passingYear: num(r["10th passing year"]) },
      twelfth: { percentage: num(r["12th %"]), passingYear: num(r["12th passing year"]) },
      diploma: {
        percentage: num(r["diploma %"]),
        passingYear: num(r["diploma passing year"]),
        collegeName: str(r["diploma college name"]),
        backlogs: num(r["diploma backlogs"]),
      },
      pdcInPpe: str(r["pdc in ppe"]),
      engineering: {
        stream: str(r["b.e./ btech stream"]),
        collegeName: str(r["b.e./ btech college name"]),
        percentage: num(r["b.e./ btech %"]),
        passingYear: num(r["b.e./ btech passing year"]),
        backlogs: num(r["btech backlogs"]),
      },
    },
  };
}

if (!fs.existsSync(INPUT)) {
  console.error(`File not found: ${INPUT}\nPut your Excel file there and run again.`);
  process.exit(1);
}

const wb = XLSX.readFile(INPUT);
const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: null, raw: false });
const students = rows.map(toStudent).filter((s) => s.rollNumber);

fs.writeFileSync(OUTPUT, JSON.stringify(students, null, 2));
console.log(`Done: ${students.length} students -> ${OUTPUT} (${rows.length - students.length} rows skipped, no roll number)`);
