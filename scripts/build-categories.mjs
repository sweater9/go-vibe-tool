/* Writes one real page per tool category: category/<slug>/index.html.
   Each page is the home page with the category view already filled in, so the tool list is in the HTML for search engines and works without
   JavaScript, and its own title, description, canonical and social tags. Run after changing tools or categories:  npm run build:categories
   `npm test` fails (tests/category-pages.mjs) when the saved pages no longer match the catalogue. */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://govibetool.com';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function describe(c) {
  return `${c.label}: ${c.blurb} ${c.count} free ${c.count === 1 ? 'tool' : 'tools'}. Most run entirely in your browser and your files are never uploaded.`;
}

export function pageFor(template, c, homeTitle) {
  const url = `${SITE}/category/${c.id}/`, desc = describe(c);
  let h = template;
  h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <base href="/">');
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(c.title)}</title>\n  <meta name="gvt-home-title" content="${esc(homeTitle)}">`);
  h = h.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`);
  h = h.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  h = h.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(c.title)}">`);
  h = h.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`);
  h = h.replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  h = h.replace('<div id="homeView">', '<div id="homeView" hidden>');
  h = h.replace('<div id="categoryView" hidden></div>', `<div id="categoryView">${c.html}</div>`);
  if (!h.includes(`<div id="categoryView">`) || !h.includes('<div id="homeView" hidden>')) throw new Error('home page markup changed: cannot build category pages');
  return h;
}

export async function readCatalogue() {
  const { chromium } = await import(process.env.PLAYWRIGHT_PACKAGE ? pathToFileURL(process.env.PLAYWRIGHT_PACKAGE).href : 'playwright');
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(() => window.GVTCategories);
    return await page.evaluate(() => ({ list: window.GVTCategories.list(), homeTitle: window.GVTCategories.homeTitle }));
  } finally { await browser?.close(); server.close(); } // close the server even when no browser is installed, or the process never exits
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const template = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const { list, homeTitle } = await readCatalogue();
  for (const c of list) {
    const dir = path.join(root, 'category', c.id); fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), pageFor(template, c, homeTitle));
    console.log('wrote category/' + c.id + '/index.html (' + c.count + ' tools)');
  }
  let sm = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  sm = sm.replace(/\s*<url><loc>https:\/\/govibetool\.com\/category\/[^<]*<\/loc>[^\n]*<\/url>/g, '');
  const today = new Date().toISOString().slice(0, 10);
  const rows = list.map(c => `  <url><loc>${SITE}/category/${c.id}/</loc><lastmod>${today}</lastmod><priority>0.7</priority></url>`).join('\n');
  sm = sm.replace('</urlset>', rows + '\n</urlset>');
  fs.writeFileSync(path.join(root, 'sitemap.xml'), sm);
}
