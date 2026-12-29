// Generates the data-driven parts of learn/index.html (the guided paths and the topic paths) from the
// Knowledge search index and learning-paths.mjs, so the Learn hub can never link to a guide that does not exist.
//   node scripts/build-learn.mjs          rewrite the generated blocks in learn/index.html
//   node scripts/build-learn.mjs --check  exit 1 if learn/index.html is out of date
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PATHS, LEVELS, LEVEL_DETAILS, TOPIC_GOALS, levelDetail } from '../knowledge/learning-paths.mjs';

const root = new URL('../', import.meta.url);
const read = p => fs.readFileSync(new URL(p, root), 'utf8');
const index = JSON.parse(read('knowledge/search-index.json'));
const byId = new Map(index.pages.map(p => [p.id, p]));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cap = s => s[0].toUpperCase() + s.slice(1);
const page = id => {
  const p = byId.get(id);
  if (!p) throw new Error(`learn hub: guide "${id}" is not in knowledge/search-index.json`);
  return p;
};

export function levelPaths() {
  return Object.keys(PATHS).map(topic => {
    const levels = LEVELS.map((level, i) => {
      const steps = PATHS[topic][level].map((id, n) => {
        const p = page(id);
        const href = `../${p.url}?${new URLSearchParams({ learn: topic, level })}`;
        return `<li data-id="${esc(id)}"><span class="lh-step-n" aria-hidden="true">${n + 1}</span><a href="${esc(href)}"><strong>${esc(p.title)}</strong><small>${esc(p.question)}</small></a></li>`;
      }).join('');
      return `<details class="lh-level" data-topic="${esc(topic)}" data-level="${level}"${i === 0 ? ' open' : ''}><summary><span class="lh-lv">${cap(level)}</span><span class="lh-count">${PATHS[topic][level].length} guides</span><span class="lh-prog" data-progress></span></summary><p class="lh-lvnote">${esc(levelDetail(topic, level))}</p><ol class="lh-steps">${steps}</ol></details>`;
    }).join('');
    const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `<article class="lh-path" id="path-${slug}" data-topic="${esc(topic)}"><h3>${esc(topic)}</h3><p class="lh-goal">${esc(TOPIC_GOALS[topic])}</p>${levels}</article>`;
  }).join('\n');
}

export function topicPaths() {
  return index.paths.map(path => {
    const steps = path.steps.map((id, n) => {
      const p = page(id);
      return `<li><span class="lh-step-n" aria-hidden="true">${n + 1}</span><a href="../${esc(p.url)}">${esc(p.title)}</a></li>`;
    }).join('');
    const first = page(path.steps[0]);
    return `<details class="lh-topic"><summary><strong>${esc(path.title)}</strong> <span>${esc(path.blurb)}</span><em>${path.steps.length} guides · start with ${esc(first.title)}</em></summary><ol class="lh-steps lh-steps-plain">${steps}</ol></details>`;
  }).join('\n');
}

const BLOCKS = { levels: levelPaths, topics: topicPaths };
export function render(html) {
  for (const [name, build] of Object.entries(BLOCKS)) {
    const re = new RegExp(`(<!-- learn:${name}:start -->)[\\s\\S]*?(<!-- learn:${name}:end -->)`);
    if (!re.test(html)) throw new Error(`learn/index.html is missing the learn:${name} markers`);
    html = html.replace(re, (_, a, b) => `${a}\n${build()}\n${b}`);
  }
  return html.replace(/<span data-guide-count>\d+<\/span>/g, `<span data-guide-count>${index.pages.length}</span>`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = new URL('learn/index.html', root);
  const current = fs.readFileSync(file, 'utf8');
  const next = render(current);
  if (process.argv.includes('--check')) {
    if (next !== current) { console.error('learn/index.html is out of date: run node scripts/build-learn.mjs'); process.exit(1); }
    console.log('learn hub generated blocks: up to date');
  } else {
    fs.writeFileSync(file, next);
    console.log(`learn/index.html updated (${index.pages.length} guides, ${Object.keys(PATHS).length} level paths, ${index.paths.length} topic paths)`);
  }
}
