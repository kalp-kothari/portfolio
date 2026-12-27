export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  id: string;
  name: string;
  shortNote: string;
  description: string;
  role: string;
  caveat?: string;
  stack: string;
  screenshot?: string;
  screenshotAlt?: string;
  codeSnippet?: {
    label: string;
    content: string;
  };
  links: ProjectLink[];
}

export const PROJECTS: Project[] = [
  {
    id: 'codemerge',
    name: 'CodeMerge V2.0',
    shortNote: 'Hackathon submission portal',
    description:
      'Built to replace scattered forms and drive links for our hackathon. Teams verify their leader email against the server, upload PDF/PPTX decks (10 MB max) to private storage, and get blocked on duplicates or past deadlines. Admins can filter, download, and export to XLSX.',
    role: 'Built independently while serving as a co-organiser of CodeMerge V2.0.',
    stack: 'React · TypeScript · Node.js · Express · Prisma · PostgreSQL (Supabase) · JWT',
    screenshot: '/screenshots/codemerge.png',
    screenshotAlt: 'Screenshot of the CodeMerge V2.0 submission portal',
    links: [
      { label: 'Live site', href: 'https://code-merge-submission-lyart.vercel.app/' },
      { label: 'Source', href: 'https://github.com/kalp-kothari/CodeMergeSubmission' },
    ],
  },
  {
    id: 'campusflow',
    name: 'CampusFlow',
    shortNote: 'Moderated campus feed',
    description:
      'A searchable feed for campus events, workshops, and announcements built around a simple rule: anyone can join, not everyone can publish. Students browse, bookmark, and apply to become contributors; admins review applications and moderate posts.',
    role: 'Full-stack prototype covering auth, discovery, contributor review, and moderation.',
    caveat: 'Usable prototype with dummy listings and Stripe sandbox payments.',
    stack: 'Next.js · JavaScript · Supabase · Stripe (sandbox) · Vercel',
    screenshot: '/screenshots/campusflow.png',
    screenshotAlt: 'Screenshot of the CampusFlow campus information platform',
    links: [
      { label: 'Live prototype', href: 'https://campusflow-one-xi.vercel.app' },
      { label: 'Source', href: 'https://github.com/kalp-kothari/CampusFlow' },
    ],
  },
  {
    id: 'showtime',
    name: 'ShowTime',
    shortNote: 'Movie ticket booking app',
    description:
      'A BookMyShow-inspired app kept deliberately small so I could trace every request. Hashed-password auth with Postgres-backed sessions, movie search and genre filtering, a personal watchlist with ratings/notes, and 1–6 ticket bookings (first come, first served — no seat map).',
    role: 'Built solo for a second-year web project requiring a working backend.',
    caveat: 'Uses Stripe Checkout in test mode, not live payment processing.',
    stack: 'HTML/CSS/JS · Express · PostgreSQL (pg) · bcryptjs · Stripe (test mode)',
    screenshot: '/screenshots/showtime.png',
    screenshotAlt: 'Screenshot of the ShowTime movie ticket booking app',
    links: [
      { label: 'Live app', href: 'https://showtime-x7ho.onrender.com/' },
      { label: 'Source', href: 'https://github.com/kalp-kothari/ShowTime' },
    ],
  },
  {
    id: 'grove',
    name: 'Grove',
    shortNote: 'Semantic version control for configs',
    description:
      'A Git-inspired tool for JSON, YAML, and TOML files. It parses configs into canonical trees so key reordering and whitespace changes do not create false diffs, and 3-way merges happen field by field.',
    role: 'My original idea and design framing, implemented with AI assistance.',
    stack: 'Python · JSON / YAML / TOML · Content-addressed storage',
    codeSnippet: {
      label: 'grove/canonical.py & storage layout',
      content: `.grove/
├── objects/        # SHA-1 of canonical bytes
├── commits/        # tree, parents, author, message
├── refs/heads/     # branch pointers
└── HEAD            # active branch or commit

from grove.canonical import parse_file, hash_data

config = parse_file("config.yaml")
digest = hash_data(config)  # key-order independent`,
    },
    links: [{ label: 'Source', href: 'https://github.com/kalp-kothari/grove' }],
  },
  {
    id: 'codelens',
    name: 'CodeLens',
    shortNote: 'LLM-assisted code review tool',
    description:
      'Paste or upload code, pick the language and experience level, and get structured explanations, complexity notes, suggestions, and a rewritten version.',
    role: 'Handled architecture, API wiring, debugging, testing, and deployment; UI was AI-assisted.',
    caveat: 'Integrates an LLM API (Groq via OpenAI Python SDK) — I did not train the model.',
    stack: 'Python · Streamlit · Groq API · OpenAI Python SDK',
    screenshot: '/screenshots/codelens.png',
    screenshotAlt: 'Screenshot of the CodeLens AI-assisted code understanding app',
    links: [
      { label: 'Live demo', href: 'https://codelens0.streamlit.app/' },
      { label: 'Source', href: 'https://github.com/kalp-kothari/CodeLens' },
    ],
  },
  {
    id: 'expensesplitter',
    name: 'ExpenseSplitter / Opusol',
    shortNote: 'Backend for a shared-expense app',
    description:
      'ExpenseSplitter and Opusol are the same team project. My part was the Express API, PostgreSQL schema and migrations, JWT/bcrypt authentication, Joi validation, security middleware, and API tests.',
    role: 'Team project — backend contribution only.',
    stack: 'Node.js · Express · PostgreSQL · JWT · bcrypt · Joi · Vitest · Supertest',
    screenshot: '/screenshots/expensesplitter.png',
    screenshotAlt: 'Screenshot of the ExpenseSplitter / Opusol web application',
    links: [
      { label: 'Live app', href: 'https://expensesplitter1.vercel.app' },
      { label: 'Source', href: 'https://github.com/kalp-kothari/ExpenseSplitter' },
    ],
  },
  {
    id: 'workshopsimulator',
    name: 'WorkshopSimulator',
    shortNote: 'Workshop registration prototype',
    description:
      'Browse workshops, sign in with Google or GitHub via Auth.js, register through Stripe Checkout with webhooks, and receive automated confirmation emails via Resend. Includes user and admin dashboards.',
    role: 'Built end to end to practice OAuth, Prisma migrations, webhooks, and email flows.',
    caveat: 'Working prototype, not a production commercial platform.',
    stack: 'Next.js · TypeScript · Prisma · Neon PostgreSQL · Auth.js · Stripe · Resend',
    screenshot: '/screenshots/workshopsimulator.png',
    screenshotAlt: 'Screenshot of the WorkshopSimulator registration platform',
    links: [
      { label: 'Live prototype', href: 'https://workshop-simulator.vercel.app' },
      { label: 'Source', href: 'https://github.com/kalp-kothari/WorkshopSimulator' },
    ],
  },
  {
    id: 'bytebound',
    name: 'BYTEBOUND',
    shortNote: 'Tiny retro arcade game',
    description:
      'A small browser arcade experiment ("Glitch Protocol") built with plain HTML, CSS, and JavaScript. Also featured in the Playground section below.',
    role: 'Solo side experiment.',
    stack: 'HTML · CSS · JavaScript',
    screenshot: '/screenshots/bytebound.png',
    screenshotAlt: 'Screenshot of BYTEBOUND retro arcade game',
    links: [{ label: 'Source', href: 'https://github.com/kalp-kothari/bytebound' }],
  },
];

export interface Experiment {
  name: string;
  note: string;
  href: string;
  screenshot?: string;
  screenshotAlt?: string;
}

export const PLAYGROUND_EXPERIMENTS: Experiment[] = [
  {
    name: 'BYTEBOUND',
    note: 'A tiny retro arcade game written in vanilla JS, built just to tinker with game-loop state.',
    href: 'https://github.com/kalp-kothari/bytebound',
    screenshot: '/screenshots/bytebound.png',
    screenshotAlt: 'Screenshot of BYTEBOUND',
  },
  {
    name: 'ConnectFour',
    note: 'Plain JavaScript Connect Four focused on clean turn state and win detection.',
    href: 'https://connect-four-xi-vert.vercel.app',
    screenshot: '/screenshots/connectfour.png',
    screenshotAlt: 'Screenshot of ConnectFour',
  },
  {
    name: 'passgen',
    note: 'Kick Buttowski Password Forge — a client-side password generator and strength analyzer.',
    href: 'https://passgen-kick.vercel.app/',
    screenshot: '/screenshots/passgen.png',
    screenshotAlt: 'Screenshot of passgen — Kick Buttowski Password Forge',
  },
];
