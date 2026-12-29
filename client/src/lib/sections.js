import { PART_NAMES } from './paper-options.js';

/** What SabYahan is for, in one line: on Home, in the footer and in the browser tab. */
export const TAGLINE = 'From your first semester to your first job';

/** The six cards on Home, each with two rows, and the links in the menu. `ready` goes on when a page is built. */
export const sections = [
  {
    to: '/pyq',
    name: 'PYQ',
    text: 'Previous year question papers',
    ready: true,
    rows: Object.entries(PART_NAMES).map(([part, name]) => ({ to: `/pyq/${part}`, name, part })),
  },
  {
    to: '/notes',
    name: 'Notes',
    text: 'Shared by students, checked by the admin',
    ready: true,
    rows: [
      { to: '/notes', name: 'Read notes' },
      { to: '/notes/upload', name: 'Upload your notes' },
    ],
  },
  {
    to: '/research',
    name: 'Research',
    text: 'Write and publish your first paper',
    ready: true,
    rows: [
      { to: '/research', name: 'Step by step' },
      { to: '/research/journals', name: 'Find a journal' },
    ],
  },
  {
    to: '/people',
    name: 'People',
    text: 'Cabins and meeting times',
    ready: false,
    rows: [
      { to: '/people', name: 'Faculty' },
      { to: '/people', name: 'Batch coordinators' },
    ],
  },
  {
    to: '/career',
    name: 'Career',
    text: 'Plan what comes after college',
    ready: false,
    rows: [
      { to: '/career', name: 'Scope of your branch' },
      { to: '/career', name: 'What to learn' },
    ],
  },
  {
    to: '/opportunities',
    name: 'Opportunities',
    text: 'Get experience while you study',
    ready: true,
    rows: [
      { to: '/opportunities/internships', name: 'Internships' },
      { to: '/opportunities/competitions', name: 'Competitions' },
    ],
  },
];
