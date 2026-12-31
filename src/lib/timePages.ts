import fs from 'node:fs';
import path from 'node:path';
import { calculateTimezoneOverlap, formatHourLabel, getTimezoneOffsetMinutes, IST_TIMEZONE } from './timezone';

type RawCityTuple = [string, string, string, number, number, number];

export interface TimeCity {
  slug: string;
  city: string;
  country: string;
  timeZone: string;
  lat: number;
  lng: number;
  pop: number;
  nearbySlugs: string[];
}

export interface HourlyConversionRow {
  istHour: number;
  istLabel: string;
  localLabel: string;
  dayShift: string;
  vivekActive: boolean;
  localActive: boolean;
  overlap: boolean;
}

export interface MeetingWindow {
  label: string;
  istWindow: string;
  localWindow: string;
  note: string;
}

export interface CityTimePageData {
  city: TimeCity;
  nearby: TimeCity[];
  offsetDiffHoursText: string;
  overlapHours: number;
  bestWindowText: string;
  hourlyRows: HourlyConversionRow[];
  bestWindows: MeetingWindow[];
  dstNote: string;
  dstObserves: boolean;
  faqs: Array<{ q: string; a: string }>;
}

function slugify(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

let cachedTopCities: TimeCity[] | null = null;

export function getTop150NonIndiaCities(): TimeCity[] {
  if (cachedTopCities) return cachedTopCities;

  const citiesPath = path.join(process.cwd(), 'public', 'data', 'cities.json');
  const raw = JSON.parse(fs.readFileSync(citiesPath, 'utf8')) as RawCityTuple[];

  const usedSlugs = new Set<string>();
  const list: TimeCity[] = [];

  for (const [city, country, timeZone, lat, lng, pop] of raw) {
    if (
      country.toLowerCase() === 'india' ||
      timeZone === 'Asia/Kolkata' ||
      timeZone === 'Asia/Calcutta'
    ) {
      continue;
    }

    let slug = slugify(city);
    if (!slug) continue;
    if (usedSlugs.has(slug)) {
      slug = `${slug}-${slugify(country)}`;
    }
    if (usedSlugs.has(slug)) continue;

    usedSlugs.add(slug);
    list.push({
      slug,
      city,
      country,
      timeZone,
      lat,
      lng,
      pop,
      nearbySlugs: [],
    });

    if (list.length >= 150) break;
  }

  // Attach 6 geographically nearest cities within the 150-city cohort
  for (const c of list) {
    c.nearbySlugs = list
      .filter((other) => other.slug !== c.slug)
      .map((other) => ({
        slug: other.slug,
        dist: haversineKm(c.lat, c.lng, other.lat, other.lng),
      }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 6)
      .map((x) => x.slug);
  }

  cachedTopCities = list;
  return list;
}

export function computeDstNote(timeZone: string, city: string, year = new Date().getUTCFullYear()): {
  observes: boolean;
  note: string;
} {
  const startUtc = Date.UTC(year, 0, 1, 12, 0, 0);
  let prevOffset = getTimezoneOffsetMinutes(timeZone, new Date(startUtc));
  const transitions: Array<{ date: Date; diffMinutes: number }> = [];

  for (let d = 1; d <= 366; d += 1) {
    const dt = new Date(startUtc + d * 86400000);
    const cur = getTimezoneOffsetMinutes(timeZone, dt);
    if (cur !== prevOffset) {
      // Binary-search exact transition date
      let lo = dt.getTime() - 86400000;
      let hi = dt.getTime();
      while (hi - lo > 3600000) {
        const mid = Math.floor((lo + hi) / 2);
        if (getTimezoneOffsetMinutes(timeZone, new Date(mid)) === prevOffset) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      transitions.push({ date: new Date(hi), diffMinutes: cur - prevOffset });
      prevOffset = cur;
    }
  }

  if (!transitions.length) {
    return {
      observes: false,
      note: `${city} (${timeZone}) does not observe Daylight Saving Time, so the time difference with India Standard Time stays constant all year.`,
    };
  }

  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const parts = transitions.map((t) => {
    const dir = t.diffMinutes > 0 ? 'clocks spring forward 1 hour' : 'clocks fall back 1 hour';
    return `${fmt.format(t.date)} (${dir})`;
  });

  return {
    observes: true,
    note: `${city} (${timeZone}) observes Daylight Saving Time in ${year}: ${parts.join(' and ')}. India does not change clocks, so the IST gap shifts by 1 hour around those dates.`,
  };
}

function formatHourDiff(diffMinutes: number): string {
  const sign = diffMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(diffMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return m === 0 ? `${sign}${h}h` : `${sign}${h}h ${m}m`;
}

export function buildCityTimePageData(cityObj: TimeCity, refDate: Date = new Date()): CityTimePageData {
  const all = getTop150NonIndiaCities();
  const bySlug = new Map(all.map((c) => [c.slug, c]));
  const nearby = cityObj.nearbySlugs
    .map((s) => bySlug.get(s))
    .filter((x): x is TimeCity => Boolean(x));

  const istOffset = getTimezoneOffsetMinutes(IST_TIMEZONE, refDate);
  const cityOffset = getTimezoneOffsetMinutes(cityObj.timeZone, refDate);
  const diffMinutes = cityOffset - istOffset;
  const ov = calculateTimezoneOverlap(cityObj.timeZone, { date: refDate });

  const absH = (Math.abs(diffMinutes) / 60).toFixed(Math.abs(diffMinutes) % 60 === 0 ? 0 : 1);
  const relation =
    diffMinutes === 0
      ? 'same time zone as Delhi (0h difference)'
      : diffMinutes < 0
        ? `${absH} hours behind India Standard Time (${formatHourDiff(diffMinutes)})`
        : `${absH} hours ahead of India Standard Time (${formatHourDiff(diffMinutes)})`;

  const hourlyRows: HourlyConversionRow[] = [];
  for (let h = 0; h < 24; h += 1) {
    const rawLocalMin = h * 60 + diffMinutes;
    let dayShift = 'Same day';
    let localHourMin = rawLocalMin;
    if (localHourMin < 0) {
      dayShift = 'Previous day';
      localHourMin += 1440;
    } else if (localHourMin >= 1440) {
      dayShift = 'Next day';
      localHourMin -= 1440;
    }
    const localH = Math.floor(localHourMin / 60) % 24;
    const localM = localHourMin % 60;
    const suffix = localH >= 12 ? 'PM' : 'AM';
    const h12 = localH % 12 === 0 ? 12 : localH % 12;
    const localLabel = `${h12}:${String(localM).padStart(2, '0')} ${suffix}`;

    const vivekActive = h >= 13 && h < 22;
    const localActive = localH >= 9 && localH < 18;
    hourlyRows.push({
      istHour: h,
      istLabel: `${formatHourLabel(h)} IST`,
      localLabel,
      dayShift,
      vivekActive,
      localActive,
      overlap: vivekActive && localActive,
    });
  }

  // Pick 3 best meeting windows cleanly
  const overlapping = hourlyRows.filter((r) => r.overlap);
  const bestWindows: MeetingWindow[] = [];

  if (overlapping.length >= 3) {
    const indices = [0, Math.floor(overlapping.length / 2), overlapping.length - 1];
    const labels = ['Window 1 · First overlap', 'Window 2 · Core overlap', 'Window 3 · Late overlap'];
    indices.forEach((idx, i) => {
      const row = overlapping[idx];
      bestWindows.push({
        label: labels[i],
        istWindow: row.istLabel,
        localWindow: `${row.localLabel} (${cityObj.city})`,
        note: 'Both desks inside standard live call hours.',
      });
    });
  } else if (overlapping.length > 0) {
    overlapping.forEach((row, i) => {
      bestWindows.push({
        label: `Window ${i + 1} · Shared hours`,
        istWindow: row.istLabel,
        localWindow: `${row.localLabel} (${cityObj.city})`,
        note: 'Both desks inside standard working hours.',
      });
    });
    const fallbackRows = [hourlyRows[19], hourlyRows[20], hourlyRows[21]].filter(
      (r) => !bestWindows.some((w) => w.istWindow === r.istLabel)
    );
    for (const r of fallbackRows) {
      if (bestWindows.length >= 3) break;
      bestWindows.push({
        label: `Window ${bestWindows.length + 1} · Extended flex`,
        istWindow: r.istLabel,
        localWindow: `${r.localLabel} (${cityObj.city})`,
        note: 'Available for pre-scheduled discovery and closing calls.',
      });
    }
  } else {
    // Minimal/0 shared 9-to-6 overlap (e.g. US West Coast or East Asia/Pacific): offer practical IST morning/evening flex slots
    const candidateHours = diffMinutes < 0 ? [9, 10, 21] : [13, 14, 15];
    candidateHours.forEach((h, i) => {
      const row = hourlyRows[h];
      bestWindows.push({
        label: `Window ${i + 1} · Flexible slot`,
        istWindow: row.istLabel,
        localWindow: `${row.localLabel} (${row.dayShift.toLowerCase()})`,
        note: 'Scheduled live call paired with async written recaps.',
      });
    });
  }

  const dst = computeDstNote(cityObj.timeZone, cityObj.city, refDate.getUTCFullYear());

  const faqs = [
    {
      q: `What is the time difference between IST and ${cityObj.city}?`,
      a: `${cityObj.city}, ${cityObj.country} (${cityObj.timeZone}) is ${relation}. ${dst.note}`,
    },
    {
      q: `How many working hours does ${cityObj.city} share with Delhi (1 PM–10 PM IST)?`,
      a:
        ov.overlapHours > 0
          ? `Between my 1:00 PM – 10:00 PM IST desk hours and a standard 9:00 AM – 6:00 PM schedule in ${cityObj.city}, we share ${ov.overlapHours} live working hours every day (${ov.bestWindowText}).`
          : `Standard 9:00 AM – 6:00 PM in ${cityObj.city} sits mostly outside 1:00 PM – 10:00 PM IST, so I flex for early-morning or evening live calls and send written recaps between sessions.`,
    },
    {
      q: `What are the best times to call ${cityObj.city} from India?`,
      a: `Top live call slots are ${bestWindows.map((w) => `${w.istWindow} (${w.localWindow})`).join(', ')}.`,
    },
    {
      q: `Does ${cityObj.city} change clocks for Daylight Saving Time?`,
      a: dst.note,
    },
  ];

  return {
    city: cityObj,
    nearby,
    offsetDiffHoursText: relation,
    overlapHours: ov.overlapHours,
    bestWindowText: ov.bestWindowText,
    hourlyRows,
    bestWindows,
    dstNote: dst.note,
    dstObserves: dst.observes,
    faqs,
  };
}
