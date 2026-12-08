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

const srcFile = 'C:/Users/AG-3/.gemini/antigravity/brain/eb4a8836-1e8d-4b07-bcb4-b21a89d11437/.user_uploaded/media_1791795608530_add2fee0.png';
const destDir = path.join(process.cwd(), 'public', 'images', 'avatars');

fs.mkdirSync(destDir, { recursive: true });

const poses = [
  // Row 1 (y: 0 to 345)
  {
    name: 'avatar-wave',
    poly: [[0, 0], [225, 0], [225, 345], [0, 345]],
    description: 'Waving right hand with blue tick marks (greeting / introduction)'
  },
  {
    name: 'avatar-point',
    poly: [[225, 0], [420, 0], [420, 345], [225, 345]],
    description: 'Pointing right with both index fingers (capabilities / expertise)'
  },
  {
    name: 'avatar-laptop-thumbs-up',
    poly: [[420, 0], [614, 0], [614, 345], [420, 345]],
    description: 'Sitting cross-legged with laptop and thumbs up (tools / systems)'
  },
  {
    name: 'avatar-thinking',
    poly: [[614, 0], [803, 0], [803, 345], [614, 345]],
    description: 'Thinking with chin on hand and glowing lightbulb (education / learning)'
  },
  {
    name: 'avatar-growth',
    poly: [[803, 0], [1024, 0], [1024, 345], [803, 345]],
    description: 'Presenting floating rising growth chart (growth / commercial impact)'
  },

  // Row 2 (y: 345 to 682)
  {
    name: 'avatar-lets-talk',
    poly: [[0, 345], [246, 345], [246, 682], [0, 682]],
    description: 'Holding "Let\'s Talk" coffee mug (contact / collaboration)'
  },
  {
    name: 'avatar-thumbs-up',
    poly: [
      [246, 345],
      [395, 345],
      [395, 490],
      [430, 490],
      [430, 682],
      [246, 682]
    ],
    description: 'Winking with big thumbs up (footer / final CTA)'
  },
  {
    name: 'avatar-point-up',
    poly: [
      [395, 345],
      [620, 345],
      [620, 682],
      [430, 682],
      [430, 490],
      [395, 490]
    ],
    description: 'Pointing up along blue curved arrow (blog / insights & trajectory)'
  },
  {
    name: 'avatar-working',
    poly: [[620, 345], [835, 345], [835, 682], [620, 682]],
    description: 'Sitting cross-legged typing on Apple laptop (work / software products)'
  },
  {
    name: 'avatar-confident',
    poly: [[835, 345], [1024, 345], [1024, 682], [835, 682]],
    description: 'Standing confident with arms crossed (professional experience / leadership)'
  }
];

async function extractPoses() {
  const { data, info } = await sharp(srcFile).raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;

  for (const p of poses) {
    let minPx = W, maxPx = 0, minPy = H, maxPy = 0;
    for (const [px, py] of p.poly) {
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
        if (pointInPoly(x, y, p.poly)) {
          croppedBuffer[dstIdx] = data[srcIdx];
          croppedBuffer[dstIdx + 1] = data[srcIdx + 1];
          croppedBuffer[dstIdx + 2] = data[srcIdx + 2];
          croppedBuffer[dstIdx + 3] = data[srcIdx + 3];
        } else {
          croppedBuffer[dstIdx + 3] = 0;
        }
      }
    }

    // Save WebP (high quality, lossless alpha, lightweight)
    const outWebp = path.join(destDir, `${p.name}.webp`);
    await sharp(croppedBuffer, { raw: { width: cropW, height: cropH, channels: 4 } })
      .trim()
      .webp({ quality: 92, alphaQuality: 100, effort: 6 })
      .toFile(outWebp);

    // Save PNG (lossless fallback)
    const outPng = path.join(destDir, `${p.name}.png`);
    await sharp(croppedBuffer, { raw: { width: cropW, height: cropH, channels: 4 } })
      .trim()
      .png({ compressionLevel: 9 })
      .toFile(outPng);

    const stat = fs.statSync(outWebp);
    const pngStat = fs.statSync(outPng);
    const meta = await sharp(outWebp).metadata();
    console.log(`Saved ${p.name}: ${meta.width}x${meta.height} (WebP: ${(stat.size/1024).toFixed(1)} KB, PNG: ${(pngStat.size/1024).toFixed(1)} KB) - ${p.description}`);
  }
}

extractPoses().catch(console.error);
