// A picture of any page of the built site, for looking at it. Opens the files directly, no server.
//   node lessons-src/site-tools/shot.mjs <page> [--size 1440x900] [--mobile] [--light] [--full] [--scroll 800] [--do "script"] [--wait 800] [--out file.jpg]
//   <page>: "", take-apart/, "interventional-radiology/#/learn/kit/pta"; several pages: one picture each. Prints page errors and anything wider than the window.
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { address, launch } from './browser.mjs';
const site = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'site/_site'), a = process.argv.slice(2), val = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a.splice(i, 2)[1]; }, flag = k => { const i = a.indexOf('--' + k); return i >= 0 && !!a.splice(i, 1); };
const mobile = flag('mobile'), light = flag('light'), full = flag('full'), size = val('size', mobile ? '390x844' : '1440x900').split('x').map(Number), scroll = +val('scroll', 0), act = val('do', ''), hold = +val('wait', 900), out = val('out', ''), dir = val('dir', process.env.TEMP || '.');
const b = await launch({ width: size[0], height: size[1], mobile });
try {
  for (const [i, p] of (a.length ? a : ['']).entries()) {
    await b.open(address('about.html')); await b.ev(`localStorage.setItem('quarto-color-scheme','${light ? 'default' : 'alternate'}')`); b.errors.length = 0;
    await b.open(address(p)); await b.wait(hold); if (act) { const r = await b.ev(act); if (r !== undefined) console.log('  ', typeof r === 'string' ? r : JSON.stringify(r)); await b.wait(hold); }
    if (scroll) { await b.ev(`scrollTo(0,${scroll})`); await b.wait(500); }
    if (full) { const h = await b.ev('document.documentElement.scrollHeight'); await b.size(size[0], Math.min(h, 9000), mobile); await b.wait(600); }
    const f = out && a.length < 2 ? out : join(dir, (p || 'home').replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') + (mobile ? '_phone' : '') + (light ? '_light' : '') + '.jpg'); mkdirSync(dirname(f), { recursive: true }); await b.shot(f);
    const wide = await b.ev(`(()=>{const w=document.documentElement.clientWidth,o=[];for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(r.width&&r.right>w+1&&getComputedStyle(e).position!=='fixed'){let p=e.parentElement,ok=false;while(p&&p!==document.body){const s=getComputedStyle(p);if(/auto|scroll|hidden|clip/.test(s.overflowX)){ok=true;break}p=p.parentElement}if(!ok)o.push(e.tagName.toLowerCase()+'.'+String(e.className.baseVal??e.className).split(' ')[0]+' '+Math.round(r.right))}}return o.slice(0,4).join(', ')})()`);
    console.log(f + (wide ? '   WIDER THAN THE WINDOW: ' + wide : '') + (b.errors.length ? '\n   ' + [...new Set(b.errors)].slice(0, 5).join('\n   ').slice(0, 900) : '')); if (full) await b.size(size[0], size[1], mobile);
  }
} finally { await b.close(); }
