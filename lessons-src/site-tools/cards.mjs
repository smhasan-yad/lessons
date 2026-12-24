// The pictures that appear when a page is shared (og:image, 1200 x 630): the page's own 3D scene or run, with its title. Build the site first; the pages are opened from site/_site.
//   node lessons-src/site-tools/cards.mjs                 all of them
//   node lessons-src/site-tools/cards.mjs mri-physics     only these folders ("." is the home page)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { address, launch } from './browser.mjs';
import { models } from './models.mjs';
import { pages } from './share.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), SITE = join(root, 'site'), logo = readFileSync(join(root, 'lessons-src/parts/logo.html'), 'utf8').trim(), n = Object.keys(models(true).list).length;
const W = 1200, H = 630, bench = pathToFileURL(join(SITE, 'take-apart/_bench.html')).href;

// ---------- which card shows what: folder, title, line below, room, scene ----------
const model = (id, q, pad = { l: 470, r: 20, t: 20, b: 20 }) => ({ id, q, pad }), P = pages();
const CARDS = [
  ['.', 'Radiology you can take apart', 'Devices, scanners and vessels in 3D, for residents. Free.', 'ir', model('carm', 'open=.9', { l: 500, r: 10, t: 20, b: 10 })],
  ['take-apart', 'Take it apart', `${n} devices and scanners in 3D. Open them, cut them, press any part.`, 'us', model('probe', 'open=1')],
  ['physics', 'Radiology physics', 'One virtual patient, six machines. Take each apart, then run it.', 'ct', model('ct', 'open=.6')],
  ['interventional-radiology', 'Interventional radiology', 'Twelve modules with devices and vessels in 3D, runs to acquire and calls at night.', 'ir', model('bile', 'open=1')],
  ['graf-hip-ultrasound', 'Graf hip ultrasound', 'Find the standard plane on an infant hip, measure it, type it.', 'us', model('hip', 'open=0&cut=half')],
  ['mri-physics', 'Inside the magnet', 'Take the MRI scanner apart, then run its physics.', 'mr', model('mr', 'open=1')],
  ...P.map(p => [p.dir, p.title, p.case ? 'A case for the run simulator' : p.dir === 'dsa-simulator' ? 'Place the catheter, set the injection, acquire the run.' : 'Arteries, veins and portal system, whole or side by side.', 'ir', p.case || p.dir === 'dsa-simulator' ? { run: p.case || '' } : { body: 1 }]),
];

// ---------- the scenes ----------
const until = async (b, x) => { for (let i = 0; i < 200; i++) { if (await b.ev(x).catch(() => false)) return; await b.wait(60); } throw new Error('never: ' + x); };
const style = css => `(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(css)};document.head.append(s);return 1})()`;
async function machine(b, { id, q, pad }) {
  await b.open(`${bench}?${Math.random()}#${id}?mon=0&${q}`); await until(b, '!!(window.V||window.ERR)'); const e = await b.ev('window.ERR?String(ERR.stack||ERR):""'); if (e) throw new Error(id + ': ' + e);
  await b.ev(style('.rdy-view{display:block!important}.rdy-view>.strip,.rdy-view>.side,.rdy-view .bench>:not(canvas){display:none!important}.rdy-view .bench{height:100vh!important;min-height:0!important;background:none!important}'));
  await b.ev(`(()=>{const B=V.bench;B.inset=function(p,n){return Bench.prototype.inset.call(this,${JSON.stringify(pad)},true)};B.S.quality='high';B.w=0;B.resize();V.whole();return 1})()`);
  for (let k = 0, last = ''; k < 90; k++) { await b.wait(60); const s = await b.ev('(()=>{const B=V.bench;return Math.abs(B.t-B.S.open)<.001&&!B.fly?B.cam.position.toArray().map(x=>x.toFixed(3)).join():"m"+Math.random()})()'); if (s === last) break; last = s; } await b.wait(300);
}
async function body(b) {
  await b.open(address('3d-vascular-anatomy/')); await until(b, "!!(window.IR3D&&IR3D._state()&&document.querySelector('[data-pull]'))");
  await b.ev(style('.x3{position:fixed!important;left:0;top:0;width:1200px!important;height:630px!important;z-index:999}.x3>:not(.x3-stage),.x3-stage>:not(canvas){display:none!important}.x3-stage{position:absolute!important;inset:0;background:none!important}#nav,.cbar{display:none!important}'));
  await b.ev(`(async()=>{const R=IR3D._state();document.querySelector('[data-layer=label]').click();dispatchEvent(new Event('resize'));await new Promise(r=>setTimeout(r,300));document.querySelector('[data-pull="1"]').click();await new Promise(r=>setTimeout(r,1500));R.plain=true;R.camera.setViewOffset(1200,630,-246,0,1200,630);R.camera.position.set(0,-20,352);R.controls.target.set(0,-20,0);await new Promise(r=>setTimeout(r,500));return 1})()`);
}
/* a run of the simulator at a moment that shows what the case is about, beside the room */
const RUN = { '': ['celiac', 6, 18, 2.6, 0], rate: ['celiac', 2, 8, 2.6, 0], arch: ['arch', 25, 50, 1.9, 35], portal: ['sma', 6, 36, 9.5, 0], bleed: ['abd', 15, 30, 2.3, 0], ras: ['abd', 15, 30, 2.6, 0], motion: ['rrenal', 5, 15, 5, 0] };      // vessel, ml/s, ml, seconds, LAO
async function run(b, k) {
  await b.open(address('dsa-simulator/' + (k ? k + '/' : ''))); await until(b, "!!(window.IRDSASIM&&IRDSASIM._dbg()&&document.querySelector('.sim-img'))"); await b.wait(900); const [v, rate, vol, at, lao] = RUN[k];
  await b.ev(`(async()=>{const D=IRDSASIM._dbg(),q=s=>document.querySelector(s),set=(s,v)=>{const e=q(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};D.st.playing=false;const c=[...document.querySelectorAll('select')].find(s=>[...s.options].some(o=>o.value==='${v}'));if(c&&c.value!=='${v}'){c.value='${v}';c.dispatchEvent(new Event('change',{bubbles:true}))}set('[data-rate]',${rate});set('[data-vol]',${vol});set('[data-lao]',${lao});await new Promise(r=>setTimeout(r,500));D.compute();D.st.lab='off';D.st.view='dsa';D.st.playing=false;D.st.f=Math.min(D.st.F-1,Math.round(4+${at}*D.st.fps));D.draw();return 1})()`); await b.wait(1400);
  const pic = await b.ev(`document.querySelector('.sim-img').toDataURL('image/png')`), room = await b.ev(`(()=>{const R=IRDSASIM._room(),B=R&&R.bench;if(!B)return '';const e=B.cv.parentElement;e.style.cssText='position:fixed;left:0;top:0;width:1200px;height:630px';B.w=0;B.resize();B.paint(0,true);return B.cv.toDataURL('image/webp',.92)})()`);
  await b.ev(`(()=>{document.body.innerHTML='<div class="cd-room"></div><img class="cd-film">';document.querySelector('.cd-film').src=${JSON.stringify(pic)};return 1})()`); if (room.length > 5000) await b.ev(`document.querySelector('.cd-room').style.backgroundImage='url('+${JSON.stringify(room)}+')'`);
  await b.ev(style('.cd-room{position:fixed;inset:0;background-size:cover;background-position:50% 50%;opacity:.42}.cd-film{position:fixed;z-index:100000;right:52px;top:52px;width:526px;height:526px;border-radius:5px;box-shadow:0 18px 60px #0008}'));
}
const words = (title, sub, room) => `(()=>{document.documentElement.dataset.theme='dark';const d=document.createElement('div');d.className='cd room-${room}';d.innerHTML=${JSON.stringify(`<i></i><div>${logo}<h1></h1><p></p></div>`)};d.querySelector('h1').textContent=${JSON.stringify(title)};d.querySelector('p').textContent=${JSON.stringify(sub)};document.body.append(d);document.documentElement.style.cssText='background:radial-gradient(75% 105% at 70% 40%,#36536f 0%,#1f354e 46%,#111f31 100%)!important';document.body.style.background='none';return 1})()`;
const LOOK = `html,body{margin:0!important;overflow:hidden!important;scrollbar-gutter:auto!important}.cd{position:fixed;inset:0;z-index:99999;color:#fff}.cd>i{position:absolute;inset:0;background:linear-gradient(90deg,#0f1c2df2 0%,#0f1c2dd9 34%,#0f1c2d00 60%)}.cd>div{position:absolute;left:64px;top:58px;bottom:58px;width:470px;display:flex;flex-direction:column}.cd .rdy-logo{width:210px;height:auto;--logo-brand:#a9b4ff;--logo-ink:#f9f9f9;margin-bottom:auto}.cd h1{font:500 62px/1.1 var(--rdy-serif)!important;letter-spacing:-.012em;margin:0 0 22px;color:#fff;text-wrap:balance}.cd p{font:400 27px/1.4 var(--rdy-font)!important;margin:0;color:#c9d9e8;max-width:none}.rdy-hdr,.skip{display:none!important}`;

// ---------- a small PNG: 256 colours chosen for the picture, the error spread to the neighbours ----------
function png(d, w, h) {
  const hist = new Map(); for (let i = 0; i < d.length; i += 4) { const k = (d[i] >> 2) << 12 | (d[i + 1] >> 2) << 6 | d[i + 2] >> 2; hist.set(k, (hist.get(k) || 0) + 1); }
  let boxes = [[...hist].map(([k, c]) => [k >> 12, k >> 6 & 63, k & 63, c])]; const span = b => { let best = [0, 0]; for (let a = 0; a < 3; a++) { let lo = 64, hi = -1; for (const p of b) { if (p[a] < lo) lo = p[a]; if (p[a] > hi) hi = p[a]; } if (hi - lo > best[0]) best = [hi - lo, a]; } return best; }, weight = b => b.reduce((s, p) => s + p[3], 0);
  while (boxes.length < 256) { let bi = -1, bs = 0, axis = 0; boxes.forEach((b, i) => { if (b.length < 2) return; const [s, a] = span(b), v = s * Math.pow(weight(b), .35); if (v > bs) { bs = v; bi = i; axis = a; } }); if (bi < 0) break; const b = boxes[bi].sort((p, q) => p[axis] - q[axis]), half = weight(b) / 2; let s = 0, cut = 0; while (cut < b.length - 1 && s + b[cut][3] <= half) s += b[cut++][3]; cut = Math.max(1, cut); boxes.splice(bi, 1, b.slice(0, cut), b.slice(cut)); }
  const pal = boxes.map(b => { const t = weight(b); return [0, 1, 2].map(a => Math.min(255, Math.round(b.reduce((s, p) => s + p[a] * p[3], 0) / t * 4 + 2))); }), near = new Map(), find = (r, g, b) => { const k = (r >> 2) << 12 | (g >> 2) << 6 | b >> 2; let v = near.get(k); if (v === undefined) { let m = 1e9; pal.forEach((p, i) => { const e = (p[0] - r) ** 2 * 2 + (p[1] - g) ** 2 * 3 + (p[2] - b) ** 2; if (e < m) { m = e; v = i; } }); near.set(k, v); } return v; };
  const raw = Buffer.alloc((w + 1) * h), e = [new Float32Array((w + 2) * 3), new Float32Array((w + 2) * 3)], S = .55;
  for (let y = 0; y < h; y++) { const now = e[y & 1], next = e[1 - (y & 1)]; next.fill(0); for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, j = (x + 1) * 3, g = (Math.random() - .5) * 3, c = [0, 1, 2].map(a => Math.max(0, Math.min(255, d[i + a] + now[j + a] + g))), v = find(...c.map(Math.round)), p = pal[v]; raw[y * (w + 1) + 1 + x] = v; for (let a = 0; a < 3; a++) { const q = (c[a] - p[a]) * S; now[j + 3 + a] += q * 7 / 16; next[j - 3 + a] += q * 3 / 16; next[j + a] += q * 5 / 16; next[j + 3 + a] += q / 16; } } now.fill(0); }
  const T = new Uint32Array(256).map((_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? 0xedb88320 ^ i >>> 1 : i >>> 1; return i; }), crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; }, chunk = (t, b) => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, b.length + 8)), b.length + 8); return o; }, head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', Buffer.from(pal.flat())), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const want = process.argv.slice(2), todo = CARDS.filter(c => !want.length || want.includes(c[0])), left = todo.slice(); let bad = 0;
await Promise.all(Array.from({ length: Math.min(3, todo.length) }, async () => { const b = await launch({ width: W, height: H }); try { for (let c; (c = left.shift());) { const [dir, title, sub, room, s] = c; try {
  if (s.id) await machine(b, s); else if (s.body) await body(b); else await run(b, s.run);
  await b.ev(style(LOOK)); await b.ev(words(title, sub, room)); await b.away(); await b.wait(350);
  const pic = await b.pixels(); mkdirSync(join(SITE, dir), { recursive: true }); const f = join(SITE, dir, 'card.png'), out = png(pic.data, pic.width, pic.height); writeFileSync(f, out); console.log(`${dir}/card.png  ${(out.length / 1e3).toFixed(0)} KB`);
} catch (e) { bad++; console.log(`FAILED  ${dir}: ${e.stack || e}`); } } } finally { await b.close(); } }));
process.exit(bad ? 1 : 0);
