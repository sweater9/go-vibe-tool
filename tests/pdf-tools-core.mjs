import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const C = createRequire(import.meta.url)('../tools/pdf-tools/pdf-core.js');

test('page ranges: lists, ranges, open ends, order kept, repeats dropped', () => {
  assert.deepEqual(C.parsePageRanges('1-3,5', 6), [0, 1, 2, 4]);
  assert.deepEqual(C.parsePageRanges('3,1', 6), [2, 0]);
  assert.deepEqual(C.parsePageRanges(' 2 - 4 , 3 ', 6), [1, 2, 3]);
  assert.deepEqual(C.parsePageRanges('5-', 7), [4, 5, 6]);
  assert.deepEqual(C.parsePageRanges('2,2,2', 3), [1]);
  assert.deepEqual(C.parsePageRanges('', 3, true), [0, 1, 2]);
});
test('page ranges: every error says what is wrong and how many pages there are', () => {
  assert.throws(() => C.parsePageRanges('', 3), /3 pages/);
  assert.throws(() => C.parsePageRanges('4', 3), /Page 4 is not in this PDF, which has 3 pages/);
  assert.throws(() => C.parsePageRanges('2-9', 3), /Page 9 is not in this PDF/);
  assert.throws(() => C.parsePageRanges('0', 3), /start at 1/);
  assert.throws(() => C.parsePageRanges('5-2', 6), /runs backwards/);
  assert.throws(() => C.parsePageRanges('a', 3), /not a page or range/);
  assert.throws(() => C.parsePageRanges('1--2', 3), /not a page or range/);
  assert.throws(() => C.parsePageRanges('2', 1), /which has 1 page\./);
});
test('output names come from the first file and are safe to save', () => {
  assert.equal(C.outputName('My report.pdf', 'rotated'), 'My report-rotated.pdf');
  assert.equal(C.outputName('a/b\\c:d*?.PDF', 'merged'), 'abcd-merged.pdf');
  assert.equal(C.outputName('..hidden.pdf', 'pages'), 'hidden-pages.pdf');
  assert.equal(C.outputName('', 'optimized'), 'document-optimized.pdf');
  assert.equal(C.outputName('Étude 2024.pdf', 'pages'), 'Étude 2024-pages.pdf');
  assert.ok(C.outputName('x'.repeat(300) + '.pdf', 'merged').length < 100);
});
test('library errors become plain language and never leak parser offsets', () => {
  const enc = C.friendlyError(new Error('Input document to `PDFDocument.load` is encrypted. You can use ...'), 'a.pdf');
  assert.match(enc, /a\.pdf.*password-protected/);
  const bad = C.friendlyError(new Error('Failed to parse PDF document (line:0 col:34 offset=17): No PDF header found'), 'x.pdf');
  assert.match(bad, /not a readable PDF/); assert.doesNotMatch(bad, /offset|line:0/);
  assert.match(C.friendlyError(new Error('empty'), 'e.pdf'), /empty \(0 bytes\)/);
});
test('size wording is honest about Optimize', () => {
  assert.equal(C.formatSize(512), '512 B'); assert.equal(C.formatSize(2048), '2.0 KB'); assert.equal(C.formatSize(5 * 1048576), '5.00 MB');
  assert.match(C.sizeChangeText(1000, 600), /^Smaller by 40%/);
  assert.match(C.sizeChangeText(1000, 1000), /^Same size/);
  const worse = C.sizeChangeText(1000, 1100); assert.match(worse, /^Not smaller/); assert.doesNotMatch(worse, /-\d+%/);
});
