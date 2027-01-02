import { slugOf } from './paper-options.js';

/** The university this site started with. */
export const HOME_UNIVERSITY = 'NIST University';

/** Each department of VSSUT has its own page of old papers. */
const vssut = (department) => `https://www.vssut.ac.in/department/previous-question/${department}/`;

/** Google Drive shows the PDF there, and has a button to download it. */
const onDrive = (id) => `https://drive.google.com/file/d/${id}/view`;

/** For PDFs in the folders of a website. Their names have spaces and other signs in them. */
const inFolder = (folder) => (file) => folder + file.split('/').map(encodeURIComponent).join('/');

const aktu = (page) => `https://aktu.ac.in/${page}.html`;

/**
 * Universities and national institutes of Odisha, and big universities of other states. `short` is the name students use, `also` holds other names to find it by.
 * `official` are End Semester papers that the university or one of its colleges keeps open on its own website. They open there.
 * With `file` they can be searched here. `npm run papers:official` writes that list, and `paperAt` says where a paper of it opens. Without it there are only `links`.
 * A link with `mid` leads to a page that has Mid Semester papers too. `note` stands on the card of the university.
 */
export const UNIVERSITIES = [
  { short: 'NIST', name: HOME_UNIVERSITY, town: 'Berhampur' },
  {
    short: 'BPUT',
    name: 'Biju Patnaik University of Technology',
    town: 'Rourkela',
    official: {
      note: 'Official papers by subject',
      text: 'From the library of PMEC Berhampur, a government college under BPUT',
      file: '/official/bput.json',
      paperAt: onDrive,
      links: [{ name: 'Question papers', text: 'Exam years 2015-16 to 2025-26', href: 'https://sites.google.com/site/pmeclibrary2018/Services/question-papers' }],
    },
    collegesText: 'Most have the exam papers of BPUT. Autonomous colleges, like PMEC and GITA, write their own',
    colleges: [
      'Academy of Business Administration, Balasore',
      'Adarsha College of Engineering, Angul',
      'Ajay Binay Institute of Technology (ABIT), Cuttack',
      'Apex Institute of Technology and Management, Bhubaneswar',
      'Aryan Institute of Engineering and Technology (AIET), Bhubaneswar',
      'Balasore College of Engineering and Technology (BCET), Balasore',
      'Barabati Institute of Management Studies, Cuttack',
      'Barrister Ranjit Mohanty International Institute of Technology, Bhubaneswar',
      'Bhadrak Institute of Engineering and Technology (BIET), Bhadrak',
      'Bhubaneswar Engineering College (BEC), Bhubaneswar',
      'Bhubaneswar Institute of Management and Information Technology, Bhubaneswar',
      'BIITM, Bhubaneswar',
      'Biju Patnaik National Steel Institute, Puri',
      'Black Diamond College of Engineering and Technology, Jharsuguda',
      'BRM Institute of Management and Information Technology, Bhubaneswar',
      'CIPET, Bhubaneswar',
      'College of Engineering Bhubaneswar (COEB), Bhubaneswar',
      'Eklavya College of Technology and Science, Bhubaneswar',
      'Gandhi Academy of Technology and Engineering (GATE), Berhampur',
      'Gandhi Engineering College (GEC), Bhubaneswar',
      'Gandhi Institute for Education and Technology (GIET), Bhubaneswar',
      'Gandhi Institute for Technology (GIFT), Bhubaneswar',
      'Gandhi Institute of Advanced Computer and Research, Rayagada',
      'Gandhi Institute of Management Studies, Gunupur',
      'Gandhi Institute of Science and Technology, Rayagada',
      'Ghanashyam Hemalata Institute of Technology and Management, Puri',
      'GITA Autonomous College, Bhubaneswar',
      'Global Institute of Management, Bhubaneswar',
      'Government College of Engineering (GCE), Keonjhar',
      'Government College of Engineering Kalahandi (GCEK), Bhawanipatna',
      'Hi-Tech College of Engineering, Bhubaneswar',
      'Hi-Tech Institute of Technology, Bhubaneswar',
      'Indira Gandhi Institute of Technology (IGIT), Sarang',
      'Institute of Management and Information Technology (IMIT), Cuttack',
      'Institute of Professional Studies and Research, Cuttack',
      'KIIMS, Cuttack',
      'Konark Institute of Science and Technology (KIST), Bhubaneswar',
      'Krupajal Engineering College (KEC), Bhubaneswar',
      'Madhusudan Institute of Cooperative Management, Bhubaneswar',
      'Mahavir Institute of Engineering and Technology, Bhubaneswar',
      'Majhighariani Institute of Technology and Science (MITS), Rayagada',
      'Modern Institute of Technology and Management, Bhubaneswar',
      'NM Institute of Engineering and Technology (NMIET), Bhubaneswar',
      'Orissa Engineering College (OEC), Bhubaneswar',
      'Parala Maharaja Engineering College (PMEC), Berhampur',
      'RCEM, Bhubaneswar',
      'RCM, Bhubaneswar',
      'RJ School of Management Studies, Balasore',
      'Samanta Chandra Sekhar Institute of Technology and Management, Semiliguda',
      'Saraswat Institute of Management, Bhubaneswar',
      'Satyananda Institute of Management and Information Technology, Bhubaneswar',
      'Satyasai Engineering College, Balasore',
      'Srinix College of Engineering, Balasore',
      'Srusti Academy of Management, Bhubaneswar',
      'Suddhananda Engineering and Research Centre, Bhubaneswar',
      'Synergy Institute of Engineering and Technology (SIET), Dhenkanal',
      'Trident Academy of Technology (TAT), Bhubaneswar',
    ],
  },
  {
    short: 'AU',
    name: 'Anna University',
    town: 'Chennai',
    also: 'CEG MIT ACT SAP',
    official: {
      note: 'Official papers by subject',
      text: 'From the library of the university. These are the papers of its own campuses, like CEG and MIT. Affiliated colleges have other papers',
      file: '/official/anna.json',
      paperAt: inFolder('https://library.annauniv.edu/'),
      links: [{ name: 'Question bank', text: 'Exams of 2011 to 2025, by department', href: 'https://library.annauniv.edu/question_bank.php' }],
    },
  },
  {
    short: 'JNTUH',
    name: 'JNTU Hyderabad',
    town: 'Hyderabad',
    also: 'Jawaharlal Nehru Technological University',
    official: {
      note: 'Official papers by subject',
      text: 'From the student services of the university. B.Tech, regulations R18 and R16. Semester 2-2 is not there',
      file: '/official/jntuh.json',
      paperAt: inFolder('https://studentservices.jntuh.ac.in/oss/resources/files/previousQPapers/1.B.Tech/'),
      links: [{ name: 'Previous question papers', text: 'B.Tech, by regulation, semester and branch', href: 'https://studentservices.jntuh.ac.in/oss/syllabus.html?type=previousQPapers' }],
    },
  },
  {
    short: 'AKTU',
    name: 'Dr. A.P.J. Abdul Kalam Technical University',
    town: 'Lucknow',
    also: 'UPTU APJ',
    official: {
      note: 'Official papers of 2012 to 2015',
      text: 'On the website of the university, which has no newer ones. The name of each file is the subject code',
      links: [
        { name: 'Even semester 2014-15', text: 'By branch', href: aktu('evan-paper-2014-15') },
        { name: 'Odd semester 2014-15', text: 'By branch', href: aktu('question-paper-odd-sem-2014-15') },
        { name: 'Special carry over 2014-15', text: 'By branch', href: aktu('special-carry-over-2014-15') },
        { name: 'December 2014', text: 'By subject code', href: aktu('dec-2014') },
        { name: 'May 2014', text: 'By subject code', href: aktu('may-2014') },
        { name: 'December 2013', text: 'By subject code', href: aktu('dec-2013') },
        { name: 'May 2013', text: 'By subject code', href: aktu('may-2013') },
        { name: 'December 2012', text: 'By subject code', href: aktu('dec-2012') },
        { name: 'May 2012', text: 'By paper ID', href: aktu('may-2012') },
      ],
    },
  },
  {
    short: 'VTU',
    name: 'Visvesvaraya Technological University',
    town: 'Belagavi',
    official: {
      note: 'Official model papers',
      text: 'On the website of the university. It shows model papers for every scheme, but no papers of old exams',
      links: [{ name: 'Model question papers', text: 'B.E., B.Tech and B.Arch, by scheme and subject code', href: 'https://vtu.ac.in/model-question-paper-b-e-b-tech-b-arch/' }],
    },
  },
  {
    short: 'MAKAUT',
    name: 'Maulana Abul Kalam Azad University of Technology',
    town: 'Haringhata',
    also: 'WBUT West Bengal',
    official: {
      note: 'Official papers of 2009 to 2013',
      text: 'On the website of the university, which has no newer ones',
      links: [{ name: 'Question paper database', text: 'Choose the course, the stream, the semester and the year', href: 'https://qpaper.makautwb.ac.in/' }],
    },
  },
  {
    short: 'RGPV',
    name: 'Rajiv Gandhi Proudyogiki Vishwavidyalaya',
    town: 'Bhopal',
    official: {
      note: 'Official papers of Diploma',
      text: 'Papers of the Diploma exams, from Dr. B.R. Ambedkar Polytechnic College Gwalior, a government college under RGPV',
      file: '/official/rgpv.json',
      paperAt: onDrive,
      links: [{ name: 'Diploma question papers', text: 'Exams of 2014 to 2025, by paper code', href: 'https://www.polygwalior.ac.in/diploma_papers.php' }],
    },
  },
  {
    short: 'Utkal',
    name: 'Utkal University',
    town: 'Bhubaneswar',
    also: 'Vani Vihar',
    official: {
      text: 'On the website of the university',
      links: [{ name: 'Question Bank', text: 'Papers of 2019 to 2022, from MA and M.Sc to MCA, M.Tech and B.Pharm', href: 'https://utkaluniversity.ac.in/question-bank-2/' }],
    },
  },
  {
    short: 'OSOU',
    name: 'Odisha State Open University',
    town: 'Sambalpur',
    official: {
      text: 'On the website of the university',
      links: [{ name: 'Term End papers', text: 'Every exam from 2016 to 2023', href: 'https://www.osou.ac.in/previous-question-papers.php' }],
    },
  },
  { short: 'AIIMS', name: 'AIIMS Bhubaneswar', town: 'Bhubaneswar' },
  { short: 'AIPH', name: 'AIPH University', town: 'Bhubaneswar' },
  { short: 'ASBM', name: 'ASBM University', town: 'Bhubaneswar' },
  { short: 'BU', name: 'Berhampur University', town: 'Berhampur' },
  { short: 'BGU', name: 'Birla Global University', town: 'Bhubaneswar' },
  { short: 'CGU', name: 'C.V. Raman Global University', town: 'Bhubaneswar', also: 'CV Raman CVRCE' },
  { short: 'CUO', name: 'Central University of Odisha', town: 'Koraput' },
  { short: 'CUTM', name: 'Centurion University of Technology and Management', town: 'Paralakhemundi' },
  { short: 'DDU', name: 'Dharanidhar University', town: 'Keonjhar' },
  { short: 'DRIEMS', name: 'DRIEMS University', town: 'Cuttack' },
  { short: 'FMU', name: 'Fakir Mohan University', town: 'Balasore' },
  { short: 'GMU', name: 'Gangadhar Meher University', town: 'Sambalpur' },
  { short: 'GIET', name: 'GIET University', town: 'Gunupur' },
  { short: 'IIIT Bhubaneswar', name: 'IIIT Bhubaneswar', town: 'Bhubaneswar' },
  { short: 'IIM Sambalpur', name: 'IIM Sambalpur', town: 'Sambalpur' },
  { short: 'IISER Berhampur', name: 'IISER Berhampur', town: 'Berhampur' },
  { short: 'IIT Bhubaneswar', name: 'IIT Bhubaneswar', town: 'Bhubaneswar' },
  { short: 'JKU', name: 'Jagadguru Kripalu University', town: 'Cuttack' },
  {
    short: 'KIIT',
    name: 'KIIT',
    town: 'Bhubaneswar',
    also: 'Kalinga Institute of Industrial Technology',
    official: {
      note: 'Official papers of B.Pharm',
      text: 'On the website of its School of Pharmacy',
      links: [{ name: 'B.Pharm', text: 'End Semester and supplementary papers of 2024 and 2025', href: 'https://ksp.kiit.ac.in/question/' }],
    },
  },
  { short: 'KISS', name: 'KISS', town: 'Bhubaneswar', also: 'Kalinga Institute of Social Sciences' },
  { short: 'KUU', name: 'Khallikote Unitary University', town: 'Berhampur' },
  { short: 'MMU', name: 'Maa Manikeshwari University', town: 'Bhawanipatna', also: 'Kalahandi University' },
  { short: 'MLU', name: 'Madhusudan Law University', town: 'Cuttack' },
  { short: 'MSCB', name: 'Maharaja Sriram Chandra Bhanja Deo University', town: 'Baripada', also: 'North Orissa University' },
  { short: 'NLUO', name: 'National Law University Odisha', town: 'Cuttack' },
  { short: 'NIT Rourkela', name: 'NIT Rourkela', town: 'Rourkela' },
  { short: 'Odia University', name: 'Odia University', town: 'Satyabadi' },
  { short: 'OUAT', name: 'Odisha University of Agriculture and Technology', town: 'Bhubaneswar' },
  { short: 'OUHS', name: 'Odisha University of Health Sciences', town: 'Bhubaneswar' },
  { short: 'OUTR', name: 'Odisha University of Technology and Research', town: 'Bhubaneswar', also: 'CET' },
  { short: 'Rajendra', name: 'Rajendra University', town: 'Balangir' },
  { short: 'Ravenshaw', name: 'Ravenshaw University', town: 'Cuttack' },
  { short: 'RDWU', name: "Rama Devi Women's University", town: 'Bhubaneswar' },
  { short: 'SU', name: 'Sambalpur University', town: 'Burla', also: 'Jyoti Vihar' },
  { short: 'SJSV', name: 'Shri Jagannath Sanskrit Vishwavidyalaya', town: 'Puri' },
  { short: 'SOA', name: "Siksha 'O' Anusandhan", town: 'Bhubaneswar', also: 'ITER' },
  { short: 'Silicon', name: 'Silicon University', town: 'Bhubaneswar' },
  {
    short: 'SSU',
    name: 'Sri Sri University',
    town: 'Cuttack',
    official: {
      note: 'Official papers of distance courses',
      text: 'On the website of its Centre for Distance and Online Education',
      links: [{ name: 'Previous question papers', text: 'BBA, B.Com, MA Hindu Studies, MA Yoga and MPA Odissi, semester 1 of 2025', href: 'https://odl.srisriuniversity.edu.in/student-corner/old-question-paper/' }],
    },
  },
  { short: 'UUC', name: 'Utkal University of Culture', town: 'Bhubaneswar' },
  { short: 'VIMSAR', name: 'VIMSAR', town: 'Burla', also: 'Veer Surendra Sai Institute of Medical Sciences and Research' },
  { short: 'VDU', name: 'Vikram Dev University', town: 'Jeypore' },
  {
    short: 'VSSUT',
    name: 'Veer Surendra Sai University of Technology',
    town: 'Burla',
    also: 'UCE',
    official: {
      note: 'Official papers by department',
      text: 'On the website of the university',
      links: [
        { name: 'Architecture', text: 'Semester 1 to 4', href: vssut('architecture') },
        { name: 'Chemical Engineering', text: 'Papers by subject', href: vssut('chemical-engineering') },
        { name: 'Civil Engineering', text: 'B.Tech and M.Tech', href: vssut('civil-engineering') },
        { name: 'Computer Science', text: 'MCA, semester 1 to 5', href: vssut('computer-science-and-engineering') },
        { name: 'Electrical Engineering', text: 'B.Tech and M.Tech', href: vssut('electrical-engineering') },
        { name: 'Humanities', text: 'Papers of 2013 to 2016', href: vssut('humanities') },
        { name: 'Mathematics', text: 'B.Tech and M.Sc', href: vssut('mathematics') },
        { name: 'Mechanical Engineering', text: 'B.Tech and M.Tech', href: vssut('mechanical-engineering') },
        { name: 'Physics', text: 'M.Sc', href: vssut('physics') },
        { name: 'Production Engineering', text: 'B.Tech, Mid and End Semester', href: vssut('production-engineering'), mid: true },
      ],
    },
  },
  { short: 'XIM', name: 'XIM University', town: 'Puri', also: 'XIMB Xavier' },
].map((university) => ({ ...university, slug: slugOf(university.short) }));

/** The list above, and any university that has papers here without being in it. */
function everyUniversity(papers) {
  const known = new Set(UNIVERSITIES.map(({ name }) => slugOf(name)));
  const more = [...new Set(papers.map(({ university }) => university))].filter((name) => !known.has(slugOf(name)));
  return [...UNIVERSITIES, ...more.map((name) => ({ name, slug: slugOf(name) }))];
}

/** The papers of one university that are on this site. */
export const papersOf = (university, papers) => papers.filter((paper) => slugOf(paper.university) === slugOf(university.name));

export const universityAt = (slug, papers) => everyUniversity(papers).find((university) => university.slug === slug);

/** They are from End Semester exams, so in Mid Semester only the pages that have both are left. */
export function officialPapers({ official }, part) {
  if (part === 'end' || !official) return official;
  const links = official.links.filter(({ mid }) => mid);
  return links.length ? { ...official, file: undefined, links } : undefined;
}

const wordsOf = (text) => text.toLowerCase().replace(/['’]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Says if a line has all the words. The start of a word is enough, so "nist" finds NIST and not "Administration". */
export function wordFinder(text) {
  const words = wordsOf(text);
  return (line) => {
    const others = words.length ? wordsOf(line) : [];
    return words.every((word) => others.some((other) => other.startsWith(word)));
  };
}

/**
 * What the first PYQ page shows: `open` are the universities with papers of this part, `waiting` all others.
 * With words in the search box only those that fit them stay. A college brings up the university that writes its papers.
 */
export function findUniversities(papers, part, text = '') {
  const fits = wordFinder(text);
  const open = [];
  const waiting = [];
  for (const university of everyUniversity(papers)) {
    const { short = '', name, town = '', also = '', colleges = [] } = university;
    const itself = fits([short, name, town, also].join(' '));
    const fitting = itself ? [] : colleges.filter(fits);
    if (!itself && !fitting.length) continue;
    const ownPapers = papersOf(university, papers).some((paper) => paper.part === part);
    (ownPapers || officialPapers(university, part) ? open : waiting).push({ ...university, ownPapers, fitting });
  }
  return { open: open.sort((a, b) => b.ownPapers - a.ownPapers), waiting: waiting.sort((a, b) => a.name.localeCompare(b.name)) };
}
