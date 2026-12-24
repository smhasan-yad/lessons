// The run simulator, its six cases and the 3D anatomy at addresses of their own. Each page is the IR course opened at that place, with its own title, text and share picture,
// so it can be linked, found and sent to someone. Made from site/interventional-radiology/index.html at every build: change that page, or the texts here, never the results.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { course } from './course.mjs';
const SITE = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'site'), BASE = 'https://www.radyssey.com/lessons/', esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const cut = (s, n = 200) => s.length <= n ? s : s.slice(0, n - 1).replace(/[\s,;:.]+\S*$/, '') + '…';

/** Every page: folder, title, what it is about (also the description), what the reader does there, the place in the course. */
export const pages = () => [
  { dir: 'dsa-simulator', title: 'DSA run simulator', start: '#/dsa?m=sim', text: 'Place the catheter, set rate, volume and C-arm angle, and acquire a digital subtraction angiogram in a 3D angiography room. The contrast follows flow physics. Remask, shift pixels, make a roadmap and read time–density curves.',
    steps: ['Pick a case and read the brief, or practise freely.', 'Place the catheter in the vessel you want to study.', 'Set the injection rate, the volume and the C-arm angle, then acquire the run.', 'Go through the frames, remask, shift pixels and read the time–density curve.', 'Compare your run with the goal of the case.'] },
  { dir: '3d-vascular-anatomy', title: '3D vascular anatomy for IR', start: '#/explorer', text: 'Turn the arteries, veins and portal system of a segmented body, take the systems apart, and press any vessel to read its origin, territory and catheter. With guided tours, variants, cut planes, a vessel quiz and a route planner.',
    steps: ['Turn and zoom the arteries, veins and portal system.', 'Take the body apart: skeleton, veins, arteries, organs and portal veins side by side.', 'Follow a guided tour or switch on a normal variant.', 'Cut bone and organs away to see how the vessels lie against them.', 'Name the pulsing vessel, or plan a catheter route from access to target.'] },
  ...course().cases.map(c => ({ dir: 'dsa-simulator/' + c.k, case: c.k, title: c.n, start: '#/dsa?m=sim&case=' + c.k, text: c.brief.replace(/\s+/g, ' '),
    steps: ['Read the brief.', 'Place the catheter and set the rate, the volume and the angle.', 'Acquire the run and go through the frames.', 'See how your run compares with the goal, and what the case teaches.'] })),
];

export function share(frame) {
  const ir = readFileSync(join(SITE, 'interventional-radiology/index.html'), 'utf8').replace(/\r\n/g, '\n'), put = (s, re, to) => { if (!re.test(s)) throw new Error('share.mjs: not found in the course page: ' + re); return s.replace(re, () => to); };
  for (const p of pages()) {
    const up = '../'.repeat(p.dir.split('/').length), url = BASE + p.dir + '/', title = (p.case ? 'Simulator case: ' : '') + p.title, meta = (k, v) => [new RegExp(`<meta ${k}" content="[^"]*">`), `<meta ${k}" content="${esc(v)}">`]; let s = ir;
    s = put(s, /<title>[^<]*<\/title>/, `<title>${esc(title)} – Radyssey</title>`); s = put(s, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
    for (const [re, to] of [meta('name="description', cut(p.text)), meta('property="og:title', title), meta('property="og:description', cut(p.text)), meta('property="og:image', url + 'card.png'), meta('property="og:url', url)]) s = put(s, re, to);
    s = put(s, /<meta charset="utf-8">/, `<meta charset="utf-8">\n<!-- made by lessons-src/site-tools/share.mjs, do not edit -->\n<base href="${up}interventional-radiology/">`);
    s = put(s, /<main id="main">[\s\S]*?<\/main>/, `<main id="main"><div class="page"><h1>${esc(p.title)}</h1><p class="lead">${esc(p.text)}</p><h2>What you will do</h2><ol>${p.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="loading" role="status">Loading the ${p.start === '#/explorer' ? '3D anatomy' : 'simulator'}</p><noscript><p class="loading">It is interactive and needs JavaScript.</p></noscript></div></main>\n<script>window.IR_START=${JSON.stringify(p.start)}</script>`);
    s = frame(s.replace(/\n<!--private:[^\n]*-->/, ''), p.dir + '/index.html'); const f = join(SITE, p.dir, 'index.html'); mkdirSync(dirname(f), { recursive: true }); if (!existsSync(f) || readFileSync(f, 'utf8') !== s) writeFileSync(f, s);
  }
}
