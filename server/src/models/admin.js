import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
  {
    // A fixed value with a unique index keeps this to one admin.
    slot: { type: String, default: 'only', unique: true, immutable: true },
    username: { type: String, required: true },
    passwordHash: { type: String, required: true },
    sessionVersion: { type: Number, default: 1 },
  },
  { timestamps: true },
);

export const Admin = mongoose.model('Admin', adminSchema);

export async function setAdmin(username, password) {
  const passwordHash = await bcrypt.hash(password, 12);
  return Admin.findOneAndUpdate(
    { slot: 'only' },
    { $set: { username, passwordHash }, $inc: { sessionVersion: 1 } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: false },
  );
}

// Compared when the username is wrong, so both cases take the same time.
const unusedHash = bcrypt.hash('no-admin-has-this-password', 12);

export async function checkLogin(username, password) {
  const admin = await Admin.findOne({ slot: 'only' });
  const nameMatches = admin?.username.toLowerCase() === username.toLowerCase();
  const passwordMatches = await bcrypt.compare(password, nameMatches ? admin.passwordHash : await unusedHash);
  return nameMatches && passwordMatches ? admin : null;
}
