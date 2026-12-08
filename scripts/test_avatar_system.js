const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = path.join(__dirname, '..', 'avatar_test_screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  console.log('--- STARTING AVATAR SYSTEM VERIFICATION SUITE ---');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', err => {
    consoleErrors.push(err.toString());
  });

  try {
    // 1. Initial Page Load Test (1440x900 desktop)
    await page.setViewport({ width: 1440, height: 900 });
    console.log('\n[TEST 1] Loading homepage http://localhost:3000/ ...');
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });
    await sleep(500);

    const initialAvatar = await page.evaluate(() => {
      const companion = document.querySelector('aside[role="presentation"]');
      if (!companion) return null;
      const img = companion.querySelector('img');
      const rect = companion.getBoundingClientRect();
      const style = window.getComputedStyle(companion);
      return {
        found: true,
        src: img ? img.getAttribute('src') : null,
        alt: img ? img.getAttribute('alt') : null,
        width: rect.width,
        height: rect.height,
        bottom: window.innerHeight - rect.bottom,
        right: window.innerWidth - rect.right,
        pointerEvents: style.pointerEvents,
        zIndex: style.zIndex
      };
    });

    console.log('Initial Avatar on Load:', initialAvatar);
    if (!initialAvatar || !initialAvatar.src.includes('avatar-wave.webp')) {
      throw new Error(`Expected avatar-wave.webp on initial hero load, got ${initialAvatar?.src}`);
    }
    console.log('✓ PASS: Initial Hero Pose is avatar-wave.webp');

    // 2. Scroll through all 9 sections in sequence
    const sectionsToTest = [
      { id: 'hero', expected: 'avatar-wave.webp', label: '1. Hero' },
      { id: 'capabilities', expected: 'avatar-point.webp', label: '2. Capabilities' },
      { id: 'tools', expected: 'avatar-laptop-thumbs-up.webp', label: '3. Tools' },
      { id: 'experience', expected: 'avatar-confident.webp', label: '4. Experience' },
      { id: 'education', expected: 'avatar-thinking.webp', label: '5. Education' },
      { id: 'work', expected: 'avatar-working.webp', label: '6. Work' },
      { id: 'blog', expected: 'avatar-point-up.webp', label: '7. Blog' },
      { id: 'contact', expected: 'avatar-lets-talk.webp', label: '8. Contact' },
      { id: 'footer', expected: 'avatar-thumbs-up.webp', label: '9. Footer' }
    ];

    console.log('\n[TEST 2] Testing downward scroll through all 9 sections...');
    for (const sec of sectionsToTest) {
      await page.evaluate((targetId) => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'instant', block: 'center' });
        }
      }, sec.id);

      // Allow 400ms for transition
      await sleep(400);

      const currentSrc = await page.evaluate(() => {
        const img = document.querySelector('aside[role="presentation"] img');
        return img ? img.getAttribute('src') : null;
      });

      console.log(`  Section: ${sec.label.padEnd(16)} -> Pose: ${currentSrc}`);
      if (!currentSrc || !currentSrc.includes(sec.expected)) {
        throw new Error(`Section ${sec.id} expected ${sec.expected}, got ${currentSrc}`);
      }

      // Capture screenshot at key representative sections
      if (['hero', 'capabilities', 'experience', 'work', 'blog', 'contact', 'footer'].includes(sec.id)) {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `desktop_section_${sec.id}.png`),
          clip: {
            x: 1440 - 250,
            y: 900 - 250,
            width: 250,
            height: 250
          }
        });
      }
    }
    console.log('✓ PASS: All 9 sections smoothly trigger their exact designated avatar pose.');

    // 3. Upward scroll test
    console.log('\n[TEST 3] Testing reverse (upward) scrolling restoration...');
    const reverseSequence = [
      { id: 'blog', expected: 'avatar-point-up.webp' },
      { id: 'experience', expected: 'avatar-confident.webp' },
      { id: 'hero', expected: 'avatar-wave.webp' }
    ];

    for (const sec of reverseSequence) {
      await page.evaluate((targetId) => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
      }, sec.id);

      await sleep(400);

      const currentSrc = await page.evaluate(() => {
        const img = document.querySelector('aside[role="presentation"] img');
        return img ? img.getAttribute('src') : null;
      });

      console.log(`  Reversed to #${sec.id.padEnd(12)} -> Pose: ${currentSrc}`);
      if (!currentSrc || !currentSrc.includes(sec.expected)) {
        throw new Error(`Reverse scroll to ${sec.id} expected ${sec.expected}, got ${currentSrc}`);
      }
    }
    console.log('✓ PASS: Upward scrolling accurately restores poses.');

    // 4. Responsive Viewports Test
    const viewports = [
      { name: 'desktop_1440', width: 1440, height: 900, minH: 120, maxH: 175 },
      { name: 'laptop_1024', width: 1024, height: 768, minH: 120, maxH: 175 },
      { name: 'tablet_768', width: 768, height: 1024, minH: 75, maxH: 140 },
      { name: 'mobile_375', width: 375, height: 812, minH: 75, maxH: 110 },
      { name: 'mobile_320', width: 320, height: 568, minH: 70, maxH: 110 }
    ];

    console.log('\n[TEST 4] Testing responsive viewports & horizontal overflow...');
    for (const vp of viewports) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await sleep(300);

      const metrics = await page.evaluate(() => {
        const companion = document.querySelector('aside[role="presentation"]');
        const box = companion ? companion.getBoundingClientRect() : null;
        const scrollWidth = document.documentElement.scrollWidth;
        const clientWidth = document.documentElement.clientWidth;
        return {
          hasOverflow: scrollWidth > clientWidth,
          scrollWidth,
          clientWidth,
          companionHeight: box ? box.height : 0,
          companionBottom: box ? window.innerHeight - box.bottom : 0,
          companionRight: box ? window.innerWidth - box.right : 0
        };
      });

      console.log(`  Viewport ${vp.name.padEnd(14)}: Avatar Height=${metrics.companionHeight.toFixed(1)}px, Bottom=${metrics.companionBottom.toFixed(1)}px, Right=${metrics.companionRight.toFixed(1)}px, HasOverflow=${metrics.hasOverflow}`);

      if (metrics.hasOverflow) {
        throw new Error(`Horizontal overflow detected at viewport ${vp.name}: scrollWidth=${metrics.scrollWidth} > clientWidth=${metrics.clientWidth}`);
      }

      if (metrics.companionHeight < vp.minH || metrics.companionHeight > vp.maxH) {
        throw new Error(`Avatar height ${metrics.companionHeight}px out of bounds [${vp.minH}, ${vp.maxH}] on ${vp.name}`);
      }

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `viewport_${vp.name}.png`)
      });
    }
    console.log('✓ PASS: Responsive sizing and zero horizontal overflow across all 5 viewports.');

    // 5. Non-homepage Page Isolation Test
    console.log('\n[TEST 5] Testing non-homepage isolation (subpages /blog and /resume)...');
    await page.goto('http://localhost:3000/blog', { waitUntil: 'networkidle0' });
    const avatarOnBlog = await page.evaluate(() => {
      return !!document.querySelector('aside[role="presentation"]');
    });
    console.log('  Companion present on /blog?', avatarOnBlog);
    if (avatarOnBlog) {
      throw new Error('Avatar companion must NOT display on /blog subpage!');
    }

    await page.goto('http://localhost:3000/resume', { waitUntil: 'networkidle0' });
    const avatarOnResume = await page.evaluate(() => {
      return !!document.querySelector('aside[role="presentation"]');
    });
    console.log('  Companion present on /resume?', avatarOnResume);
    if (avatarOnResume) {
      throw new Error('Avatar companion must NOT display on /resume subpage!');
    }
    console.log('✓ PASS: Companion is strictly isolated to the homepage.');

    // 6. Console Error Check
    console.log('\n[TEST 6] Checking browser console logs...');
    if (consoleErrors.length > 0) {
      console.warn('Console errors detected:', consoleErrors);
      throw new Error(`Found ${consoleErrors.length} console errors during test.`);
    }
    console.log('✓ PASS: Zero console errors or unhandled exceptions.');

    console.log('\n======================================================');
    console.log('🎉 ALL AVATAR SYSTEM VERIFICATION TESTS PASSED 100%!');
    console.log('======================================================\n');
  } finally {
    await browser.close();
  }
})();
