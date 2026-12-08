import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getSiteContent } from '../lib/content'

const DEAL_CASES = [
  {
    slug: 'kreedon',
    title: 'KreedOn — Sports Media Sponsorships',
    category: 'Media Sales · B2B Partnerships',
    status: 'Dec 2023 – Oct 2024',
    summary: 'Sold 20+ brand sponsorships and media campaigns to brands and agencies.',
    href: '/work/kreedon/',
  },
  {
    slug: 'collegedunia',
    title: 'CollegeDunia — Institutional B2B Sales',
    category: 'Institutional Sales · Edtech',
    status: 'Apr 2023 – Sep 2023',
    summary:
      'Owned full-cycle B2B business development across universities, coaching institutes, and education businesses.',
    href: '/work/collegedunia/',
  },
  {
    slug: 'settlemycar',
    title: 'SettleMyCar & Ventures (Fixins · Dark Kitchen)',
    category: '0→1 Founder · Operations',
    status: 'Jul 2017 – Feb 2023',
    summary:
      'Onboarded 50+ partner garages and fulfilled 1,000+ service orders alongside B2B food supply and retail distribution.',
    href: '/work/settlemycar/',
  },
]

const ARCHIVE_PROJECTS = [
  {
    slug: 'hiresway',
    title: 'Hiresway',
    category: 'Career Intelligence Side Project',
    status: 'Paused',
    summary: 'Profile-driven career discovery side project (paused while focusing on full-time remote sales roles).',
    href: '/work/hiresway/',
  },
  {
    slug: 'nuvio',
    title: 'NUVIO',
    category: 'Client-Side PDF Workspace',
    status: 'Paused',
    summary: 'Client-side browser PDF workspace side project (paused).',
    href: '/work/nuvio/',
  },
]

export default function ProjectsIndex() {
  return (
    <div className="py-12 sm:py-16 lg:py-20 bg-bg text-fg">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <header className="space-y-3 max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            Work &amp; Case Studies
          </p>
          <h1 className="font-heading font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-fg">
            Selected deals and ventures
          </h1>
          <p className="text-base sm:text-lg text-muted-fg leading-[1.6]">
            Sales partnerships, institutional business development, and 0→1 businesses built in India.
          </p>
        </header>

        <section aria-label="Selected commercial case studies" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEAL_CASES.map((item) => (
            <article
              key={item.slug}
              className="p-6 rounded-2xl bg-card border border-border hover:border-accent hover:-translate-y-0.5 transition-[transform,border-color] duration-200 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-2.5">
                <span className="text-xs text-muted-fg block tabular-nums">{item.status}</span>
                <h2 className="font-heading font-semibold text-xl text-fg">{item.title}</h2>
                <p className="text-xs font-medium text-accent">{item.category}</p>
                <p className="text-sm text-muted-fg leading-[1.6]">{item.summary}</p>
              </div>
              <div className="pt-4 border-t border-border">
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-accent hover:underline"
                >
                  <span>Read case</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </section>

        <section aria-label="Archived side projects" className="pt-8 border-t border-border space-y-5">
          <div className="space-y-1">
            <h2 className="font-heading font-semibold text-xl text-fg">
              Archive (Paused side projects)
            </h2>
            <p className="text-sm text-muted-fg">
              Earlier software prototypes no longer under active development.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ARCHIVE_PROJECTS.map((proj) => (
              <article
                key={proj.slug}
                className="p-6 rounded-2xl bg-card border border-border flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading font-semibold text-lg text-fg">{proj.title}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-bg border border-border text-muted-fg">
                      {proj.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-fg leading-[1.6]">{proj.summary}</p>
                </div>
                <div>
                  <Link
                    href={proj.href}
                    className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-muted-fg hover:text-fg underline underline-offset-4"
                  >
                    <span>View archive notes</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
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
        title: 'Work & Case Studies · Vivek Dhoundiyal',
        description:
          'Selected B2B sales, partnerships, and founder case studies by Vivek Dhoundiyal.',
        canonical: 'https://vivekdhoundiyal.online/projects/',
      },
    },
  }
}
