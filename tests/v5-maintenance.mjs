import assert from 'node:assert/strict';
import fs from 'node:fs';
const home=fs.readFileSync('index.html','utf8');
const approved=`<span class="eyebrow">PRIVATE BY DESIGN · GOVIBETOOL</span>
      <h2 id="privacyTitle">Your Data.<br>Your Browser.<br><em>Your Control.</em></h2>
      <p>GoVibeTool is designed with your privacy in mind. Most tools run entirely in your browser, and your files are never uploaded. Tools that need the internet say so. Once the site has loaded, most tools also work without a connection, and no account is required.</p>
      <div class="hero-privacy-points" aria-label="GoVibeTool privacy benefits"><span>✓ Runs in your browser</span><span>✓ Works offline</span><span>✓ No account required</span></div>`;
assert.ok(home.includes(approved),'approved privacy block must remain byte-for-byte unchanged (headline element is h2 now that the hero owns the single h1)');
assert.equal((home.match(/<h1[ >]/g)||[]).length,1,'exactly one h1 per page');
assert.ok(!home.includes('</section>\\n'),'no literal section newline escape');
assert.match(home, /id="toolSearch" aria-label="Search tools by task or result"/);
console.log('V5 maintenance: approved privacy block, homepage escape, and search label PASS');
