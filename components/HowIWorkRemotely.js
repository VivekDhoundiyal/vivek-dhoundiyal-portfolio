import React from 'react'
import { Clock, MessageSquare, Wifi, FileCheck2 } from 'lucide-react'
import TimezoneOverlap from './TimezoneOverlap'
import DevPlaceholder from './DevPlaceholder'
import { isDevEnvironment, isUnfilledPlaceholder } from '../lib/placeholders'

const CORE_TOOLS = [
  'Zoho CRM',
  'Apollo',
  'Lusha',
  'LinkedIn Sales Navigator',
  'Notion',
  'Slack',
  'ClickUp',
  'Google Workspace',
  'Claude / ChatGPT',
]

export default function HowIWorkRemotely({ remoteSetup = '[ADD: e.g. dedicated workspace, power + internet backup]', hubspotUsed = '[ADD: HubSpot if used]' }) {
  const hasRemoteSetup = !isUnfilledPlaceholder(remoteSetup)
  const hasHubspot = !isUnfilledPlaceholder(hubspotUsed)

  const tools = hasHubspot
    ? [...CORE_TOOLS.slice(0, 4), 'HubSpot', ...CORE_TOOLS.slice(4)].slice(0, 10)
    : CORE_TOOLS

  const points = [
    {
      id: 'overlap',
      Icon: Clock,
      text: 'Full-day overlap with Europe, US mornings, flexible for US calls.',
    },
    {
      id: 'async',
      Icon: MessageSquare,
      text: 'Async-first: written updates, Loom, clean CRM notes.',
    },
    ...(hasRemoteSetup
      ? [
          {
            id: 'setup',
            Icon: Wifi,
            text: `Reliable setup: ${remoteSetup}`,
          },
        ]
      : []),
    {
      id: 'payroll',
      Icon: FileCheck2,
      text: 'Can work via EOR, contractor agreement or any payroll setup.',
    },
  ]

  return (
    <section
      id="how-i-work"
      aria-labelledby="remote-heading"
      className="py-16 lg:py-24 border-b border-border bg-bg text-fg"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-2 max-w-2xl reveal-on-scroll">
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            How I work remotely
          </p>
          <h2
            id="remote-heading"
            className="font-heading font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-fg"
          >
            Built for async teams across time zones.
          </h2>
        </div>

        {/* Live Timezone Overlap Widget */}
        <div className="reveal-on-scroll">
          <TimezoneOverlap variant="panel" vivekStartHour={0} vivekEndHour={24} />
        </div>

        {/* Short Remote-Readiness Points */}
        <div
          className={`grid grid-cols-1 ${
            points.length === 3 && !isDevEnvironment() ? 'md:grid-cols-3' : 'md:grid-cols-2'
          } gap-4`}
        >
          {points.map(({ id, Icon, text }, idx) => (
            <div
              key={id}
              className={`p-5 rounded-2xl bg-card border border-border flex items-start gap-4 reveal-on-scroll stagger-${(idx % 4) + 1}`}
            >
              <div
                className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center flex-shrink-0"
                aria-hidden="true"
              >
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-sm sm:text-base text-fg leading-[1.6] pt-0.5">
                {text}
              </p>
            </div>
          ))}

          {!hasRemoteSetup && isDevEnvironment() && (
            <div className="flex items-center p-5 rounded-2xl bg-card border border-amber-500/60" data-dev-only-wrapper="true">
              <DevPlaceholder label="Reliable setup: [ADD: dedicated workspace, power + internet backup]" />
            </div>
          )}
        </div>

        {/* Compact Tools Strip (max 10, plain text pills) */}
        <div className="pt-4 space-y-3 reveal-on-scroll">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-fg">
            Daily stack
          </p>
          <ul className="flex flex-wrap gap-2" aria-label="Daily sales and collaboration tools">
            {tools.map((tool) => (
              <li
                key={tool}
                className="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-card border border-border text-sm text-fg"
              >
                {tool}
              </li>
            ))}
            {!hasHubspot && (
              <li>
                <DevPlaceholder label={hubspotUsed} />
              </li>
            )}
          </ul>
        </div>
      </div>
    </section>
  )
}
