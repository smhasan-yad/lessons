// What eyes would notice, measured: on every page, in the dark and the light theme, on a desktop and on a phone. Uses the built site.
//   node lessons-src/site-tools/check-look.mjs [site] [ir] [topics] [models] [mri] [physics] [graf] [--only <part of an address>]        nothing named: all (four browsers side by side)
// pale    text with too little contrast (under 4.5 to 1, large text under 3 to 1)          cut     text that its box cuts off
// covered a control that something else lies on                                             small   on a phone: a control under 24 px
// sideways a box that has to be pushed sideways to be read; data-sideways on it says that this is meant
// wide    a page wider than the window       nameless  a button without a name       alt   a picture without a text for it
import { launch } from './browser.mjs';
import { serve } from './serve.mjs';
import { course } from './course.mjs';
import { mri } from './mri-index.mjs';
import { physics } from './physics-index.mjs';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'site');

const MEASURE = `(() => {
  const out = [], W = innerWidth, H = innerHeight, st = new Map(), S = e => { let s = st.get(e); if (!s) st.set(e, s = getComputedStyle(e)); return s; };
  const rgb = c => { const m = c.match(/-?[\\d.]+/g); if (!m || c === 'transparent') return [0, 0, 0, 0]; const k = /^color\\(/.test(c) ? 255 : 1; return [m[0] * k, m[1] * k, m[2] * k, m[3] === undefined ? 1 : +m[3]]; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const nm = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : ''), path = e => { const p = []; for (let x = e; x && x !== document.body && p.length < 3; x = x.parentElement) p.unshift(nm(x)); return p.join(' > '); };
  const say = (k, e, t, d) => out.push([k, path(e), String(t || '').trim().replace(/\\s+/g, ' ').slice(0, 60), d || '']);
  const shown = e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || e.closest('.skip')) return false; const d = e.closest('details:not([open])'); if (d && !(e.closest('summary') && e.closest('summary').parentElement === d)) return false; for (let x = e; x; x = x.parentElement) { const s = S(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05 || s.clipPath === 'inset(50%)') return false; } return true; };
  const off = e => !!e.closest('[disabled],[aria-disabled=true],[aria-hidden=true],[inert]');
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), own = new Map(); while (w.nextNode()) { const t = w.currentNode, e = t.parentElement; if (t.data.trim() && e && !/^(SCRIPT|STYLE|NOSCRIPT|OPTION|TEXTAREA)$/.test(e.tagName) && !e.closest('svg,.katex-mathml,annotation')) own.set(e, (own.get(e) || []).concat(t)); }
  for (const [e, ts] of own) { if (off(e) || !shown(e) || parseFloat(S(e).fontSize) < 1) continue; const s = S(e), text = ts.map(t => t.data).join(' ');
    // signs of our own notation, or of a value that is missing
    if (!e.closest('pre,code,kbd')) { const m = text.match(/\\$[^$\\s][^$]{0,90}\\$|\\\\[a-zA-Z]{2,}|\\*\\*|\\[\\[|\\]\\]|\\{\\{|\\}\\}|\\]\\(|\`|&(amp|lt|gt|nbsp|#\\d+);|\\bundefined\\b|\\bNaN\\b|\\[object /); if (m) say('raw', e, text, 'shows ' + m[0].slice(0, 30)); }
    // contrast
    let a = [0, 0, 0, 0], op = 1, dark = false; for (let x = e; x; x = x.parentElement) { const q = S(x), b = rgb(q.backgroundColor); if (b[3] > 0) { const k = b[3] * (1 - a[3]); a = [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k, a[3] + k]; } if (a[3] > .97) break; if (q.backgroundImage !== 'none' && a[3] < .97) { if (a[3] < .7) dark = true; break; } if (x !== e && x.querySelector(':scope > canvas, :scope > img') && a[3] < .7) { dark = true; break; } op *= +q.opacity; }
    if (!dark && s.backgroundClip !== 'text') { const base = a[3] > .97 ? a : [0, 1, 2].map(i => a[i] + (1 - a[3]) * (document.documentElement.dataset.theme === 'light' && !e.closest('.bench,.x3-stage') ? 233 : 31)), c = rgb(s.color), k = c[3] * op, f = [0, 1, 2].map(i => c[i] * k + base[i] * (1 - k)), A = lum(f), B = lum(base), r = (Math.max(A, B) + .05) / (Math.min(A, B) + .05), px = parseFloat(s.fontSize), big = px >= 24 || px >= 18.6 && +s.fontWeight >= 700;
      if (r < (big ? 2.95 : 4.45)) say('pale', e, text, r.toFixed(1) + ' to 1'); }
    // cut off
    if (s.textOverflow !== 'ellipsis' && !/clamp|none/.test(s.webkitLineClamp === 'none' ? '' : s.webkitLineClamp)) { const g = document.createRange(); let box = null; for (const t of ts) { g.selectNodeContents(t); for (const r of g.getClientRects()) box = box ? [Math.min(box[0], r.left), Math.max(box[1], r.right), Math.min(box[2], r.top), Math.max(box[3], r.bottom)] : [r.left, r.right, r.top, r.bottom]; }
      for (let x = e; box && x && x !== document.documentElement; x = x.parentElement) { const q = S(x), h = q.overflowX, v = q.overflowY; if (/auto|scroll/.test(h + v)) break; if (/hidden|clip/.test(h + v)) { const r = x.getBoundingClientRect(); if (r.width > 2 && /hidden|clip/.test(h) && (box[1] > r.right + 2 || box[0] < r.left - 2)) { say('cut', e, text, Math.round(Math.max(box[1] - r.right, r.left - box[0])) + ' px at the side, by ' + nm(x)); break; } if (r.height > 2 && /hidden|clip/.test(v) && (box[3] > r.bottom + 4 || box[2] < r.top - 4)) { say('cut', e, text, Math.round(Math.max(box[3] - r.bottom, r.top - box[2])) + ' px in height, by ' + nm(x)); break; } } if (q.position === 'fixed') break; } }
    const c = e.closest('button,.rbtn,.tag,.badge,.pill'); if (c && c.scrollWidth > c.clientWidth + 2 && S(c).overflowX === 'visible' && S(c).display !== 'inline') say('cut', c, text, (c.scrollWidth - c.clientWidth) + ' px wider than its button'); }
  // controls
  for (const c of document.querySelectorAll('button,a[href],input,select,textarea,summary,[role=button],[role=slider]')) { if (off(c) || !shown(c) || c.closest('.skip,.vh')) continue; const r = c.getClientRects()[0]; if (!r) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (c.matches('button,[role=button]') && !(c.innerText || '').trim() && !c.getAttribute('aria-label') && !c.title && !c.getAttribute('aria-labelledby')) say('nameless', c, c.outerHTML.slice(0, 60));
    if (matchMedia('(pointer:coarse)').matches || W < 500) { const flowing = S(c).display === 'inline' && !c.matches('input,select'), l = c.closest('label'), b = l ? l.getBoundingClientRect() : c.getBoundingClientRect(); if (!flowing && (c.matches('button,select,summary,input,[role=button]') || /btn/.test(c.className)) && (b.height < 23.5 || b.width < 23.5)) say('small', c, c.innerText || c.getAttribute('aria-label') || c.type, Math.round(b.width) + ' x ' + Math.round(b.height)); }
    if (x < 1 || y < 1 || x > W - 1 || y > H - 1) continue; let away = false; for (let p = c.parentElement; p && p !== document.body; p = p.parentElement) { const q = S(p); if (/auto|scroll|hidden|clip/.test(q.overflowX + q.overflowY)) { const b = p.getBoundingClientRect(); if (x < b.left + 1 || x > b.right - 1 || y < b.top + 1 || y > b.bottom - 1) { away = true; break; } } } if (away || S(c).pointerEvents === 'none') continue;
    const t = document.elementFromPoint(x, y); if (t && t !== c && !c.contains(t) && !t.contains(c) && !(c.closest('label') && c.closest('label').contains(t)) && !(c.labels && [...c.labels].some(l => l.contains(t))) && !(() => { for (let p = t; p && p !== document.body; p = p.parentElement) if (S(p).position === 'sticky' && p.parentElement.contains(c)) return true; })()) say('covered', c, c.innerText || c.getAttribute('aria-label') || c.title || c.type, 'by ' + path(t)); }
  // a column of text that has to be pushed sideways
  for (const e of document.querySelectorAll('body *')) if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 40 && /auto|scroll/.test(S(e).overflowX) && shown(e) && !e.closest('[data-sideways],.codepad')) say('sideways', e, '', (e.scrollWidth - e.clientWidth) + ' px');
  for (const i of document.images) if (!i.hasAttribute('alt') && shown(i)) say('alt', i, i.currentSrc.split('/').pop());
  if (document.documentElement.scrollWidth > W + 1) { let far = null, m = W + 1; for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.right > m && r.width > 4 && shown(e)) { let clip = false; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(S(p).overflowX)) { clip = true; break; } if (!clip) { m = r.right; far = e; } } } say('wide', far || document.body, '', Math.round(document.documentElement.scrollWidth - W) + ' px'); }
  return out;
})()`;

const C = course(), list0 = {}; vm.runInNewContext(readFileSync(join(ROOT, 'assets/bench/models.js'), 'utf8'), { window: list0 }); const models = Object.keys(list0.RDY_MODELS.list), labs = mri().labs.map(l => l[0]);
const stage = `!!window.RadyTheme&&(!document.querySelector('.rdy-view')||!document.querySelector('.rdy-view.loading'))&&![...document.querySelectorAll('.loading,[aria-busy=true]')].some(e=>e.offsetParent)`;
const GROUPS = {
  site: ['', 'about.html', 'progress/', '404.html', 'take-apart/', 'dsa-simulator/', 'dsa-simulator/bleed/', '3d-vascular-anatomy/'],
  ir: ['', '/quiz', '/cards', '/numbers', '/tools', '/sources', '/search?q=stent', '/dsa?m=sim', '/explorer', ...C.modules.map(m => '/learn/' + m.key), ...C.modules.slice(0, 3).map(m => `/learn/${m.key}/check`)].map(h => 'interventional-radiology/' + (h && '#' + h)),
  ...(process.env.RDY_SITE ? { study: ['/book/600', '/book/649', '/dsa', '/dsa?f=p618_0', '/learn/kit/sutton', '/learn/anatomy/celiac', '/search?q=embol'].map(h => 'interventional-radiology/#' + h) } : {}),   // the private study copy: RDY_SITE=<its folder>
  topics: C.modules.flatMap(m => m.topics.map(t => `interventional-radiology/#/learn/${m.key}/${t.id}`)),
  models: models.map(m => 'take-apart/#' + m),
  physics: ['', ...physics().order.filter(i => i !== 'mri').map(l => '#' + l), '#syllabus', '#quiz', '#reference'].map(h => 'physics/' + h),
  mri: ['', '#scanner', ...labs.map(l => '#' + l), '#quiz', '#reference'].map(h => 'mri-physics/' + h),
  graf: ['#open', '#scan', '#scan?type=III', '#read?step=1', '#read?step=4', '#read?step=7', '#test'].map(h => 'graf-hip-ultrasound/' + h),
};
const arg = process.argv.slice(2), only = arg.includes('--only') ? arg[arg.indexOf('--only') + 1] : '', want = arg.filter(a => GROUPS[a]), list = (want.length ? want : Object.keys(GROUPS)).flatMap(g => GROUPS[g]).filter(p => p.includes(only)), found = new Map(), t0 = Date.now(); let n = 0;
console.log(`${list.length} addresses (${models.length} models, ${labs.length} labs), two themes, two sizes`);
const web = await serve(), N = Math.min(4, Math.ceil(list.length / 3)), parts = Array.from({ length: N }, (_, i) => list.filter((_, j) => j % N === i));
await Promise.all(parts.map(async mine => { const b = await launch({ width: 1366, height: 768 }); try { for (const p of mine) {
  for (const [w, h, mob] of [[1366, 768, false], [390, 844, true]]) { await b.size(w, h, mob); await b.open('about:blank'); await b.open(web.at(p)); for (let t = 0; t < 7000; t += 120) { if (await b.ev(stage).catch(() => false)) break; await b.wait(120); } await b.wait(350);
    for (const k of ['dark', 'light']) { await b.ev(`(()=>{if(RadyTheme.isDark()!==${k === 'dark'})RadyTheme.flip()})()`); await b.wait(220); n++; for (const [kind, where, text, d] of await b.ev(MEASURE)) { const key = [kind, where, kind === 'pale' || kind === 'covered' ? '' : text].join('|'), f = found.get(key) || { kind, where, text, d, at: new Set() }; f.at.add(`${p || 'home'} (${k}, ${mob ? 'phone' : 'desktop'})`); found.set(key, f); } } }
  const e = [...new Set(b.errors.splice(0))].filter(x => !/goatcounter|^\[object|#<Object>|Uncaught \(in promise\) *$/.test(x)); if (e.length) found.set('error|' + e[0], { kind: 'error', where: p, text: e.join(' | ').slice(0, 300), d: '', at: new Set([p]) });
} } finally { await b.close(); } }));
const L = [...found.values()].sort((a, b) => a.kind.localeCompare(b.kind) || b.at.size - a.at.size); for (const f of L) console.log(`${f.kind.padEnd(8)} ${f.where}  "${f.text}"  ${f.d}\n           ${f.at.size} x, e.g. ${[...f.at].slice(0, 2).join('; ')}`);
console.log(`\n${n} views in ${((Date.now() - t0) / 1e3).toFixed(0)} s, ${L.length ? L.length + ' different findings' : 'PASS'}`); process.exit(L.length ? 1 : 0);
