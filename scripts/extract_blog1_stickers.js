const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

const b1Src = 'C:/workspace/pdf_extracted_images/page_2_img_1.png';
const b1HeroSrc = 'C:/workspace/pdf_extracted_images/page_1_img_1.png';
const b1DestDir = path.join(process.cwd(), 'public', 'images', 'blog', 'customer-discovery-interviews');

fs.mkdirSync(b1DestDir, { recursive: true });

const blog1Stickers = [
  // Row 1 (y: 0 to 365)
  {
    name: '01-customer-discovery-question',
    poly: [[0, 0], [285, 0], [285, 365], [0, 365]]
  },
  {
    name: '02-customer-interview-conversation',
    poly: [[285, 0], [755, 0], [755, 365], [285, 365]]
  },
  {
    name: '03-ideal-customer-profile',
    poly: [[755, 0], [1135, 0], [1135, 365], [755, 365]]
  },
  {
    name: '04-competitor-analysis',
    poly: [[1135, 0], [1536, 0], [1536, 365], [1135, 365]]
  },

  // Row 2 (y: 365 to 680)
  {
    name: '05-current-process-flow',
    poly: [[0, 365], [425, 365], [425, 680], [0, 680]]
  },
  {
    name: '06-interview-questions-framework',
    poly: [[425, 365], [755, 365], [755, 680], [425, 680]]
  },
  {
    name: '07-listening-to-customer',
    poly: [[755, 365], [1105, 365], [1105, 680], [755, 680]]
  },
  {
    name: '08-buying-signals-validation',
    poly: [[1105, 365], [1536, 365], [1536, 680], [1105, 680]]
  },

  // Row 3 (y: 680 to 1024)
  {
    name: '09-analysis-results',
    poly: [[0, 680], [425, 680], [425, 1024], [0, 1024]]
  },
  {
    name: '10-next-steps-planning',
    poly: [[425, 680], [785, 680], [785, 1024], [425, 1024]]
  },
  {
    name: '11-proceed-pivot-stop',
    poly: [[785, 680], [1165, 680], [1165, 1024], [785, 1024]]
  },
  {
    name: '12-scale-growth-results',
    poly: [[1165, 680], [1536, 680], [1536, 1024], [1165, 1024]]
  }
];

async function extractStickers(srcFile, stickersList, dest) {
  const { data, info } = await sharp(srcFile).raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;

  for (const s of stickersList) {
    let minPx = W, maxPx = 0, minPy = H, maxPy = 0;
    for (const [px, py] of s.poly) {
      if (px < minPx) minPx = px;
      if (px > maxPx) maxPx = px;
      if (py < minPy) minPy = py;
      if (py > maxPy) maxPy = py;
    }
    minPx = Math.max(0, Math.floor(minPx));
    maxPx = Math.min(W - 1, Math.ceil(maxPx));
    minPy = Math.max(0, Math.floor(minPy));
    maxPy = Math.min(H - 1, Math.ceil(maxPy));

    const cropW = maxPx - minPx + 1;
    const cropH = maxPy - minPy + 1;
    const croppedBuffer = Buffer.alloc(cropW * cropH * 4);

    for (let y = minPy; y <= maxPy; y++) {
      for (let x = minPx; x <= maxPx; x++) {
        const srcIdx = (y * W + x) * 4;
        const dstIdx = ((y - minPy) * cropW + (x - minPx)) * 4;
        if (pointInPoly(x, y, s.poly)) {
          croppedBuffer[dstIdx] = data[srcIdx];
          croppedBuffer[dstIdx + 1] = data[srcIdx + 1];
          croppedBuffer[dstIdx + 2] = data[srcIdx + 2];
          croppedBuffer[dstIdx + 3] = data[srcIdx + 3];
        } else {
          croppedBuffer[dstIdx + 3] = 0;
        }
      }
    }

    const outPath = path.join(dest, `${s.name}.png`);
    await sharp(croppedBuffer, { raw: { width: cropW, height: cropH, channels: 4 } })
      .trim()
      .png({ compressionLevel: 9 })
      .toFile(outPath);

    const resMeta = await sharp(outPath).metadata();
    console.log(`Saved ${s.name}: ${resMeta.width}x${resMeta.height}`);
  }
}

async function main() {
  console.log('Extracting Blog 1 stickers...');
  await extractStickers(b1Src, blog1Stickers, b1DestDir);

  // Copy Blog 1 Hero
  const heroOut = path.join(b1DestDir, 'hero.png');
  fs.copyFileSync(b1HeroSrc, heroOut);
  console.log('Copied Blog 1 hero image to', heroOut);

  // Copy Blog 2 Hero
  const b2HeroSrc = 'C:/workspace/pdf_extracted_images/page_10_img_1.png';
  const b2DestDir = path.join(process.cwd(), 'public', 'images', 'blog', 'how-to-build-minimum-viable-product');
  fs.mkdirSync(b2DestDir, { recursive: true });
  fs.copyFileSync(b2HeroSrc, path.join(b2DestDir, 'hero.png'));
  fs.copyFileSync(b2HeroSrc, path.join(process.cwd(), 'public', 'images', 'blog', 'minimum-viable-product-mvp-guide.png'));
  console.log('Copied Blog 2 hero images!');
}

main().catch(console.error);
