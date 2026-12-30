import { describe, expect, it } from 'vitest';
import { onRequest } from '../functions/_middleware.js';
import { onRequest as onForSlugRequest } from '../functions/for/[slug].js';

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

describe('Cloudflare Pages /for/[slug] handler', () => {
  it('fetches root homepage asset with X-Robots-Tag: noindex, nofollow header', async () => {
    let fetchedUrl = '';
    const res = await onForSlugRequest({
      request: new Request('https://vivekdhoundiyal.online/for/acme?name=Priya&co=Acme'),
      env: {
        ASSETS: {
          fetch: async (req: Request) => {
            fetchedUrl = req.url;
            return new Response('<html><title>Home</title></html>', {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            });
          },
        },
      },
    });
    expect(fetchedUrl).toBe('https://vivekdhoundiyal.online/');
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(await res.text()).toContain('<title>Home</title>');
  });
});
