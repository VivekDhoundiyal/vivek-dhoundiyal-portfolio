import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { geoContains } from 'd3-geo';
import { feature } from 'topojson-client';

const require = createRequire(import.meta.url);
const landAtlas = require('world-atlas/land-110m.json');

const landGeo = feature(landAtlas, landAtlas.objects.land);

const N = 11000;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));
const dots = [];

for (let i = 0; i < N; i += 1) {
  const y = 1 - (i / (N - 1)) * 2;
  const radius = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = goldenAngle * i;

  const latRad = Math.asin(y);
  const lngRad = Math.atan2(Math.sin(theta) * radius, Math.cos(theta) * radius);

  const lat = (latRad * 180) / Math.PI;
  const lng = (lngRad * 180) / Math.PI;

  // Exclude Antarctica bottom strip for a cleaner silhouette while preserving populated landmasses
  if (lat < -60) continue;

  if (geoContains(landGeo, [lng, lat])) {
    dots.push([Number(lat.toFixed(2)), Number(lng.toFixed(2))]);
  }
}

const outPath = path.join(process.cwd(), 'public', 'data', 'land.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(dots));

console.log(`Generated ${dots.length} globe land dots from ${N} Fibonacci sphere points -> public/data/land.json`);
