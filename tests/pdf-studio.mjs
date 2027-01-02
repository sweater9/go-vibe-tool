import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const dir='../tools/pdf-editor/';
const html=fs.readFileSync(new URL(dir+'index.html',import.meta.url),'utf8');
const register=fs.readFileSync(new URL(dir+'register.js',import.meta.url),'utf8');
const assetFiles=fs.readdirSync(new URL(dir+'assets/',import.meta.url));
const js=fs.readFileSync(new URL(dir+'assets/'+assetFiles.find(f=>/^index-.*\.js$/.test(f)),import.meta.url),'utf8');
test('PDF Editor is a self-contained build: same-origin only, strict CSP, worker shipped alongside',()=>{
 assert.match(html,/connect-src 'self' blob:/); assert.match(html,/script-src 'self'/); assert.doesNotMatch(html,/<iframe\b/i);
 assert.doesNotMatch(html,/<script(?![^>]*\bsrc=)[^>]*>/i,'no inline scripts');
 assert.doesNotMatch(html,/https?:\/\/(?!govibetool\.com)/,'the page loads nothing from other origins');
 for(const f of assetFiles) assert.ok(html.includes(f)||/^pdf\.worker/.test(f),f+' is referenced');
 assert.ok(assetFiles.some(f=>/^pdf\.worker\.min-.*\.mjs$/.test(f)),'PDF.js worker is bundled locally');
 assert.match(js,/pdf\.worker\.min-[\w-]+\.mjs/,'the bundle points at the local worker');
});
test('PDF Editor exposes the workspace shell: open, export, thumbnails, signatures and page tools',()=>{
 for(const id of ['btn-open','btn-export','btn-merge','btn-split','thumb-list','pdf-canvas','signature-dialog','split-dialog','file-open','file-merge']) assert.match(html,new RegExp('id="'+id+'"'),id);
 assert.match(html,/aria-live="polite"/);
});
test('PDF Editor discovery adds one tile next to Private PDF Tools and opens its own page',()=>{
 assert.match(register,/"pdf-editor", "PDF & Tables", "PDF Editor"/); assert.match(register,/tools\/pdf-editor\//); assert.match(register,/findIndex\(\(t\) => t\[0\] === "pdf-studio"\)/);
 assert.doesNotMatch(register,/innerHTML|iframe/);
 const index=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8'),sw=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');
 assert.match(index,/tools\/pdf-editor\/register\.js/); assert.match(sw,/\.\/tools\/pdf-editor\/register\.js/);
 const legacy=fs.readFileSync(new URL('../tools/pdf-studio/index.html',import.meta.url),'utf8'); assert.match(legacy,/url=\.\.\/pdf-editor\//,'the old PDF Studio URL must forward to the editor');
});

test('Screenshot Beautifier uses dedicated UI with CSP-compliant embedded styling',()=>{
 const html=fs.readFileSync(new URL('../tools/v9-media/index.html',import.meta.url),'utf8');
 const media=fs.readFileSync(new URL('../tools/v9-media/media.js',import.meta.url),'utf8');
 const styles=fs.readFileSync(new URL('../tools/v9-media/media.css',import.meta.url),'utf8');
 assert.doesNotMatch(html,/<script(?![^>]*src=)[^>]*>/i);
 assert.doesNotMatch(html,/<style[\\s>]/i);
 assert.match(media,/classList\.add\("beautifier"\)/);
 assert.match(media,/beautifier-preview/);
 assert.match(media,/Generate preview &amp; PNG/);
 assert.match(styles,/body\.beautifier #nav/);
 assert.match(styles,/body\.embedded main/);
});
test('Arcade game launch actions use the primary theme colour',()=>{
 const arcade=fs.readFileSync(new URL('../play/vibe-arcade/index.html',import.meta.url),'utf8');
 assert.match(arcade,/\.gcard > \.btn, \.list \[data-act="level"\]/);
 assert.match(arcade,/background: var\(--thread\); color: var\(--on-thread\)/);
});

test('Existing Private PDF Tools exposes a reliable download state',()=>{
 const legacy=fs.readFileSync(new URL('../v2-tools.js',import.meta.url),'utf8');
 assert.match(legacy,/id="pdfDownloadArea" class="actions"/);
 assert.match(legacy,/id="pdfDownloadLink" class="btn alt" aria-disabled="true"/);
 assert.match(legacy,/onchange="pdfAddFiles\(this\.files\)/); assert.match(legacy,/async function pdfAddFiles[\s\S]{0,80}pdfClearDownload\(\)/); // choosing files clears any old download
 assert.match(legacy,/link\.removeAttribute\("aria-disabled"\)/);
 assert.match(legacy,/link\.href=pdfResultUrl/);
 assert.match(legacy,/link\.download=name/);
 assert.match(legacy,/URL\.revokeObjectURL\(pdfResultUrl\)/);
});
