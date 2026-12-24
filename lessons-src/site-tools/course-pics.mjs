// Pictures of the IR course that are made by the course itself. Build the site first; the pages are opened from site/_site.
//   node lessons-src/site-tools/course-pics.mjs film       site/assets/run/celiac.webp: 30 frames of a celiac run from the run simulator, for run.js
//   node lessons-src/site-tools/course-pics.mjs explorer   site/assets/posters/explorer.webp: the 3D vascular anatomy
//   node lessons-src/site-tools/course-pics.mjs vessels    site/assets/posters/v-<topic>.webp: the vessels of a topic
//   node lessons-src/site-tools/course-pics.mjs tools      site/assets/posters/w-<tool>.webp: the tools
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { address, launch } from './browser.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), out = join(root, 'site/assets'), what = process.argv.slice(2), all = !what.length, IR = 'interventional-radiology/', kb = f => (statSync(f).size / 1e3).toFixed(0) + ' KB';
const until = async (b, x) => { for (let i = 0; i < 150; i++) { if (await b.ev(x).catch(() => false)) return; await b.wait(80); } throw new Error('never: ' + x); };
const jobs = {
  async explorer(b, mine) { if (!mine(0, 0)) return;
    await b.open(address(IR + '#/explorer')); await until(b, "!!(window.IR3D&&IR3D._state()&&document.querySelector('.x3-stage canvas'))");
    await b.ev("(()=>{const c=document.createElement('style');c.textContent='.x3{position:fixed!important;left:0;top:0;width:800px!important;height:600px!important;z-index:999}.x3>:not(.x3-stage),.x3-stage>:not(canvas),.x3-lab{display:none!important}.x3-stage{position:absolute!important;inset:0;width:800px!important;height:600px!important}';document.head.append(c);dispatchEvent(new Event('resize'));const R=IR3D._state();R.plain=true;const G=document.querySelector('[data-bghost]');G.checked=true;G.dispatchEvent(new Event('change'));R.camera.position.set(13,18,50);R.controls.target.set(0,13.5,0);R.controls.update();return 1})()"); await b.wait(900);
    const f = join(out, 'posters/explorer.webp'); await b.shot(f, { x: 0, y: 0, width: 800, height: 600 }, 82); console.log('explorer', kb(f));
  },
  async film(b, mine) { if (!mine(0, 0)) return;
    await b.open(address(IR + '#/dsa?m=sim&c=celiac')); await until(b, '!!(window.IRDSASIM&&IRDSASIM._dbg())');
    const d = await b.ev(`(async()=>{const D=IRDSASIM._dbg(),q=s=>document.querySelector(s);D.st.playing=false;q('[data-fps]').value=6;q('[data-rate]').value=6;q('[data-vol]').value=18;D.compute();D.st.lab='off';D.st.n0=1e12;D.st.view='dsa';D.st.maskKey='';q('[data-win]').value=112;q('[data-lev]').value=50;
      const N=30,C=6,W=448,H=336,c=document.createElement('canvas');c.width=W*C;c.height=H*N/C;const g=c.getContext('2d');for(let i=0;i<N;i++){const F0=4;D.st.f=Math.round(F0+i*(D.st.F-1-F0)/(N-1));D.draw();g.drawImage(q('.sim-img'),0,22,W,H,i%C*W,Math.floor(i/C)*H,W,H);}
      window.DUR=(D.st.F-5)/D.st.fps;return c.toDataURL('image/webp',.62)})()`);
    const f = join(out, 'run/celiac.webp'); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); console.log(f, kb(f), 'run of', await b.ev('DUR.toFixed(1)'), 's', 'phases after the injection', await b.ev('JSON.stringify(IRDSASIM._dbg().st.phase)'));
  },
  async vessels(b, mine) {
    await b.open(address(IR)); await until(b, '!!window.IRStage'); const L = JSON.parse(await b.ev(`JSON.stringify(IR_SECTIONS.flatMap(s=>s.topics.filter(t=>IRStage.items(t.id).some(x=>x.k==='vessels')).map(t=>[s.key,t.id])))`));
    for (const [m, t] of L.filter(mine)) { await b.ev(`location.hash='#/learn/${m}/${t}?s=v'`); await until(b, `location.hash.includes('/${t}?')&&!!document.querySelector('.st-3d[data-v] canvas')&&!!IR3D._state()&&IR3D._state().walk&&IR3D._state().walk.ids.length>0`);
      await b.ev(`(()=>{if(!window.CS){CS=document.createElement('style');CS.textContent='.st-body.vessels{position:fixed!important;left:0;top:0;width:800px;height:600px;z-index:999}.x3>:not(.x3-stage),.x3-stage>:not(canvas),.rdy-hdr{display:none!important}';document.head.append(CS)}dispatchEvent(new Event('resize'));return 1})()`); await b.wait(350); await b.ev('IR3D._overview(true)'); await b.wait(700);
      const f = join(out, `posters/v-${t}.webp`); await b.shot(f, { x: 0, y: 0, width: 800, height: 600 }, 80); console.log('v-' + t, kb(f)); }
  },
  async tools(b, mine) {
    await b.open(address(IR)); await until(b, '!!window.IRStage'); const L = JSON.parse(await b.ev(`JSON.stringify(Object.entries(IR_SECTIONS.flatMap(s=>s.topics.flatMap(t=>IRStage.items(t.id).filter(x=>x.k==='tool').map(x=>[x.w,[s.key+'/'+t.id,x.id]]))).reduce((o,[k,v])=>(o[k]=o[k]||v,o),{})))`));
    for (const [w, [at, id]] of L.filter(mine)) { await b.ev(`location.hash='#/learn/${at}?s=${id}'`); await until(b, `location.hash.includes('s=${id}')&&!!document.querySelector('.st-body.tool .widget[data-w="${w}"] *')`); await b.wait(900);
      const r = JSON.parse(await b.ev(`(()=>{const e=document.querySelector('.st-body.tool .widget'),r=e.getBoundingClientRect();return JSON.stringify([r.x,r.y,r.width,r.height])})()`)), f = join(out, `posters/w-${w}.webp`), W = r[2] + 24, H = W * .75; await b.shot(f, { x: r[0] - 12, y: r[1] - 12, width: W, height: H, scale: 800 / W }, 80); console.log('w-' + w, kb(f), r.map(Math.round).join(' ')); }
  },
};
// two browsers share a job
await Promise.all(Object.keys(jobs).filter(k => all || what.includes(k)).flatMap(k => [[k, 0], [k, 1]]).map(async ([k, half]) => { const b = await launch({ width: 1440, height: k === 'tools' ? 1000 : 900 }); try { await b.open(address('about.html')); await b.ev(`localStorage.setItem('quarto-color-scheme','alternate')`); b.errors.length = 0; await jobs[k](b, (_, i) => i % 2 === half); const e = b.errors.filter(x => !/goatcounter/.test(x)); if (e.length) console.log(k, 'ERRORS', [...new Set(e)].slice(0, 4).join('\n')); } finally { await b.close(); } }));
