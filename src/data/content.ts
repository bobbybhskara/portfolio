// All copy, project, experience and link content lives here so it can be
// swapped without touching components. Source of truth: CLAUDE.md + Figma.

export const site = {
  name: 'Bob Bhaskara',
  fullName: 'Muhammad Eshan Bobby Bhaskara',
  title: 'Bob Bhaskara — Builds products. Tells the story.',
  description:
    'Information Systems student at Universitas Indonesia. I build products and tell the story behind them.',
};

export const links = {
  email: 'm.eshan.bobby@gmail.com',
  mailto: 'mailto:m.eshan.bobby@gmail.com',
  linkedin: 'https://www.linkedin.com/in/bobbybhaskara',
  github: 'https://github.com/bobbybhskara',
  cv: '/cv.pdf', // placeholder: file added later
};

export const nav = {
  brand: 'Bob Bhaskara',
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
  photoAlt: 'Bob Bhaskara in a black denim jacket, holding a phone',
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
};

export const work = {
  heading: 'Selected work',
  sub: 'Four projects. One decision each.',
  decisionLabel: 'Key decision',
  projects: [
    {
      slug: 'veto',
      title: 'VETO',
      meta: 'Finalist · RISTEK Hackathon 2026',
      summary: 'Middleware that stops overloaded trucks before they leave the warehouse.',
      decision:
        'Kept AI out of the live checks, so every blocked truck comes with a reason a person can read.',
    },
    {
      slug: 'nanem',
      title: 'NANEM',
      meta: 'Team of 5 · Plant catalog',
      summary:
        'A web app that recommends plants for urban farming, based on local weather and how you grow.',
      decision:
        "Went rule-based instead of machine learning: users can't measure soil nutrients, and existing models were trained on farm crops, not potted plants.",
    },
    {
      slug: 'ngebedah-dunia',
      title: 'Ngebedah Dunia',
      meta: 'Side project · Solo',
      summary:
        'An n8n pipeline that turns a topic into a YouTube Short, narrated in my cloned voice.',
      decision:
        'Automated the grind but kept topic picks and final review in my hands, all run from a control center on my phone.',
    },
    {
      slug: 'ristek-motion',
      title: 'RISTEK motion work',
      meta: 'Marketing & Comms · RISTEK',
      summary: "A company profile and the launch campaign for BikunTracker's live ETA.",
      decision:
        'Opened the BikunTracker spot with the pain of waiting blind for the bus, then showed the features.',
    },
  ] satisfies Project[],
};

export const about = {
  label: 'About',
  heading: "Hi, I'm Bob.",
  photoAlt: 'Bob Bhaskara leaning on a railing by the water, with a city skyline behind him',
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
  // Phase 4 wires this up. Until then the mock only fills the input.
  pendingNote: "Ask Bob isn't live yet. The example above shows how it will answer.",
  sub: "Ask Bob answers from my actual work. If it doesn't know, it says so.",
  placeholder: 'Ask anything about my work…',
  placeholderShort: 'Ask anything…', // mobile (Figma 32:112)
  example: {
    question: 'What did you build at the hackathon?',
    answer:
      'At RISTEK Hackathon 2026, my team built VETO: middleware that blocks overloaded trucks before they leave the warehouse. We kept AI out of the live checks so every block can be explained. We made the finals.',
    source: 'From: VETO',
  },
  suggestions: ['How do you use AI?', 'What are you looking for next?', 'Show me your video work'],
};

export type Clip = {
  slug: string; // loop file goes in public/clips/<slug>.mp4
  title: string;
  format: 'wide' | 'short';
  duration: string; // from the Figma design — confirm against the real videos
  href: string; // link to the full video (placeholder until it's uploaded)
};

export const motion = {
  heading: 'I also cut video.',
  sub: 'Company profiles, launch spots, and Shorts.',
  playLabel: 'Watch',
  clips: [
    { slug: 'ristek-company-profile', title: 'RISTEK Company Profile', format: 'wide', duration: '2:04', href: '#' },
    { slug: 'bikuntracker-spot', title: 'BikunTracker spot', format: 'short', duration: '0:30', href: '#' },
    { slug: 'ngebedah-dunia-short', title: 'Ngebedah Dunia Short', format: 'short', duration: '0:45', href: '#' },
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
  copyright: '© 2026 Bob Bhaskara',
  location: 'Built in Depok, Indonesia',
  locationShort: 'Built in Depok', // mobile footer line
  lapPrefix: 'Lap',
  lapLabel: 'Time on this page',
};
