import fs from 'node:fs/promises';
import express from 'express';
import mongoose from 'mongoose';
import { BTECH_BRANCHES, isBTech, OPEN_ELECTIVE } from '../lib/first-year.js';
import { HttpError } from '../lib/http-error.js';
import { deletePaper, savePaper } from '../lib/papers.js';
import { receivePdf } from '../lib/upload.js';
import { branchNames } from '../models/branch.js';
import { adminPaper, ALL, LIST_ORDER, Paper } from '../models/paper.js';

async function findPaper(id) {
  const paper = mongoose.isValidObjectId(id) && (await Paper.findById(id));
  if (!paper) throw new HttpError(404, 'This paper no longer exists');
  return paper;
}

// The form sends its details as one JSON field next to the file.
function readDetails(req) {
  try {
    const details = JSON.parse(req.body?.details);
    if (details && typeof details === 'object') return details;
  } catch {
    // Falls through to the message below.
  }
  throw new HttpError(400, 'The form could not be read');
}

/** Mounted after requireAdmin, so nobody else gets this far. */
export function adminPaperRoutes() {
  const router = express.Router();

  router.get('/', async (req, res) => {
    const [papers, names] = await Promise.all([Paper.find().sort(LIST_ORDER), branchNames()]);
    // The fixed ten, and any newer branch a B.Tech paper already uses.
    const used = papers.filter(({ stream }) => isBTech(stream)).flatMap(({ branches }) => branches);
    res.json({
      papers: papers.map(adminPaper),
      branchNames: names,
      btechBranches: [...new Set([...Object.keys(BTECH_BRANCHES), ...used])].filter((code) => code !== ALL && code !== OPEN_ELECTIVE),
    });
  });

  const save = async (req, res) => {
    try {
      const paper = req.params.id ? await findPaper(req.params.id) : null;
      const { branchNames: names, ...body } = readDetails(req);
      const saved = await savePaper({ paper, body, branchNames: names, filePath: req.file?.path });
      res.status(paper ? 200 : 201).json({ paper: adminPaper(saved) });
    } finally {
      if (req.file) await fs.rm(req.file.path, { force: true });
    }
  };
  router.post('/', receivePdf, save);
  router.put('/:id', receivePdf, save);

  router.delete('/:id', async (req, res) => {
    await deletePaper(await findPaper(req.params.id));
    res.json({ ok: true });
  });

  return router;
}
