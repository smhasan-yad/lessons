// Pictures of the Physics course, taken from the labs themselves. Build the site first; the labs are opened from site/_site.
//   site/physics/img/<lab>.webp, 800 x 600         one for each lab, for its card on the start page
//   site/physics/img/plane/00.webp ... 25.webp     one plane of the patient as six machines see it (768 x 512), for the slider on the start page
//   node lessons-src/site-tools/physics-pics.mjs [labs or "plane"]
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { address, launch } from './browser.mjs';
import { physics } from './physics-index.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), out = join(root, 'site/physics/img'), what = process.argv.slice(2);
// lab: [settings, number of the view, { zoom, wait ms }]. Labs that are not named here: no settings, first view.
const PICS = { ctdose: ['', 1, { wait: 9000 }], petimg: ['', 0, { wait: 8000 }], nmfaults: ['', 0, { wait: 8000, zoom: 1.6 }], dose: ['', 5, { wait: 4000 }], hu: ['', 1, { wait: 5000 }], bolus: ['', 1, { wait: 5000 }], spectral: ['', 1, { wait: 7000 }], code: ['', 0, {}], exam: ['', 1, { from: 'scan', wait: 5000 }] };
const CSS = `.pick{position:fixed!important;left:0!important;top:0!important;width:800px!important;height:600px!important;z-index:999;border-radius:0!important;grid-area:auto!important;visibility:visible!important;display:block!important;background-color:#0f1c2d!important}.pick.film{background:#03060a}.rdy-hdr,#nav,.cbar,.lab-text,.console,.pick .cap,.pick .ov,.pick .hint,.pick .grow,.pick .leg,.pick .rule,.pick .tags,.pick .tag3,.pick .door,.pick svg.lead,.pick svg.wax{display:none!important}.lab-stage.ml,.ml .stage{contain:none!important;transform:none!important}`;
mkdirSync(join(out, 'plane'), { recursive: true }); const L = physics().labs.map(l => l[0]).filter(k => !what.length || what.includes(k)), N = 4;
const until = async (b, x) => { for (let i = 0; i < 250; i++) { if (await b.ev(x).catch(() => false)) return; await b.wait(80); } throw new Error('never: ' + x); }, ready = id => `!!(window.PHY&&PHY.now&&PHY.now.id==='${id}'&&PHY.now.c&&document.querySelector('.console'))`;
const jobs = L.length ? [0, 1, 2, 3].map(async part => {
  const mine = L.filter((_, i) => i % N === part); if (!mine.length) return; const b = await launch({ width: 1440, height: 900 }); try {
    for (const id of mine) { const [q = '', n = 0, o = {}] = PICS[id] || [], from = o.from || id, zoom = o.zoom || 1.1, f = join(out, id + '.webp'); try {
      await b.open(address('about.html')); await b.open(address('physics/#' + from + (q ? '?' + q : ''))); await until(b, ready(from)); await b.ev(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(CSS)};document.head.append(s);PHY.now.c.views[${n}].el.classList.add('pick')})()`); await b.wait(o.wait || 2200);
      const w = 800 / zoom, h = 600 / zoom; await b.shot(f, { x: (800 - w) / 2, y: (600 - h) / 2, width: w, height: h, scale: zoom }, 84); console.log(id, (statSync(f).size / 1e3).toFixed(0) + ' KB', [...new Set(b.errors.filter(e => !/goatcounter/.test(e)))].slice(0, 1).join().slice(0, 200)); b.errors.length = 0; } catch (e) { console.log(id, 'FAILED', e.message.slice(0, 200)); } }
  } finally { await b.close(); }
}) : [];
if (!what.length || what.includes('plane')) for (const half of [0, 1]) jobs.push((async () => {
  const b = await launch({ width: 1440, height: 900 }); try { await b.open(address('physics/#patient')); await until(b, ready('patient')); await b.wait(3500); let sum = 0;
    for (let i = half; i < 26; i += 2) { const z = 900 + i * 32; await b.ev(`PHY.now.c.S.z=${z}`); await b.wait(2600); const d = await b.ev(`(()=>{const V=PHY.now.c.views.filter(v=>v.el.classList.contains('film')),c=document.createElement('canvas');c.width=768;c.height=512;const g=c.getContext('2d');g.fillStyle='#03060a';g.fillRect(0,0,768,512);if(V.length!==6)throw new Error(V.length+' films');[0,1,2,3,4,5].forEach(k=>{const s=V[k].el.querySelector('canvas'),m=Math.min(s.width,s.height);g.drawImage(s,(s.width-m)/2,(s.height-m)/2,m,m,(k%3)*256+1,(k/3|0)*256+1,254,254)});return c.toDataURL('image/webp',.8)})()`), f = join(out, 'plane', String(i).padStart(2, '0') + '.webp'); writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); sum += statSync(f).size; }
    console.log('planes', (sum / 1e3).toFixed(0) + ' KB'); } finally { await b.close(); }
})());
await Promise.all(jobs);
