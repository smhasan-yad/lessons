// Pictures of the MRI chapters for the start page of the lesson, taken from the labs themselves: site/mri-physics/img/<lab>.webp, 800 x 600.
// Build the site first; the labs are opened from site/_site.
//   node lessons-src/site-tools/mri-pics.mjs [labs]
import { mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { address, launch } from './browser.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), out = join(root, 'site/mri-physics/img'), what = process.argv.slice(2);
// lab: [settings, number of the view, { zoom, wait ms, tags: keep the names in the picture, four: settings for four pictures in one }]
const PICS = {
  magnet: ['', 0, { zoom: 1.12, wait: 2600 }], spins: ['prog=se;tis=wm;TE=120', 0, { zoom: 1.25, wait: 900 }],
  contrast: ['', 0, { zoom: 1.5, four: ['proto=t1;find=tumour', 'proto=t2;find=tumour', 'proto=flair;find=tumour', 'proto=t1;gd=true;find=tumour'], wait: 1500 }], place: ['', 0, { zoom: 1.25, wait: 1500 }],
  sequence: ['kind=tse', 0, { wait: 900 }], kspace: ['', 0, { zoom: 1.34, wait: 1200 }], steady: ['', 0, { zoom: 1.3, wait: 2200 }], protocol: ['', 0, { zoom: 1.1, wait: 1800 }],
  mrartifacts: ['a=spike;s=90', 0, { zoom: 1.37, wait: 1800 }], moving: ['', 0, { zoom: 1.35, wait: 2500 }], flow: ['mode=tof', 0, { zoom: 1.5, wait: 6500 }], diffusion: ['view=tracts;seed=cst;model=two;tum=false', 0, { zoom: 1.15, wait: 5000 }],
  fmri: ['', 0, { zoom: 1.15, wait: 2500 }], special: ['mode=swi;out=mip;slices=8', 2, { zoom: 1.45, wait: 3500 }], mrperf: ['mode=asl', 2, { zoom: 1.5, wait: 4500 }], mrs: ['', 1, { wait: 2500 }],
};
const CSS = `.pick{position:fixed!important;left:0!important;top:0!important;width:800px!important;height:600px!important;z-index:999;border-radius:0!important;grid-area:auto!important;visibility:visible!important;display:block!important;background-color:#0f1c2d!important}.pick.film{background:#03060a}.rdy-hdr,#nav,.cbar,.lab-text,.console,.pick .cap,.pick .ov,.pick .hint,.pick .grow,.pick .leg,.pick .rule,.pick .tags,.pick .tag3,.pick svg.lead,.pick svg.wax{display:none!important}.lab-stage.ml,.ml .stage{contain:none!important;transform:none!important}`;
mkdirSync(out, { recursive: true }); const L = Object.keys(PICS).filter(k => !what.length || what.includes(k));
await Promise.all([0, 1, 2].map(async part => {
  const mine = L.filter((_, i) => i % 3 === part); if (!mine.length) return; const b = await launch({ width: 1440, height: 900 });
  const until = async x => { for (let i = 0; i < 200; i++) { if (await b.ev(x).catch(() => false)) return; await b.wait(80); } throw new Error('never: ' + x); };
  try {
    for (const id of mine) {
      const [q, n, o] = PICS[id], zoom = o.zoom || 1, take = async (q, f) => { await b.open(address('about.html')); await b.open(address('mri-physics/#' + id + (q ? '?' + q : ''))); await until(`!!(window.MRI&&MRI.now&&MRI.now.id==='${id}'&&MRI.now.c&&document.querySelector('.console'))`); await b.ev(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(CSS)};document.head.append(s);MRI.now.c.views[${n}].el.classList.add('pick')})()`); await b.wait(o.wait || 1200); const w = 800 / zoom, h = 600 / zoom; await b.shot(f, { x: (800 - w) / 2, y: (600 - h) / 2, width: w, height: h, scale: zoom }, 84); };
      const f = join(out, id + '.webp');
      if (!o.four) await take(q, f);
      else { // four pictures of the same slice, two by two
        const { readFileSync, rmSync } = await import('node:fs'), T = []; for (const [i, q] of o.four.entries()) { const t = join(out, `_${i}.webp`); await take(q, t); T.push('data:image/webp;base64,' + readFileSync(t).toString('base64')); rmSync(t); }
        await b.ev(`document.body.innerHTML='<div id=x style="position:fixed;left:0;top:0;z-index:9999;display:grid;grid-template-columns:399px 399px;gap:2px;width:800px;height:600px;background:#34506f">'+${JSON.stringify(T)}.map(s=>'<img src="'+s+'" style="width:399px;height:299px;object-fit:cover">').join('')+'</div>'`); await b.wait(500); await b.shot(f, { x: 0, y: 0, width: 800, height: 600 }, 84); }
      console.log(id, (statSync(f).size / 1e3).toFixed(0) + ' KB', [...new Set(b.errors.filter(e => !/goatcounter/.test(e)))].slice(0, 2).join(' | ')); b.errors.length = 0;
    }
  } finally { await b.close(); }
}));
