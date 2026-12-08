import React, { useEffect, useState } from 'react'
import { Calendar, Mail, Copy, Check, MessageCircle, X, Phone } from 'lucide-react'
import { LinkedInIcon } from './Icons'
import { lockBodyScroll, unlockBodyScroll } from '../lib/bodyScrollLock'
import { isUnfilledPlaceholder } from '../lib/placeholders'

export default function ContactModal({ isOpen, onClose, modalData }) {
  const [copiedEmail, setCopiedEmail] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    lockBodyScroll()
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      unlockBodyScroll()
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const email = modalData?.email || 'VivekDhoundiyal2901@gmail.com'
  const calendlyUrl = modalData?.calendlyUrl || '[ADD: calendly URL]'
  const hasCalendly = !isUnfilledPlaceholder(calendlyUrl)
  const whatsappUrl =
    'https://wa.me/917503016766?text=Hi%20Vivek%2C%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20connect.'
  const linkedinUrl = 'https://www.linkedin.com/in/vivekdhoundiyal'

  const handleCopyEmail = async () => {
    try {
      await navigator?.clipboard?.writeText(email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-card border border-border text-fg shadow-xl overflow-hidden overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-border flex items-center justify-between">
          <div>
            <h2 id="contact-modal-title" className="font-heading font-bold text-lg text-fg">
              Let&apos;s talk
            </h2>
            <p className="text-xs text-muted-fg mt-0.5">
              Fastest way to reach me from US, EU, or APAC time zones.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl bg-bg border border-border text-muted-fg hover:text-fg cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          {hasCalendly && (
            <a
              href={calendlyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-4 rounded-xl bg-accent text-accent-fg font-medium hover:opacity-95 transition-opacity"
            >
              <span className="inline-flex items-center gap-2.5">
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>Book a 20-min call</span>
              </span>
              <span className="text-xs opacity-90">Calendly</span>
            </a>
          )}

          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-bg border border-border">
            <a
              href={`mailto:${email}`}
              className="flex items-center gap-2.5 text-sm font-medium text-fg hover:text-accent min-w-0 truncate"
            >
              <Mail className="w-4 h-4 text-accent flex-shrink-0" aria-hidden="true" />
              <span className="truncate">{email}</span>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg bg-card border border-border text-xs font-medium text-fg hover:border-accent flex-shrink-0 cursor-pointer"
            >
              {copiedEmail ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 p-3.5 rounded-xl bg-bg border border-border hover:border-accent text-sm font-medium text-fg"
            >
              <LinkedInIcon className="w-4 h-4 text-accent" width={16} height={16} />
              <span>LinkedIn</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 p-3.5 rounded-xl bg-bg border border-border hover:border-accent text-sm text-muted-fg hover:text-fg"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp (tertiary)</span>
            </a>
          </div>

          <div className="pt-1 text-xs text-muted-fg flex items-center gap-2">
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>+91 75030 16766</span>
          </div>
        </div>
      </div>
    </div>
  )
}
