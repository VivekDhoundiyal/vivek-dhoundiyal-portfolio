import React from 'react'
import Link from 'next/link'
import { ArrowLeft, Download, ExternalLink, Mail } from 'lucide-react'
import { getSiteContent } from '../lib/content'
import { LinkedInIcon } from '../components/Icons'

const RESUME_EXPERIENCE = [
  {
    role: 'Growth & Revenue Consultant',
    company: 'SuperSurge',
    period: 'Oct 2024 – Present',
    bullets: [
      'Drive business development and revenue opportunities across brand and media partnerships.',
      'Identify target accounts, conduct prospect research, and run outbound sales campaigns.',
      'Manage opportunities from prospecting and discovery through pitching, negotiation, and deal coordination.',
      'Draft commercial proposals around client objectives and manage relationships with brands, agencies, creators, and marketing stakeholders.',
    ],
  },
  {
    role: 'Media Sales Manager',
    company: 'KreedOn',
    period: 'Dec 2023 – Oct 2024',
    bullets: [
      'Sold 20+ B2B brand sponsorships, partnerships, and media campaigns.',
      'Built an outbound sales pipeline through account research and relationship-led business development.',
      'Led client discovery, developed proposals, negotiated commercial terms, and retained accounts for repeat business.',
    ],
  },
  {
    role: 'Senior Manager – Business Development',
    company: 'CollegeDunia Web Pvt. Ltd.',
    period: 'Apr 2023 – Sep 2023',
    bullets: [
      'Managed B2B business development across universities, coaching institutes, and education businesses.',
      'Owned the full sales cycle from target-account identification and prospecting through negotiation and closure.',
      'Conducted discovery with senior decision-makers and negotiated commercial pricing.',
    ],
  },
  {
    role: 'Founder / Co-Founder',
    company: 'Fixins · Dark Kitchen · SettleMyCar',
    period: 'Jul 2017 – Feb 2023',
    bullets: [
      'Acquired B2B customers across mobile retail, commercial restaurants, and automotive servicing.',
      'Onboarded 50+ partner garages and fulfilled 1,000+ automotive service orders at SettleMyCar.',
      'Negotiated pricing, payment terms, and supplier agreements; ran sales, sourcing, inventory, logistics, and reporting.',
    ],
  },
]

const CERTIFICATES = [
  {
    name: 'Google Project Management Professional Certificate (Coursera, Aug 2026)',
    url: 'https://coursera.org/verify/professional-cert/3QGWMKPNG7ZR',
  },
  {
    name: 'Innovation Management (University of Leeds, FutureLearn)',
    url: 'https://www.futurelearn.com/certificates/qrf9auc',
  },
  {
    name: 'Data Science 101 (IBM, Credly)',
    url: 'https://www.credly.com/badges/9f04e63a-1e2c-4c6e-997f-821d12350f1f/linked_in_profile',
  },
]

export default function ResumePage() {
  const resumePdfUrl = '/resumes/Vivek_Dhoundiyal_B2B_Sales_Resume.pdf'

  return (
    <div className="py-12 sm:py-16 lg:py-20 bg-bg text-fg">
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
          <Link
            href="/"
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-muted-fg hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={resumePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-card border border-border hover:border-accent text-sm font-medium text-fg transition-colors"
            >
              <span>Open PDF</span>
              <ExternalLink className="w-4 h-4 text-accent" aria-hidden="true" />
            </a>
            <a
              href={resumePdfUrl}
              download
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-accent text-accent-fg text-sm font-medium hover:opacity-95 transition-opacity"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
          </div>
        </div>

        <article className="p-6 sm:p-10 rounded-2xl bg-card border border-border space-y-10">
          <header className="pb-6 border-b border-border flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="font-heading font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-fg">
                Vivek Dhoundiyal
              </h1>
              <p className="text-sm sm:text-base font-medium text-accent">
                B2B Sales · Business Development · Partnerships · Remote
              </p>
              <p className="text-sm text-muted-fg">
                Delhi, India (Open to remote and relocation)
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-1.5 text-sm text-muted-fg">
              <a
                href="mailto:VivekDhoundiyal2901@gmail.com"
                className="inline-flex items-center gap-1.5 hover:text-accent"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>VivekDhoundiyal2901@gmail.com</span>
              </a>
              <a
                href="https://www.linkedin.com/in/vivekdhoundiyal"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-accent"
              >
                <LinkedInIcon className="w-4 h-4" width={16} height={16} />
                <span>linkedin.com/in/vivekdhoundiyal</span>
              </a>
            </div>
          </header>

          <section className="space-y-2">
            <h2 className="font-heading font-semibold text-lg text-fg">Summary</h2>
            <p className="text-sm sm:text-base text-muted-fg leading-[1.6]">
              B2B sales and partnerships professional with 8+ years across enterprise sales, brand sponsorships, outbound pipeline systems, and founding three businesses.
            </p>
          </section>

          <section className="space-y-6">
            <h2 className="font-heading font-semibold text-lg text-fg">Experience</h2>
            <div className="space-y-6 border-l border-border ml-2 pl-6">
              {RESUME_EXPERIENCE.map((role) => (
                <div key={role.company} className="space-y-2 relative">
                  <span className="w-2.5 h-2.5 rounded-full bg-accent absolute -left-[29px] top-2" aria-hidden="true" />
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h3 className="font-heading font-semibold text-base sm:text-lg text-fg">
                      {role.role} · <span className="text-accent">{role.company}</span>
                    </h3>
                    <span className="text-xs sm:text-sm text-muted-fg tabular-nums">
                      {role.period}
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-sm text-muted-fg leading-[1.6]">
                    {role.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" aria-hidden="true" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="pt-6 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <h2 className="font-heading font-semibold text-lg text-fg">Education</h2>
              <p className="text-sm font-medium text-fg">B.Tech Mechanical Engineering</p>
              <p className="text-sm text-muted-fg">
                Manav Rachna International University, 2014–2018
              </p>
              <p className="text-sm text-muted-fg">
                Languages: English (professional), Hindi (native)
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-heading font-semibold text-lg text-fg">Certificates</h2>
              <ul className="space-y-1.5 text-sm">
                {CERTIFICATES.map((cert) => (
                  <li key={cert.name}>
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-accent hover:underline"
                    >
                      <span>{cert.name}</span>
                      <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </article>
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
        title: 'Resume · Vivek Dhoundiyal · B2B Sales & Partnerships',
        description:
          'B2B sales and partnerships resume for Vivek Dhoundiyal: SuperSurge, KreedOn, CollegeDunia, and SettleMyCar.',
        canonical: 'https://vivekdhoundiyal.online/resume/',
      },
    },
  }
}
