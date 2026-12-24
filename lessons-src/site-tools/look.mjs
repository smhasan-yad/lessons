// Pictures of 3D models without opening a browser by hand.
//   node lessons-src/site-tools/look.mjs balloon                       closed, exploded, laid out, cut, and every step of its use, on one sheet
//   node lessons-src/site-tools/look.mjs --view 'balloon?use=3' 'balloon?open=1&part=hub'       single views
//   --only use,cut,exploded: just these groups of pictures   --out dir (default: the system's temp folder)   --size 1400x860   --mobile
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch } from './browser.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), args = process.argv.slice(2), take = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args.splice(i, 2)[1]; }, flag = k => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true; };
const out = take('--out', join(tmpdir(), 'radyssey-look')), [W, H] = take('--size', '1400x860').split('x').map(Number), mobile = flag('--mobile'), only = (take('--only', '') || '').split(',').filter(Boolean), single = flag('--view'), page = pathToFileURL(join(root, 'site', 'take-apart', '_bench.html')).href; mkdirSync(out, { recursive: true });
export const still = async (b, max = 70) => { for (let k = 0, last = ''; k < max; k++) { await b.wait(80); const q = await b.ev('(()=>{const B=RdyBench.live&&RdyBench.live.bench;if(!B||!B.r)return "x";return Math.abs(B.t-B.S.open)<.001&&!B.fly&&!B.parts.some(p=>p.pull.distanceToSquared(p.pullTo)>1e-9*B.size*B.size)?[...B.cam.position.toArray(),B.off.x,B.off.y].map(x=>x.toFixed(3)).join():"moving"+Math.random()})()'); if (q === last) return; last = q; } };
const sheet = async (file, pics, cols = 3) => { const s = await launch({ width: 1920, height: 30 + Math.ceil(pics.length / cols) * Math.round(1920 / cols * H / W + 24) }); await s.ev(`document.body.style.cssText='margin:0;background:#222;color:#fff;font:14px sans-serif;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px';document.body.innerHTML=${JSON.stringify(pics.map(([f, n]) => `<figure style="margin:0"><img style="width:100%;display:block" src="data:image/jpeg;base64,${readFileSync(f).toString('base64')}">${n}</figure>`).join(''))};Promise.all([...document.images].map(i=>i.decode())).then(()=>1)`); await s.shot(file); await s.close(); };
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const b = await launch({ width: W, height: H, mobile }); let bad = 0;
  try {
    let turn = 0; const go = async (id, state) => { await b.open(page + '?' + ++turn + '#' + id + (state ? '?' + state : '')); for (let i = 0; i < 100 && !await b.ev('!!(window.V||window.ERR)'); i++) await b.wait(80); const e = await b.ev('window.ERR?String(ERR.stack||ERR):""'); if (e) throw new Error(e); await still(b); };
    if (single) for (const [i, v] of args.entries()) { const [id, q] = v.replace(/^#/, '').split('?'); await go(id, q); await b.away(); await b.wait(900); const f = join(out, `view-${i + 1}.jpg`); await b.shot(f); console.log(f + '   ' + v); }
    else for (const id of args) {
      await go(id); const n = await b.ev(`((WORDS['${id}'].use||{}).steps||[]).length`), L = [['open=0', 'closed'], ['open=1', 'exploded'], ['open=2', 'laid out'], ['cut=half', 'cut']], pics = []; for (let i = 0; i < n; i++) L.push(['use=' + i, 'use ' + (i + 1)]); for (let i = 0; i < await b.ev(`(WORDS['${id}'].tour||[]).length`); i++) L.push(['tour=' + i, 'tour ' + (i + 1)]);
      for (const [q, name] of only.length ? L.filter(v => only.some(o => v[1] === o || v[1].split(' ')[0] === o)) : L) { await b.ev(`(s=>{V.set({use:null,open:0,part:'',cut:'',flow:'',tour:-1,see:false});V.set(s)})(RdyBench.parse('${q}'))`); await still(b); await b.away(); await b.wait(420); const f = join(out, `${id}-${name.replace(' ', '')}.jpg`); await b.shot(f); pics.push([f, name]); }
      const f = join(out, id + '-sheet.jpg'); await sheet(f, pics); const w = await b.ev(`(()=>{const B=V.bench;return [B.parts.length,B.info.tris,B.parts.reduce((a,p)=>a+p.meshes.length,0)]})()`); console.log(`${f}   ${w[0]} parts, ${(w[1] / 1e3).toFixed(0)} thousand triangles, ${w[2]} meshes`);
    }
    for (const e of [...new Set(b.errors)]) { bad++; console.log('ERROR  ' + String(e).slice(0, 600)); }
  } catch (e) { bad++; console.log('FAILED  ' + (e.stack || e)); b.errors.slice(0, 5).forEach(x => console.log('  ' + String(x).slice(0, 500))); } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
}
