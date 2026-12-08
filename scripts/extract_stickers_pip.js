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

const b2Src = 'C:/workspace/pdf_extracted_images/page_11_img_1.png';
const b2DestDir = path.join(process.cwd(), 'public', 'images', 'blog', 'how-to-build-minimum-viable-product');

fs.mkdirSync(b2DestDir, { recursive: true });

const blog2Stickers = [
  // Row 1 (y: 0 to 345)
  {
    name: '01-idea-lightbulb',
    poly: [[0, 0], [340, 0], [340, 160], [225, 190], [225, 345], [0, 345]]
  },
  {
    name: '02-laptop-mvp',
    poly: [[340, 0], [735, 0], [735, 345], [315, 345], [315, 200], [340, 160]]
  },
  {
    name: '03-mvp-features-clipboard',
    poly: [[735, 0], [1055, 0], [1055, 345], [735, 345]]
  },
  {
    name: '04-mvp-vs-full-product',
    poly: [[1055, 0], [1536, 0], [1536, 345], [1055, 345]]
  },

  // Row 2 (y: 345 to 675)
  {
    name: '05-user-persona',
    poly: [
      [0, 350],
      [230, 350],
      [230, 365],
      [372, 365],
      [372, 675],
      [0, 675]
    ]
  },
  {
    name: '06-problem-vs-solution',
    poly: [
      [380, 355],
      [740, 355],
      [740, 675],
      [380, 675]
    ]
  },
  {
    name: '07-types-of-mvp',
    poly: [
      [745, 355],
      [1180, 355],
      [1180, 675],
      [745, 675]
    ]
  },
  {
    name: '08-mvp-step-process',
    poly: [
      [1180, 345],
      [1536, 345],
      [1536, 675],
      [1180, 675]
    ]
  },

  // Row 3 (y: 675 to 1024)
  {
    name: '09-test-with-real-users',
    poly: [
      [0, 675],
      [433, 675],
      [433, 1024],
      [0, 1024]
    ]
  },
  {
    name: '10-user-feedback-ratings',
    poly: [
      [433, 675],
      [785, 675],
      [785, 1024],
      [433, 1024]
    ]
  },
  {
    name: '11-proceed-pivot-stop',
    poly: [
      [795, 675],
      [1245, 675],
      [1245, 915],
      [1145, 925],
      [1145, 1024],
      [795, 1024]
    ]
  },
  {
    name: '12-launch-rocket-scale',
    poly: [
      [1250, 675],
      [1536, 675],
      [1536, 1024],
      [1145, 1024],
      [1145, 925],
      [1250, 915]
    ]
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
  console.log('Extracting Blog 2 stickers...');
  await extractStickers(b2Src, blog2Stickers, b2DestDir);
  console.log('Finished Blog 2 stickers!');
}

main().catch(console.error);
