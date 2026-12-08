const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = path.join(__dirname, '..', 'avatar_hero_test_screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  console.log('--- STARTING BUG FIX VERIFICATION: HERO CONCEALMENT & AVATAR CARD REMOVAL ---');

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
    // TEST 1: Capabilities Section Header - Card Removal Verification
    // -------------------------------------------------------------
    await page.setViewport({ width: 1440, height: 900 });
    console.log('\n[TEST 1] Verifying complete removal of the avatar card from Capabilities section...');
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });
    await sleep(300);

    const cardCheck = await page.evaluate(() => {
      const capabilitiesSection = document.getElementById('capabilities');
      if (!capabilitiesSection) return { error: 'Capabilities section not found' };
      const text = capabilitiesSection.innerText;
      const html = capabilitiesSection.innerHTML;

      const hasExecutionModel = text.includes('Execution Model') || text.includes('EXECUTION MODEL');
      const hasOpportunityDelivery = text.includes('Opportunity → Delivery') || text.includes('Opportunity -> Delivery');
      const hasCompounding = text.includes('Compounding commercial leverage');
      const hasAvatarInHeader = Boolean(capabilitiesSection.querySelector('.flex-col.lg\\:flex-row img[src*="avatar"]'));

      return {
        hasExecutionModel,
        hasOpportunityDelivery,
        hasCompounding,
        hasAvatarInHeader
      };
    });

    console.log('  Card Removal Audit:', cardCheck);
    if (cardCheck.hasExecutionModel || cardCheck.hasOpportunityDelivery || cardCheck.hasCompounding || cardCheck.hasAvatarInHeader) {
      throw new Error(`Avatar card elements still found in Capabilities section! ${JSON.stringify(cardCheck)}`);
    }
    console.log('✓ PASS: Avatar card with "Execution Model" and "Opportunity → Delivery" is completely removed.');

    // -------------------------------------------------------------
    // TEST 2: Hero Section - Floating Avatar MUST BE HIDDEN
    // -------------------------------------------------------------
    console.log('\n[TEST 2] Verifying floating avatar is HIDDEN in the Hero section...');
    // Ensure at top of page
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(350);

    const heroAvatarState = await page.evaluate(() => {
      const aside = document.querySelector('aside[role="presentation"]');
      if (!aside) return { found: false };
      const style = window.getComputedStyle(aside);
      return {
        found: true,
        className: aside.className,
        opacity: style.opacity,
        visibility: style.visibility,
        pointerEvents: style.pointerEvents,
        display: style.display
      };
    });

    console.log('  Hero Section Floating Avatar State:', heroAvatarState);
    if (heroAvatarState.opacity !== '0' || heroAvatarState.visibility !== 'hidden') {
      throw new Error(`Floating avatar MUST be hidden in Hero section! Got opacity=${heroAvatarState.opacity}, visibility=${heroAvatarState.visibility}`);
    }
    console.log('✓ PASS: Floating avatar is strictly HIDDEN in the Hero section.');

    // Screenshot of hero section verifying no floating avatar card/sticker
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'hero_section_no_floating_avatar.png')
    });

    // -------------------------------------------------------------
    // TEST 3: Enter Capabilities (Section 2) - Floating Avatar REVEAL
    // -------------------------------------------------------------
    console.log('\n[TEST 3] Scrolling into Capabilities: Verifying avatar REVEALS with Growth pose...');
    await page.evaluate(() => {
      const el = document.getElementById('capabilities');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
    await sleep(400);

    const capabilitiesAvatarState = await page.evaluate(() => {
      const aside = document.querySelector('aside[role="presentation"]');
      if (!aside) return null;
      const img = aside.querySelector('img');
      const style = window.getComputedStyle(aside);
      const rect = aside.getBoundingClientRect();
      return {
        found: true,
        src: img ? img.getAttribute('src') : null,
        opacity: style.opacity,
        visibility: style.visibility,
        height: rect.height,
        bottom: window.innerHeight - rect.bottom,
        right: window.innerWidth - rect.right,
        position: style.position,
        className: aside.className
      };
    });

    console.log('  Capabilities Floating Avatar State:', capabilitiesAvatarState);
    if (!capabilitiesAvatarState.src.includes('avatar-growth.webp')) {
      throw new Error(`Expected avatar-growth.webp in Capabilities, got ${capabilitiesAvatarState.src}`);
    }
    if (capabilitiesAvatarState.opacity !== '1' || capabilitiesAvatarState.visibility !== 'visible') {
      throw new Error(`Avatar should be VISIBLE in Capabilities! Got opacity=${capabilitiesAvatarState.opacity}, visibility=${capabilitiesAvatarState.visibility}`);
    }
    if (capabilitiesAvatarState.position !== 'fixed') {
      throw new Error(`Expected position: fixed, got ${capabilitiesAvatarState.position}`);
    }
    console.log('✓ PASS: Floating avatar smoothly reveals in Capabilities with growth pose.');

    // Screenshot in Capabilities
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'capabilities_avatar_revealed.png')
    });

    // -------------------------------------------------------------
    // TEST 4: Scroll Down Through Remaining Sections
    // -------------------------------------------------------------
    console.log('\n[TEST 4] Scrolling through all remaining sections...');
    const sectionsToTest = [
      { id: 'tools', expected: 'avatar-laptop-thumbs-up.webp', label: '3. Tools' },
      { id: 'experience', expected: 'avatar-confident.webp', label: '4. Experience' },
      { id: 'education', expected: 'avatar-thinking.webp', label: '5. Education' },
      { id: 'work', expected: 'avatar-working.webp', label: '6. Work' },
      { id: 'blog', expected: 'avatar-point-up.webp', label: '7. Blog' },
      { id: 'contact', expected: 'avatar-lets-talk.webp', label: '8. Contact' },
      { id: 'footer', expected: 'avatar-thumbs-up.webp', label: '9. Footer' }
    ];

    for (const sec of sectionsToTest) {
      await page.evaluate((targetId) => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
      }, sec.id);

      await sleep(350);

      const pose = await page.evaluate(() => {
        const img = document.querySelector('aside[role="presentation"] img');
        const aside = document.querySelector('aside[role="presentation"]');
        const style = window.getComputedStyle(aside);
        return {
          src: img ? img.getAttribute('src') : null,
          opacity: style.opacity
        };
      });

      console.log(`  ${sec.label.padEnd(16)} -> Pose: ${pose.src}`);
      if (!pose.src || !pose.src.includes(sec.expected)) {
        throw new Error(`Section ${sec.id} expected ${sec.expected}, got ${pose.src}`);
      }
      if (pose.opacity !== '1') {
        throw new Error(`Avatar should be visible in ${sec.id}`);
      }
    }
    console.log('✓ PASS: All sections trigger designated unique poses.');

    // -------------------------------------------------------------
    // TEST 5: Scroll Back to Hero - Avatar HIDES Again
    // -------------------------------------------------------------
    console.log('\n[TEST 5] Scrolling back to Hero: Verifying avatar HIDES again...');
    await page.evaluate(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await sleep(400);

    const returnToHeroState = await page.evaluate(() => {
      const aside = document.querySelector('aside[role="presentation"]');
      const style = window.getComputedStyle(aside);
      return {
        opacity: style.opacity,
        visibility: style.visibility,
        className: aside.className
      };
    });

    console.log('  Return to Hero State:', returnToHeroState);
    if (returnToHeroState.opacity !== '0' || returnToHeroState.visibility !== 'hidden') {
      throw new Error(`Avatar MUST hide when scrolling back to Hero! Got opacity=${returnToHeroState.opacity}, visibility=${returnToHeroState.visibility}`);
    }
    console.log('✓ PASS: Avatar smoothly fades out and is hidden when returning to Hero section.');

    // -------------------------------------------------------------
    // TEST 6: Responsive Sizing Across 6 Viewports (1440, 1280, 1024, 768, 375, 320)
    // -------------------------------------------------------------
    console.log('\n[TEST 6] Testing responsive sizing & fixed coordinates across 6 viewports...');
    // Scroll to capabilities so avatar is visible
    await page.evaluate(() => {
      document.getElementById('capabilities').scrollIntoView({ behavior: 'instant', block: 'center' });
    });
    await sleep(350);

    const viewports = [
      { name: 'desktop_1440', w: 1440, h: 900, minH: 125, maxH: 155 },
      { name: 'desktop_1280', w: 1280, h: 800, minH: 125, maxH: 155 },
      { name: 'laptop_1024', w: 1024, h: 768, minH: 125, maxH: 155 },
      { name: 'tablet_768', w: 768, h: 1024, minH: 75, maxH: 98 },
      { name: 'mobile_375', w: 375, h: 812, minH: 75, maxH: 98 },
      { name: 'mobile_320', w: 320, h: 568, minH: 75, maxH: 98 }
    ];

    for (const vp of viewports) {
      await page.setViewport({ width: vp.w, height: vp.h });
      await sleep(250);

      const m = await page.evaluate(() => {
        const aside = document.querySelector('aside[role="presentation"]');
        const rect = aside.getBoundingClientRect();
        const sw = document.documentElement.scrollWidth;
        const cw = document.documentElement.clientWidth;
        return {
          h: rect.height,
          bottom: window.innerHeight - rect.bottom,
          right: window.innerWidth - rect.right,
          overflow: sw > cw
        };
      });

      console.log(`  ${vp.name.padEnd(14)}: Height=${m.h.toFixed(1)}px, Bottom=${m.bottom.toFixed(1)}px, Right=${m.right.toFixed(1)}px, Overflow=${m.overflow}`);
      if (m.overflow) throw new Error(`Horizontal overflow detected at ${vp.name}!`);
      if (m.h < vp.minH || m.h > vp.maxH) {
        throw new Error(`Height ${m.h}px out of bounds [${vp.minH}, ${vp.maxH}] on ${vp.name}`);
      }

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `responsive_${vp.name}.png`)
      });
    }
    console.log('✓ PASS: All viewports strictly within height specifications with zero overflow.');

    // -------------------------------------------------------------
    // TEST 7: Subpage Isolation & Console Errors
    // -------------------------------------------------------------
    console.log('\n[TEST 7] Testing subpage isolation and checking console errors...');
    await page.goto('http://localhost:3000/blog', { waitUntil: 'networkidle0' });
    const onBlog = await page.evaluate(() => !!document.querySelector('aside[role="presentation"]'));
    if (onBlog) throw new Error('Avatar should not be present on /blog');

    if (consoleErrors.length > 0) {
      throw new Error(`Console errors detected: ${JSON.stringify(consoleErrors)}`);
    }
    console.log('✓ PASS: Avatar strictly isolated to homepage. Zero console errors.');

    console.log('\n====================================================================');
    console.log('🎉 ALL BUG FIX & SECTION-AWARE AVATAR TESTS PASSED 100%!');
    console.log('====================================================================\n');
  } finally {
    await browser.close();
  }
})();
