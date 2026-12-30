import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const cityTimezones = require('city-timezones');

const tzCache = new Map();
function isValidTz(tz) {
  if (!tz || typeof tz !== 'string') return false;
  if (tzCache.has(tz)) return tzCache.get(tz);
  let ok = false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    ok = true;
  } catch {
    ok = false;
  }
  tzCache.set(tz, ok);
  return ok;
}

const rows = [];
for (const entry of cityTimezones.cityMapping) {
  if (!entry.city || !entry.country || !isValidTz(entry.timezone)) continue;
  const lat = Number(Number(entry.lat).toFixed(3));
  const lng = Number(Number(entry.lng).toFixed(3));
  if (Number.isNaN(lat) || Number.isNaN(lng)) continue;
  const pop = Math.max(0, Math.round(Number(entry.pop) || 0));
  rows.push([
    String(entry.city).trim(),
    String(entry.country).trim(),
    String(entry.timezone).trim(),
    lat,
    lng,
    pop,
  ]);
}

// Sort descending by population so prefix searches immediately yield highest-population matches
rows.sort((a, b) => b[5] - a[5]);

const outPath = path.join(process.cwd(), 'public', 'data', 'cities.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(rows));

const sizeKb = (Buffer.byteLength(JSON.stringify(rows)) / 1024).toFixed(1);
console.log(`Generated ${rows.length} world cities -> public/data/cities.json (${sizeKb} KB)`);
