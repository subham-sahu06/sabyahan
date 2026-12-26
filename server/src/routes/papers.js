import express from 'express';
import mongoose from 'mongoose';
import { HttpError } from '../lib/http-error.js';
import { sendPdf } from '../lib/send-pdf.js';
import { publicBranchNames } from '../models/branch.js';
import { branchesByStream, LIST_ORDER, Paper, paperFileName, PARTS, publicPaper } from '../models/paper.js';

export function paperRoutes() {
  const router = express.Router();

  // The whole list in one answer. The page filters it, so every choice is instant.
  router.get('/', async (req, res) => {
    const filter = typeof req.query.part === 'string' && Object.hasOwn(PARTS, req.query.part) ? { part: req.query.part } : {};
    const [papers, streams, names] = await Promise.all([
      Paper.find(filter).sort(LIST_ORDER),
      branchesByStream(),
      publicBranchNames(),
    ]);
    res.json({ papers: papers.map((paper) => publicPaper(paper, streams)), branchNames: names });
  });

  const send = (inline) => async (req, res) => {
    const paper = mongoose.isValidObjectId(req.params.id) && (await Paper.findById(req.params.id));
    if (!paper) throw new HttpError(404, 'This paper is not available');
    await sendPdf(res, { fileKey: paper.fileKey, size: paper.size, fileName: paperFileName(paper) }, { inline });
  };
  router.get('/:id/view', send(true));
  router.get('/:id/download', send(false));

  return router;
}
