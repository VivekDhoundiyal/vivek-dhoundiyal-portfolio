const TARGET_ORIGIN = 'https://vivekdhoundiyal.online'
const PRODUCTION_PAGES_HOST = 'vivek-dhoundiyal-portfolio.pages.dev'

/**
 * Edge 301 redirect from exact production *.pages.dev host to custom domain.
 * Preserves branch previews (*.vivek-dhoundiyal-portfolio.pages.dev),
 * localhost/127.0.0.1, custom domain traffic, and all /api/* D1 Functions.
 */
export async function onRequest(context) {
  const url = new URL(context.request.url)

  if (
    url.hostname === PRODUCTION_PAGES_HOST &&
    !url.pathname.startsWith('/api/')
  ) {
    const destination = `${TARGET_ORIGIN}${url.pathname}${url.search}`
    return Response.redirect(destination, 301)
  }

  return context.next()
}
