// What "Find anything" (Ctrl K) finds: site/assets/search-index.js, made from the lessons themselves. Runs inside build.mjs.
//   t title   w where it is   u address from the root of the site   k more words   g weight   top: shown before anything is typed
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { course, plain } from './course.mjs';
import { models } from './models.mjs';
import { mri } from './mri-index.mjs';
import { physics } from './physics-index.mjs';
const SITE = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'site');
const PAGES = [
  ['Radiology physics', 'Course: atoms, X-ray, CT, ultrasound, MRI, nuclear medicine, dose', 'physics/', 'FRCR physics syllabus six machines', 3],
  ['Interventional radiology course', 'Course', 'interventional-radiology/', 'IR atlas modules', 3], ['Run simulator', 'Six cases and free practice', 'dsa-simulator/', 'DSA angiography inject acquire', 3], ['3D models', 'Every device and scanner, to take apart', 'take-apart/', 'device machine model teardown', 3], ['3D vascular anatomy', 'Arteries, veins, portal system', '3d-vascular-anatomy/', 'vessel explorer', 3],
  ['Graf hip ultrasound', 'Lesson', 'graf-hip-ultrasound/', 'infant hip DDH alpha beta dysplasia', 3], ['Inside the magnet', 'MRI lesson', 'mri-physics/', 'MRI physics scanner spins k-space', 3], ['Questions', 'IR course', 'interventional-radiology/#/quiz', 'quiz mcq exam', 1], ['Flashcards', 'IR course', 'interventional-radiology/#/cards', 'spaced repetition', 1], ['Your progress', 'All lessons, save or load', 'progress/', 'backup export import', 3], ['About, sources, corrections', 'How the lessons are checked', 'about.html', 'privacy contact error report', 1],
];
export async function index() {
  const L = PAGES.map(([t, w, u, k, g], i) => ({ t, w, u, k, g, ...(i < 9 || u === 'progress/' ? { top: 1 } : {}) })), add = (t, w, u, k, g) => L.push({ t, w, u, ...(k ? { k } : {}), ...(g ? { g } : {}) }), C = course(), M = models(true);
  for (const m of C.modules) { add(m.title, 'IR course, module ' + m.num, `interventional-radiology/#/learn/${m.key}`, m.sub, 2);
    for (const t of m.topics) { add(t.title, m.title, `interventional-radiology/#/learn/${m.key}/${t.id}`, [...t.html.matchAll(/<h[345][^>]*>([\s\S]*?)<\/h[345]>/g)].map(x => plain(x[1])).join(' '), 1); for (const q of t.html.matchAll(/data-w="([^"]+)"/g)) if (C.tools[q[1]]) add(C.tools[q[1]], 'Tool in ' + m.title, `interventional-radiology/#/learn/${m.key}/${t.id}`); } }
  for (const c of C.cases) add(c.n, 'Simulator case', `dsa-simulator/${c.k}/`, plain(c.brief).slice(0, 120), 1);
  for (const v of C.vessels) add(v.name, 'Vessel in 3D', `interventional-radiology/#/explorer?v=${v.id}`);
  for (const [id, m] of Object.entries(M.list)) { const W = M.WORDS[id]; add(m.t, '3D models', `take-apart/#${id}`, m.w, 2); if (W.use) add(W.use.t[0].toUpperCase() + W.use.t.slice(1), m.t + ', step by step', `take-apart/#${id}?use=0`, W.use.steps.map(s => s.t).join(' '), 1); for (const [p, q] of Object.entries(W.p)) add(q.n, m.t, `take-apart/#${id}?part=${p}`, q.k); }
  const Y = physics(); for (const [id, l] of Y.labs) add(l.t, 'Lab in Radiology physics', `physics/#${id}`, `${l.l || ''} ${(l.f || []).join ? (l.f || []).join(' ') : l.f} ${(l.h || []).map(h => h[1]).join(' ')}`, 2); for (const [id, m] of Object.entries(Y.machines)) add(m.t, 'Radiology physics, models', `physics/#${id}`, Object.values(m.names || {}).join(' '), 2);
  for (const [t, w, r, k] of [['Physics questions', 'Radiology physics', 'quiz', 'mcq exam'], ['FRCR physics syllabus', 'Every topic and where it is taught', 'syllabus', 'exam first FRCR'], ['Physics numbers and words', 'Equations, units, glossary, sources', 'reference', 'formula glossary']]) add(t, w, `physics/#${r}`, k, 1);
  const inMri = new Set(mri().words.map(w => w.t.toLowerCase())); for (const w of Y.words) if (!inMri.has(w.t.toLowerCase())) add(w.t, 'Word in Radiology physics', `physics/#reference?find=${encodeURIComponent(w.t)}`, (w.alias || []).join(' '));
  const Q = mri(); for (const [id, l] of Q.labs) add(l.t, 'Lab in Inside the magnet', `mri-physics/#${id}`, `${l.l || ''} ${(l.f || []).join ? (l.f || []).join(' ') : l.f} ${(l.h || []).map(h => h[1]).join(' ')}`, 2); add('Inside the scanner', 'Inside the magnet, seven models', 'mri-physics/#scanner', 'helium gradient coil superconducting magnet room', 2); add('MRI questions', 'Inside the magnet', 'mri-physics/#quiz', 'quiz mcq true false exam', 1); add('MRI numbers and words', 'Equations, relaxation times, names by maker', 'mri-physics/#reference', 'T1 T2 values vendor sequence names glossary larmor', 1);
  for (const w of Q.words) add(w.t, 'Word in Inside the magnet', `mri-physics/#reference?find=${encodeURIComponent(w.t)}`, (w.alias || []).join(' '));
  for (const [r, t, k] of [['open', 'Open the hip', '3D infant hip ilium labrum femoral head'], ['scan', 'Scan the hip', 'probe standard plane live alpha beta measure unknown baby'], ['read', 'Read a Graf scan', 'step by step landmarks lines'], ['test', 'Graf hip questions', 'quiz']]) add(t, 'Graf hip ultrasound', `graf-hip-ultrasound/#${r}`, k, 1);
  const more = join(SITE, '..', 'lessons-src', 'site-tools', 'search-more.json'); if (existsSync(more)) for (const r of JSON.parse(readFileSync(more, 'utf8'))) L.push(r);
  const out = `// Written by lessons-src/site-tools/search.mjs. Do not edit.\nwindow.RDY_INDEX=${JSON.stringify(L)};\n`, f = join(SITE, 'assets', 'search-index.js'); if (!existsSync(f) || readFileSync(f, 'utf8') !== out) writeFileSync(f, out); return L;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) { const L = await index(); console.log(`${L.length} entries`); }
