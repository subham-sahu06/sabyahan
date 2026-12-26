import express from 'express';
import { cleanText } from '../lib/note-fields.js';
import { publicBranchNames } from '../models/branch.js';
import { Note, publicNote } from '../models/note.js';
import { branchesByStream, LIST_ORDER, Paper, publicPaper } from '../models/paper.js';

const LIMIT = 40;
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Each word must appear in at least one of the fields. */
const everyWord = (query, fields) => ({
  $and: query.split(' ').slice(0, 8).map((word) => {
    const pattern = new RegExp(escapeRegex(word), 'i');
    return { $or: fields.map((field) => ({ [field]: pattern })) };
  }),
});

export function searchRoutes() {
  const router = express.Router();

  router.get('/', async (req, res) => {
    const query = cleanText(req.query.q).slice(0, 100);
    if (!query) return res.json({ notes: [], papers: [], branchNames: {}, hasMore: false });

    const fields = ['subject', 'subjectCode', 'branch', 'stream', 'contributorName'];
    const [notes, papers, streams, names] = await Promise.all([
      Note.find({ status: 'approved', ...everyWord(query, fields) })
        .sort({ subject: 1, subjectCode: 1, semester: 1, branch: 1, stream: 1, year: -1, _id: 1 })
        .limit(LIMIT + 1),
      Paper.find(everyWord(query, ['subject', 'subjectCode'])).sort(LIST_ORDER).limit(LIMIT + 1),
      branchesByStream(),
      publicBranchNames(),
    ]);
    res.json({
      notes: notes.slice(0, LIMIT).map(publicNote),
      papers: papers.slice(0, LIMIT).map((paper) => publicPaper(paper, streams)),
      branchNames: names,
      hasMore: notes.length > LIMIT || papers.length > LIMIT,
    });
  });

  return router;
}
