import { describe, expect, it } from 'vitest';
import { onRequest } from '../functions/_middleware.js';

function makeContext(urlStr: string) {
  let calledNext = false;
  return {
    request: new Request(urlStr),
    next: async () => {
      calledNext = true;
      return new Response('OK', { status: 200 });
    },
    wasNextCalled: () => calledNext,
  };
}

describe('Cloudflare Pages middleware domain redirects', () => {
  it('redirects exact production pages.dev host to apex domain with 301 preserving path and query', async () => {
    const ctx = makeContext('https://vivek-dhoundiyal-portfolio.pages.dev/blog/validate-business-idea/?utm=test');
    const res = await onRequest(ctx);
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://vivekdhoundiyal.online/blog/validate-business-idea/?utm=test');
    expect(ctx.wasNextCalled()).toBe(false);
  });

  it('redirects www subdomain to apex domain with 301', async () => {
    const ctx = makeContext('https://www.vivekdhoundiyal.online/hire/?ref=li');
    const res = await onRequest(ctx);
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://vivekdhoundiyal.online/hire/?ref=li');
    expect(ctx.wasNextCalled()).toBe(false);
  });

  it('does NOT redirect branch previews, localhost, or /api/* endpoints', async () => {
    for (const url of [
      'https://rebuild.vivek-dhoundiyal-portfolio.pages.dev/hire/',
      'http://localhost:4321/hire/',
      'https://vivek-dhoundiyal-portfolio.pages.dev/api/newsletter',
      'https://vivekdhoundiyal.online/',
    ]) {
      const ctx = makeContext(url);
      const res = await onRequest(ctx);
      expect(res.status).toBe(200);
      expect(ctx.wasNextCalled()).toBe(true);
    }
  });
});
