import { describe, expect, it } from 'vitest';
import { WORLD_CITIES, findCityForTimeZone } from '../src/data/cities';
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
  it('contains all 46 valid IANA time zones and coordinates', () => {
    expect(WORLD_CITIES).toHaveLength(46);
    for (const c of WORLD_CITIES) {
      expect(() => new Intl.DateTimeFormat('en-US', { timeZone: c.timeZone })).not.toThrow();
      expect(c.lat).toBeGreaterThanOrEqual(-90);
      expect(c.lat).toBeLessThanOrEqual(90);
      expect(c.lng).toBeGreaterThanOrEqual(-180);
      expect(c.lng).toBeLessThanOrEqual(180);
    }
    expect(findCityForTimeZone('Europe/Berlin').name).toBe('Berlin');
  });
});
