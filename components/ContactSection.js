import React, { useState } from 'react'
import { Calendar, Mail, Copy, Check, MessageCircle } from 'lucide-react'
import { LinkedInIcon } from './Icons'
import { isUnfilledPlaceholder } from '../lib/placeholders'
import DevPlaceholder from './DevPlaceholder'

export default function ContactSection({ contact = {}, profile = {}, social = {} }) {
  const [copied, setCopied] = useState(false)

  const email = contact?.email || profile?.email || 'VivekDhoundiyal2901@gmail.com'
  const calendlyUrl = contact?.calendlyUrl || profile?.calendlyUrl || '[ADD: calendly URL]'
  const hasCalendly = !isUnfilledPlaceholder(calendlyUrl)

  const linkedin = social?.linkedin || profile?.linkedin || 'https://www.linkedin.com/in/vivekdhoundiyal'
  const whatsappUrl =
    'https://wa.me/917503016766?text=Hi%20Vivek%2C%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20connect.'

  const handleCopyEmail = async () => {
    try {
      await navigator?.clipboard?.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      // ignore clipboard restrictions
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-16 lg:py-24 bg-bg text-fg"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-2xl bg-card border border-border space-y-8 reveal-on-scroll">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-wider text-accent">
              Contact
            </p>
            <h2
              id="contact-heading"
              className="font-heading font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-fg"
            >
              Hiring for sales or partnerships? Let&apos;s talk.
            </h2>
            <p className="text-sm sm:text-base text-muted-fg leading-[1.6]">
              Open to full-time remote Account Executive, Business Development, and Partnerships roles with US, European, and APAC teams.
            </p>
          </div>

          {/* Primary Buttons: Book a call · Email · LinkedIn */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {hasCalendly ? (
              <a
                href={calendlyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-accent text-accent-fg text-sm sm:text-base font-medium hover:opacity-95 transition-opacity"
              >
                <Calendar className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span>Book a call</span>
              </a>
            ) : (
              <DevPlaceholder label="[ADD: calendly URL]" />
            )}

            <a
              href={`mailto:${email}`}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm sm:text-base font-medium transition-colors ${
                hasCalendly
                  ? 'bg-bg border border-border text-fg hover:border-accent'
                  : 'bg-accent text-accent-fg hover:opacity-95'
              }`}
            >
              <Mail className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>Email</span>
            </a>

            <a
              href={linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-bg border border-border text-fg hover:border-accent text-sm sm:text-base font-medium transition-colors"
            >
              <LinkedInIcon className="w-4 h-4 text-accent flex-shrink-0" width={16} height={16} />
              <span>LinkedIn</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-sm text-muted-fg hover:text-fg transition-colors"
            >
              <MessageCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* Plain text email + Copy button + Copied toast */}
          <div className="pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm sm:text-base font-mono text-fg select-all break-all">
                {email}
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-bg border border-border hover:border-accent text-xs sm:text-sm font-medium text-fg transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-success" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4 text-muted-fg" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied' : 'Copy email'}</span>
              </button>
            </div>

            <div role="status" aria-live="polite" className="text-xs font-medium text-success">
              {copied ? 'Copied to clipboard' : ''}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
