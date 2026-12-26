import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { Admin } from '../models/admin.js';
import { HttpError } from './http-error.js';

const COOKIE = 'sabyahan_admin';
const HOURS = 12;

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'strict',
  secure: config.production,
  path: '/api/admin',
});

export function startSession(res, admin) {
  const token = jwt.sign({ v: admin.sessionVersion }, config.sessionSecret, {
    algorithm: 'HS256',
    subject: admin.id,
    expiresIn: `${HOURS}h`,
  });
  res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: HOURS * 60 * 60 * 1000 });
}

export function endSession(res) {
  res.clearCookie(COOKIE, cookieOptions());
}

export async function requireAdmin(req, res, next) {
  let claims;
  try {
    claims = jwt.verify(req.cookies[COOKIE] ?? '', config.sessionSecret, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Log in to continue');
  }
  // Changing the password raises the version, which ends every older session.
  const admin = await Admin.findOne({ _id: claims.sub, sessionVersion: claims.v });
  if (!admin) throw new HttpError(401, 'Log in to continue');
  req.admin = admin;
  next();
}
