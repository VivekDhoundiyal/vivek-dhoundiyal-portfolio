import React, { useState } from 'react'
import { Calendar, Mail, Copy, Check, MessageCircle } from 'lucide-react'
import { LinkedInIcon, XIcon, GitHubIcon } from '../components/Icons'
import { getSiteContent } from '../lib/content'
import { isUnfilledPlaceholder } from '../lib/placeholders'
import DevPlaceholder from '../components/DevPlaceholder'

export default function ContactPage({ siteData }) {
  const profile = siteData?.profile || {}
  const [copied, setCopied] = useState(false)

  const email = profile.email || 'VivekDhoundiyal2901@gmail.com'
  const calendlyUrl = profile.calendlyUrl || '[ADD: calendly URL]'
  const hasCalendly = !isUnfilledPlaceholder(calendlyUrl)
  const whatsappUrl =
    'https://wa.me/917503016766?text=Hi%20Vivek%2C%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20connect.'
  const linkedin = profile.linkedin || 'https://www.linkedin.com/in/vivekdhoundiyal'
  const xUrl = profile.x || 'https://x.com/Vivek_Dh_'
  const github = profile.github || 'https://github.com/VivekDhoundiyal'

  const handleCopyEmail = async () => {
    try {
      await navigator?.clipboard?.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <div className="py-12 sm:py-16 lg:py-20 bg-bg text-fg">
      <div className="max-w-[780px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <header className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            Contact
          </p>
          <h1 className="font-heading font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-fg">
            Hiring for sales or partnerships? Let&apos;s talk.
          </h1>
          <p className="text-base sm:text-lg text-muted-fg leading-[1.6]">
            Open to full-time remote Account Executive, Business Development, and Partnerships roles with US, European, and APAC teams.
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {hasCalendly ? (
            <a
              href={calendlyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 rounded-2xl bg-accent text-accent-fg flex flex-col justify-between space-y-4 hover:opacity-95 transition-opacity"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider">Schedule</span>
                <Calendar className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-heading font-semibold text-xl">Book a 20-min call</h2>
                <p className="text-sm opacity-90 mt-1">Direct calendar invite via Calendly</p>
              </div>
            </a>
          ) : (
            <div className="p-6 rounded-2xl bg-card border border-border flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-fg">LinkedIn</span>
                <LinkedInIcon className="w-5 h-5 text-accent" width={20} height={20} />
              </div>
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="font-heading font-semibold text-xl text-fg hover:text-accent transition-colors"
              >
                Connect on LinkedIn
              </a>
              <DevPlaceholder label="[ADD: calendly URL]" />
            </div>
          )}

          <div className="p-6 rounded-2xl bg-card border border-border flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-fg">Email</span>
              <Mail className="w-5 h-5 text-accent" aria-hidden="true" />
            </div>
            <div className="text-sm sm:text-base font-mono text-fg break-all select-all">
              {email}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-accent text-accent-fg text-sm font-medium hover:opacity-95"
              >
                Email me
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-bg border border-border hover:border-accent text-sm text-fg cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <div role="status" aria-live="polite" className="text-xs text-success">
              {copied ? 'Copied to clipboard' : ''}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-border flex flex-wrap items-center gap-5 text-sm text-muted-fg">
          <a href={linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[44px] hover:text-accent">
            <LinkedInIcon className="w-4 h-4" width={16} height={16} />
            <span>LinkedIn</span>
          </a>
          <a href={xUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[44px] hover:text-accent">
            <XIcon className="w-4 h-4" width={16} height={16} />
            <span>X</span>
          </a>
          <a href={github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[44px] hover:text-accent">
            <GitHubIcon className="w-4 h-4" width={16} height={16} />
            <span>GitHub</span>
          </a>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[44px] hover:text-accent">
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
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
        title: 'Contact · Vivek Dhoundiyal · B2B Sales & Partnerships',
        description: 'Book a call, email, or connect on LinkedIn with Vivek Dhoundiyal.',
        canonical: 'https://vivekdhoundiyal.online/contact/',
      },
    },
  }
}
