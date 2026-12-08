import React from 'react'
import { Briefcase, Handshake, Workflow } from 'lucide-react'

const PILLARS = [
  {
    id: 'new-business',
    title: 'New business, end to end',
    description:
      'Prospecting, discovery, proposals, negotiation and closing. I own the full cycle.',
    proof: 'Used at: CollegeDunia, KreedOn, SuperSurge',
    Icon: Briefcase,
  },
  {
    id: 'partnerships',
    title: 'Partnerships & alliances',
    description:
      "Brand, agency and channel partnerships that bring in revenue other teams can't reach alone.",
    proof: 'Used at: KreedOn, SuperSurge, SettleMyCar',
    Icon: Handshake,
  },
  {
    id: 'pipeline-systems',
    title: 'Pipeline systems',
    description:
      "Outbound sequences, CRM hygiene and AI-assisted research so the pipeline doesn't depend on luck.",
    proof: 'Used at: SuperSurge, KreedOn',
    Icon: Workflow,
  },
]

export default function WhatIDo() {
  return (
    <section
      id="what-i-do"
      aria-labelledby="what-i-do-heading"
      className="py-16 lg:py-24 border-b border-border bg-bg text-fg"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-2 max-w-2xl reveal-on-scroll">
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            What I do
          </p>
          <h2
            id="what-i-do-heading"
            className="font-heading font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-fg"
          >
            Full-cycle sales, partnerships, and repeatable outbound.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLARS.map(({ id, title, description, proof, Icon }, idx) => (
            <article
              key={id}
              className={`p-6 sm:p-7 rounded-2xl bg-card border border-border hover:border-accent hover:-translate-y-0.5 transition-[transform,border-color] duration-200 flex flex-col justify-between space-y-6 reveal-on-scroll stagger-${idx + 1}`}
            >
              <div className="space-y-4">
                <div
                  className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center"
                  aria-hidden="true"
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-fg">
                  {title}
                </h3>
                <p className="text-sm sm:text-base text-muted-fg leading-[1.6]">
                  {description}
                </p>
              </div>
              <p className="text-xs text-muted-fg pt-4 border-t border-border">
                {proof}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
