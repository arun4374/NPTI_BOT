// Uploads data/students.json to MongoDB. Safe to re-run: students are matched
// by roll number and updated, nothing is wiped.
// Usage: npm run seed
import mongoose from "mongoose";
import fs from "fs";

const INPUT = "data/students.json";

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI missing. Create .env.local from .env.example first.");
  process.exit(1);
}
if (!fs.existsSync(INPUT)) {
  console.error(`File not found: ${INPUT}. Run "npm run convert" first.`);
  process.exit(1);
}

const students = JSON.parse(fs.readFileSync(INPUT, "utf8")).filter((s) => s.rollNumber);

await mongoose.connect(process.env.MONGODB_URI);
const col = mongoose.connection.collection("students");

const result = await col.bulkWrite(
  students.map((s) => ({
    replaceOne: { filter: { rollNumber: s.rollNumber }, replacement: s, upsert: true },
  }))
);

await col.createIndex({ rollNumber: 1 }, { unique: true });
await col.createIndex({ name: 1 });

console.log(`Done. Inserted: ${result.upsertedCount}, updated: ${result.modifiedCount}, total in file: ${students.length}`);
await mongoose.disconnect();
