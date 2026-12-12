/* Browser test for Private PDF Tools (merge, split, rotate, optimize) with real files.
   node tests/pdf-tools-browser.mjs [chromium|firefox|webkit]   env: PLAYWRIGHT_PACKAGE, SITE_ROOT (e.g. dist) */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { PDFDocument, StandardFonts } = require('../vendor/pdf-lib.min.js');
const pw = await import(process.env.PLAYWRIGHT_PACKAGE || 'playwright');
const engine = process.argv[2] || 'chromium';
const repo = fileURLToPath(new URL('../', import.meta.url));
const root = path.resolve(process.env.SITE_ROOT || repo) + '/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
  try { let f = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!f.startsWith(root.slice(0, -1))) throw 0;
    if ((await fs.stat(f)).isDirectory()) f = path.join(f, 'index.html');
    res.setHeader('Content-Type', TYPES[path.extname(f)] || 'application/octet-stream'); res.end(await fs.readFile(f)); } catch { res.statusCode = 404; res.end('nf'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/?tool=pdf-studio`;

async function make(n, label, meta) {
  const d = await PDFDocument.create(), f = await d.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= n; i++) d.addPage([300, 200]).drawText(`${label}${i}`, { x: 20, y: 100, size: 18, font: f });
  if (meta) { d.setTitle('Secret plan'); d.setAuthor('Jane Doe'); d.setCreator('Word'); d.setSubject('confidential'); d.setKeywords(['q3']); }
  return Buffer.from(await d.save());
}
const pdf = (name, buffer) => ({ name, mimeType: 'application/pdf', buffer });
const A = pdf('Plan A.pdf', await make(3, 'A')), B = pdf('b.pdf', await make(2, 'B')), M = pdf('meta.pdf', await make(2, 'M', true));
const FAKE = { name: 'fake.pdf', mimeType: 'application/pdf', buffer: Buffer.from('this is not a pdf') };
const EMPTY = { name: 'empty.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(0) };
const TXT = { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') };

const browser = await pw[engine].launch(engine === 'chromium' && process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
let failed = 0;
async function check(name, fn) {
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1100, height: 900 } }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  try { await page.goto(url); await page.waitForSelector('#pdfFiles'); await fn(page); assert.deepEqual(errs, [], 'no console errors'); console.log('PASS', name); }
  catch (e) { failed++; console.log('FAIL', name, '-', e.message.split('\n')[0]); } finally { await ctx.close(); }
}
const tab = (p, t) => p.click(`.tabs button:has-text("${t}")`);
const add = async (p, files) => { await p.setInputFiles('#pdfFiles', files); await p.waitForFunction(() => /^Ready\.|cannot be used|Only PDF|Skipped|could not load/.test(document.querySelector('#pdfStatus').textContent)); };
const status = p => p.textContent('#pdfStatus');
async function run(p) {
  await p.click('button:has-text("Process PDF locally")');
  await p.waitForFunction(() => /Ready to download|Could not|Choose|Remove|Type/.test(document.querySelector('#pdfStatus').textContent) && !/Processing/.test(document.querySelector('#pdfStatus').textContent));
}
async function download(p) { const [d] = await Promise.all([p.waitForEvent('download'), p.click('#pdfDownloadLink')]); const buf = await fs.readFile(await d.path()); return { name: d.suggestedFilename(), doc: await PDFDocument.load(buf, { updateMetadata: false }), size: buf.length }; }
const order = async p => (await p.$$eval('#pdfList .pdf-name strong', n => n.map(x => x.textContent)));

await check('selected files are listed with page counts and size', async p => {
  await add(p, [A, B]);
  assert.deepEqual(await order(p), ['Plan A.pdf', 'b.pdf']);
  const small = await p.$$eval('#pdfList small', n => n.map(x => x.textContent)); assert.match(small[0], /^3 pages · /); assert.match(small[1], /^2 pages · /);
});
await check('merge follows the on-screen order after moving a file, and names the download from the first file', async p => {
  await add(p, [A, B]);
  await p.click('[aria-label="Move b.pdf up"]'); assert.deepEqual(await order(p), ['b.pdf', 'Plan A.pdf']);
  await run(p); assert.match(await status(p), /Ready to download · 5 pages/);
  const r = await download(p); assert.equal(r.name, 'b-merged.pdf'); assert.equal(r.doc.getPageCount(), 5);
});
await check('merge can add files in two steps, remove one, and refuses a single file', async p => {
  await add(p, [A]); await add(p, [B]); assert.equal((await order(p)).length, 2);
  await p.click('[aria-label="Remove b.pdf"]'); assert.deepEqual(await order(p), ['Plan A.pdf']);
  await run(p); assert.match(await status(p), /at least two/); assert.equal(await p.getAttribute('#pdfDownloadLink', 'aria-disabled'), 'true');
});
await check('split keeps the pages asked for, supports 2- and tells the page count on a bad page', async p => {
  await tab(p, 'Split'); await add(p, [A]);
  await p.fill('#pdfRange', '2-'); await run(p); assert.match(await status(p), /2 pages/); const r = await download(p); assert.equal(r.doc.getPageCount(), 2); assert.equal(r.name, 'Plan A-pages.pdf');
  await p.fill('#pdfRange', '7'); await run(p); assert.match(await status(p), /Page 7 is not in this PDF, which has 3 pages/); assert.equal(await p.getAttribute('#pdfDownloadLink', 'aria-disabled'), 'true');
});
await check('rotate can turn only the pages listed', async p => {
  await tab(p, 'Rotate'); await add(p, [A]); await p.fill('#pdfRotatePages', '2'); await p.selectOption('#pdfRotation', '90'); await run(p);
  const r = await download(p); assert.deepEqual(r.doc.getPages().map(x => x.getRotation().angle), [0, 90, 0]); assert.equal(r.name, 'Plan A-rotated.pdf');
});
await check('rotate with the pages box blank turns every page', async p => {
  await tab(p, 'Rotate'); await add(p, [A]); await p.selectOption('#pdfRotation', '180'); await run(p);
  assert.deepEqual((await download(p)).doc.getPages().map(x => x.getRotation().angle), [180, 180, 180]);
});
await check('removing document info really removes title, author and subject', async p => {
  await tab(p, 'Optimize'); await add(p, [M]);
  await run(p); let r = await download(p); assert.equal(r.doc.getTitle(), 'Secret plan', 'kept by default');
  await p.check('#pdfStrip'); await run(p); r = await download(p);
  for (const k of ['getTitle', 'getAuthor', 'getSubject', 'getCreator', 'getProducer']) assert.ok(!r.doc[k](), k + ' should be empty, got ' + r.doc[k]());
  assert.deepEqual(r.doc.getKeywords() || '', ''); assert.equal(r.doc.getPageCount(), 2);
});
await check('the document-info option only shows for Rotate and Optimize', async p => {
  const vis = () => p.isVisible('#pdfStrip');
  assert.equal(await vis(), false); await tab(p, 'Split'); assert.equal(await vis(), false);
  await tab(p, 'Rotate'); assert.equal(await vis(), true); await tab(p, 'Optimize'); assert.equal(await vis(), true);
});
await check('optimize reports size honestly and never prints a negative percentage', async p => {
  await tab(p, 'Optimize'); await add(p, [A]); await run(p); const s = await status(p); assert.match(s, /Ready to download · 3 pages/); assert.doesNotMatch(s, /-\d+%/);
});
await check('bad files are named in plain words, marked, and block processing until removed', async p => {
  await add(p, [A, FAKE]);
  assert.match(await p.textContent('#pdfList .bad'), /fake\.pdf.*not a readable PDF/); assert.doesNotMatch(await p.textContent('#pdfList'), /offset|line:0/);
  assert.match(await status(p), /cannot be used/);
  await run(p); assert.match(await status(p), /Remove the file/);
  await p.click('[aria-label="Remove fake.pdf"]'); await add(p, [B]); await run(p); assert.match(await status(p), /Ready to download · 5 pages/);
});
await check('empty and non-PDF files are refused with a clear reason', async p => {
  await add(p, [EMPTY]); assert.match(await p.textContent('#pdfList .bad'), /empty \(0 bytes\)/);
  await add(p, [TXT]); assert.match(await status(p), /Only PDF files|Skipped non-PDF/); assert.equal((await order(p)).length, 1);
});
await check('single-file modes keep only one file and the page is usable at phone width', async p => {
  await p.setViewportSize({ width: 375, height: 700 });
  await tab(p, 'Split'); await add(p, [A]); await add(p, [B]); assert.deepEqual(await order(p), ['b.pdf']);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(over <= 0, 'horizontal overflow ' + over);
});
await check('a new download is cleared when the file list changes', async p => {
  await add(p, [A, B]); await run(p); assert.equal(await p.getAttribute('#pdfDownloadLink', 'aria-disabled'), null);
  await p.click('[aria-label="Remove b.pdf"]'); assert.equal(await p.getAttribute('#pdfDownloadLink', 'aria-disabled'), 'true');
});

await browser.close(); server.close();
console.log(failed ? `${failed} FAILED` : 'PDF tools browser: PASS');
process.exit(failed ? 1 : 0);
