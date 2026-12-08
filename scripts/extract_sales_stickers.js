const sharp = require('sharp')
const path = require('path')
const fs = require('fs')

const src = 'C:/Users/AG-3/Downloads/Sales Consultant Sticker Collage.png'
const destDir = path.join(process.cwd(), 'public', 'images', 'blog', 'repeatable-b2b-sales-process')

fs.mkdirSync(destDir, { recursive: true })

const stickers = [
  // Row 1
  { name: '01-icp-checklist', left: 0, top: 0, width: 384, height: 512 },
  { name: '02-discovery-thought-bubble', left: 384, top: 0, width: 384, height: 512 },
  { name: '03-crm-analytics-laptop', left: 768, top: 0, width: 384, height: 512 },
  { name: '04-pipeline-stages-presenter', left: 1152, top: 0, width: 384, height: 512 },
  // Row 2
  { name: '05-discovery-phone-call', left: 0, top: 512, width: 384, height: 512 },
  { name: '06-sales-pipeline-funnel', left: 384, top: 512, width: 384, height: 512 },
  { name: '07-growth-metrics-thumbsup', left: 768, top: 512, width: 384, height: 512 },
  { name: '08-closed-won-trophy-checklist', left: 1152, top: 512, width: 384, height: 512 }
]

async function run() {
  for (const item of stickers) {
    const pngPath = path.join(destDir, `${item.name}.png`)
    const webpPath = path.join(destDir, `${item.name}.webp`)

    // Extract raw cell
    const cellBuf = await sharp(src)
      .extract({ left: item.left, top: item.top, width: item.width, height: item.height })
      .png()
      .toBuffer()

    // Trim transparent borders
    await sharp(cellBuf)
      .trim()
      .png({ quality: 90, compressionLevel: 8 })
      .toFile(pngPath)

    await sharp(pngPath)
      .webp({ quality: 85, effort: 5 })
      .toFile(webpPath)

    const meta = await sharp(pngPath).metadata()
    console.log(`✓ Extracted ${item.name}: ${meta.width}x${meta.height}`)
  }
  console.log('✓ All 8 stickers successfully extracted and optimized.')
}

run().catch(console.error)
