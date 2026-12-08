import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import { ArrowLeft, Calculator, RotateCcw } from 'lucide-react'
import {
  DEFAULT_FUNNEL_INPUTS,
  calculatePipelineFunnel,
} from '../../lib/pipelineMath'
import { getSiteContent } from '../../lib/content'

export default function PipelineMathPage() {
  const [inputs, setInputs] = useState(DEFAULT_FUNNEL_INPUTS)

  const result = useMemo(() => calculatePipelineFunnel(inputs), [inputs])

  const handleFieldChange = (field) => (e) => {
    setInputs((prev) => ({
      ...prev,
      [field]: e.target.value,
    }))
  }

  const handleReset = () => {
    setInputs(DEFAULT_FUNNEL_INPUTS)
  }

  const fields = [
    {
      id: 'monthlyQuotaUsd',
      label: 'Monthly Quota (USD)',
      min: 1,
      step: 500,
      prefix: '$',
      hint: 'Target closed-won revenue per month.',
    },
    {
      id: 'averageDealSizeUsd',
      label: 'Average Deal Size (USD)',
      min: 1,
      step: 250,
      prefix: '$',
      hint: 'Average ACV or contract value.',
    },
    {
      id: 'winRatePct',
      label: 'Win Rate (%)',
      min: 0.1,
      max: 100,
      step: 1,
      suffix: '%',
      hint: 'Qualified opportunities that close won.',
    },
    {
      id: 'meetingToOppPct',
      label: 'Meeting → Opportunity Rate (%)',
      min: 0.1,
      max: 100,
      step: 1,
      suffix: '%',
      hint: 'Discovery calls that qualify into pipeline.',
    },
    {
      id: 'replyRatePct',
      label: 'Cold Reply-to-Meeting Rate (%)',
      min: 0.1,
      max: 100,
      step: 1,
      suffix: '%',
      hint: 'Target accounts reached that book a meeting.',
    },
  ]

  const funnelBars = result.valid
    ? [
        {
          id: 'accounts',
          label: 'Target accounts to reach / mo',
          value: result.stages.accountsPerMonth,
          pctWidth: 100,
          sub: `~${result.stages.weeklyAccountsToContact} accounts / week`,
        },
        {
          id: 'meetings',
          label: 'Discovery meetings booked / mo',
          value: result.stages.meetingsPerMonth,
          pctWidth: 72,
          sub: `${inputs.replyRatePct}% reply-to-meeting conversion`,
        },
        {
          id: 'opportunities',
          label: 'Qualified opportunities / mo',
          value: result.stages.opportunitiesPerMonth,
          pctWidth: 48,
          sub: `${inputs.meetingToOppPct}% meeting-to-opportunity conversion`,
        },
        {
          id: 'deals',
          label: 'Closed-won deals / mo',
          value: result.stages.dealsPerMonth,
          pctWidth: 28,
          sub: `${inputs.winRatePct}% opportunity win rate`,
        },
      ]
    : []

  return (
    <div className="py-12 sm:py-16 lg:py-20 bg-bg text-fg">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-border">
          <Link
            href="/#proof"
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-muted-fg hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>

          <span className="text-xs font-medium text-muted-fg">
            Client-side only · Nothing saved
          </span>
        </div>

        <header className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-accent">
            <Calculator className="w-4 h-4" aria-hidden="true" />
            <span>Interactive Sales Tool</span>
          </div>
          <h1 className="font-heading font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-fg">
            Pipeline Math Calculator
          </h1>
          <p className="text-base sm:text-lg text-muted-fg leading-[1.6]">
            Work backwards from monthly USD quota to the exact number of accounts, meetings, and qualified opportunities you need every month.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Inputs Card */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="lg:col-span-5 p-6 sm:p-8 rounded-2xl bg-card border border-border space-y-5"
            noValidate
          >
            <div className="flex items-center justify-between gap-4 pb-2 border-b border-border">
              <h2 className="font-heading font-semibold text-lg text-fg">
                Funnel assumptions
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-2.5 text-xs font-medium text-muted-fg hover:text-accent cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset defaults</span>
              </button>
            </div>

            {fields.map((field) => {
              const err = result.errors?.[field.id]
              return (
                <div key={field.id} className="space-y-1.5">
                  <label
                    htmlFor={field.id}
                    className="block text-sm font-medium text-fg"
                  >
                    {field.label}
                  </label>
                  <div className="relative flex items-center">
                    {field.prefix && (
                      <span
                        className="absolute left-3.5 text-sm text-muted-fg pointer-events-none"
                        aria-hidden="true"
                      >
                        {field.prefix}
                      </span>
                    )}
                    <input
                      id={field.id}
                      name={field.id}
                      type="number"
                      inputMode="decimal"
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={inputs[field.id]}
                      onChange={handleFieldChange(field.id)}
                      aria-describedby={err ? `${field.id}-error` : `${field.id}-hint`}
                      aria-invalid={Boolean(err)}
                      className={`w-full min-h-[44px] py-2 rounded-xl bg-bg border text-sm sm:text-base text-fg tabular-nums ${
                        err ? 'border-red-600' : 'border-border'
                      } ${field.prefix ? 'pl-8' : 'pl-3.5'} ${
                        field.suffix ? 'pr-8' : 'pr-3.5'
                      }`}
                    />
                    {field.suffix && (
                      <span
                        className="absolute right-3.5 text-sm text-muted-fg pointer-events-none"
                        aria-hidden="true"
                      >
                        {field.suffix}
                      </span>
                    )}
                  </div>
                  {err ? (
                    <p id={`${field.id}-error`} className="text-xs text-red-600">
                      {err}
                    </p>
                  ) : (
                    <p id={`${field.id}-hint`} className="text-xs text-muted-fg">
                      {field.hint}
                    </p>
                  )}
                </div>
              )
            })}
          </form>

          {/* Right Live Output Funnel */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-card border border-border space-y-8">
            <div className="space-y-1">
              <h2 className="font-heading font-semibold text-xl text-fg">
                Required monthly funnel activity
              </h2>
              <p className="text-sm text-muted-fg">
                Rounded up to whole deals, opportunities, meetings, and target accounts.
              </p>
            </div>

            {/* Live accessible readout region */}
            <div aria-live="polite" className="space-y-6">
              {result.valid ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-4 rounded-xl bg-bg border border-border min-w-0">
                      <div className="text-xs text-muted-fg">Deals / mo</div>
                      <div className="font-heading font-bold text-xl sm:text-2xl text-fg tabular-nums mt-1 break-words">
                        {result.stages.dealsPerMonth.toLocaleString('en-US')}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-bg border border-border min-w-0">
                      <div className="text-xs text-muted-fg">Opps / mo</div>
                      <div className="font-heading font-bold text-xl sm:text-2xl text-fg tabular-nums mt-1 break-words">
                        {result.stages.opportunitiesPerMonth.toLocaleString('en-US')}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-bg border border-border min-w-0">
                      <div className="text-xs text-muted-fg">Meetings / mo</div>
                      <div className="font-heading font-bold text-xl sm:text-2xl text-fg tabular-nums mt-1 break-words">
                        {result.stages.meetingsPerMonth.toLocaleString('en-US')}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-accent-soft border border-accent/30 min-w-0">
                      <div className="text-xs font-medium text-accent">Accounts / mo</div>
                      <div className="font-heading font-bold text-xl sm:text-2xl text-fg tabular-nums mt-1 break-words">
                        {result.stages.accountsPerMonth.toLocaleString('en-US')}
                      </div>
                    </div>
                  </div>

                  {/* Funnel Visual */}
                  <div className="space-y-4 pt-2" role="region" aria-label="Sales funnel breakdown">
                    {funnelBars.map((bar) => (
                      <div key={bar.id} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-4 text-sm">
                          <span className="font-medium text-fg">{bar.label}</span>
                          <span className="font-heading font-bold text-lg text-fg tabular-nums">
                            {bar.value.toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-bg border border-border overflow-hidden">
                          <div
                            className="h-full rounded-full bg-accent transition-[width] duration-300"
                            style={{ width: `${bar.pctWidth}%` }}
                          />
                        </div>
                        <div className="text-xs text-muted-fg tabular-nums">{bar.sub}</div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="p-5 rounded-xl bg-bg border border-border text-sm text-muted-fg">
                  Fix the highlighted input values on the left to calculate your required monthly funnel.
                </div>
              )}
            </div>
          </div>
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
        title: 'Pipeline Math Calculator · Vivek Dhoundiyal',
        description:
          'Client-side B2B sales funnel calculator: turn monthly USD quota, average deal size, win rate, and reply rate into required meetings and outbound accounts.',
        canonical: 'https://vivekdhoundiyal.online/tools/pipeline-math/',
      },
    },
  }
}
