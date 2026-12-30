export interface WorkCaseStudy {
  slug: string;
  company: string;
  role: string;
  period: string;
  sector: string;
  headline: string;
  summary: string;
  proofMetric: string;
  pendingMetricMarker?: string;
  situation: string;
  myRole: string;
  whatIDid: string[];
  results: string[];
  differently: string;
  relatedTool?: { label: string; href: string };
}

export const WORK_CASES: WorkCaseStudy[] = [
  {
    slug: 'supersurge',
    company: 'SuperSurge',
    role: 'Growth & Revenue Consultant',
    period: 'Oct 2024 – Present',
    sector: 'Creator & Brand Partnerships · Remote',
    headline: 'Selling creator media sponsorships and brand partnerships for a 9M+ subscriber channel',
    summary:
      'Built target-account outbound and closed brand sponsorships for creator inventory, managing relationships across brands, agencies, and creators.',
    proofMetric: '9M+ subscriber channel sponsorships',
    situation:
      'Creator channels with massive organic reach still need structured B2B outbound to turn views into consistent brand sponsorship budgets rather than waiting for sporadic inbound inquiries.',
    myRole:
      'Growth & Revenue Consultant owning business development from target-account research and outbound outreach through pricing negotiation and signed sponsorship proposals.',
    whatIDid: [
      'Built target-account lists of consumer and digital brands with active creator marketing budgets.',
      'Ran direct outbound sequences to brand managers, marketing leads, and agency buyers.',
      'Packaged creator inventory—including sponsorships for a 9M+ subscriber YouTube channel—into clear deliverable proposals.',
      'Managed pricing negotiations, campaign timelines, and stakeholder alignment across brands, agencies, and creators.',
    ],
    results: [
      'Closed sponsorships for a 9M+ subscriber YouTube channel across brand and agency stakeholders.',
      'Established a repeatable outbound workflow from account research to signed proposal.',
    ],
    differently:
      'Build tighter category-specific benchmark decks earlier so first-time creator buyers move from intro call to brief faster.',
    relatedTool: { label: 'Sponsorship Proposal Builder', href: '/tools/sponsorship-proposal-builder/' },
  },
  {
    slug: 'kreedon',
    company: 'KreedOn',
    role: 'Media Sales Manager',
    period: 'Dec 2023 – Oct 2024',
    sector: 'Sports Media · Full-Time',
    headline: 'Closed 20+ brand sponsorship and marketing engagements in sports media',
    summary:
      'Led full-cycle B2B sales of brand sponsorships and media campaigns with brands and advertising agencies.',
    proofMetric: '20+ sponsorship engagements closed',
    pendingMetricMarker: '[ADD: revenue or repeat rate at KreedOn]',
    situation:
      'Digital sports media competes directly with mainstream publishers and social creators for corporate brand budgets. Media buyers want clear audience relevance and dependable campaign execution.',
    myRole:
      'Full-time Media Sales Manager responsible for building outbound pipeline, running discovery calls, drafting proposals, negotiating terms, and growing repeat business.',
    whatIDid: [
      'Prospected corporate marketing teams and media buying agencies directly via outbound email, LinkedIn, and warm referrals.',
      'Led discovery conversations to match sponsor objectives with editorial, video, and social inventory.',
      'Structured custom sponsorship proposals, negotiated commercials, and coordinated campaign execution.',
      'Delivered post-campaign reporting to turn one-off sponsors into repeat accounts.',
    ],
    results: [
      'Closed 20+ sponsorship and marketing engagements across consumer brands and agencies.',
      '[ADD: revenue or repeat rate at KreedOn]',
    ],
    differently:
      'Standardize three clear sponsorship tier packages sooner instead of quoting custom media plans on every first call.',
    relatedTool: { label: 'Sponsorship Proposal Builder', href: '/tools/sponsorship-proposal-builder/' },
  },
  {
    slug: 'collegedunia',
    company: 'CollegeDunia Web Pvt. Ltd.',
    role: 'Senior Manager – Business Development',
    period: 'Apr 2023 – Sep 2023',
    sector: 'EdTech · Enterprise Institutional Sales',
    headline: 'Consultative full-cycle B2B sales with university VPs and CXO stakeholders',
    summary:
      'Sold student-acquisition and digital marketing programs to universities, coaching institutes, and education businesses from discovery through pricing sign-off.',
    proofMetric: 'Consultative discovery with senior university buyers',
    pendingMetricMarker: '[ADD: CollegeDunia deal values in USD]',
    situation:
      'Universities and large coaching institutes buy across multi-stakeholder committees—Admissions Directors, VPs, Marketing Heads, and founders—requiring clear ROI alignment before committing seasonal budgets.',
    myRole:
      'Senior Manager – Business Development owning the full sales cycle from prospecting institutional accounts to discovery, commercial proposals, and pricing negotiation.',
    whatIDid: [
      'Mapped and prospected high-priority universities, coaching networks, and education businesses.',
      'Conducted consultative discovery calls with VP- and CXO-level stakeholders on enrollment targets and acquisition costs.',
      'Structured tailored digital marketing and lead-generation proposals aligned to admission seasons.',
      'Negotiated commercial pricing, deliverables, and contract timelines through closure.',
    ],
    results: [
      'Managed full-cycle enterprise sales through contract closure with senior education executives.',
      '[ADD: CollegeDunia deal values in USD]',
    ],
    differently:
      'Qualify procurement sign-off timelines and billing prerequisites in the first discovery call so seasonal campaigns launch faster.',
    relatedTool: { label: 'Pipeline Math Calculator', href: '/tools/pipeline-calculator/' },
  },
  {
    slug: 'ventures',
    company: 'Fixins, Dark Kitchen & SettleMyCar',
    role: 'Founder / Co-Founder',
    period: 'Jul 2017 – Feb 2023',
    sector: 'B2B Distribution · Food Supply · Automotive Services',
    headline: 'Built 100+ retailer distribution, 50+ garage partnerships, and 1,000+ customer orders from zero',
    summary:
      'Founded and ran three operating businesses across Delhi-NCR—owning B2B partner onboarding, pricing, supplier agreements, and unit-level cash reporting.',
    proofMetric: '100+ retailers · 50+ garages · 1,000+ orders',
    situation:
      'Starting physical and marketplace businesses without outside brand recognition required getting retailers, commercial kitchens, and independent garages to trust new distribution terms and delivery commitments.',
    myRole:
      'Founder / Co-Founder handling direct B2B sales, partner onboarding, pricing, payment terms, supplier agreements, and daily operations reporting.',
    whatIDid: [
      'Built a 100+ retailer B2B distribution network through direct field sales and recurring account servicing.',
      'Onboarded 50+ automotive service centers onto SettleMyCar, negotiating partner rates and quality standards.',
      'Fulfilled 1,000+ customer transactions across food supply and automotive services.',
      'Created practical reporting covering sales, stock movement, supplier payables, and receivables.',
    ],
    results: [
      '100+ active B2B retail distribution accounts built from zero.',
      '50+ partner garages onboarded and 1,000+ customer transactions completed.',
    ],
    differently:
      'Enforce tighter credit limits and receivables follow-up rules from day one to keep working capital healthy while scaling distribution.',
    relatedTool: { label: 'Pipeline Math Calculator', href: '/tools/pipeline-calculator/' },
  },
];

export const FOUNDER_VENTURES = [
  {
    name: 'SettleMyCar',
    period: '2018 – 2021',
    status: 'Operated',
    summary: 'Car-servicing marketplace connecting car owners with vetted workshops via doorstep pickup and delivery.',
    result: '50+ partner garages · 1,000+ service orders',
  },
  {
    name: 'Dark Kitchen',
    period: '2020 – 2023',
    status: 'Sold',
    summary: 'Early-morning B2B food supply to restaurants and commercial kitchens across scheduled procurement routes.',
    result: 'Sold · Daily morning B2B supply',
  },
  {
    name: 'Fixins',
    period: '2017 – 2020',
    status: 'Operated',
    summary: 'B2B FMCG and wholesale distribution operation managing retailer onboarding, credit cycles, and supply fulfillment.',
    result: '100+ retailer distribution network',
  },
] as const;

export const ARCHIVED_PROJECTS = [
  {
    name: 'Hiresway',
    status: 'Paused',
    summary: 'Earlier AI career workflow experiment built while exploring structured job discovery.',
  },
  {
    name: 'NUVIO',
    status: 'Paused',
    summary: 'Earlier browser-based PDF editing experiment focused on local client-side document privacy.',
  },
] as const;
