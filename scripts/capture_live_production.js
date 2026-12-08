const path = require('path');
const puppeteer = require('puppeteer-core');

const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const artifactDir = 'C:/Users/AG-3/.gemini/antigravity/brain/eb4a8836-1e8d-4b07-bcb4-b21a89d11437';

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  console.log('Capturing live production homepage blog section...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('https://vivek-dhoundiyal-portfolio.pages.dev/#blog', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(artifactDir, 'live_deployed_homepage_blog_1440.png') });

  console.log('Capturing live production /blog/ listing...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('https://vivek-dhoundiyal-portfolio.pages.dev/blog/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(artifactDir, 'live_deployed_blog_index_1440.png') });

  console.log('Capturing live production /blog/validate-business-idea/ desktop hero...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('https://vivek-dhoundiyal-portfolio.pages.dev/blog/validate-business-idea/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(artifactDir, 'live_deployed_article_hero_1440.png') });

  console.log('Capturing live production /blog/validate-business-idea/ mobile 375...');
  await page.setViewport({ width: 375, height: 812 });
  await page.goto('https://vivek-dhoundiyal-portfolio.pages.dev/blog/validate-business-idea/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(artifactDir, 'live_deployed_article_mobile_375.png') });

  await browser.close();
  console.log('All live production screenshots captured successfully!');
}

capture().catch(console.error);
