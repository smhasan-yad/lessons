// Builds the site: site/ (what you edit) -> site/_site (what is published).      node lessons-src/site-tools/build.mjs
//   1  writes the shared header and footer between their markers into every page of site/, so that each page also works on its own
//   2  makes the search index and the share pages (search.mjs, share.mjs)
//   3  copies everything to site/_site, puts a fingerprint on scripts and styles (?v=...), writes the sitemap. Files that start with _ stay out
//   4  checks: links to files that do not exist, addresses that used to work and no longer do
// Needs only Node 20 or later. GitHub Actions runs the same command on every push to main.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { course } from './course.mjs';
import { models } from './models.mjs';
import { mri } from './mri-index.mjs';
import { physics } from './physics-index.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), SITE = join(ROOT, 'site'), OUT = join(SITE, '_site'), PARTS = join(ROOT, 'lessons-src', 'parts'), BASE = 'https://www.radyssey.com/lessons/';
const SKIP = new Set(['_site']);
export const walk = (dir, out = []) => { for (const f of readdirSync(dir)) { if (SKIP.has(f)) continue; const p = join(dir, f); if (statSync(p).isDirectory()) walk(p, out); else out.push(p); } return out; };
const rel = p => relative(SITE, p).split('\\').join('/'), read = p => readFileSync(p, 'utf8'), save = (p, s) => { if (!existsSync(p) || read(p) !== s) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, s); return true; } return false; };

// ---------- 1. one header, one footer ----------
const logo = read(join(PARTS, 'logo.html')).trim(), header = read(join(PARTS, 'header.html')).trim().replace('{logo}', logo), footer = read(join(PARTS, 'footer.html')).trim();
/** The section a page belongs to, for the mark in the menu. */
const SECTION = p => /^(physics|mri-physics)\//.test(p) ? 'physics/' : /^(interventional-radiology|dsa-simulator|3d-vascular-anatomy)\//.test(p) ? 'interventional-radiology/' : /^take-apart\//.test(p) ? 'take-apart/' : /^progress\//.test(p) ? 'progress/' : p === 'about.html' ? 'about.html' : p === 'index.html' ? '' : null;
export function frame(html, path) {
  const up = path === '404.html' ? '/lessons/' : /<base href="[^"]+">/.test(html) ? '../' : '../'.repeat(path.split('/').length - 1) || './', sec = SECTION(path), put = (part, name) => part.replaceAll('{up}', up) && html.replace(new RegExp(`<!--rdy-${name}-->[\\s\\S]*?<!--/rdy-${name}-->`), () => `<!--rdy-${name}-->\n${part.replaceAll('{up}', up)}\n<!--/rdy-${name}-->`);
  html = put(sec === null ? header : header.replace(`<a href="{up}${sec}">`, `<a aria-current="page" href="{up}${sec}">`), 'hdr'); html = put(footer, 'ftr'); return html;
}

/** What counts towards progress: [id, title, things to try]. A lab is done when all of them are ticked, a machine or a lab without any once it has been opened. */
const physicsItems = Y => Y.order.filter(i => Y.machines[i] || Y.labs.some(l => l[0] === i)).map(i => { const l = Y.labs.find(l => l[0] === i); return l ? [i, l[1].t, l[1].n] : [i, Y.machines[i].t, 0]; });
const mriItems = () => [['scanner', 'Inside the scanner', 0], ...mri().labs.map(([id, l]) => [id, l.t, l.n])];
/** The short list the home page needs for "12 of 55 done". */
const tally = (C, Y) => ({ ph: physicsItems(Y), mr: mriItems(), ir: C.modules.flatMap(m => m.topics.map(t => `${m.key}/${t.id}`)) });
/** Numbers and lists that pages quote, counted from the lessons: <!--=mcq-->243<!--/=--> */
function numbers() {
  const C = course(), M = models(true), Y = physics(), all = [...C.modules.flatMap(m => m.topics), ...C.mcq, ...C.cards], firm = all.filter(x => (x.refs || []).some(r => C.sources[r] && C.sources[r].type !== 'book')).length;
  return { models: Object.keys(M.list).length, parts: Object.values(M.list).reduce((a, m) => a + m.parts, 0), mcq: C.mcq.length, cards: C.cards.length, topics: C.modules.flatMap(m => m.topics).length, sources: Object.keys(C.sources).length, checked: `${firm} of ${all.length}`, gallery: up => gallery(M, up), labs: Y.labs.length + mri().labs.length, phyq: Y.count.q, tally: () => JSON.stringify(tally(C, Y)).replace(/</g, '\\u003c'),
    facts: JSON.stringify({ modules: C.modules.map(m => ({ key: m.key, title: m.title, topics: m.topics.map(t => t.id), names: m.topics.map(t => t.title), q: C.mcq.filter(q => q.section === m.key).map(q => q.id) })), cases: C.cases.map(c => [c.k, c.n]), chapters: Y.groups.map(g => [g.t, g.items]), models: Object.entries(M.list).map(([id, m]) => [id, m.t]), physics: physicsItems(Y), mri: mriItems() }).replace(/</g, '\\u003c') };
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), ROOM = { us: 'us', mr: 'mr', xr: 'xr', ct: 'ct', nm: 'nm', safe: 'safe' };
// The gallery of models: one section for each family of the filter row. The groups of the Interventional family keep their old addresses (#room-in ...) on their first tile.
const gallery = (M, up) => {
  const has = M.groups.filter(([g]) => Object.values(M.list).some(m => m.g === g)), of = g => Object.entries(M.list).filter(([, m]) => m.g === g), ir = has.filter(([g]) => !ROOM[g]);
  const tile = (id, m, group, first) => `<li${first ? ` id="room-${m.g}"` : ''}><a class="tile" href="#${id}" data-id="${id}" data-find="${esc([m.t, m.w, m.use, group].filter(Boolean).join(' ').toLowerCase())}" title="${m.parts} parts${m.use ? `, and how to ${esc(m.use)}` : ''}"><span class="pic"><img src="${up}assets/posters/${id}.webp" alt="" loading="lazy" width="800" height="600"><img class="open" src="${up}assets/posters/${id}-open.webp" alt="" loading="lazy" width="800" height="600"></span><b>${esc(m.t)}</b><span>${esc(m.w)}</span></a></li>`;
  const section = (key, room, name, items) => `<section class="room-${room}" id="room-${key}" data-name="${esc(name)}"><h2>${esc(name)} <small>${items.length}</small></h2><ul class="tiles">\n${items.join('\n')}\n</ul></section>`;
  return [section('ir', 'ir', 'Interventional', ir.flatMap(([g, name]) => of(g).map(([id, m], i) => tile(id, m, name, i === 0)))), ...has.filter(([g]) => ROOM[g]).map(([g, name]) => section(g, ROOM[g], name, of(g).map(([id, m]) => tile(id, m, name))))].join('\n');
};
const fill = (html, n, path) => html.replace(/<!--=(\w+)-->[\s\S]*?<!--\/=-->/g, (all, k) => n[k] === undefined ? all : `<!--=${k}-->${typeof n[k] === 'function' ? k === 'tally' ? n[k]() : '\n' + n[k]('../'.repeat(path.split('/').length - 1)) + '\n' : n[k]}<!--/=-->`);

export async function build({ quiet } = {}) {
  const t0 = Date.now(), say = s => { if (!quiet) console.log(s); }; let touched = 0;
  const { share } = await import('./share.mjs'), { index } = await import('./search.mjs');
  share(frame); await index(); const n = numbers();
  for (const p of walk(SITE).filter(f => f.endsWith('.html'))) { const s = read(p); if (!s.includes('<!--rdy-hdr-->')) continue; if (save(p, frame(fill(s, n, rel(p)), rel(p)))) touched++; }

  // ---------- 3. publishable copy ----------
  rmSync(OUT, { recursive: true, force: true }); const files = walk(SITE).filter(p => !/(^|\/)(_|\.)/.test(rel(p)) || rel(p) === '.nojekyll' || /^assets\/bench\/models\/_\w+\.js$/.test(rel(p))), stamp = new Map(), have = new Set(files.map(rel));
  for (const p of files) stamp.set(rel(p), createHash('sha1').update(readFileSync(p)).digest('hex').slice(0, 8));
  const miss = [], version = createHash('sha1').update([...stamp].filter(([k]) => /\.(js|css)$/.test(k)).map(q => q.join()).join()).digest('hex').slice(0, 8);      // scripts that load others read it from <html data-v="...">
  for (const p of files) {
    const r = rel(p), o = join(OUT, r); mkdirSync(dirname(o), { recursive: true });
    if (!r.endsWith('.html')) { copyFileSync(p, o); continue; }
    const src = read(p), from = posix.join(posix.dirname(r), (src.match(/<base href="([^"]+)">/) || [])[1] || ''), html = src.replace(/(<(?:script|link|img|source|a|iframe)\b[^>]*?\s(?:src|href|srcset)=")([^"]+)(")/g, (all, a, url, z) => {
      if (/^(https?:|mailto:|data:|#|\/|javascript:)/.test(url)) return all; const [bare] = url.split(/[?#]/); if (!bare) return all;
      let t = posix.normalize(posix.join(from, bare)); if (t === './' || t === '.') t = ''; if (t === '' || t.endsWith('/')) t += 'index.html';
      if (!have.has(t)) { miss.push(`${r}: ${url}`); return all; }
      return /\.(js|css)$/.test(bare) ? a + bare + '?v=' + stamp.get(t) + (url.includes('#') ? '#' + url.split('#')[1] : '') + z : all;
    });
    writeFileSync(o, html.replace(/<html\b/, `<html data-v="${version}"`));
  }
  writeFileSync(join(OUT, '.nojekyll'), '');

  const pages = [...have].filter(p => p.endsWith('.html') && p !== '404.html' && !/<meta name="robots" content="noindex/.test(read(join(SITE, p)))).sort(), when = p => { try { return execFileSync('git', ['log', '-1', '--format=%cs', '--', join('site', p)], { cwd: ROOT, encoding: 'utf8' }).trim() || new Date().toISOString().slice(0, 10); } catch { return new Date().toISOString().slice(0, 10); } };
  writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${BASE + p.replace(/index\.html$/, '')}</loc><lastmod>${when(p)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);

  // ---------- 4. checks ----------
  const old = read(join(ROOT, 'lessons-src', 'site-tools', 'addresses.txt')).split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#')), lost = old.filter(a => !existsSync(join(OUT, a === '' ? 'index.html' : a.endsWith('/') ? a + 'index.html' : a)));
  miss.forEach(m => console.log('MISSING  ' + m)); lost.forEach(a => console.log('LOST ADDRESS  ' + a));
  say(`${files.length} files, ${pages.length} pages, ${touched} headers refreshed, ${(files.reduce((a, p) => a + statSync(p).size, 0) / 1e6).toFixed(1)} MB, ${Date.now() - t0} ms`);
  return miss.length + lost.length;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exit(await build() ? 1 : 0);
