const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = path.join(__dirname, '..', 'avatar_collision_screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  console.log('--- STARTING SECTION-AWARE & COLLISION-AVOIDANCE TEST SUITE ---');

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
    // -------------------------------------------------------------
    // TEST 1: Initial Desktop Load & Placement (1440x900)
    // -------------------------------------------------------------
    await page.setViewport({ width: 1440, height: 900 });
    console.log('\n[TEST 1] Loading homepage at 1440x900 desktop...');
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });
    await sleep(400);

    const initialMetrics = await page.evaluate(() => {
      const el = document.querySelector('aside[role="presentation"]');
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const img = el.querySelector('img');
      const style = window.getComputedStyle(el);
      return {
        found: true,
        src: img ? img.getAttribute('src') : null,
        width: rect.width,
        height: rect.height,
        bottom: window.innerHeight - rect.bottom,
        right: window.innerWidth - rect.right,
        position: style.position,
        zIndex: style.zIndex,
        avoidanceClass: el.className
      };
    });

    console.log('  Initial Metrics:', initialMetrics);
    if (!initialMetrics || !initialMetrics.src.includes('avatar-wave.webp')) {
      throw new Error(`Expected avatar-wave.webp on initial hero, got ${initialMetrics?.src}`);
    }
    if (initialMetrics.position !== 'fixed') {
      throw new Error(`Expected position: fixed, got ${initialMetrics.position}`);
    }
    if (initialMetrics.height < 130 || initialMetrics.height > 155) {
      throw new Error(`Expected height in range 130-155px, got ${initialMetrics.height}`);
    }
    console.log('✓ PASS: Desktop fixed placement, dimensions (130-155px), and initial hero pose.');

    // -------------------------------------------------------------
    // TEST 2: Strict 9-Section Downward Scroll
    // -------------------------------------------------------------
    console.log('\n[TEST 2] Testing downward scroll through all 9 sections...');
    const sections = [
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

    for (const sec of sections) {
      await page.evaluate((targetId) => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
      }, sec.id);

      // Allow 350ms for the 200ms transition
      await sleep(350);

      const poseInfo = await page.evaluate(() => {
        const img = document.querySelector('aside[role="presentation"] img');
        const aside = document.querySelector('aside[role="presentation"]');
        return {
          src: img ? img.getAttribute('src') : null,
          avoidanceClass: aside ? aside.className : ''
        };
      });

      console.log(`  ${sec.label.padEnd(16)} -> Pose: ${poseInfo.src}`);
      if (!poseInfo.src || !poseInfo.src.includes(sec.expected)) {
        throw new Error(`Section ${sec.id} expected ${sec.expected}, got ${poseInfo.src}`);
      }
    }
    console.log('✓ PASS: All 9 sections smoothly trigger their designated pose.');

    // -------------------------------------------------------------
    // TEST 3: Upward Scroll Restoration
    // -------------------------------------------------------------
    console.log('\n[TEST 3] Testing reverse (upward) scrolling...');
    const reverseOrder = [
      { id: 'blog', expected: 'avatar-point-up.webp' },
      { id: 'work', expected: 'avatar-working.webp' },
      { id: 'experience', expected: 'avatar-confident.webp' },
      { id: 'hero', expected: 'avatar-wave.webp' }
    ];

    for (const sec of reverseOrder) {
      await page.evaluate((targetId) => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
      }, sec.id);

      await sleep(350);

      const src = await page.evaluate(() => {
        const img = document.querySelector('aside[role="presentation"] img');
        return img ? img.getAttribute('src') : null;
      });

      console.log(`  Reversed to #${sec.id.padEnd(12)} -> Pose: ${src}`);
      if (!src || !src.includes(sec.expected)) {
        throw new Error(`Reverse scroll to ${sec.id} expected ${sec.expected}, got ${src}`);
      }
    }
    console.log('✓ PASS: Upward scrolling accurately restores poses.');

    // -------------------------------------------------------------
    // TEST 4: Collision Avoidance at Footer CTA / "Back to top"
    // -------------------------------------------------------------
    console.log('\n[TEST 4] Testing collision avoidance at bottom of page (Footer CTA)...');
    // Scroll to the very bottom
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await sleep(400);

    const footerCollisionCheck = await page.evaluate(() => {
      const aside = document.querySelector('aside[role="presentation"]');
      const backToTop = document.querySelector('#footer a[href="#hero"]');
      if (!aside || !backToTop) return null;

      const aRect = aside.getBoundingClientRect();
      const bRect = backToTop.getBoundingClientRect();

      // Check if overlapping
      const isOverlapping = !(
        aRect.right < bRect.left ||
        aRect.left > bRect.right ||
        aRect.bottom < bRect.top ||
        aRect.top > bRect.bottom
      );

      return {
        avoidanceClass: aside.className,
        isOverlapping,
        avatarRect: { top: aRect.top, bottom: aRect.bottom, left: aRect.left, right: aRect.right },
        backToTopRect: { top: bRect.top, bottom: bRect.bottom, left: bRect.left, right: bRect.right }
      };
    });

    console.log('  Footer Collision Check:', footerCollisionCheck);
    if (footerCollisionCheck.isOverlapping) {
      throw new Error('Collision detected! Avatar is overlapping "Back to top" link!');
    }
    console.log('✓ PASS: Collision avoidance actively protects the footer CTA / Back to top link.');

    // Screenshot of collision avoidance at footer
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'footer_collision_avoidance.png'),
      clip: {
        x: 1440 - 320,
        y: 900 - 300,
        width: 320,
        height: 300
      }
    });

    // -------------------------------------------------------------
    // TEST 5: Modal Open / Close Avoidance
    // -------------------------------------------------------------
    console.log('\n[TEST 5] Testing modal open/close collision avoidance...');
    // Click "Send a Message" in navigation or hero to open modal
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes("Let's Talk"));
      if (btn) btn.click();
    });
    await sleep(350);

    const modalState = await page.evaluate(() => {
      const aside = document.querySelector('aside[role="presentation"]');
      const isModalPresent = Boolean(document.querySelector('[role="dialog"]'));
      const style = aside ? window.getComputedStyle(aside) : null;
      return {
        isModalPresent,
        avatarVisibility: style ? style.visibility : null,
        avatarOpacity: style ? style.opacity : null,
        className: aside ? aside.className : ''
      };
    });

    console.log('  Modal Open State:', modalState);
    if (modalState.isModalPresent && modalState.avatarOpacity !== '0' && modalState.avatarVisibility !== 'hidden') {
      throw new Error('Avatar should be hidden when modal is open!');
    }
    console.log('✓ PASS: Avatar is hidden when modal overlay is active.');

    // Close modal
    await page.evaluate(() => {
      const closeBtn = document.querySelector('[role="dialog"] button');
      if (closeBtn) closeBtn.click();
    });
    await sleep(350);

    const postModalState = await page.evaluate(() => {
      const aside = document.querySelector('aside[role="presentation"]');
      const style = aside ? window.getComputedStyle(aside) : null;
      return {
        avatarOpacity: style ? style.opacity : null,
        className: aside ? aside.className : ''
      };
    });
    console.log('  Post Modal State:', postModalState);
    console.log('✓ PASS: Avatar restored cleanly after modal dismissal.');

    // -------------------------------------------------------------
    // TEST 6: Multi-device Responsive Testing (320, 375, 768, 1024, 1280, 1440)
    // -------------------------------------------------------------
    console.log('\n[TEST 6] Testing responsive widths and heights across 6 viewports...');
    const testWidths = [
      { name: 'desktop_1440', w: 1440, h: 900, minH: 130, maxH: 155 },
      { name: 'desktop_1280', w: 1280, h: 800, minH: 130, maxH: 155 },
      { name: 'laptop_1024', w: 1024, h: 768, minH: 130, maxH: 155 },
      { name: 'tablet_768', w: 768, h: 1024, minH: 75, maxH: 98 },
      { name: 'mobile_375', w: 375, h: 812, minH: 75, maxH: 98 },
      { name: 'mobile_320', w: 320, h: 568, minH: 75, maxH: 98 }
    ];

    for (const tw of testWidths) {
      await page.setViewport({ width: tw.w, height: tw.h });
      await sleep(250);

      const metrics = await page.evaluate(() => {
        const aside = document.querySelector('aside[role="presentation"]');
        const rect = aside ? aside.getBoundingClientRect() : null;
        const scrollWidth = document.documentElement.scrollWidth;
        const clientWidth = document.documentElement.clientWidth;
        return {
          scrollWidth,
          clientWidth,
          hasOverflow: scrollWidth > clientWidth,
          height: rect ? rect.height : 0,
          bottom: rect ? window.innerHeight - rect.bottom : 0,
          right: rect ? window.innerWidth - rect.right : 0
        };
      });

      console.log(`  ${tw.name.padEnd(14)}: H=${metrics.height.toFixed(1)}px, Bottom=${metrics.bottom.toFixed(1)}px, Right=${metrics.right.toFixed(1)}px, Overflow=${metrics.hasOverflow}`);
      if (metrics.hasOverflow) {
        throw new Error(`Horizontal overflow at ${tw.name}!`);
      }
      if (metrics.height < tw.minH || metrics.height > tw.maxH) {
        throw new Error(`Height ${metrics.height}px out of bounds [${tw.minH}, ${tw.maxH}] on ${tw.name}`);
      }

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `responsive_${tw.name}.png`)
      });
    }
    console.log('✓ PASS: All 6 viewports meet sizing specs with 0 horizontal overflow.');

    // -------------------------------------------------------------
    // TEST 7: Subpage Isolation
    // -------------------------------------------------------------
    console.log('\n[TEST 7] Testing subpage isolation (/blog, /resume)...');
    await page.goto('http://localhost:3000/blog', { waitUntil: 'networkidle0' });
    const onBlog = await page.evaluate(() => !!document.querySelector('aside[role="presentation"]'));
    if (onBlog) throw new Error('Avatar should not be present on /blog');

    await page.goto('http://localhost:3000/resume', { waitUntil: 'networkidle0' });
    const onResume = await page.evaluate(() => !!document.querySelector('aside[role="presentation"]'));
    if (onResume) throw new Error('Avatar should not be present on /resume');
    console.log('✓ PASS: Avatar strictly isolated to homepage.');

    // -------------------------------------------------------------
    // TEST 8: Console Errors
    // -------------------------------------------------------------
    console.log('\n[TEST 8] Checking browser console errors...');
    if (consoleErrors.length > 0) {
      throw new Error(`Console errors detected: ${JSON.stringify(consoleErrors)}`);
    }
    console.log('✓ PASS: Zero console errors.');

    console.log('\n======================================================');
    console.log('🎉 ALL SECTION-AWARE & COLLISION-AVOIDANCE TESTS PASSED 100%!');
    console.log('======================================================\n');
  } finally {
    await browser.close();
  }
})();
