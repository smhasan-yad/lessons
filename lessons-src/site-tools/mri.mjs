// Brings the MRI labs of the local atlas "One Patient, Six Machines" into the lesson site/mri-physics/.
//   node lessons-src/site-tools/mri.mjs ["G:/.../One_Patient_Six_Machines"] [--text folder]      --text also writes each lab as plain text, for reviewers
// The atlas is where physics, labs, questions and glossary are edited. What the public lesson says differently stands in lessons-src/mri/edits.mjs.
// Written by hand and not touched here: site/mri-physics/index.html, js/lesson.js (contents, scanner chapter, sources), js/course.js. The shell and the styles are shared: site/assets/labs/.
//   js/core.js    physics, for the page and for its workers         js/labs/<id>.js  one lab each, loaded when it is opened
//   js/app.js     elements, films, charts, 3D stage, scans          js/index.js      titles and headings of all labs, for contents and search
//   js/work.js    machines inside a lab (magnet)                    js/quiz.js       questions
//   js/gpu.js     volumes on the graphics card (flow)               js/words.js      glossary, equations, tissue values, names by maker
//   js/slice.js   one labelled section of the head, for the opening picture
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { atlas } from './atlas.mjs';
import { EDITS, SKIP, NOWORD, LINKS, MORE } from '../mri/edits.mjs';
const arg = process.argv.slice(2), at = arg.indexOf('--text'), TEXT = at < 0 ? null : arg.splice(at, 2)[1];
const ATLAS = atlas(arg[0]), OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'site/mri-physics/js');
const LABS = { magnet: '30_magnet', spins: '31_spins', contrast: '32_contrast', place: '32_place', sequence: '33_sequence', kspace: '34_kspace', steady: '39_steady', protocol: '39_protocol', mrartifacts: '35_mrartifacts', moving: '39_moving', flow: '37_flow', diffusion: '36_diffusion', fmri: '39_fmri', special: '39_special', mrperf: '39_mrperf', mrs: '38_mrs' };
const CORE = ['01_math', '02_nist', '03_tissue', '04_patient', '05_mesh', '09_mr', '11_mag', '12_kinetics', '15_jobs', '16_dti', '17_mrs', '24_epg', '26_mrmore', '31_place'];
const raw = f => readFileSync(join(ATLAS, 'src', f), 'utf8').replace(/\r/g, ''), wrong = [];
/** A file of the atlas with the changes of the lesson. */
const read = f => { let s = raw(f); for (const [a, b] of EDITS[f] || []) { if (typeof a === 'object') { const i = s.indexOf(a.from), j = s.indexOf(a.to, i + 1); if (i < 0 || j < 0) wrong.push(`${f}: ${(i < 0 ? a.from : a.to).slice(0, 60)}`); else s = s.slice(0, i) + b + s.slice(j); } else { const n = s.split(a).length - 1; if (n !== 1) wrong.push(`${f}: ${n} times: ${a.slice(0, 70)}`); else s = s.replace(a, () => b); } } return s; };
const head = what => `// ${what}\n// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.\n`;
/** Text drawn in pictures uses the typeface of the site, with the device's own behind it. */
const inter = (f, s) => /\.js$/.test(f) ? s.replace(/(px )(['"]?)Segoe UI( Variable Text)?\2/g, (_, px, q, v) => px + q + 'Inter' + q + ',' + q + 'Segoe UI' + (v || '') + q).replace(/'"Segoe UI Variable Text"/g, '\'"Inter","Segoe UI Variable Text"') : s;
const save = (f, s) => { mkdirSync(dirname(join(OUT, f)), { recursive: true }); s = inter(f, s); writeFileSync(join(OUT, f), s); return s.length; }, js = v => JSON.stringify(v).replace(/"([A-Za-z_$][\w$]*)":/g, '$1:').replace(/<\//g, '<\\/');
const between = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b, i) : s.length; if (i < 0 || j < 0) { wrong.push('marker: ' + (i < 0 ? a : b).slice(0, 60)); return ''; } return s.slice(i, j); };

// ---------- physics ----------
const small = (() => {      // three pieces out of large files: the error function (function maps), the pulse of the carotid (flow) and the axes of the heart (scars)
  const erf = raw('core/21_nuclear.js').match(/^ {2}const erf = .*$/m)[0], flow = between(raw('core/10_us.js'), '  const FLOW = {', '  /** Indices from a waveform'), heart = raw('core/25_nuclab.js').match(/^ {2}const V = IL\.V, HX = .*$/m)[0];
  return `(function (IL) {\n  'use strict';\n${erf}\n${flow}${heart}\n  IL.nuc = { erf }; IL.us = { FLOW }; IL.nuclab = { HEART: { c: HC, x: HX, s: HS, i: HI } };\n})(IL);`;
})();
const core = [...CORE.map(f => raw(`core/${f}.js`)), small].join('\n');
const size = { core: save('core.js', head('Physics: tissues, the virtual patient, resonance, k-space, magnet, diffusion, flow, function. A function, so that the page can send it to its workers as text.') + `window.IL_CORE = function () {\n${core}\n};\nwindow.IL_CORE();\n`) };

// ---------- the framework ----------
const sim = (() => { const s = raw('app/08_sim.js'); return `// Whole scans on the worker pool, shared by the labs.\n(function () {\n  'use strict';\n${between(s, '  /** Contrast in mg/ml per tissue label', '  /** Save a stack of images')}${between(s, '  // ---------- MRI ----------', '  App.sim = {')}  App.sim = { mrGrid, mrNoise, mrScan, mrWindow, MRP, kinetics };\n})();\n`; })();
size.app = save('app.js', head('The workbench of the labs: elements and controls, workers, films, charts and drawings, whole scans.') + ['app/01_ui.js', 'app/02_pool.js', 'app/03_views.js'].map(read).concat(sim).join('\n'));
size.stage3d = save('stage3d.js', head('The 3D stage of the labs. Loaded after three.min.js and orbit.js.') + read('app/05_stage3d.js'));
const bench = between(raw('app/11_teardown.js'), '  class BenchView extends App.View {', '  App.BenchView = BenchView;');
size.work = save('work.js', head('Machines from ../assets/bench at work inside a lab.') + `(function () {\n  'use strict';\n  App.asm = window.MACHINES; App.parts = window.WORDS; App.partInfo = (asm, id) => ((App.parts[asm] || {}).p || {})[id] || { n: id, w: '' };\n${bench}  App.BenchView = BenchView;\n})();\n` + read('app/12_work.js'));
size.gpu = save('gpu.js', head('Volumes of the patient on the graphics card, for projections of vessels.') + read('app/04_gpu.js'));

// ---------- the labs ----------
rmSync(join(OUT, 'labs'), { recursive: true, force: true }); size.labs = 0;
for (const [id, f] of Object.entries(LABS)) { let s = read(`stations/${f}.js`); const i = s.indexOf('  App.quiz.push('); if (i < 0) wrong.push(`${f}: no questions`); else s = s.slice(0, i) + '})();\n'; s = s.replace(/@openmr\b/g, '@scanner'); new vm.Script(s); size.labs += save(`labs/${id}.js`, head(s.split('\n')[0].replace(/^\/\/ /, '')) + s.split('\n').slice(1).join('\n')); }

// ---------- what the atlas knows about them: run its text files against the real physics, with a stand-in for the page ----------
const any = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : any(), apply: () => any(), construct: () => any(), set: () => true });
const have = { stations: new Map(), text: {}, quiz: [], gloss: {}, ref: {}, parts: {}, faults: [], tf: [] }, App = new Proxy(have, { get: (t, k) => k in t ? t[k] : k === 'station' ? d => t.stations.set(d.id, d) : any(), set: (t, k, v) => { t[k] = v; return true; }, has: () => true });
const box = { App, console, document: any(), matchMedia: () => ({ matches: false }), Kit: any(), THREE: any(), performance, setTimeout }; box.window = box; box.self = box; box.globalThis = box; vm.createContext(box); vm.runInContext(core, box);
{ const near = box.IL; box.IL = new Proxy(near, { get: (t, k) => k === 'nuc' || k === 'us' ? any() : k in t ? t[k] : any(), has: () => true }); for (const f of readdirSync(join(ATLAS, 'src/content')).filter(f => /^(23|24|30|31)_/.test(f)).map(f => 'content/' + f).concat(Object.values(LABS).map(f => `stations/${f}.js`))) try { vm.runInContext(read(f), box, { filename: f }); } catch (e) { wrong.push(`${f}: ${e.message}`); } box.IL = near; }
if (process.env.DEBUG) console.log(wrong.join('\n'));
const known = new Set([...Object.keys(LABS), 'scanner', 'quiz', 'reference']), move = l => l.replace(/^@(\w+)/, (m, id) => '@' + (LINKS[id] || id)), ours = l => !l || !/^@/.test(l) || known.has(move(l).match(/^@(\w+)/)[1]);

const index = {}; for (const id of Object.keys(LABS)) { const d = have.stations.get(id), t = have.text[id], lede = typeof d.lede === 'function' ? d.lede() : d.lede; for (const k of ['read', 'physics', 'build']) for (const m of String(t[k] || '').matchAll(/@(\w+)[:\]]/g)) if (!known.has(LINKS[m[1]] || m[1])) wrong.push(`${id}: link to ${m[0]}`);
  index[id] = { t: d.title, l: lede, f: d.find, n: (t.try || []).length, h: ['read', 'physics', 'build'].flatMap(k => [...String(t[k] || '').matchAll(/^#{2,3} (.+)$/gm)].map(m => [k, m[1].replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1').replace(/\{\{([^|}]+)(?:\|([^}]+))?\}\}/g, (_, a, b) => b || a).replace(/[*`$]/g, '')])) }; }

const quiz = have.quiz.filter(q => LABS[q.st] && !SKIP.some(s => q.q.startsWith(s))).concat(MORE).map(q => ({ ...q, see: q.see && ours(q.see) ? move(q.see) : undefined })), tf = have.tf.filter(q => LABS[q.st]).map(q => ({ ...q, see: ours(q.see) ? move(q.see) : undefined })); for (const s of SKIP) if (!have.quiz.some(q => q.q.startsWith(s))) wrong.push('question to skip not found: ' + s);
size.quiz = save('quiz.js', head('Questions. In q the first answer is the right one; the order on the page is shuffled. In tf each statement is [true version, false version, reason].') + `window.MRI_QUIZ = {\nq: [\n${quiz.map(js).join(',\n')},\n],\ntf: [\n${tf.map(js).join(',\n')},\n]};\n`);

// ---------- words and numbers ----------
const text = Object.keys(LABS).map(id => Object.values(have.text[id]).filter(v => typeof v === 'string').join('\n')).join('\n') + js(quiz), used = new Set([...text.matchAll(/\{\{([^|}]+)/g)].map(m => m[1].toLowerCase()));
const words = have.glossary.filter(e => !NOWORD.some(w => e.t === w || e.alias.includes(w)) && (e.m === 'm' || [e.t, ...e.alias].some(n => used.has(n.toLowerCase())))).map(e => ({ t: e.t, ...(e.alias.length && { alias: e.alias }), text: e.text, ...(ours(e.see) && e.see && { see: move(e.see) }) })), names = new Set(words.flatMap(e => [e.t, ...(e.alias || [])]).map(n => n.toLowerCase()));
for (const u of used) if (!names.has(u)) wrong.push('no word for {{' + u + '}}'); for (const w of NOWORD) if (!have.glossary.some(e => e.t === w || e.alias.includes(w))) wrong.push('word to leave out not found: ' + w);
const equations = have.ref.equations.filter(r => r[0] === 'm' && ours(r[4])).map(([, n, e, s, l]) => [n, e, s, move(l || '')]), tab = t => have.ref.settings.find(q => q.t === t), T = k => box.IL.T[box.IL.id[k]], relax = (k, b) => { const r = box.IL.mr.relax(T(k), b); return [r.T1, r.T2]; };
const TISSUE = { wm: 'White matter', gm: 'Grey matter', csf: 'Cerebrospinal fluid', oedema: 'Oedema of the brain', tumour: 'Tumour, high grade', liver: 'Liver', spleen: 'Spleen', muscle: 'Muscle', fat: 'Fat under the skin', bart: 'Blood in arteries', bven: 'Blood in veins' };
const tissues = Object.entries(TISSUE).filter(([k]) => { if (!T(k)) wrong.push('no tissue ' + k); return T(k); }).map(([k, n]) => [n, ...relax(k, 1.5), ...relax(k, 3)].map(v => typeof v === 'number' ? +v.toPrecision(3) : v));
const plain = q => q && { t: q.t, note: q.note, head: q.head, rows: q.rows }, limits = (have.ref.limits || []).filter(r => ['MRI', 'Diffusion', 'Spectroscopy', 'Flow, function and perfusion in MRI'].includes(r[0]));
size.words = save('words.js', head('Glossary, equations, relaxation times, names of sequences.') + `window.MRI_WORDS = {\nglossary: [\n${words.map(js).join(',\n')},\n],\nequations: [\n${equations.map(js).join(',\n')},\n],\ntissues: ${js(tissues)},\nsequences: ${js(plain(tab('MRI sequences')))},\nmakers: ${js(plain(tab('MRI sequences, names by maker')))},\nlimits: ${js(limits)},\n};\n`);
size.index = save('index.js', head('Titles, opening lines and headings of the labs.') + `window.MRI_LABS = ${js(index).replace(/,(\w+):\{t:/g, ',\n$1:{t:')};\nwindow.MRI_COUNT = { q: ${quiz.length}, tf: ${tf.length}, w: ${words.length} };\n`);

// ---------- does the lesson use anything of the physics that was not taken along? (15_jobs also holds the X-ray job of the atlas, which no lab here calls) ----------
{ const real = {}; vm.createContext(real); real.window = real.self = real; vm.runInContext(core, real); const seen = new Set(); for (const f of ['core.js', 'app.js', 'stage3d.js', 'work.js', 'gpu.js', 'course.js', ...Object.keys(LABS).map(i => `labs/${i}.js`)]) for (const m of readFileSync(join(OUT, f), 'utf8').matchAll(/\bIL\.([A-Za-z_$][\w$]*)(?:\.([A-Za-z_$][\w$]*))?(\s*=(?!=))?/g)) { const [all, a, b, set] = m; if (set || seen.has(f + a + '.' + b)) continue; seen.add(f + a + '.' + b); if (real.IL[a] === undefined) { if (a !== 'progress' && a !== 'xray') wrong.push(`${f}: ${all} is not in the physics of the lesson`); } else if (b && typeof real.IL[a] === 'object' && !Array.isArray(real.IL[a]) && !ArrayBuffer.isView(real.IL[a]) && real.IL[a][b] === undefined) wrong.push(`${f}: ${all} is not in the physics of the lesson`); } }

// ---------- the opening picture: one section of the head as labels, written as runs ----------
{ const n = 384, fov = 226, d = fov / n, g = { o: [-fov / 2 + d / 2, -fov / 2 + d / 2 + 1, 1686], u: [d, 0, 0], v: [0, d, 0], w: [0, 0, 1], nx: n, ny: n, nz: 1 }, r = box.IL.patient.sliceLabels({ g, opts: { findings: ['tumour'], region: 'head' } }), L = r.lab || r, ids = [...new Set(L)].sort((a, b) => a - b), of = Object.fromEntries(Object.entries(box.IL.id).map(([k, v]) => [v, k])), run = []; let at = 0; while (at < L.length) { let k = 1; while (k < 4096 && at + k < L.length && L[at + k] === L[at]) k++; run.push([ids.indexOf(L[at]), k]); at += k; }
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', s = run.map(([c, k]) => k <= 32 ? A[c] + A[k - 1] : A[c] + A[32 + ((k - 1) >> 7)] + A[(k - 1) >> 1 & 63] + A[(k - 1) & 1]).join(''), t = ids.map(i => { const k = of[i], q = T(k); return { k, n: q.name, pd: q.pd, r: [1.5, 3].map(b => relax(k, b).map(v => +(+v).toPrecision(3))) }; });
  size.slice = save('slice.js', head('One section through the head of the virtual patient. Each letter pair is a tissue and how many pixels follow each other.') + `window.MRI_SLICE = { n: ${n}, tissues: ${js(t)}, runs: '${s}' };\n`); console.log('slice: ' + t.map(q => `${q.k} ${q.pd} ${q.r[0]}`).join('; ')); }

if (TEXT) { mkdirSync(TEXT, { recursive: true }); const flat = t => String(t || '').replace(/\[\[([^|\]\\]+)\\?\|[^\]]+\]\]/g, '$1').replace(/\{\{([^|}]+)(?:\|([^}]+))?\}\}/g, (_, a, b) => b || a); for (const id of Object.keys(LABS)) { const t = have.text[id]; writeFileSync(join(TEXT, id + '.md'), `# ${index[id].t} (lab "${id}")\n\n${index[id].l}\n` + ['read', 'physics', 'build'].filter(k => t[k]).map(k => `\n\n# Tab: ${k}\n${flat(t[k])}`).join('') + `\n\n# Questions of this lab (the first answer is the right one)\n` + quiz.filter(q => q.st === id).map((q, i) => `\n${i + 1}. ${flat(q.q)}\n${q.a.map((a, j) => `   ${j ? 'wrong' : 'RIGHT'}: ${flat(a)}`).join('\n')}\n   why: ${flat(q.why)}`).join('\n') + `\n\n# True or false (true version | false version | reason)\n` + tf.filter(q => q.st === id).map(q => `\n${flat(q.q)}\n${q.i.map(x => '   - ' + x.map(flat).join(' | ')).join('\n')}`).join('\n') + '\n'); }
  writeFileSync(join(TEXT, 'words.md'), '# Glossary\n' + words.map(w => `- ${[w.t, ...(w.alias || [])].join('; ')}: ${flat(w.text)}`).join('\n') + '\n\n# Equations\n' + equations.map(e => `- ${e[0]}: ${e[1]}  (${e[2]})`).join('\n') + '\n\n# Relaxation times in ms: tissue, T1 and T2 at 1.5 T, T1 and T2 at 3 T\n' + tissues.map(t => '- ' + t.join(' | ')).join('\n') + '\n\n' + [tab('MRI sequences'), tab('MRI sequences, names by maker')].map(q => `# ${q.t}\n${q.note}\n| ${q.head.join(' | ')} |\n${q.rows.map(r => '| ' + r.map(flat).join(' | ') + ' |').join('\n')}`).join('\n\n') + '\n'); }
if (wrong.length) { console.error('\nThe atlas has changed. Not found or not allowed:\n  ' + wrong.join('\n  ')); process.exitCode = 1; }
console.log(`questions ${quiz.length}, true or false ${tf.length}, words ${words.length}, equations ${equations.length}`); console.log(Object.entries(size).map(([k, v]) => `${k} ${(v / 1024).toFixed(0)} KB`).join(', '));
