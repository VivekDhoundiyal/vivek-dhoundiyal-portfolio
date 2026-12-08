const http = require('http')
const fs = require('fs')
const path = require('path')
const https = require('https')

const outDir = path.join(__dirname, '..', 'out')

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase()
  switch (ext) {
    case '.html': return 'text/html; charset=utf-8'
    case '.js': return 'application/javascript; charset=utf-8'
    case '.css': return 'text/css; charset=utf-8'
    case '.json': return 'application/json; charset=utf-8'
    case '.png': return 'image/png'
    case '.webp': return 'image/webp'
    case '.svg': return 'image/svg+xml'
    default: return 'application/octet-stream'
  }
}

function startServer(port = 4567) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let reqPath = req.url.split('?')[0]
      if (reqPath.endsWith('/')) reqPath += 'index.html'
      else if (!path.extname(reqPath)) reqPath += '/index.html'

      let filePath = path.join(outDir, reqPath)
      if (!fs.existsSync(filePath)) {
        filePath = path.join(outDir, '404.html')
      }

      try {
        const content = fs.readFileSync(filePath)
        res.writeHead(200, { 'Content-Type': getContentType(filePath) })
        res.end(content)
      } catch (e) {
        res.writeHead(404)
        res.end('Not Found')
      }
    })

    server.listen(port, () => resolve(server))
  })
}

function checkLiveHttp(urlStr) {
  return new Promise((resolve) => {
    const url = new URL(urlStr)
    const options = {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    }
    const req = https.request(url, options, (res) => {
      resolve({ status: res.statusCode, headers: res.headers })
    })
    req.on('error', (err) => resolve({ error: err.message }))
    req.setTimeout(8000, () => {
      req.destroy()
      resolve({ error: 'Timeout' })
    })
    req.end()
  })
}

async function runButtonTests() {
  console.log('=== VERIFYING WORK / PROJECTS CTA BUTTONS & DESTINATIONS ===\n')

  let passed = 0
  let failed = 0

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`)
      passed++
    } else {
      console.error(`  ✕ FAIL: ${message}`)
      failed++
    }
  }

  // 1. Verify Homepage HTML
  console.log('[Test 1: Homepage Section #work HTML inspection]')
  const homeHtml = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')

  // Check Hiresway CTA button
  const hasHireswayUrl = homeHtml.includes('href="https://hiresway.vivekdhoundiyal6000.workers.dev/#/dashboard"')
  const hasHireswayTarget = homeHtml.includes('target="_blank"')
  const hasHireswayRel = homeHtml.includes('rel="noopener noreferrer"')
  const hasHireswayCtaText = homeHtml.includes('Launch Hiresway →')

  assert(hasHireswayUrl, 'Hiresway CTA button has exact destination URL: https://hiresway.vivekdhoundiyal6000.workers.dev/#/dashboard')
  assert(hasHireswayTarget, 'Hiresway CTA button has target="_blank"')
  assert(hasHireswayRel, 'Hiresway CTA button has secure rel="noopener noreferrer"')
  assert(hasHireswayCtaText, 'Hiresway CTA button displays exact label: "Launch Hiresway →"')

  // Check NUVIO CTA button
  const hasNuvioUrl = homeHtml.includes('href="https://nuvio.vivekdhoundiyal6000.workers.dev/"')
  const hasNuvioCtaText = homeHtml.includes('Explore NUVIO →')

  assert(hasNuvioUrl, 'NUVIO CTA button has exact destination URL: https://nuvio.vivekdhoundiyal6000.workers.dev/')
  assert(hasNuvioCtaText, 'NUVIO CTA button displays exact label: "Explore NUVIO →"')

  // Verify that raw URL strings are NOT rendered as visible text
  // The raw domain "vivekdhoundiyal6000.workers.dev" should only exist in href attributes, never inside visible content tags
  const noScripts = homeHtml.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '').replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
  const visibleText = noScripts.replace(/<[^>]*>/g, ' ')
  const rawUrlExposed = visibleText.includes('vivekdhoundiyal6000.workers.dev')
  assert(!rawUrlExposed, 'Raw worker URL is NOT displayed anywhere in visible website text')

  // 2. Verify /projects Page HTML
  console.log('\n[Test 2: /projects Page HTML inspection]')
  const projectsHtml = fs.readFileSync(path.join(outDir, 'projects', 'index.html'), 'utf8')
  assert(projectsHtml.includes('href="https://hiresway.vivekdhoundiyal6000.workers.dev/#/dashboard"'), '/projects page contains Hiresway destination URL')
  assert(projectsHtml.includes('Launch Hiresway →'), '/projects page contains "Launch Hiresway →" button')
  assert(projectsHtml.includes('href="https://nuvio.vivekdhoundiyal6000.workers.dev/"'), '/projects page contains NUVIO destination URL')
  assert(projectsHtml.includes('Explore NUVIO →'), '/projects page contains "Explore NUVIO →" button')

  // 3. Verify Dedicated Case Study Pages
  console.log('\n[Test 3: Dedicated Case Study Pages CTA Buttons]')
  const hireswayHtml = fs.readFileSync(path.join(outDir, 'work', 'hiresway', 'index.html'), 'utf8')
  assert(hireswayHtml.includes('Launch Hiresway →'), '/work/hiresway contains "Launch Hiresway →" CTA button')

  const nuvioHtml = fs.readFileSync(path.join(outDir, 'work', 'nuvio', 'index.html'), 'utf8')
  assert(nuvioHtml.includes('Explore NUVIO →'), '/work/nuvio contains "Explore NUVIO →" CTA button')

  // 4. Test Live Cloudflare Workers Destination Endpoints
  console.log('\n[Test 4: External Destination Endpoints Connectivity]')
  console.log('  Testing connection to Hiresway: https://hiresway.vivekdhoundiyal6000.workers.dev/ ...')
  const hireswayPing = await checkLiveHttp('https://hiresway.vivekdhoundiyal6000.workers.dev/')
  assert(!hireswayPing.error && hireswayPing.status >= 200 && hireswayPing.status < 400, `Hiresway live destination responded with HTTP ${hireswayPing.status}`)

  console.log('  Testing connection to NUVIO: https://nuvio.vivekdhoundiyal6000.workers.dev/ ...')
  const nuvioPing = await checkLiveHttp('https://nuvio.vivekdhoundiyal6000.workers.dev/')
  assert(!nuvioPing.error && nuvioPing.status >= 200 && nuvioPing.status < 400, `NUVIO live destination responded with HTTP ${nuvioPing.status}`)

  console.log(`\n=== RESULTS: ${passed} PASSED, ${failed} FAILED ===`)
  if (failed > 0) process.exit(1)
}

runButtonTests().catch(err => {
  console.error(err)
  process.exit(1)
})
