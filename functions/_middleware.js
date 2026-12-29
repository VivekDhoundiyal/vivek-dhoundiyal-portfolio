const TARGET_ORIGIN = 'https://vivekdhoundiyal.online';
const PRODUCTION_PAGES_HOST = 'vivek-dhoundiyal-portfolio.pages.dev';
const WWW_HOST = 'www.vivekdhoundiyal.online';

/**
 * Edge 301 redirect from exact production pages.dev host and www subdomain
 * to the canonical apex domain https://vivekdhoundiyal.online, preserving path and query.
 * Preserves branch preview subdomains (*.vivek-dhoundiyal-portfolio.pages.dev),
 * localhost/127.0.0.1, and all /api/* Cloudflare Pages Functions routes.
 */
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const host = url.hostname.toLowerCase();

  if (
    (host === PRODUCTION_PAGES_HOST || host === WWW_HOST) &&
    !url.pathname.startsWith('/api/')
  ) {
    const destination = `${TARGET_ORIGIN}${url.pathname}${url.search}`;
    return Response.redirect(destination, 301);
  }

  return context.next();
}
