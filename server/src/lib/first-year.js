/** The university this site started with. Papers that name no other university are its papers. */
export const HOME_UNIVERSITY = 'NIST University';

/** Branches of B.Tech differ only from semester 3. Before that every branch studies the same subjects. */
export const BTECH_BRANCHES = {
  CAI: 'CAI - CSE (AI & ML)',
  CDS: 'CDS - CSE (Data Science)',
  CSE: 'CSE - Computer Science & Engineering',
  CST: 'CST - Computer Science & Technology',
  CVL: 'CVL - Civil Engineering',
  ECE: 'ECE - Electronics & Communication Engineering',
  EEE: 'EEE - Electrical & Electronics Engineering',
  ELE: 'ELE - Electrical Engineering',
  ITG: 'ITG - Information Technology',
  MEC: 'MEC - Mechanical Engineering',
};

/** A subject that students choose for themselves. It is nobody's branch paper, so it gets a card of its own next to the branches. */
export const OPEN_ELECTIVE = 'OE';

export const isBTech = (stream) => stream.toLowerCase().replace(/[^a-z0-9]/g, '') === 'btech';

export const isFirstYear = ({ stream, semester }) => isBTech(stream) && semester <= 2;
