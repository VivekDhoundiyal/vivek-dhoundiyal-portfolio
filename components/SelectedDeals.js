import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { isUnfilledPlaceholder } from '../lib/placeholders'
import DevPlaceholder from './DevPlaceholder'

export default function SelectedDeals({ dealsMeta = {} }) {
  const kreedonExtraMetric = dealsMeta?.kreedonRevenueOrRepeat || '[ADD: revenue or repeat-rate]'
  const hasKreedonExtra = !isUnfilledPlaceholder(kreedonExtraMetric)

  const collegeduniaMetric = dealsMeta?.collegeduniaDealsOrAcv || '[ADD: deals closed / ACV in USD]'
  const hasCollegeduniaMetric = !isUnfilledPlaceholder(collegeduniaMetric)

  const cases = [
    {
      slug: 'kreedon',
      company: 'KreedOn',
      context: 'Sports media sponsorships',
      whatIDid: 'Sold brand partnerships and multi-format campaigns to brands and agencies.',
      verifiedResult: '20+ campaigns sold',
      optionalMetric: kreedonExtraMetric,
      hasOptionalMetric: hasKreedonExtra,
      href: '/work/kreedon/',
    },
    {
      slug: 'collegedunia',
      company: 'CollegeDunia',
      context: 'Institutional B2B sales',
      whatIDid: 'Led full-cycle consultative sales to universities and coaching institutes.',
      verifiedResult: hasCollegeduniaMetric ? collegeduniaMetric : '',
      optionalMetric: !hasCollegeduniaMetric ? collegeduniaMetric : '',
      hasOptionalMetric: false,
      href: '/work/collegedunia/',
    },
    {
      slug: 'settlemycar',
      company: 'SettleMyCar & ventures',
      context: '0→1 founder',
      whatIDid: 'Built distribution, acquired B2B customers across three ventures, and ran ops.',
      verifiedResult: '50+ garages onboarded, 1,000+ service orders',
      optionalMetric: '',
      hasOptionalMetric: true,
      href: '/work/settlemycar/',
    },
  ]

  return (
    <section
      id="work"
      aria-labelledby="selected-deals-heading"
      className="py-16 lg:py-24 border-b border-border bg-bg text-fg"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-2 max-w-2xl reveal-on-scroll">
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            Selected deals &amp; results
          </p>
          <h2
            id="selected-deals-heading"
            className="font-heading font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-fg"
          >
            Deals closed and distribution built.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cases.map((item, idx) => (
            <article
              key={item.slug}
              className={`p-6 sm:p-7 rounded-2xl bg-card border border-border hover:border-accent hover:-translate-y-0.5 transition-[transform,border-color] duration-200 flex flex-col justify-between space-y-6 reveal-on-scroll stagger-${idx + 1}`}
            >
              <div className="space-y-3">
                <div className="text-xs font-medium uppercase tracking-wider text-muted-fg">
                  {item.context}
                </div>
                <h3 className="font-heading font-semibold text-xl text-fg">
                  {item.company}
                </h3>
                <p className="text-sm sm:text-base text-muted-fg leading-[1.6]">
                  {item.whatIDid}
                </p>

                {(item.verifiedResult || (item.optionalMetric && !item.hasOptionalMetric)) && (
                  <div className="pt-2 space-y-1.5">
                    {item.verifiedResult && (
                      <div className="text-sm font-medium text-fg tabular-nums">
                        Result: {item.verifiedResult}
                        {item.slug === 'kreedon' && item.hasOptionalMetric ? `, ${item.optionalMetric}` : ''}
                      </div>
                    )}
                    {!item.hasOptionalMetric && item.optionalMetric && (
                      <div>
                        <DevPlaceholder label={item.optionalMetric} />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-border">
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-accent hover:underline underline-offset-4"
                >
                  <span>Read case</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
