// Learn hub: shows progress from the Knowledge learning paths. Read-only: marking a guide as done happens on the
// guide itself. Everything stays on this device. If storage is blocked the page simply shows no progress.
import { PATHS } from '../knowledge/learning-paths.mjs';
import { createProgressStore, pathProgress, STORAGE_KEY } from '../knowledge/learning-progress.mjs';

let storage;
try { storage = window.localStorage; storage.getItem(STORAGE_KEY); } catch { storage = null; }

function render() {
  if (!storage) return;
  const store = createProgressStore(storage);
  const state = store.refresh();
  let resume = null;
  for (const el of document.querySelectorAll('details.lh-level')) {
    const { topic, level } = el.dataset;
    if (!PATHS[topic]?.[level]) continue;
    const p = pathProgress(state, topic, level);
    const label = el.querySelector('[data-progress]');
    if (label) {
      label.textContent = p.completed.length ? `${p.completed.length} of ${p.total} done` : '';
      label.classList.toggle('is-started', p.completed.length > 0);
    }
    for (const li of el.querySelectorAll('li[data-id]')) {
      const done = p.completed.includes(li.dataset.id);
      li.classList.toggle('is-done', done);
      li.classList.toggle('is-next', p.resume === li.dataset.id && p.completed.length > 0);
      const mark = li.querySelector('.lh-step-n');
      if (mark) mark.textContent = done ? '✓' : String([...li.parentElement.children].indexOf(li) + 1);
    }
    if (state.selected?.topic === topic && state.selected?.level === level && p.resume && (p.completed.length || p.last)) {
      resume = { topic, level, id: p.resume, total: p.total, done: p.completed.length, el };
    }
  }
  const note = document.getElementById('lh-resume');
  if (!note) return;
  if (!resume) { note.hidden = true; return; }
  const link = resume.el.querySelector(`li[data-id="${CSS.escape(resume.id)}"] a`);
  if (!link) { note.hidden = true; return; }
  note.textContent = '';
  note.append(`Welcome back. You are ${resume.done} of ${resume.total} through ${resume.topic} (${resume.level}). `);
  const a = document.createElement('a');
  a.href = link.getAttribute('href');
  a.textContent = `Continue: ${link.querySelector('strong')?.textContent || 'next guide'} →`;
  note.append(a);
  note.hidden = false;
}

render();
window.addEventListener('pageshow', render);
window.addEventListener('storage', e => { if (e.key === STORAGE_KEY) render(); });
