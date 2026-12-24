// Presses buttons, links, sliders and menus at random, much faster than a person, and leaves pages while they are still loading.
// Finds what orderly tests miss: a picture that arrives after its setting has changed, a model that is closed while it is being fetched.
//   node lessons-src/site-tools/check-hammer.mjs [mri] [physics] [ir] [rest] [--seed 7] [--only text] [--for 5000]
// The same seed presses the same things in the same order. An error is reported with the presses that led to it.
import { launch } from './browser.mjs';
import { serve } from './serve.mjs';
import { mri } from './mri-index.mjs';
import { physics } from './physics-index.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, seed = +arg('seed', 1 + Date.now() % 9973), only = arg('only', ''), ms = +arg('for', 5000);
const values = new Set(['seed', 'only', 'for'].map(k => arg(k)).filter(Boolean)), what = process.argv.slice(2).filter(a => !a.startsWith('--') && !values.has(a));
const PAGES = {
  physics: ['', '#syllabus', '#quiz', '#reference', ...physics().order.filter(i => i !== 'mri').map(l => '#' + l)].map(p => 'physics/' + p),
  mri: ['', '#scanner', '#quiz', '#reference', ...mri().labs.map(([id]) => '#' + id)].map(p => 'mri-physics/' + p),
  ir: ['', '#/learn/kit/stents', '#/learn/kit/check', '#/learn/bleeding', '#/learn/venous/ivc', '#/learn/portal/tips', '#/learn/onc/ablation', '#/dsa?m=sim', '#/dsa?m=sim&case=bleed', '#/explorer', '#/quiz', '#/cards', '#/numbers', '#/tools', '#/sources'].map(p => 'interventional-radiology/' + p),
  rest: ['', 'progress/', 'take-apart/', 'take-apart/#stent', 'take-apart/#balloon', 'take-apart/#us', 'take-apart/#hip?use=2', 'graf-hip-ultrasound/#open', 'graf-hip-ultrasound/#scan', 'graf-hip-ultrasound/#scan?baby', 'graf-hip-ultrasound/#read?step=4', 'graf-hip-ultrasound/#test', 'dsa-simulator/', '3d-vascular-anatomy/'],
};
const list = Object.entries(PAGES).filter(([k]) => !what.length || what.includes(k)).flatMap(([, L]) => L).filter(p => p.includes(only));

/** Runs in the page: picks one thing that can be seen and pressed, presses it, and says what it was. */
const PRESS = `window.__press=r=>{
  const no=/full ?screen|save|download|copy|print|picture of|as a picture|file|delete|reset|share|new tab|clear all|e-?mail|report/i,seen=e=>{const b=e.getBoundingClientRect();return b.width>3&&b.height>3&&b.bottom>0&&b.right>0&&b.top<innerHeight&&b.left<innerWidth&&getComputedStyle(e).visibility!=='hidden'};
  const L=[...document.querySelectorAll('main button,main [data-do],main input,main select,main summary,main [role=button],main [role=tab],main [role=slider],main a[href^="#"],.rdy-view button,.rdy-view input,.rdy-view summary')].filter(e=>!e.disabled&&e.type!=='file'&&e.type!=='text'&&e.type!=='search'&&!no.test((e.textContent||'').slice(0,60)+' '+(e.title||'')+' '+(e.getAttribute('aria-label')||''))&&seen(e));
  if(!L.length)return 'nothing to press';const e=L[Math.floor(r*L.length)],k=(r*L.length)%1,t=(e.getAttribute('aria-label')||e.textContent||e.title||e.dataset.do||e.tagName).replace(/\\s+/g,' ').trim().slice(0,46);
  if(e.type==='range'){const a=+e.min||0,b=+e.max||100;e.value=a+(b-a)*k;e.dispatchEvent(new Event('input',{bubbles:true}));if(k>.5)e.dispatchEvent(new Event('change',{bubbles:true}));return 'slider '+t+' to '+e.value}
  if(e.tagName==='SELECT'){e.selectedIndex=Math.floor(k*e.options.length);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return 'menu '+t+' to '+e.value}
  if(e.click)e.click();else e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return t}`;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const real = e => !/goatcounter|^Uncaught \(in promise\) #<Object>$|requestFullscreen/.test(e);

const web = await serve(), t0 = Date.now(), bad = []; let next = 0, presses = 0; console.log(`${list.length} pages, seed ${seed}`);
await Promise.all(Array.from({ length: Math.min(4, list.length) }, async () => {
  const b = await launch({ width: 1366, height: 820 }); try {
    for (;;) {
      const i = next++; if (i >= list.length) break; const p = list[i], r = rng(seed * 1000 + i), log = []; let hit = null;
      const look = () => { if (!hit) { const e = b.errors.filter(real); if (e.length) hit = { e: e[0].slice(0, 420), log: log.slice(-7) }; } };
      try {
        await b.open('about:blank'); await b.open(web.at(p)); await b.ev(PRESS); await b.wait(1300 + r() * 900); const home = await b.ev('location.hash'), t1 = Date.now(); b.errors.length = 0; let n = 0;
        while (Date.now() - t1 < ms) {
          if (!(await b.ev('!!window.__press'))) { await b.wait(500); await b.ev(PRESS); }
          if (++n % 14 === 0 && p.includes('#')) { log.push('left the page and came back'); await b.ev(`location.hash=${JSON.stringify(p.startsWith('interventional') ? '#/' : '#')}`); await b.wait(30 + r() * 200); await b.ev(`location.hash=${JSON.stringify(home)}`); await b.wait(60 + r() * 300); }
          else { log.push(await b.ev(`__press(${r()})`)); presses++; if (n % 5 === 0) await b.drag(420 + r() * 300, 300 + r() * 200, 420 + r() * 400, 300 + r() * 250, 4); await b.wait(20 + r() * 110); } look();
        }
        await b.wait(1200); look(); if (!hit && !(await b.ev(`(document.querySelector('main')||document.body).innerText.length>60`))) hit = { e: 'the page is empty afterwards', log: log.slice(-7) };
      } catch (e) { hit = hit || { e: String(e.message).slice(0, 420), log: log.slice(-7) }; }
      if (hit) { bad.push(p); console.log(`  WRONG ${p}\n        ${hit.e.replace(/\n/g, '\n        ')}\n        after: ${hit.log.join(' | ')}`); } else console.log('  ok    ' + p);
    }
  } finally { await b.close(); }
}));
web.close(); if (web.missed.size) { console.log('  WRONG files that do not exist: ' + [...web.missed].join(', ')); bad.push('files'); }
console.log(`${bad.length ? 'FAILED: ' + bad.length : 'PASS'}, ${presses} presses (${Math.round((Date.now() - t0) / 1000)} s, seed ${seed})`); process.exit(bad.length ? 1 : 0);
