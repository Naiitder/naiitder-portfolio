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
  types: { app3d: string; mobile: string; game: string }
  live: string
  code: string
  projects: Record<'carpentry' | 'aszen' | 'michi' | 'siege', { desc: string; bullets: string[]; alt?: string }>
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
  types: { app3d: '3D WEB APP', mobile: 'MOBILE APP', game: 'GAME · SIDE PROJECT' },
  live: 'Live app',
  code: 'Source code',
  projects: {
    carpentry: {
      desc: 'Real-time 3D furniture configurator. Customers design their own furniture; the app embeds into online stores and sends orders straight to the factory.',
      bullets: ['Embeddable into third-party online stores', 'Integration with factory production software', 'Real-time 3D rendering in the browser'],
      alt: 'CarpentryProject furniture configurator',
    },
    aszen: { desc: 'Fitness tracking app built with Flutter.', bullets: [] },
    michi: { desc: 'Turn-based puzzles in an isometric 3D world, built with Unity and C#.', bullets: [] },
    siege: { desc: '2D survival game built with Unity and C#.', bullets: [] },
  },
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
