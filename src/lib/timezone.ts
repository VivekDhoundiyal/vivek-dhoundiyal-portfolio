export interface HourSlot {
  istHour: number;
  visitorHour: number;
  vivekActive: boolean;
  visitorActive: boolean;
  overlap: boolean;
}

export interface TimezoneOverlapResult {
  visitorTimeZone: string;
  visitorCity: string;
  delhiTimeText: string;
  visitorTimeText: string;
  overlapHours: number;
  bestWindowText: string;
  slots: HourSlot[];
}

export const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Computes the UTC offset in minutes for an IANA time zone at a specific Date (DST-aware via Intl).
 */
export function getTimezoneOffsetMinutes(timeZone: string, date: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const map: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = Number(part.value);
    }
  }

  const utcAsTz = Date.UTC(
    map.year,
    (map.month || 1) - 1,
    map.day || 1,
    map.hour === 24 ? 0 : map.hour || 0,
    map.minute || 0,
    map.second || 0
  );

  // Compare against epoch rounded to seconds so millisecond drift doesn't skew by 1 minute
  const dateSeconds = Math.floor(date.getTime() / 1000) * 1000;
  return Math.round((utcAsTz - dateSeconds) / 60000);
}

export function formatTimeInZone(timeZone: string, date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatHourLabel(hour24: number): string {
  const h = ((hour24 % 24) + 24) % 24;
  if (h === 0) return '12 AM';
  if (h < 12) return `${h} AM`;
  if (h === 12) return '12 PM';
  return `${h - 12} PM`;
}

export function formatHalfHourIst(slotIndex: number): string {
  const totalMinutes = ((slotIndex * 30) % 1440 + 1440) % 1440;
  const h24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins === 0 ? '00' : String(mins).padStart(2, '0')} ${suffix}`;
}

export function extractCityName(timeZone: string): string {
  const raw = timeZone.split('/').pop() || timeZone;
  return raw.replace(/_/g, ' ');
}

function isMinutesInWindow(minuteOfDay: number, startHour: number, endHour: number): boolean {
  const start = startHour * 60;
  const end = endHour * 60;
  if (start <= end) {
    return minuteOfDay >= start && minuteOfDay < end;
  }
  return minuteOfDay >= start || minuteOfDay < end;
}

/**
 * Calculates DST-aware working-hour overlap between Vivek's Delhi window (default 13:00-22:00 IST)
 * and a visitor's local window (default 09:00-18:00 local) using 48 half-hour slots.
 */
export function calculateTimezoneOverlap(
  visitorTimeZone: string,
  options?: {
    date?: Date;
    vivekWindowIst?: { startHour: number; endHour: number };
    visitorWindowLocal?: { startHour: number; endHour: number };
  }
): TimezoneOverlapResult {
  const date = options?.date ?? new Date();
  const vivekWin = options?.vivekWindowIst ?? { startHour: 13, endHour: 22 };
  const visitorWin = options?.visitorWindowLocal ?? { startHour: 9, endHour: 18 };

  let safeTz = visitorTimeZone;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: safeTz }).format(date);
  } catch {
    safeTz = IST_TIMEZONE;
  }

  const istOffset = getTimezoneOffsetMinutes(IST_TIMEZONE, date);
  const visitorOffset = getTimezoneOffsetMinutes(safeTz, date);
  const diffMinutes = visitorOffset - istOffset;

  let overlapHalfHours = 0;
  let firstOverlapSlot: number | null = null;
  let lastOverlapSlot: number | null = null;

  for (let s = 0; s < 48; s++) {
    const istMin = s * 30 + 15;
    const visitorMin = (((istMin + diffMinutes) % 1440) + 1440) % 1440;
    const vActive = isMinutesInWindow(istMin, vivekWin.startHour, vivekWin.endHour);
    const lActive = isMinutesInWindow(visitorMin, visitorWin.startHour, visitorWin.endHour);
    if (vActive && lActive) {
      overlapHalfHours += 1;
      if (firstOverlapSlot === null) firstOverlapSlot = s;
      lastOverlapSlot = s;
    }
  }

  const slots: HourSlot[] = [];
  for (let h = 0; h < 24; h++) {
    const istMid = h * 60 + 30;
    const visitorMid = (((istMid + diffMinutes) % 1440) + 1440) % 1440;
    const visitorHour = Math.floor(visitorMid / 60);
    const vivekActive = isMinutesInWindow(istMid, vivekWin.startHour, vivekWin.endHour);
    const visitorActive = isMinutesInWindow(visitorMid, visitorWin.startHour, visitorWin.endHour);
    slots.push({
      istHour: h,
      visitorHour,
      vivekActive,
      visitorActive,
      overlap: vivekActive && visitorActive,
    });
  }

  const overlapHours = Number((overlapHalfHours / 2).toFixed(1));
  const bestWindowText =
    firstOverlapSlot !== null && lastOverlapSlot !== null
      ? `${formatHalfHourIst(firstOverlapSlot)} – ${formatHalfHourIst(lastOverlapSlot + 1)} IST`
      : 'Flexible async + scheduled calls';

  return {
    visitorTimeZone: safeTz,
    visitorCity: extractCityName(safeTz),
    delhiTimeText: formatTimeInZone(IST_TIMEZONE, date),
    visitorTimeText: formatTimeInZone(safeTz, date),
    overlapHours,
    bestWindowText,
    slots,
  };
}
