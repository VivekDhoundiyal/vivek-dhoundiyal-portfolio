const fs = require('fs');
const path = require('path');
const p = require('pdf-parse');

const destDir = path.join(process.cwd(), 'pdf_extracted_images');
fs.mkdirSync(destDir, { recursive: true });

async function test() {
  const dataBuffer = fs.readFileSync('C:/Users/AG-3/Downloads/Untitled document.pdf');
  const parser = new p.PDFParse({ data: dataBuffer });
  await parser.load();
  const res = await parser.getImage({ imageBuffer: true });
  console.log('Result total pages:', res.total);

  for (const page of res.pages) {
    if (page.images && page.images.length > 0) {
      console.log(`Page ${page.pageNumber}: ${page.images.length} images`);
      for (let i = 0; i < page.images.length; i++) {
        const img = page.images[i];
        console.log(`  Image ${i + 1}: ${img.width}x${img.height}, kind=${img.kind}, bytes=${img.data.length}`);
        const outPath = path.join(destDir, `page_${page.pageNumber}_img_${i + 1}.png`);
        // If data is raw RGBA or PNG
        // Let's check if img.data starts with PNG magic number [137, 80, 78, 71]
        const isPng = img.data[0] === 0x89 && img.data[1] === 0x50 && img.data[2] === 0x4e && img.data[3] === 0x47;
        if (isPng) {
          fs.writeFileSync(outPath, Buffer.from(img.data));
          console.log(`  Saved as PNG: ${outPath}`);
        } else {
          // If it's raw RGBA, we can use sharp
          const sharp = require('sharp');
          await sharp(Buffer.from(img.data), {
            raw: {
              width: img.width,
              height: img.height,
              channels: 4
            }
          }).png().toFile(outPath);
          console.log(`  Saved RGBA as PNG via sharp: ${outPath}`);
        }
      }
    }
  }
  await parser.destroy();
}

test().catch(console.error);
