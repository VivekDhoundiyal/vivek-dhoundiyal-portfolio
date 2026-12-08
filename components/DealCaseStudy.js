import React from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import DevPlaceholder from './DevPlaceholder'
import { isUnfilledPlaceholder } from '../lib/placeholders'

/**
 * Concise (<400 words) 5-part sales/founder case study template:
 * Situation · My role · What I did · Result · What I'd do differently.
 */
export default function DealCaseStudy({
  title,
  company,
  period,
  category,
  situation,
  myRole,
  whatIDid = [],
  verifiedResult,
  placeholderResult,
  differently,
  nextCase,
}) {
  const showPlaceholder = placeholderResult && isUnfilledPlaceholder(placeholderResult)

  return (
    <div className="py-12 sm:py-16 lg:py-20 bg-bg text-fg">
      <article className="max-w-[780px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="pb-6 border-b border-border flex items-center justify-between gap-4">
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-muted-fg hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Selected Deals</span>
          </Link>
          <span className="text-xs text-muted-fg tabular-nums">{period}</span>
        </div>

        <header className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            {category} · {company}
          </p>
          <h1 className="font-heading font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-fg leading-tight">
            {title}
          </h1>
        </header>

        <section className="space-y-2">
          <h2 className="font-heading font-semibold text-xl text-fg">Situation</h2>
          <p className="text-base text-muted-fg leading-[1.6]">{situation}</p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading font-semibold text-xl text-fg">My role</h2>
          <p className="text-base text-muted-fg leading-[1.6]">{myRole}</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-heading font-semibold text-xl text-fg">What I did</h2>
          <ul className="space-y-2.5 text-base text-muted-fg leading-[1.6]">
            {whatIDid.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" aria-hidden="true" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="p-6 rounded-2xl bg-card border border-border space-y-2">
          <h2 className="font-heading font-semibold text-xl text-fg">Result</h2>
          {verifiedResult && (
            <p className="text-base font-medium text-fg tabular-nums">{verifiedResult}</p>
          )}
          {showPlaceholder && (
            <div>
              <DevPlaceholder label={placeholderResult} />
            </div>
          )}
          {!verifiedResult && !showPlaceholder && (
            <p className="text-sm text-muted-fg">Verified outcomes recorded on resume.</p>
          )}
        </section>

        {differently && (
          <section className="space-y-2">
            {!isUnfilledPlaceholder(differently) ? (
              <>
                <h2 className="font-heading font-semibold text-xl text-fg">
                  What I&apos;d do differently
                </h2>
                <p className="text-base text-muted-fg leading-[1.6]">{differently}</p>
              </>
            ) : (
              <DevPlaceholder label={differently} />
            )}
          </section>
        )}

        {nextCase && (
          <div className="pt-8 border-t border-border flex items-center justify-between gap-4">
            <span className="text-sm text-muted-fg">Next case study</span>
            <Link
              href={nextCase.href}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-accent hover:underline underline-offset-4"
            >
              <span>{nextCase.label}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </article>
    </div>
  )
}
