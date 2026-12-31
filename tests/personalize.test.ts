import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { WORLD_CITIES, findLargestCityInZone, isIndiaTimeZone } from '../src/data/cities';
import glossaryData from '../src/data/glossary.json';
import { buildCityTimePageData, computeDstNote, getTop150NonIndiaCities } from '../src/lib/timePages';
import {
  buildPersonalWhatsAppHref,
  resolvePersonalization,
  sanitizeParam,
  titleCaseSlug,
} from '../src/lib/personalize';

describe('Personal link sanitization and resolution', () => {
  it('strips unsafe characters and enforces max lengths (30 name, 40 company)', () => {
    expect(sanitizeParam('<script>alert(1)</script>Priya!', 30)).toBe('scriptalert1scriptPriya');
    expect(sanitizeParam('Acme & Sons - Tech.Co', 40)).toBe('Acme & Sons - Tech.Co');
    expect(sanitizeParam('A'.repeat(60), 30)).toHaveLength(30);
    expect(sanitizeParam('B'.repeat(60), 40)).toHaveLength(40);
  });

  it('resolves /for/<slug> with co param taking precedence over title-cased slug', () => {
    expect(titleCaseSlug('acme-labs')).toBe('Acme Labs');
    const ctx1 = resolvePersonalization('/for/acme', '?name=Priya&co=Acme%20Corp');
    expect(ctx1).toEqual({
      isPersonal: true,
      slug: 'acme',
      name: 'Priya',
      company: 'Acme Corp',
    });

    const ctx2 = resolvePersonalization('/for/razorpay-india/', '?name=Rohan');
    expect(ctx2).toEqual({
      isPersonal: true,
      slug: 'razorpay-india',
      name: 'Rohan',
      company: 'Razorpay India',
    });

    const nonPersonal = resolvePersonalization('/', '?name=Priya&co=Acme');
    expect(nonPersonal.isPersonal).toBe(false);
  });

  it('builds URL-encoded WhatsApp prefilled message for personalized and default links', () => {
    expect(buildPersonalWhatsAppHref('Priya', 'Acme')).toBe(
      "https://wa.me/917503016766?text=Hi%20Vivek%2C%20Priya%20here%20from%20Acme.%20Let's%20talk."
    );
    expect(buildPersonalWhatsAppHref('', 'Acme')).toBe(
      "https://wa.me/917503016766?text=Hi%20Vivek%2C%20reaching%20out%20from%20Acme.%20Let's%20talk."
    );
  });
});

describe('World cities dataset', () => {
  it('contains curated hub cities and 7,000+ valid IANA cities in public/data/cities.json', () => {
    expect(WORLD_CITIES).toHaveLength(46);
    expect(isIndiaTimeZone('Asia/Kolkata')).toBe(true);
    expect(isIndiaTimeZone('Asia/Calcutta')).toBe(true);
    expect(findLargestCityInZone('Asia/Kolkata')).toBeNull();
    expect(findLargestCityInZone('Europe/Berlin')?.name).toBe('Berlin');

    const raw = fs.readFileSync(path.join(process.cwd(), 'public', 'data', 'cities.json'), 'utf8');
    const parsed = JSON.parse(raw) as Array<[string, string, string, number, number, number]>;
    expect(parsed.length).toBeGreaterThan(7000);
    expect(parsed[0]).toHaveLength(6);
  });

  it('builds 150 non-India business cities with 6 nearby cities, 24h conversion, and real Intl DST transitions', () => {
    const top150 = getTop150NonIndiaCities();
    expect(top150).toHaveLength(150);
    expect(top150.every((c) => c.country.toLowerCase() !== 'india' && !isIndiaTimeZone(c.timeZone))).toBe(true);
    expect(top150.every((c) => c.nearbySlugs.length === 6)).toBe(true);

    const ny = top150.find((c) => c.slug === 'new-york')!;
    expect(ny).toBeDefined();
    const nyData = buildCityTimePageData(ny);
    expect(nyData.hourlyRows).toHaveLength(24);
    expect(nyData.bestWindows).toHaveLength(3);
    expect(nyData.faqs).toHaveLength(4);
    expect(nyData.nearby).toHaveLength(6);

    const nyDst = computeDstNote('America/New_York', 'New York', 2026);
    expect(nyDst.observes).toBe(true);
    expect(nyDst.note).toContain('Mar');
    expect(nyDst.note).toContain('Nov');

    const tokyoDst = computeDstNote('Asia/Tokyo', 'Tokyo', 2026);
    expect(tokyoDst.observes).toBe(false);

    expect(Array.isArray(glossaryData)).toBe(true);
  });
});
