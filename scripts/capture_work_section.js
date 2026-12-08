const http = require('http')
const fs = require('fs')
const path = require('path')
const puppeteer = require('puppeteer-core')

const outDir = path.join(__dirname, '..', 'out')
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const artifactDir = 'C:\\Users\\AG-3\\.gemini\\antigravity\\brain\\eb4a8836-1e8d-4b07-bcb4-b21a89d11437'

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

function startServer(port = 4568) {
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

async function capture() {
  const server = await startServer(4568)
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  try {
    const page = await browser.newPage()
    await page.setViewport({ width: 1440, height: 900 })
    await page.goto('http://localhost:4568/#work', { waitUntil: 'networkidle0' })

    const workSection = await page.$('#work')
    if (workSection) {
      await workSection.screenshot({
        path: path.join(artifactDir, 'verified_work_section_buttons.png')
      })
      console.log('✓ Captured screenshot: verified_work_section_buttons.png')
    }

    // Also capture /projects
    await page.goto('http://localhost:4568/projects/', { waitUntil: 'networkidle0' })
    await page.screenshot({
      path: path.join(artifactDir, 'verified_projects_page_buttons.png'),
      fullPage: false
    })
    console.log('✓ Captured screenshot: verified_projects_page_buttons.png')

  } finally {
    await browser.close()
    server.close()
  }
}

capture().catch(console.error)
