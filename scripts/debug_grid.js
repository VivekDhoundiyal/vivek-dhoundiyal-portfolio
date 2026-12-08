const sharp = require('sharp');

async function drawGrid() {
  const svg = `
  <svg width="1536" height="1024" xmlns="http://www.w3.org/2000/svg">
    <!-- Row lines -->
    <line x1="0" y1="345" x2="1536" y2="345" stroke="red" stroke-width="3" stroke-dasharray="6,6" />
    <line x1="0" y1="675" x2="1536" y2="675" stroke="red" stroke-width="3" stroke-dasharray="6,6" />

    <!-- Row 1 cuts -->
    <line x1="195" y1="0" x2="195" y2="345" stroke="cyan" stroke-width="2" />
    <line x1="490" y1="0" x2="490" y2="345" stroke="cyan" stroke-width="2" />
    <line x1="740" y1="0" x2="740" y2="345" stroke="cyan" stroke-width="2" />
    <line x1="1070" y1="0" x2="1070" y2="345" stroke="cyan" stroke-width="2" />

    <!-- Row 2 cuts -->
    <line x1="365" y1="345" x2="365" y2="675" stroke="yellow" stroke-width="2" />
    <line x1="735" y1="345" x2="735" y2="675" stroke="yellow" stroke-width="2" />
    <line x1="1165" y1="345" x2="1165" y2="675" stroke="yellow" stroke-width="2" />

    <!-- Row 3 cuts -->
    <line x1="435" y1="675" x2="435" y2="1024" stroke="magenta" stroke-width="2" />
    <line x1="800" y1="675" x2="800" y2="1024" stroke="magenta" stroke-width="2" />
    <line x1="1160" y1="675" x2="1160" y2="1024" stroke="magenta" stroke-width="2" />
  </svg>
  `;

  await sharp('C:/workspace/pdf_extracted_images/page_11_img_1.png')
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .toFile('C:/workspace/scratch/p11_grid_test.png');
  console.log('Saved p11_grid_test.png');
}
drawGrid();
