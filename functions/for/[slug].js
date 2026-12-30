/**
 * Serves the static homepage HTML for personalized /for/<company-slug> routes
 * with X-Robots-Tag: noindex while preserving canonical https://vivekdhoundiyal.online/.
 */
export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405 });
  }

  const homeUrl = new URL('/', request.url);
  const assetResponse = await env.ASSETS.fetch(new Request(homeUrl.toString(), request));

  const headers = new Headers(assetResponse.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.set('Cache-Control', 'private, no-store');

  return new Response(request.method === 'HEAD' ? null : assetResponse.body, {
    status: assetResponse.status,
    statusText: assetResponse.statusText,
    headers,
  });
}
