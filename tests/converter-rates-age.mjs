/* Fails when the Everyday Converter's offline currency snapshot is older than MAX_DAYS.
   Not part of `npm test`, so an old snapshot never blocks unrelated work: run it before a release with  npm run test:rates-age */
import assert from 'node:assert/strict';
import fs from 'node:fs';
const MAX_DAYS = 45;
const src = fs.readFileSync('v2-tools.js', 'utf8');
const m = src.match(/const CONVERTER_RATES_DATE="(\d{4}-\d{2}-\d{2})"/);
assert.ok(m, 'v2-tools.js declares CONVERTER_RATES_DATE');
const age = Math.floor((Date.now() - Date.parse(m[1] + 'T00:00:00Z')) / 864e5);
const note = src.match(/Offline reference snapshot dated ([^.]+)\./);
assert.ok(note, 'the converter shows the snapshot date to visitors');
assert.ok(new Date(m[1] + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) === note[1], `the visible date (${note[1]}) matches CONVERTER_RATES_DATE (${m[1]})`);
if (age > MAX_DAYS) { console.error(`FAIL currency snapshot is ${age} days old (dated ${m[1]}); refresh the rates in v2-tools.js`); process.exit(1); }
console.log(`PASS currency snapshot is ${age} days old (dated ${m[1]}, limit ${MAX_DAYS})`);
