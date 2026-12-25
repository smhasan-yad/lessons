// Still pictures of the 3D models, so that pages show them without loading any 3D: site/assets/posters/<id>.webp (the view named "poster" in the words) and <id>-open.webp (exploded).
//   node lessons-src/site-tools/posters.mjs [ids]                 only those named, or every model whose files are newer than its picture
//   node lessons-src/site-tools/posters.mjs --hero carm us mr     site/assets/posters/hero/<id>-0.webp, -1, -2: closed, exploded, laid out, in the frame of the live model on the home page (frame() in home.js)
//   node lessons-src/site-tools/posters.mjs --film carm 29        site/assets/posters/film/carm-640/00.webp ...: from closed to laid out, for the slider of the home page on phones
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch } from './browser.mjs';
import { models } from './models.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), dir = join(root, 'site/assets/posters'), from = join(root, 'site/assets/bench/models'), page = pathToFileURL(join(root, 'site/take-apart/_bench.html')).href, args = process.argv.slice(2);
const CSS = '.rdy-view{display:block!important}.rdy-view>.strip,.rdy-view>.side,.rdy-view .bench>:not(canvas){display:none!important}.rdy-view .bench{height:100vh!important;min-height:0!important;background:none!important}';
const W = 800, H = 600, Q = .78, save = (f, d) => { mkdirSync(dirname(f), { recursive: true }); const b = Buffer.from(d.split(',')[1], 'base64'); writeFileSync(f, b); return b.length; };
/** Opens a model without any controls round it, in a window of w x h. */
async function stage(b, id, q = '', pad = { l: 0, r: 0, t: 0, b: 0 }) {
  await b.open(`${page}?${Math.random()}#${id}?mon=0${q ? '&' + q : ''}`); for (let i = 0; i < 120 && !await b.ev('!!(window.V||window.ERR)'); i++) await b.wait(60); const e = await b.ev('window.ERR?String(ERR.stack||ERR):""'); if (e) throw new Error(id + ': ' + e);
  await b.ev(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(CSS)};document.head.append(s);const B=V.bench;B.inset=function(p,n){return Bench.prototype.inset.call(this,${JSON.stringify(pad)},true)};B.S.quality='high';B.w=0;B.resize();V.whole();return 1})()`); await calm(b);
}
const calm = async b => { for (let k = 0, last = ''; k < 90; k++) { await b.wait(50); const q = await b.ev('(()=>{const B=V.bench;return Math.abs(B.t-B.S.open)<.001&&!B.fly?B.cam.position.toArray().map(x=>x.toFixed(3)).join():"m"+Math.random()})()'); if (q === last) return; last = q; } };
/** The picture in w x h. back: [x, y] of the light behind the machine as shares of the picture; then it has no see-through parts and is half as heavy. */
const shot = (b, w, h, quality, back) => b.ev(`(()=>{const B=V.bench;B.paint(0,true);const c=document.createElement('canvas');c.width=${w};c.height=${h};const g=c.getContext('2d'),K=${JSON.stringify(back || null)};if(K){const R=g.createRadialGradient(0,0,0,0,0,1);R.addColorStop(0,'#36536f');R.addColorStop(.46,'#1f354e');R.addColorStop(1,'#111f31');g.save();g.translate(K[0]*c.width,K[1]*c.height);g.scale(.8*c.width,.9*c.height);g.fillStyle=R;g.fillRect(-3,-3,6,6);g.restore();}g.imageSmoothingQuality='high';g.drawImage(B.cv,0,0,${w},${h});return c.toDataURL('image/webp',${quality})})()`);
const { list, WORDS } = models(true);
if (args[0] === '--hero') {
  const w = 2000, h = 1000; await Promise.all(args.slice(1).map(async id => { const b = await launch({ width: w, height: h }), out = []; try { await stage(b, id, '', { l: w * .2, r: w * .08, t: h * .03, b: h * .04 });
    for (const k of [0, 1, 2]) { await b.ev(`(()=>{V.set({open:${k}});const B=V.bench;B.t=${k};B.pose();B.sleep();B.dirty=B.shade=true;B.home(0);return 1})()`); await calm(b); for (let i = 0; i < 80 && await b.ev('V.bench.acc') < 28; i++) await b.wait(50); out.push(save(join(dir, 'hero', `${id}-${k}.webp`), await b.ev(`(()=>{const B=V.bench;B.present();/* glass adds its light to what lies behind it; a picture file can only cover, so it covers a little more */const gl=B.cv.getContext('webgl2'),W=B.cv.width,H=B.cv.height,p=new Uint8Array(W*H*4),k=document.createElement('canvas');gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,p);k.width=W;k.height=H;const q=new ImageData(W,H),d=q.data;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=((H-1-y)*W+x)*4,o=(y*W+x)*4,a=Math.max(p[i],p[i+1],p[i+2],p[i+3]);if(!a)continue;d[o]=p[i]*255/a;d[o+1]=p[i+1]*255/a;d[o+2]=p[i+2]*255/a;d[o+3]=a}k.getContext('2d').putImageData(q,0,0);const c=document.createElement('canvas');c.width=${w};c.height=${h};const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(k,0,0,${w},${h});return c.toDataURL('image/webp',.84)})()`))); }
    console.log(`${id}: ${out.map(x => (x / 1e3).toFixed(0) + ' KB').join(', ')}`); } finally { await b.close(); } }));
} else if (args[0] === '--film') {
  const id = args[1], n = +args[2] || 28;
  await Promise.all([[640, 427, .66, { l: 0, r: 0, t: 0, b: 0 }, [.5, .4], 2]].map(async ([w, h, q, pad, back, skip]) => { const b = await launch({ width: w, height: h }); let sum = 0;
    try { await stage(b, id, '', pad); for (let i = 0; i < n; i += skip) { const t = i / (n - 1) * 2; await b.ev(`(()=>{V.set({open:${t}});const B=V.bench;B.t=${t};B.pose();B.sleep();B.dirty=true;B.home(0);return 1})()`); await b.wait(140); await calm(b); sum += save(join(dir, 'film', `${id}-${w}`, String(i).padStart(2, '0') + '.webp'), await shot(b, w, h, q, back)); } console.log(`${id}: ${Math.ceil(n / skip)} pictures of ${w} x ${h}, ${(sum / 1e3).toFixed(0)} KB`); } finally { await b.close(); } }));
} else {
  const when = f => existsSync(f) ? statSync(f).mtimeMs : 0, ids = args.length ? args : Object.keys(list).filter(id => Math.max(...['.js', '.words.js'].map(e => when(join(from, list[id].file + e)))) > when(join(dir, id + '-open.webp'))), half = ids.length > 3 ? [ids.filter((_, i) => i % 2), ids.filter((_, i) => !(i % 2))] : [ids];
  await Promise.all(half.map(async ids => { const b = await launch({ width: W, height: H }); try { for (const id of ids) { const out = []; for (const [q, f] of [[WORDS[id].poster || 'open=0', ''], ['open=1', '-open']]) { await stage(b, id, q); await b.wait(500); out.push(save(join(dir, id + f + '.webp'), await shot(b, W, H, Q))); } console.log(`${id}: ${out.map(x => (x / 1e3).toFixed(0) + ' KB').join(', ')}`); } } finally { await b.close(); } }));
}
