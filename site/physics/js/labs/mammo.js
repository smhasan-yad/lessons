// Mammography and tomosynthesis on a generated breast.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { shape: Sh, fmt, sig } = App, { xray: X, clamp, jobs: J } = IL, TF = { WRh: ['W', 'Rh', .05, 'Tungsten, rhodium filter'], MoMo: ['Mo', 'Mo', .03, 'Molybdenum, molybdenum filter'], MoRh: ['Mo', 'Rh', .025, 'Molybdenum, rhodium filter'], RhRh: ['Rh', 'Rh', .025, 'Rhodium, rhodium filter'], WAl: ['W', 'Al', .7, 'Tungsten, aluminium filter'] }, SF = { WRh: 1.042, MoMo: 1, MoRh: 1.017, RhRh: 1.061, WAl: 1.05 };
  // conversion factor g (mGy glandular dose per mGy entrance kerma) by thickness and half-value layer: Dance et al. 2000
  const GT = [20, 30, 40, 45, 50, 60, 70, 80], GH = [.3, .35, .4, .45, .5, .55, .6], GV = [[.39, .433, .473, .509, .543, .573, .587], [.274, .309, .342, .374, .406, .437, .466], [.207, .235, .261, .289, .318, .346, .374], [.183, .208, .232, .258, .285, .311, .339], [.164, .187, .209, .232, .258, .287, .31], [.135, .154, .172, .192, .214, .236, .261], [.114, .13, .145, .163, .177, .202, .224], [.098, .112, .126, .14, .154, .175, .195]];
  const idx = (A, v) => { let i = 0; while (i < A.length - 2 && A[i + 1] < v) i++; return [i, clamp((v - A[i]) / (A[i + 1] - A[i]), -.3, 1.3)]; }, gOf = (t, h) => { const [i, u] = idx(GT, t), [j, v] = idx(GH, h); return (GV[i][j] * (1 - v) + GV[i][j + 1] * v) * (1 - u) + (GV[i + 1][j] * (1 - v) + GV[i + 1][j + 1] * v) * u; };
  const PX = .3, W = 640, H = 322, PADDLE = .16;                                      // paddle and window, as mm of aluminium
  App.station({
    id: 'mammo', title: 'Mammography and tomosynthesis', find: 'breast compression molybdenum rhodium glandular dose MGD tomosynthesis DBT microcalcification magnification density',
    lede: 'The hardest task in radiography: a mass that differs by a few per cent, and calcium specks of a fifth of a millimetre, at a dose low enough for healthy women.',
    state: { mode: '2D', tf: 'WRh', kVp: 28, t: 50, dens: .35, find: ['mass', 'calc', 'over'], dose: 100, z: 28, arc: 25, n: 13, mag: false, marks: false, plot: 'spec' },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.25fr "c b" .75fr / minmax(0,1.12fr) minmax(0,.88fr)');
      // The unit from "Take it apart", in millimetres. The lab's own axes: detector surface z = 0, chest wall y = 0, breast towards -y, focal spot at z = 650.
      const DET = 1086, SUP = 14, big = () => S.mag && S.mode === '2D', lift = () => big() ? 300 : SUP, Q = Math.PI / 180, spot = () => big() ? .1 : .3, built = {};
      const sc = c.machine('a', { parts: { xrmam: { skip: ['cart', 'paddles', 'phantom', 'biopsy', 'desk', 'screens', 'glass', 'pedals', 'shield'], set: { t: S.t, mag: big(), clear: true, screen: false } } }, extra, floor: 0, light: [-.5, 1.25, 1], world: { at: [0, DET, 0], rot: [90, 180, 0] }, view: { dir: [.5, .3, 1], fill: 1.1, list: ['xrmam.coll', 'xrmam.bucky', 'xrmam.paddle'] }, hint: 'The tube swings in tomosynthesis. Click a part', tick,
        info: { 'xrmam.tube': () => ({ d: [['Setting', `${S.kVp} kVp, ${TF[S.tf][0] === 'W' ? 'tungsten' : TF[S.tf][0] === 'Mo' ? 'molybdenum' : 'rhodium'} target`], ['Focal spot in use', spot() + ' mm']] }), 'xrmam.filters': () => ({ d: [['In the beam now', { Rh: 'rhodium', Mo: 'molybdenum', Al: 'aluminium' }[TF[S.tf][1]] + ', ' + TF[S.tf][2] + ' mm'], ['Half-value layer', fmt(spec().hvl, 2) + ' mm aluminium']] }), 'xrmam.gen': () => ({ d: [['Setting', S.kVp + ' kVp'], ['Charge for this view', dose.mas ? sig(dose.mas) + ' mAs' : '…']] }), 'xrmam.tubearm': swing, 'xrmam.sweep': swing,
          'xrmam.paddle': () => ({ d: [['Breast under it', S.t + ' mm']] }), 'xrmam.disp': () => ({ d: [['Thickness', S.t + ' mm']] }), 'xrmam.breast': () => ({ d: [['Thickness', S.t + ' mm'], ['Mean glandular dose', dose.mgd ? sig(dose.mgd, 2) + ' mGy' : '…']] }), 'xrmam.magstand': () => ({ d: [['Enlargement now', fmt(650 / (650 - lift() - S.t / 2), 2) + ' times']] }), 'xrmam.det': () => ({ d: [['Dose behind the breast', fmt(Kd()) + ' µGy'], ['Pixel of this simulation', PX + ' mm, coarser than the real one']] }),
          'lab.mass': () => ({ n: 'Spiculated mass', w: 'A firm knot with strands that pull at the tissue around it: the most typical sign of cancer. On the film it is only a few per cent brighter than gland.', d: [['Size of the core', '13 mm'], ['Height above the support', fmt(.56 * S.t) + ' mm']] }), 'lab.calc': () => ({ n: 'Calcifications', w: 'Fifteen specks in a group. They are drawn four times too large here, or you would not see them. Their shape and how they are spread decide what happens next.', d: [['True size', '0.2 to 0.6 mm'], ['Height above the support', fmt(.36 * S.t) + ' mm']] }),
          'lab.over': () => ({ n: 'Two normal lobules', w: 'One lies above the other. In a single picture their shadows add up and look like a mass. In tomosynthesis each one is sharp at its own height only.', d: [['Lower one', fmt(.22 * S.t) + ' mm above the support'], ['Upper one', fmt(.8 * S.t) + ' mm above the support']] }) } });
      const film = c.film('b', { cap: 'Mammogram', fmt: v => fmt(v, 2), onWheel: d => { if (S.mode === 'DBT') { S.z = clamp(S.z - d, 1, S.t - 1); return true; } } }), ch = c.chart('c', { cap: 'Beam' });
      const plane = Sh.box(204, 100, .5, App.beam('#ffe14d', .3), [0, -47, 0]), cone = Sh.cone([0, 0, 650], [[-1, 0, 0], [1, 0, 0], [1, -1, 0], [-1, -1, 0]], 0xffe9a0, .1), scr = Sh.screen(W, H), cover = document.createElement('canvas'), disp = Sh.screen(256, 132); let ang = 0, sweep = -Math.PI / 2, step = 0, inside = null;
      scr.material.transparent = false; scr.material.alphaTest = .5; cone.renderOrder = 3; plane.renderOrder = 2; cover.width = W; cover.height = H; sc.add(plane, cone, scr); disp.position.set(168, 1446, -264.4); disp.scale.set(128, 66, 1); sc.ride('xrmam.disp', disp);
      function swing() { return { d: S.mode === 'DBT' ? [['Sweep now', S.arc + '°'], ['Pictures in it', S.n + '']] : [['Now', 'locked upright, one picture']] }; }
      /** What was put into the breast, as things to click. y up in the model. */
      function extra(K) {
        const L = J.lesions(S.t), at = ([x, y, z]) => [-x, DET + lift() + z, y], o = { sys: 'lab', cut: false }, M = 'ceramic#fff6df';
        K.part('lab.mass', { ...o, pin: at(L.mass) }, p => { const [a, b, z] = L.mass, r = Kit.rand(3); p.ball(M, 6.4, at(L.mass), { flat: .8 }); for (let k = 0; k < 11; k++) { let w = 2 * Math.PI * k / 11; for (let i = 0; i < 9; i++) w = (2 * Math.PI * k - 2 * Math.sin(3 * w)) / 11; const u = (d, e) => at([a + Math.cos(w) * d, b + Math.sin(w) * d, z + e]); p.pipe(M, [u(4, 0), u(11, (r() - .5) * 3), u(17, (r() - .5) * 6)], .7, { n: 8, seg: 6 }); } });
        K.part('lab.calc', { ...o, pin: at([-36, -40, .36 * S.t]) }, p => L.calc.forEach(([x, y, z, r]) => p.ball('glow#ffffff', r * 4, at([x, y, z]), { n: 6 })));
        K.part('lab.over', { ...o, pin: at(L.over[1]) }, p => L.over.forEach(q => p.in(at(q), null, () => p.ball('ceramic#ecd9b0', 1, [0, 0, 0]), [10, 5.4, 8.2])));
      }
      const beamOf = k => { const [a, f, th] = TF[k], q = { Al: PADDLE }; q[f] = (q[f] || 0) + th; return X.beam({ kVp: S.kVp, target: a, anode: 16, filter: q }); }, spec = () => beamOf(S.tf);
      let vol = null, volKey = '', proj = null, fil = null, out = null, busyKey = '', dose = {}; const geo = () => big() ? { lift: 300, cx: -49, cy: 26 * 650 / 335, focal: .1 * 315 / 335 } : { lift: SUP, cx: 0, cy: 0, focal: .3 * 40 / 610 };
      function room() {
        const g = geo(), D3 = S.mode === 'DBT', z = D3 ? S.z + SUP : SUP + .5, k = D3 ? 1 : 1 - z / 650; scr.place([(g.cx - W * PX / 2) * k, -g.cy * k, z], [W * PX * k, 0, 0], [0, -H * PX * k, 0]); plane.visible = D3; plane.position.z = S.z + SUP - .6;
        if (sc.ok) {
          const u = S.t + '|' + big(), hide = ['mass', 'calc', 'over'].filter(f => !S.find.includes(f)).map(f => 'lab.' + f); if (built.u && built.u !== u) { sc.again('xrmam', ['force', 'paddle', 'breast', 'magstand'], { t: S.t, mag: big() }); sc.again('lab', ['mass', 'calc', 'over']); } built.u = u;
          hide.push(big() ? 'xrmam.grid' : 'xrmam.magstand'); if (D3) hide.push('xrmam.grid'); sc.B.set({ hide: new Set(hide) }); sc.fresh();
        }
        pose(); sc.invalidate(true);
      }
      const turn = new App.THREE.Matrix4(), inv = new App.THREE.Matrix4();
      function pose() {
        const g = geo(), a = W * PX / 2, y0 = -g.cy, y1 = -g.cy - H * PX, s = [Math.sin(ang) * 650, 0, Math.cos(ang) * 650]; Sh.setCone(cone, s, [[g.cx - a, y0, 0], [g.cx + a, y0, 0], [g.cx + a, y1, 0], [g.cx - a, y1, 0]]);
        if (sc.ok) { sc.world.updateMatrix(); sc.carry('xrmam:tomo', inv.copy(sc.world.matrix).invert().multiply(turn.makeRotationZ(ang).setPosition(0, DET, 0))); } show3();
      }
      /** The display at the arm. */
      function show3() { const g = disp.g, d = fmt(ang / Q) + '°', key = S.t + d + S.mode; if (show3.key === key) return; show3.key = key; g.fillStyle = '#08131f'; g.fillRect(0, 0, 256, 132); [['Thickness', S.t + ' mm', '#ffe14d'], ['Tube angle', d.replace('-', '−'), '#ffffff']].forEach(([a, b, k], i) => { g.fillStyle = '#7fb4dd'; g.font = '600 21px "Inter","Segoe UI"'; g.textAlign = 'left'; g.fillText(a, 14, 46 + i * 58); g.fillStyle = k; g.font = '700 32px "Inter","Segoe UI"'; g.textAlign = 'right'; g.fillText(b, 244, 49 + i * 58); }); disp.flush(); }
      /** Tomosynthesis: the tube travels without stopping and flashes at every projection. */
      function tick(t, dt) {
        const D3 = S.mode === 'DBT' && !App.still.matches; if (!D3) { if (!ang) return 0; ang = 0; cone.material.opacity = .1; pose(); return 2; }
        sweep += dt * Math.min(1.1, 24 / S.arc); const A = S.arc * Q / 2, gap = 2 * A / (S.n - 1); ang = A * Math.sin(sweep); const off = Math.abs(ang + A - Math.round((ang + A) / gap) * gap); cone.material.opacity = Math.cos(sweep) > 0 && off < gap * .22 ? .2 : .035; pose(); return ++step % 3 ? 1 : 2;
      }
      const cors = () => { const e = J.lesions(S.t); return S.find.includes('calc') ? e.calc : []; };
      /** Detector dose follows the automatic exposure control; dose is the user's percentage of the standard setting. */
      const Kd = () => 90 * S.dose / 100;                                                // uGy behind the breast, 100 % = usual
      const go = c.live(async (draft, stale) => {
        const vk = [S.t, S.dens, S.find].join('|'); if (vk !== volKey) { film.busy(.05); const nz = Math.round(S.t / J.BR.sz), R = App.pool.ranges(nz, 10), parts = await Promise.all(R.map(([a, b]) => c.run('jobs.breastSlab', { t: S.t, dens: S.dens, find: S.find, k0: a, k1: b }))); const s = J.BR.nx * J.BR.ny; vol = new Uint8Array(s * nz); R.forEach(([a], i) => vol.set(parts[i], a * s)); volKey = vk; } if (stale()) return;
        const b = spec(), g = geo(), A = S.arc * Math.PI / 180, L = S.mode === 'DBT' ? Array.from({ length: S.n }, (_, i) => -A / 2 + A * i / (S.n - 1)) : [0], sp = Array.from(b.N), per = Kd() / L.length * (S.mode === 'DBT' ? 1.15 : 1); let k = 0; film.busy(.2);
        const res = await Promise.all(L.map((a, i) => c.run('jobs.breastProj', { vol, t: S.t, ang: a, px: PX, w: W, h: H, spec: sp, dose: per, calcs: cors(), focal: g.focal, lift: g.lift, cx: g.cx, cy: g.cy, elec: 30, seed: 3 + i }).then(r => { film.busy(.2 + .8 * ++k / L.length); return r; }))); if (!c.alive) return; proj = { L: res, ang: L, mode: S.mode }; fil = null; doses(b); show(); film.busy(null);
      }, { rest: 60 });
      function doses(b) { const Kout = Kd() * 1.9; const e = b.N, mu = (() => { let a = 0, s = 0; for (let k = 8; k < 40; k++) { const w = e[k] * k * k ** -2.2; const m = Math.exp(-(IL.muTissue(IL.T[IL.id.fat], k) * (1 - S.dens) + IL.muTissue(IL.T[IL.id.gland], k) * S.dens) * S.t / 10); a += w * m; s += w; } return s / a; })(), esak = Kout * mu / 1000 * (650 / (650 - S.t)) ** 2 / 1.9 * (S.mode === 'DBT' ? 1.15 : 1) * 1.25, mag = big() ? 1.7 : 1; dose = { esak: esak * mag, mgd: esak * mag * gOf(S.t, b.hvl) * SF[S.tf] * (1 + (.35 - S.dens) * .25), mas: esak * 1000 / (b.kerma * (100 / (65 - S.t / 10)) ** 2) }; }
      // peripheral equalisation: take away the part of the signal that only reflects thickness
      function flat(r) { const o = new Float32Array(W * H), b = spec(), k = Math.round(b.mean), mu = (IL.muTissue(IL.T[IL.id.fat], k) + .3 * (IL.muTissue(IL.T[IL.id.gland], k) - IL.muTissue(IL.T[IL.id.fat], k))) / 10; for (let i = 0; i < o.length; i++) o[i] = r.P[i] > 4 ? r.L[i] - mu * r.P[i] : -9; return o; }
      function filtered() { if (fil) return fil; const n = 1024, re = new Float64Array(n), im = new Float64Array(n); fil = proj.L.map(r => { const f = flat(r), o = new Float32Array(W * H); for (let j = 0; j < H; j++) { let m = 0, q = 0; for (let i = 0; i < W; i++) if (f[j * W + i] > -5) { m += f[j * W + i]; q++; } m = q ? m / q : 0; re.fill(m); im.fill(0); for (let i = 0; i < W; i++) re[i + 192] = f[j * W + i] > -5 ? f[j * W + i] : m; for (let i = 0; i < n; i++) re[i] -= m; IL.fft(re, im); for (let i = 0; i < n; i++) { const w = Math.min(i, n - i) / (n / 2), g = Math.min(1, .12 + w * 5.2) * (.5 + .5 * Math.cos(Math.PI * Math.min(1, w * 1.05))); re[i] *= g; im[i] *= g; } IL.fft(re, im, true); for (let i = 0; i < W; i++) o[j * W + i] = re[i + 192] + m * .3; } return o; }); return fil; }
      function slice() { const F = filtered(), o = new Float32Array(W * H), z = S.z + 14, n = F.length; for (let q = 0; q < n; q++) { const Sx = 650 * Math.sin(proj.ang[q]), Sz = 650 * Math.cos(proj.ang[q]), u = z / Sz, k = 1 / (1 - u), f = F[q]; for (let j = 0; j < H; j++) { const y = (j + .5) * k - .5, b = y | 0; if (b >= H - 1) break; const v = y - b, r0 = b * W, r1 = r0 + W; const x0 = ((-W / 2 + .5) * PX - Sx * u) * k / PX + W / 2 - .5; for (let i = 0, x = x0, p = j * W; i < W; i++, p++, x += k) { if (x < 0 || x >= W - 1) continue; const a = x | 0, t = x - a; o[p] += (f[r0 + a] * (1 - t) + f[r0 + a + 1] * t) * (1 - v) + (f[r1 + a] * (1 - t) + f[r1 + a + 1] * t) * v; } } } for (let i = 0; i < o.length; i++) o[i] = o[i] / n; return o; }
      function show() {
        if (!proj || proj.mode !== S.mode) return; const r = proj.L[proj.L.length >> 1], a = S.mode === 'DBT' ? slice() : flat(r), e = IL.blur2(a, W, H, 1.1), inside = p => r.P[p] > S.t * .55, v = []; for (let p = 0; p < a.length; p++) { if (r.P[p] < 4) a[p] = -9; else a[p] += (a[p] - e[p]) * .7; if (p % 23 === 0 && inside(p)) v.push(a[p]); } v.sort((x, y) => x - y); const lo = v[v.length * .02 | 0], hi = v[v.length * .985 | 0], m = (lo + hi) / 2; out = { lo, hi };
        const t = new Float32Array(a.length); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) t[i * H + j] = a[j * W + i];                      // hang it: chest wall at the left
        film.set({ a: t, w: H, h: W, mm: PX, wc: m + (hi - lo) * .12, ww: (hi - lo) * 1.35, key: S.mode + S.mag + S.tf + S.kVp + S.t + S.dens }); film.caption(S.mode === 'DBT' ? 'Tomosynthesis slice' : S.mag ? 'Magnification view' : 'Mammogram'); film.corner('tr', S.mode === 'DBT' ? `${S.z} mm above the support` : 'L CC').corner('bl', `${S.kVp} kVp  ${sig(dose.mas)} mAs\n${sig(dose.mgd, 2)} mGy glandular`); mark(); requestAnimationFrame(() => { if (c.alive) lay(r); }); c.touch();
      }
      /** The picture in the room: the shadow on the support, or the slice at its own height. Clear outside the breast. */
      function lay(r) { const q = film.off, g = scr.g, m = cover.getContext('2d'), D3 = proj.mode === 'DBT', key = proj.mode + S.t + S.mag; if (!q || !q.width) return; if (inside !== key + S.dens) { inside = key + S.dens; const d = m.createImageData(W, H); for (let j = 0, p = 0; j < H; j++) for (let i = 0; i < W; i++, p++) d.data[p * 4 + 3] = (D3 ? Math.hypot((i - W / 2 + .5) * PX / 94, (j + .5) * PX / 87) < 1 : r.P[p] > 4) ? 255 : 0; m.putImageData(d, 0, 0); } g.globalCompositeOperation = 'copy'; g.setTransform(0, 1, 1, 0, 0, 0); g.drawImage(q, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(cover, 0, 0); g.globalCompositeOperation = 'source-over'; scr.flush(); sc.invalidate(); sc.fresh(); }
      function mark() { if (!S.marks) { film.marks([]); return; } const L = J.lesions(S.t), g = geo(), z0 = S.mode === 'DBT' ? null : g.lift, at = (x, y, z) => { const u = z0 === null ? 0 : (z + z0) / 650, k = z0 === null ? 1 : 1 / (1 - u); return [(-y * k - (z0 === null ? 0 : g.cy)) / PX, (x * k - (z0 === null ? 0 : g.cx)) / PX + W / 2]; }, q = []; if (S.find.includes('mass')) q.push({ ring: [...at(...L.mass), 38, 42], text: 'Spiculated mass' }); if (S.find.includes('calc')) q.push({ ring: [...at(-36, -40, .36 * S.t), big() ? 60 : 32, big() ? 56 : 30], text: 'Calcifications' }); if (S.find.includes('over')) q.push({ ring: [...at(-1, -56, .5 * S.t), 40, 52], text: S.mode === 'DBT' ? 'Two separate layers' : 'Overlap, not a mass' }); film.marks(q); }
      function chart() {
        if (S.plot === 'spec') { const b = spec(), pts = []; for (let e = 5; e <= 40; e++) pts.push([e, (b.N[e] || 0) / 1e6]); const alt = S.tf === 'MoMo' ? 'WRh' : 'MoMo', b2 = beamOf(alt), k = b.kerma / b2.kerma; ch.caption('Spectrum', 'equal entrance dose'); ch.set({ x: { label: 'Photon energy (keV)', min: 5, max: 38, unit: 'keV', name: 'Energy' }, y: { label: 'million photons per keV', min: 0 }, series: [{ name: TF[S.tf][3].replace(' filter', ''), color: 'var(--c1)', pts, area: true }, { name: TF[alt][3].replace(' filter', ''), color: 'var(--c0)', dash: '4 4', pts: pts.map(([e]) => [e, (b2.N[e] || 0) * k / 1e6]) }] }); }
        else if (S.plot === 'con') { const E = [], A = [], B = []; for (let e = 12; e <= 40; e++) { const f = IL.muTissue(IL.T[IL.id.fat], e), g = IL.muTissue(IL.T[IL.id.gland], e), k = IL.muTissue(IL.T[IL.id.calc], e); A.push([e, 100 * (1 - Math.exp(-(g - f) * .5))]); B.push([e, 100 * (1 - Math.exp(-(k - g) * .02))]); } ch.caption('Contrast by photon energy'); ch.set({ x: { label: 'Photon energy (keV)', min: 12, max: 40, unit: 'keV', name: 'Energy' }, y: { label: 'Contrast (%)', min: 0, unit: '%' }, series: [{ name: '5 mm gland in fat', color: 'var(--c0)', pts: A }, { name: '0.2 mm calcium', color: 'var(--c1)', pts: B }] }); }
        else { const P = [], G = []; for (let t = 20; t <= 80; t += 2) P.push([t, gOf(t, spec().hvl)]); ch.caption('Glandular dose per entrance dose', 'Dance factors'); ch.set({ x: { label: 'Compressed thickness (mm)', min: 20, max: 80, unit: 'mm', name: 'Thickness' }, y: { label: 'mGy per mGy', min: 0 }, series: [{ color: 'var(--c1)', pts: P }], marks: [{ x: S.t, text: 'now' }] }); }
      }
      c.console(ui.group('View', ui.seg('mode', null, [['2D', 'Mammogram'], ['DBT', 'Tomosynthesis']]), ui.toggle('mag', 'Magnification stand', { when: s => s.mode === '2D' }), ui.slider('z', 'Slice height', 1, 80, 1, { unit: 'mm', when: s => s.mode === 'DBT' }), ui.slider('arc', 'Sweep', 11, 50, 1, { unit: '°', when: s => s.mode === 'DBT' }), ui.slider('n', 'Projections', 5, 25, 2, { when: s => s.mode === 'DBT' })), ui.group('Breast', ui.slider('t', 'Compressed thickness', 25, 80, 1, { unit: 'mm' }), ui.seg('dens', 'Density (BI-RADS)', [[.1, 'a'], [.22, 'b'], [.45, 'c'], [.72, 'd'], [.35, 'mean']]), ui.seg('find', 'Findings', [['mass', 'Mass'], ['calc', 'Calcium'], ['over', 'Overlap']], { multi: true }), ui.toggle('marks', 'Circle them')),
        ui.group('Beam', ui.select('tf', 'Target and filter', Object.entries(TF).map(([k, v]) => [k, v[3]])), ui.slider('kVp', 'Tube voltage', 22, 38, 1, { unit: 'kVp' }), ui.slider('dose', 'Exposure', 20, 300, 5, { unit: '% of usual', log: true })), ui.group('Chart', ui.seg('plot', null, [['spec', 'Spectrum'], ['con', 'Contrast'], ['g', 'Dose factor']])), ui.group('Result', ui.read(() => { const b = spec(); return [['Mean energy', fmt(b.mean, 1) + ' keV'], ['Half-value layer', fmt(b.hvl, 2) + ' mm Al'], ['mAs', dose.mas ? sig(dose.mas) : '…'], ['Entrance air kerma', dose.esak ? sig(dose.esak) + ' mGy' : '…'], ['Mean glandular dose', dose.mgd ? sig(dose.mgd, 2) + ' mGy' : '…', dose.mgd > 3 ? 'warn' : 'ok'], ['Magnification', fmt(650 / (650 - lift() - S.t / 2), 2) + ' ×']]; })));
      return { update(d) { if (S.z > S.t - 1) S.z = Math.max(1, S.t - 1); if (d.first || ['t', 'mode', 'mag', 'z', 'find', 'arc'].some(k => d.has(k))) room(); if (d.has('marks') && !d.first) mark(); if (d.first || ['mode', 'tf', 'kVp', 't', 'dens', 'find', 'dose', 'arc', 'n', 'mag'].some(k => d.has(k))) go(); else if (d.has('z') && S.mode === 'DBT') show(); chart(); }, values: () => { const b = spec(); return { mgd: sig(dose.mgd || 0, 2) + ' mGy', hvl: fmt(b.hvl, 2) + ' mm Al', g: fmt(gOf(S.t, b.hvl), 3), esak: sig(dose.esak || 0) + ' mGy', md: dose.mgd || 9 }; } };
    },
  });
  const R = String.raw;
  App.text.mammo = {
    read: R`
## Why it needs its own machine
Fat, gland and tumour differ so little that only photons of 15 to 25 keV give contrast. That means special targets, thin windows of beryllium, a small focal spot (0.3 mm, 0.1 for magnification), a grid of low ratio (4 to 5:1), and firm compression. [[See how contrast falls with energy|plot=con]].

## What compression does
[[80 mm|t=80]] against [[45 mm|t=45]]: less dose, less scatter, less motion, less geometric blur, less overlap, more even density. No other single step improves so many things at once.

## Target and filter
| Pair | For |
| [[Mo with Mo|tf=MoMo;kVp=26]] | Thin, fatty breasts. Lines at 17.5 and 19.6 keV, K edge at 20 keV removes what lies above |
| [[Mo with Rh|tf=MoRh;kVp=28]] or [[Rh with Rh|tf=RhRh;kVp=29]] | Thicker or denser breasts. K edge at 23.2 keV |
| [[W with Rh|tf=WRh;kVp=28]] | Digital systems. No useful lines, but a narrow band and the lowest dose |

## Signs to look for
- **Spiculated mass:** [[here with circles|mode=2D;find=mass;marks=true]]. Star-shaped lines, density higher than the same volume of gland.
- **Calcifications:** 0.1 to 0.5 mm. [[Magnification view|mode=2D;mag=true;find=calc]] shows their shape, because the detector pixel becomes smaller relative to the breast.
- **Overlap:** [[looks like a mass|mode=2D;mag=false;find=over;marks=true]]. In [[tomosynthesis|mode=DBT;find=over;z=11]] the two layers separate: one at 11 mm, the other at [[40 mm|z=40]].

## Dense breasts
[[Category a|dens=0.1]] against [[category d|dens=0.72]]. Sensitivity falls from about 85 to 90 % to 60 to 70 %, and risk rises. Tomosynthesis finds 1 to 2 more cancers per 1000 women screened, more so in younger and denser breasts. Recalls fall where they were high, as in the USA. Where they were low they can rise, as in [[Malmö, from 2.5 to 3.6 %|^https://pubs.rsna.org/doi/10.1148/radiol.233417]].

## Dose
The mean glandular dose is the number that matters, since gland is the tissue at risk. About 1.5 to 2 mGy per view is usual for 5 cm. In the USA the limit is 3 mGy per view for the standard phantom, in Europe 2.5 mGy for the 53 mm breast.`,
    physics: R`
## Mean glandular dose
$$ MGD = K \cdot g \cdot c \cdot s $$
K is the entrance air kerma without backscatter. g depends on thickness and half-value layer, c corrects for glandularity, s for the target and filter (Dance).
= Entrance air kerma | esak
= Half-value layer | hvl
= g for this breast | g
= Mean glandular dose | mgd
Only a small part of the entrance dose reaches the gland, because soft photons stop in the first centimetre. [[See how g falls with thickness|plot=g]].

## Half-value layer, rule of thumb
$$ HVL\,(mm\;Al) \gtrsim \frac{kVp}{100} \quad \text{(with paddle, +0.03)} $$
With tungsten and rhodium it is much higher, 0.5 to 0.55 mm.

## Tomosynthesis geometry
A point at height z moves on the detector by
$$ \Delta x = SID\,\frac{z}{SID - z}\,\tan\Delta\theta $$
Shift every projection back by the amount for one height and add. Points at that height line up, everything else smears out. A filter takes away the blur that the summation leaves.
- Wider sweep: better separation in depth. [[50°|mode=DBT;arc=50]]
- Narrow sweep: faster, calcifications sharper, slices effectively thicker. [[15°|mode=DBT;arc=15]]
- The dose is divided over all projections, so electronic noise matters more.

## The ancestor: linear tomography
Before computers the tube and a film moved in opposite directions around a pivot. Only the layer at the height of the pivot stayed sharp, the rest was smeared by
$$ \text{blur} \approx \frac{SID}{SOD}\,\Delta z\,\theta $$
$\Delta z$ is the distance from the layer, $\theta$ the angle of the sweep in radians, SOD the distance from the focus to the layer. A wide sweep of 40° gave a layer of 2 to 3 mm, a narrow one of 10° a layer of about 1 cm. Each layer needed its own exposure. Tomosynthesis keeps the projections apart, so one sweep gives all layers.

## Not a CT
Only a small part of the Fourier space is measured. Depth resolution is about 3 to 10 mm and depends on the size of the object. Values are not Hounsfield units.`,
    build: R`
## Shift and add, in ten lines
${'```'}python
import numpy as np
from scipy.ndimage import map_coordinates

def dbt_slice(filtered, angles, z, sid=650., px=.3):
    """filtered: list of projections, high-pass filtered along x"""
    h, w = filtered[0].shape
    y, x = np.mgrid[0:h, 0:w].astype(float)
    X, Y = (x - w / 2 + .5) * px, (y + .5) * px
    out = 0
    for p, a in zip(filtered, angles):
        sx, sz = sid * np.sin(a), sid * np.cos(a)
        k = 1 / (1 - z / sz)
        xd = (X - sx * z / sz) * k                 # where the ray meets the detector
        out = out + map_coordinates(p, [Y * k / px - .5,
                                        xd / px + w / 2 - .5], order=1)
    return out / len(angles)
${'```'}
This is what runs when you turn the wheel over the slice.

## What makes breast imaging hard for software
- **Size:** one tomosynthesis view is 50 to 90 slices of 2400 × 3000 pixels. Files of 200 MB to 1 GB are normal. Load by frame, use JPEG 2000 or JPEG-LS, never read the whole file into memory.
- **Objects:** Digital Mammography X-Ray Image Storage for 2D, *Breast Tomosynthesis Image Storage* for DBT. Many old viewers only know secondary capture.
- **Hanging:** current and prior, left and right, back to back at the chest wall. Read *ViewPosition* and *ImageLaterality*, not the file name.
- **Synthetic 2D:** computed from the tomosynthesis stack to avoid a second exposure. It exaggerates bright points, so false calcifications appear.

## AI in screening
Mammography has the best evidence of any imaging AI, including randomised trials (MASAI in Sweden: more cancers found, 44 % less reading). Ask of any product: which vendors and which density mix was it tested on, what threshold was used, and does it see the priors?`,
    try: [['Show that the density behind the nipple is two separate layers', S => S.mode === 'DBT' && S.find.includes('over')], ['Get below 1 mGy glandular dose for a breast of at least 45 mm', (S, v) => S.t >= 45 && v.md < 1], ['See the shape of the calcifications', S => S.mode === '2D' && S.mag && S.find.includes('calc')], ['Choose the classic beam for a thin fatty breast', S => S.tf === 'MoMo' && S.t <= 40 && S.dens <= .25]],
  };
})();
