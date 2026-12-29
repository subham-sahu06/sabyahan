/**
 * Everything on the Opportunities pages.
 *
 * exact: the days on the official page of this year. usual: the months of every year. See opportunity-dates.js.
 * videos: free ones on YouTube, sorted by the language that is spoken in them.
 * When a new year comes, change `exact` and the sentences that hold a date.
 */

export const GROUPS = {
  internships: { name: 'Internships', text: 'Paid work and research in India, abroad or from home. The nearest date is on top' },
  competitions: { name: 'Competitions', text: 'Show an idea, a product or an invention to the world. The nearest date is on top' },
};

export const OPPORTUNITIES = [
  {
    slug: 'jncasr',
    group: 'internships',
    name: 'JNCASR Summer Research Fellowship',
    text: 'Two months in a research lab in Bengaluru',
    gets: '₹12,500 a month',
    who: 'B.Tech, B.Sc and M.Sc',
    exact: { closes: '2027-01-15' },
    usual: [[12, 1]],
    apply: 'https://www.jncasr.ac.in/node/1259',
    facts: [
      { name: 'Who can apply', value: 'B.Tech, B.Sc and M.Sc', text: 'B.Tech up to 3rd year, B.Sc up to 2nd year, M.Sc 1st year. 65% in class 10 and 12, and 60% in your degree' },
      { name: 'You get', value: '₹12,500 a month', text: 'For your stay and food, and the train fare to Bengaluru and back' },
      { name: 'Where', value: 'Bengaluru', text: 'Two months without a break, between April and July' },
      { name: 'Cost', value: '₹500', text: 'For the form. You pay it online when you send it' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'Before you open the form',
        steps: [
          { name: 'Choose your subject', text: 'Life, chemical, physical, materials or engineering sciences. Read what the labs of that subject work on' },
          { name: 'Ask one teacher', text: 'A teacher who knows your work has to write a letter for you. Ask early and say what you want to do there' },
          { name: 'Collect your marks', text: 'Class 10, class 12 and every semester. Check that you have the 65% and the 60%' },
        ],
      },
      {
        name: 'Apply',
        text: 'Only online, on the website of JNCASR',
        steps: [
          { name: 'Fill in the form', text: 'Say in your own words what you want to learn and why. Do not copy it from somewhere' },
          { name: 'Pay and send', text: 'After you pay the ₹500, your teacher gets a mail with a link for the letter' },
          { name: 'Check the letter', text: 'Ask your teacher to send it before the last date. Without it your form is not complete' },
        ],
      },
    ],
    choose: ['They go by your marks', 'They read the letter of your teacher', 'Your subject has to fit a lab that has a place'],
    keep: ['Mark sheets of class 10 and 12', 'Mark sheets of all semesters', 'Name and mail address of one teacher'],
    dates: [
      { when: 'December', what: 'The form opens' },
      { when: 'January', what: 'Last date. In 2027 it is 15 January' },
      { when: 'April to July', what: 'Two months in the lab' },
    ],
    videos: {
      english: [
        { id: '68Y5BLkzDjQ', title: 'Summer Research Fellowship by JNCASR: eligibility and how to apply', channel: 'The Hypothetical Researcher', length: '13:11' },
        { id: 'OH8r2rmeJfc', title: 'JNCASR SRFP 2027: fellowship and travel support', channel: 'info-space', length: '7:11' },
      ],
      hindi: [
        { id: 'h40y-NwbaOE', title: 'JNCASR Summer Fellowship 2027: eligibility, stipend and last date', channel: 'PW IIT JAM & CUET PG', length: '12:35' },
        { id: 'vuCuyZruqj8', title: 'JNCASR SRFP 2027: ₹12,500 a month', channel: 'BSc Wallah', length: '10:36' },
      ],
      hinglish: [
        { id: 'xZpFTb_lZew', title: 'Summer Research Fellowship 2027 at JNCASR', channel: 'PW B. Pharm', length: '7:05' },
        { id: 'uN0QcB6YMGs', title: 'JNCASR SRFP 2027: eligibility and how to apply', channel: 'Bansal Biology', length: '3:40' },
      ],
    },
  },
  {
    slug: 'cern',
    group: 'internships',
    name: 'CERN Summer Student Programme',
    text: 'Two months at CERN in Geneva, home of the largest particle collider in the world',
    gets: 'CHF 94 a day',
    who: 'Engineering, CS and physics, after 3 years',
    exact: { closes: '2027-01-21' },
    usual: [[11, 1]],
    apply: 'https://careers.cern/?p=747',
    facts: [
      { name: 'Who can apply', value: 'After 6 semesters', text: 'Bachelor\'s and Master\'s students of physics, engineering or computer science. India is an associate member, and other countries can apply too' },
      { name: 'You get', value: 'CHF 94 a day', text: 'Free of tax, plus health insurance. CERN can also pay for the journey' },
      { name: 'Where', value: 'Geneva, Switzerland', text: 'Two months from the middle of June' },
      { name: 'Cost', value: 'Free', text: 'The form costs nothing. Make your passport early, it takes time' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'Start weeks before the last date',
        steps: [
          { name: 'Finish one good project', text: 'Code, electronics, data or physics. Put it on GitHub or explain it on two pages' },
          { name: 'Write your CV', text: 'One or two pages in English with your projects, your skills and your marks' },
          { name: 'Ask one teacher', text: 'CERN wants one letter from a teacher who can say what you did yourself. Send them your CV' },
        ],
      },
      {
        name: 'Apply',
        text: 'Only online, on careers.cern',
        steps: [
          { name: 'Collect the papers', text: 'Official mark sheets and a letter from the college that you study there, all in English' },
          { name: 'Fill in the form', text: 'It takes about 15 minutes. Name the tools you used and what you built with them' },
          { name: 'Check the letter', text: 'It has to reach CERN before the last date, so ask your teacher once more' },
        ],
      },
    ],
    choose: ['Your skills have to fit the project of a team', 'Projects you built yourself', 'The letter of your teacher', 'Good English'],
    keep: ['CV in English', 'One letter from a teacher', 'Official mark sheets', 'Proof that you are a student', 'Passport'],
    dates: [
      { when: 'November', what: 'The form opens' },
      { when: 'January', what: 'Last date. In 2027 it is 21 January' },
      { when: 'June to August', what: 'Two months in Geneva' },
    ],
    videos: {
      english: [
        { id: 'WBkggftCPgU', title: 'Watch this before applying to the CERN Summer Students Programme', channel: 'CMS Experiment', length: '6:35' },
        { id: 'ivI5yMssZb8', title: 'Getting selected for the CERN Summer Student Program from India', channel: 'Pratyush Anand', length: '8:25' },
      ],
      hindi: [
        { id: 'ZMBqKWFtx-Y', title: 'CERN Summer Programme 2027: 3 mistakes to avoid', channel: 'UPSC-IAS Desk Official', length: '6:07' },
      ],
      hinglish: [
        { id: 'PNbUaZO1xXQ', title: 'How to apply for a CERN internship and get a recommendation letter', channel: 'Life of kittu kun', length: '13:21' },
      ],
    },
  },
  {
    slug: 'cern-openlab',
    group: 'internships',
    name: 'CERN openlab Summer Student Programme',
    text: 'Two months of software, data and AI projects at CERN in Geneva',
    gets: 'CHF 94 a day',
    who: 'Computer science and IT, after 3 years',
    exact: { closes: '2027-01-21' },
    usual: [[11, 1]],
    apply: 'https://openlab.cern/cern-openlab-summer-student-programme',
    facts: [
      { name: 'Who can apply', value: 'After 6 semesters', text: 'Bachelor\'s and Master\'s students of computer science, IT or a subject close to it. Students from every country can apply' },
      { name: 'You get', value: 'CHF 94 a day', text: 'Free of tax, plus health insurance. CERN can also pay for the journey' },
      { name: 'Where', value: 'Geneva, Switzerland', text: 'Two months from 21 June, with computing lectures and visits' },
      { name: 'Cost', value: 'Free', text: 'The form costs nothing. Make your passport early, it takes time' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'Start weeks before the last date',
        steps: [
          { name: 'Show your code', text: 'Two or three projects on GitHub, each with a page that says what it does and how to run it' },
          { name: 'Read old projects', text: 'Search for the reports of past openlab students. Pick two topics that are close to what you know' },
          { name: 'Ask one teacher', text: 'CERN wants one letter from a teacher who can say what you did yourself. Send them your CV' },
        ],
      },
      {
        name: 'Apply',
        text: 'Only online, on careers.cern',
        steps: [
          { name: 'Collect the papers', text: 'Official mark sheets and a letter from the college that you study there, all in English' },
          { name: 'Fill in the form', text: 'It takes about 15 minutes. Name the languages and tools you used and what you built with them' },
          { name: 'Check the letter', text: 'It has to reach CERN before the last date, so ask your teacher once more' },
        ],
      },
    ],
    choose: ['Your computing skills have to fit a project', 'Code that others can see', 'The letter of your teacher', 'Good English'],
    keep: ['CV in English', 'One letter from a teacher', 'Official mark sheets', 'Proof that you are a student', 'Passport'],
    dates: [
      { when: 'November', what: 'The form opens' },
      { when: 'January', what: 'Last date. In 2027 it is 21 January' },
      { when: 'June to August', what: 'Two months in Geneva' },
    ],
    videos: {
      english: [
        { id: 'NPjvBmk3F3U', title: 'CERN openlab 2026 Summer Student Programme guide', channel: 'Umedalaya Academy', length: '4:40' },
        { id: '80aJgnURNPE', title: 'CERN internships, part 1: application and documents', channel: 'Gulnar Najafova Gasimova', length: '25:17' },
      ],
      hindi: [
        { id: 'UTJJPgPQ8qI', title: 'CERN openlab Summer Student Programme 2027', channel: 'Learn with SaikaNoor', length: '6:07' },
      ],
      hinglish: [
        { id: 'OUpjbUNRIlM', title: 'CERN openlab 2026: full details and how to apply', channel: 'Life of kittu kun', length: '9:26' },
        { id: 'KR7v1qVBn0A', title: 'CERN openlab 2026: research internship in Switzerland', channel: 'Internship Insider', length: '5:31' },
      ],
    },
  },
  {
    slug: 'lfx',
    group: 'internships',
    name: 'LFX Mentorship',
    text: 'Three months in an open source project of the Linux Foundation, from home',
    gets: '$1,300 in India',
    who: 'Anyone from 18 who can code a little',
    exact: { opens: '2027-02-03', closes: '2027-02-16' },
    usual: [[2, 2], [5, 5], [8, 8]],
    apply: 'https://mentorship.linuxfoundation.org/',
    facts: [
      { name: 'Who can apply', value: 'Anyone from 18', text: 'You do not have to be a student. You can do it only once, so choose well' },
      { name: 'You get', value: '$1,300', text: 'In India, in two parts. The amount goes by country. A few projects do not pay, and their page says so' },
      { name: 'Where', value: 'From home', text: 'Twelve weeks, three times a year' },
      { name: 'Cost', value: 'Free', text: 'You need a laptop and the internet' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'Start a month before the form opens',
        steps: [
          { name: 'Learn Git', text: 'And one language that the project uses, often Go, Python or JavaScript', link: { name: 'List of projects', href: 'https://mentorship.linuxfoundation.org/programs' } },
          { name: 'Pick up to three projects', text: 'You can apply for three at a time. Join their chat and run them on your own laptop' },
          { name: 'Make a small change', text: 'Fix a line in the documents or a small bug. Mentors remember people who helped before' },
        ],
      },
      {
        name: 'Apply',
        text: 'The form is open for two weeks',
        steps: [
          { name: 'Make a profile', text: 'On the website of LFX, with your CV and your GitHub link' },
          { name: 'Write a letter for each', text: 'Say what you did in that project and how you would do the task. Not the same letter twice' },
          { name: 'Do the small task', text: 'Many mentors give one. Send it early and answer their questions' },
        ],
      },
    ],
    choose: ['What you already did in the project', 'Your letter to the mentor', 'The small task, if there is one', 'The mentor of the project decides'],
    keep: ['LFX profile', 'CV', 'A letter for each project', 'Links to your changes on GitHub'],
    dates: [
      { when: 'February', what: 'Term 1. In 2027 from 3 to 16 February' },
      { when: 'May', what: 'Term 2, for work from June to August' },
      { when: 'August', what: 'Term 3, for work from September to November' },
    ],
    videos: {
      english: [
        { id: '9dqwqqjEk2Y', title: 'Internship roadmap for LFX, step by step', channel: 'Polaris School of Technology', length: '11:17' },
        { id: 'EYuldZ6gdCc', title: 'How I cracked LFX 2023 and GSoC 2024', channel: 'Ayush Sharma', length: '8:18' },
      ],
      hindi: [],
      hinglish: [
        { id: 'dla4BQFjp-U', title: 'LFX Mentorship Program 2026: how to apply and get selected', channel: 'Arsh Goyal', length: '16:23' },
        { id: 'HYB1KsBIlJc', title: 'Getting started with LFX: select the right project', channel: 'Dev Weekends', length: '44:26' },
      ],
    },
  },
  {
    slug: 'gsoc',
    group: 'internships',
    name: 'Google Summer of Code',
    text: 'Write code for an open source project from home, with a mentor and pay',
    gets: '$750 to $3,000 in India',
    who: 'Anyone from 18 who is new to open source',
    exact: { opens: '2027-03-15', closes: '2027-03-30' },
    usual: [[3, 3]],
    apply: 'https://summerofcode.withgoogle.com/',
    facts: [
      { name: 'Who can apply', value: 'Anyone from 18', text: 'Students of any subject, and others who are new to open source. Almost every country can take part' },
      { name: 'You get', value: '$750 to $3,000', text: 'In India, for a small, medium or large project. The amount goes by country' },
      { name: 'Where', value: 'From home', text: 'Eight to 22 weeks from the end of May' },
      { name: 'Cost', value: 'Free', text: 'Never pay anyone who promises you a place' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'Start now, not in March',
        steps: [
          { name: 'Pick an organisation', text: 'The list for 2027 comes on 18 February. Until then look at the lists of the last years' },
          { name: 'Help them first', text: 'Join their chat, run the project and fix two or three small things' },
          { name: 'Talk about an idea', text: 'Every organisation has a page with ideas. Ask the mentor which part you could do' },
        ],
      },
      {
        name: 'Apply',
        text: 'From 15 to 30 March',
        steps: [
          { name: 'Write a proposal', text: 'What you will build, week by week, and why you can do it' },
          { name: 'Ask for comments', text: 'Send a draft to the mentors early and change what they say' },
          { name: 'Upload the PDF', text: 'On the website of Google. The last hour is 11:30 at night in India, so do not wait for it' },
        ],
      },
    ],
    choose: ['The organisation chooses, not Google', 'A clear proposal that fits their idea', 'The work you did for them before'],
    keep: ['Google account', 'Proposal as a PDF', 'Links to your changes on GitHub'],
    dates: [
      { when: 'February', what: 'List of organisations. In 2027 on 18 February' },
      { when: 'March', what: 'Send your proposal. In 2027 from 15 to 30 March' },
      { when: 'End of April', what: 'Results' },
      { when: 'From May', what: 'You write code' },
    ],
    videos: {
      english: [
        { id: 'kg5koJoPFbQ', title: 'GSoC 2027 roadmap: 80 days to get selected', channel: 'Jigyasu Rajput', length: '6:37' },
        { id: 'ZREFUdF4qVU', title: 'How to choose the right GSoC 2027 organization', channel: 'Karan Anand', length: '22:01' },
      ],
      hindi: [
        { id: 'V4xvoNGXHPA', title: 'GSoC 2027 preparation roadmap: zero to your first contribution', channel: 'Faisal Memon', length: '14:41' },
        { id: 'GWijv4y_GFs', title: 'All about GSoC 2026: complete details', channel: 'Vedantu College Connect', length: '29:06' },
      ],
      hinglish: [
        { id: 'sPM2WiwA1us', title: 'GSoC 2027 complete roadmap', channel: 'Apna College', length: '18:30' },
        { id: 'sJmf18PlR3M', title: 'Don\'t apply to GSoC 2027 until you watch this', channel: 'Venkatesh Dhongadi', length: '11:53' },
      ],
    },
  },
  {
    slug: 'kaust',
    group: 'internships',
    name: 'KAUST Visiting Student Research Program',
    text: 'Three to six months of research at KAUST in Saudi Arabia',
    gets: '$1,000 a month, flights and a room',
    who: '3rd and 4th year, and Master\'s',
    apply: 'https://admissions.kaust.edu.sa/study/internships',
    facts: [
      { name: 'Who can apply', value: 'From the 3rd year', text: 'Bachelor\'s and Master\'s students of science, engineering or maths with a GPA of 3.5 out of 4. Every country' },
      { name: 'You get', value: '$1,000 a month', text: 'Plus flights, visa, a room on the campus and health insurance' },
      { name: 'Where', value: 'Thuwal, Saudi Arabia', text: 'Three to six months. You agree on the start with the professor' },
      { name: 'Cost', value: 'Free', text: 'The form costs nothing' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'Four to six months before you want to go',
        steps: [
          { name: 'Find a project', text: 'Look through the list on the website. Pick two or three that fit what you know' },
          { name: 'Read two papers', text: 'Of the professor who runs the project. Then you know what the lab really does' },
          { name: 'Write a short mail', text: 'Who you are, what you did and why this project. Add your CV' },
        ],
      },
      {
        name: 'Apply',
        text: 'Open all year',
        steps: [
          { name: 'Collect the papers', text: 'Official mark sheets, CV, passport and one letter from a teacher' },
          { name: 'Fill in the form', text: 'Name the project and say why you fit it. Ask your college if you can be away for a semester' },
          { name: 'Be ready to talk', text: 'The professor may want a short online talk. Explain one project of yours in simple words' },
        ],
      },
    ],
    choose: ['The professor of the project decides', 'Your marks', 'Work that fits the project', 'Good English'],
    keep: ['Official mark sheets', 'CV', 'A page on why you want to go', 'Copy of your passport', 'One letter from a teacher'],
    dates: [
      { when: 'All year', what: 'You can apply on any day' },
      { when: 'August', what: 'Best time to apply for a start in January' },
      { when: 'January', what: 'Best time to apply for a start in June' },
    ],
    videos: {
      english: [
        { id: '3AbTO4y8fcE', title: 'KAUST VSRP internship: step-by-step application guide', channel: 'UTD Educonnect', length: '9:04' },
        { id: '8D9wih9VUYY', title: 'KAUST VSRP internship: applications all year', channel: 'Rayisha Rana', length: '10:24' },
      ],
      hindi: [
        { id: 'dG8eH_7yTiw', title: 'Fully funded internship at KAUST', channel: 'Dr. Khalid Hakeem', length: '12:27' },
      ],
      hinglish: [
        { id: '4uC_EaArNP0', title: 'KAUST international internship 2026', channel: 'Life of kittu kun', length: '5:55' },
        { id: 'mmxMjhc2EAM', title: 'KAUST VSRP 2025 for UG and PG students', channel: 'Instant Biology by Dr. Neelabh', length: '11:19' },
      ],
    },
  },
  {
    slug: 'iit-hyderabad',
    group: 'internships',
    name: 'IIT Hyderabad SURE',
    text: 'One or two months with a professor at IIT Hyderabad',
    gets: 'Up to ₹15,000 and a hostel room',
    who: 'B.Tech 2nd and 3rd year, M.Sc 1st year',
    usual: [[2, 3]],
    apply: 'https://iith.ac.in/research/SURE/',
    facts: [
      { name: 'Who can apply', value: 'Top 20% of your class', text: 'B.Tech 2nd or 3rd year of every branch, or M.Sc 1st year in maths, physics, chemistry or biology' },
      { name: 'You get', value: 'Up to ₹15,000', text: 'For two months, and a room in the hostel' },
      { name: 'Where', value: 'IIT Hyderabad', text: 'One or two months between May and July. It is not online' },
      { name: 'Cost', value: 'Your food', text: 'The room is free, the hostel mess is not' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'Before the form opens in February',
        steps: [
          { name: 'Get the letter', text: 'Your principal has to write that you are in the top 20% of your class. That can take days, so ask early' },
          { name: 'Pick a department', text: 'Read what the professors there work on and note two names' },
          { name: 'Finish one project', text: 'If they talk to you, they ask what you built and how it works' },
        ],
      },
      {
        name: 'Apply',
        text: 'The form is open for about two weeks',
        steps: [
          { name: 'Fill in the form', text: 'Only on the website. They do not take forms by mail or post' },
          { name: 'Practise the talk', text: 'Some departments call you online. Know your project and the basics of your subject' },
          { name: 'Watch your mail', text: 'The results came in the middle of April in 2026. Look at the website too' },
        ],
      },
    ],
    choose: ['Your marks in all semesters', 'Work outside the class, like projects and contests', 'An online talk, if the department wants one', 'In 2026 there were 250 places, 100 of them only for girls'],
    keep: ['Letter of the principal on the top 20%', 'Mark sheets of all semesters', 'CV with your projects'],
    dates: [
      { when: 'End of February', what: 'The form opens' },
      { when: 'Middle of March', what: 'Last date' },
      { when: 'Middle of April', what: 'Results' },
      { when: 'May to July', what: 'Work at IIT Hyderabad' },
    ],
    videos: {
      english: [
        { id: 'VElxPgsj_Es', title: 'Summer internship at IIT Hyderabad: eligibility and how to apply', channel: 'All \'Bout Research', length: '10:50' },
        { id: 'trey3psGKTY', title: 'Internship for UG and PG at IIT Hyderabad: SURE', channel: 'Prof. Mahima Kaushik', length: '5:26' },
      ],
      hindi: [
        { id: 'kf9rqpKuEkY', title: 'IIT Hyderabad SURE internship 2026: complete guide', channel: 'Code Unveil', length: '6:55' },
      ],
      hinglish: [
        { id: 'gte7MGMwFLo', title: 'IIT Hyderabad SURE 2026: application, selection and experience', channel: 'Life of kittu kun', length: '10:10' },
        { id: '7pldIv8W0hY', title: 'IIT Hyderabad SURE internship 2026', channel: 'The Researchist', length: '7:52' },
      ],
    },
  },
  {
    slug: 'iit-gandhinagar',
    group: 'internships',
    name: 'IIT Gandhinagar SRIP',
    text: 'Eight weeks of research with a professor at IIT Gandhinagar',
    gets: '₹2,000 a week',
    who: 'Up to 3rd year, and Master\'s 1st year',
    usual: [[2, 3]],
    apply: 'https://srip.iitgn.ac.in/info/',
    facts: [
      { name: 'Who can apply', value: '1st to 3rd year', text: 'Bachelor\'s students up to the 3rd year and Master\'s students in the 1st year, from a college in India' },
      { name: 'You get', value: '₹2,000 a week', text: 'Paid at the end, after your report and a short talk. You also get a certificate' },
      { name: 'Where', value: 'IIT Gandhinagar', text: 'At least eight weeks on the campus, between May and July' },
      { name: 'Cost', value: '₹175 a day', text: 'For the room in the hostel, as it was in 2026. Plan some money for food too' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'Before the form opens in February',
        steps: [
          { name: 'Read old projects', text: 'Search for the project list of last year and see which ones you could do' },
          { name: 'Learn the basics', text: 'Of the one skill that your projects need, like Python, a lab method or CAD' },
          { name: 'Write your CV', text: 'One page with your projects first and your marks after them' },
        ],
      },
      {
        name: 'Apply',
        text: 'The form is open for about two weeks',
        steps: [
          { name: 'Choose your projects', text: 'Every project needs its own form. Two or three good forms are better than ten' },
          { name: 'Say why', text: 'Write what interests you, what you already know and what you would do in this project' },
          { name: 'Wait for the mail', text: 'Do not write to the professors after you apply. They do not answer such mails' },
        ],
      },
    ],
    choose: ['The professor of the project decides', 'How well you fit the project', 'Your marks', 'What you have done before'],
    keep: ['CV on one page', 'Mark sheets of all semesters', 'A few lines for each project'],
    dates: [
      { when: 'Middle of February', what: 'The form opens' },
      { when: 'Start of March', what: 'Last date' },
      { when: 'End of March', what: 'Results, by mail and on the website' },
      { when: 'May to July', what: 'Eight weeks at IIT Gandhinagar' },
    ],
    videos: {
      english: [
        { id: 'X8f4JfOxmnE', title: 'How to apply for a summer internship at IIT Gandhinagar, step by step', channel: 'jayarajroy', length: '6:22' },
        { id: 'zn0ftPa2Tas', title: 'IIT Gandhinagar SRIP 2026: why 90% get rejected', channel: 'Dr.VKR-CE', length: '12:09' },
      ],
      hindi: [
        { id: 'RUjkzfSUv2U', title: 'IIT Gandhinagar SRIP 2026: complete guide', channel: 'Code Unveil', length: '3:07' },
      ],
      hinglish: [
        { id: 'z9kfOXxHJRU', title: 'IIT Gandhinagar 2026: eligibility, stipend and application', channel: 'Life of kittu kun', length: '7:04' },
        { id: 'YCauEMsoFSU', title: 'IIT Gandhinagar SRIP 2026', channel: 'The Researchist', length: '9:45' },
      ],
    },
  },
  {
    slug: 'hult-prize',
    group: 'competitions',
    name: 'EF Hult Prize',
    text: 'The largest competition for student companies that solve a real problem',
    gets: '$1 million for the best company',
    who: 'Teams of 2 to 4 students from 18',
    exact: { closes: '2027-02-28' },
    usual: [[9, 2]],
    apply: 'https://www.hultprize.org/register',
    facts: [
      { name: 'Who can apply', value: '2 to 4 students', text: 'Any subject and any country. Everyone in the team is 18 or older' },
      { name: 'You get', value: '$1 million', text: 'For the best team, to start the company. The Hult Prize takes a part of the company for it' },
      { name: 'Where', value: 'Online, then on stage', text: 'First your college or online, then the national round, then the world final' },
      { name: 'Cost', value: 'Free', text: 'You do not need a company yet, only an idea and a team' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'The team comes before the idea',
        steps: [
          { name: 'Make a team', text: 'Two to four students who can do different things, like code, money and talking' },
          { name: 'Pick one real problem', text: 'It has to fit one of the 17 goals of the UN, like clean water, health or good work' },
          { name: 'Ask ten people', text: 'Who have this problem. What they say makes your pitch strong' },
        ],
      },
      {
        name: 'Apply',
        text: 'If your college has a round, start there',
        steps: [
          { name: 'Register the team', text: 'With a name for the company, your country and one goal of the UN' },
          { name: 'Make two videos', text: 'One minute about the team and two minutes about the idea' },
          { name: 'Send the slides', text: 'Problem, answer, how it makes money and what you did until now' },
        ],
      },
    ],
    choose: ['How many people the idea can help', 'How the company makes money', 'If this team can really do it', 'A clear pitch in English'],
    keep: ['Name for the company', 'Video about the team, 1 minute', 'Video of the pitch, 2 minutes', 'Slides of the pitch'],
    dates: [
      { when: 'September to February', what: 'Rounds in colleges and online. In 2027 the last date is 28 February' },
      { when: 'April and May', what: 'National rounds' },
      { when: 'June to August', what: 'Training for the best teams, first online and then in London' },
      { when: 'September', what: 'World final' },
    ],
    videos: {
      english: [
        { id: 'Y3dIBR6uDTE', title: 'How to win the Hult Prize and other competitions', channel: 'Mallika Boobna', length: '10:09' },
        { id: 'f2KVVpZHpNE', title: 'The $1 million pitch of Stick \'Em, winner of 2025', channel: 'EF Hult Prize Foundation', length: '7:33' },
      ],
      hindi: [],
      hinglish: [],
    },
  },
  {
    slug: 'imagine-cup',
    group: 'competitions',
    name: 'Microsoft Imagine Cup',
    text: 'The world cup of Microsoft for young companies, with a prize for students',
    gets: '$25,000 for the best student company',
    who: 'Student founders with a registered company',
    exact: { closes: '2027-02-28' },
    usual: [[11, 2]],
    apply: 'https://imaginecup.microsoft.com/',
    facts: [
      { name: 'Who can apply', value: 'A registered company', text: 'Not older than 2 November 2024. Everyone is 18 or older. An idea alone is not enough any more' },
      { name: 'You get', value: '$25,000', text: 'For the best student company, and Azure credit. The first prize of all groups is $250,000' },
      { name: 'Where', value: 'Online, then on stage', text: 'The form and the talks are online, the world final is on stage' },
      { name: 'Cost', value: 'Free', text: 'Registering a company costs money, the competition does not' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'This one is for teams that already build',
        steps: [
          { name: 'Check if it fits', text: 'No company yet? Then start with the Hult Prize or Space Apps. Videos from before 2027 show the old rules' },
          { name: 'Build it on Azure', text: 'The product has to use the cloud of Microsoft. Students get free credit for it' },
          { name: 'Find real users', text: 'Even twenty people who use it every week say more than nice slides' },
        ],
      },
      {
        name: 'Apply',
        text: 'Open from November to February',
        steps: [
          { name: 'Choose the student group', text: 'It is called Student Startup, and only student founders are in it' },
          { name: 'Fill in the form', text: 'The company, the team, the product and the numbers you have' },
          { name: 'Practise the talk', text: 'Teams on the short list talk to the judges in March' },
        ],
      },
    ],
    choose: ['If the product works and people want it', 'How well it uses the tools of Microsoft', 'How the company can grow', 'The team'],
    keep: ['Papers of the company', 'A product that works', 'Slides and a short video', 'Proof that you are a student'],
    dates: [
      { when: 'November', what: 'The form opens' },
      { when: 'February', what: 'Last date. In 2027 it is 28 February' },
      { when: 'March', what: 'Judges talk to the best teams' },
      { when: 'May or June', what: 'World final' },
    ],
    videos: {
      english: [
        { id: 'ewsNKfp9Gc4', title: 'Imagine Cup 2027: from application to submission', channel: 'Microsoft for Startups', length: '3:51' },
        { id: '33SZ6FX-jNE', title: 'Microsoft Imagine Cup 2027 explained: prizes and how to apply', channel: 'DECODEX', length: '35:31' },
      ],
      hindi: [
        { id: 'kTvrS5yFiZU', title: 'Microsoft Imagine Cup program 2025', channel: 'B Tecky', length: '4:39' },
      ],
      hinglish: [
        { id: 'qcNYBFm66RU', title: 'Microsoft Imagine Cup 2026: complete guide', channel: 'Shivam Chaudhary', length: '7:46' },
      ],
    },
  },
  {
    slug: 'james-dyson-award',
    group: 'competitions',
    name: 'James Dyson Award',
    text: 'For an invention that solves a problem you have seen yourself',
    gets: '£5,000 in India, £30,000 in the world',
    who: 'Engineering and design students',
    usual: [[3, 7]],
    apply: 'https://www.jamesdysonaward.org/',
    facts: [
      { name: 'Who can apply', value: 'Engineering and design', text: 'Students, and people who finished in the last four years. In a team only the leader has to be from these subjects. India takes part' },
      { name: 'You get', value: '£5,000', text: 'For the winner of India. The two world winners get £30,000 each' },
      { name: 'Where', value: 'Online', text: 'You send photos, text and a video' },
      { name: 'Cost', value: 'Free', text: 'The invention stays yours' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'Start before March',
        steps: [
          { name: 'Find a problem', text: 'One that you have seen at home, in a hospital, on a farm or in your college' },
          { name: 'Build a first model', text: 'Cardboard, a 3D print or a simple circuit is fine. It has to show that the idea works' },
          { name: 'Keep every step', text: 'Take photos of all models, also of the ones that failed. The judges want to see them' },
        ],
      },
      {
        name: 'Apply',
        text: 'Open from March to July',
        steps: [
          { name: 'Write it down', text: 'What it does, how it works, how you made it and what is new in it' },
          { name: 'Show it', text: 'Clear photos and a short video in which the model works' },
          { name: 'Send it early', text: 'On the website, before the middle of July' },
        ],
      },
    ],
    choose: ['It solves a real problem', 'It works and can be made', 'You tested it and made it better', 'It is new'],
    keep: ['A model that works', 'Photos of every step', 'A short video', 'Proof of your course'],
    dates: [
      { when: 'March', what: 'Entries open' },
      { when: 'Middle of July', what: 'Last date' },
      { when: 'September', what: 'Winner of India' },
      { when: 'November', what: 'World winners' },
    ],
    videos: {
      english: [
        { id: 'PECMSDM9FGk', title: 'What makes a good James Dyson Award entry?', channel: 'James Dyson Foundation', length: '0:55' },
        { id: 'r4dZp1j-TYg', title: 'A conversation with Pravin Kumar, James Dyson Award winner of 2023', channel: 'Jagran Josh', length: '7:53' },
      ],
      hindi: [
        { id: 'XMuNYsAh0k0', title: 'James Dyson Award 2023: win up to 30 lakhs', channel: 'Ujjwal Kumar Sen', length: '10:45' },
      ],
      hinglish: [
        { id: '_mx8lJSbaeQ', title: 'Engineering students, win up to 30 lakhs for your ideas', channel: 'ABPLIVE', length: '5:06' },
      ],
    },
  },
  {
    slug: 'nasa-space-apps',
    group: 'competitions',
    name: 'NASA Space Apps Challenge',
    text: 'Two days, one challenge and free data from space, in your city or online',
    gets: 'A certificate, and a NASA visit for winners',
    who: 'Everyone, any subject and any age',
    usual: [[8, 11]],
    apply: 'https://www.spaceappschallenge.org/',
    facts: [
      { name: 'Who can apply', value: 'Everyone', text: 'Coders, designers, writers and people who love space. Any age and almost every country' },
      { name: 'You get', value: 'A certificate', text: 'For every project that is sent in time. The ten world winners are invited to a NASA centre' },
      { name: 'Where', value: 'Your city or online', text: 'Two days in autumn. In 2026 it was 14 and 15 November' },
      { name: 'Cost', value: 'Free', text: 'Taking part costs nothing' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'From August',
        steps: [
          { name: 'Make a team', text: 'Up to six people. Four or five are best, like one who codes, one who designs and one who explains' },
          { name: 'Look at past winners', text: 'Their projects are on the website, with code and videos' },
          { name: 'Try the data', text: 'NASA gives its data away for free. Open one set and draw one map or graph from it' },
        ],
      },
      {
        name: 'Take part',
        text: 'In October or November',
        steps: [
          { name: 'Register', text: 'Choose an event near you or the online one, then join your team' },
          { name: 'Pick one challenge', text: 'Take the one your team can finish in two days, not the hardest one' },
          { name: 'Build and send it', text: 'A demo, a page about it and a short video, all before the end of the second day' },
        ],
      },
    ],
    choose: ['The idea answers the challenge', 'It uses the space data well', 'It works and others can use it', 'You explain it in a clear way'],
    keep: ['A team', 'Account on the website', 'Laptop', 'A short video of the project'],
    dates: [
      { when: 'August', what: 'Registration opens' },
      { when: 'Before the event', what: 'The challenges come out' },
      { when: 'October or November', what: 'Two days of building' },
      { when: 'After that', what: 'Winners of each city, then of the world' },
    ],
    videos: {
      english: [
        { id: 'LhYn_hPfr34', title: 'How to register, 2026', channel: 'NASA Space Apps Challenge', length: '2:29' },
        { id: 'FDys6qWaNNc', title: 'Challenge selection and team formation, 2026', channel: 'NASA Space Apps Challenge', length: '5:11' },
      ],
      hindi: [
        { id: 'WQ51OJWbeI0', title: 'NASA Space Apps Challenge 2026: free global hackathon', channel: 'Learn with SaikaNoor', length: '8:34' },
      ],
      hinglish: [
        { id: 'D8Tio9TfkA8', title: 'What really happens at the NASA Space Apps hackathon?', channel: 'Mayur Bari', length: '9:31' },
      ],
    },
  },
  {
    slug: 'one-young-world',
    group: 'competitions',
    name: 'One Young World Summit',
    text: 'Four days with young leaders from more than 190 countries, in Tokyo in 2027',
    gets: 'Ticket, hotel, meals and travel',
    who: 'From 18, with work that helps others',
    usual: [[6, 7]],
    apply: 'https://www.oneyoungworld.com/scholarships',
    facts: [
      { name: 'Who can apply', value: 'From 18 years', text: 'People who already do something for others and can show it. Every scholarship has its own rules for age and country' },
      { name: 'You get', value: 'Everything paid', text: 'Most scholarships cover the ticket, a shared hotel room, all meals and the travel' },
      { name: 'Where', value: 'Tokyo, Japan', text: '28 September to 1 October 2027' },
      { name: 'Cost', value: 'Free with a scholarship', text: 'Without one, you or a company has to pay for your place' },
    ],
    stages: [
      {
        name: 'Get ready',
        text: 'Real work counts, not plans',
        steps: [
          { name: 'Do one thing well', text: 'Teach children, clean a lake, build a free app. Do it for months, not for one day' },
          { name: 'Count what changed', text: 'How many people, how much, since when. Keep photos and letters' },
          { name: 'Watch the website', text: 'Many scholarships open at different times. Each one has its own last date' },
        ],
      },
      {
        name: 'Apply',
        text: 'For a scholarship',
        steps: [
          { name: 'Choose the ones that fit', text: 'Start with the Leading Scholarship. Others are for one country or one topic. You can try more than one' },
          { name: 'Write it in a document first', text: 'The problem, what you did, what changed and what comes next. The form does not save your answers', link: { name: 'Their tips', href: 'https://www.oneyoungworld.com/how-apply-scholarship' } },
          { name: 'Add your proof', text: 'Numbers, links and the name of a person who can say that it is true' },
        ],
      },
    ],
    choose: ['What you already changed, with proof', 'A clear idea of what comes next', 'If you can lead others'],
    keep: ['Passport', 'Photos and numbers of your work', 'Name of a person who knows it'],
    dates: [
      { when: 'Through the year', what: 'Scholarships open, each with its own last date' },
      { when: 'June', what: 'The Leading Scholarship opens, for people from 18 to 35' },
      { when: '28 September', what: 'The summit in Tokyo starts, till 1 October 2027' },
    ],
    videos: {
      english: [
        { id: '2Y1UdJReUuc', title: 'Complete application guide for the Leading Scholarship', channel: 'MeruHan ABT', length: '6:57' },
        { id: 'zEDpBM9CN4s', title: 'How to apply for a One Young World Summit scholarship', channel: 'Scholarships Corner', length: '4:41' },
      ],
      hindi: [
        { id: 'zGzq6eUBX6I', title: 'One Young World Leading Scholarship 2026', channel: 'The Samar Explains', length: '6:42' },
      ],
      hinglish: [],
    },
  },
];
