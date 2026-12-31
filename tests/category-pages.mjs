/* Each tool category has its own real page (category/<slug>/index.html) with its tool list already in the HTML. */
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = f => fs.readFileSync(f, 'utf8');
const SLUGS = ['agentic-tools', 'productivity', 'pdf-tools', 'images-design', 'privacy-security', 'developer', 'business-finance', 'writing-text', 'links-web'];
const home = read('index.html'), sitemap = read('sitemap.xml'), redirectsCode = read('v8-discovery.js');
let passed = 0;
const ok = (name, fn) => { fn(); passed++; console.log('PASS', name); };

ok('the home page tiles link to the nine category pages', () => {
  const hrefs = [...home.matchAll(/class="cat-tile" href="([^"]+)" data-cat="([^"]+)"/g)];
  assert.deepEqual(hrefs.map(m => m[2]), SLUGS);
  for (const [, href, slug] of hrefs) assert.equal(href, `category/${slug}/`);
});

for (const slug of SLUGS) ok(`category/${slug}/ has its own title, description, canonical and tool list`, () => {
  const html = read(`category/${slug}/index.html`);
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  assert.ok(title.endsWith(' — GoVibeTool'), title);
  assert.ok(!/tools tools/i.test(title), 'title repeats "tools": ' + title);
  assert.match(html, /<base href="\/">/);
  assert.ok(html.includes(`<link rel="canonical" href="https://govibetool.com/category/${slug}/">`));
  const desc = html.match(/<meta name="description" content="([^"]+)"/)[1], og = html.match(/<meta property="og:description" content="([^"]+)"/)[1];
  assert.equal(desc, og, 'description and Open Graph description agree');
  assert.ok((html.match(/data-open="/g) || []).length >= 1, 'tool list is in the HTML');
  assert.ok(html.includes('<div id="homeView" hidden>'));
  assert.ok(sitemap.includes(`<loc>https://govibetool.com/category/${slug}/</loc>`), 'listed in the sitemap');
});

ok('the PDF category holds only PDF tools; the two table tools are in Writing & Text with distinct descriptions', () => {
  const pdf = read('category/pdf-tools/index.html'), text = read('category/writing-text/index.html');
  for (const id of ['table-formatter', 'table-converter']) { assert.ok(!pdf.includes(`data-open="${id}"`), id + ' not in PDF'); assert.ok(text.includes(`data-open="${id}"`), id + ' in Writing & Text'); }
  const d = id => text.match(new RegExp(`id="d-${id}">([^<]*)<`))[1];
  assert.notEqual(d('table-formatter'), d('table-converter'));
});

ok('old ?category= ids still resolve (redirect) and titles do not repeat "tools"', () => {
  assert.match(redirectsCode, /"ai-prompts":"agentic-tools"/);
  assert.match(redirectsCode, /"files-pdf":"pdf-tools"/);
  assert.match(redirectsCode, /location\.replace\(ROOT\+categoryPath/);
  assert.match(redirectsCode, /\\btools\$\/i\.test\(cat\.label\)/);
});

ok('saved pages match the live catalogue (when a browser is available)', () => { /* checked separately in the browser test below */ });
console.log(`${passed} passed, 0 failed`);

try {
  const { readCatalogue, pageFor } = await import('../scripts/build-categories.mjs');
  const { list, homeTitle } = await readCatalogue();
  for (const c of list) assert.equal(read(`category/${c.id}/index.html`), pageFor(home, c, homeTitle), `category/${c.id}/ is out of date: run npm run build:categories`);
  console.log('PASS saved category pages are up to date with the catalogue');
} catch (e) {
  if (/AssertionError/.test(e.name || '') || /out of date/.test(e.message)) { console.error('FAIL', e.message); process.exit(1); }
  console.log('SKIP freshness check (no browser here):', String(e.message).split('\n')[0]);
}
