import React from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Database, Sparkles, MessageSquare, Layers, Video } from 'lucide-react'
import { getSiteContent } from '../../lib/content'
import { isUnfilledPlaceholder } from '../../lib/placeholders'
import DevPlaceholder from '../../components/DevPlaceholder'

const WORKFLOW_STAGES = [
  {
    id: 'source',
    step: '01',
    Icon: Database,
    title: 'Prospect & Enrich',
    tools: 'Apollo / Lusha',
    guidance:
      'Guidance: Document your exact filter criteria, data verification step, and how you enrich direct dials / verified emails.',
  },
  {
    id: 'research',
    step: '02',
    Icon: Sparkles,
    title: 'AI Account Research',
    tools: 'Claude / ChatGPT',
    guidance:
      'Guidance: Paste your research prompt structure (news, hiring signals, product wedge) and how you avoid generic AI boilerplate.',
  },
  {
    id: 'outreach',
    step: '03',
    Icon: MessageSquare,
    title: 'Personalised First Lines',
    tools: 'Email + LinkedIn',
    guidance:
      'Guidance: Show 1–2 real examples of an opening line tied to a company signal and the CTA you use.',
  },
  {
    id: 'crm',
    step: '04',
    Icon: Layers,
    title: 'CRM Stage Hygiene',
    tools: 'Zoho CRM',
    guidance:
      'Guidance: List your exact Zoho CRM stages, exit criteria between stages, and weekly pipeline hygiene routine.',
  },
]

export default function OutboundWorkflowDraft({ loomUrl = '[ADD: Loom URL]' }) {
  const hasLoom = !isUnfilledPlaceholder(loomUrl)

  return (
    <div className="py-12 sm:py-16 lg:py-20 bg-bg text-fg">
      <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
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
            Outbound system · Structure only
          </p>
          <h1 className="font-heading font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-fg leading-tight">
            My AI-assisted outbound workflow
          </h1>
          <DevPlaceholder label="[DRAFT STRUCTURE: Fill in stage examples and supply your Loom URL before publishing]" />
        </header>

        {/* 4-Stage Pipeline Diagram */}
        <section aria-label="Outbound workflow diagram" className="space-y-4">
          <h2 className="font-heading font-semibold text-xl text-fg">
            Workflow Diagram
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORKFLOW_STAGES.map(({ id, step, Icon, title, tools }, idx) => (
              <div
                key={id}
                className="p-5 rounded-2xl bg-card border border-border relative flex flex-col justify-between space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-muted-fg">{step}</span>
                  <Icon className="w-4 h-4 text-accent" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-base text-fg">{title}</h3>
                  <p className="text-xs text-accent mt-1">{tools}</p>
                </div>
                {idx < WORKFLOW_STAGES.length - 1 && (
                  <ArrowRight
                    className="hidden lg:block w-4 h-4 text-muted-fg absolute -right-3 top-1/2 -translate-y-1/2 z-10 bg-bg rounded-full"
                    aria-hidden="true"
                  />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Video Walkthrough Slot */}
        <section className="p-6 rounded-2xl bg-card border border-border space-y-3">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-accent" aria-hidden="true" />
            <h2 className="font-heading font-semibold text-xl text-fg">
              2–3 Minute Loom Walkthrough
            </h2>
          </div>
          {hasLoom ? (
            <div className="aspect-video w-full rounded-xl overflow-hidden border border-border bg-bg">
              <iframe
                src={loomUrl}
                title="AI-assisted outbound workflow walkthrough"
                className="w-full h-full"
                allowFullScreen
              />
            </div>
          ) : (
            <DevPlaceholder label="[ADD: Loom URL]" />
          )}
        </section>

        {/* Section-by-Section Authoring Scaffolds */}
        <div className="space-y-4">
          {WORKFLOW_STAGES.map(({ id, step, title, guidance }) => (
            <section
              key={`detail-${id}`}
              className="p-6 rounded-2xl bg-card border border-border space-y-2"
            >
              <h2 className="font-heading font-semibold text-xl text-fg">
                {step}. {title}
              </h2>
              <p className="text-sm text-muted-fg leading-relaxed">{guidance}</p>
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
      loomUrl: fullSiteData?.proofMeta?.outboundLoomUrl || '[ADD: Loom URL]',
      seoProps: {
        title: 'AI-Assisted Outbound Workflow (Draft) · Vivek Dhoundiyal',
        description: 'Draft scaffold for outbound workflow teardown.',
        noIndex: true,
      },
    },
  }
}
