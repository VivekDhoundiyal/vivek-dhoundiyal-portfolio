import { describe, expect, it } from 'vitest';
import {
  calculateTimezoneOverlap,
  getTimezoneOffsetMinutes,
  IST_TIMEZONE,
} from '../src/lib/timezone';

describe('timezone overlap math', () => {
  it('computes +330 min offset for Asia/Kolkata', () => {
    const summer = new Date('2026-07-15T12:00:00Z');
    const winter = new Date('2026-01-15T12:00:00Z');
    expect(getTimezoneOffsetMinutes(IST_TIMEZONE, summer)).toBe(330);
    expect(getTimezoneOffsetMinutes(IST_TIMEZONE, winter)).toBe(330);
  });

  it('accounts for DST differences in London and New York', () => {
    const winter = new Date('2026-01-15T12:00:00Z');
    const summer = new Date('2026-07-15T12:00:00Z');

    const londonWinter = calculateTimezoneOverlap('Europe/London', { date: winter });
    const londonSummer = calculateTimezoneOverlap('Europe/London', { date: summer });
    expect(londonWinter.overlapHours).toBe(7.5);
    expect(londonSummer.overlapHours).toBe(8.5);

    const nyWinter = calculateTimezoneOverlap('America/New_York', { date: winter });
    const nySummer = calculateTimezoneOverlap('America/New_York', { date: summer });
    expect(nySummer.overlapHours).toBeGreaterThan(nyWinter.overlapHours);
  });

  it('handles half-hour offsets cleanly and returns 24 slots', () => {
    const dubai = calculateTimezoneOverlap('Asia/Dubai', {
      date: new Date('2026-06-15T10:00:00Z'),
    });
    expect(dubai.slots).toHaveLength(24);
    expect(dubai.overlapHours).toBe(6.5);
  });

  it('falls back safely when passed an invalid timezone string', () => {
    const res = calculateTimezoneOverlap('Invalid/Nowhere', {
      date: new Date('2026-06-15T10:00:00Z'),
    });
    expect(res.visitorTimeZone).toBe(IST_TIMEZONE);
    expect(res.overlapHours).toBe(5);
  });
});
