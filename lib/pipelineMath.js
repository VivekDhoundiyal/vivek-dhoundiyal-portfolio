/**
 * Pure client-side Pipeline Math calculator functions.
 * Converts monthly USD quota + funnel conversion rates into required deals,
 * qualified opportunities, discovery meetings, and target accounts per month.
 */

export const DEFAULT_FUNNEL_INPUTS = {
  monthlyQuotaUsd: 25000,
  averageDealSizeUsd: 5000,
  winRatePct: 25,
  meetingToOppPct: 50,
  replyRatePct: 12,
}

export function validateFunnelInputs(raw = {}) {
  const quota = Number(raw.monthlyQuotaUsd)
  const acv = Number(raw.averageDealSizeUsd)
  const winRate = Number(raw.winRatePct)
  const meetingToOpp = Number(raw.meetingToOppPct)
  const replyRate = Number(raw.replyRatePct)

  const errors = {}
  if (!Number.isFinite(quota) || quota <= 0) {
    errors.monthlyQuotaUsd = 'Enter a monthly quota greater than $0.'
  }
  if (!Number.isFinite(acv) || acv <= 0) {
    errors.averageDealSizeUsd = 'Enter an average deal size greater than $0.'
  }
  if (!Number.isFinite(winRate) || winRate <= 0 || winRate > 100) {
    errors.winRatePct = 'Enter a win rate between 0.1% and 100%.'
  }
  if (!Number.isFinite(meetingToOpp) || meetingToOpp <= 0 || meetingToOpp > 100) {
    errors.meetingToOppPct = 'Enter a meeting-to-opportunity rate between 0.1% and 100%.'
  }
  if (!Number.isFinite(replyRate) || replyRate <= 0 || replyRate > 100) {
    errors.replyRatePct = 'Enter a reply rate between 0.1% and 100%.'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    parsed: { quota, acv, winRate, meetingToOpp, replyRate },
  }
}

export function calculatePipelineFunnel(raw = DEFAULT_FUNNEL_INPUTS) {
  const check = validateFunnelInputs(raw)
  if (!check.valid) {
    return {
      valid: false,
      errors: check.errors,
      stages: null,
    }
  }

  const { quota, acv, winRate, meetingToOpp, replyRate } = check.parsed

  const exactDeals = quota / acv
  const exactOpps = exactDeals / (winRate / 100)
  const exactMeetings = exactOpps / (meetingToOpp / 100)
  const exactAccounts = exactMeetings / (replyRate / 100)

  const dealsPerMonth = Math.ceil(exactDeals)
  const opportunitiesPerMonth = Math.ceil(exactOpps)
  const meetingsPerMonth = Math.ceil(exactMeetings)
  const accountsPerMonth = Math.ceil(exactAccounts)

  return {
    valid: true,
    errors: {},
    stages: {
      dealsPerMonth,
      opportunitiesPerMonth,
      meetingsPerMonth,
      accountsPerMonth,
      exactDeals: Math.round(exactDeals * 100) / 100,
      exactOpps: Math.round(exactOpps * 100) / 100,
      exactMeetings: Math.round(exactMeetings * 100) / 100,
      exactAccounts: Math.round(exactAccounts * 100) / 100,
      weeklyAccountsToContact: Math.ceil(accountsPerMonth / 4),
      weeklyMeetingsTarget: Math.ceil(meetingsPerMonth / 4),
    },
  }
}
