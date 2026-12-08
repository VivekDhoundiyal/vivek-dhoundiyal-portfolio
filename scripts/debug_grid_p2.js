const sharp = require('sharp');

async function drawGridBlog1() {
  const svg = `
  <svg width="1536" height="1024" xmlns="http://www.w3.org/2000/svg">
    <!-- Row lines -->
    <line x1="0" y1="365" x2="1536" y2="365" stroke="red" stroke-width="3" stroke-dasharray="6,6" />
    <line x1="0" y1="680" x2="1536" y2="680" stroke="red" stroke-width="3" stroke-dasharray="6,6" />

    <!-- Row 1 preliminary cuts -->
    <line x1="200" y1="0" x2="200" y2="365" stroke="cyan" stroke-width="2" />
    <line x1="500" y1="0" x2="500" y2="365" stroke="cyan" stroke-width="2" />
    <line x1="740" y1="0" x2="740" y2="365" stroke="cyan" stroke-width="2" />
    <line x1="1140" y1="0" x2="1140" y2="365" stroke="cyan" stroke-width="2" />

    <!-- Row 2 preliminary cuts -->
    <line x1="270" y1="365" x2="270" y2="680" stroke="yellow" stroke-width="2" />
    <line x1="500" y1="365" x2="500" y2="680" stroke="yellow" stroke-width="2" />
    <line x1="730" y1="365" x2="730" y2="680" stroke="yellow" stroke-width="2" />
    <line x1="1100" y1="365" x2="1100" y2="680" stroke="yellow" stroke-width="2" />

    <!-- Row 3 preliminary cuts -->
    <line x1="260" y1="680" x2="260" y2="1024" stroke="magenta" stroke-width="2" />
    <line x1="510" y1="680" x2="510" y2="1024" stroke="magenta" stroke-width="2" />
    <line x1="770" y1="680" x2="770" y2="1024" stroke="magenta" stroke-width="2" />
  </svg>
  `;

  await sharp('C:/workspace/pdf_extracted_images/page_2_img_1.png')
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .toFile('C:/workspace/scratch/p2_grid_test.png');
  console.log('Saved p2_grid_test.png');
}
drawGridBlog1();
