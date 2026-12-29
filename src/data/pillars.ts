export const PILLARS = {
  'selling-into-india': {
    slug: 'selling-into-india',
    title: 'Selling into India',
    shortLabel: 'India GTM',
    description:
      'Go-to-market playbooks for global SaaS, EOR, fintech, and edtech teams opening revenue in India.',
    recommendedTool: { label: 'India Time-Zone Overlap Planner', href: '/tools/time-zone-overlap/' },
  },
  'sponsorships-partnerships': {
    slug: 'sponsorships-partnerships',
    title: 'Sponsorships & Partnerships',
    shortLabel: 'Partnerships',
    description:
      'Packaging brand sponsorships, media campaigns, and channel partnerships that compound distribution.',
    recommendedTool: { label: 'Sponsorship Proposal Builder', href: '/tools/sponsorship-proposal-builder/' },
  },
  'b2b-pipeline': {
    slug: 'b2b-pipeline',
    title: 'B2B Pipeline & Outbound',
    shortLabel: 'B2B Pipeline',
    description:
      'Target-account research, outbound sequences, discovery calls, pipeline math, and CRM hygiene.',
    recommendedTool: { label: 'Pipeline Math Calculator', href: '/tools/pipeline-calculator/' },
  },
  'remote-career-india': {
    slug: 'remote-career-india',
    title: 'Remote Careers from India',
    shortLabel: 'Remote Careers',
    description:
      'Practical guides on landing global USD-paying remote roles from India—EOR, time zones, and hiring kits.',
    recommendedTool: { label: 'India Time-Zone Overlap Planner', href: '/tools/time-zone-overlap/' },
  },
} as const;

export type PillarSlug = keyof typeof PILLARS;
export const PILLAR_LIST = Object.values(PILLARS);
