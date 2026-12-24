// The IR course as data, for the tools here: modules, topics, sources, tools, simulator cases, vessels. Reads the course's own scripts, no copy of anything.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'site/interventional-radiology/js'), read = f => readFileSync(join(dir, f), 'utf8');
export const plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
export function course() {
  const el = () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, append() {}, appendChild() {}, setAttribute() {}, addEventListener() {}, getContext: () => null, querySelectorAll: () => [], querySelector: () => null });
  const w = { console, encodeURIComponent, decodeURIComponent, setTimeout() {}, requestAnimationFrame() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, location: { href: '', hash: '', search: '' }, navigator: { userAgent: '' }, document: { ...el(), getElementById: () => null, createElement: el, head: el(), body: el(), documentElement: { dataset: {}, style: {} } }, addEventListener() {} };
  w.window = w.self = w.globalThis = w; vm.createContext(w); const run = f => vm.runInContext(read(f), w, { filename: f });
  run('sources.js'); run('content.js'); readdirSync(join(dir, 'modules')).filter(f => f.endsWith('.js')).forEach(f => run('modules/' + f));
  let vessels = []; try { run('anatomy3d.js'); vessels = (w.IR3D && w.IR3D.vessels || []).map(({ id, name, sys, info }) => ({ id, name, sys, info })); } catch (e) { console.log('  vessels not read: ' + e.message); }
  const pick = (f, re) => { const m = read(f).match(re); if (!m) throw new Error(`${f}: ${re} not found`); return vm.runInNewContext('(' + m[1] + ')'); };
  return { modules: w.IR_SECTIONS, tracks: w.IR_TRACKS, sources: w.IR_SOURCES, mcq: w.IR_MCQ, cards: w.IR_CARDS, numbers: w.IR_NUMBERS, tools: pick('app.js', /window\.IR_TOOLS = (\{[\s\S]*?\});/), cases: pick('dsa_sim.js', /const CASES = (\[[\s\S]*?\n\]);/), vessels };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) { const c = course(); console.log(`${c.modules.length} modules, ${c.modules.flatMap(m => m.topics).length} topics, ${c.mcq.length} questions, ${c.cards.length} cards, ${c.numbers.length} numbers, ${Object.keys(c.sources).length} sources, ${Object.keys(c.tools).length} tools, ${c.cases.length} cases, ${c.vessels.length} vessels`); const prim = x => (x.refs || []).some(r => c.sources[r] && c.sources[r].type !== 'book'), all = [...c.modules.flatMap(m => m.topics), ...c.mcq, ...c.cards]; console.log(`${all.filter(prim).length} of ${all.length} items rest on a guideline, trial or paper`); }
