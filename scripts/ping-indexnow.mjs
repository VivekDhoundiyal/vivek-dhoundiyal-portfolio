import fs from 'node:fs';
import path from 'node:path';

const SITE_HOST = 'vivekdhoundiyal.online';
const INDEXNOW_KEY = 'c8e4b2d9a1f7463e9b5c20d4a8e7f123';
const KEY_LOCATION = `https://${SITE_HOST}/${INDEXNOW_KEY}.txt`;
const SITEMAP_PATH = path.resolve('dist/sitemap-0.xml');
const LIVE = process.argv.includes('--live');

if (!fs.existsSync(SITEMAP_PATH)) {
  console.error('Sitemap not found at dist/sitemap-0.xml. Run npm run build first.');
  process.exit(1);
}

const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g)).map((m) => m[1]);

if (urls.length === 0) {
  console.log('No URLs found in sitemap.');
  process.exit(0);
}

const payload = {
  host: SITE_HOST,
  key: INDEXNOW_KEY,
  keyLocation: KEY_LOCATION,
  urlList: urls,
};

if (!LIVE) {
  console.log(`IndexNow dry-run ready for ${urls.length} URL(s). Key file: ${KEY_LOCATION}`);
  console.log('Run "node scripts/ping-indexnow.mjs --live" after deploying to production.');
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

console.log(`IndexNow submission status: ${res.status} (${urls.length} URLs)`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
