// Plays "Find the part" on every 3D model: nothing is asked that lies outside the picture, a press before the first question does no harm,
// a wrong and a right answer are told apart, and the score at the end is right.
//   node lessons-src/site-tools/check-quiz.mjs [ids]
import { address, launch } from './browser.mjs';
import { models } from './models.mjs';
const all = Object.keys(models(true).list), ids = process.argv.slice(2).length ? process.argv.slice(2) : all, bad = [], t0 = Date.now(); let n = 0;
const until = async (b, x, ms = 20000) => { for (let t = 0; t < ms; t += 80) { if (await b.ev(x).catch(() => false)) return true; await b.wait(80); } return false; };
await Promise.all([0, 1, 2, 3].slice(0, ids.length).map(async () => {
  const b = await launch({ width: 1366, height: 768 }); try {
    for (;;) {
      const id = ids.shift(); if (!id) break; await b.open('about:blank'); await b.open(address('take-apart/#' + id)); b.errors.length = 0;
      const wrong = []; if (!await until(b, `!!(window.RdyBench&&RdyBench.live&&RdyBench.live.bench.def&&document.querySelector('.rdy-view canvas'))`)) wrong.push('does not open'); else {
        await b.ev(`(()=>{[...document.querySelectorAll('.rdy-view button')].find(e=>/find the part/i.test(e.textContent)).click();const B=RdyBench.live.bench;B.o.onPick(B.parts[0].id,'click')})()`);
        if (!await until(b, `RdyBench.live.asked.length>0`, 8000)) wrong.push('asks nothing'); else {
          const out = await b.ev(`(()=>{const v=RdyBench.live,B=v.bench;return v.asked.filter(id=>{const a=B.by.get(id),p=B.world(a,a.box.getCenter(new THREE.Vector3()),new THREE.Vector3()).project(B.cam);return Math.abs(p.x)>1||Math.abs(p.y)>1})})()`); if (out.length) wrong.push('outside the picture: ' + out.join(', '));
          const r = await b.ev(`(async()=>{const v=RdyBench.live,B=v.bench,L=v.asked,wait=ms=>new Promise(r=>setTimeout(r,ms)),side=()=>document.querySelector('.rdy-view .side');for(let i=0;i<L.length;i++){const other=B.parts.find(p=>p.id!==L[i]&&!L.includes(p.id))||B.parts.find(p=>p.id!==L[i]);if(i===0){B.o.onPick(other.id,'click');if(!/look again/i.test(side().textContent))return 'a wrong press is not noticed'}B.o.onPick(L[i],'click');if(!/that is it|right, first/i.test(side().textContent))return 'the right press is not noticed: '+L[i];const next=[...side().querySelectorAll('button')].find(e=>/next part/i.test(e.textContent));if(!next||next.hidden)return 'no way on after '+L[i];next.click();await wait(30)}return side().querySelector('h2').textContent===(L.length-1)+' of '+L.length+' on the first press'?'':'score: '+side().querySelector('h2').textContent})()`); if (r) wrong.push(r);
        }
      }
      const e = b.errors.filter(x => !/goatcounter/.test(x)); if (e.length) wrong.push('error ' + e[0].slice(0, 200)); n++; if (wrong.length) { bad.push(id); console.log('  WRONG ' + id + ': ' + wrong.join('; ')); }
    }
  } finally { await b.close(); }
}));
console.log(`${bad.length ? 'FAILED: ' + bad.length : 'PASS'}, ${n} models (${Math.round((Date.now() - t0) / 1000)} s)`); process.exit(bad.length ? 1 : 0);
