import React from 'react'
import DealCaseStudy from '../../components/DealCaseStudy'
import { getSiteContent, getProjects, getProjectBySlug } from '../../lib/content'

const VENTURE_CASES = {
  settlemycar: {
    title: '0→1 marketplace building: onboarding 50+ garages and 1,000+ service orders',
    company: 'SettleMyCar · Fixins · Dark Kitchen',
    period: 'Jul 2017 – Feb 2023',
    category: '0→1 Founder · B2B & Operations',
    situation:
      'Founded and operated three businesses across automotive servicing (SettleMyCar), B2B food supply (Dark Kitchen), and distribution (Fixins).',
    myRole:
      'Founder / Co-Founder responsible for B2B customer acquisition, supplier and partner negotiations, fulfillment operations, and financial tracking.',
    whatIDid: [
      'Onboarded 50+ partner garages for SettleMyCar and fulfilled 1,000+ automotive service orders.',
      'Acquired B2B customers across mobile retail, commercial restaurants, and automotive sectors.',
      'Negotiated commercial pricing, payment terms, and supplier agreements.',
      'Managed sales, sourcing, inventory, and fulfillment logistics, and built reporting for sales, stock, and receivables.',
    ],
    verifiedResult: '50+ partner garages onboarded and 1,000+ service orders fulfilled at SettleMyCar.',
    placeholderResult: '[ADD: venture revenue or retention figures]',
    differently: '[ADD: reflection / takeaway across ventures]',
    nextCase: {
      label: 'KreedOn — sports media sponsorships',
      href: '/work/kreedon/',
    },
  },
  'dark-kitchen': {
    title: 'B2B food supply operations and commercial restaurant accounts',
    company: 'Dark Kitchen',
    period: 'Jul 2017 – Feb 2023',
    category: '0→1 Founder · B2B Supply',
    situation:
      'Built and ran B2B food supply serving commercial restaurants alongside sister ventures Fixins and SettleMyCar.',
    myRole:
      'Founder / Co-Founder overseeing customer acquisition, supplier agreements, sourcing, inventory, logistics, and receivables tracking.',
    whatIDid: [
      'Acquired commercial restaurant accounts for recurring food supply.',
      'Negotiated pricing, payment terms, and supplier agreements.',
      'Built operational reporting across daily sales, stock movement, and receivables.',
    ],
    verifiedResult: null,
    placeholderResult: '[ADD: Dark Kitchen commercial metrics]',
    differently: '[ADD: reflection / takeaway for Dark Kitchen]',
    nextCase: {
      label: 'SettleMyCar — 50+ partner garages',
      href: '/work/settlemycar/',
    },
  },
  fixins: {
    title: 'B2B distribution across mobile retail and commercial accounts',
    company: 'Fixins',
    period: 'Jul 2017 – Feb 2023',
    category: '0→1 Founder · Distribution',
    situation:
      'Operated B2B product distribution across mobile retail and retail trade accounts.',
    myRole:
      'Founder / Co-Founder leading B2B sales, supplier negotiations, inventory planning, and receivables.',
    whatIDid: [
      'Acquired B2B retail customers and expanded regional distribution.',
      'Negotiated vendor pricing and payment terms.',
      'Maintained sales, stock, and receivables reporting.',
    ],
    verifiedResult: null,
    placeholderResult: '[ADD: Fixins commercial metrics]',
    differently: '[ADD: reflection / takeaway for Fixins]',
    nextCase: {
      label: 'SettleMyCar — 50+ partner garages',
      href: '/work/settlemycar/',
    },
  },
}

export default function VentureCaseStudyPage({ slug }) {
  const data = VENTURE_CASES[slug]
  if (!data) return null
  return <DealCaseStudy {...data} />
}

export async function getStaticPaths() {
  const slugs = ['settlemycar', 'dark-kitchen', 'fixins']
  return {
    paths: slugs.map((slug) => ({ params: { slug } })),
    fallback: false,
  }
}

export async function getStaticProps({ params }) {
  const fullSiteData = getSiteContent()
  const project = getProjectBySlug(params.slug)
  const validSlugs = getProjects().map((p) => p.slug)
  if (!VENTURE_CASES[params.slug] && !validSlugs.includes(params.slug)) {
    return { notFound: true }
  }

  const caseInfo = VENTURE_CASES[params.slug]
  return {
    props: {
      slug: params.slug,
      siteData: {
        profile: fullSiteData?.profile || {},
        modalContact: fullSiteData?.modalContact || {},
      },
      seoProps: {
        title: `${project?.title || caseInfo?.company || 'Case Study'} · Vivek Dhoundiyal`,
        description: caseInfo?.situation || project?.summary || 'Case study by Vivek Dhoundiyal.',
        canonical: `https://vivekdhoundiyal.online/work/${params.slug}/`,
      },
    },
  }
}
