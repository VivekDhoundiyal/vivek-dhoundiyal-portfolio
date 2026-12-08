import React from 'react'
import Link from 'next/link'
import { ArrowRight, Calculator, FileText, Map, Workflow } from 'lucide-react'

const PROOF_CARDS = [
  {
    id: 'eor-india-account-plan',
    kind: 'Account plan teardown',
    title: "How I'd open Indian mid-market for an EOR company",
    summary: 'Target account map, ICP criteria, 3-touch outbound sequence, and objection handling.',
    status: 'coming-soon',
    Icon: Map,
  },
  {
    id: 'outbound-workflow',
    kind: 'Outbound system',
    title: 'My AI-assisted outbound workflow',
    summary: 'Apollo and Lusha prospecting → Claude research → personalised first lines → Zoho CRM stages.',
    status: 'coming-soon',
    Icon: Workflow,
  },
  {
    id: 'pipeline-math',
    kind: 'Interactive tool',
    title: 'Pipeline Math calculator',
    summary: 'Convert monthly USD quota, ACV, win rate, and reply rate into required meetings and accounts.',
    href: '/tools/pipeline-math/',
    cta: 'Open calculator',
    status: 'live',
    Icon: Calculator,
  },
  {
    id: 'india-gtm-playbook',
    kind: 'India GTM playbook',
    title: 'Selling a global SaaS product into India: what changes',
    summary: 'Pricing localization, procurement cycles, channel partners, and WhatsApp-first buyer habits.',
    status: 'coming-soon',
    Icon: FileText,
  },
]

export default function ProofOfWorkSection() {
  return (
    <section
      id="proof"
      aria-labelledby="proof-heading"
      className="py-16 lg:py-24 border-b border-border bg-bg text-fg"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-2 max-w-2xl reveal-on-scroll">
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            Proof of work
          </p>
          <h2
            id="proof-heading"
            className="font-heading font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-fg"
          >
            How I&apos;d sell it
          </h2>
          <p className="text-sm sm:text-base text-muted-fg leading-[1.6]">
            Practical sales tools and playbooks you can inspect in two minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PROOF_CARDS.map(({ id, kind, title, summary, href, cta, status, Icon }, idx) => {
            const isLive = status === 'live' && href
            return (
              <article
                key={id}
                className={`p-6 sm:p-7 rounded-2xl bg-card border border-border ${
                  isLive ? 'hover:border-accent hover:-translate-y-0.5' : ''
                } transition-[transform,border-color] duration-200 flex flex-col justify-between space-y-6 reveal-on-scroll stagger-${(idx % 4) + 1}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-fg">
                      <Icon className="w-4 h-4 text-accent" aria-hidden="true" />
                      <span>{kind}</span>
                    </span>
                    {!isLive && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-bg border border-border text-muted-fg">
                        Coming soon
                      </span>
                    )}
                  </div>

                  <h3 className="font-heading font-semibold text-xl text-fg leading-snug">
                    {title}
                  </h3>
                  <p className="text-sm sm:text-base text-muted-fg leading-[1.6]">
                    {summary}
                  </p>
                </div>

                {isLive && (
                  <div className="pt-4 border-t border-border">
                    <Link
                      href={href}
                      className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-accent hover:underline underline-offset-4"
                    >
                      <span>{cta}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
