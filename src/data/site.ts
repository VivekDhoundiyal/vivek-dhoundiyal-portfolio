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
  bookingUrl: '[ADD: booking URL]',
  workingHoursIst: '[ADD: working hours IST]',
  defaultWorkingWindowIst: { startHour: 13, endHour: 22 },
  resumePdfUrl: '/resumes/Vivek_Dhoundiyal_B2B_Sales_Resume.pdf',
  analytics: {
    cfToken: '[ADD: CF analytics token]',
  },
  verification: {
    gsc: '[ADD: GSC code]',
    bing: '[ADD: Bing code]',
  },
  heroPhoto: '[ADD: /src/assets/vivek.jpg]',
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
