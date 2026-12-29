import { describe, expect, it } from 'vitest';
import {
  buildPipelineQuery,
  calculatePipelineMath,
  DEFAULT_PIPELINE_INPUTS,
  parsePipelineParams,
} from '../src/lib/pipelineMath';

describe('calculatePipelineMath', () => {
  it('computes accurate funnel numbers for default inputs', () => {
    const out = calculatePipelineMath(DEFAULT_PIPELINE_INPUTS);
    expect(out.dealsPerMonth).toBe(4);
    expect(out.opportunitiesPerMonth).toBe(16);
    expect(out.meetingsPerMonth).toBe(27);
    expect(out.repliesPerMonth).toBe(67);
    expect(out.accountsToContactPerMonth).toBe(1112);
    expect(out.coverageRatio).toBe(4.0);
    expect(out.requiredOpenPipelineUsd).toBe(300000);
    expect(out.dailyOutreachPerWorkday).toBe(51);
  });

  it('rounds up fractional deals and stages conservatively', () => {
    const out = calculatePipelineMath({
      monthlyQuotaUsd: 30000,
      averageDealSizeUsd: 12000, // 2.5 deals exact
      winRatePct: 25,
      oppFromMeetingPct: 50,
      meetingFromReplyPct: 50,
      replyRatePct: 10,
      salesCycleDays: 30,
    });
    expect(out.dealsPerMonth).toBe(3);
    expect(out.opportunitiesPerMonth).toBe(10);
    expect(out.meetingsPerMonth).toBe(20);
    expect(out.repliesPerMonth).toBe(40);
    expect(out.accountsToContactPerMonth).toBe(400);
    expect(out.coverageRatio).toBe(4);
  });

  it('guards against zero or negative denominators', () => {
    const out = calculatePipelineMath({
      monthlyQuotaUsd: -100,
      averageDealSizeUsd: 0,
      winRatePct: 0,
      oppFromMeetingPct: 0,
      meetingFromReplyPct: 0,
      replyRatePct: 0,
      salesCycleDays: 0,
    });
    expect(out.dealsPerMonth).toBe(4);
    expect(out.accountsToContactPerMonth).toBeGreaterThan(0);
  });

  it('serializes and parses query parameters cleanly', () => {
    const custom = {
      monthlyQuotaUsd: 80000,
      averageDealSizeUsd: 16000,
      winRatePct: 20,
      oppFromMeetingPct: 55,
      meetingFromReplyPct: 35,
      replyRatePct: 8,
      salesCycleDays: 60,
    };
    const qs = buildPipelineQuery(custom);
    const parsed = parsePipelineParams(`?${qs}`);
    expect(parsed).toEqual(custom);
  });
});
