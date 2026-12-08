const fs = require('fs');
const p = require('pdf-parse');

async function check() {
  const dataBuffer = fs.readFileSync('C:/Users/AG-3/Downloads/Untitled document.pdf');
  const parser = new p.PDFParse({ data: dataBuffer });
  await parser.load();

  for (let i = 1; i <= 36; i++) {
    const page = await parser.doc.getPage(i);
    const content = await page.getTextContent();
    const str = content.items.map(item => item.str).join(' ');
    console.log(`Page ${i}: chars=${str.length}, starts="${str.slice(0, 60).replace(/\n/g, ' ')}", ends="${str.slice(-60).replace(/\n/g, ' ')}"`);
  }
}

check().catch(console.error);
