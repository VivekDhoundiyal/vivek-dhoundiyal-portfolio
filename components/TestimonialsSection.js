import React from 'react'
import Image from 'next/image'
import DevPlaceholder from './DevPlaceholder'
import { isDevEnvironment, isUnfilledPlaceholder } from '../lib/placeholders'

/**
 * Renders LinkedIn testimonials only when verified quotes exist.
 * Hides completely in production when empty (zero fake quotes or empty boxes).
 */
export default function TestimonialsSection({ testimonials = [] }) {
  const validTestimonials = Array.isArray(testimonials)
    ? testimonials.filter(
        (t) =>
          t &&
          !isUnfilledPlaceholder(t.quote) &&
          !isUnfilledPlaceholder(t.name)
      )
    : []

  if (validTestimonials.length === 0) {
    if (!isDevEnvironment()) return null
    return (
      <section aria-label="Testimonials placeholder (dev only)" className="py-6 border-b border-border bg-bg">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
          <DevPlaceholder label="[ADD: 2-3 LinkedIn testimonials with name, title, company, and photo — hidden in prod]" />
        </div>
      </section>
    )
  }

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="py-16 lg:py-24 border-b border-border bg-bg text-fg"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-2 max-w-2xl reveal-on-scroll">
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            Recommendations
          </p>
          <h2
            id="testimonials-heading"
            className="font-heading font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-fg"
          >
            What teams say
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {validTestimonials.map((item, idx) => (
            <blockquote
              key={`${item.name}-${idx}`}
              className={`p-6 rounded-2xl bg-card border border-border flex flex-col justify-between space-y-6 reveal-on-scroll stagger-${(idx % 3) + 1}`}
            >
              <p className="text-sm sm:text-base text-fg leading-[1.6]">
                &ldquo;{item.quote}&rdquo;
              </p>
              <footer className="flex items-center gap-3 pt-4 border-t border-border">
                {item.photo && !isUnfilledPlaceholder(item.photo) && (
                  <Image
                    src={item.photo}
                    alt={item.name}
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover border border-border"
                  />
                )}
                <div>
                  <div className="text-sm font-medium text-fg">{item.name}</div>
                  <div className="text-xs text-muted-fg">
                    {[item.title, item.company].filter(Boolean).join(', ')}
                  </div>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  )
}
