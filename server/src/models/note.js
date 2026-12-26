import mongoose from 'mongoose';

const text = { type: String, required: true, trim: true };

const noteSchema = new mongoose.Schema(
  {
    stream: text,
    branch: text,
    subject: text,
    subjectCode: text,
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

export const noteFileName = (note) =>
  `${[note.subject, note.subjectCode, note.contributorName, note.year].join('-').replace(/[^\p{L}\p{N}+#-]+/gu, '-')}.pdf`;

/** The only note details students ever receive. */
export const publicNote = (note) => ({
  id: note.id,
  stream: note.stream,
  branch: note.branch,
  subject: note.subject,
  subjectCode: note.subjectCode,
  semester: note.semester,
  contributorName: note.contributorName,
  contributorBranch: note.contributorBranch,
  year: note.year,
});
