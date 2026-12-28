import mongoose from 'mongoose';
import { BTECH_BRANCHES, OPEN_ELECTIVE } from '../lib/first-year.js';

/** The full name behind a short branch code. The B.Tech ones are fixed and need no row here. */
const branchSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
});

export const Branch = mongoose.model('Branch', branchSchema);

export async function branchNames() {
  const rows = await Branch.find().sort({ code: 1 }).lean();
  return { ...Object.fromEntries(rows.map(({ code, name }) => [code, name])), ...BTECH_BRANCHES, [OPEN_ELECTIVE]: 'OE - Open Elective' };
}

/** The same names for the public pages, where a stream can also have the card "All branches". */
export const publicBranchNames = async () => ({ ...(await branchNames()), ALL: 'All branches' });
