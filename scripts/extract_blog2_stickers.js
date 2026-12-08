const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const src = 'C:/workspace/pdf_extracted_images/page_11_img_1.png';
const destDir = path.join(process.cwd(), 'public', 'images', 'blog', 'how-to-build-minimum-viable-product');

fs.mkdirSync(destDir, { recursive: true });

// 12 stickers in page_11_img_1.png: 3 rows x 4 columns
const stickers = [
  // Row 1
  { name: '01-idea-lightbulb', left: 0, top: 0, width: 220, height: 345 },
  { name: '02-laptop-mvp', left: 200, top: 0, width: 535, height: 345 },
  { name: '03-mvp-features-clipboard', left: 735, top: 0, width: 325, height: 345 },
  { name: '04-mvp-vs-full-product', left: 1060, top: 0, width: 476, height: 345 },

  // Row 2
  { name: '05-user-persona', left: 0, top: 340, width: 370, height: 340 },
  { name: '06-problem-vs-solution', left: 365, top: 340, width: 370, height: 340 },
  { name: '07-types-of-mvp', left: 735, top: 340, width: 435, height: 340 },
  { name: '08-mvp-step-process', left: 1170, top: 340, width: 366, height: 340 },

  // Row 3
  { name: '09-test-with-real-users', left: 0, top: 670, width: 435, height: 354 },
  { name: '10-user-feedback-ratings', left: 430, top: 670, width: 365, height: 354 },
  { name: '11-proceed-pivot-stop', left: 790, top: 670, width: 375, height: 354 },
  { name: '12-launch-rocket-scale', left: 1165, top: 670, width: 371, height: 354 }
];

async function extractAll() {
  const fullMeta = await sharp(src).metadata();
  const W = fullMeta.width;
  const H = fullMeta.height;

  for (const s of stickers) {
    const left = Math.max(0, s.left);
    const top = Math.max(0, s.top);
    const width = Math.min(s.width, W - left);
    const height = Math.min(s.height, H - top);

    const { data, info } = await sharp(src)
      .extract({ left, top, width, height })
      .raw()
      .toBuffer({ resolveWithObject: true });

    let minX = info.width, maxX = 0, minY = info.height, maxY = 0;
    let found = false;

    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        const a = data[(y * info.width + x) * 4 + 3];
        if (a > 15) {
          found = true;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (!found) {
      console.warn(`No content found for ${s.name}`);
      continue;
    }

    const pad = 1;
    const cropX = Math.max(0, minX - pad);
    const cropY = Math.max(0, minY - pad);
    const cropW = Math.min(info.width - cropX, (maxX - minX + 1) + pad * 2);
    const cropH = Math.min(info.height - cropY, (maxY - minY + 1) + pad * 2);

    const outPath = path.join(destDir, `${s.name}.png`);
    await sharp(src)
      .extract({
        left: left + cropX,
        top: top + cropY,
        width: cropW,
        height: cropH
      })
      .png({ compressionLevel: 9 })
      .toFile(outPath);

    console.log(`Saved ${s.name}: ${cropW}x${cropH} (at x=${left + cropX}, y=${top + cropY})`);
  }
  console.log('All Blog 2 stickers extracted!');
}

extractAll().catch(console.error);
