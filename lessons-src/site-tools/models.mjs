// Writes site/assets/bench/models.js, the list of 3D models, from the words files. A model is in the list as soon as its shapes (models/<file>.js) and its words (models/<file>.words.js) are there. One file may hold several models.
//   node lessons-src/site-tools/models.mjs
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), dir = join(root, 'site/assets/bench/models');
/** Rooms of the gallery, in this order. A model names its room (g) and its place in it (o) in its words. */
export const GROUPS = [['in', 'Get in'], ['open', 'Open a vessel'], ['close', 'Stop the flow'], ['divert', 'Filter and divert'], ['organ', 'Reach an organ'], ['stay', 'Leave something in'], ['room', 'The room'], ['xr', 'X-ray'], ['ct', 'CT'], ['us', 'Ultrasound'], ['mr', 'MRI'], ['nm', 'Nuclear medicine'], ['safe', 'Measuring radiation']];
export function models(quiet) {
  const box = { WORDS: {} }; box.window = box; vm.createContext(box); const list = {};
  for (const f of readdirSync(dir).filter(f => f.endsWith('.words.js')).sort()) {
    const file = f.slice(0, -9), had = new Set(Object.keys(box.WORDS)); try { vm.runInContext(readFileSync(join(dir, f), 'utf8'), box, { filename: f }); } catch (e) { console.log('  skipped ' + f + ': ' + e.message); continue; }
    const ids = Object.keys(box.WORDS).filter(k => !had.has(k)); if (!ids.length) { console.log('  skipped ' + f + ': it defines no WORDS'); continue; } if (!existsSync(join(dir, file + '.js'))) { console.log('  skipped ' + file + ': the shapes are missing'); for (const id of ids) delete box.WORDS[id]; continue; }
    for (const id of ids) { const w = box.WORDS[id]; if (!GROUPS.some(g => g[0] === w.g)) console.log('  ' + id + ': room (g) unknown: ' + w.g);
      list[id] = { t: w.t, z: w.z, g: w.g, o: w.o || 99, w: w.w || String(w.x).split('\n')[0], use: w.use && w.use.t, file, needs: w.needs || [], parts: Object.keys(w.p).length, poster: w.poster, words: words(w) }; }
  }
  const at = m => GROUPS.findIndex(g => g[0] === m.g), sorted = Object.fromEntries(Object.entries(list).sort((a, b) => at(a[1]) - at(b[1]) || a[1].o - b[1].o)), out = `// Written by lessons-src/site-tools/models.mjs. Do not edit.\nwindow.RDY_MODELS = ${JSON.stringify({ groups: GROUPS.filter(g => Object.values(list).some(m => m.g === g[0])), list: Object.fromEntries(Object.entries(sorted).map(([k, { words, ...m }]) => [k, m])) })};\n`, file = join(dir, '..', 'models.js');
  if (!existsSync(file) || readFileSync(file, 'utf8') !== out) writeFileSync(file, out); if (!quiet) console.log(`${Object.keys(list).length} models: ${Object.keys(sorted).join(', ')}`); return { groups: GROUPS, list: sorted, WORDS: box.WORDS };
}
/** Everything a search should find in a model. */
const words = w => [w.t, w.x, ...Object.values(w.p).flatMap(p => [p.n, p.w, p.k || ''])].join(' ');
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) models();
