/**
 * Reads what a library wrote into the name of a question paper, like
 * "ANALOG COMMUNICATION -HRB232-ECE-ETC-3BPE-19-20.pdf" or "Big Data, B-Tech, 6th sem Regular Exam, CSE, 2025-26.pdf".
 * Every year has its own way to write it. Only the subject comes first everywhere, so the name is cut where the rest begins.
 */

const BRANCHES =
  'AEIECSE|AEIE|AEI|AERO|AE|AGRI|AIE|APP|AQA|AUTO|AUT|BIO|BIOMED|BIOTECH|BT|CADCAM|CE|CHEM|CHE|CIVIL|CIV|CSEAI|CSE|CS|CST|DRUGS?|ECE|EC|EEE|EE|EIE|ELE|EPSE|EPS|ETC|ENV|FASHION|IEE|IEM|IE|IT|MANUFAC|MANUFEC|MANUTECH|MANUTEC|MECH|MEC|ME|METTA|META|MET|MMEAM|MME|MINERAL|MINING|MIN|PEE|PE|PLASTIC|PLA|PROD|PT|TECH|TEXTILE|TEX|TE|TT';
const DEPARTMENTS = 'CHEMICAL|CIVIL|ELECTRICAL|ELECTRONICS|INDUSTRIAL|MECHANICAL|PRODUCTION';
const DEPARTMENT_STARTS =
  'COMPUTER\\s|ELECTR|MECHANIC|CHEMI|METAL|AERO|AUTO|BIO|CIVIL|INDUSTRIAL|APPLIED\\s+ELECTRO|PRODUC|MANUFAC|MINING|MINERAL|TEXTILE|PLASTIC|STRUCT|THERMAL|POWER|PHARMA|HPTE|HPE';

/** "6TH SEMESTER", "5th", "2ndsem" or "3 sem" */
const SEMESTER = '(\\d{1,2})\\s*(?:(?:ST|ND|RD|TH)(?=S|[^A-Z]|$)|N?\\s*SEM)';

/** The places where the subject can end. */
const ENDS = [
  /[\s,(-]*\b[BM][\s.-]{0,2}(?:I?TECH|PHARM|PLAN|ARCH)/i,
  /[\s,(-]*\b(?:MBA|MCA|IMBA|BBA|BCA)\b/i,
  new RegExp(`[\\s,(-]*${SEMESTER}`, 'i'),
  /[\s,(-]+[12]\s*(?:DN|NSD|SAT|D)\b/i,
  /[\s,(-]+(?:Q\.?\s*CODE|[A-Z]{1,3}-?\d{3,4}[A-Z]?)\b/,
  /\s*_/,
  /[\s,(-]*20[12]\d\s*-\s*(?:20)?[12]\d/,
  /[\s,(-]+(?:20[12]\d|[12]\d\s*-\s*[12]\d)\b/,
  /[\s,(-]*SEM(?:ESTER|ISTAR)/i,
  /[\s,(-]+(?:REGULAR|BACK|SPECIAL|BRANCH|SEM|EXAM|EXAMINATION)\b/i,
  /[\s,(-]+(?:FOR\s+)?ALL\s+BRANCH/i,
  /\s+-\s+[A-Z]$/,
  /[\s-]+Tech$/i,
  new RegExp(`\\s*[-,]\\s*(?=(?:${BRANCHES})(?:\\s*(?:[-,&/(.]|\\d|$)|\\s+(?:${BRANCHES}|ENGG)\\b))`),
  // "Chemical Reaction Engineering-Chemical" ends at the hyphen, "Bio-Chemical Engineering" does not.
  new RegExp(`(?<=.{10})[-,](?=(?:${DEPARTMENTS})(?:\\s+ENGG|\\s+ENGINEERING|\\s*[-,&.]|$))`, 'i'),
  new RegExp(`(?:\\s[-,]\\s*|[-,]\\s+)(?=(?:${DEPARTMENT_STARTS}))`, 'i'),
];

const ROMAN = /^(?:I{1,3}|IV|VI{0,3}|IX|X)$/i;
const SMALL = new Set(['a', 'an', 'and', 'by', 'for', 'from', 'in', 'into', 'its', 'of', 'on', 'or', 'the', 'through', 'to', 'under', 'using', 'with']);
const CAPITALS = new Set(
  'AC AI ASIC CAD CAE CAM CFD CIM CMOS CNC DBMS DC DSP EHV ERP FACTS FEM GIS GPS HR HRM HT HVAC HVDC IC IOT IPR IT LT MATLAB MEMS MIS ML NDT OOP OOPS PCB PLC RCC RDBMS RF SCADA SOC SQL TQM TV UAV UML VHDL VLSI XML'.split(' '),
);

/** Words that the library typed wrongly or in two ways, after the one to use. */
const SPELLING = Object.fromEntries(
  [
    'advanced: adcanced advamced advanceed advance',
    'aerodynamics: aerodyanmics',
    'algorithms: algorthims',
    'alternative: alteranative',
    'analysis: analyisis',
    'analytics: analyics',
    'architecture: architechure architectur',
    'automotive: automative aetomative autemotive',
    'bearing: bearinng',
    'behaviour: behavior',
    'biopharmaceutics: bipharmaceutics',
    'biostatistics: biostatics',
    'business: bussiness',
    'chassis: chasis',
    'commerce: commerece',
    'communication: comminication communicatoin',
    'components: componants',
    'conservation: conjervation',
    'construction: consstruction contruction',
    'controller: contoller',
    'controllers: contollers',
    'conversion: convertion',
    'converter: convertier',
    'corrosion: corrossion',
    'data: dat',
    'degradation: degration degardation',
    'delivery: deliverty',
    'design: desizn disign esign',
    'dynamics: dinamics',
    'economics: econimics',
    'electrical: electricl electrica',
    'electromagnetic: electromagenetic electromagentic electromagnentics',
    'electrometallurgy: electromettallurgy',
    'electronics: electroniucs electronis',
    'elements: elemenrts',
    'engineering: engg engieneering engineeri engineeri9ng engineerin engineerning enginering enginnering egnineering eng',
    'engines: engienes',
    'english: engilisg engilish',
    'environmental: enviornmental enviromental envirnmental',
    'experimental: experimemtal',
    'fatigue: fatique',
    'fiber: fibre',
    'fluidization: fludization fluidzaton',
    'fuels: fules',
    'function: functon',
    'furnaces: furnances',
    'hvdc: hdvc',
    'hydraulic: hydrolic',
    'hydraulics: hydrlics',
    'improvement: improvment',
    'instrumentation: instrumantation insturumentation',
    'integrated: integraqted intigrated',
    'intellectual: intelectual',
    'introduction: introductin',
    'kinematics: kinametics kinamatics kinmatics',
    'lubrication: lubricaton',
    'machine: mahcine mahine',
    'machinery: machinary',
    'machines: machies',
    'management: mamagement managemen mangement mgmt',
    'manufacturing: manafacturing manufactring',
    'material: metarial',
    'materials: metarials meterials mterials',
    'mathematics: matehematics matheamtics',
    'measurement: measurment',
    'mechanical: machanical',
    'mechanics: mechnics machanics',
    'metallurgical: metallugical',
    'metallurgy: metalurgy metllurgy metallurg mettallurgy mettalurgy',
    'methodology: methology',
    'mining: minig',
    'mitigation: mittigations',
    'mobile: moblie',
    'modelling: modeling',
    'modern: morden',
    'noise: niose',
    'numerical: numrical',
    'operating: opertating opertaing',
    'optimization: optimisation',
    'organization: organisation',
    'organizational: organisational orgnization orgnizational',
    'petroleum: petrolium',
    'pharmaceutical: pharmeceutical',
    'planning: planing',
    'power: powr powe',
    'product: prodoct',
    'production: productino',
    'programming: prograning',
    'protective: proctetive',
    'prototyping: phototyping',
    'random: rendom',
    'refinery: refinary',
    'refrigeration: refrigration',
    'reinforced: rainforced',
    'reliability: reliabillity',
    'remote: remot',
    'safety: sefety sefty',
    'satellite: satelite satelight',
    'science: scince',
    'semiconductor: semiconducter semiconductr semicondutor',
    'software: softwear',
    'solidification: solidication',
    'solids: soilds',
    'statistical: statical',
    'structural: structiral',
    'structure: structcture structre styructure',
    'structures: strucures structers',
    'survey: survay',
    'surveying: survaying',
    'system: sydtem',
    'systems: systemsb',
    'techniques: techniues technics',
    'telecommunication: telecommunicaton telicommunication elecommunication',
    'thermodynamics: thermodybamics theromdynamics',
    'tooling: tolling',
    'toxicological: texicological',
    'toxicology: toxiology',
    'transmission: transimission transmiission transmisison',
    'transportation: taransportation transportaion transportion trnsporation',
    'universal: univershal',
    'using: unising',
  ].flatMap((line) => {
    const [right, wrong] = line.split(': ');
    return wrong.split(' ').map((word) => [word, right]);
  }),
);

/** Names that need more than one word put right. */
const NAMES = [
  [/^alternative roots/i, 'Alternative Routes'],
  [/biochemicalengineering/i, 'Biochemical Engineering'],
  [/^build materials/i, 'Building Materials'],
  [/^designand /i, 'Design and '],
  [/^(embedded system design) communication.*/i, '$1'],
  [/^embedded system embedded systems$/i, 'Embedded Systems'],
  [/^estimation, costing/i, 'Estimating, Costing'],
  [/^mechanical measurement,? (?:metallurgy|methodology) and/i, 'Mechanical Measurement, Metrology and'],
  [/ ofautomotive/i, ' of Automotive'],
  [/solving using$/i, 'Solving using C'],
  [/^ipme and engineering/i, 'Introduction to Physical Metallurgy and Engineering'],
  [/physical methodology/i, 'Physical Metallurgy'],
  [/^ipr$/i, 'Intellectual Property Rights'],
  [/^human resources management/i, 'Human Resource Management'],
  [/^mechanics of solid$/i, 'Mechanics of Solids'],
  [/^basics (?=civil|electrical|electronics|mechanical)/i, 'Basic '],
  [/conversiondevices/i, 'Conversion Devices'],
];

function niceWord(word, first) {
  if (ROMAN.test(word) || CAPITALS.has(word.toUpperCase()) || /^\dD$/i.test(word)) return word.toUpperCase();
  const small = word.toLowerCase();
  return !first && SMALL.has(small) ? small : small.replace(/^\p{L}/u, (letter) => letter.toUpperCase());
}

/** No subject in them at all */
const NOT_A_SUBJECT = /^(?:all speciali[sz]ations|manufac$|phyto$|set-\d)/i;

/** "DATA STRUCTURE USING C" becomes "Data Structure using C". */
function niceSubject(text) {
  const clean = text
    .replace(/&/g, ' and ')
    .replace(/\bENGG\b\.?\s*/gi, 'Engineering ')
    .replace(/\s*,\s*/g, ', ')
    // The short name again at the end, like "Internet of Things (IOT)"
    .replace(/(.{8})\s*\(\s*[A-Z][A-Z\s/-]{1,7}\)$/, '$1')
    .replace(/^[A-Z]{2,4}\s*\(\s*(.{12,}?)\s*\)$/, '$1')
    .replace(/\s*\([^)]*\bENGINEERING\s*\)$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  let first = true;
  const line = (clean.match(/[\p{L}\p{N}+']+|[^\p{L}\p{N}+']+/gu) ?? [])
    .map((part) => {
      if (!/[\p{L}\p{N}]/u.test(part)) return part;
      const word = niceWord(SPELLING[part.toLowerCase()] ?? part, first);
      first = false;
      return word;
    })
    .join('')
    .replace(/\s*-\s*(?=(?:I{1,3}|IV|VI{0,3}|IX|X)\b)/g, ' ')
    .replace(/(\p{L})-\s+|\s+-(?=\p{L})/gu, (_, letter = '') => `${letter}-`);
  return NAMES.reduce((name, [wrong, right]) => name.replace(wrong, right), line);
}

/** What stands before all of it that is not the subject. Cut again, because a second one can be right before the first. */
function cutSubject(name) {
  const end = Math.min(name.length, ...ENDS.map((pattern) => name.search(pattern)).filter((at) => at > 1));
  const start = name.slice(0, end).replace(/[\s,._-]+$/, '').replace(/(.{8}) (?:CSE|ECE|EEE|ETC|MECH)$/, '$1');
  return start === name ? name : cutSubject(start);
}

/** { subject, semester, stream, attempt, branches } of a file name. What is not written there stays empty. */
export function readPaperName(fileName) {
  const name = fileName
    .replace(/\.\w{3,4}$/, '')
    .replace(/\(\d+\)\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim()
    // The code that is printed on the paper
    .replace(/^[A-Z]{1,3}\d{3,4}[\s_-]*(?=\p{L})/u, '');
  const start = cutSubject(name);
  const rest = name.slice(start.length).replace(/_/g, ' ');
  const semester = Number(new RegExp(SEMESTER, 'i').exec(rest)?.[1] ?? 0);
  const [, degree = '', kind = ''] = /\b([BM])[\s.-]{0,2}(TECH|PHARM)/i.exec(rest) ?? [];
  const regular = /\bREG/i.test(rest);
  const back = /\bBACK\b/i.test(rest);
  const branch = new RegExp(`^(?:${BRANCHES})$`);
  const subject = start
    // A 1 or 2 after a space counts subjects, like "Mathematics 1". Right after the word it only counts copies.
    .replace(/(\p{L}{3})\d$/u, '$1')
    .replace(/[\s-]1$/, ' I')
    .replace(/[\s-]2$/, ' II');
  return {
    subject: NOT_A_SUBJECT.test(subject) ? '' : niceSubject(subject),
    semester: semester >= 1 && semester <= 10 ? semester : null,
    stream: degree && `${degree.toUpperCase()}.${kind.toLowerCase() === 'tech' ? 'Tech' : 'Pharm'}`,
    attempt: regular && back ? 'Regular/Back' : back ? 'Back' : regular ? 'Regular' : '',
    branches: [...new Set(rest.toUpperCase().split(/[^A-Z]+/).filter((code) => code !== 'TECH' && branch.test(code)))],
  };
}

const ONE = { electrical: 'electric', basics: 'basic' };
const single = (word) => ONE[word] ?? (word.length < 5 || /(?:[iu]|s)s$/.test(word) ? word : word.replace(/ies$/, 'y').replace(/(ss|x|ch|sh)es$/, '$1').replace(/([^s])s$/, '$1'));

/**
 * Two ways to write one subject have the same key: "Digital System Design" and "Digital Systems Design",
 * "Geo Technical Engineering" and "Geotechnical Engineering". Empty when the text holds no subject at all, only a date.
 */
export function subjectKey(subject) {
  const words = subject.toLowerCase().split(/[^\p{L}\p{N}+]+/u).filter((word) => word && !SMALL.has(word));
  return words.some((word) => /^\p{L}{3,}/u.test(word)) || subject.length < 8 ? words.map(single).join('') : '';
}
