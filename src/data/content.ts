// All copy, project, experience and link content lives here so it can be
// swapped without touching components. Source of truth: CLAUDE.md + Figma.

export const site = {
  name: 'Bobby Bhaskara',
  fullName: 'Muhammad Eshan Bobby Bhaskara',
  title: 'Bobby Bhaskara — Builds products. Tells the story.',
  tagline: 'Builds products. Tells the story.',
  description:
    'Information Systems student at Universitas Indonesia. I build products and tell the story behind them.',
};

export const links = {
  email: 'm.eshan.bobby@gmail.com',
  mailto: 'mailto:m.eshan.bobby@gmail.com',
  linkedin: 'https://www.linkedin.com/in/bobbybhaskara',
  github: 'https://github.com/bobbybhskara',
  cv: '/cv.pdf', // link is hidden until public/cv.pdf exists
};

export const nav = {
  brand: 'Bobby Bhaskara',
  items: [
    { label: 'Work', href: '#work' },
    { label: 'About', href: '#about' },
    { label: 'Motion', href: '#motion' },
    { label: 'Ask Bob', href: '#ask' },
  ],
  cta: { label: 'Contact Bob', href: '#contact' },
  menuLabel: 'Menu',
};

export const hero = {
  wordmark: 'BOB',
  photoAlt: 'Bobby Bhaskara in a black denim jacket, holding a phone',
  taglineLines: ['Builds products.', 'Tells the story.'],
  meta: 'Information Systems · Universitas Indonesia',
  ask: {
    placeholder: 'Ask Bob anything…',
    inputLabel: 'Ask Bob a question',
    sendLabel: 'Send question',
    suggestions: ['What did you build at the hackathon?', 'How do you use AI?'],
  },
};

export const statement = {
  lead: 'Still early, but the rule stays the same:',
  rest: 'build things people actually need, and ask why before how.',
  breakAfter: 'need,', // desktop line break, as in Figma 30:3
};

export type Project = {
  slug: string;
  title: string;
  meta: string;
  summary: string;
  decision: string;
  // Detail view only
  role: string;
  team?: string;
  stack: { label: 'Stack' | 'Tools'; items: string[] };
  links: { label: string; href: string }[]; // external, open in a new tab
};

export const work = {
  heading: 'Selected work',
  sub: 'Four projects. One decision each.',
  decisionLabel: 'Key decision',
  roleLabel: 'My role',
  teamLabel: 'Team',
  openLabel: (title: string) => `Open ${title} details`,
  closeLabel: 'Close details',
  projects: [
    {
      slug: 'veto',
      title: 'VETO',
      meta: 'Finalist · RISTEK Hackathon 2026',
      summary: 'Middleware that stops overloaded trucks before they leave the warehouse.',
      decision:
        'Kept AI out of the live checks, so every blocked truck comes with a reason a person can read.',
      role: 'Product & scoping, logistics interviews, pitch & deck, demo video',
      team: 'Team of 5',
      stack: { label: 'Stack', items: ['React', 'Vite', 'Tailwind', 'Django REST Framework', 'Supabase'] },
      links: [
        { label: 'Live demo', href: 'https://veto-gold.vercel.app/dispatch' },
        { label: 'Code', href: 'https://github.com/6avier/veto' },
      ],
    },
    {
      slug: 'nanem',
      title: 'NANEM',
      meta: 'Team of 5 · Plant catalog',
      summary:
        'A web app that recommends plants for urban farming, based on local weather and how you grow.',
      decision:
        "Went rule-based instead of machine learning: users can't measure soil nutrients, and existing models were trained on farm crops, not potted plants.",
      role: "Built the plant catalog module, reviewed the team's pull requests",
      stack: { label: 'Stack', items: ['Django', 'Perenual API'] },
      links: [
        { label: 'Live', href: 'https://jihan-nabiilah-nanem.pws.cs.ui.ac.id' },
        { label: 'Code', href: 'https://github.com/PBP-C13-25/NANEM' },
      ],
    },
    {
      slug: 'ngebedah-dunia',
      title: 'Ngebedah Dunia',
      meta: 'Side project · Solo',
      summary:
        'An n8n pipeline that turns a topic into a YouTube Short, narrated in my cloned voice.',
      decision:
        'Automated the grind but kept topic picks and final review in my hands, all run from a control center on my phone.',
      role: 'Solo',
      stack: { label: 'Stack', items: ['n8n'] },
      links: [], // kept low-key: no channel link
    },
    {
      slug: 'ristek-motion',
      title: 'RISTEK motion work',
      meta: 'Marketing & Comms · RISTEK',
      summary: "A company profile and the launch campaign for BikunTracker's live ETA.",
      decision:
        'Opened the BikunTracker spot with the pain of waiting blind for the bus, then showed the features.',
      role: 'Script, shoot, edit, motion',
      stack: { label: 'Tools', items: ['After Effects', 'Premiere Pro'] },
      links: [
        { label: 'Company Profile', href: 'https://youtu.be/5PF3DAalelE' },
        { label: 'BikunTracker spot', href: 'https://youtu.be/Cjb-sSc9Cfw' },
        { label: 'RISTALK bumper', href: 'https://youtu.be/GAuHJhbfEZk' },
      ],
    },
  ] satisfies Project[],
};

export const about = {
  label: 'About',
  heading: "Hi, I'm Bob.",
  photoAlt: 'Bobby Bhaskara leaning on a railing by the water, with a city skyline behind him',
  body: 'I study Information Systems at Universitas Indonesia and spend most of my time somewhere between code, video, and people. Most of what I do is translating between them: turning ideas into products, and products into stories people get. Lately, that means figuring out where AI actually saves people time, and where it just gets in the way.',
  experience: [
    { role: 'Marketing & Communications', org: 'RISTEK Fasilkom UI', year: '2026 — now' },
    { role: 'Expert Staff, Liaison Officer', org: 'Open House Fasilkom UI', year: '2026 — now' },
    { role: 'Public Relations', org: 'ARUNG Fasilkom UI', year: '2026' },
    { role: 'Product Management Trainee', org: 'Pekan RISTEK', year: '2025' },
    { role: 'CFO, startup pitch', org: 'Nongky', year: '2025' },
    { role: 'Chief Production Officer', org: 'Blobtoon.co', year: '2024' },
  ],
};

export const askBob = {
  kicker: 'Ask Bob',
  heading: 'Skip the CV. Just ask.',
  // Kept together on one line each when the heading wraps (mobile)
  headingLines: ['Skip the CV.', 'Just ask.'],
  inputLabel: 'Ask Bob about my work',
  sendLabel: 'Send question',
  sub: "Ask Bob answers from my actual work. If it doesn't know, it says so.",
  placeholder: 'Ask anything about my work…',
  placeholderShort: 'Ask anything…', // mobile (Figma 32:112)
  example: {
    question: 'What did you build at the hackathon?',
    answer:
      'At RISTEK Hackathon 2026, my team built VETO: middleware that blocks overloaded trucks before they leave the warehouse. We kept AI out of the live checks so every block can be explained. We made the finals.',
    source: 'From: VETO',
  },
  suggestions: ["What's your strongest project?", 'What are you looking for?', 'How do you use AI?'],
  // Small print under the input
  note: "Answers are generated by AI from Bob's own notes.",
  maxLength: 500,
  typingLabel: 'Bob is typing',
  // Shown next to the typing dots when the first words take longer than ~4s
  thinkingLabel: 'Thinking…',
  thinkingAfterMs: 4000,
  // Shown in place of an answer; each ends with a Contact Bob link. busy,
  // network and generic also get a Retry button that resends the question.
  errors: {
    rate_limit: "You've reached this hour's question limit. Let's talk properly instead:",
    busy: "I'm a bit slow right now. Try again in a moment, or",
    network: "Couldn't reach Ask Bob. Check your connection and try again, or",
    too_long: 'That question is a bit long (500 characters max). Try a shorter one, or',
    generic: 'Something went wrong on my side. Try again, or',
  },
  retryLabel: 'Retry',
  contactLabel: 'Contact Bob',
  contactHref: links.mailto,
};

export type Clip = {
  slug: string; // loop: public/clips/<slug>.mp4, poster: src/assets/clips/<slug>.jpg
  title: string;
  duration: string; // length of the full video
  href: string; // full video on YouTube
};

export const motion = {
  heading: 'I also cut video.',
  sub: 'Company profiles, launch spots, and event bumpers.',
  playLabel: 'Watch on YouTube',
  // First clip is the large one (Figma 66:3); the other two stack on the right
  clips: [
    {
      slug: 'ristek-company-profile',
      title: 'RISTEK Company Profile',
      duration: '2:45',
      href: 'https://youtu.be/5PF3DAalelE',
    },
    {
      slug: 'bikuntracker-spot',
      title: 'BikunTracker videotron spot',
      duration: '0:30',
      href: 'https://youtu.be/Cjb-sSc9Cfw',
    },
    {
      slug: 'ristalk-bumper',
      title: 'RISTALK Seminar bumper',
      duration: '0:42',
      href: 'https://youtu.be/GAuHJhbfEZk',
    },
  ] satisfies Clip[],
};

export const contact = {
  heading: "Let's build something.",
  headingLines: ["Let's build", 'something.'],
  sub: 'Got a problem worth solving? Contact Bob, or ask Bob first.',
  primary: { label: 'Contact Bob', href: links.mailto },
  secondary: { label: 'Ask Bob', href: '#ask' },
  links: [
    { label: 'LinkedIn', href: links.linkedin, external: true },
    { label: 'GitHub', href: links.github, external: true },
    { label: 'CV', href: links.cv, external: true },
    { label: links.email, href: links.mailto, external: false },
  ],
};

export const footer = {
  copyright: '© 2026 Bobby Bhaskara',
  location: 'Built in Depok, Indonesia',
  locationShort: 'Built in Depok', // mobile footer line
  lapPrefix: 'Lap',
  lapLabel: 'Time on this page',
};
