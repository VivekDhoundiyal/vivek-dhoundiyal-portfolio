const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const src = 'C:/workspace/pdf_extracted_images/page_11_img_1.png';
const destDir = path.join(process.cwd(), 'public', 'images', 'blog', 'how-to-build-minimum-viable-product');

fs.mkdirSync(destDir, { recursive: true });

const stickers = [
  // Row 1
  {
    name: '01-idea-lightbulb',
    polygon: '0,0 226,0 226,180 197,215 197,345 0,345'
  },
  {
    name: '02-laptop-mvp',
    polygon: '226,0 735,0 735,345 197,345 197,215 226,180'
  },
  {
    name: '03-mvp-features-clipboard',
    polygon: '735,0 1060,0 1060,345 735,345'
  },
  {
    name: '04-mvp-vs-full-product',
    polygon: '1060,0 1536,0 1536,345 1060,345'
  },

  // Row 2
  {
    name: '05-user-persona',
    polygon: '0,345 240,345 240,490 260,675 0,675'
  },
  {
    name: '06-problem-vs-solution',
    polygon: '240,340 488,340 488,675 260,675 240,490'
  },
  {
    name: '07-types-of-mvp',
    polygon: '488,345 1170,345 1170,675 488,675'
  },
  {
    name: '08-mvp-step-process',
    polygon: '1170,340 1536,340 1536,675 1170,675'
  },

  // Row 3
  {
    name: '09-test-with-real-users',
    polygon: '0,672 280,672 280,1024 0,1024'
  },
  {
    name: '10-user-feedback-ratings',
    polygon: '280,672 525,672 525,1024 280,1024'
  },
  {
    name: '11-proceed-pivot-stop',
    polygon: '525,672 795,672 795,815 765,855 750,1024 525,1024'
  },
  {
    name: '12-launch-rocket-scale',
    polygon: '795,672 1536,672 1536,1024 750,1024 765,855 795,815'
  }
];

async function run() {
  const fullMeta = await sharp(src).metadata();
  const W = fullMeta.width;
  const H = fullMeta.height;

  for (const s of stickers) {
    const maskSvg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <polygon points="${s.polygon}" fill="white" />
    </svg>`;

    const maskBuf = await sharp(Buffer.from(maskSvg)).resize(W, H).toBuffer();
    const outPath = path.join(destDir, `${s.name}.png`);

    await sharp(src)
      .composite([{
        input: maskBuf,
        blend: 'dest-in'
      }])
      .trim()
      .png({ compressionLevel: 9 })
      .toFile(outPath);

    const meta = await sharp(outPath).metadata();
    console.log(`Extracted ${s.name}: ${meta.width}x${meta.height}`);
  }
  console.log('All 12 Blog 2 stickers cleanly extracted with polygon masking!');
}

run().catch(console.error);
