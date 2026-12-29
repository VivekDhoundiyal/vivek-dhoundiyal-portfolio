import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SCAN_DIRS = ['src', 'content-plan'];
const IGNORE_FILES = new Set([path.join('src', 'lib', 'markers.ts')]);
const MARKER_RE = /\[(ADD|MY STORY):\s*[^\]]+\]/g;
const STRICT = process.argv.includes('--strict');
const JSON_OUT = process.argv.includes('--json');

const results = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (/\.(astro|ts|tsx|js|jsx|mjs|mdx|md|json|css)$/.test(entry.name)) {
      const rel = path.relative(ROOT, full);
      if (IGNORE_FILES.has(rel)) continue;
      const text = fs.readFileSync(full, 'utf8');
      const lines = text.split(/\r?\n/);
      lines.forEach((line, idx) => {
        let match;
        MARKER_RE.lastIndex = 0;
        while ((match = MARKER_RE.exec(line)) !== null) {
          results.push({
            file: rel.replace(/\\/g, '/'),
            line: idx + 1,
            kind: match[1],
            marker: match[0],
          });
        }
      });
    }
  }
}

for (const dir of SCAN_DIRS) walk(path.join(ROOT, dir));

if (JSON_OUT) {
  console.log(JSON.stringify(results, null, 2));
} else if (results.length === 0) {
  console.log('✓ Zero [ADD] or [MY STORY] markers remaining.');
} else {
  console.log(`Found ${results.length} unresolved [ADD]/[MY STORY] marker(s):`);
  for (const item of results) {
    console.log(`  ${item.file}:${item.line}  ${item.marker}`);
  }
}

if (STRICT && results.length > 0) {
  process.exit(1);
}
