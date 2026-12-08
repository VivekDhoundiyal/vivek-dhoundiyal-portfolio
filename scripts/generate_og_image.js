const fs = require('node:fs')
const path = require('node:path')
const puppeteer = require('C:/workspace/node_modules/puppeteer-core')

const OUT_PATH = path.join(__dirname, '..', 'public', 'images', 'og-vivek-dhoundiyal.webp')
const PHOTO_PATH = path.join(__dirname, '..', 'public', 'images', 'vivek-photo.webp')

function findBrowser() {
  const candidates = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ]
  return candidates.find((p) => fs.existsSync(p))
}

async function generateOg() {
  const exe = findBrowser()
  if (!exe) throw new Error('No Chromium/Edge binary found for OG generation')

  let photoDataUri = null
  if (fs.existsSync(PHOTO_PATH)) {
    const b64 = fs.readFileSync(PHOTO_PATH).toString('base64')
    photoDataUri = `data:image/webp;base64,${b64}`
  }

  const browser = await puppeteer.launch({
    executablePath: exe,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })

  try {
    const page = await browser.newPage()
    await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 })

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    background: #F8FAFC;
    color: #0F172A;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    display: flex;
    align-items: stretch;
    padding: 56px;
    border: 1px solid #E2E8F0;
  }
  .card {
    flex: 1;
    background: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 28px;
    padding: 56px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 48px;
  }
  .left {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 8px 16px;
    border-radius: 999px;
    border: 1px solid #E2E8F0;
    background: #F8FAFC;
    font-size: 18px;
    font-weight: 500;
    color: #0F172A;
    align-self: flex-start;
  }
  .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #15803D;
  }
  .title {
    font-size: 64px;
    font-weight: 700;
    letter-spacing: -0.025em;
    line-height: 1.06;
    color: #0F172A;
    margin-top: 24px;
  }
  .subtitle {
    font-size: 28px;
    font-weight: 500;
    color: #0369A1;
    margin-top: 18px;
    line-height: 1.35;
  }
  .footer {
    display: flex;
    align-items: center;
    gap: 20px;
    font-size: 20px;
    color: #475569;
    margin-top: auto;
    padding-top: 24px;
    border-top: 1px solid #E2E8F0;
  }
  .photo-box {
    width: 300px;
    height: 380px;
    border-radius: 24px;
    border: 1px solid #E2E8F0;
    background: #F8FAFC;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .photo-box img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .monogram {
    width: 96px;
    height: 96px;
    border-radius: 20px;
    border: 1px solid #E2E8F0;
    background: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 36px;
    font-weight: 700;
    color: #0F172A;
    margin-bottom: 16px;
  }
  .loc {
    font-size: 16px;
    color: #475569;
  }
</style>
</head>
<body>
  <div class="card">
    <div class="left">
      <div>
        <div class="pill">
          <span class="dot"></span>
          <span>Delhi, India · Available for remote roles</span>
        </div>
        <h1 class="title">Vivek Dhoundiyal</h1>
        <p class="subtitle">B2B Sales &amp; Partnerships · Open to remote roles</p>
      </div>
      <div class="footer">
        <span>8+ yrs B2B Sales &amp; BD</span>
        <span>·</span>
        <span>vivekdhoundiyal.online</span>
      </div>
    </div>
    <div class="photo-box">
      ${
        photoDataUri
          ? `<img src="${photoDataUri}" alt="Vivek Dhoundiyal" />`
          : `<div class="monogram">VD</div><div class="loc">Delhi · Remote</div>`
      }
    </div>
  </div>
</body>
</html>`

    await page.setContent(html, { waitUntil: 'load' })
    await page.screenshot({ path: OUT_PATH, type: 'webp', quality: 92 })
    console.log('GENERATED_OG_IMAGE=' + OUT_PATH)
  } finally {
    await browser.close()
  }
}

generateOg().catch((e) => {
  console.error(e)
  process.exit(1)
})
