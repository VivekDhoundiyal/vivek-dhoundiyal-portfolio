const fs = require('fs');
const p = require('pdf-parse');

async function main() {
  const dataBuffer = fs.readFileSync('C:/Users/AG-3/Downloads/Untitled document.pdf');
  const parser = new p.PDFParse({ data: dataBuffer });
  await parser.load();
  const textResult = await parser.getText();
  console.log('Text result length:', textResult.text.length);
  fs.writeFileSync('pdf_extracted_text.txt', textResult.text, 'utf8');
  console.log('Saved to pdf_extracted_text.txt');
  await parser.destroy();
}

main().catch(console.error);
