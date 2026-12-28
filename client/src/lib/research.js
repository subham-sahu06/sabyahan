/** Everything on the Research pages, in the order a student needs it. */

/** The way to a published paper. The steps are counted through all four stages. */
export const STAGES = [
  {
    name: 'Get ready',
    text: 'The work comes before the paper',
    steps: [
      { name: 'Pick one small problem', text: 'Take it from a subject or project you know, and ask a teacher to guide you' },
      {
        name: 'Read what others did',
        text: 'Find recent papers on it. Note what each one did and what is still missing',
        link: { name: 'Google Scholar', href: 'https://scholar.google.com/' },
      },
      { name: 'Do the work', text: 'Build it, test it or collect the data. Keep every result and compare it with an older method' },
    ],
  },
  {
    name: 'Write',
    text: 'Follow the format and stay honest',
    steps: [
      {
        name: 'Use the right format',
        text: 'Every conference and journal tells you which template to use. Write your paper inside it',
        link: { name: 'IEEE templates', href: 'https://www.ieee.org/conferences/publishing/templates.html' },
      },
      {
        name: 'Name your sources',
        text: 'Every idea, picture or line that is not yours needs a reference. Zotero makes the list for free',
        link: { name: 'Zotero', href: 'https://www.zotero.org/' },
      },
      { name: 'Check it', text: 'Ask your college for a plagiarism check and let your teacher read it. If you used AI tools, say so in the paper' },
    ],
  },
  {
    name: 'Conference first',
    text: 'A shorter paper, a quicker reply, and you present it yourself',
    steps: [
      {
        name: 'Choose a real conference',
        text: 'See who runs it and who publishes its papers. The call for papers has the topics and the last date',
        link: { name: 'Check a conference', href: 'https://thinkcheckattend.org/' },
      },
      { name: 'Send it and wait', text: 'Reviewers say yes, ask for changes or say no. After a no, make it better and send it to another one' },
      { name: 'Register and present', text: 'Pay the fee, send the final copy and give your talk. Then your paper comes out with the others' },
    ],
  },
  {
    name: 'Then a journal',
    text: 'A longer paper and a deeper review, often over several months',
    steps: [
      { name: 'Add new work', text: 'A journal wants more than your conference paper. Add new results and name the conference paper as a source' },
      {
        name: 'Send it to one journal',
        text: 'Get a list from a finder and check the journal. Never send a paper to two journals at the same time',
        link: { name: 'Find a journal', to: '/research/journals' },
      },
      {
        name: 'Help people find it',
        text: 'Put the link of your paper in your CV. Make a free ORCID iD and a Google Scholar profile',
        link: { name: 'ORCID iD', href: 'https://orcid.org/' },
      },
    ],
  },
];

export const PARTS = [
  { name: 'Title', text: 'What the paper is about, in one clear line' },
  { name: 'Abstract', text: 'The problem, what you did and what came out, in up to 250 words' },
  { name: 'Introduction', text: 'Why the problem matters and what is new in your work' },
  { name: 'Related work', text: 'What others did before you and what they left open' },
  { name: 'Method', text: 'How you did it, so that someone else can do it again' },
  { name: 'Results', text: 'What came out, with tables and graphs' },
  { name: 'Conclusion', text: 'What it means, where it falls short and what comes next' },
  { name: 'References', text: 'Every paper, website and data set you used' },
];

export const FINDERS = [
  { name: 'Elsevier Journal Finder', text: 'Journals of Elsevier. Paste your title and abstract', href: 'https://journalfinder.elsevier.com/' },
  { name: 'Springer Nature Journals', text: 'Journals of Springer Nature. Search with a keyword', href: 'https://link.springer.com/journals' },
  { name: 'Wiley Journal Finder', text: 'Journals of Wiley. Paste your title and abstract', href: 'https://www.wiley.com/en-in/journal-finder/abstract' },
  { name: 'IEEE Publication Recommender', text: 'Journals and conferences of IEEE, for CSE, ECE and EEE', href: 'https://publication-recommender.ieee.org/home' },
  {
    name: 'Taylor & Francis Journal Suggester',
    text: 'Journals of Taylor & Francis. Paste your abstract',
    href: 'https://authorservices.taylorandfrancis.com/publishing-your-research/choosing-a-journal/journal-suggester/',
  },
  { name: 'MDPI Journal Finder', text: 'Journals of MDPI. All are open access, so look at the fee', href: 'https://www.mdpi.com/about/journalfinder' },
  { name: 'Jane', text: 'Journals for biology and medicine. Paste your abstract', href: 'https://jane.biosemantics.org/' },
  { name: 'LetPub Journal Selector', text: 'Many publishers. Filter more than 10,000 journals', href: 'https://www.letpub.com/journal-selector' },
];

export const CHECKS = [
  { name: 'Scopus Sources', text: 'Is the journal in Scopus, and is it still active there?', href: 'https://www.scopus.com/sources' },
  { name: 'Scimago (SJR)', text: 'How does it rank in its field, from Q1 at the top to Q4?', href: 'https://www.scimagojr.com/' },
  { name: 'Master Journal List', text: 'Is it in Web of Science, the list for SCI and SCIE?', href: 'https://mjl.clarivate.com/' },
  { name: 'Think. Check. Submit.', text: 'What should you ask before you trust a journal?', href: 'https://thinkchecksubmit.org/journals/' },
];

export const WARNINGS = [
  'It promises to accept your paper, or to publish it in a few days',
  'Its mails praise you and ask for a paper on any subject',
  'It tells you about the fee only after your paper is accepted',
  'It shows a Scopus logo, but Scopus Sources does not list it',
  'It says “UGC approved”. UGC ended that list in February 2025',
  'Its name or website is a copy of a known journal',
];

export const WORDS = [
  {
    name: 'Where papers come out',
    words: [
      { name: 'Conference', text: 'A meeting where researchers present their papers' },
      { name: 'Proceedings', text: 'All papers of one conference, published together' },
      { name: 'Journal', text: 'A research magazine that comes out through the whole year' },
      { name: 'Call for papers', text: 'The notice of a conference with its topics, format and last date' },
      { name: 'Peer review', text: 'Other researchers read your paper and judge it' },
      { name: 'Camera-ready copy', text: 'The final file you send after your paper is accepted' },
      { name: 'Preprint', text: 'A copy you put online before the review, for example on arXiv' },
    ],
  },
  {
    name: 'How journals are judged',
    words: [
      { name: 'Indexed', text: 'Listed in a database that checks a journal before it adds it' },
      { name: 'Scopus', text: 'One such database, run by Elsevier' },
      { name: 'Web of Science', text: 'Another one, run by Clarivate. SCIE is its big list for science, often just called SCI' },
      { name: 'Citation', text: 'Another paper names yours as a source' },
      { name: 'Impact factor', text: 'How often the recent papers of a journal are cited, on average' },
      { name: 'Q1 to Q4', text: 'The journals of one field in four equal groups. Q1 is the top one' },
      { name: 'UGC-CARE', text: 'The old journal list of UGC. It ended in February 2025' },
    ],
  },
  {
    name: 'Names, numbers and fees',
    words: [
      { name: 'First author', text: 'Usually the person who did most of the work' },
      { name: 'Corresponding author', text: 'The person who sends the paper and answers the editor' },
      { name: 'ORCID iD', text: 'Your own free number as an author, so nobody mixes you up with someone else' },
      { name: 'DOI', text: 'A number that always leads to the same paper' },
      { name: 'ISSN', text: 'The number of a journal. Search with it, because a name can be copied' },
      { name: 'Open access', text: 'Everyone can read the paper for free' },
      { name: 'APC', text: 'The fee an open access journal takes from the author. Many other journals take none' },
    ],
  },
];
