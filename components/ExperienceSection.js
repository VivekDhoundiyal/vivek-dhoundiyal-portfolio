import React, { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

const RESUME_ROLES = [
  {
    id: 'supersurge',
    role: 'Growth & Revenue Consultant',
    company: 'SuperSurge',
    period: 'Oct 2024 – Present',
    bullets: [
      'Lead business development across brand and media partnerships.',
      'Run target account research and outbound campaigns from prospecting through negotiation.',
      'Draft commercial proposals and coordinate deals across brands, agencies, creators, and marketing leads.',
    ],
    moreBullets: [
      'Coordinate ongoing partner stakeholders from initial outreach through deal execution.',
    ],
  },
  {
    id: 'kreedon',
    role: 'Media Sales Manager',
    company: 'KreedOn',
    period: 'Dec 2023 – Oct 2024',
    bullets: [
      'Closed 20+ B2B brand partnerships, sponsorships, and media campaigns.',
      'Built and ran an outbound sales pipeline targeting consumer brands and media agencies.',
      'Managed discovery calls, commercial proposals, and pricing negotiations.',
    ],
    moreBullets: [
      'Retained client accounts and generated repeat campaign bookings.',
    ],
  },
  {
    id: 'collegedunia',
    role: 'Senior Manager – Business Development',
    company: 'CollegeDunia Web Pvt. Ltd.',
    period: 'Apr 2023 – Sep 2023',
    bullets: [
      'Managed full-cycle B2B sales across universities, coaching institutes, and education businesses.',
      'Conducted discovery with senior decision-makers from target account selection to close.',
      'Negotiated commercial pricing and institutional partnership scopes.',
    ],
    moreBullets: [],
  },
  {
    id: 'ventures',
    role: 'Founder / Co-Founder',
    company: 'Fixins · Dark Kitchen · SettleMyCar',
    period: 'Jul 2017 – Feb 2023',
    bullets: [
      'Onboarded 50+ partner garages and fulfilled 1,000+ automotive service orders at SettleMyCar.',
      'Acquired B2B customers across mobile retail, commercial restaurants, and automotive servicing.',
      'Negotiated pricing, payment terms, and supplier agreements across all three businesses.',
    ],
    moreBullets: [
      'Ran end-to-end sales, sourcing, inventory, and fulfillment logistics.',
      'Built weekly reporting for sales, stock movement, and receivables.',
    ],
  },
]

export default function ExperienceSection() {
  const [expanded, setExpanded] = useState({})

  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="py-16 lg:py-24 border-b border-border bg-bg text-fg"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-2 max-w-2xl reveal-on-scroll">
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            Experience
          </p>
          <h2
            id="experience-heading"
            className="font-heading font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-fg"
          >
            8+ years across sales, partnerships, and founding.
          </h2>
        </div>

        <ol className="relative border-l border-border ml-3 pl-6 sm:pl-8 space-y-6">
          {RESUME_ROLES.map((item, idx) => {
            const hasMore = item.moreBullets && item.moreBullets.length > 0
            const isOpen = Boolean(expanded[item.id])

            return (
              <li
                key={item.id}
                className={`relative reveal-on-scroll stagger-${(idx % 4) + 1}`}
              >
                <span
                  className="w-3 h-3 rounded-full bg-accent border-2 border-bg absolute -left-[31px] sm:-left-[39px] top-7"
                  aria-hidden="true"
                />

                <article className="p-6 sm:p-7 rounded-2xl bg-card border border-border hover:border-accent transition-colors duration-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <div>
                      <h3 className="font-heading font-semibold text-xl text-fg">
                        {item.role}
                      </h3>
                      <p className="text-sm sm:text-base font-medium text-accent">
                        {item.company}
                      </p>
                    </div>
                    <time className="text-xs sm:text-sm text-muted-fg tabular-nums">
                      {item.period}
                    </time>
                  </div>

                  <ul className="space-y-2 text-sm sm:text-base text-muted-fg leading-[1.6]">
                    {item.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5">
                        <span className="text-accent mt-1.5 w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" aria-hidden="true" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                    {isOpen &&
                      item.moreBullets.map((extra, eIdx) => (
                        <li key={`extra-${eIdx}`} className="flex items-start gap-2.5">
                          <span className="text-accent mt-1.5 w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" aria-hidden="true" />
                          <span>{extra}</span>
                        </li>
                      ))}
                  </ul>

                  {hasMore && (
                    <div>
                      <button
                        type="button"
                        onClick={() => toggleExpand(item.id)}
                        aria-expanded={isOpen}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-2 -ml-2 text-xs sm:text-sm font-medium text-accent hover:underline cursor-pointer"
                      >
                        <span>{isOpen ? 'Less' : 'More'}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  )}
                </article>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
