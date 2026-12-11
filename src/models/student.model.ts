import { Schema, model, models, type Model } from "mongoose";
import type { Student } from "@/types/student";

const num = { type: Number, default: null };
const str = { type: String, default: null };

const studentSchema = new Schema(
  {
    serialNo: num,
    name: str,
    rollNumber: { type: String, required: true },
    dateOfBirth: str,
    parents: { fatherName: str, motherName: str },
    contact: { mobile: str, email: str, linkedin: str, homeState: str },
    education: {
      tenth: { percentage: num, passingYear: num },
      twelfth: { percentage: num, passingYear: num },
      twelth: { percentage: num, passingYear: num }, // typo kept for existing data
      diploma: { percentage: num, passingYear: num, collegeName: str, backlogs: num },
      pdcInPpe: str,
      engineering: { stream: str, collegeName: str, percentage: num, passingYear: num, backlogs: num },
    },
  },
  // Indexes are created by `npm run seed`, not at runtime.
  { versionKey: false, autoIndex: false }
);

export const StudentModel: Model<Student> =
  (models.Student as Model<Student>) || model<Student>("Student", studentSchema, "students");
