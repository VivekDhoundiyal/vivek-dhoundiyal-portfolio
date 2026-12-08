const assert = require('node:assert/strict')

async function runTests() {
  const { onRequest } = await import('../functions/_middleware.js')

  const makeContext = (urlStr) => {
    let nextCalled = false
    return {
      request: new Request(urlStr),
      next: async () => {
        nextCalled = true
        return new Response('OK', { status: 200 })
      },
      wasNextCalled: () => nextCalled,
    }
  }

  // 1. Exact production pages.dev host on public route -> 301 to vivekdhoundiyal.online
  {
    const ctx = makeContext('https://vivek-dhoundiyal-portfolio.pages.dev/blog/?utm=test')
    const res = await onRequest(ctx)
    assert.equal(res.status, 301)
    assert.equal(
      res.headers.get('location'),
      'https://vivekdhoundiyal.online/blog/?utm=test'
    )
    assert.equal(ctx.wasNextCalled(), false)
  }

  // 2. Exact production pages.dev host on /api/* -> pass through to Functions / D1
  {
    const ctx = makeContext('https://vivek-dhoundiyal-portfolio.pages.dev/api/content?mode=draft')
    const res = await onRequest(ctx)
    assert.equal(res.status, 200)
    assert.equal(ctx.wasNextCalled(), true)
  }

  // 3. Branch preview subdomain (*.vivek-dhoundiyal-portfolio.pages.dev) -> MUST NOT redirect
  {
    const ctx = makeContext('https://redesign-remote.vivek-dhoundiyal-portfolio.pages.dev/')
    const res = await onRequest(ctx)
    assert.equal(res.status, 200)
    assert.equal(ctx.wasNextCalled(), true)
  }

  // 4. Localhost -> MUST NOT redirect
  {
    const ctx = makeContext('http://localhost:8788/')
    const res = await onRequest(ctx)
    assert.equal(res.status, 200)
    assert.equal(ctx.wasNextCalled(), true)
  }

  // 5. Custom domain itself -> pass through cleanly
  {
    const ctx = makeContext('https://vivekdhoundiyal.online/')
    const res = await onRequest(ctx)
    assert.equal(res.status, 200)
    assert.equal(ctx.wasNextCalled(), true)
  }

  console.log('ALL MIDDLEWARE REDIRECT UNIT TESTS PASSED')
}

runTests().catch((err) => {
  console.error(err)
  process.exit(1)
})
