export const SITE = {
  name: 'Vivek Dhoundiyal',
  monogram: 'VD',
  url: 'https://vivekdhoundiyal.online',
  defaultTitle: 'Vivek Dhoundiyal · B2B Sales & Partnerships · Remote',
  titleTemplate: '%s · Vivek Dhoundiyal',
  defaultDescription:
    'B2B sales, partnerships, and revenue consultant in Delhi with 8+ years closing deals with universities, brands, and agencies. Available for remote roles.',
  location: 'Delhi, India',
  timezone: 'Asia/Kolkata',
  timezoneLabel: 'IST (UTC+5:30)',
  email: 'VivekDhoundiyal2901@gmail.com',
  languages: ['English (Professional)', 'Hindi (Native)'],
  status: 'Open to full-time remote roles · B2B Sales & Partnerships',
  social: {
    linkedin: 'https://www.linkedin.com/in/vivekdhoundiyal',
    x: 'https://x.com/Vivek_Dh_',
    github: 'https://github.com/VivekDhoundiyal',
  },
  bookingUrl: 'https://calendar.app.google/422ckwA6xtGJ52UX8',
  workingHoursIst: '[ADD: working hours IST]',
  defaultWorkingWindowIst: { startHour: 13, endHour: 22 },
  resumePdfUrl: '/resumes/Vivek_Dhoundiyal_B2B_Sales_Resume.pdf',
  analytics: {
    cfToken: '2989ce2335d643c99bcb831d0a0689f0',
  },
  verification: {
    gsc: '[ADD: GSC code]',
    bing: '[ADD: Bing code]',
  },
  photoAlt: 'Vivek Dhoundiyal, B2B sales and partnerships professional based in Delhi',
  remoteSetup: '[ADD: workspace and backup setup]',
  collegeDuniaDealValues: '[ADD: CollegeDunia deal values in USD]',
  kreedonRevenueMetric: '[ADD: revenue or repeat rate at KreedOn]',
} as const;

export const NAV_LINKS = [
  { label: 'Work', href: '/work/' },
  { label: 'Writing', href: '/blog/' },
  { label: 'Tools', href: '/tools/' },
  { label: 'About', href: '/about/' },
] as const;

export const FOOTER_COLUMNS = [
  {
    heading: 'Explore',
    links: [
      { label: 'Work & Case Studies', href: '/work/' },
      { label: 'Writing & Playbooks', href: '/blog/' },
      { label: 'Free Sales Tools', href: '/tools/' },
      { label: 'About & Timeline', href: '/about/' },
    ],
  },
  {
    heading: 'For Hiring Teams',
    links: [
      { label: 'Hire Me (30-sec Kit)', href: '/hire/' },
      { label: 'Resume (HTML + PDF)', href: '/resume/' },
      { label: 'Now', href: '/now/' },
      { label: 'Monthly Sales Note', href: '/newsletter/' },
    ],
  },
  {
    heading: 'Connect',
    links: [
      { label: 'LinkedIn', href: SITE.social.linkedin, external: true },
      { label: 'X (@Vivek_Dh_)', href: SITE.social.x, external: true },
      { label: 'GitHub', href: SITE.social.github, external: true },
      { label: 'RSS Feed', href: '/rss.xml', external: false },
    ],
  },
] as const;

export const PROOF_STATS = [
  { value: 8, suffix: '+', label: 'Years in B2B sales & founding' },
  { value: 9, suffix: 'M+', label: 'Subscriber channel sponsorships' },
  { value: 20, suffix: '+', label: 'Brand campaigns closed at KreedOn' },
  { value: 100, suffix: '+', label: 'Retailer distribution network built' },
] as const;

export const MARQUEE_NAMES = [
  'SuperSurge',
  'KreedOn',
  'CollegeDunia',
  'SettleMyCar',
  'Universities',
  'Consumer Brands',
  'Media Agencies',
  'Creators',
] as const;

export const WHAT_I_DO = [
  {
    num: '01',
    id: 'b2b-sales',
    title: 'B2B sales, end to end',
    description:
      'Prospect target accounts, run discovery with senior buyers, draft proposals, negotiate pricing terms, and close contracts.',
    proof: 'Used at: CollegeDunia, KreedOn, SuperSurge',
  },
  {
    num: '02',
    id: 'partnerships',
    title: 'Partnerships & sponsorships',
    description:
      'Package audience attention and distribution access into repeatable brand sponsorships and agency engagements.',
    proof: 'Used at: SuperSurge (9M+ YouTube channel), KreedOn (20+ engagements)',
  },
  {
    num: '03',
    id: 'pipeline-crm',
    title: 'Pipeline & CRM systems',
    description:
      'Turn account research, contact enrichment, structured CRM stages, and multi-channel follow-ups into predictable pipeline.',
    proof: 'Used at: Zoho CRM, Apollo, Lusha, LinkedIn Sales Navigator',
  },
  {
    num: '04',
    id: 'operations-pnl',
    title: 'Operations & P&L',
    description:
      'Managed unit economics, supplier agreements, payment terms, receivables, and daily fulfillment across three ventures.',
    proof: 'Used at: Fixins, Dark Kitchen, SettleMyCar',
  },
] as const;

export const CASE_CARDS = [
  {
    slug: 'supersurge',
    company: 'SuperSurge',
    role: 'Growth & Revenue Consultant',
    period: 'Oct 2024 – Present',
    tag: 'Creator & Brand Partnerships',
    summary:
      'Built outbound sponsorship pipeline and closed brand partnerships for creator inventory including a 9M+ subscriber YouTube channel.',
    result: '9M+ subscriber channel sponsorships',
  },
  {
    slug: 'kreedon',
    company: 'KreedOn',
    role: 'Media Sales Manager',
    period: 'Dec 2023 – Oct 2024',
    tag: 'Sports Media Sponsorships',
    summary:
      'Owned outbound B2B sponsorship sales from prospecting to negotiation with consumer brands and media agencies.',
    result: '20+ sponsorship & marketing engagements',
    extraMarker: '[ADD: revenue or repeat rate at KreedOn]',
  },
  {
    slug: 'collegedunia',
    company: 'CollegeDunia Web Pvt. Ltd.',
    role: 'Senior Manager – Business Development',
    period: 'Apr 2023 – Sep 2023',
    tag: 'Institutional EdTech Sales',
    summary:
      'Ran full-cycle consultative sales to universities, coaching institutes, and education businesses with senior stakeholders.',
    result: 'Consultative discovery to commercial sign-off',
    extraMarker: '[ADD: CollegeDunia deal values in USD]',
  },
  {
    slug: 'ventures',
    company: 'Fixins, Dark Kitchen & SettleMyCar',
    role: 'Founder / Co-Founder',
    period: 'Jul 2017 – Feb 2023',
    tag: '0→1 Ventures & B2B Distribution',
    summary:
      'Started and operated B2B food supply, automotive service marketplace, and commercial distribution businesses from scratch.',
    result: '100+ retailers · 50+ garages · 1,000+ orders',
  },
] as const;

export const TOOLS_GROUPED = [
  {
    group: 'Sales & CRM',
    items: ['Apollo', 'Lusha', 'Zoho CRM', 'Sales Navigator'],
  },
  {
    group: 'AI',
    items: ['ChatGPT', 'Claude', 'Gemini', 'Perplexity'],
  },
  {
    group: 'Build',
    items: ['Google Antigravity', 'Cursor', 'Figma'],
  },
  {
    group: 'Work',
    items: ['Notion', 'ClickUp', 'Monday', 'Slack', 'Google Workspace', 'Microsoft 365'],
  },
] as const;

export const EXPERIENCE_TIMELINE = [
  {
    role: 'Growth & Revenue Consultant',
    company: 'SuperSurge',
    period: 'Oct 2024 – Present',
    type: 'Remote · Consulting',
    bullets: [
      'Own business development across brand partnerships and creator media sponsorships, including a 9M+ subscriber YouTube channel.',
      'Build target-account lists and run outbound campaigns from initial outreach through pricing negotiation and signed proposals.',
      'Manage ongoing commercial relationships with brands, agencies, creators, and senior marketing stakeholders.',
    ],
    caseHref: '/work/supersurge/',
  },
  {
    role: 'Media Sales Manager',
    company: 'KreedOn',
    period: 'Dec 2023 – Oct 2024',
    type: 'Full-time · India',
    bullets: [
      'Closed 20+ B2B brand sponsorship and marketing engagements across consumer brands and advertising agencies.',
      'Built outbound pipeline, led discovery calls, drafted custom media proposals, and negotiated contract terms.',
      'Drove repeat campaigns through post-campaign reporting and tight account follow-through.',
    ],
    caseHref: '/work/kreedon/',
  },
  {
    role: 'Senior Manager – Business Development',
    company: 'CollegeDunia Web Pvt. Ltd.',
    period: 'Apr 2023 – Sep 2023',
    type: 'Full-time · India',
    bullets: [
      'Sold student-acquisition and digital marketing packages to universities, coaching institutes, and education businesses.',
      'Led full-cycle consultative discovery with VP- and CXO-level decision makers through commercial sign-off.',
      'Negotiated annual and campaign pricing terms directly with institutional buyers.',
    ],
    caseHref: '/work/collegedunia/',
  },
  {
    role: 'Founder / Co-Founder',
    company: 'Fixins · Dark Kitchen · SettleMyCar',
    period: 'Jul 2017 – Feb 2023',
    type: 'Entrepreneurship · Delhi-NCR',
    bullets: [
      'Built a 100+ retailer B2B distribution network and onboarded 50+ automotive service centers.',
      'Fulfilled 1,000+ customer transactions while managing pricing, payment terms, and supplier agreements.',
      'Built internal reporting tracking daily sales, stock movement, and receivables.',
    ],
    caseHref: '/work/ventures/',
  },
] as const;

export const REMOTE_TOOLS = [
  'Zoho CRM',
  'Apollo',
  'Lusha',
  'LinkedIn Sales Navigator',
  'Monday',
  'ClickUp',
  'Notion',
  'Slack',
  'Google Workspace',
  'Claude / ChatGPT',
] as const;

export const TOOLS_LIST = [
  {
    slug: 'pipeline-calculator',
    title: 'Pipeline Math Calculator',
    description:
      'Back-solve your monthly quota into deals, opportunities, meetings, replies, and accounts to prospect.',
    href: '/tools/pipeline-calculator/',
    tag: 'Revenue Math',
  },
  {
    slug: 'time-zone-overlap',
    title: 'India Time-Zone Overlap Planner',
    description:
      'Check real-time DST-aware working-hour overlap between Delhi (IST) and any remote team city.',
    href: '/tools/time-zone-overlap/',
    tag: 'Remote Collaboration',
  },
  {
    slug: 'sponsorship-proposal-builder',
    title: 'Sponsorship Proposal Builder',
    description:
      'Turn brand goals, audience fit, deliverables, and timeline into a clean proposal outline to copy or print.',
    href: '/tools/sponsorship-proposal-builder/',
    tag: 'Partnerships',
  },
] as const;

export const CERTIFICATES = [
  {
    name: 'Google Project Management Professional Certificate',
    issuer: 'Google · Coursera',
    date: 'Aug 2026',
    verifyUrl: 'https://coursera.org/verify/professional-cert/3QGWMKPNG7ZR',
    pdfUrl: '/certificates/google-project-management-professional-certificate.pdf',
  },
  {
    name: 'Innovation Management: Winning in the Age of Disruption',
    issuer: 'University of Leeds · FutureLearn',
    date: 'Dec 2017',
    verifyUrl: 'https://www.futurelearn.com/certificates/qrf9auc',
  },
  {
    name: 'Data Science 101',
    issuer: 'IBM · Credly',
    date: 'Jan 2018',
    verifyUrl: 'https://www.credly.com/badges/9f04e63a-1e2c-4c6e-997f-821d12350f1f/linked_in_profile',
  },
] as const;

export const EDUCATION = {
  degree: 'B.Tech, Mechanical Engineering',
  school: 'Manav Rachna International University',
  period: '2014 – 2018',
} as const;

export interface Testimonial {
  quote: string;
  name: string;
  title: string;
  company: string;
}

// Keep empty until real LinkedIn recommendations are supplied.
export const TESTIMONIALS: Testimonial[] = [];
export const TESTIMONIALS_MARKER = '[ADD: LinkedIn recommendations]';

export const PERSON_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE.name,
  url: SITE.url,
  email: `mailto:${SITE.email}`,
  jobTitle: 'B2B Sales & Partnerships · Growth & Revenue Consultant',
  worksFor: {
    '@type': 'Organization',
    name: 'SuperSurge',
  },
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: 'Manav Rachna International University',
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Delhi',
    addressCountry: 'IN',
  },
  knowsLanguage: ['English', 'Hindi'],
  knowsAbout: [
    'B2B Sales',
    'Business Development',
    'Strategic Partnerships',
    'Media Sponsorships',
    'Revenue Operations',
    'Outbound Pipeline Systems',
    'India Go-To-Market',
  ],
  sameAs: [SITE.social.linkedin, SITE.social.x, SITE.social.github],
  image: `${SITE.url}/og/home.png`,
} as const;
