// The steps of the labs, gone through like a learner: every step opens, a task is not solved before it is tried, its "Show me" solves it,
// the explanation behind it exists, the controls of the step are there and leave the picture its room.
//   node lessons-src/site-tools/check-steps.mjs [physics|mri] [--only lab,lab] [--guide file.js] [--jobs 4]        (built site)
// --guide: a file that sets window.PART = { lab: {...} }; it is laid over js/guide.js, so that a draft can be tried without building.
import { readFileSync } from 'node:fs';
import { address, launch } from './browser.mjs';
import { physics } from './physics-index.mjs';
import { mri } from './mri-index.mjs';

const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; };
const only = opt('only', '').split(',').filter(Boolean), part = opt('guide', ''), jobs = +opt('jobs', 4), names = A.filter(a => a === 'physics' || a === 'mri'), t0 = Date.now(), bad = [];
const say = (ok, t) => { console.log((ok ? '  ok    ' : '  WRONG ') + t); if (!ok) bad.push(t); };
const ids = x => (Array.isArray(x.labs) ? x.labs.map(l => l[0]) : Object.keys(x.labs)).filter(id => id !== 'scanner' && (!only.length || only.includes(id)));
const want = k => !names.length || names.includes(k);
const all = [...(want('physics') ? ids(physics()).map(id => ['physics/', 'PHY', id]) : []), ...(want('mri') ? ids(mri()).map(id => ['mri-physics/', 'MRI', id]) : [])];

/** Runs in the page. */
async function walk(P, id) {
  const W = ms => new Promise(r => setTimeout(r, ms)), bad = [], N = window[P].now, rows = N.steps.plan;
  const tries = () => ((JSON.parse(localStorage[window.LAB_COURSE.key] || '{}')['p.' + id] || {}).tries || []);
  const until = async (f, ms) => { for (let t = 0; t < ms; t += 50) { if (f()) return true; await W(50); } return f(); };
  const live = when => { if (!N.c.inst.values) return; try { N.c.inst.values(true); } catch (e) { bad.push(when + ': live numbers fail: ' + e.message); } }; live('at the start');
  for (let i = 0; i < rows.length; i++) {
    const [kind, name, k] = rows[i]; N.steps.go(i, true); await W(120);
    const box = document.querySelector('.console'), r = box && box.getBoundingClientRect(), st = document.querySelector('.lab-stage').getBoundingClientRect(), few = box && box.classList.contains('few'), picks = box ? [...box.querySelectorAll('.pick')].filter(e => e.offsetParent).length : 0;
    if (r && few && r.height > st.height * .36) bad.push(name + ': controls take ' + Math.round(r.height / st.height * 100) + ' % of the height');
    if (few && !picks) bad.push(name + ': no control to use');
    if (kind === 'try') {
      const t = N.steps.tasks[k];
      if (!t.hint) bad.push(name + ': no hint'); if (!t.show && !t.own) bad.push(name + ': no "Show me", and no reason why (own)');
      if (!t.why) bad.push(name + ': no explanation named'); else if (!N.steps.secOf(t.why)) bad.push(name + ': no section "' + t.why + '"');
      await W(1300); if (tries().includes(k)) { bad.push(name + ': solved before it is tried'); continue; }
      if (t.show) { [...document.querySelectorAll('.help button')].pop().click(); if (!await until(() => tries().includes(k), t.slow ? 45000 : 9000)) bad.push(name + ': "Show me" does not solve it (' + t.show + ')'); else { await W(60); if (t.why && !document.querySelector('.whybox .sheet')) bad.push(name + ': no explanation shown'); } }
    }
    live(name); document.querySelector('.rst').click(); await W(120);
  }
  return JSON.stringify({ n: rows.length, bad });
}

await Promise.all(Array.from({ length: Math.min(jobs, all.length) }, async (_, j) => {
  const b = await launch({ width: 1366, height: 768 });
  try {
    await b.open(address('about.html')); await b.ev('localStorage.clear()');
    for (const [dir, P, id] of all.filter((_, i) => i % jobs === j)) {
      b.errors.length = 0; await b.open('about:blank'); await b.open(address(dir + (part ? '' : '#' + id)));
      if (part) { for (let t = 0; t < 50 && !await b.ev(`!!window.${P}`).catch(() => false); t++) await b.wait(100); await b.ev(readFileSync(part, 'utf8') + `;Object.assign(${P}.guide,window.PART);location.hash='#${id}';1`); }
      let up = false; for (let t = 0; t < 200 && !up; t++) { up = await b.ev(`!!(window.${P}&&${P}.now&&${P}.now.id==='${id}'&&${P}.now.c&&${P}.now.c.inst&&document.querySelector('.pfoot .primary'))`).catch(() => false); if (!up) await b.wait(100); }
      if (!up) { say(false, id + ' does not open'); continue; } await b.wait(700);
      let r; try { r = JSON.parse(await b.ev(`(${walk})(${JSON.stringify(P)},${JSON.stringify(id)})`)); } catch (e) { r = { n: 0, bad: [String(e.message).slice(0, 200)] }; }
      const E = [...new Set(b.errors)].filter(e => !/goatcounter|^Uncaught \(in promise\) #<Object>$/.test(e));
      say(!r.bad.length && !E.length, `${id}: ${r.n} steps${r.bad.length ? '\n            ' + r.bad.join('\n            ') : ''}${E.length ? ' ERRORS ' + E.join(' | ').slice(0, 300) : ''}`);
    }
  } finally { await b.close(); }
}));
console.log((bad.length ? `FAILED: ${bad.length}` : 'PASS') + `, ${all.length} labs (${Math.round((Date.now() - t0) / 1000)} s)`); process.exit(bad.length ? 1 : 0);
