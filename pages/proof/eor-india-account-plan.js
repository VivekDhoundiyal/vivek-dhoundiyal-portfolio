import React from 'react'
import Link from 'next/link'
import { ArrowLeft, Map, Users, Mail, ShieldAlert, Target } from 'lucide-react'
import { getSiteContent } from '../../lib/content'
import DevPlaceholder from '../../components/DevPlaceholder'

const SECTIONS = [
  {
    id: 'icp',
    Icon: Target,
    heading: '1. Target ICP & Market Wedge',
    guidance:
      'Add company headcount range, Series/funding stage, primary buyer personas (VP People, CFO, Head of Talent), and hiring trigger signals.',
  },
  {
    id: 'account-map',
    Icon: Map,
    heading: '2. Target Account Map',
    guidance:
      'Add a sample list of 8–10 real mid-market companies, why each fits the EOR wedge in India, and the multi-threaded entry angle.',
  },
  {
    id: 'sequence',
    Icon: Mail,
    heading: '3. 3-Touch Outbound Sequence',
    guidance:
      'Add Touch 1 (email/trigger hook), Touch 2 (LinkedIn + compliance/payroll angle), and Touch 3 (breakup / executive nudge) in your own words.',
  },
  {
    id: 'objections',
    Icon: ShieldAlert,
    heading: '4. Objection Handling',
    guidance:
      'Add top 3 buyer objections (entity setup vs EOR cost, compliance risk, switching friction) and how you handle each on discovery calls.',
  },
  {
    id: 'metrics',
    Icon: Users,
    heading: '5. Target Activity & Pipeline Math',
    guidance:
      'Link assumptions back to expected reply rate, meeting conversion, and estimated 90-day pipeline.',
  },
]

export default function EorIndiaAccountPlanDraft() {
  return (
    <div className="py-12 sm:py-16 lg:py-20 bg-bg text-fg">
      <div className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-border">
          <Link
            href="/#proof"
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-muted-fg hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-card border border-border text-muted-fg">
            Draft scaffold · Noindex
          </span>
        </div>

        <header className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            Account plan teardown · Structure only
          </p>
          <h1 className="font-heading font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-fg leading-tight">
            How I&apos;d open Indian mid-market for an EOR company
          </h1>
          <DevPlaceholder label="[DRAFT STRUCTURE: Replace guidance notes below with your own account plan prose before linking publicly]" />
        </header>

        <div className="space-y-5">
          {SECTIONS.map(({ id, Icon, heading, guidance }) => (
            <section
              key={id}
              className="p-6 rounded-2xl bg-card border border-border space-y-3"
            >
              <div className="flex items-center gap-2.5">
                <Icon className="w-5 h-5 text-accent" aria-hidden="true" />
                <h2 className="font-heading font-semibold text-xl text-fg">
                  {heading}
                </h2>
              </div>
              <p className="text-sm text-muted-fg leading-relaxed">
                <strong>Guidance:</strong> {guidance}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

export async function getStaticProps() {
  const fullSiteData = getSiteContent()
  return {
    props: {
      siteData: {
        profile: fullSiteData?.profile || {},
        modalContact: fullSiteData?.modalContact || {},
      },
      seoProps: {
        title: 'EOR India Mid-Market Account Plan (Draft) · Vivek Dhoundiyal',
        description: 'Draft scaffold for account plan teardown.',
        noIndex: true,
      },
    },
  }
}
