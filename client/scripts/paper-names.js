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
  'AC AI AIML ASIC CAD CAE CAM CFD CIM CMOS CNC DBMS DC DSP EHV ERP FACTS FEM GIS GPS HR HRM HT HVAC HVDC IC IOT IP IPR IT LT MATLAB MEMS MIS ML NDT OOP OOPS PCB PLC RCC RDBMS RF SCADA SDD SOC SQL SSAD TCP TQM TV UAV UML VHDL VLSI XML'.split(' '),
);

/** Words that the library typed wrongly or in two ways, after the one to use. */
const SPELLING = Object.fromEntries(
  [
    'accommodation: accomodation',
    'adjustment: adustment',
    'advanced: adcanced advamced advanceed advance aavanced',
    'aerodynamics: aerodyanmics',
    'algorithms: algorthims',
    'alloys: allovs',
    'alternative: alteranative',
    'analysis: analyisis',
    'analytics: analyics',
    'applications: apllications',
    'architecture: architechure architectur',
    'artificial: artifical',
    'automation: automotion',
    'automotive: automative aetomative autemotive',
    'bearing: bearinng',
    'behaviour: behavior beheviour',
    'biomaterials: biomaterialsals',
    'biomedical: biomedicai',
    'biopharmaceutics: bipharmaceutics',
    'biostatistics: biostatics',
    'business: bussiness',
    'characterisation: charecterisation',
    'chassis: chasis',
    'chemistry: chemisry c4iemistry',
    'circuit: cricuit',
    'cmos: cmoss',
    'commerce: commerece',
    'commissioning: commisioning',
    'communication: comminication communicatoin communicaton communcation communucation',
    'compiler: complier',
    'components: componants',
    'computational: comutational',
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
    'design: desizn disign esign desigh',
    'digital: diqital digitla',
    'dynamics: dinamics dynaiviics',
    'economics: econimics',
    'electrical: electricl electrica electrial',
    'electro: electr',
    'electromagnetic: electromagenetic electromagentic electromagnentics',
    'electrometallurgy: electromettallurgy',
    'electronic: electonic',
    'electronics: electroniucs electronis',
    'elements: elemenrts',
    'engineering: engg engieneering engineeri engineeri9ng engineerin engineerning enginering enginnering egnineering eng engnieering engieering enigineering engeneering engineeering engineeriog',
    'engines: engienes',
    'english: engilisg engilish',
    'entrepreneurship: entrepremeurship',
    'environment: environement',
    'environmental: enviornmental enviromental envirnmental environmenmtal',
    'equipment: equipement equiment',
    'estimation: estimatiqn',
    'experimental: experimemtal',
    'fatigue: fatique',
    'fiber: fibre',
    'fixtures: fixures',
    'fluidization: fludization fluidzaton',
    'fuels: fules',
    'function: functon',
    'functions: funtions',
    'fundamentals: fundamemtals',
    'furnaces: furnances',
    'geodesy: geodecy',
    'hvdc: hdvc',
    'hydraulic: hydrolic',
    'hydraulics: hydrlics',
    'improvement: improvment',
    'information: informaion infomation',
    'instrumentation: instrumantation insturumentation instrumenation',
    'integrated: integraqted intigrated integated integerated',
    'intellectual: intelectual',
    'internal: intenal',
    'introduction: introductin inrtoduction inrotduction',
    'irrigation: iriigation lrrigation',
    'kinematics: kinametics kinamatics kinmatics',
    'language: laguage',
    'learning: learninig',
    'legislation: legistation',
    'lubrication: lubricaton',
    'machine: mahcine mahine',
    'machinery: machinary',
    'machines: machies mchines',
    'maintenance: maintanence maintenence',
    'management: mamagement managemen mangement mgmt managament aaanagement',
    'manufacturing: manafacturing manufactring mafacturing',
    'material: metarial',
    'materials: metarials meterials mterials materialsal materialsals materals',
    'mathematics: matehematics matheamtics',
    'measurement: measurment',
    'mechanical: machanical',
    'mechanics: mechnics machanics mecahnics',
    'metallurgical: metallugical',
    'metallurgy: metalurgy metllurgy metallurg mettallurgy mettalurgy metahurgy',
    'methodology: methology',
    'mining: minig miniong',
    'mitigation: mittigations',
    'mobile: moblie',
    'modelling: modeling',
    'modern: morden',
    'multimedia: multimedta',
    'noise: niose',
    'numerical: numrical',
    'object: obect',
    'operating: opertating opertaing',
    'optimization: optimisation',
    'organization: organisation orgainzation',
    'organizational: organisational orgnization orgnizational',
    'petroleum: petrolium',
    'pharmaceutical: pharmeceutical',
    'photogrammetry: photogrammtery',
    'planning: planing',
    'power: powr powe',
    'prefabricated: prefabrigated',
    'principles: prinicples prinples',
    'probability: proability probabiligy',
    'processing: processinq',
    'product: prodoct',
    'production: productino producion',
    'programming: prograning progamming programing prograimming programwiing',
    'protective: proctetive',
    'prototyping: phototyping',
    'quantitative: quantitive',
    'random: rendom',
    'refinery: refinary',
    'refrigeration: refrigration',
    'reinforced: rainforced',
    'reliability: reliabillity',
    'remote: remot',
    'safety: sefety sefty',
    'satellite: satelite satelight',
    'scheduling: scheuling',
    'science: scince',
    'security: securityy',
    'semiconductor: semiconducter semiconductr semicondutor',
    'signal: siqnal',
    'simulation: stimulation',
    'software: softwear',
    'solid: soled',
    'solidification: solidication',
    'solids: soilds',
    'statistical: statical',
    'strength: strenght',
    'structural: structiral',
    'structure: structcture structre styructure strusture',
    'structures: strucures structers structurers',
    'survey: survay',
    'surveying: survaying',
    'sustainable: sustaiable',
    'system: sydtem',
    'systems: systemsb',
    'techniques: techniues technics tectiniques technigues techbiques techiques techniaues',
    'technologies: technologiesg technologes',
    'technology: technlogy',
    'telecommunication: telecommunicaton telicommunication elecommunication',
    'theory: theoryy',
    'thermodynamics: thermodybamics theromdynamics thermodynamcis',
    'tooling: tolling',
    'toxicological: texicological',
    'toxicology: toxiology',
    'transmission: transimission transmiission transmisison',
    'transportation: taransportation transportaion transportion trnsporation',
    'universal: univershal',
    'using: unising',
    'wearable: werable',
    'wireless: wireles',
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
  [/^mlops$/i, 'MLOps'],
  [/^devops$/i, 'DevOps'],
  [/^cad ?cam$/i, 'CAD/CAM'],
  [/\btcpip\b/i, 'TCP/IP'],
  [/ m\/c$/i, ' Machinery'],
  [/\s*\(incl\..*$/i, ''],
  [/^human resources management/i, 'Human Resource Management'],
  [/^mechanics of solid$/i, 'Mechanics of Solids'],
  [/^basics (?=civil|electrical|electronics|mechanical)/i, 'Basic '],
  [/conversiondevices/i, 'Conversion Devices'],
  [/electronicsengineering/i, 'Electronics Engineering'],
  [/^geoinformaticsfor /i, 'Geoinformatics for '],
  [/^biomems$/i, 'Bio MEMS'],
  [/'+$/, ''],
  [/andmicrocontroller/i, 'and Microcontroller'],
  [/andstart-ups/i, 'and Start-Ups'],
  [/^ad\. /i, 'Advanced '],
  [/^app\. /i, 'Applied '],
  [/ app\.$/i, ' Applications'],
  [/ comp\. /i, ' Computer '],
  [/^drg\. estg\. /i, 'Drawing, Estimating '],
  [/ drg\.$/i, ' Drawing'],
  [/ eco\. /i, ' Economics '],
  [/^intro\. /i, 'Introduction '],
  [/ manag\.$/i, ' Management'],
  [/^mech\. /i, 'Mechanical '],
  [/ tech\.$/i, ' Technology'],
  [/^wet\. /i, 'Wet '],
  [/ measuring ins(?:tru)?$/i, ' Measuring Instruments'],
  [/ (hardware|jigs)\. /i, ' $1, '],
  [/\bmaths\b/i, 'Mathematics'],
  [/\bautocad\b/i, 'AutoCAD'],
  [/^proe \( creo design \)$/i, 'Pro/E (Creo Design)'],
  [/^mf93s1 /i, ''],
  [/^sdc it23s01 mernstack$/i, 'MERN Stack'],
];

function niceWord(word, first) {
  if (ROMAN.test(word) || CAPITALS.has(word.toUpperCase()) || /^\dD$/i.test(word)) return word.toUpperCase();
  const small = word.toLowerCase();
  return !first && SMALL.has(small) ? small : small.replace(/^\p{L}/u, (letter) => letter.toUpperCase());
}

/** No subject in them at all */
const NOT_A_SUBJECT = /^(?:all speciali[sz]ations|manufac$|phyto$|set-\d)/i;

/** "DATA STRUCTURE USING C" becomes "Data Structure using C". */
export function niceSubject(text) {
  const clean = text
    .replace(/&/g, ' and ')
    .replace(/\bENGG\b\.?\s*/gi, 'Engineering ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/(\S)\(/g, '$1 (')
    .replace(/(?<=\p{L}{4})[\s-]+([12])$/u, (_, number) => (number === '1' ? ' I' : ' II'))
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

/**
 * One entry for each subject: { name, papers }, by name. Each row is [subject, paper], and a paper is
 * [exam year, what else is known about the exam, branches, where the PDF is]. It is that short because there are thousands of them.
 * The newest year comes first, and inside a year the order of the rows stays.
 */
export function bySubject(rows) {
  const subjects = new Map();
  for (const [subject, paper] of rows) {
    const key = subjectKey(subject);
    if (!key) continue;
    if (!subjects.has(key)) subjects.set(key, { names: new Map(), papers: [] });
    const { names, papers } = subjects.get(key);
    names.set(subject, (names.get(subject) ?? 0) + 1);
    papers.push(paper);
  }
  return [...subjects.values()]
    .map(({ names, papers }) => ({
      // Of two ways to write a subject the more common one is its name.
      name: [...names].sort((a, b) => b[1] - a[1])[0][0],
      papers: papers.sort((a, b) => b[0].localeCompare(a[0])),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Nov' 13", "FebruaryMarch-2022" or "APR_MAY 2025": { year: '2013', months: 'Nov', order } with the later month in `order`. Null without a year. */
export function readExam(text) {
  const [, year] = /(?:^|\D)(20\d\d|\d\d)(?:\D*$|\D)/.exec(text) ?? [];
  if (!year) return null;
  const found = [...text.matchAll(/jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|juy/gi)].map(([name]) => MONTHS.indexOf(name.toLowerCase() === 'juy' ? 'Jul' : name[0].toUpperCase() + name.slice(1).toLowerCase()));
  return { year: year.length === 2 ? `20${year}` : year, months: [...new Set(found)].map((month) => MONTHS[month]).join('/'), order: Math.max(0, ...found) };
}
