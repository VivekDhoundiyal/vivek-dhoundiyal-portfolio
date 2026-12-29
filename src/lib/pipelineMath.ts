export interface PipelineInputs {
  monthlyQuotaUsd: number;
  averageDealSizeUsd: number;
  winRatePct: number;
  oppFromMeetingPct: number;
  meetingFromReplyPct: number;
  replyRatePct: number;
  salesCycleDays: number;
}

export interface PipelineOutputs {
  dealsPerMonth: number;
  opportunitiesPerMonth: number;
  meetingsPerMonth: number;
  repliesPerMonth: number;
  accountsToContactPerMonth: number;
  coverageRatio: number;
  requiredOpenPipelineUsd: number;
  dailyOutreachPerWorkday: number;
}

export const DEFAULT_PIPELINE_INPUTS: PipelineInputs = {
  monthlyQuotaUsd: 50000,
  averageDealSizeUsd: 12500,
  winRatePct: 25,
  oppFromMeetingPct: 60,
  meetingFromReplyPct: 40,
  replyRatePct: 6,
  salesCycleDays: 45,
};

function clampPositive(val: number, fallback: number, min = 0.01, max = 10000000): number {
  if (!Number.isFinite(val) || val < min) return fallback;
  return Math.min(val, max);
}

function clampPct(val: number, fallback: number): number {
  if (!Number.isFinite(val) || val <= 0) return fallback;
  return Math.min(val, 100);
}

export function calculatePipelineMath(raw: PipelineInputs): PipelineOutputs {
  const quota = clampPositive(raw.monthlyQuotaUsd, DEFAULT_PIPELINE_INPUTS.monthlyQuotaUsd, 1);
  const acv = clampPositive(raw.averageDealSizeUsd, DEFAULT_PIPELINE_INPUTS.averageDealSizeUsd, 1);
  const winPct = clampPct(raw.winRatePct, DEFAULT_PIPELINE_INPUTS.winRatePct);
  const oppPct = clampPct(raw.oppFromMeetingPct, DEFAULT_PIPELINE_INPUTS.oppFromMeetingPct);
  const mtgPct = clampPct(raw.meetingFromReplyPct, DEFAULT_PIPELINE_INPUTS.meetingFromReplyPct);
  const replyPct = clampPct(raw.replyRatePct, DEFAULT_PIPELINE_INPUTS.replyRatePct);
  const cycleDays = clampPositive(raw.salesCycleDays, DEFAULT_PIPELINE_INPUTS.salesCycleDays, 1, 730);

  const dealsExact = quota / acv;
  const oppsExact = dealsExact / (winPct / 100);
  const meetingsExact = oppsExact / (oppPct / 100);
  const repliesExact = meetingsExact / (mtgPct / 100);
  const accountsExact = repliesExact / (replyPct / 100);

  const dealsPerMonth = Math.ceil(dealsExact);
  const opportunitiesPerMonth = Math.ceil(oppsExact);
  const meetingsPerMonth = Math.ceil(meetingsExact);
  const repliesPerMonth = Math.ceil(repliesExact);
  const accountsToContactPerMonth = Math.ceil(accountsExact);

  const coverageRatio = Number((100 / winPct).toFixed(1));
  const cycleFactor = Math.max(1, cycleDays / 30);
  const requiredOpenPipelineUsd = Math.round(quota * coverageRatio * cycleFactor);
  const dailyOutreachPerWorkday = Math.ceil(accountsToContactPerMonth / 22);

  return {
    dealsPerMonth,
    opportunitiesPerMonth,
    meetingsPerMonth,
    repliesPerMonth,
    accountsToContactPerMonth,
    coverageRatio,
    requiredOpenPipelineUsd,
    dailyOutreachPerWorkday,
  };
}

export function parsePipelineParams(search: string): PipelineInputs {
  const p = new URLSearchParams(search);
  const num = (key: string, fallback: number) => {
    const raw = p.get(key);
    if (!raw) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  };
  return {
    monthlyQuotaUsd: num('quota', DEFAULT_PIPELINE_INPUTS.monthlyQuotaUsd),
    averageDealSizeUsd: num('acv', DEFAULT_PIPELINE_INPUTS.averageDealSizeUsd),
    winRatePct: Math.min(num('win', DEFAULT_PIPELINE_INPUTS.winRatePct), 100),
    oppFromMeetingPct: Math.min(num('opp', DEFAULT_PIPELINE_INPUTS.oppFromMeetingPct), 100),
    meetingFromReplyPct: Math.min(num('mtg', DEFAULT_PIPELINE_INPUTS.meetingFromReplyPct), 100),
    replyRatePct: Math.min(num('reply', DEFAULT_PIPELINE_INPUTS.replyRatePct), 100),
    salesCycleDays: num('cycle', DEFAULT_PIPELINE_INPUTS.salesCycleDays),
  };
}

export function buildPipelineQuery(inputs: PipelineInputs): string {
  const p = new URLSearchParams({
    quota: String(inputs.monthlyQuotaUsd),
    acv: String(inputs.averageDealSizeUsd),
    win: String(inputs.winRatePct),
    opp: String(inputs.oppFromMeetingPct),
    mtg: String(inputs.meetingFromReplyPct),
    reply: String(inputs.replyRatePct),
    cycle: String(inputs.salesCycleDays),
  });
  return p.toString();
}
