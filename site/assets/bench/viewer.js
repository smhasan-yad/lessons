// The page around the bench. One component for the big page (take-apart/) and for the stage inside a lesson.
//   const v = await RdyBench.open(element, { id: 'balloon', use: 0, page: true });    v.set({ part: 'hub' })    v.close()
// Two ways to handle a device, one slider: "Use it" (steps of the procedure) and "Take it apart" (closed, covers off, exploded, laid out).
// Shapes: MACHINES (models/*.js). Words: WORDS (models/*.words.js). What the monitor shows is computed from the shapes (monitor.js).
(function () {
  'use strict';
  const MACHINES = window.MACHINES = window.MACHINES || {}, WORDS = window.WORDS = window.WORDS || {}, ROOT = (document.currentScript && document.currentScript.src || '').replace(/viewer\.js.*$/, '');
  const STOPS = [[0, 'Closed'], [.3, 'Covers off'], [1, 'Exploded'], [2, 'Laid out']], BASE = { use: null, open: 0, part: '', see: false, cut: null, at: 0, run: false, flow: '', names: false, only: false, off: [], gone: [], tour: -1, mon: 1 };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- small helpers ----------
  /** Make an element: h('button.go', { onclick, 'aria-label': 'Next' }, 'Next') */
  function h(tag, attrs, ...kids) {
    const [name, ...cls] = tag.split('.'), e = document.createElement(name || 'div'); if (cls.length) e.className = cls.join(' ');
    for (const [k, v] of Object.entries(attrs || {})) { if (v === null || v === undefined) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (k === 'style') for (const q in v) e.style.setProperty(q, v[q]); else if (k === 'hidden' || k === 'disabled' || k === 'checked') e[k] = !!v; else e.setAttribute(k, v); }
    e.append(...kids.flat(4).filter(x => x !== null && x !== undefined && x !== false && x !== '')); return e;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const inline = s => { const keep = []; return esc(String(s).replace(/<math>.*?<\/math>/g, m => '\u0001' + (keep.push(m) - 1) + '\u0002')).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*\s][^*]*)\*/g, '<i>$1</i>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\[([^\]]+)\]\((#[^)\s]+)\)/g, '<a href="$2" data-go="$2">$1</a>').replace(/\u0001(\d+)\u0002/g, (_, n) => keep[n]); };   // formulas come as MathML
  const md = s => String(s).trim().split(/\n{2,}/).map(b => /^- /.test(b) ? '<ul>' + b.split(/\n(?=- )/).map(l => '<li>' + inline(l.slice(2)) + '</li>').join('') + '</ul>' : '<p>' + inline(b) + '</p>').join('');
  const PIC = { play: 'M4.5 3l8 5-8 5z', pause: 'M5 3v10M11 3v10', back: 'M10 3L5 8l5 5', close: 'M4 4l8 8M12 4l-8 8', whole: 'M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4', find: 'M7 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM10.5 10.5L14 14', photo: 'M2 5h3l1-2h4l1 2h3v8H2zM8 6.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6Z', eye: 'M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8ZM8 6.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Z', shut: 'M2 5.5C3.5 8 5.6 9.4 8 9.4s4.5-1.4 6-3.9M4.2 8.6l-1.3 1.7M8 9.4v2.2M11.8 8.6l1.3 1.7', grow: 'M9.5 6.5L14 2M10 2h4v4M6.5 9.5L2 14M6 14H2v-4', film: 'M2 3h12v10H2zM5 3v10M11 3v10', page: 'M6 3H3v10h10v-3M9 3h4v4M13 3L7.5 8.5' };
  const icon = k => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('class', 'icon'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="${PIC[k]}"/>`; return s; };
  const low = t => /^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t, keep = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('radyssey:bench') || '{}')[k]; const o = JSON.parse(localStorage.getItem('radyssey:bench') || '{}'); o[k] = v; localStorage.setItem('radyssey:bench', JSON.stringify(o)); } catch (e) { /* no storage */ } };
  const toOpen = x => { const q = clamp(x, 0, 1) * 3, i = Math.min(2, Math.floor(q)); return STOPS[i][0] + (STOPS[i + 1][0] - STOPS[i][0]) * (q - i); }, toX = t => { for (let i = 0; i < 3; i++) if (t <= STOPS[i + 1][0]) return (i + (t - STOPS[i][0]) / (STOPS[i + 1][0] - STOPS[i][0])) / 3; return 1; };
  const count = n => { if (window.radysseyEvent) window.radysseyEvent(n); };

  // ---------- loading ----------
  const script = f => RadyTheme.load('assets/bench/' + f);                                                // one list of loaded files for the whole page: ../theme.js
  const engine = () => Promise.all((window.THREE ? [] : ['three.min.js']).concat(window.THREE && THREE.OrbitControls ? [] : ['orbit.js'], ['kit.js', 'tissue.js', 'bench.js', 'flesh.js', 'acts.js', 'monitor.js']).map(script));
  const index = () => window.RDY_MODELS ? Promise.resolve() : script('models.js');
  /** Fetch a model with its words, and what it leans on. */
  const model = async id => { await index(); const m = RDY_MODELS.list[id]; if (!m) throw new Error('No model called ' + id); await engine(); await Promise.all((m.needs || []).concat(m.file, m.file + '.words').map(f => script('models/' + f + '.js'))); const D = MACHINES[id]; if (D && D.ready) await D.ready(); return m; };      // ready: a model may make its heavy solids beside the page first

  let live = null;                                                                                     // the bench draws with one graphics context, so one viewer at a time
  function Viewer(el, o) {
    const S = { m: o.id, ...BASE, c: {} }, page = !!o.page, words = o.words || null, tell = () => o.onWords && o.onWords(); let B = null, M = null, play = 0, wait = 0, quiz = null, search = '', flowCut = false, last = performance.now(), dead = false, aimed = null, raf = 0;
    const def = () => MACHINES[S.m], W = () => WORDS[S.m] || { t: S.m, p: {} }, twin = id => { const a = B && B.by && B.by.get(id); return a && a.o.twin && a.o.twin !== true ? a.o.twin : id; }, info = id => W().p[twin(id)] || { n: id, w: '' }, use = () => def().use, steps = () => (W().use || {}).steps || [], legs = () => steps().length - 1, using = () => S.use !== null;
    const sysName = k => (def().systems.find(q => q[0] === k) || ['', ''])[1], colour = k => `var(--s${def().systems.findIndex(q => q[0] === k) % 8 + 1})`, narrow = () => el.clientWidth <= 860;
    const listed = () => def().systems.flatMap(([k]) => B.parts.filter(p => p.sys === k && p.o.twin === undefined).map(p => p.id)), choices = () => (use() && use().set) || [], value = k => { const c = choices().find(q => q.k === k); return S.c[k] === undefined ? c && c.v : S.c[k]; }, settings = () => Object.fromEntries(choices().map(c => [c.k, value(c.k)]));

    // ---------- the page ----------
    const bench = h('div.bench', { role: 'application', tabindex: 0, 'aria-label': '3D model. Drag to turn, scroll or pinch to zoom, press a part for its description.' }), strip = h('div.strip'), side = h('div.side', { role: 'region', 'aria-label': 'Description' });
    const fit = () => { const w = el.clientWidth; el.classList.toggle('wide', !words && w >= (page ? 861 : 900)); el.classList.toggle('small', w < 600); };
    el.classList.add('rdy-view'); el.classList.toggle('stage', !page && !o.flow); el.classList.toggle('apart', !!words); fit(); el.replaceChildren(bench, strip); if (words) { words.classList.add('rdy-view', 'words'); words.replaceChildren(side); } else el.append(side);   // words: another element that shows the descriptions, beside the lesson's own text
    B = new Bench(bench, { name: id => info(id).n, onPick: pick, onHover: mark, tick: now => { if (seen()) M.tick(now); return 0; } }); const css = k => getComputedStyle(el).getPropertyValue(k).trim(); Bench.theme({ accent: css('--accent') || '#ffe14d', hover: css('--hover') || '#dce8f3', floor: css('--floor') || '#6f8aa6' });
    if (!B.r) bench.append(h('p.nogl', null, 'The 3D model needs WebGL. Switch on hardware acceleration in the browser settings, then reload. The descriptions work without it.'));
    const film = h('figure.mon', { hidden: true }), filmName = h('b'), filmText = h('span'), tools = h('div.tools', null, h('button', { type: 'button', title: 'Whole model (0)', 'aria-label': 'Show the whole model', onclick: whole }, icon('whole')), h('button.monb', { type: 'button', title: 'Monitor (m)', 'aria-label': 'Monitor', onclick: monitor }, icon('film')), h('button', { type: 'button', title: 'Save a picture', 'aria-label': 'Save a picture', onclick: () => h('a', { href: B.snap(), download: S.m + '.png' }).click() }, icon('photo')), !page && h('a', { title: 'Open the big page', 'aria-label': 'Open the big page', href: ROOT + '../../take-apart/#' + S.m }, icon('page')));
    film.append(h('figcaption', null, filmName, filmText), h('button.grow', { type: 'button', title: 'Larger or smaller', 'aria-label': 'Monitor larger or smaller', onclick: () => set({ mon: S.mon !== 2 ? 2 : apart() ? 3 : 1 }) }, icon('grow')));
    const hint = h('div.hint', null, matchMedia('(pointer: coarse)').matches ? 'Drag to turn, pinch to zoom, tap any part' : 'Drag to turn, scroll to zoom, press any part'), box = h('div.tour', { hidden: true, 'aria-live': 'polite' });
    const range = h('input', { type: 'range', min: 0, max: 1000, step: 1, oninput: () => { play = 0; using() ? set({ use: +(range.value / 1000 * legs()).toFixed(3) }) : set({ open: +toOpen(range.value / 1000).toFixed(3) }); } });
    const playing = h('button.play', { type: 'button', onclick: () => { if (play) play = 0; else { play = using() ? 2 : 1; wait = 0; if (using() && S.use >= legs() - .001) set({ use: 0 }); else if (!using() && S.open >= 1.999) { B.t = 0; set({ open: 0 }); } } slider(); } });
    const modes = h('div.modes', { role: 'group', 'aria-label': 'What to do with it' }), marks = h('div.marks'), now_ = h('button.now', { type: 'button', hidden: true, onclick: tell });
    bench.append(modes, tools, film, hint, box, now_, h('div.stops', { role: 'group' }, playing, h('div.track', null, range, marks))); const down = () => hint.classList.add('gone'); bench.addEventListener('pointerdown', down);

    // ---------- state ----------
    // cut: null means as this side of the page has it: whole on the table, use.cut while it is used
    const plain = () => using() && use().cut || '';
    function set(patch) { if (dead) return; const was = { ...S }; if (S.use === null && patch.use !== undefined && !S.cut) S.cut = null; Object.assign(S, patch); update(was); }
    function update(was) {
      const first = !was, has = k => first || S[k] !== was[k]; let fresh = false, D = null;
      if (has('m')) {
        fresh = true; search = ''; bench.classList.add('swap'); Object.assign(B.S, { sel: null, hover: null, open: S.open, cut: '' }); B.veil = null; B.load(def()); requestAnimationFrame(() => bench.classList.remove('swap')); if (M) { M.dispose(); M = null; } S.c = first ? S.c : {}; keep('seen:' + S.m, 1);
        const mo = def().use && def().use.monitor || def().monitor; if (mo && B.r) { M = new Monitor(B, film, mo); } aimed = null;
      }
      D = use(); if (S.use !== null && (!D || !steps().length)) S.use = null; if (S.use !== null) { S.use = clamp(S.use, 0, legs()); S.open = 0; } if (S.part && B.r && !B.by.has(S.part)) S.part = '';
      const enter = using() && (fresh || was && was.use === null), leave = !using() && was && was.use !== null && !fresh;
      if (S.cut === null) S.cut = plain(); if (enter) { if (D.run) S.run = true; aimed = null; } if (leave) { if (D && D.cut !== undefined && S.cut === D.cut) S.cut = ''; S.flow = ''; if (D && D.run) S.run = false; }
      if (B.r && (fresh || enter || leave || using() && (has('use') || has('c')))) { B.play(S.use, settings()); if (using() && D.flow) S.flow = D.flow(S.use, settings()) || ''; if (M && D && D.watch) { const w = using() ? D.watch(S.use, settings()) : D.rest; if (w) M.set(w); } }
      const flow = (B.flows || []).find(f => f.id === S.flow); if (!flow) S.flow = '';
      if (has('flow') && !first && !using()) { if (flow && (S.open < (flow.from || 0) || S.open >= (flow.until || .12))) S.open = flow.from ? 1 : 0; if (flow && flow.cut && !S.cut && S.tour < 0) { S.cut = flow.cut; flowCut = true; } else if (flowCut && !(flow && flow.cut)) { S.cut = ''; flowCut = false; } }
      if (has('part') && !S.part) { if (B.veil) B.unveil(); S.only = false; }
      B.set({ open: S.open, see: S.see, cut: S.cut, at: S.at, run: S.run, flow: S.flow, names: S.names, sel: S.part || null, only: S.only && S.part ? S.part : null, hide: new Set([...S.off, ...S.gone]) }, fresh || enter || leave);
      el.classList.toggle('using', using()); film.hidden = !seen(); film.classList.toggle('big', S.mon === 2); tools.querySelector('.monb').hidden = !M; tools.querySelector('.monb').setAttribute('aria-pressed', !!seen()); if (M) { M.size(S.mon === 2 ? 640 : 384); if (has('mon')) M.fresh = true; caption(); }
      if (using()) look(fresh || enter ? 0 : 900, fresh || enter); else if (fresh || leave || has('mon')) home(fresh ? 0 : 700); else if (has('open') && B.auto) B.inset(pads()); else if (has('flow') && S.tour < 0 && flow && flow.look) B.focus(flow.look, 900, flow.dir); else if ((has('cut') || has('flow')) && B.auto) home(900);
      controls(); slider(); if (S.open > .01 || S.tour >= 0 || S.use > .05) down();
      if (fresh || enter || leave || has('part') || has('only') || has('off') || has('gone')) draw(); else if (using() && !quiz) { if (was && Math.round(was.use) !== Math.round(S.use) || has('c')) draw(); else numbers(); }
      if (fresh || has('tour')) step(S.tour);
      if ((fresh || has('part')) && S.part && S.tour < 0 && B.r && !there(S.part) && !S.gone.includes(S.part) && !S.off.includes(B.by.get(S.part).sys)) { const w = steps().length ? moment(S.part) : null; if (w || using()) return set(w || { use: null, open: 1 }); }
      if (first && S.part && S.tour < 0) setTimeout(() => !dead && B.reveal(S.part), 60);
      if (words && was && (enter || has('part') && S.part)) tell(); if (o.onState) o.onState(S); if (page) { clearTimeout(update.t); update.t = setTimeout(write, 250); }
    }
    /** While a device is used the camera follows the steps, until the visitor turns the model; the next step that needs another view takes over again. */
    function look(ms, force) { const D = use(), L = D.look || [], i = Math.round(S.use); let q = null; for (let k = i; k >= 0 && !q; k--) q = L[k]; q = q || D.view || {}; if (q === aimed && !force) return; aimed = q; aim_(q, ms, force); }
    const home = (ms, t) => { if (!B.r) return; B.inset(pads(), !ms); B.home(ms, t); };
    function aim_(q, ms, now) { if (!B.r) return; const dir = q.dir || (def().view || {}).dir || [.55, .3, 1]; if (q.box) { const [c, s] = q.box, H = typeof s === 'number' ? [s, s, s] : s, b = new THREE.Box3(new THREE.Vector3(c[0] - H[0] / 2, c[1] - H[1] / 2, c[2] - H[2] / 2), new THREE.Vector3(c[0] + H[0] / 2, c[1] + H[1] / 2, c[2] + H[2] / 2)), d = new THREE.Vector3(...dir).normalize(), go = () => { const at = b.getCenter(new THREE.Vector3()); B.inset(pads(b, d), now && !ms); B.auto = false; B.go(at.clone().addScaledVector(d, B.dist(b, d, q.fill || .94)), at, ms); }; if (B.w) go(); else B.late = go; } else if (q.focus) { B.inset(pads(B.w ? B.bounds(B.S.open, q.focus.map(i => B.by.get(i)).filter(Boolean)) : null, new THREE.Vector3(...dir).normalize()), now && !ms); B.focus(q.focus, ms, dir); } else home(ms); }
    const same = (a, b) => a === b || Array.isArray(a) && a.join() === b.join();
    function write() { if (dead) return; const skip = using() ? ['open', 'flow', plain() === S.cut && 'cut', use().run && 'run'] : [!S.cut && 'cut'], q = Object.keys(BASE).filter(k => !same(S[k], BASE[k]) && !skip.includes(k)).map(k => k + '=' + encodeURIComponent(S[k] === true ? 1 : k === 'use' ? +S.use.toFixed(2) : S[k])), c = Object.keys(S.c); if (using() && c.length) q.push('c=' + c.map(k => k + ':' + S.c[k]).join(',')); const a = '#' + S.m + (q.length ? '?' + q.join('&') : ''); if (a !== location.hash) { write.own = a; try { history.replaceState(null, '', a); } catch (e) { /* some browsers forbid it for local files */ } } }

    // ---------- choosing parts ----------
    function pick(id, how) { down(); id = id && twin(id); if (quiz) return guess(id); if (!id) return S.part && set({ part: '' }); const p = S.part === id && how === 'click' ? '' : id; set({ part: p }); if (p && page && narrow()) bench.append(chip(id)); }
    function chip(id) { bench.querySelectorAll('.chip').forEach(e => e.remove()); const b = h('button.chip', { type: 'button', onclick: () => { b.remove(); side.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' }); } }, h('b', null, info(id).n), 'Read about it'); return b; }
    function mark(id) { side.querySelectorAll('.pl.on').forEach(e => e.classList.remove('on')); const e = id && side.querySelector(`.pl[data-id="${id}"]`); if (e) e.classList.add('on'); }
    const there = id => { const a = B.by && B.by.get(id); return !!a && a.state !== 'hidden'; };
    function show(id) { const a = B.by.get(id); set({ part: id, gone: S.gone.filter(q => q !== id), off: a ? S.off.filter(q => q !== a.sys) : S.off }); if (!using() || !inside(id)) B.reveal(id); }
    /** Is a part in the picture, once the camera has arrived? Its middle must be, and one of its corners: a thigh that a close-up lies inside cannot be seen. */
    function inside(id) { const a = B.by.get(id), c = B.cam.clone(), p = new THREE.Vector3(); if (!B.w || !there(id)) return true; c.position.copy(B.fly ? B.fly.b : B.cam.position); c.lookAt(B.fly ? B.fly.d : B.ctl.target); c.updateMatrixWorld(true); const on = q => { B.world(a, q, p).project(c); return Math.abs(p.x) < .92 && Math.abs(p.y) < .86; }; return on(a.box.getCenter(new THREE.Vector3())) && a.corners.some(on); }
    /** The moment of the use that shows a part which is not in the picture now, such as the vessel round a balloon: the nearest step first, then another choice (calcium only in a hard lesion), then moments between two steps. */
    function moment(id) {
      const n = legs(), s0 = settings(), now = using() ? Math.round(S.use) : 0, whole = [...Array(n + 1).keys()].sort((p, q) => Math.abs(p - now) - Math.abs(q - now) || p - q), part = [...Array(n * 4).keys()].filter(k => k % 4).map(k => k / 4);
      const now_only = [{}], other = choices().flatMap(c => (c.list || []).filter(q => q[0] !== s0[c.k]).map(q => ({ [c.k]: q[0] })));
      const first = () => { for (const [L, C] of [[whole, now_only], [part, now_only], [whole, other], [part, other]]) for (const c of C) for (const u of L) { B.play(u, { ...s0, ...c }); if (there(id)) return { use: u, c: { ...S.c, ...c } }; } return null; }, hit = first();
      B.play(S.use, settings()); return hit;
    }
    function whole() { if (B.veil) B.unveil(); if (using()) { aimed = null; look(600, true); } else home(700); }
    async function swap(m, patch) { if (m === S.m && !patch) return; stopQuiz(); play = 0; if (m !== S.m) { try { await model(m); } catch (e) { return fail(e); } } if (dead) return; set({ m, ...BASE, mon: S.mon, c: {}, ...patch }); if (S.part && S.tour < 0 && (!using() || !inside(S.part))) B.reveal(S.part); }
    function fail(e) { console.error(e); bench.append(h('p.nogl', null, 'This model could not be loaded. Check the connection and try again.')); }

    // ---------- side panel ----------
    const btn = (t, f, on) => h('button.btn', { type: 'button', 'aria-pressed': on === undefined ? null : !!on, onclick: f }, t), table = d => h('table', null, h('tbody', null, d.map(([p, q]) => h('tr', null, h('th', { scope: 'row', html: inline(p) }), h('td', { html: inline(q) })))));
    function draw() { if (quiz) return; const id = S.part, mode = S.m + id + using(); side.replaceChildren(id ? card(id) : using() ? guide() : overview()); if (side.dataset.mode !== mode) side.scrollTop = 0; side.dataset.mode = mode; }
    const mail = what => `mailto:smhasan.yad@gmail.com?subject=${encodeURIComponent('Radyssey: ' + what)}&body=${encodeURIComponent('What is wrong or missing:\n\n\nSource, if you have one:\n')}`;
    function card(id) {
      const i = info(id), a = B.by.get(id) || { sys: '', o: {} }, L = B.r ? listed() : Object.keys(W().p), n = L.indexOf(id), finer = a.o.opens && RDY_MODELS.list[a.o.opens] && a.o.opens !== S.m ? a.o.opens : null, out = a.pullTo && a.pullTo.lengthSq() > 0;
      const near = (k, t) => k ? h('button', { type: 'button', onclick: () => show(k) }, h('small', null, t), info(k).n) : h('span'), sec = (t, x) => x ? [h('h3', null, t), typeof x === 'string' ? h('div', { html: md(x) }) : x] : null;
      return h('article.card', { 'data-part': id }, h('button.back', { type: 'button', onclick: () => set({ part: '' }) }, icon('back'), using() ? 'Back to the steps' : 'All parts'), h('h2', null, i.n), h('p.sys', { style: { '--sc': colour(a.sys) } }, sysName(a.sys)), h('p.what', { html: inline(i.w || '') }),
        h('div.does', null, btn('Look closer', () => B.reveal(id)), btn(S.only ? 'Show the rest' : 'On its own', () => { set({ only: !S.only }); if (S.only) B.focus(id); }, S.only), !using() && btn(out ? 'Put back' : 'Pull out', () => { B.pull(); draw(); }, out), btn('Hide', () => set({ gone: [...S.gone, id], part: '' }))),
        finer && h('button.btn.go.finer', { type: 'button', onclick: () => swap(finer) }, 'Open it: ' + low(RDY_MODELS.list[finer].t)), sec('How it works', i.h), sec('In numbers', i.d && table(i.d)), sec('When it goes wrong', i.f), sec('For the engineer', i.e), sec('More', i.l && h('p.links', { html: i.l.map(([t, u]) => inline(`[${t}](${u})`)).join(' ') })), i.s && h('p.note', { html: 'In this model: ' + inline(i.s) }),
        n >= 0 && h('nav.next', { 'aria-label': 'Parts' }, near(L[n - 1], 'Previous'), near(L[n + 1], 'Next')));
    }
    let nums = null;
    function numbers() { if (!nums || !use().read) return; const d = use().read(S.use, settings()) || []; nums.replaceChildren(...d.map(([k, v, t]) => h('div', { class: t || null }, h('dt', null, k), h('dd', { html: inline(v) })))); }
    function caption() { if (!M) return; const w = M.S; filmName.textContent = w.name; filmText.textContent = w.text || 'computed from the model'; }
    /** Steps of the procedure: what is being done, live numbers, what can be changed. */
    function guide() {
      const U = W().use, L = steps(), i = Math.round(S.use), q = L[i], go = n => { play = 0; run(n); }; nums = h('dl.nums');
      const box_ = h('article.guide', null, h('p.count', null, `Step ${i + 1} of ${L.length}`), h('h2', null, q.t), h('div.txt', { html: md(q.x) }), q.m && M ? h('p.onmon', { html: '<b>On the monitor:</b> ' + inline(q.m) }) : null, q.w ? h('p.care', { html: '<b>Take care:</b> ' + inline(q.w) }) : null,
        h('div.turn', null, btn('Back', () => go(i - 1)), h('button.btn.go', { type: 'button', onclick: () => i >= L.length - 1 ? go(0) : go(i + 1) }, i >= L.length - 1 ? 'Start again' : 'Next: ' + low(L[i + 1].t))), nums, choices().length ? h('div.sets', null, choices().map(choice)) : null,
        h('h3', null, U.t[0].toUpperCase() + U.t.slice(1)), h('ol.steps', null, L.map((s, k) => h('li', null, h('button', { type: 'button', 'aria-current': k === i ? 'step' : null, onclick: () => go(k) }, s.t)))), U.s && h('p.note', { html: inline(U.s) }), srcs(), edu());
      box_.querySelector('.turn .btn').disabled = !i; numbers(); return box_;
    }
    function choice(c) {
      const v = value(c.k), put = x => set({ c: { ...S.c, [c.k]: x } }); if (c.list) return h('div.set', { role: 'group', 'aria-label': c.t }, h('span', null, c.t), h('div.seg', null, c.list.map(([x, t]) => h('button', { type: 'button', 'aria-pressed': x === v, onclick: () => put(x) }, t))));
      const out = h('output', null, `${v}${c.unit ? ' ' + c.unit : ''}`), r = h('input', { type: 'range', min: c.min, max: c.max, step: c.step || 1, value: v, 'aria-label': c.t, oninput: () => { out.textContent = `${+r.value}${c.unit ? ' ' + c.unit : ''}`; r.style.setProperty('--p', (r.value - c.min) / (c.max - c.min) * 100 + '%'); const keepDraw = draw; S.c = { ...S.c, [c.k]: +r.value }; B.play(S.use, settings()); if (M && use().watch) { const w = use().watch(S.use, settings()); if (w) M.set(w); } numbers(); if (use().flow) B.set({ flow: S.flow = use().flow(S.use, settings()) || '' }); void keepDraw; if (page) { clearTimeout(update.t); update.t = setTimeout(write, 250); } } }); r.style.setProperty('--p', (v - c.min) / (c.max - c.min) * 100 + '%'); return h('label.set', null, h('span', null, c.t, out), r);
    }
    const srcs = () => { const L = W().src; return L ? h('details.src', null, h('summary', null, 'Sources and what was checked'), h('ul', null, L.map(([t, u, x]) => h('li', { html: (u ? inline(`[${t}](${u})`) : inline(t)) + (x ? ': ' + inline(x) : '') }))), W().rev && h('p', null, W().rev)) : null; }, edu = () => h('p.edu', null, 'For education only, not for planning a procedure. ', h('a', { href: mail(W().t) }, 'Report an error'));
    function overview() {
      const w = W(), list = h('div.list'), hit = id => { const q = search.trim().toLowerCase(), i = info(id); return !q || (i.n + ' ' + (i.k || '') + ' ' + i.w).toLowerCase().includes(q); };
      const row = id => h('li', null, h('button.pl' + (S.gone.includes(id) ? '.gone' : ''), { type: 'button', 'data-id': id, onclick: () => show(id), onmouseenter: () => there(id) && B.hover(id), onmouseleave: () => B.hover(null) }, info(id).n));
      const fill = () => { list.replaceChildren(...def().systems.map(([k, n]) => { const L = (B.r ? listed().filter(id => B.by.get(id).sys === k) : k === def().systems[0][0] ? Object.keys(w.p) : []).filter(hit), off = S.off.includes(k); if (!L.length) return ''; return h('section' + (off ? '.off' : ''), { style: { '--sc': colour(k) } }, h('h3', null, h('span', null, n), h('button', { type: 'button', title: off ? 'Show these parts' : 'Hide these parts', 'aria-label': (off ? 'Show ' : 'Hide ') + low(n), 'aria-pressed': off, onclick: () => set({ off: off ? S.off.filter(x => x !== k) : [...S.off, k] }) }, icon(off ? 'shut' : 'eye'))), h('ul', null, L.map(row))); }).filter(Boolean)); if (!list.children.length) list.append(h('p.none', null, `No part matches “${search}”.`)); };
      const inp = h('input', { type: 'search', placeholder: 'Find a part', 'aria-label': 'Find a part', value: search, autocomplete: 'off', oninput: () => { search = inp.value; fill(); }, onkeydown: e => { const f = e.key === 'Enter' && list.querySelector('.pl'); if (f) f.click(); } }); fill();
      return h('article.all', null, h(page ? 'h1' : 'h2', null, w.t), h('div', { html: md(w.x || '') }), w.use && steps().length ? h('button.btn.go.finer', { type: 'button', onclick: () => set({ ...BASE, mon: S.mon, use: 0 }) }, 'Use it: ' + low(w.use.t)) : null, w.d && table(w.d), h('div.does', null, w.tour && w.tour.length ? btn('Guided tour', () => set({ tour: 0 })) : null, B.r && btn('Find the part', startQuiz), S.gone.length || S.off.length ? btn('Bring back hidden parts', () => set({ gone: [], off: [] })) : null), h('div.search', null, icon('find'), inp), list, w.s && h('p.note', { html: inline(w.s) }), srcs(), edu());
    }

    // ---------- controls ----------
    const seg = (name, list, now, f) => h('div.seg', { role: 'group', 'aria-label': name }, list.map(([k, t]) => h('button', { type: 'button', 'aria-pressed': k === now, onclick: () => f(k) }, t))), tog = (t, k) => h('label.tog', null, h('input', { type: 'checkbox', role: 'switch', checked: S[k], onchange: e => set({ [k]: e.target.checked }) }), h('span', null, t));
    let shown = '', options = false;      // beside a text the ways of looking wait behind one button
    function controls() {
      const key = [S.m, S.see, S.cut, S.flow, S.run, S.names, using()].join(); if (key === shown) return; shown = key; const F = using() ? [] : B.flows || [], spins = def().runs || !using() && (B.spins && B.spins.length || Object.values(B.frames || {}).some(f => f.rate) || (B.beams || []).some(b => b.o.run)), was = document.activeElement, at = strip.contains(was) ? [...strip.querySelectorAll('button,input')].indexOf(was) : -1, move = h('input', { type: 'range', min: -1, max: 1, step: .01, value: S.at, 'aria-label': 'Move the cut', oninput: () => { move.style.setProperty('--p', (+move.value + 1) * 50 + '%'); set({ at: +move.value }); } }), shells = B.parts.some(p => p.o.shell); move.style.setProperty('--p', (S.at + 1) * 50 + '%');
      strip.classList.toggle('shut', !!words && !options); strip.replaceChildren(words ? h('button.btn.opt', { type: 'button', 'aria-expanded': String(options), onclick: () => { options = !options; shown = ''; controls(); } }, options ? 'Fewer view options' : 'View options') : '', h('div.grp', null, seg('Cut open', [['', 'Whole'], ['half', 'Cut open'], ['quarter', 'Quarter out']], S.cut, k => { flowCut = false; set({ cut: k }); }), S.cut && h('label.move', null, h('span', null, 'Move the cut'), move)), F.length ? h('div.grp', null, h('span', null, 'Follow'), seg('Follow', [['', 'Nothing'], ...F.map(f => [f.id, f.name])], S.flow, k => set({ flow: k }))) : '', h('div.grp', null, shells ? tog('See through', 'see') : null, spins ? tog('Running', 'run') : null, tog('Names', 'names')));
      if (at >= 0) { const e = strip.querySelectorAll('button,input')[at]; if (e) e.focus(); }
      const can = use() && steps().length; modes.hidden = !can; modes.replaceChildren(h('button', { type: 'button', 'aria-pressed': using(), onclick: () => { play = 0; if (!using()) set({ ...BASE, mon: S.mon, use: 0 }); } }, 'Use it'), h('button', { type: 'button', 'aria-pressed': !using(), onclick: () => { play = 0; if (using()) set({ ...BASE, mon: S.mon }); } }, 'Take it apart'));
      const n = using() ? steps() : STOPS; marks.replaceChildren(...n.map((q, i) => h('button', { type: 'button', style: { left: i / (n.length - 1) * 100 + '%' }, title: using() ? q.t : null, 'aria-label': using() ? `Step ${i + 1}: ${q.t}` : null, onclick: () => { play = 0; using() ? run(i) : set({ open: q[0] }); } }, using() ? String(i + 1) : q[1])));
    }
    function slider() { const u = using(); if (words) { now_.hidden = !u; if (u) now_.textContent = `Step ${Math.round(S.use) + 1}: ${low(steps()[Math.round(S.use)].t)}`; } const x = u ? legs() ? S.use / legs() : 0 : toX(S.open); range.value = x * 1000; range.style.setProperty('--p', x * 100 + '%'); range.setAttribute('aria-label', u ? 'Moment of the procedure' : 'Take it apart'); range.setAttribute('aria-valuetext', u ? steps()[Math.round(S.use)].t : STOPS.reduce((a, b) => Math.abs(b[0] - S.open) < Math.abs(a[0] - S.open) ? b : a)[1]); [...marks.children].forEach((b, i) => b.setAttribute('aria-pressed', u ? Math.round(S.use) === i : Math.abs(STOPS[i][0] - S.open) < .02)); playing.replaceChildren(icon(play ? 'pause' : 'play')); playing.title = play ? 'Pause' : u ? 'Play the procedure' : 'Play: take it apart'; playing.setAttribute('aria-label', playing.title); }
    /** Run to a step and stop there. */
    let goal = null; function run(n) { n = clamp(n, 0, legs()); if (still() || Math.abs(n - S.use) > 1.6 || n < S.use - 1.01) { goal = null; return set({ use: n }); } goal = n; play = 3; slider(); }

    // ---------- guided tour ----------
    function step(i) { const T = W().tour || [], q = T[i], go = n => set({ tour: n }); if (!q) { if (!box.hidden) { box.hidden = true; if (B.auto) home(700); else B.inset(pads()); } return; } box.hidden = false; play = 0; box.replaceChildren(h('button.x', { type: 'button', 'aria-label': 'End the tour', onclick: () => go(-1) }, icon('close')), h('h2', null, q.t), h('div', { html: md(q.x) }), h('div.turn', null, h('span', null, `${i + 1} of ${T.length}`), h('button.btn', { type: 'button', disabled: !i, onclick: () => go(i - 1) }, 'Back'), h('button.btn.go', { type: 'button', onclick: () => go(T[i + 1] ? i + 1 : -1) }, T[i + 1] ? 'Next' : 'Done'))); B.inset(pads()); aim(q); }
    function aim(q) { const w = { ...q.set }, f = (B.flows || []).find(x => x.id === w.flow), near = q.focus || !w.part && f && f.look, dir = q.dir || !q.focus && !w.part && f && f.dir; if (f && f.cut && w.cut === undefined) w.cut = f.cut; set({ ...BASE, mon: S.mon, tour: S.tour, ...w }); setTimeout(() => { if (dead) return; if (w.part) B.reveal(w.part, q.focus, q.dir); else { B.unveil(); if (near || dir) B.focus(near || B.parts.filter(p => !p.o.aside && p.state !== 'hidden').map(p => p.id), 1100, dir); else home(1100); } }, 30); }
    /** The monitor. mon: 0 off, 1 small and folded away while the parts lie apart, 2 large, 3 small all the time. */
    function apart() { return !using() && S.open > .6; }
    function seen() { return M && (S.mon > 1 || S.mon === 1 && !apart()); }
    function monitor() { set({ mon: seen() ? 0 : apart() ? 3 : 1 }); }
    /** Pixels to keep free: buttons, slider, tour, monitor. The monitor stands top right; the model goes beside it or below it, where it comes out larger. b, d: what is looked at, and from where. */
    function pads(b, d) {
      const w = bench.clientWidth || 800, H = bench.clientHeight || 600, p = { t: 46, b: (w < 560 ? 84 : 74) + (words && using() ? 34 : 0), l: 0, r: 0 };
      if (!box.hidden) { if (box.offsetWidth > w * .62) p.b = Math.min(p.b + box.offsetHeight, H * .56); else { p.l = box.offsetWidth * .5; p.b += box.offsetHeight * .4; } }
      if (seen()) {
        const f = film.offsetWidth || Math.min(w * .3, 300), h_ = film.offsetHeight || f * 1.1, room = q => { const W1 = Math.max(60, w - q.l - q.r), H1 = Math.max(60, H - q.t - q.b); return shape ? Math.min(W1 / shape[0], H1 / shape[1]) : W1 * H1; }; let shape = null;
        if (B.w && !b && B.parts.length) { const L = def().view && def().view.list; b = B.bounds(B.S.open, L && B.S.open < .5 ? L.map(i => B.by.get(i)).filter(a => a && a.state !== 'hidden') : null); d = B.dirAt(B.S.open); }
        if (b && d && !b.isEmpty()) { const r = new THREE.Vector3(0, 1, 0).cross(d).normalize(), u = new THREE.Vector3().crossVectors(d, r), s = b.getSize(new THREE.Vector3()), q = v => Math.abs(v.x) * s.x + Math.abs(v.y) * s.y + Math.abs(v.z) * s.z; shape = [q(r) || 1, q(u) || 1]; }
        const beside = { ...p, r: p.r + f + 14 }, below = { ...p, t: 52 + h_ }; if (room(below) <= room(beside) * 1.02) return beside;
        if (shape) { const tall = shape[1] * room(below), mid = Math.max((p.t + H - p.b) / 2, 62 + h_ + tall / 2), t = 2 * mid - (H - p.b); if (t > p.t && t < below.t && (H - t - p.b) / shape[1] >= room(below)) below.t = t; } return below;
      }
      return p;
    }

    // ---------- find the part ----------
    function startQuiz() { const L = listed().filter(id => { const p = B.by.get(id); return p.o.tag !== false && !p.o.shell && !(use() && (use().only || []).includes(id)); }); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } set({ ...BASE, mon: 0, open: 1 }); const mine = quiz = { L: [], i: 0, ok: 0 }, t0 = performance.now(); B.quiz = true; B.home();
      side.replaceChildren(h('article.all', null, h('p.count', null, 'The parts move apart'), h('h2', null, 'Find the part'))); if (words) tell();
      // asked are only parts whose middle can be seen once everything has come to rest: a long catheter runs out of the picture
      const inside = id => { const a = B.by.get(id), p = B.world(a, a.box.getCenter(new THREE.Vector3()), new THREE.Vector3()).project(B.cam); return Math.abs(p.x) < .95 && p.y < .92 && p.y > -.66; };
      (function rest() { if (quiz !== mine || dead) return; const ms = performance.now() - t0; if (B.r && (Math.abs(B.t - 1) > .01 || ms < 900) && ms < 3000) return void setTimeout(rest, 60); const I = B.r ? L.filter(inside) : L; mine.L = (I.length > 3 ? I : L).slice(0, 10); ask(); })();
    }
    function stopQuiz() { if (!quiz) return; quiz = null; B.quiz = false; draw(); }
    function ask() {
      const q = quiz, id = q.L[q.i], n = q.L.length; if (!id) { const top = Math.max(q.ok, keep('best:' + S.m) || 0); keep('best:' + S.m, top); quiz = null; B.quiz = false; side.replaceChildren(h('article.all', null, h('h2', null, `${q.ok} of ${n} on the first press`), h('p', null, q.ok === n ? 'Every one.' : `Your best here is ${top}. The parts you missed are worth opening from the list.`), h('div.does', null, btn('Again', startQuiz), btn('Back to the parts', () => { set({ ...BASE }); draw(); })))); return; }
      q.tries = 0; side.replaceChildren(h('article.all', null, h('p.count', null, `Part ${q.i + 1} of ${n}`), h('h2', null, 'Press the ' + low(info(id).n)), h('p', { html: inline(info(id).w) }), q.say = h('p.say', { 'aria-live': 'polite' }), h('div.does', null, btn('Show me', () => { q.tries = 9; set({ part: id }); B.reveal(id); q.say.textContent = 'There it is.'; q.next.hidden = false; }), q.next = h('button.btn.go', { type: 'button', hidden: true, onclick: () => { q.i++; set({ part: '' }); whole(); ask(); } }, 'Next part'), btn('Stop', () => { stopQuiz(); set({ ...BASE }); }))));
    }
    function guess(id) { const q = quiz; if (!id || !q.next || !q.next.hidden) return; if (id === q.L[q.i]) { if (!q.tries) q.ok++; q.say.textContent = q.tries ? 'Yes, that is it.' : 'Right, first press.'; q.say.className = 'say right'; q.next.hidden = false; set({ part: id }); q.next.focus({ preventScroll: true }); } else { q.tries++; q.say.className = 'say wrong'; q.say.textContent = `That is the ${low(info(id).n)}. Look again.`; } }

    // ---------- keyboard, links, time ----------
    const keys = e => {
      const t = e.target, typing = /INPUT|TEXTAREA|SELECT/.test(t.tagName) && t.type !== 'range' && t.type !== 'checkbox'; if (dead || e.ctrlKey || e.metaKey || e.altKey || typing || !page && !el.contains(t) && !(words && words.contains(t))) return; const k = e.key.toLowerCase(), p = S.part, arrows = t.type !== 'range';
      if (k === 'escape') { if (S.tour >= 0) set({ tour: -1 }); else if (quiz) stopQuiz(); else if (p) set({ part: '' }); else return; } else if (k === 'f' && p) B.reveal(p); else if (k === 'i' && p) set({ only: !S.only }); else if (k === 'p' && p && !using()) { B.pull(); draw(); } else if (k === 'h' && p) set({ gone: [...S.gone, p], part: '' });
      else if (k === 'n') set({ names: !S.names }); else if (k === 'x') set({ see: !S.see }); else if (k === 'c') set({ cut: S.cut ? '' : 'half' }); else if (k === 'r') set({ run: !S.run }); else if (k === 'm' && M) monitor(); else if (k === '0') whole(); else if ('1234'.includes(k) && !using()) set({ open: STOPS[+k - 1][0] });
      else if (k === 'arrowright' && arrows && (S.tour >= 0 || using())) S.tour >= 0 ? set({ tour: Math.min(S.tour + 1, W().tour.length - 1) }) : run(Math.floor(S.use + 1.001)); else if (k === 'arrowleft' && arrows && (S.tour > 0 || using())) S.tour > 0 ? set({ tour: S.tour - 1 }) : run(Math.ceil(S.use - 1.001)); else return; e.preventDefault();
    };
    document.addEventListener('keydown', keys); side.addEventListener('click', e => { const a = e.target.closest('a[data-go]'); if (!a || page) return; const [m, q] = a.dataset.go.slice(1).split('?'); e.preventDefault(); swap(m, parse(q)); });
    (function tick(now) {
      if (dead) return; const dt = Math.min(.1, (now - last) / 1000); last = now; raf = requestAnimationFrame(tick); if (!play || document.hidden) return; if (wait > 0) { wait -= dt; return; }
      if (using()) { const i = goal !== null && goal < S.use ? Math.ceil(S.use) - 1 : Math.min(legs() - 1, Math.floor(S.use + 1e-6)), sec = (use().secs || [])[i] || 2.4, d = dt / sec; let n = S.use + (play === 3 && goal < S.use ? -d * 1.8 : d); if (play === 3) { if (goal >= S.use ? n >= goal : n <= goal) { n = goal; play = 0; goal = null; } } else { const q = Math.floor(S.use + 1e-6) + 1; if (n >= q) { n = q; wait = 1.6; } if (n >= legs()) { n = legs(); play = 0; count('use-finished-' + S.m); } } set({ use: n }); return; }
      let n = S.open + dt * (S.open < .3 ? .16 : S.open < 1 ? .28 : .42); for (const [q] of STOPS) if (S.open < q - 1e-4 && n >= q) { n = q; wait = 1; } if (n >= 2) { n = 2; play = 0; } set({ open: n });
    })(last);
    let wide = 0; const ro = new ResizeObserver(() => { fit(); const w = bench.clientWidth; if (w && Math.abs(w - wide) > 40) { wide = w; if (B.auto || using()) whole(); else B.inset(pads(), true); } }); ro.observe(bench); ro.observe(el);

    this.set = set; this.state = S; this.bench = B; this.swap = swap; Object.defineProperty(this, 'monitor', { get: () => M }); Object.defineProperty(this, 'asked', { get: () => quiz ? quiz.L.slice() : [] }); this.whole = whole;
    this.close = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', keys); ro.disconnect(); if (M) M.dispose(); B.dispose(); el.replaceChildren(); el.classList.remove('rdy-view', 'stage', 'using', 'wide', 'small', 'apart'); if (words) { words.replaceChildren(); words.classList.remove('rdy-view', 'words'); } if (live === this) live = null; };
    Object.assign(S, o.state || {}); update(null); this.write = write;
  }
  /** ?use=2&part=x -> { use: 2, part: 'x' } */
  function parse(q) { const s = {}; new URLSearchParams(q || '').forEach((v, k) => { if (k === 'c') { s.c = Object.fromEntries(v.split(',').filter(Boolean).map(p => { const [a, b] = p.split(':'); return [a, isNaN(+b) || b === '' ? b : +b]; })); return; } if (k === 'use') { s.use = Math.max(0, +v || 0); return; } const d = BASE[k]; if (d !== undefined) s[k] = typeof d === 'number' ? +v || 0 : typeof d === 'boolean' ? v === '1' : Array.isArray(d) ? v.split(',').filter(Boolean) : v; }); if (s.part && s.open === undefined && s.use === undefined) s.open = 1; if (s.open) s.open = clamp(s.open, 0, 2); return s; }

  window.RdyBench = {
    model, index, engine, parse, h, md, inline, STOPS, get live() { return live; },
    /** Put a model on the stage. o: id, page (the big page: address line, keyboard everywhere), words and onWords (an element beside the lesson's text that takes the descriptions, and what to do when they are wanted),
     *  signal (abort), flow (on a narrow screen the text runs on below the model instead of scrolling inside a fixed height), and the state to start with: use, open, part, ... */
    async open(el, o) { const { id, page, onState, words, onWords, signal, flow, ...state } = o; if (live && live.el === el && live.v) { const v = live.v; await v.swap(id, state); return v; } if (live) live.close(); el.classList.add('loading'); try { await model(id); } finally { el.classList.remove('loading'); } if (signal && signal.aborted) return null; if (live) live.close(); const v = new Viewer(el, { id, page, onState, words, onWords, flow, state }); live = v; v.el = el; v.v = v; count('bench-' + id); return v; },
    close() { if (live) live.close(); },
  };
})();
