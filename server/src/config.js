import path from 'node:path';
import { fileURLToPath } from 'node:url';

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = process.env;

export const config = {
  production: env.NODE_ENV === 'production',
  port: Number(env.PORT) || 4000,
  mongoUri: env.MONGODB_URI || '',
  sessionSecret: env.SESSION_SECRET || '',
  trustProxy: Number(env.TRUST_PROXY) || 0,
  storage: env.STORAGE || 'local',
  uploadsDir: env.UPLOADS_DIR || path.join(serverRoot, 'uploads'),
  clientDist: path.resolve(serverRoot, '../client/dist'),
  s3: {
    endpoint: env.S3_ENDPOINT || undefined,
    region: env.S3_REGION || 'auto',
    bucket: env.S3_BUCKET || '',
    accessKeyId: env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: env.S3_SECRET_ACCESS_KEY || '',
  },
};

export function requireConfig(...names) {
  const envNames = { mongoUri: 'MONGODB_URI', sessionSecret: 'SESSION_SECRET' };
  const missing = names.filter((name) => !config[name]).map((name) => envNames[name]);
  if (missing.length) {
    console.error(`Missing in server/.env: ${missing.join(', ')}. See server/.env.example.`);
    process.exit(1);
  }
}
