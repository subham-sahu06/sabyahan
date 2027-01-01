import mongoose from 'mongoose';

const text = { type: String, required: true, trim: true };

const noteSchema = new mongoose.Schema(
  {
    stream: text,
    branch: text,
    subject: text,
    subjectCode: text,
    // What is inside when the PDF is only a part of the subject, like "Module 1: Laser"
    title: { type: String, trim: true, default: '' },
    semester: { type: Number, required: true },
    contributorName: text,
    contributorBranch: text,
    year: { type: Number, required: true },
    fileKey: { type: String, required: true },
    size: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    sample: { type: Boolean, default: false },
  },
  { timestamps: true },
);

noteSchema.index({ status: 1, subject: 1, subjectCode: 1, year: -1 });
noteSchema.index({ status: 1, createdAt: 1 });

export const Note = mongoose.model('Note', noteSchema);

/** Subject after subject. The parts of one subject stay together and in order. */
export const NOTE_ORDER = { subject: 1, subjectCode: 1, semester: 1, branch: 1, stream: 1, year: -1, contributorName: 1, title: 1, _id: 1 };

export const noteFileName = (note) =>
  `${[note.subject, note.subjectCode, note.title, note.contributorName, note.year].filter(Boolean).join('-').replace(/[^\p{L}\p{N}+#-]+/gu, '-')}.pdf`;

/** The only note details students ever receive. */
export const publicNote = (note) => ({
  id: note.id,
  stream: note.stream,
  branch: note.branch,
  subject: note.subject,
  subjectCode: note.subjectCode,
  title: note.title,
  semester: note.semester,
  contributorName: note.contributorName,
  contributorBranch: note.contributorBranch,
  year: note.year,
});
