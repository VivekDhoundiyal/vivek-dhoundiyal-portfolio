const fs = require('fs');
const p = require('pdf-parse');

async function dumpPages() {
  const dataBuffer = fs.readFileSync('C:/Users/AG-3/Downloads/Untitled document.pdf');
  const parser = new p.PDFParse({ data: dataBuffer });
  await parser.load();

  // Dump Blog 1: Pages 1 to 9
  let blog1 = '';
  for (let i = 1; i <= 9; i++) {
    const page = await parser.doc.getPage(i);
    const content = await page.getTextContent();
    blog1 += `\n\n--- PAGE ${i} ---\n\n` + content.items.map(item => item.str).join(' ');
  }
  fs.writeFileSync('blog_1_extracted.txt', blog1, 'utf8');

  // Dump Blog 2: Pages 10 to 36
  let blog2 = '';
  for (let i = 10; i <= 36; i++) {
    const page = await parser.doc.getPage(i);
    const content = await page.getTextContent();
    blog2 += `\n\n--- PAGE ${i} ---\n\n` + content.items.map(item => item.str).join(' ');
  }
  fs.writeFileSync('blog_2_extracted.txt', blog2, 'utf8');

  console.log('Saved blog_1_extracted.txt and blog_2_extracted.txt');
}

dumpPages().catch(console.error);
