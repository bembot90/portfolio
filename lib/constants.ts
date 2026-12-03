export const WEBSITE_URL = 'https://alberto.page'
export const SITE_TITLE = 'Alberto Vildosola'
export const SITE_DESCRIPTION =
  'UX Design Engineer based in Seattle, WA. Founder of Tinytown, previously at Google, Nest, and Revolv.'
export const EMAIL = 'hello@alberto.page'

export const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/work' },
  { label: 'Blog', href: '/blog' },
  { label: 'Tools', href: '/tools' },
] as const

export const SOCIAL_LINKS = [
  { label: 'GitHub', href: 'https://github.com/bembot90' },
  { label: 'Bluesky', href: 'https://bsky.app/profile/bembot.bsky.social' },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/alberto-vildosola-1257a949/',
  },
] as const

export type ExperienceItem = {
  id: string
  period: string
  company: string
  role: string
  details: string
  skills: string[]
}

export const WORK_EXPERIENCE: ExperienceItem[] = [
  {
    id: 'tinytown-freelance',
    period: '2020 — PRESENT',
    company: 'Tinytown & Independent',
    role: 'Founder · UX Design Engineer',
    details:
      'Founded and solo-built Tinytown (hyperlocal neighbor chat in local-first Flutter, Rust, gRPC, and Postgres) alongside lickerboard. Partnered with teams including Quilt, TaxCredit.ai, Passpaw, and Zagaran across brand, product UX, and production engineering.',
    skills: ['Flutter', 'Rust', 'Next.js', 'Figma', 'Brand + Strategy'],
  },
  {
    id: 'google-gmail',
    period: '2018 — 2020',
    company: 'Google — Gmail',
    role: 'Senior UI/UX Designer',
    details:
      'Helped Gmail UX leadership define long-term product strategy for enterprise communication apps inside G Suite. Designed the Gmail Sidebar integration with Keep, Calendar, and Tasks, and led the cross-platform web & mobile navigation framework launched in 2022.',
    skills: ['Design Systems', 'Web + Mobile', 'Strategy', 'ProtoPie'],
  },
  {
    id: 'google-keep',
    period: '2017 — 2018',
    company: 'Google — Keep',
    role: 'Lead UI/UX Designer',
    details:
      'Led the Google Material UI redesign of Google Keep and partnered with Engineering and PM leads to shape the long-term roadmap. Led Dark Mode across Google productivity apps alongside Markdown, List Item Indent, and Docs integration.',
    skills: ['Material Design', 'Dark Mode', 'Lead UX', 'Roadmap'],
  },
  {
    id: 'nest',
    period: '2014 — 2016',
    company: 'Nest',
    role: 'UI/UX Designer',
    details:
      'Led hardware and app UX for the Nest x Yale Lock, contributed to the Nest Shield security framework, and designed the modular third-party UI element system for Works with Nest that later informed Google Home and Matter.',
    skills: ['Hardware UX', 'IoT', 'Works with Nest', 'Mobile'],
  },
  {
    id: 'revolv',
    period: '2013 — 2014',
    company: 'Revolv',
    role: 'Lead UI/UX Designer (Acq. by Nest)',
    details:
      'First and only designer at Revolv—owned iOS & Android apps, marketing website, out-of-box experience, and physical hub packaging from zero to launch through acquisition by Google/Nest.',
    skills: ['Founding Designer', 'iOS + Android', 'Packaging', 'Motion'],
  },
]

export type ToolCategory = {
  title: string
  items: { name: string; description: string; href?: string }[]
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    title: 'Design & 3D',
    items: [
      {
        name: 'Figma',
        description:
          'Interface systems, variable-driven tokens, and rapid mocks.',
        href: 'https://figma.com',
      },
      {
        name: 'ProtoPie & Framer',
        description:
          'Sensor-driven interaction prototypes and spring timing studies.',
      },
      {
        name: 'Cinema 4D & Three.js',
        description:
          'Industrial hardware renders and interactive WebGL scenes.',
      },
      {
        name: 'Fontshare / Tanker & Geist',
        description:
          'High-contrast display pairing for Swiss editorial layouts.',
        href: 'https://www.fontshare.com/fonts/tanker',
      },
    ],
  },
  {
    title: 'Engineering',
    items: [
      {
        name: 'TypeScript · React · Next.js',
        description:
          'Primary web stack with App Router, MDX, and Tailwind CSS.',
      },
      {
        name: 'Flutter & Dart',
        description:
          'Cross-platform mobile and web client architecture for Tinytown.',
      },
      {
        name: 'Rust · Tonic · gRPC',
        description: 'Low-latency backend microservices and protobuf contracts.',
      },
      {
        name: 'Postgres · PostGIS · Docker',
        description:
          'Geospatial persistence, real-time notifications, and reproducible local containers.',
      },
    ],
  },
  {
    title: 'Hardware & Desk',
    items: [
      {
        name: 'MacBook Pro (Apple Silicon)',
        description: 'Daily driver for design, Rust builds, and 3D work.',
      },
      {
        name: 'Studio Display',
        description:
          'Crisp 5K PPI for sub-pixel typography and hairline checks.',
      },
      {
        name: 'Custom Mechanical Keyboard',
        description:
          'Tactile switches tuned for long design and coding sessions.',
      },
    ],
  },
  {
    title: 'Utilities & Workflow',
    items: [
      {
        name: 'Raycast',
        description: 'Clipboard history, window snapping, and quick scripts.',
        href: 'https://raycast.com',
      },
      {
        name: 'Linear & Notion',
        description: 'Lightweight issue tracking and solo-founder roadmaps.',
      },
      {
        name: 'CleanShot X & Screen Studio',
        description:
          'High-craft motion captures for case studies and demos.',
      },
    ],
  },
]

export type BookmarkCategory =
  | 'Typography'
  | 'Interaction'
  | '3D / WebGL'
  | 'Engineering'

export type BookmarkItem = {
  name: string
  note: string
  domain: string
  href: string
  category: BookmarkCategory
}

export const BOOKMARKS: BookmarkItem[] = [
  {
    name: 'Rauno Freiberg — Craft',
    note: 'Reference gallery of tactile micro-interactions & shaders',
    domain: 'rauno.me',
    href: 'https://rauno.me/craft',
    category: 'Interaction',
  },
  {
    name: 'Benji Taylor',
    note: 'Restrained editorial personal site architecture & writing',
    domain: 'benji.org',
    href: 'https://benji.org',
    category: 'Interaction',
  },
  {
    name: 'Fontshare — Tanker',
    note: 'Free expressive display typefaces from Indian Type Foundry',
    domain: 'fontshare.com',
    href: 'https://www.fontshare.com/fonts/tanker',
    category: 'Typography',
  },
  {
    name: 'React Three Fiber + Drei',
    note: 'Declarative Three.js scenes, Lightformers & PBR environments',
    domain: 'r3f.docs.pmnd.rs',
    href: 'https://r3f.docs.pmnd.rs',
    category: '3D / WebGL',
  },
  {
    name: 'Google API Design Guide',
    note: 'Foundational resource-oriented gRPC & protobuf conventions',
    domain: 'cloud.google.com',
    href: 'https://cloud.google.com/apis/design',
    category: 'Engineering',
  },
  {
    name: 'Josh W. Comeau — Sound on the Web',
    note: 'How to add subtle audio feedback that elevates UI feel',
    domain: 'joshwcomeau.com',
    href: 'https://www.joshwcomeau.com/react/announcing-use-sound-react/',
    category: 'Interaction',
  },
]
