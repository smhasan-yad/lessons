// The run simulator with its 3D room, tried in a real browser: every catheter position, every case, the direction of flow, the angle of the C-arm, the screen on the wall, the part cards.
//   node lessons-src/site-tools/check-sim.mjs        (after build.mjs)
import { address, launch } from './browser.mjs';
const b = await launch({ width: 1440, height: 900 }), bad = [], ok = (n, c, more = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n + (more ? '   ' + more : '')); if (!c) bad.push(n); };
const until = async (js, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await b.ev(js)) return true; await b.wait(80); } return false; };
const page = q => b.open(address('interventional-radiology/#/dsa?m=sim' + q)), D = 'IRDSASIM._dbg()', room = `(IRDSASIM._room&&IRDSASIM._room())`;
try {
  await page(''); ok('the room loads', await until(`!!(${room}&&${room}.bench&&${room}.ready)`));
  // flow: contrast reaches the lower end of the vena cava before the upper end, and the portal vein from the bowel side towards the liver
  const order = await b.ev(`(async()=>{const q=s=>document.querySelector(s),out={};const run=async c=>{q('[data-cath]').value=c;q('[data-cath]').dispatchEvent(new Event('change',{bubbles:true}));q('[data-go]').click();await new Promise(r=>setTimeout(r,500));q('[data-stop]').click();};
    const peak=(id)=>{const d=${D},s=d.segs,o=new Float32Array(s.length),L=s.map((x,i)=>[x,i]).filter(([x])=>x.v.id===id&&!x.arb),A=L.map(()=>[0,0]);for(let t=.8;t<40;t+=.2){d.conc(t,o);L.forEach(([,i],k)=>{if(o[i]>A[k][0])A[k]=[o[i],t]})}return L.map(([x],k)=>({y:x.a.y,x:x.a.x,t:A[k][1],c:A[k][0]}))};
    await run('rrenal');out.ivc=peak('ivc').filter(p=>p.c>.001);await run('sma');out.pv=peak('pv').filter(p=>p.c>.001);return out})()`);
  const slope = (L, k) => { const v = [...L].sort((a, c) => a[k] - c[k]), n = Math.max(1, v.length >> 2), m = a => a.reduce((s, p) => s + p.t, 0) / a.length; return m(v.slice(-n)) - m(v.slice(0, n)); };
  ok('vena cava carries blood from the kidney upwards', order.ivc.length > 4 && slope(order.ivc, 'y') > 0 && Math.min(...order.ivc.map(p => p.y)) > 10, `${order.ivc.length} pieces, upper end ${slope(order.ivc, 'y').toFixed(2)} s later`);
  ok('portal vein fills from the bowel towards the liver', order.pv.length > 4 && slope(order.pv, 'y') > 0, `${order.pv.length} pieces, liver end ${slope(order.pv, 'y').toFixed(2)} s later`);
  // the C-arm points where the film is seen from
  for (const [c, l, q] of [['celiac', 0, 0], ['celiac', 30, 0], ['celiac', -40, 25], ['arch', 45, -20], ['rcfa', -30, 15]]) {
    const r = await b.ev(`(async()=>{const q=s=>document.querySelector(s);if(q('[data-cath]').value!=='${c}'){q('[data-cath]').value='${c}';q('[data-cath]').dispatchEvent(new Event('change',{bubbles:true}))}q('[data-lao]').value=${l};q('[data-cra]').value=${q};q('[data-lao]').dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,1900));const F=${room}.bench.frames.c.g;F.updateWorldMatrix(true,false);const v=new THREE.Vector3(0,1,0).transformDirection(F.matrixWorld);return[-v.z,-v.x,v.y]})()`);
    const a = l * Math.PI / 180, e = q * Math.PI / 180, w = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], off = Math.acos(Math.min(1, w.reduce((s, x, i) => s + x * r[i], 0))) * 180 / Math.PI; ok(`C-arm at ${c}, ${l >= 0 ? 'LAO' : 'RAO'} ${Math.abs(l)}, ${q >= 0 ? 'cranial' : 'caudal'} ${Math.abs(q)}`, off < .5, off.toFixed(2) + ' degrees off');
  }
  // part cards: a press on the detector and on the table
  const card = await b.ev(`(()=>{const R=${room},B=R.bench;B.touch();const out={};for(const id of ['dhouse','tube','mattress']){B.o.onPick(id,'test');const c=document.querySelector('.rm-card');out[id]=[c.hidden,c.querySelector('b')&&c.querySelector('b').textContent,c.querySelector('a')&&c.querySelector('a').getAttribute('href'),c.textContent.length]}B.o.onPick(null);return out})()`);
  for (const [id, [hid, name, href, n]] of Object.entries(card)) ok(`card for ${id}`, !hid && name && /#carm\?part=/.test(href) && n > 60 && !/\*\*|\[\[|undefined/.test(name), name);
  // the screen on the wall shows the film
  const same = await b.ev(`(async()=>{const q=s=>document.querySelector(s);q('[data-cath]').value='celiac';q('[data-cath]').dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,700));q('[data-go]').click();await new Promise(r=>setTimeout(r,2600));q('[data-stop]').click();await new Promise(r=>setTimeout(r,200));const w=${room}.wall,f=q('.sim-img'),c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.drawImage(f,0,0,64,64);const a=g.getImageData(0,0,64,64).data.slice();g.drawImage(w,12,44,640,640,0,0,64,64);const z=g.getImageData(0,0,64,64).data;let d=0,m=0;for(let i=0;i<a.length;i+=4){d+=Math.abs(a[i]-z[i]);m+=255-a[i]}return[d/4096,m/4096]})()`);
  ok('the wall shows the same film', same[0] < 6 && same[1] > 3, `mean difference ${same[0].toFixed(1)} of 255, film darkness ${same[1].toFixed(1)}`);
  // cases
  for (const k of await b.ev('IRDSASIM.CASES.map(c=>c.k)')) { await page('&case=' + k); const up = await until(`!!(document.querySelector('.sx-casecard')&&document.querySelector('[data-case]').value==='${k}'&&document.querySelector('[data-hcath]').textContent)`); await b.ev(`document.querySelector('[data-go]').click()`); await b.wait(700); ok('case ' + k, up && await b.ev(`document.querySelector('.sx-casecard').textContent.length>80`)); }
  ok('no page errors', !b.errors.filter(e => !/goatcounter/.test(e)).length, b.errors.filter(e => !/goatcounter/.test(e)).slice(0, 3).join(' | ').slice(0, 300));
} finally { await b.close(); }
console.log(bad.length ? 'FAIL ' + bad.length : 'PASS'); process.exit(bad.length ? 1 : 0);
