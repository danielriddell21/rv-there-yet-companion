// The site as it goes live, opened from a folder like GitHub Pages has it.
// Run: npm run build && npm run test:page
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright';
import { fakeSave } from './fake-save.mjs';

const BASE = '/rv-there-yet-companion/', DIST = path.resolve(import.meta.dirname, '../dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
// every address the site has, and its file. Anything else is a 404
const files = new Map(fs.readdirSync(DIST, { recursive: true, withFileTypes: true }).filter(f => f.isFile())
  .map(f => path.join(f.parentPath, f.name)).map(f => [BASE + path.relative(DIST, f).replaceAll(path.sep, '/'), f]));
files.set(BASE, path.join(DIST, 'index.html'));
const server = http.createServer((q, r) => {
  const file = files.get(q.url);
  if (!file) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' }).end(fs.readFileSync(file));
});
await new Promise(ok => { server.listen(0, '127.0.0.1', ok); });
const url = `http://127.0.0.1:${server.address().port}${BASE}`;
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
test.after(async () => {
  await browser.close();
  server.close();
});

async function open(t, stored = {}) {
  const context = await browser.newContext(), page = await context.newPage(), wrong = [], fetched = [];
  page.setDefaultTimeout(10000);
  page.on('pageerror', e => wrong.push(e.message));
  page.on('response', r => r.status() >= 400 && r.url().startsWith(url) && wrong.push(r.url()));
  page.on('request', r => fetched.push(r.url()));
  await page.route('https://fonts.googleapis.com/**', r => r.abort());
  await page.addInitScript(s => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); }, stored);
  await page.goto(url);
  await page.locator('.item').first().waitFor();
  t.after(async () => {
    assert.deepEqual(wrong, []);
    await context.close();
  });
  return { page, fetched };
}
const status = page => page.locator('.status').textContent();

test('a save loads, and the filters work on it', async t => {
  const { page } = await open(t);
  assert.equal(await status(page), 'No save loaded yet.');
  await page.setInputFiles('input[type=file]', { name: 'x.sav', mimeType: '', buffer: Buffer.from('not a save') });
  await page.locator('.status.err').waitFor();
  const buffer = fakeSave(['SM_Hat_Beanie', 'SM_Hat_Beret'], { 'Level.Mabutts': 9 });
  await page.setInputFiles('input[type=file]', { name: 'PlayerProgression--1.sav', mimeType: '', buffer });
  await page.locator('.status.ok').waitFor();
  assert.match(await status(page), /^PlayerProgression--1\.sav loaded: 2 of \d+ collectibles found\.$/);
  await page.getByRole('button', { name: 'Found', exact: true }).click();
  assert.deepEqual(await page.locator('.item .open').allTextContents(), ['Beret', 'Beanie']);
});
test('a save loaded on the old page is still there', async t => {
  const { page } = await open(t, {
    'rv-last': { tokens: ['SM_Hat_Beanie', 'Level.SnowLevel'], cps: { 'Level.SnowLevel': 3 }, file: 'old.sav' },
    'rv-prefs2': { map: 'snow', type: 'hat', show: 'all' },
  });
  assert.match(await status(page), /^old\.sav loaded: 1 of/);
  assert.equal(await page.getByRole('tab', { selected: true }).locator('.n').textContent(), 'Mt. Yurbuttsk');
  assert.equal(await page.getByRole('button', { name: 'Hats' }).getAttribute('aria-pressed'), 'true');
});
test('a stop picked with the keyboard keeps the focus and sets the download', async t => {
  const { page } = await open(t);
  const stop = page.locator('.node').nth(5);
  await stop.focus();
  await page.keyboard.press('Enter');
  assert.equal(await stop.getAttribute('aria-pressed'), 'true');
  assert.ok(await stop.evaluate(e => e === document.activeElement));
  assert.equal(await page.locator('.dl').getAttribute('href'), 'saves/MV-CP05.zip');
});
test('every download is on the site', async () => {
  for (const [code, last] of [['MV', 17], ['YB', 14], ['SB', 22]]) {
    for (const end of ['all', ...Array.from({ length: last + 1 }, (_, n) => 'CP' + String(n).padStart(2, '0'))]) {
      assert.ok(fs.existsSync(path.join(DIST, 'saves', `${code}-${end}.zip`)), `${code}-${end}`);
    }
  }
});
test('an item opens with its model, keeps the focus inside, and gives it back', async t => {
  const { page, fetched } = await open(t);
  assert.ok(!fetched.some(u => /models|viewer/.test(u)), 'the models wait until one is needed');
  await page.getByRole('button', { name: 'Trucker Cap' }).click();
  await page.locator('.viewer canvas').waitFor();
  assert.equal(await page.locator('.spot').count(), 6);
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('dialog')));
  }
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Trucker Cap');
  assert.equal(await page.evaluate(() => document.body.style.overflow), '');
});
