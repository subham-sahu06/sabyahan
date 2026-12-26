import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import multer from 'multer';
import { config } from './config.js';
import { HttpError } from './lib/http-error.js';
import { adminRoutes } from './routes/admin.js';
import { noteRoutes } from './routes/notes.js';
import { paperRoutes } from './routes/papers.js';
import { searchRoutes } from './routes/search.js';

const defaultLimits = {
  uploadsPerHour: 20,
  failedLoginsPer15Min: 5,
};

export function createApp(limits = {}) {
  const settings = { ...defaultLimits, ...limits };
  const app = express();
  app.set('trust proxy', config.trustProxy);
  app.use(helmet());
  app.use(express.json({ limit: '50kb' }));
  app.use(cookieParser());

  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/notes', noteRoutes(settings));
  app.use('/api/papers', paperRoutes());
  app.use('/api/search', searchRoutes());
  app.use('/api/admin', adminRoutes(settings));
  app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));

  if (fs.existsSync(config.clientDist)) {
    app.use('/assets', express.static(path.join(config.clientDist, 'assets'), { immutable: true, maxAge: '1y' }));
    app.use(express.static(config.clientDist));
    app.get('/{*page}', (req, res) => res.sendFile(path.join(config.clientDist, 'index.html')));
  }

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof HttpError) {
      return res.status(error.status).json({ message: error.message, fields: error.fields });
    }
    if (error instanceof multer.MulterError) {
      const tooBig = error.code === 'LIMIT_FILE_SIZE';
      const message = tooBig ? 'This PDF is bigger than 20 MB' : 'The upload could not be read';
      return res.status(tooBig ? 413 : 400).json({ message, fields: { file: message } });
    }
    if (error.status >= 400 && error.status < 500) {
      return res.status(error.status).json({ message: 'The request could not be read' });
    }
    console.error(error);
    res.status(500).json({ message: 'Something went wrong on our side. Try again in a minute' });
  });

  return app;
}
