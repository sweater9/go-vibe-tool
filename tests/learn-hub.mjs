// Learn hub: the page must stay in step with the Knowledge section, the tools and the labs it links to.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { render } from '../scripts/build-learn.mjs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const exists = p => fs.existsSync(new URL('../' + p, import.meta.url));
const html = read('learn/index.html');

assert.equal(render(html), html, 'learn/index.html generated blocks are stale: run node scripts/build-learn.mjs');
for (const m of ['Python', 'JavaScript', 'React', 'Node.js', 'SQL', 'Regex', 'Git &amp; GitHub', 'APIs &amp; OAuth']) assert.ok(html.includes(m), 'missing topic ' + m);
assert.ok(!/coming soon/i.test(html), 'Learn must not say Coming Soon');

const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
assert.equal(new Set(ids).size, ids.length, 'duplicate ids on the Learn page');

const hrefs = [...html.matchAll(/href="([^"#]+)(?:#[^"]*)?"/g)].map(m => m[1].replace(/&amp;/g, '&'));
let guides = 0, labs = 0, tools = 0;
const toolSource = ['tools.js', 'v2-tools.js', 'v21-tools.js', 'v6-tools.js', 'v8-developer-tools.js', 'v9-agent1-tools.js', 'v8-discovery.js', 'discovery.js']
  .filter(exists).map(read).join('\n');
for (const href of new Set(hrefs)) {
  if (/^https?:/.test(href)) continue;
  const [file, query] = href.split('?');
  if (file === '../' && query?.startsWith('tool=')) {
    const id = new URLSearchParams(query).get('tool');
    assert.ok(toolSource.includes(`"${id}"`), `unknown tool id ${id}`); tools++; continue;
  }
  const target = file.startsWith('../') ? file.slice(3) : 'learn/' + file;
  const path = target === '' || target.endsWith('/') ? target + 'index.html' : target;
  assert.ok(exists(path), `broken link ${href}`);
  if (path.startsWith('knowledge/')) guides++; else if (path.startsWith('labs/')) labs++;
}
assert.ok(guides >= 60, `expected the hub to link many guides, found ${guides}`);
assert.ok(tools >= 7 && labs >= 6, 'hub should link tools and every lab');

const sw = read('sw.js');
for (const f of ['./learn/index.html', './learn/learn.css', './learn/learn.js']) assert.ok(sw.includes(`"${f}"`), `${f} missing from the service worker precache`);
console.log(`Learn hub: PASS (${guides} guide links, ${tools} tool links, ${labs} lab links)`);
