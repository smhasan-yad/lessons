// SPECT: the camera walks round the patient, shadows become a slice, and slices of the heart become a map.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig } = App, { tracer: R, nuc: N, nuclab: Q, clamp, TAU } = IL, D = Math.PI / 180, org = R.org, ORG = R.ORG;
  // rods in six groups, millimetres across
  const RODS = [4.8, 6.4, 7.9, 9.5, 11.1, 12.7], rods = () => { const L = [[0, 0, 108, 108, 0, .15]]; RODS.forEach((d, k) => { const a = (k * 60 + 30) * D, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux; for (let i = 0; ; i++) { const r = 16 + d + i * d * 2 * .866; if (r + d > 100) break; for (let j = 0; j <= i; j++) { const v = (j - i / 2) * 2 * d; if (Math.abs(v) > r * .5) continue; L.push([r * ux + v * vx, r * uy + v * vy, d / 2, d / 2, 60, null]); } } }); return L; };
  const OBJ = {
    spine: { n: 'Bone: spine', agent: 'mdp', t: 3, z: 1066, num: 112, px: 4.4, thick: 5, spots: R.SPOTS, fov: 400, organs: ['bone', 'kidney'], w: 'Bone scan, slice through L3' },
    brain: { n: 'Brain: dopamine', agent: 'dat', t: 4, z: 1666, cy: 0, num: 80, px: 3.6, fov: 204, thick: 4, r: 145, v: 120, s: 35, organs: ['brain'], region: 'head', w: 'I-123 ioflupane, slice through the striatum' },
    flow: { n: 'Brain: blood flow', agent: 'hmpao', t: .6, z: 1672, cy: 0, num: 80, px: 3.6, fov: 204, thick: 4, r: 145, v: 120, s: 20, organs: ['brain'], w: 'Tc-99m exametazime' },
    heart: { n: 'Heart, one slice', agent: 'mibi', t: .8, z: 1258, num: 96, px: 4.8, fov: 390, thick: 5, organs: ['heart', 'liver'], w: 'Tc-99m tetrofosmin' },
    cyl: { n: 'Even cylinder', list: [[0, 0, 105, 105, 12, .15]], num: 96, px: 3.6, fov: 250, w: 'Water with the same activity everywhere' },
    rods: { n: 'Rods', list: rods(), num: 128, px: 2.4, fov: 226, w: 'Rods of ' + RODS.join(', ').replace(/, ([^,]*)$/, ' and $1') + ' mm' },
    dots: { n: 'Points in air', list: [[0, 0, 2.2, 2.2, 900, 0], [78, -28, 2.2, 2.2, 900, 0], [-52, 60, 2.2, 2.2, 900, 0]], num: 128, px: 2.4, fov: 240, w: 'Three thin tubes of technetium' },
  };
  const PARK = [[28, -1, 1665, 15.5, .22, 'deep'], [-28, -1, 1665, 15.5, .3, 'deep']], STROKE = [[-46, 6, 1676, 26, .18]];
  const CASE = { spine: [['mets', 'Metastasis'], ['none', 'No finding']], brain: [['none', 'No finding'], ['park', 'Parkinson disease']], flow: [['none', 'No finding'], ['mca', 'Stroke']] };
  const HC = { normal: ['Normal', null, null], isch: ['Reduced flow under stress', ['LAD', .42], null], scar: ['Scar', ['RCA', .3], ['RCA', .3]] }, HZ = Array.from({ length: 22 }, (_, i) => 1190 + i * 6.4);
  App.station({
    id: 'spect', title: 'SPECT', nav: 'SPECT: walk round the patient', find: 'tomography sinogram filtered back projection OSEM iterative reconstruction Butterworth cut-off attenuation correction Chang CT centre of rotation arc views step and shoot orbit myocardial perfusion short axis polar map bull eye DaTSCAN ioflupane HMPAO stress rest ring artefact motion Jaszczak',
    lede: 'One view cannot tell front from back. Sixty views from all round the patient can. Watch the shadows become a slice.',
    state: { mode: 'slice', obj: 'spine', cs: 'mets', views: 60, arc: 360, start: 0, time: 25, radius: 230, algo: 'fbp', cut: .25, iter: 4, ac: 'no', sc: false, rr: false, off: 0, move: 0, plot: 'prof', truth: false, hc: 'isch', shift: 0, play: true },
    preset(o) { const q = {}; if (o.hc) q.mode = 'heart'; if (o.obj) { q.mode = 'slice'; q.radius = OBJ[o.obj] ? OBJ[o.obj].r || (OBJ[o.obj].list ? 150 : 230) : 230; q.cs = CASE[o.obj] ? CASE[o.obj][0][0] : 'none'; if (o.obj === 'heart') { q.arc = 180; q.start = -45; } else q.arc = 360; const b = OBJ[o.obj]; if (b) { q.views = b.v || 60; q.time = b.s || 25; } } return { ...q, ...o }; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.18fr "c d" 1fr / minmax(0,1.05fr) minmax(0,1fr)');
      const slice = () => S.mode === 'slice', ob = () => slice() ? OBJ[S.obj] : OBJ.heart, YC = 14, ZH = 330, BED = ['gc.pallet', 'gc.mattress'];
      const sc = c.machine('a', { parts: { gc: { only: ['head1', 'col1', 'pallet', 'mattress'] }, g2: { of: 'gc', only: ['head2', 'col2'] } }, world: { at: [0, YC, ZH], rot: [180, 0, 0] }, floor: null, light: [-.55, 1.2, 1], view: { dir: [.7, .3, 1], fill: 1, list: ['gc.pallet'] }, info: { 'g2.head2': { n: 'Second head' }, 'g2.col2': { n: 'Collimator of the second head' } }, hint: 'Each head stops at every view and counts', tick });
      const film = c.film('b', { cap: 'Slice' }), sino = c.film('c', { cap: 'Sinogram', window: false, onPick: (x, y, ph) => { if (!E) return; S.play = false; go_ = false; const m = S.views / 2, v = clamp(Math.round(y), 0, S.views - 1); at = v % m; p = 1; stand(); chart(); } }), map = c.graphic('c', { cap: 'Polar maps', paint: maps, onPick: (x, y, ph) => { const s = hitSeg(x, y); if (s !== seg) { seg = s; map.redraw(); } } }), ch = c.chart('d', { cap: 'Counts in this view' });
      const mover = new T3.Group(); sc.add(mover); const own = { add: o => mover.add(...sc.own(o)), get gone() { return sc.gone; }, set dirty(v) { sc.invalidate(); } }, person = App.patient3d(own, { pose: 'down', organs: ['bone'], region: 'all', s: 3.8, look: { skin: { base: .03, rim: .38 }, bone: { base: .02, rim: .07 } } });
      const glow = App.glow((f, q, o) => c.run(f, q, o), { size: 11 }), beams = App.streaks(160), scr = Sh.screen(256, 256), edge = Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, .8), can = new T3.Group(), rnd = IL.rng(3); scr.renderOrder = 5; mover.add(...sc.own(glow.points, scr, edge)); sc.add(beams.obj, can);
      const curve3 = ['#ffe14d', '#7fd0ff'].map(col => { const l = Sh.line([[0, 0, 0], [0, 0, 1]], new T3.Color(col).getHex(), 1); l.renderOrder = 9; l.frustumCulled = false; return l; }); sc.ride('gc:rot', curve3[0]); sc.ride('g2:rot', curve3[1]);
      // ---------- one slice ----------
      let E = null, part = null, done = [0, 0], at = 0, p = 1, go_ = false, seen = '', itn = 0, itc = 0, H = null, seg = -1, dirty3 = true, cnt = 0;
      const views = () => { const a0 = S.start * D, a1 = S.arc * D; return Array.from({ length: S.views }, (_, i) => a0 + a1 * i / S.views); }, ang = v => S.start + S.arc * v / S.views;
      const args = () => { const o = ob(), k = CASE[S.obj] && S.cs, q = { n: o.num, px: o.px, views: S.views, arc: S.arc, start: S.start, time: S.time, radius: S.radius, algo: S.algo, cut: S.cut * o.px / 10, iter: S.iter, subsets: Math.min(6, Math.max(1, Math.floor(S.views / 4))), ac: S.ac === 'no' ? false : S.ac === 'chang' ? 'chang' : true, sc: S.sc, rr: S.rr, off: S.off / o.px, seed: 7, wantSino: true, wantTruth: true, each: S.algo === 'osem' };
        if (S.move) q.motion = { at: .5, dy: 0, dx: S.move }; if (o.list) return { ...q, phantom: o.list, agent: 'mdp', E: 140.5, y: .89, sf: S.obj === 'dots' ? 0 : .33 }; if (S.shift) q.acshift = [S.shift, 0]; return { ...q, agent: o.agent, t: o.t, z: o.z, cy: o.cy || 0, thick: o.thick, spots: k === 'mets' ? o.spots : undefined, defect: k === 'park' ? PARK : k === 'mca' ? STROKE : undefined }; };
      /** The last result belongs to the settings on the screen. While a new one is being counted, the old one must not be read with the new number of views. */
      const mine = () => !!E && E.v === S.views && E.of === S.obj;
      const go = c.live(async (draft, stale) => { const again = seen !== key(), v = S.views, of = S.obj; const r = await c.run('tracer.spect', args(), { pri: 1 }); if (stale()) return; E = r; E.v = v; E.of = of; E.imgs = Array.isArray(r.img) ? r.img : [r.img]; E.rot = R.rotor(r.n, 1, views(), {}); part = new Float32Array(r.n * r.n); done = [0, 0]; measure(); cnt = E.total; if (again) { seen = key(); start(); } else { p = go_ ? p : 1; if (!go_) { fill(1); itn = E.imgs.length; } } show(); c.touch(); });
      const key = () => [S.obj, S.cs, S.views, S.arc, S.start, S.mode].join();
      const start = () => { if (App.still.matches || !S.play) { go_ = false; p = 1; at = S.views / 2 - 1; fill(1); itn = E ? E.imgs.length : 0; stand(); return; } go_ = true; p = 0; at = 0; itn = 0; if (part) part.fill(0); done = [0, 0]; };
      /** Add the views that have been taken to the growing picture. */
      function fill(u) { if (!mine() || !slice()) return; const m = S.views / 2, k = Math.min(m, Math.floor(u * m + 1e-6)); for (const h of [0, 1]) while (done[h] < k) { const v = h * m + done[h], row = E.sino.subarray(v * E.n, (v + 1) * E.n); E.rot.back(R.ramp(row, S.algo === 'bp' ? 'none' : 'butter', S.algo === 'fbp' ? S.cut * E.px / 10 : .25, 5), v, part); done[h]++; } }
      const final = () => { const L = E.imgs; return L[clamp((itn || L.length) - 1, 0, L.length - 1)]; }, hi = a => { const s = Array.from(a).filter(v => v > 0).sort((x, y) => x - y); return s.length ? s[Math.floor(s.length * (S.obj === 'dots' ? .9995 : .996))] : 1; };
      function show() {
        if (!mine() || !slice()) return; const n = E.n, whole = p >= 1 && !go_, a = S.truth ? E.truth : whole ? final() : part, top = S.obj === 'cyl' && whole ? hi(E.imgs[E.imgs.length - 1]) * 1.05 : hi(a), low = S.algo === 'bp' && !S.truth ? IL.quantile(a, .3, 3) : 0; const m0 = side(); film.set({ a: mid(a, n, m0), w: m0, h: m0, mm: E.px, wc: (top + low) / 2, ww: Math.max(1e-9, top - low), map: ob().list ? 'grey' : 'hot', key: S.obj + S.algo + whole + S.truth + S.ac, unit: S.truth || S.algo !== 'bp' && whole ? 'kBq/ml' : '', fmt: v => sig(v, 2) });
        film.caption(S.truth ? 'The truth' : whole ? { bp: 'Plain back projection', fbp: 'Filtered back projection', osem: `Iterative, round ${Math.min(itn || S.iter, S.iter)} of ${S.iter}` }[S.algo] : 'Growing with every view', whole || S.truth ? ob().w : `${2 * done[0]} of ${S.views} views`); film.corner('bl', ob().list ? '' : 'R').corner('tr', ob().list ? '' : 'L'); film.marks(S.truth || !whole ? [] : ringsOf()); picture3(a, top, low); sinogram(); chart();
      }
      /** The part of the slice that is worth looking at. */
      const side = () => 2 * Math.round(Math.min(E.n, (ob().fov || 1e9) / E.px) / 2), mid = (a, n, m) => { if (m >= n) return a; const o = (n - m) >> 1, b = new Float32Array(m * m); for (let j = 0; j < m; j++) b.set(a.subarray((j + o) * n + o, (j + o) * n + o + m), j * m); return b; };
      function sinogram() { const n = E.n, m = S.views / 2, k = Math.floor(p * m + 1e-6), a = new Float32Array(n * S.views); for (const h of [0, 1]) for (let v = 0; v < k; v++) a.set(E.sino.subarray((h * m + v) * n, (h * m + v + 1) * n), (h * m + v) * n); if (!E.smax) E.smax = IL.quantile(E.sino, .998, 3); sino.set({ a, w: n, h: S.views, mm: [1, n * .4 / S.views], wc: E.smax / 2, ww: E.smax, map: 'hot', key: 's', win: false, sharp: true, unit: 'counts' }); sino.caption('Sinogram', `each row is one view, ${fmt(S.arc)}° from top to bottom`); const L = [0, 1].map(h => ({ line: [[-.5, h * m + at], [n - .5, h * m + at]], exact: true, thin: true, width: 1.4, color: h ? '#7fd0ff' : '#ffe14d' })); sino.marks(L); }
      // ---------- measurements ----------
      let M = {}; const mean = (a, x, y, r) => { const n = E.n, q = (n - 1) / 2, cy = ob().cy || 0; let s = 0, k = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (((i - q) * E.px - x) ** 2 + ((j - q) * E.px + cy - y) ** 2 < r * r) { s += a[j * n + i]; k++; } return s / (k || 1); }, annulus = (a, r0, r1) => { const n = E.n, q = (n - 1) / 2; let s = 0, k = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r = Math.hypot(i - q, j - q) * E.px; if (r > r0 && r < r1) { s += a[j * n + i]; k++; } } return s / (k || 1); };
      const width = a => { const n = E.n, q = (n - 1) / 2, L = []; for (let i = 0; i < n; i++) { let s = 0; for (let j = Math.floor(q) - 5; j <= Math.ceil(q) + 5; j++) s += a[j * n + i]; L.push([(i - q) * E.px, s]); } const mid = L.filter(v => Math.abs(v[0]) < 40), top = Math.max(...mid.map(v => v[1])), e = s => { const K = s > 0 ? mid : mid.slice().reverse(); let x = null; for (let i = 1; i < K.length; i++) if (K[i - 1][1] >= top / 2 && K[i][1] < top / 2) { const u = (K[i - 1][1] - top / 2) / (K[i - 1][1] - K[i][1]); x = K[i - 1][0] + u * (K[i][0] - K[i - 1][0]); } return x; }; const a1 = e(1), b1 = e(-1); return a1 === null || b1 === null ? NaN : a1 - b1; };
      function measure() { const a = E.imgs[E.imgs.length - 1], t = E.truth; M = {}; if (S.obj === 'cyl') M.cup = 100 * mean(a, 0, 0, 24) / annulus(a, 72, 92); if (S.obj === 'dots') M.fw = width(a); if (S.obj === 'spine') { M.k = mean(a, 0, 14, 9) / Math.max(1e-9, mean(a, 0, 66, 7)); } if (S.obj === 'brain') { const bg = (mean(a, 18, 62, 11) + mean(a, -18, 62, 11)) / 2; M.put = [-1, 1].map(s => mean(a, 27 * s, -3, 7) / bg - 1); M.cau = [-1, 1].map(s => mean(a, 13 * s, -22, 6) / bg - 1); } if (S.obj === 'flow') M.as = mean(a, -46, 6, 14) / Math.max(1e-9, mean(a, 46, 6, 14)); }
      const pt = (x, y) => [(side() - 1) / 2 + x / E.px, (side() - 1) / 2 + (y - (ob().cy || 0)) / E.px], ring = (x, y, r, text, color) => { const [u, v] = pt(x, y); return { ring: [u, v, r / E.px, r / E.px], exact: true, thin: true, text, color }; };
      const ringsOf = () => S.obj === 'brain' ? [ring(27, -3, 7, 'putamen'), ring(-27, -3, 7), ring(13, -22, 6, 'caudate', '#7fd0ff'), ring(-13, -22, 6, undefined, '#7fd0ff'), ring(18, 62, 11, 'reference', '#b6c8da'), ring(-18, 62, 11, undefined, '#b6c8da')] : S.obj === 'cyl' ? [ring(0, 0, 24, 'middle')] : [];
      // ---------- the camera ----------
      let clear = false;
      function stand() { if (!sc.ok) return; if (!clear) { clear = true; sc.B.set({ only: ['gc.pallet', 'gc.mattress', 'gc.col1', 'g2.col2'] }); } const z = ob().z || 1100, r = S.radius, m = S.views / 2, a = ang(at), b = ang(m + at); mover.position.z = -z; sc.B.shift(BED, [0, 0, z - 1750]); sc.B.turn('gc:rot', -a); sc.B.turn('g2:rot', -b + 180); sc.B.shift(['gc.head1', 'gc.col1'], [0, r - 262, 0]); sc.B.shift(['g2.head2', 'g2.col2'], [0, 262 - r, 0]); if (mine() && slice()) [0, 1].forEach(h => { const v = h * m + Math.floor(at), n = E.n, top = E.smax || IL.quantile(E.sino, .998, 3) || 1, s = h ? -1 : 1, L = []; for (let i = 0; i < n; i++) L.push([(i - (n - 1) / 2) * E.px * s, s * (r - 6 - 74 * Math.min(1.3, (E.sino[v * n + i] || 0) / top)), ZH]); Sh.setLine(curve3[h], L); }); curve3.forEach(l => { l.visible = slice(); }); dirty3 = true; }
      function picture3(a, top, low = 0) { const n = E.n, z = ob().z || 1100, w = n * E.px, cy = ob().cy || 0, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), im = g.createImageData(n, n), H_ = App.MAPS.hot; for (let i = 0; i < n * n; i++) { const v = clamp((a[i] - low) / (top - low) * 255, 0, 255) | 0; im.data[i * 4] = H_[v * 3]; im.data[i * 4 + 1] = H_[v * 3 + 1]; im.data[i * 4 + 2] = H_[v * 3 + 2]; im.data[i * 4 + 3] = Math.min(235, v * 3); } g.putImageData(im, 0, 0); scr.g.clearRect(0, 0, 256, 256); scr.g.imageSmoothingEnabled = true; scr.g.drawImage(cv, 0, 0, 256, 256); scr.flush(); scr.place([-w / 2, cy - w / 2, z], [w, 0, 0], [0, w, 0]); const q = w / 2 * .98; Sh.setLine(edge, [[-q, cy - q, z], [q, cy - q, z], [q, cy + q, z], [-q, cy + q, z], [-q, cy - q, z]]); sc.invalidate(); }
      function tick(t, dt) {
        if (App.still.matches || !S.play) { const d = dirty3; dirty3 = false; return d ? 2 : 0; } cl += dt * 7; while (cl > 1) { cl--; const o = ob(), z = o.z || 1100; let q = null; if (o.list) { const L = o.list.filter(e => e[4] > 0), e = L[Math.floor(rnd() * L.length)], f = TAU * rnd(), k = Math.sqrt(rnd()); q = [e[0] + e[2] * k * Math.cos(f), e[1] + e[3] * k * Math.sin(f), z + (rnd() - .5) * 120]; } else for (let i = 0; i < 25; i++) { const g = glow.pick(rnd); if (!g) break; if (Math.abs(g[2] - z) < 170) { q = g; break; } } if (!q) break; const h = rnd() < .5 ? 0 : 1, a = ang(h * S.views / 2 + at) * D, d = [Math.sin(a), -Math.cos(a), 0], L = S.radius - (q[0] * d[0] + q[1] * d[1]), f = [q[0], q[1], q[2] - z]; beams.add(f, [f[0] + d[0] * L, f[1] + d[1] * L, f[2]], h ? [.5, .82, 1] : [1, .9, .4], { v: 900, tail: 100 }); } const k = beams.step(dt), d = dirty3; dirty3 = false; return d ? 2 : k ? 1 : 0;
      } let cl = 0;
      const tint = () => { if (ob().list) return; const v = R.curve(ob().agent, ob().t); if (!slice() || S.obj === 'heart') v[org.liver] *= .5; glow.set(v); };
      function room() {
        if (!sc.ok) return; const o = ob(); person.visible = !o.list; glow.points.visible = !o.list; can.clear(); if (o.list) { const cyl = (r, h, col, op, x, y) => { const m = new T3.Mesh(new T3.CylinderGeometry(r, r, h, r > 20 ? 48 : 12), op); m.rotation.x = Math.PI / 2; m.position.set(x, y, 0); m.renderOrder = 6; return m; }, L = o.list, big = S.obj !== 'dots'; if (big) can.add(cyl(108, 200, 0, App.ghost('#9fc4e8', { base: S.obj === 'cyl' ? .2 : .05, rim: .5 }), 0, 0)); const mat = App.beam('#ffb24d', S.obj === 'cyl' ? .12 : .75); L.forEach((e, i) => { if (e[4] > 0) can.add(cyl(e[2], S.obj === 'dots' ? 60 : 160, 0, mat, e[0], e[1])); }); sc.own(can); }
        else { const k = CASE[S.obj] && slice() && S.cs; glow.load({ spots: k === 'mets' ? R.SPOTS : undefined }).then(() => { if (!c.alive) return; tint(); sc.invalidate(); }, () => {}); }
        const cam = sc.B.cam, k = Math.tan(cam.fov * Math.PI / 360), head = S.obj === 'brain' || S.obj === 'flow', W = 1050, H1 = 900, r = Math.max(W / 2 / k / cam.aspect, H1 / 2 / k), d = [.42, -.3, .95], l = Math.hypot(...d); sc.look(d.map(v => v / l * r), [0, 0, 0], was ? 600 : 0); was = true; stand();
      } let was = false;
      // ---------- the heart in three dimensions ----------
      const goH = c.live(async (draft, stale) => {
        if (draft) return; film.busy(.05); const W = HC[S.hc], P = Math.max(1, Math.min(4, App.pool.N >> 1)), base = { n: 64, px: 6.4, thick: 6.4, views: 60, arc: 180, start: -45, time: S.time, radius: S.radius, algo: 'osem', iter: S.iter, subsets: 6, rr: S.rr, sc: S.sc, ac: S.ac !== 'no', acshift: S.shift ? [S.shift, 0] : undefined, post: S.rr ? 9 : 11, motion: S.move ? { at: .5, dy: 0, dx: S.move } : undefined };
        const jobs = []; let ok = 0; [W[1], W[2]].forEach((t, k) => { const d = t ? Q.territory(...t) : undefined; for (let i = 0; i < P; i++) { const a0 = Math.round(i * HZ.length / P), a1 = Math.round((i + 1) * HZ.length / P); jobs.push(c.run('nuclab.heart', { ...base, A: k ? 800 : 800, defect: d, seed: 3 + k, zs: HZ.slice(a0, a1) }, { pri: 1 }).then(r => { ok++; if (c.alive && !stale()) film.busy(ok / P / 2); return r; })); } }); const L = await Promise.all(jobs); if (stale()) return; film.busy(null);
        const join = K => { const n = K[0].n, vol = new Float32Array(n * n * HZ.length); let q = 0, total = 0; for (const r of K) { vol.set(r.vol, q); q += r.vol.length; total += r.total; } return { vol, n, px: K[0].px, zs: HZ, total }; }; H = [join(L.slice(0, P)), join(L.slice(P))].map(s => { const pol = Q.polar(s, 120); return { ...s, pol, seg: Q.segments(pol, 120) }; }); cnt = H[0].total; heart(); c.touch();
      });
      const CUTS = [28, 20, 12, 4, -4, -12, -20, -28];
      function heart() {
        if (!H || slice()) return; const N0 = 40, w = N0 * 4 + 6, h = N0 * 4 + 14, a = new Float32Array(w * h), tops = H.map(s => { let m = 0; for (const v of s.pol) if (v > m) m = v; return m; }); H.forEach((s, k) => CUTS.forEach((t, i) => { const q = Q.shortAxis(s, t, N0, 2.5), x0 = (i % 4) * (N0 + 2), y0 = ((i / 4 | 0) * 2 + k) * (N0 + 2) + (i / 4 | 0) * 6; for (let y = 0; y < N0; y++) for (let x = 0; x < N0; x++) a[(y + y0) * w + x + x0] = q[y * N0 + x] / tops[k] * 100; }));
        film.set({ a, w, h, mm: 2.5, wc: 50, ww: 100, map: 'hot', key: 'heart', unit: '%' }); film.caption('Short axis, apex to base', 'rows 1 and 3 under stress, rows 2 and 4 at rest'); film.corner('bl', '').corner('tr', ''); film.marks([0, 1, 2, 3].map(i => ({ text: i % 2 ? 'rest' : 'stress', at: [1, i * 42 + (i > 1 ? 6 : 0) + 5], color: i % 2 ? '#7fd0ff' : '#ffe14d' }))); map.redraw(); chart();
      }
      const geo = (w, h) => { const top = 46, r = Math.min((w - 40) / 4, (h - top - 42) / 2); return [0, 1].map(k => [w * (k ? .74 : .26), top + r + 2, r]); }; function hitSeg(x, y) { const G = geo(map.w, map.h); for (const [cx, cy, r] of G) { const s = Q.segAt((x - cx) / r, (y - cy) / r); if (s >= 0) return s; } return -1; }
      function maps(g, w, h) {
        if (!H) return; geo(w, h).forEach(([cx, cy, r], k) => { const s = H[k], N0 = 120, cv = document.createElement('canvas'); cv.width = cv.height = N0; const q = cv.getContext('2d'), im = q.createImageData(N0, N0); let top = 0; for (const v of s.pol) if (v > top) top = v; for (let i = 0; i < s.pol.length; i++) { const v = s.pol[i]; if (v !== v) continue; const u = clamp(v / top * 255, 0, 255) | 0; for (let e = 0; e < 3; e++) im.data[i * 4 + e] = App.MAPS.hot[u * 3 + e]; im.data[i * 4 + 3] = 255; } q.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(cv, cx - r, cy - r, 2 * r, 2 * r);
          g.strokeStyle = 'rgba(200,222,244,.5)'; g.lineWidth = 1; Q.SEG17.forEach((z, i) => { const a0 = (z[2] - 90) * D, a1 = (z[3] - 90) * D; g.beginPath(); g.arc(cx, cy, z[1] * r, a0, a1); if (i < 16) { g.moveTo(cx + z[0] * r * Math.cos(a0), cy + z[0] * r * Math.sin(a0)); g.lineTo(cx + z[1] * r * Math.cos(a0), cy + z[1] * r * Math.sin(a0)); } g.stroke(); });
          if (seg >= 0) { const z = Q.SEG17[seg], a0 = (z[2] - 90) * D, a1 = (z[3] - 90) * D; g.strokeStyle = '#ffe14d'; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy, z[1] * r, a0, a1); if (z[0]) g.arc(cx, cy, z[0] * r, a1, a0, true); g.closePath(); g.stroke(); }
          App.pen.text(g, k ? 'Rest' : 'Stress', cx, 24, { align: 'center', color: k ? '#7fd0ff' : '#ffe14d', bold: true, size: 13 }); if (r > 50) [['front', -1], ['lower', 1]].forEach(([t, y]) => App.pen.text(g, t, cx, cy + y * (r + 7), { align: 'center', size: 10.5, color: '#93a9c0' })); });
        const t = seg >= 0 ? `${Q.SEG17[seg][5]}: ${fmt(H[0].seg[seg])} % stress, ${fmt(H[1].seg[seg])} % rest. Artery: ${{ LAD: 'left anterior descending', RCA: 'right coronary', LCX: 'circumflex' }[Q.SEG17[seg][4]]}` : 'Septum on the left, side wall on the right. Point at a segment'; App.pen.text(g, t, w / 2, h - 9, { align: 'center', size: 11.6 });
      }
      // ---------- chart ----------
      function chart() {
        if (!slice()) { if (!H) return; const nm = ['LAD', 'RCA', 'LCX'], full = { LAD: 'Left anterior descending', RCA: 'Right coronary', LCX: 'Circumflex' }, m = (k, a) => { let s = 0, n = 0; Q.SEG17.forEach((z, i) => { if (z[4] === a) { s += H[k].seg[i]; n++; } }); return s / n; }; ch.caption('Mean uptake in the bed of each artery', '% of the best segment'); ch.set({ x: { label: '', min: .4, max: 3.6, ticks: nm.map((q, i) => [i + 1, full[q]]) }, y: { label: '%', min: 0, max: 100 }, series: [0, 1].map(k => ({ name: k ? 'Rest' : 'Stress', color: k ? 'var(--c0)' : 'var(--wax)', bars: true, barWidth: .3, pts: nm.map((q, i) => [i + 1 + (k ? .17 : -.17), m(k, q)]) })) }); return; }
        if (!mine()) return; const n = E.n, x = i => (i - (n - 1) / 2) * E.px, W = n * E.px / 2; if (S.plot === 'prof') { const m = S.views / 2, v = Math.floor(at), P = h => Array.from({ length: n }, (_, i) => [x(i), E.sino[(h * m + v) * n + i]]); ch.caption('Counts in this view', `heads at ${fmt(((ang(v) % 360) + 360) % 360)}° and ${fmt(((ang(v + m) % 360) + 360) % 360)}°`); ch.set({ x: { label: 'Position along the head (mm)', min: -W, max: W, unit: 'mm', name: 'Position' }, y: { label: 'Counts', min: 0, max: (E.smax || 1) * 1.15 }, series: [{ name: 'First head', color: 'var(--wax)', width: 1.8, pts: P(0) }, { name: 'Second head', color: 'var(--c0)', width: 1.4, pts: P(1) }] }); }
        else if (S.plot === 'line') { const a = p >= 1 && !go_ ? final() : part, j = Math.round((n - 1) / 2 + ({ spine: 14, brain: -3, flow: 6, heart: -33 }[S.obj] || 0) / E.px - (ob().cy || 0) / E.px), f = b => Array.from({ length: n }, (_, i) => [x(i), b[j * n + i]]), k = S.algo === 'bp' ? hi(E.truth) / Math.max(1e-9, hi(a)) : 1; ch.caption('Along one line through the slice', S.algo === 'bp' ? 'scaled to the same height' : 'kBq per ml'); ch.set({ x: { label: 'Position (mm)', min: -W, max: W, unit: 'mm', name: 'Position' }, y: { label: 'kBq/ml', min: 0 }, series: [{ name: 'Truth', color: 'var(--c0)', dash: true, pts: f(E.truth) }, { name: 'Picture', color: 'var(--c5)', width: 2, pts: f(a).map(q => [q[0], q[1] * k]) }] }); }
        else { const px = E.px / 10, L = Array.from({ length: 80 }, (_, i) => i / 79 * Math.min(.5 / px, 2)), bw = f => 1 / Math.sqrt(1 + (f / S.cut) ** 10), top = Math.max(...L.map(f => f * bw(f))), blur = f => Math.exp(-2 * (Math.PI * N.sysRes(N.COL.LEHR, 140.5, S.radius) / 10 / 2.355 * f) ** 2); ch.caption('The filter, by fineness of detail', `edge at ${fmt(S.cut, 2)} cycles per cm`); ch.set({ x: { label: 'Detail (cycles per cm)', min: 0, max: L[L.length - 1], unit: '/cm', name: 'Detail' }, y: { label: '', min: 0, max: 1.05 }, series: [{ name: 'Ramp alone', color: 'var(--c0)', dash: true, pts: L.map(f => [f, Math.min(1.05, f / Math.max(top, S.cut))]).filter(q => q[1] < 1.05) }, { name: 'Ramp with roll-off', color: 'var(--c5)', width: 2.4, pts: L.map(f => [f, f * bw(f) / Math.max(top, S.cut)]) }, { name: 'What the camera still passes', color: 'var(--c1)', pts: L.map(f => [f, blur(f)]) }], marks: [{ x: S.cut, text: 'cut-off' }] }); }
      }
      const A_ = s => s.mode === 'slice', HH = s => s.mode === 'heart', fbp = s => A_(s) && s.algo === 'fbp', it = s => !A_(s) || s.algo === 'osem', res = () => N.sysRes(N.COL.LEHR, S.obj === 'brain' ? 159 : 140.5, S.radius);
      c.console(ui.group('What', ui.seg('mode', null, [['slice', 'One slice'], ['heart', 'Heart under stress']]), ui.select('obj', null, Object.entries(OBJ).map(([k, v]) => [k, v.n]), { when: A_ }), ui.seg('cs', null, () => CASE[S.obj] || [['none', 'As it is']], { when: s => A_(s) && !!CASE[s.obj] }), ui.seg('hc', 'Patient', Object.entries(HC).map(([k, v]) => [k, v[0]]), { when: HH }), ui.button('Scan again', () => { S.play = true; seen = ''; if (slice()) go(); else goH(); }, { when: A_ })),
        ui.group('Going round', ui.slider('views', 'Views', 8, 128, 4, { when: A_ }), ui.seg('arc', 'Arc', [[360, '360°'], [180, '180°']], { when: A_ }), ui.slider('start', 'First view', -180, 180, 15, { unit: '°', when: s => A_(s) && s.arc === 180 }), ui.slider('radius', 'Head to centre', 140, 340, 5, { unit: 'mm' }), ui.slider('time', 'Time per view', 5, 60, 5, { unit: 's' })),
        ui.group('Reconstruction', ui.seg('algo', null, [['bp', 'Plain'], ['fbp', 'Filtered'], ['osem', 'Iterative']], { when: A_ }), ui.slider('cut', 'Filter cut-off', .1, 1, .05, { unit: '/cm', when: fbp }), ui.slider('iter', 'Rounds', 1, 12, 1, { when: it }), ui.seg('ac', 'Attenuation correction', () => S.algo === 'osem' || !slice() ? [['no', 'Off'], ['ct', 'From CT']] : [['no', 'Off'], ['chang', 'Assumed']]), ui.toggle('sc', 'Subtract scatter'), ui.toggle('rr', 'Model the blur', { when: it })),
        ui.group('Trouble', ui.slider('off', 'Centre of rotation off by', 0, 15, .5, { unit: 'mm', when: A_ }), ui.slider('move', 'Patient moves halfway', 0, 30, 3, { unit: 'mm' }), ui.slider('shift', 'CT lies wrong by', -30, 30, 3, { unit: 'mm', when: s => s.ac === 'ct' && !(A_(s) && OBJ[s.obj].list) })),
        ui.group('Show', ui.seg('plot', 'Chart', [['prof', 'View'], ['line', 'Line'], ['filter', 'Filter']], { when: A_ }), ui.toggle('truth', 'The truth', { when: A_ }), ui.toggle('play', 'Run')),
        ui.group('Readings', ui.read(() => { const L = [['Counts', cnt ? sig(cnt, 2) : '…'], ['Blur at the centre', fmt(res(), 1) + ' mm'], ['Scan time', fmt(S.time * (slice() ? S.views : 60) / 2 / 60, 1) + ' min']]; if (slice()) { if (M.cup) L.push(['Middle compared with edge', fmt(M.cup) + ' %', M.cup > 92 && M.cup < 108 ? 'ok' : 'warn']); if (S.obj === 'dots') L.push(['Width of the middle point', M.fw > 0 ? fmt(M.fw, 1) + ' mm' : 'a ring']); if (M.put) L.push(['Putamen, right and left', M.put.map(v => fmt(v, 1)).join(' / '), Math.min(...M.put) < .9 ? 'warn' : 'ok'], ['Caudate, right and left', M.cau.map(v => fmt(v, 1)).join(' / ')]); if (M.k && S.cs === 'mets') L.push(['Lesion compared with spinous process', fmt(M.k, 1) + ' ×']); if (M.as) L.push(['Right side compared with left', fmt(100 * M.as) + ' %', M.as < .8 ? 'warn' : 'ok']); } else if (H) { const d = H[0].seg.map((v, i) => [H[1].seg[i] - v, i]).sort((a, b) => b[0] - a[0])[0], lo = H[1].seg.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0])[0]; L.push(['Largest change', d[0] > 14 ? Q.SEG17[d[1]][5].toLowerCase() : 'none'], ['Weakest at rest', fmt(lo[0]) + ' %, ' + Q.SEG17[lo[1]][5].toLowerCase()]); } return L; })));
      let lag = 0;
      return {
        update(d) {
          if (d.has('obj') && !d.first) { const o = OBJ[S.obj]; S.radius = o.r || (o.list ? 150 : 230); S.views = o.v || 60; S.time = o.s || 25; S.cs = CASE[S.obj] ? CASE[S.obj][0][0] : 'none'; if (S.obj === 'heart') { S.arc = 180; S.start = -45; } else if (S.arc === 180) S.arc = 360; } if (CASE[S.obj] && !CASE[S.obj].some(q => q[0] === S.cs)) S.cs = CASE[S.obj][0][0];
          if (S.arc === 360 && S.start) S.start = 0; if (slice() && S.algo !== 'osem' && S.ac === 'ct') S.ac = 'chang'; if ((!slice() || S.algo === 'osem') && S.ac === 'chang') S.ac = 'ct';
          const m = d.first || d.has('mode'); if (m) { sino.el.style.display = slice() ? '' : 'none'; map.el.style.display = slice() ? 'none' : ''; if (!slice()) { S.sc = d.first || d.has('sc') ? S.sc : true; film.set({ a: new Float32Array(4), w: 2, h: 2, mm: 1, wc: .5, ww: 1, win: false, key: 'w' }); at = 12; } H = null; } if (m || d.has('obj') || d.has('cs')) room();
          const how = ['views', 'arc', 'start', 'time', 'radius', 'algo', 'cut', 'iter', 'ac', 'sc', 'rr', 'off', 'move', 'shift'].some(k => d.has(k)); if (slice()) { if (m || how || d.has('obj') || d.has('cs')) go(); else show(); if (d.has('play') && !S.play) { go_ = false; p = 1; fill(1); show(); } } else { if (m || d.has('hc') || ['time', 'radius', 'iter', 'ac', 'sc', 'rr', 'move', 'shift'].some(k => d.has(k))) goH(); else heart(); } stand();
        },
        frame(t, dt) {
          if (!slice()) { if (S.play && !App.still.matches) { at = (at + dt * 1.6) % 30; stand(); } return; } if (!mine()) return;
          if (go_) { p = Math.min(1, p + dt / 7); at = Math.min(S.views / 2 - 1, p * S.views / 2); fill(p); if (p >= 1) { go_ = false; itn = S.algo === 'osem' ? 1 : E.imgs.length; } stand(); lag += dt; if (lag > .07 || !go_) { lag = 0; show(); } return; }
          if (S.algo === 'osem' && itn < E.imgs.length && S.play && !App.still.matches) { itc += dt; if (itc > .35) { itc = 0; itn++; show(); } }
        },
        values: () => ({ res: res(), n: S.views, cup: M.cup, fw: M.fw, put: M.put ? Math.min(...M.put) : null, need: Math.ceil(Math.PI * 200 / (res() / 2) / 2) * 2, seg: H ? H.map(h => h.seg) : null, cnt }),
      };
    },
  });
})();
(function () {
  const R = String.raw;
  App.text.spect = {
    read: R`
## Why go round
A planar picture adds everything in front of and behind each other. The camera walks round the patient and takes [[60 to 128 views|obj=spine;views=60;algo=fbp]]. From them the computer works out one slice after another. What improves is **contrast**: activity in front and behind no longer covers the finding. Sharpness does not improve. The head is further away than in a planar picture.

## Going round well
- **Arc.** [[A full circle|obj=spine;arc=360]] for bone, brain and most of the body. For the heart [[180° from the right front to the left back|obj=heart]]: the heart lies near these views, and the views from behind bring mostly scatter.
- **Distance.** Close to the body. Move the head from [[15 cm|obj=rods;radius=150;algo=osem]] to [[30 cm|obj=rods;radius=300;algo=osem]] and watch the rods melt together. Modern cameras follow the outline of the patient.
- **Stop or glide.** Step and shoot counts only while the head stands. Continuous rotation loses no time, but smears each view a little.

## From counts to a slice
| Method | What it does | You notice |
| [[Plain back projection\|obj=spine;algo=bp]] | Smears each view back along its direction | Everything lies in fog |
| [[Filtered back projection\|obj=spine;algo=fbp]] | Sharpens each view first | Quick, streaks near hot spots |
| [[Iterative\|obj=spine;algo=osem]] | Guesses a slice, calculates its views, corrects the guess | Can take attenuation, scatter and blur into account |

## Four corrections
1. **Attenuation.** [[An even cylinder looks pale in the middle|obj=cyl;ac=no;algo=osem]]. With the [[CT as a map|obj=cyl;ac=ct;sc=true;algo=osem]] it becomes even.
2. **Scatter.** Counts that come from the wrong place. A side window estimates them.
3. **Blur by distance.** The program knows how the collimator blurs and [[takes it into account|obj=rods;algo=osem;ac=ct;rr=true;iter=10]].
4. **Decay**, for tracers that fade during the scan.

## The heart
Short axis slices lie like a stack of coins, from the apex to the base. The polar map puts all of them in one picture: apex in the middle, base at the rim.
- [[Worse under stress, normal at rest|hc=isch;ac=ct]]: the muscle lives, the artery is narrow.
- [[Missing in both|hc=scar;ac=ct]]: scar, or muscle that sleeps.
- **Not everything pale is disease.** Without correction the diaphragm weakens the [[lower wall|hc=normal;ac=no]]. In women the breast weakens the front wall. If the [[CT lies beside the heart|hc=normal;ac=ct;shift=-24]], the correction itself makes a defect. If the [[patient moves|hc=normal;ac=ct;move=18]], opposite walls look torn.

## The brain
[[Ioflupane|obj=brain;cs=none;algo=osem;ac=ct;sc=true;rr=true]] binds to dopamine nerve endings. Normal: two commas, caudate and putamen. In [[Parkinson disease|obj=brain;cs=park;algo=osem;ac=ct;sc=true;rr=true]] the tail goes first and a full stop remains, often worse on one side. Essential tremor looks normal.`,
    physics: R`
## Sinogram
One view at angle $\theta$ is a line of sums. A point at $(x, y)$ lands at
$$ s = x\cos\theta + y\sin\theta $$
Put all views under each other and every point draws a sine wave. Look at the [[three points|obj=dots;off=0]]: the one in the middle draws a straight line. If the computer has the [[wrong centre of rotation|obj=dots;off=8]], each point becomes a ring. Half a pixel is already too much.

## Why back projection is foggy
Smearing back alone gives the true slice blurred with $1/r$. In terms of detail this means: coarse structures are counted too often. The remedy is a filter that rises with the fineness of detail, the ramp $|f|$. But [[noise lies in the fine detail|obj=spine;plot=filter;algo=fbp]], so the ramp gets a roll-off:
$$ H(f) = \frac{|f|}{\sqrt{1 + (f/f_c)^{2n}}} $$
A [[low cut-off|obj=spine;algo=fbp;cut=0.15;plot=filter]] is smooth, a [[high one|obj=spine;algo=fbp;cut=0.8;plot=filter]] sharp and noisy. There is no point in going beyond what the camera still passes.

## Number of views
The views must be as dense at the edge of the object as the pixels are fine. For an object of diameter $D$ and detail $\Delta$:
$$ N \ge \frac{\pi D}{2\,\Delta} \text{ over } 180^\circ $$
With [[16 views|obj=rods;algo=fbp;views=16]] you see the streaks of missing directions.

## The iterative loop
$$ x_j^{new} = \frac{x_j}{\sum_i a_{ij}} \sum_i a_{ij}\,\frac{y_i}{\sum_k a_{ik}x_k + s_i} $$
$x$ is the slice, $y$ the counts, $a_{ij}$ the chance that a photon from pixel $j$ lands in bin $i$, $s$ the expected scatter. All physics sits in $a$: attenuation, blur, geometry. OSEM uses a part of the views for each step and is faster by the number of parts. More [[rounds|obj=rods;algo=osem;ac=ct;iter=12]] bring detail first and then noise.

## Attenuation
A photon from depth $d$ gets through with $e^{-\mu d}$. In water at 140 keV $\mu$ is 0.15 per cm, half is lost in 4.5 cm. Chang's method takes the body as one piece of water and multiplies each pixel by a mean factor. That works in the head. In the chest, with lungs at a third of the density, a CT map is needed.

## Resolution
= Blur at the centre of rotation | res
LEHR collimator, now at the distance you have chosen. Views needed for 20 cm at this blur: about
= Views for a full arc | need`,
    build: R`
## OSEM in thirty lines
${'```'}python
import numpy as np
from scipy.ndimage import rotate, gaussian_filter1d

def forward(img, angle, mu, px_cm, sigma):
    """One view: turn the slice, weaken with depth, blur with distance."""
    im = rotate(img, angle, reshape=False, order=1)
    m = rotate(mu, angle, reshape=False, order=1) * px_cm
    path = np.cumsum(m, axis=0) - m / 2                    # row 0 lies next to the camera
    a = im * np.exp(-path)
    return sum(gaussian_filter1d(row, s) for row, s in zip(a, sigma))

def back(view, angle, mu, px_cm, sigma):
    """The exact opposite of forward: same weights, other direction."""
    m = rotate(mu, angle, reshape=False, order=1) * px_cm
    path = np.cumsum(m, axis=0) - m / 2
    a = np.array([gaussian_filter1d(view, s) for s in sigma]) * np.exp(-path)
    return rotate(a, -angle, reshape=False, order=1)

def osem(sino, angles, mu, px_cm, sigma, scatter, rounds=4, subsets=6):
    x = np.ones_like(mu)
    for _ in range(rounds):
        for s in range(subsets):
            use = range(s, len(angles), subsets)
            up, norm = np.zeros_like(x), np.zeros_like(x)
            for i in use:
                est = forward(x, angles[i], mu, px_cm, sigma) + scatter[i]
                up += back(sino[i] / np.maximum(est, 1e-6), angles[i], mu, px_cm, sigma)
                norm += back(np.ones_like(est), angles[i], mu, px_cm, sigma)
            x *= up / np.maximum(norm, 1e-6)
    return x
${'```'}
The pair forward and back must match. If they do not, the loop drifts and rings appear after many rounds. This lab runs the same algorithm in JavaScript.

## In the DICOM file
- Raw data: Image Type contains *TOMO*, one frame per view. (0054,0052) Rotation Information Sequence holds start angle, step and direction.
- (0018,1142) Radial Position tells how far the head was, view by view. Needed to model the blur.
- Slices: *RECON TOMO*. The heart after turning: *SHORT AXIS*, *VERTICAL LONG AXIS*, *HORIZONTAL LONG AXIS*.
- A reconstruction with corrections says so in (0028,0051) Corrected Image: ATTN, SCAT, DECY.

## For your own tools
- Check the match of CT and SPECT before you believe a perfusion defect. An overlay with one slider prevents more errors than a network does.
- Commercial polar maps compare with a normal database. Ask which camera, tracer and corrections it was made with. A database without attenuation correction does not fit corrected pictures.
- The numbers of rounds and subsets, the filter and the pixel size change every quantitative result. Store them with it.`,
    try: [['Make the even cylinder even, middle and edge within 5 %', (S, v) => S.mode === 'slice' && S.obj === 'cyl' && v.cup > 95 && v.cup < 105], ['Turn the points into rings', (S, v) => S.obj === 'dots' && S.off >= 5], ['Separate the 9.5 mm rods: close head, blur in the model, enough counts', S => S.obj === 'rods' && S.algo === 'osem' && S.rr && S.radius <= 160 && S.iter >= 6], ['Show loss of the putamen', S => S.obj === 'brain' && S.cs === 'park' && S.mode === 'slice'], ['Make a false defect in a normal heart', (S, v) => S.mode === 'heart' && S.hc === 'normal' && (S.ac === 'no' || Math.abs(S.shift) >= 18 || S.move >= 15)]],
  };
})();
