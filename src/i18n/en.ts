export interface ProjectCopy {
  desc: string
  bullets: string[]
  alt?: string
  /** Alt texts of the project's screenshots, in the same order as in data.ts. */
  shots?: string[]
  /** Full write-up shown in a dialog: intro paragraph, then highlights as [label, text]. */
  more?: { intro: string; heading: string; highlights: [string, string][] }
}

export interface Messages {
  meta: { title: string; description: string }
  nav: { label: string; work: string; experience: string; stack: string; contact: string }
  langLabel: string
  cv: string
  status: string
  role: string
  heroSub: string
  ctaWork: string
  ctaContact: string
  sceneHint: string
  layers: Record<'client' | 'api' | 'data', { title: string; text: string; tech: string }>
  workKicker: string
  workTitle: string
  workSub: string
  types: { fullstack: string; mobile: string; game: string }
  live: string
  code: string
  projects: Record<'kontor' | 'aszen' | 'michi' | 'siege', ProjectCopy>
  /** Button that opens a project's full write-up, and the dialog's close button. */
  moreDetails: string
  close: string
  /** Screenshot carousel controls. */
  prevShot: string
  nextShot: string
  expKicker: string
  expTitle: string
  now: string
  expWork: string
  expEdu: string
  workRoles: [string, string]
  eduRoles: [string, string]
  stackKicker: string
  stackTitle: string
  filterLabel: string
  all: string
  groups: { client: string; api: string; data: string; lang: string }
  spoken: string[]
  contactKicker: string
  contactTitle: string
  contactSub: string
  fName: string
  fEmail: string
  fMsg: string
  send: string
  sent: string
}

export const en: Messages = {
  meta: {
    title: 'Raúl Junquera — Full Stack Developer',
    description:
      'Portfolio of Raúl Junquera, full stack developer. Web applications end to end, from interactive 3D interfaces to the APIs and data behind them.',
  },
  nav: { label: 'Sections', work: 'Work', experience: 'Experience', stack: 'Stack', contact: 'Contact' },
  langLabel: 'Language',
  cv: 'CV',
  status: 'Available for new projects',
  role: 'Developer',
  heroSub: 'I design and build web applications end to end — from interactive 3D interfaces to the APIs and data behind them.',
  ctaWork: 'See my work',
  ctaContact: 'Get in touch',
  sceneHint: 'hover or click a layer',
  layers: {
    client: { title: 'Interface', text: 'React and TypeScript interfaces, with real-time 3D in the browser.', tech: 'React · TypeScript · three.js · Babylon.js' },
    api: { title: 'Services', text: 'Business logic, authentication and integrations with third-party software.', tech: 'Java · C# · REST' },
    data: { title: 'Persistence', text: 'Relational data modelling, queries and containerised environments.', tech: 'SQL · Docker' },
  },
  workKicker: 'SELECTED WORK',
  workTitle: 'Projects',
  workSub: 'Products where I owned the stack — interface, business logic and integrations.',
  types: { fullstack: 'FULL STACK WEB APP', mobile: 'MOBILE APP', game: 'GAME · SIDE PROJECT' },
  live: 'Live app',
  code: 'Source code',
  projects: {
    kontor: {
      desc: 'Two apps in one: a Java banking core with double-entry bookkeeping and a React analytics frontend. In progress.',
      bullets: [],
      more: {
        intro:
          'Kontor is two applications that work together. Kontor Core is a banking transaction system in Java with Spring Boot and PostgreSQL; Kontor Insights is a SaaS analytics frontend in TypeScript and React built on top of it. Work in progress.',
        heading: 'Highlights',
        highlights: [
          ['Double-entry ledger', 'every operation is recorded as a debit and its matching credit.'],
          ['Safe transfers', 'a transfer is never applied twice, and two transfers arriving at the same time cannot interfere with each other.'],
          ['Tests and Docker', 'automated tests and containerised environments.'],
          ['Documented API', 'REST API documented with OpenAPI.'],
          ['Continuous integration', 'GitHub Actions pipeline.'],
          ['Kontor Insights', 'SaaS analytics frontend in TypeScript and React.'],
        ],
      },
    },
    aszen: {
      desc: 'Offline-first training and nutrition app, live on the App Store and Google Play.',
      bullets: [],
      shots: ['Workout logging', 'Daily diet', 'Training plan', 'Progress charts', 'AI review', 'Adding a food', 'Meal menus'],
      more: {
        intro:
          'Aszen is a mobile app that brings workout logging and diet tracking together in one place. I designed, built and shipped it on my own, from the architecture to the store listings, and it is live on the App Store and Google Play in 9 languages.',
        heading: 'Highlights',
        highlights: [
          ['Offline-first', 'data lives on the device (SQLite via Drift, 24 schema versions with tested migrations) and syncs across devices through Supabase.'],
          ['Domain-driven architecture', 'independent controllers with an acyclic dependency graph, swappable repositories, and business logic tested without a database.'],
          ['Cost-controlled AI', 'an Edge Functions proxy with per-user token budgets, a remote kill switch and one firm rule: formulas compute, the model writes.'],
          ['Monetisation', 'RevenueCat subscriptions validated server-side and rewarded ads with SSV verification.'],
          ['Adaptive UI', 'two-pane layouts on foldables and tablets (iPhone Duo, Pixel Fold) and full dynamic type support.'],
          ['Privacy by design', 'crash reporting and analytics with no personal data.'],
        ],
      },
    },
    michi: { desc: 'Turn-based puzzles in an isometric 3D world, built with Unity and C#.', bullets: [] },
    siege: { desc: '2D survival game built with Unity and C#.', bullets: [] },
  },
  moreDetails: 'More details',
  close: 'Close',
  prevShot: 'Previous screenshot',
  nextShot: 'Next screenshot',
  expKicker: 'HISTORY',
  expTitle: 'Experience',
  now: 'PRESENT',
  expWork: 'Work',
  expEdu: 'Education',
  workRoles: ['Software Developer', 'Software Developer · Internship'],
  eduRoles: [
    'Higher Technician in Multiplatform Application Development',
    'Higher Technician in 3D Animation and Interactive Environments',
  ],
  stackKicker: 'TOOLBOX',
  stackTitle: 'Stack',
  filterLabel: 'Filter by layer',
  all: 'all',
  groups: { client: 'Frontend', api: 'Backend & data', data: 'DevOps & tools', lang: 'Languages' },
  spoken: ['Spanish', 'English'],
  contactKicker: 'CONTACT',
  contactTitle: 'Let’s build something',
  contactSub: 'Open to full stack roles and freelance projects. Write in English, German or Spanish.',
  fName: 'Name',
  fEmail: 'Email',
  fMsg: 'Message',
  send: 'Send message',
  sent: '200 OK — message ready',
}
