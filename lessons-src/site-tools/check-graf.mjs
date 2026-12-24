// The Graf lesson, used like a reader would: dragging the probe, placing the rings, solving unknown babies, old addresses, saved answers.
//   node lessons-src/site-tools/check-graf.mjs        (works on the built site; about half a minute, three browsers side by side)
import { address, launch } from './browser.mjs';
const page = 'graf-hip-ultrasound/', bad = [], say = (ok, t) => { console.log((ok ? '  ok    ' : '  WRONG ') + t); if (!ok) bad.push(t); }, wait = ms => new Promise(r => setTimeout(r, ms));
const errors = b => [...new Set(b.errors)].filter(e => !/goatcounter/.test(e)).join(' | ');
const until = async (b, x, ms = 20000) => { for (let t = 0; t < ms; t += 120) { if (await b.ev(x).catch(() => false)) return true; await wait(120); } return false; };
const R = 'GRAF.rooms.scan.api', S = R + '.state', Q = `JSON.stringify(${S}.q)`, q = async b => JSON.parse(await b.ev(Q));

async function probe() {
  const b = await launch({ width: 1500, height: 900 }); try {
    await b.open(address(page + '#scan?type=Ia')); say(await until(b, `!!(${R} && ${S}.see && ${S}.see.good)`), 'the scanner opens on the standard plane of type Ia'); await b.wait(900);
    // where the front, the marker and the back end of the probe are on the screen
    const at = (d, a = 0) => b.ev(`(()=>{const B=${R}.bench,q=${S}.q,p=HIP.plane({slide:q.slide/HIP.MM,up:q.up/HIP.MM,turn:q.turn,tilt:q.tilt},{wide:42,depth:42}),v=new THREE.Vector3(...[0,1,2].map(i=>p.at[i]+p.u[i]*${a}-p.v[i]*${d})).project(B.cam),r=B.cv.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]})()`);
    let [x, y] = await at(14), q0 = await q(b); await b.drag(x, y, x, y - 40); let q1 = await q(b); say(q1.up > q0.up + 2 && Math.abs(q1.turn) < .01 && Math.abs(q1.tilt) < .01, `front of the probe pulled up: slides towards the head (${q1.up.toFixed(1)} mm)`);
    await b.drag(...await at(14), x, y); q1 = await q(b); say(Math.abs(q1.up) < 1 && Math.abs(q1.slide) < 2, `and back again (${q1.up.toFixed(1)}, ${q1.slide.toFixed(1)} mm)`);
    await b.ev(`${R}.put({slide:0,up:0,turn:0,tilt:0})`); await b.wait(300); [x, y] = await at(52); await b.drag(x, y, x + 34, y + 10); q1 = await q(b); say(Math.abs(q1.tilt) > 1 && q1.slide === 0 && q1.turn === 0, `back end of the probe pulled: tilts (${q1.tilt.toFixed(1)}°)`);
    await b.ev(`${R}.put({slide:0,up:0,turn:0,tilt:0})`); await b.wait(300); [x, y] = await at(10, -23.6); await b.drag(x, y, x + 26, y + 6); q1 = await q(b); say(Math.abs(q1.turn) > 1 && q1.slide === 0 && q1.tilt === 0, `green marker pulled: turns (${q1.turn.toFixed(1)}°)`);
    // how lively the picture is while a slider moves
    await b.ev(`${R}.put({slide:0,up:0,turn:0,tilt:0})`); await b.wait(700);
    const live = await b.ev(`(async()=>{const f=${R}.film,show=f.show.bind(f);let n=0;f.show=r=>{if(!r.fine)n++;show(r)};let worst=0,last=performance.now(),frames=0,go=true;(function tick(t){worst=Math.max(worst,t-last);last=t;frames++;if(go)requestAnimationFrame(tick)})(last);const t0=performance.now();while(performance.now()-t0<2000){${R}.put({slide:4*Math.sin((performance.now()-t0)/300)});await new Promise(r=>setTimeout(r,16))}go=false;f.show=show;return [n/2,frames/2,worst]})()`);
    say(live[0] > 8, `while the probe moves: ${live[0].toFixed(0)} pictures and ${live[1].toFixed(0)} frames a second, longest standstill ${live[2].toFixed(0)} ms`);
    // Show me how ends in the standard plane
    await b.ev(`${R}.put({slide:-6,up:2,turn:14,tilt:-7})`); await b.ev(`[...document.querySelectorAll('.r-scan .go button')].find(b=>/Show me how/.test(b.textContent)).click()`); say(await until(b, `${S}.see.good&&Math.abs(${S}.q.turn)<.1&&Math.abs(${S}.q.tilt)<.1`, 9000), '"Show me how" ends in the standard plane');
    // measuring: rings on the true landmarks give the angles of the hip
    for (const t of ['Ia', 'IIa-', 'IIc', 'D']) { await b.ev(`location.hash='#scan?type=${encodeURIComponent(t)}'`); await until(b, `${S}.type==='${t}'&&${S}.see&&${S}.see.good&&${S}.r.hip==='${t}'&&${S}.r.fine`); const r = await b.ev(`(()=>{document.querySelector('.r-scan .go .primary').click();const s=${S},e=s.see;Object.assign(s.P,{b1:[1,e.wing.b+e.wing.k],b2:[12,e.wing.b+12*e.wing.k],ll:e.ll,rim:e.rim,lab:e.lab});${R}.film.redraw();document.querySelector('.r-scan .go .primary').click();return [...document.querySelectorAll('.r-scan .checks li')].map(l=>l.className+': '+l.textContent)})()`); say(r.length === 3 && r.every(l => l.startsWith('ok')), `${t}: ${r.map(l => l.replace(/^ok: /, '')).join('; ')}`); }
    // dragging a ring with the mouse
    await b.ev(`[...document.querySelectorAll('.r-scan .go button')].find(b=>/Back to the probe/.test(b.textContent)).click()`); await b.ev(`document.querySelector('.r-scan .go .primary').click()`); await b.wait(300);
    const h = await b.ev(`(()=>{const e=document.querySelector('.r-scan [data-h=ll]').getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2,${S}.P.ll[0],${S}.P.ll[1]]})()`); await b.drag(h[0], h[1], h[0] - 60, h[1] + 45); const h1 = await b.ev(`${S}.P.ll`); say(h1[0] < h[2] - 2 && h1[1] > h[3] + 2, `a ring follows the mouse (${h1.map(v => v.toFixed(1))})`);
    await b.ev(`document.querySelector('.r-scan [data-h=lab]').focus()`); const k0 = await b.ev(`${S}.P.lab[0]`); await b.key('ArrowRight'); await b.key('ArrowRight'); say(await b.ev(`${S}.P.lab[0]`) > k0, 'and the arrow keys');
    say(!errors(b), 'no page errors ' + errors(b).slice(0, 300));
  } finally { await b.close(); }
}
async function babies() {
  const b = await launch({ width: 1500, height: 900 }); try {
    await b.open(address('about.html')); await b.ev(`localStorage.removeItem('radyssey:graf')`); await b.open(address(page + '#scan?baby')); say(await until(b, `!!(${R}&&${S}.see&&${S}.baby)`), 'an unknown baby opens'); let right = 0; const seen = [];
    for (let i = 0; i < 6; i++) {
      await until(b, `${S}.r&&typeof ${S}.r.hip==='object'&&${S}.r.fine`); const hid = await b.ev(`${R}.bench.parts.filter(p=>p.state!=='hidden').map(p=>p.id).join(' ')`); if (!i) say(!/ilium|head|labrum|roof|medius/.test(hid), 'only skin and probe are to be seen: ' + hid);
      await b.ev(`(()=>{const s=${S},z=s.baby.start;${R}.put({slide:-z.slide,up:-z.up,turn:-z.turn,tilt:-z.tilt})})()`); await until(b, `${S}.see.good&&[...document.querySelectorAll('.r-scan .checks li')].every(l=>l.className==='ok')`, 9000); await b.wait(200);
      await b.ev(`document.querySelector('.r-scan .go .primary').click()`); await b.wait(120); await until(b, `${S}.stage==='measure'&&${S}.r&&${S}.r.fine&&${S}.see&&${S}.see.good&&${S}.see.lab`, 9000);      // the frozen picture is computed once more, finely
      const r = await b.ev(`(()=>{const s=${S},e=s.see;Object.assign(s.P,{b1:[1,e.wing.b+e.wing.k],b2:[12,e.wing.b+12*e.wing.k],ll:e.ll,rim:e.rim,lab:e.lab});${R}.film.redraw();[...document.querySelectorAll('.r-scan .chips button')].find(x=>x.textContent===s.baby.kind).click();document.querySelector('.r-scan .go .primary').click();return [s.baby.kind,s.baby.age,document.querySelector('.r-scan .panel h3').textContent,[...document.querySelectorAll('.r-scan .checks li')].every(l=>l.className==='ok')]})()`);
      seen.push(r[0]); if (/^Right/.test(r[2]) && r[3]) right++; else say(false, 'baby ' + JSON.stringify(r)); await b.wait(500); await b.ev(`document.querySelector('.r-scan .go .primary').click()`); await b.wait(200);
    }
    say(right === 6, `six babies solved with the right lines: ${seen.join(', ')}`); const s = await b.ev(`JSON.parse(localStorage.getItem('radyssey:graf')).babies`); say(s && s.n === 6 && s.ok === 6, 'the count is kept: ' + JSON.stringify(s)); say(!errors(b), 'no page errors ' + errors(b).slice(0, 300));
  } finally { await b.close(); }
}
async function old() {
  const b = await launch({ width: 1300, height: 860 }); try {
    const url = address(page), room = `document.querySelector('.lesson .tabs a[aria-current]').dataset.room`, step = `document.querySelector('.r-read .count').textContent`;
    await b.open(address('about.html')); await b.ev(`localStorage.setItem('radyssey:graf',JSON.stringify({step:4,score:2,answered:3,total:8,quiz:[0,1,0]}))`);
    await b.open(url); await until(b, `!!document.querySelector('.r-read .count')`); say(await b.ev(room) === 'read' && /Step 5/.test(await b.ev(step)), 'someone who was at step 5 of the old lesson is there again');
    await b.open(url + '#test'); await until(b, `document.querySelectorAll('.quiz li').length>8`); const f = await b.ev(`document.querySelector('.score').textContent`); say(/^2 of 3 right/.test(f), 'old answers still count: ' + f); await b.ev(`document.querySelectorAll('.quiz li')[8].querySelector('.opts button').click()`); const s = await b.ev(`JSON.parse(localStorage.getItem('radyssey:graf'))`); say(s.score === 3 && s.answered === 4 && s.total === 18, `and new ones are added: ${s.score} of ${s.answered}, ${s.total} in all`);
    for (const [a, want] of [['?step=7', /Step 7/], ['?sima=45', /Step 12/], ['?step=2&graf&left', /Step 2/], ['#read?step=9', /Step 9/]]) { await b.open(url + a); await until(b, `!!document.querySelector('.r-read .count')`); say(await b.ev(room) === 'read' && want.test(await b.ev(step)), `${a} opens ${await b.ev(step)}`); }
    await b.open(url + '?sima=45'); await until(b, `!!document.querySelector('.r-read .type')`); say(/α 45°.*Type D/.test(await b.ev(`document.querySelector('.r-read .type').textContent`)), '?sima=45 shows α 45°, type D');
    await b.open(url + '#open?open=1&part=roof'); say(await until(b, `!!document.querySelector('.r-open .rdy-view')`), 'a part opens from a link'); await b.wait(1500);
    say(await b.ev(`[...document.querySelectorAll('.below a[href^="#"]')].every(a=>/^#(scan|read|open|test)/.test(a.getAttribute('href'))||document.querySelector(a.getAttribute('href')))`), 'links inside the page have their targets'); say(!errors(b), 'no page errors ' + errors(b).slice(0, 300));
  } finally { await b.close(); }
}
const t0 = Date.now(); await Promise.all([probe(), babies(), old()].map(p => p.catch(e => say(false, String(e && e.stack || e).slice(0, 600)))));
console.log(bad.length ? `\n${bad.length} WRONG` : '\nPASS', `(${((Date.now() - t0) / 1000).toFixed(0)} s)`); process.exit(bad.length ? 1 : 0);
