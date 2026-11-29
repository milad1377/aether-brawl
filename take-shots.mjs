// Aether Brawl — take the entry's screenshots with headless Chromium.
// Serves game/ on localhost, opens each view in shots.json, waits for
// window.__shotReady, and saves a JPEG into screenshots/.
// Playwright lives in the bf-shots node_modules next door; this script
// reaches it through a require rooted there and needs no install.
// Usage: node take-shots.mjs [port]

import { createServer } from 'node:http';
import { readFileSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire('/home/hatch/workspace/makefun-bounty/bf-shots/take-shots.mjs');
const { chromium } = require('playwright');

const entry = resolve(fileURLToPath(new URL('.', import.meta.url)));
const gameRoot = join(entry, 'game');
const shotsDir = join(entry, 'screenshots');
const shots = JSON.parse(readFileSync(join(entry, 'shots.json'), 'utf8'));
const port = Number(process.argv[2] || 8093);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

const server = createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400).end('bad request');
    return;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = resolve(join(gameRoot, normalize(pathname)));
  if (file !== gameRoot && !file.startsWith(gameRoot + sep)) {
    res.writeHead(403).end('forbidden');
    return;
  }
  try {
    if (!statSync(file).isFile()) throw new Error('not a file');
    res.writeHead(200, {
      'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream',
      'cache-control': 'no-store',
    });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((r) => server.listen(port, '127.0.0.1', r));
console.log(`game/ on http://localhost:${port}`);

mkdirSync(shotsDir, { recursive: true });
const browser = await chromium.launch({ args: ['--no-sandbox'] });
for (const shot of shots) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://localhost:${port}/${shot.query}`, {
    waitUntil: 'domcontentloaded',
    timeout: 20000,
  });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
  await page.waitForTimeout(300);
  const out = join(shotsDir, shot.name);
  await page.screenshot({ path: out, type: 'jpeg', quality: 80 });
  const size = statSync(out).size;
  console.log(
    `${shot.name}: ${size} bytes${size > 262144 ? '  OVER 256 KiB!' : ''}${errors.length ? '  ERRORS: ' + errors.join(' | ').slice(0, 300) : ''}`,
  );
  await page.close();
}
await browser.close();
server.close();
console.log('done');
