import express from 'express';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { HttpError } from '../lib/http-error.js';
import { cleanText, parseNoteFields } from '../lib/note-fields.js';
import { sendPdf } from '../lib/send-pdf.js';
import { endSession, requireAdmin, startSession } from '../lib/session.js';
import { matchSpelling } from '../lib/spelling.js';
import { checkLogin } from '../models/admin.js';
import { Note, noteFileName, publicNote } from '../models/note.js';
import { storage } from '../storage/index.js';
import { adminPaperRoutes } from './admin-papers.js';

const STATUSES = ['pending', 'approved', 'rejected'];
const PAGE_SIZE = 30;

const adminNote = (note) => ({
  ...publicNote(note),
  status: note.status,
  size: note.size,
  sample: note.sample,
  sentAt: note.createdAt,
});

async function findNote(id) {
  const note = mongoose.isValidObjectId(id) && (await Note.findById(id));
  if (!note) throw new HttpError(404, 'This note no longer exists');
  return note;
}

export function adminRoutes({ failedLoginsPer15Min }) {
  const router = express.Router();

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: failedLoginsPer15Min,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: () => {
      throw new HttpError(429, 'Too many wrong tries. Wait 15 minutes and try again');
    },
  });

  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  router.post('/login', loginLimiter, async (req, res) => {
    const username = cleanText(req.body?.username);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const admin = username && password && (await checkLogin(username, password));
    if (!admin) throw new HttpError(401, 'Wrong username or password');
    startSession(res, admin);
    res.json({ username: admin.username });
  });

  router.post('/logout', (req, res) => {
    endSession(res);
    res.json({ ok: true });
  });

  router.use(requireAdmin);

  router.use('/papers', adminPaperRoutes());

  router.get('/me', (req, res) => res.json({ username: req.admin.username }));

  router.get('/notes', async (req, res) => {
    const status = STATUSES.includes(req.query.status) ? req.query.status : 'pending';
    const page = Math.min(Math.max(Math.trunc(Number(req.query.page)) || 1, 1), 1000);
    const [notes, ...totals] = await Promise.all([
      // The queue is oldest first, so nobody waits forever. The rest is newest first.
      Note.find({ status })
        .sort(status === 'pending' ? { createdAt: 1, _id: 1 } : { updatedAt: -1, _id: 1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE),
      ...STATUSES.map((name) => Note.countDocuments({ status: name })),
    ]);
    const counts = Object.fromEntries(STATUSES.map((name, index) => [name, totals[index]]));
    res.json({ notes: notes.map(adminNote), counts, hasMore: page * PAGE_SIZE < counts[status] });
  });

  router.get('/notes/:id/file', async (req, res) => {
    const note = await findNote(req.params.id);
    await sendPdf(res, { fileKey: note.fileKey, size: note.size, fileName: noteFileName(note) }, { inline: true });
  });

  router.put('/notes/:id', async (req, res) => {
    const note = await findNote(req.params.id);
    note.set(parseNoteFields(req.body));
    await note.save();
    res.json({ note: adminNote(note) });
  });

  router.post('/notes/:id/approve', async (req, res) => {
    const note = await findNote(req.params.id);
    const fields = ['stream', 'branch', 'subject', 'subjectCode'];
    const spelled = await matchSpelling(Note, { status: 'approved' }, note.toObject(), fields);
    note.set({ ...spelled, status: 'approved' });
    await note.save();
    res.json({ note: adminNote(note) });
  });

  router.post('/notes/:id/reject', async (req, res) => {
    const note = await findNote(req.params.id);
    note.status = 'rejected';
    await note.save();
    res.json({ note: adminNote(note) });
  });

  router.delete('/notes/:id', async (req, res) => {
    const note = await findNote(req.params.id);
    if (note.status !== 'rejected') throw new HttpError(409, 'Reject this note before deleting it');
    await storage.remove(note.fileKey);
    await note.deleteOne();
    res.json({ ok: true });
  });

  return router;
}
