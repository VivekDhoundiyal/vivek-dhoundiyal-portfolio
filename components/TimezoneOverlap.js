import React, { useState, useEffect } from 'react'
import { computeTimezoneOverlap } from '../lib/timezone'

/**
 * Live Delhi IST <-> Visitor Timezone Overlap widget.
 * Supports two variants:
 * - "pill": compact Hero eyebrow pill (`● Available for remote roles · It's 2:14 PM in Delhi`)
 * - "panel": 24-hour overlap breakdown + accent overlap bar for "How I work remotely"
 *
 * Uses static fallback text on initial/no-JS render to prevent hydration mismatches
 * and layout shifts, then updates every minute via client clock.
 */
export default function TimezoneOverlap({
  variant = 'pill',
  vivekStartHour = 0, // Anytime (Condition 9)
  vivekEndHour = 24,
}) {
  const [snapshot, setSnapshot] = useState(null)

  useEffect(() => {
    const update = () => {
      const tz =
        typeof Intl !== 'undefined'
          ? Intl.DateTimeFormat().resolvedOptions().timeZone
          : 'UTC'
      setSnapshot(
        computeTimezoneOverlap({
          now: new Date(),
          visitorTimeZone: tz,
          vivekStartHour,
          vivekEndHour,
        })
      )
    }

    update()
    const timer = setInterval(update, 60000)
    return () => clearInterval(timer)
  }, [vivekStartHour, vivekEndHour])

  if (variant === 'pill') {
    return (
      <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-card border border-border text-xs sm:text-sm text-fg">
        <span
          className="w-2 h-2 rounded-full bg-success flex-shrink-0"
          aria-hidden="true"
        />
        <span className="font-medium text-fg">Available for remote roles</span>
        <span className="text-muted-fg" aria-hidden="true">·</span>
        <span className="text-muted-fg tabular-nums">
          {snapshot ? (
            `It's ${snapshot.delhiTime} in Delhi`
          ) : (
            'Delhi, India (IST, UTC+5:30)'
          )}
        </span>
      </div>
    )
  }

  // "panel" variant with 24-hour visual overlap bar
  const overlapText = snapshot
    ? snapshot.sameTimezone
      ? `It's ${snapshot.delhiTime} in Delhi · Same time zone · Flexible hours (Anytime)`
      : `It's ${snapshot.delhiTime} for me in Delhi · ${snapshot.visitorTime} for you in ${snapshot.visitorCity} · ${snapshot.overlapHours} working hours overlap`
    : 'Delhi, India (IST, UTC+5:30) · Working window: Anytime (full overlap with UK, EU, US & APAC)'

  // Render 24 hourly segments derived cleanly from the 96 quarter-hour slots
  const hourBars = snapshot
    ? Array.from({ length: 24 }, (_, hourIdx) => {
        const chunk = snapshot.slots.slice(hourIdx * 4, hourIdx * 4 + 4)
        const hasOverlap = chunk.some((s) => s.overlap)
        const hasVisitor = chunk.some((s) => s.visitorActive)
        const hasVivek = chunk.some((s) => s.vivekActive)
        return { hour: hourIdx, hasOverlap, hasVisitor, hasVivek }
      })
    : Array.from({ length: 24 }, (_, hourIdx) => ({
        hour: hourIdx,
        hasOverlap: hourIdx >= 9 && hourIdx < 18,
        hasVisitor: hourIdx >= 9 && hourIdx < 18,
        hasVivek: true,
      }))

  return (
    <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="w-2.5 h-2.5 rounded-full bg-success flex-shrink-0"
            aria-hidden="true"
          />
          <span className="text-sm font-medium text-fg">
            Live Time-Zone Overlap
          </span>
        </div>
        <span className="text-xs font-medium text-accent">
          Availability: Anytime (IST)
        </span>
      </div>

      <p className="text-sm sm:text-base text-muted-fg tabular-nums leading-relaxed">
        {overlapText}
      </p>

      {/* Thin 24-hour overlap strip */}
      <div className="space-y-2" aria-label="24-hour working window overlap chart">
        <div
          className="grid gap-0.5 h-3 rounded-full overflow-hidden bg-bg border border-border p-0.5"
          style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}
        >
          {hourBars.map((bar) => {
            let colorClass = 'bg-border/50'
            if (bar.hasOverlap) {
              colorClass = 'bg-accent'
            } else if (bar.hasVivek) {
              colorClass = 'bg-accent-soft'
            }
            return (
              <div
                key={bar.hour}
                title={`${String(bar.hour).padStart(2, '0')}:00`}
                className={`h-full rounded-[2px] ${colorClass}`}
              />
            )
          })}
        </div>
        <div className="flex items-center justify-between text-[11px] text-muted-fg tabular-nums">
          <span>00:00 your time</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-accent inline-block" aria-hidden="true" />
            <span>09:00–18:00 overlap ({snapshot ? `${snapshot.overlapHours}h` : '9h'})</span>
          </span>
          <span>24:00</span>
        </div>
      </div>
    </div>
  )
}
