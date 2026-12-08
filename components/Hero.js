import React, { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Calendar, Download, Mail } from 'lucide-react'
import TimezoneOverlap from './TimezoneOverlap'
import DevPlaceholder from './DevPlaceholder'
import { isUnfilledPlaceholder, isDevEnvironment } from '../lib/placeholders'

function AnimatedMetricValue({ target, suffix = '', prefix = '' }) {
  const [display, setDisplay] = useState(target)
  const [hasAnimated, setHasAnimated] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined' || hasAnimated) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setDisplay(target)
      setHasAnimated(true)
      return
    }

    const node = ref.current
    if (!node || !('IntersectionObserver' in window)) {
      setDisplay(target)
      setHasAnimated(true)
      return
    }

    let rafId = null
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return
        observer.disconnect()
        const duration = 600
        const start = performance.now()
        setDisplay(0)

        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1)
          const eased = 1 - Math.pow(1 - progress, 3)
          setDisplay(Math.round(target * eased))
          if (progress < 1) {
            rafId = requestAnimationFrame(tick)
          } else {
            setDisplay(target)
            setHasAnimated(true)
          }
        }
        rafId = requestAnimationFrame(tick)
      },
      { threshold: 0.2 }
    )

    observer.observe(node)
    return () => {
      observer.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [target, hasAnimated])

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  )
}

export default function Hero({ profile = {}, hero = {}, hasHeroPhoto = false }) {
  const email = profile?.email || 'VivekDhoundiyal2901@gmail.com'
  const calendlyUrl = hero?.calendlyUrl || profile?.calendlyUrl || '[ADD: calendly URL]'
  const hasCalendly = !isUnfilledPlaceholder(calendlyUrl)

  const closedRevenueUsd = hero?.closedRevenueUsd || '[ADD: e.g. $XXk]'
  const hasClosedRevenue = !isUnfilledPlaceholder(closedRevenueUsd)

  const extraCompanies = Array.isArray(hero?.confirmedClientNames)
    ? hero.confirmedClientNames.filter((c) => !isUnfilledPlaceholder(c))
    : []

  const isDev = isDevEnvironment()

  const roleChips = [
    'Account Executive',
    'Business Development',
    'Partnerships',
  ]

  const verifiedStats = [
    {
      id: 'years',
      target: 8,
      suffix: '+ yrs',
      label: 'B2B sales & BD',
    },
    ...(hasClosedRevenue
      ? [
          {
            id: 'revenue',
            raw: closedRevenueUsd,
            label: 'closed revenue at CollegeDunia + KreedOn',
          },
        ]
      : []),
    {
      id: 'campaigns',
      target: 20,
      suffix: '+',
      label: 'brand campaigns sold at KreedOn',
    },
    {
      id: 'garages',
      target: 50,
      suffix: '+',
      label: 'partner garages onboarded at SettleMyCar',
    },
  ]

  const showDevRevenueCard = !hasClosedRevenue && isDev
  const totalStatCols = verifiedStats.length + (showDevRevenueCard ? 1 : 0)

  const companies = ['CollegeDunia', 'KreedOn', 'SuperSurge', ...extraCompanies]

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="w-full bg-bg text-fg pt-8 pb-14 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-20 border-b border-border"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10 lg:space-y-12">
        {/* Main Two-Column Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy & Actions */}
          <div className="lg:col-span-7 space-y-6">
            <TimezoneOverlap variant="pill" vivekStartHour={0} vivekEndHour={24} />

            <h1
              id="hero-heading"
              className="font-heading font-bold text-[clamp(2.5rem,5vw,4rem)] leading-[1.06] tracking-[-0.02em] text-fg"
            >
              I open doors, run the deal, and close it.
            </h1>

            <p className="text-base sm:text-lg text-muted-fg leading-[1.6] max-w-2xl">
              B2B sales and partnerships professional with 8+ years selling to universities, brands and agencies, and founding three businesses. Based in Delhi, working remotely with teams across the US, Europe and APAC.
            </p>

            {/* Role Chips */}
            <ul className="flex flex-wrap gap-2" aria-label="Target roles">
              {roleChips.map((role) => (
                <li
                  key={role}
                  className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-card border border-border text-xs sm:text-sm font-medium text-fg"
                >
                  {role}
                </li>
              ))}
            </ul>

            {/* CTAs */}
            <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
              {hasCalendly ? (
                <a
                  href={calendlyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-accent text-accent-fg text-sm sm:text-base font-medium hover:opacity-95 transition-opacity"
                >
                  <Calendar className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>Book a 20-min call</span>
                </a>
              ) : (
                <DevPlaceholder label="[ADD: calendly URL]" />
              )}

              <a
                href="/resumes/Vivek_Dhoundiyal_B2B_Sales_Resume.pdf"
                download
                className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm sm:text-base font-medium transition-colors ${
                  hasCalendly
                    ? 'bg-card border border-border text-fg hover:border-accent'
                    : 'bg-accent text-accent-fg hover:opacity-95'
                }`}
              >
                <Download className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span>Download resume (PDF)</span>
              </a>

              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm sm:text-base font-medium text-accent hover:underline underline-offset-4 transition-colors"
              >
                <Mail className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span>or email me</span>
              </a>
            </div>
          </div>

          {/* Right Portrait Frame (real photo slot, zero cartoon avatars/floating badges) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-[340px] sm:max-w-[380px] aspect-[4/5] rounded-2xl border border-border bg-card overflow-hidden relative flex items-center justify-center">
              {hasHeroPhoto ? (
                <Image
                  src="/images/vivek-photo.webp"
                  alt="Vivek Dhoundiyal portrait"
                  width={640}
                  height={800}
                  priority
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-card">
                  <div
                    className="w-20 h-20 rounded-2xl border border-border bg-bg flex items-center justify-center font-heading font-bold text-2xl text-fg tracking-tight mb-4"
                    aria-hidden="true"
                  >
                    VD
                  </div>
                  <p className="font-heading font-semibold text-base text-fg">
                    Vivek Dhoundiyal
                  </p>
                  <p className="text-sm text-muted-fg mt-1">
                    Delhi, India · Open to Remote
                  </p>
                  <DevPlaceholder label="[ADD: /images/vivek-photo.webp]" className="mt-4" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stat Proof Bar */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            totalStatCols >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          } gap-4`}
          aria-label="Track record highlights"
        >
          {verifiedStats.map((stat) => (
            <div
              key={stat.id}
              className="p-5 sm:p-6 rounded-2xl bg-card border border-border hover:border-accent hover:-translate-y-0.5 transition-[transform,border-color] duration-200 space-y-1.5"
            >
              <div className="font-heading font-bold text-2xl sm:text-3xl text-fg tabular-nums">
                {typeof stat.target === 'number' ? (
                  <AnimatedMetricValue
                    target={stat.target}
                    suffix={stat.suffix || ''}
                  />
                ) : (
                  stat.raw
                )}
              </div>
              <p className="text-sm text-muted-fg leading-snug">{stat.label}</p>
            </div>
          ))}

          {showDevRevenueCard && (
            <div className="p-5 sm:p-6 rounded-2xl bg-card border border-amber-500/60 space-y-2">
              <DevPlaceholder label="[ADD: e.g. $XXk]" />
              <p className="text-sm text-muted-fg leading-snug">
                closed revenue at CollegeDunia + KreedOn (USD equivalent)
              </p>
            </div>
          )}
        </div>

        {/* Company Wordmark Strip (plain text only until logo permission confirmed) */}
        <div className="pt-2 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-border">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-fg pt-6">
            Previously at
          </span>
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-2 pt-6">
            {companies.map((company) => (
              <li
                key={company}
                className="font-heading font-semibold text-base sm:text-lg text-muted-fg hover:text-fg transition-colors"
              >
                {company}
              </li>
            ))}
            {extraCompanies.length === 0 && (
              <li>
                <DevPlaceholder label="[ADD: 3-6 approved client/brand names]" />
              </li>
            )}
          </ul>
        </div>
      </div>
    </section>
  )
}
