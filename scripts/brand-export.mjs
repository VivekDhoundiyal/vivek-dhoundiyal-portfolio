import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const TEMPLATES_DIR = path.resolve('src/brand/templates');
const OUT_DIR = path.resolve('public/brand');
fs.mkdirSync(OUT_DIR, { recursive: true });

const JOBS = [
  { file: 'linkedin-banner.html', out: 'linkedin-banner.png', width: 1584, height: 396 },
  { file: 'profile-photo.html', out: 'profile-photo.png', width: 800, height: 800 },
  { file: 'post-quote.html', out: 'post-quote.png', width: 1080, height: 1350 },
  { file: 'post-number.html', out: 'post-number.png', width: 1080, height: 1350 },
  { file: 'post-list.html', out: 'post-list.png', width: 1080, height: 1350 },
  { file: 'carousel-cover.html', out: 'carousel-cover.png', width: 1080, height: 1350 },
  { file: 'carousel-slide.html', out: 'carousel-slide.png', width: 1080, height: 1350 },
];

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

const executablePath = findChromeExecutable();
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : { channel: 'chrome' }),
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--allow-file-access-from-files'],
});

try {
  for (const job of JOBS) {
    const page = await browser.newPage({
      viewport: { width: job.width, height: job.height },
      deviceScaleFactor: 1,
    });
    const fileUrl = pathToFileURL(path.join(TEMPLATES_DIR, job.file)).href;
    await page.goto(fileUrl, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const outPath = path.join(OUT_DIR, job.out);
    await page.screenshot({ path: outPath, type: 'png' });
    await page.close();
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`Exported ${job.out} (${job.width}x${job.height}, ${kb} KB)`);
  }
} finally {
  await browser.close();
}
