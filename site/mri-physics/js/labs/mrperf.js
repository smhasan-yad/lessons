// How much blood arrives (spin labels), how fast contrast agent leaks out (dynamic series), and where it stays (late enhancement, T1 maps).
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, pen, MAPS } = App, { epg, mrx, clamp } = IL, DIM = 'rgba(220,232,243,.72)', ZL = 1562;
  const KIND = { slow: 'Keeps rising', flat: 'Levels off', wash: 'Washes out', none: 'No lesion' }, HEART = { none: 'Healthy', mi: 'Infarct', myo: 'Myocarditis', amy: 'Amyloid' }, RECOVER = [['0', 78], ['1-25', 60], ['26-50', 42], ['51-75', 10], ['over 75', 2]];
  App.station({
    id: 'mrperf', title: 'Perfusion, leaks and scars', nav: 'Perfusion, leaks, scars', find: 'arterial spin labelling ASL pCASL post-labelling delay cerebral blood flow dynamic contrast enhanced DCE Ktrans Tofts washout kinetic curve type prostate PI-RADS breast TWIST TRICKS view sharing late gadolinium enhancement LGE phase-sensitive inversion recovery PSIR T1 mapping MOLLI extracellular volume ECV viability myocarditis amyloid',
    lede: 'Three questions beyond "does it enhance?": how much blood arrives, how fast the contrast agent leaks out, and where it stays for good.',
    state: { mode: 'asl', tau: 1.8, wait: 1.8, avg: 30, slow: 0, what: 'none', B0: 3, diff: 'dM', play: true, kind: 'wash', every: 6, t: 110, dmap: 'ktr', heart: 'mi', TI: 310, wall: .5, map: 'psir', hct: 42 },
    build(c) {
      const { S, ui } = c; let ready = false; c.layout('"a b" 1fr "c d" 1fr / minmax(0,1fr) minmax(0,1fr)'); const is = m => S.mode === m;
      const sc = c.scene('a', { eye: [-292, -400, 1706], at: [0, 6, 1640], up: [0, 0, 1], min: 160, max: 1100, fov: 30, hint: 'Pink: blood turned upside down by the label', tick: (tm, dt) => ready && tick(dt) }), fa = c.film('a', { cap: 'Picture' }), fb = c.film('b', { cap: 'Map' }), cc = c.chart('c', { cap: 'Signal', onPick: x => { if (is('asl')) S.wait = Math.round(clamp(x, .2, 3.6) * 20) / 20; else if (is('dce')) S.t = Math.round(clamp(x, 0, 330)); else S.TI = Math.round(clamp(x, 100, 800) / 5) * 5; } }), fd = c.film('d', { cap: 'Difference', window: false }), cap = c.graphic('d', { cap: 'Through the vessel wall', paint: leak }), cd = c.chart('d', { cap: 'What it means' });
      const vis = L => [sc, fa, fb, cc, fd, cap, cd].forEach(v => { v.el.style.display = L.includes(v) ? '' : 'none'; });
      // ---------- labelled blood on its way to the brain ----------
      const rn = IL.rng(31), HEAD = new T3.Group(); sc.add(HEAD); let body = null; const P = []; {
        const car = s => [[25 * s, -22, 1490], [27 * s, -9, 1510], [27 * s, 4, 1530], [27 * s, 11, 1552], [26 * s, 15, 1575], [22 * s, 12, 1597], [18 * s, 6, 1612], [12 * s, -7, 1632]], ver = s => [[17 * s, 12, 1490], [17 * s, 11, 1530], [17 * s, 22, 1566], [9 * s, 15, 1588], [1 * s, -2, 1610], [0, -4, 1630]];
        const goal = (x0, x1, y0, y1, z0, z1) => { for (;;) { const x = x0 + (x1 - x0) * rn(), y = y0 + (y1 - y0) * rn(), z = z0 + (z1 - z0) * rn(), r = Math.hypot(x / 64, (y - 4) / 82, (z - 1662) / 66); if (r < .97 && r > .55) return [x, y, z]; } };
        for (const s of [-1, 1]) for (let i = 0; i < 44; i++) { const k = i % 11, up = k < 3 ? [[4 * s, -28, 1650], [4 * s, -38, 1684]] : k < 8 ? [[36 * s, -13, 1648], [48 * s, -2, 1658]] : null, base = up ? car(s) : [...ver(s), [16 * s, 34, 1650]], g = k < 3 ? goal(Math.min(2 * s, 22 * s), Math.max(2 * s, 22 * s), -76, 10, 1664, 1726) : k < 8 ? goal(Math.min(24 * s, 62 * s), Math.max(24 * s, 62 * s), -52, 52, 1630, 1712) : goal(Math.min(2 * s, 32 * s), Math.max(2 * s, 32 * s), 48, 84, 1630, 1700); const pts = [...base, ...(up || []), g], cv = new T3.CatmullRomCurve3(pts.map(p => new T3.Vector3(...p)), false, 'catmullrom', .4), L = cv.getSpacedPoints(120); let cross = 0; while (cross < 120 && L[cross].z < ZL) cross++; P.push({ L, s, art: 1 - 30 / 120, cross: cross / 120 }); }
      }
      const NP = 1500, pos = new Float32Array(NP * 3), col = new Float32Array(NP * 3), B = Array.from({ length: NP }, () => ({ k: rn() * P.length | 0, u: rn(), m: 0, off: [rn() - .5, rn() - .5, rn() - .5] })), pg = new T3.BufferGeometry(); pg.setAttribute('position', new T3.BufferAttribute(pos, 3)); pg.setAttribute('color', new T3.BufferAttribute(col, 3)); const dot = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 13, 0, 7); g.fill(); return new T3.CanvasTexture(cv); })(), cloud = new T3.Points(pg, new T3.PointsMaterial({ size: 6.4, map: dot, vertexColors: true, transparent: true, depthWrite: false, alphaTest: .3 })); cloud.frustumCulled = false; HEAD.add(cloud);
      const disc = Sh.tube(0, 62, 2.4, App.beam('#ffe14d', .2), [0, 4, ZL]), plane = Sh.screen(144, 144); plane.renderOrder = 4; HEAD.add(disc, plane); const tgl = sc.tag('Label here', () => [-62, 4, ZL - 4]), tgs = sc.tag('', () => [0, -80, 1748]);
      function head() { if (body) return; body = App.patient3d({ add: o => HEAD.add(o), get gone() { return sc.gone; }, set dirty(v) { sc.dirty = true; } }, { pose: 'up', organs: ['brain', 'art'], region: 'head', s: 2, look: { skin: { base: .012, rim: .26 }, brain: { base: .012, rim: .07 }, art: { base: .06, rim: .2 } } }); }
      let clock = 0, first = true; const LEN = () => S.tau + S.wait + .7;
      function tick(dt) {
        if (!is('asl')) return false; const run = S.play && !App.still.matches, d = run ? Math.min(dt, .05) * .75 : 0; clock += d; const T_ = 2 * LEN(); if (clock > T_) clock -= T_; const u = clock % LEN(), lab = clock < LEN(), on = u < S.tau, pic = u > S.tau + S.wait, T1b = mrx.LABEL(S.B0).b, dec = Math.exp(-d / T1b), va = new T3.Vector3();
        for (let i = 0; i < NP; i++) { const b = B[i], q = P[b.k], late = S.slow + (S.what === 'stroke' && q.s < 0 ? 1.2 : 0), art = .85 + late, v = b.u < q.art ? (q.art - q.cross) / art : (1 - q.art) / 2.6, u0 = b.u; b.u += v * d; b.m *= dec; if (u0 < q.cross && b.u >= q.cross) b.m = on && lab ? 1 : 0; if (b.u >= 1) { b.u = rn() * .05; b.m = 0; b.k = rn() * P.length | 0; } const x = b.u * 119, a = x | 0; va.copy(q.L[a]).lerp(q.L[a + 1], x - a); const w = b.u < q.art ? 3.4 : 3.4 + 16 * (b.u - q.art) / (1 - q.art); pos[i * 3] = va.x + b.off[0] * w; pos[i * 3 + 1] = va.y + b.off[1] * w; pos[i * 3 + 2] = va.z + b.off[2] * w; const m = Math.min(1, b.m * 1.5); col[i * 3] = .3 + .7 * m; col[i * 3 + 1] = .45 - .12 * m; col[i * 3 + 2] = .68 - .02 * m; }
        pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true; disc.material.opacity = on ? lab ? .5 : .2 : .1; plane.material.opacity = pic ? 1 : .32; const s = on ? lab ? 'Labelling' : 'Control: no label' : pic ? 'Picture' : 'Waiting for the blood'; if (tgs.text !== s) tgs.text = s; if (first) { first = false; } return run;
      }
      let A = null; const goA = c.live(async (draft, stale) => { if (!is('asl')) return; const r = await c.run('mrx.asl', { z: 1672, tau: S.tau, wait: S.wait, avg: S.avg, slow: S.slow, stroke: S.what === 'stroke', tumour: S.what === 'tumour', B0: S.B0, seed: 12 }); if (stale() && draft) return; A = r; showA(); c.touch(); });
      function showA() {
        if (!A || !is('asl')) return; const n = A.n, U = 216, up = (a, f = 1) => { const o = new Float32Array(U * U); for (let j = 0, p = 0; j < U; j++) for (let i = 0; i < U; i++, p++) { const v = IL.bilinear(a, n, n, (i + .5) / U * n - .5, (j + .5) / U * n - .5) * f; o[p] = Math.abs(v) < 1e-9 ? NaN : v; } return o; }, cb = up(A.cbf), o = { w: U, h: U, mm: 1, crop: .92 }; fb.set({ ...o, a: cb, wc: 45, ww: 90, map: 'hot', unit: 'ml/100 g/min', key: 'cbf' }); fb.caption('Blood flow, calculated', 'ml per 100 g and minute'); fb.corner('bl', 'R'); fb.marks([]);
        if (S.diff === 'dM') { fd.set({ ...o, a: up(A.dM, 100), wc: .35, ww: .9, key: 'dM', win: false, fmt: v => fmt(v, 2) + ' %' }); fd.caption('Control minus label', 'brightest: about 0.6 % of the signal'); } else { fd.set({ ...o, a: up(A.true), wc: 45, ww: 90, map: 'hot', key: 'tr', win: false, fmt: v => fmt(v) }); fd.caption('The truth in this patient', 'what a perfect map would show'); } fd.corner('bl', 'R');
        const g = plane.g, im = g.createImageData(144, 144), mp = MAPS.hot; for (let j = 0, p = 0; j < 144; j++) for (let i = 0; i < 144; i++, p++) { const v = IL.bilinear(A.cbf, n, n, (i + .5) / 2 - .5, (j + .5) / 2 - .5), e = (clamp(v / 90, 0, 1) * 255 | 0) * 3, k = Math.abs(v) > 1e-9; im.data[p * 4] = mp[e]; im.data[p * 4 + 1] = mp[e + 1]; im.data[p * 4 + 2] = mp[e + 2]; im.data[p * 4 + 3] = k ? 235 : 0; } g.putImageData(im, 0, 0); plane.flush(); plane.place([-108, -109, 1672], [216, 0, 0], [0, 216, 0]); sc.invalidate();
      }
      const grey = a => { if (!A) return 0; let s = 0, m = 0; for (let p = 0; p < a.length; p++) { const f = A.true[p]; if (f > 50 && f < 80) { s += a[p]; m++; } } return m ? s / m : 0; };
      // ---------- contrast that leaks ----------
      let D = null; const goD = c.live(async (draft, stale) => { if (!is('dce') || draft) return; fa.busy(.4); const r = await c.run('mrx.dce', { kind: S.kind, every: S.every, noise: .0016 * Math.sqrt(6 / S.every), seed: 8 }, { pri: 1 }); if (stale()) return; fa.busy(null); D = r; showD(); charts(); c.touch(); });
      function showD() {
        if (!D || !is('dce')) return; const n = D.n, k = clamp(Math.round(S.t / S.every), 0, D.K - 1), im = D.f.subarray(k * n * n, (k + 1) * n * n), mm = D.px, ring = [{ ring: [D.at[0], D.at[1], D.at[2] + 3, D.at[2] + 3], thin: true, exact: true }]; fa.set({ a: Float32Array.from(im), w: n, h: n, mm, wc: .034, ww: .068, key: 'dce' }); fa.caption(`Picture ${k + 1} of ${D.K}`, `${fmt(k * S.every)} s, one every ${fmt(S.every)} s`); fa.corner('bl', 'R'); fa.marks(S.kind === 'none' ? [] : ring);
        const M = { ktr: [D.ktr, .6, 1.2, 'hot', 'Leak rate, Ktrans', 'per minute, fitted in every pixel', '/min', 2], auc: [D.auc, .45, .9, 'hot', 'Contrast in the first 90 s', 'area under the curve, no model', 'mM min', 2], late: [D.late, 0, 60, 'diff', 'Early peak to the end', 'blue falls, red rises', '%', 0] }[S.dmap]; fb.set({ a: M[0], w: n, h: n, mm, wc: M[1], ww: M[2], map: M[3], key: 'm' + S.dmap, unit: M[6], dec: M[7] }); fb.caption(M[4], M[5]); fb.corner('bl', 'R'); fb.marks(S.kind === 'none' ? [] : ring);
      }
      // a piece of capillary: as many dots in blood and tissue as the model says
      const Q = Array.from({ length: 420 }, () => ({ s: 0, x: Math.random(), y: Math.random(), vx: 0, vy: 0, h: 0 })), CELL = Array.from({ length: 60 }, () => [Math.random(), Math.random(), Math.random()]); let lt = 0;
      const CP = Float32Array.from({ length: 331 }, (_, i) => mrx.aif((i - 20) / 60) / .58), CEof = k => { const L = mrx.LEAK[k === 'none' ? 'gland' : k], ct = mrx.tofts(CP, 1, [L[0], L[1], 0]); return ct.map(v => v / L[1]); }; let CE = CEof('wash'), ceKey = '';
      function leak(g, w, h, t) {
        const dt = clamp(t - lt, 0, .05); lt = t; const i = clamp(Math.round(S.t), 0, 330), cp = CP[i], ce = CE[i], L = mrx.LEAK[S.kind === 'none' ? 'gland' : S.kind], y0 = h * .36, y1 = h * .56, wantIn = Math.round(clamp(cp * 17, 0, 190)), wantOut = Math.round(clamp(ce * L[1] * 62, 0, 220)); g.fillStyle = 'rgba(221,92,134,.16)'; g.fillRect(0, y0, w, y1 - y0); const gap = Math.max(1, Math.round(L[0] * 12)), step = 18; for (const y of [y0, y1]) for (let x = 0, k = 0; x < w; x += step, k++) { const open = k % 7 < gap * .7 && L[0] > .02 && k % 2; if (open) continue; pen.line(g, [[x + 1, y], [x + step - 2, y]], { color: '#dd5c86', width: 4 }); }
        for (const [a, b, r] of CELL) { const y = b < .5 ? b * 2 * (y0 - 34) + 22 : y1 + 16 + (b - .5) * 2 * (h - y1 - 46); if (r < L[1]) continue; g.fillStyle = 'rgba(152,128,238,.2)'; g.strokeStyle = 'rgba(152,128,238,.4)'; g.beginPath(); g.ellipse(a * w, y, 15 + r * 5, 9 + r * 3, a * 6, 0, 7); g.fill(); g.stroke(); }
        let ni = 0, no = 0; for (const q of Q) { if (q.s === 1) ni++; if (q.s === 2) no++; } for (const q of Q) { if (q.s === 0 && ni < wantIn) { q.s = 1; q.x = Math.random(); q.y = Math.random(); ni++; } if (q.s === 1 && no < wantOut && Math.random() < .2) { q.s = 2; q.h = q.y < .5 ? -1 : 1; q.vy = q.h * (20 + 50 * Math.random()); q.py = q.h < 0 ? y0 : y1; q.vx = (Math.random() - .5) * 30; ni--; no++; } else if (q.s === 2 && no > wantOut && Math.random() < .1) { q.s = 1; q.y = Math.random(); no--; ni++; } else if (q.s === 1 && ni > wantIn) { q.s = 0; ni--; } }
        for (const q of Q) { if (!q.s) continue; let X, Y; if (q.s === 1) { const v = .12 + .2 * (1 - (2 * q.y - 1) ** 2); q.x += v * dt; if (q.x > 1) { q.x -= 1; q.y = Math.random(); } X = q.x * w; Y = y0 + 5 + q.y * (y1 - y0 - 10); } else { q.vx += (Math.random() - .5) * 60 * dt * 8; q.vy += (Math.random() - .5) * 60 * dt * 8; q.vx *= .97; q.vy *= .97; q.x += q.vx * dt / w; q.py += q.vy * dt; if (q.x < 0) q.x += 1; if (q.x > 1) q.x -= 1; const lo = q.h < 0 ? 20 : y1 + 5, hi = q.h < 0 ? y0 - 5 : h - 30; if (q.py < lo) { q.py = lo; q.vy = Math.abs(q.vy); } if (q.py > hi) { q.py = hi; q.vy = -Math.abs(q.vy); } X = q.x * w; Y = q.py; } g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(X, Y, 2.5, 0, 7); g.fill(); }
        pen.arrow(g, 14, (y0 + y1) / 2, 48, (y0 + y1) / 2, { color: '#f0b7c9', width: 2 }); pen.text(g, 'blood', 54, (y0 + y1) / 2, { size: 12, halo: '#1c2c43' }); pen.text(g, `in plasma ${fmt(cp, 1)} mM`, 12, h - 13, { size: 12, color: DIM }); pen.text(g, `between the cells ${fmt(ce, 1)} mM`, w - 12, h - 13, { size: 12, color: DIM, align: 'right' });
      }
      // ---------- scar ----------
      let H = null, NV = null; const goH = c.live(async (draft, stale) => { if (!is('lge')) return; const o = { kind: S.heart, wall: S.wall, TI: S.TI, RR: 1800 }, [a, b] = await Promise.all([c.run('mrx.lge', o), c.run('mrx.lge', { ...o, native: true })]); if (stale() && draft) return; H = a; NV = b; showH(); charts(); c.touch(); });
      const ecv = () => { const n = H.n, o = new Float32Array(n * n), h = 1 - S.hct / 100, R = 1 / (S.heart === 'amy' ? 360 : 315) - 1 / 1550; for (let p = 0; p < n * n; p++) o[p] = H.air[p] ? NaN : clamp(100 * h * (1 / H.T1[p] - 1 / NV.T1[p]) / R, 0, 100); return o; }, part = () => { const E = ecv(), r = { sick: [0, 0, 0], ok: [0, 0, 0] }; for (let p = 0; p < E.length; p++) if (H.myo[p]) { const k = NV.T1[p] > 1080 ? r.sick : r.ok; k[0]++; k[1] += E[p]; k[2] += NV.T1[p]; } return { sick: r.sick[0] ? [r.sick[1] / r.sick[0], r.sick[2] / r.sick[0]] : null, ok: r.ok[0] ? [r.ok[1] / r.ok[0], r.ok[2] / r.ok[0]] : null, share: r.sick[0] / Math.max(1, r.sick[0] + r.ok[0]) }; };
      function showH() {
        if (!H || !is('lge')) return; const o = { w: H.n, h: H.n, mm: H.px }; fa.set({ ...o, a: H.img.map(Math.abs), wc: .3, ww: .6, key: 'lm' }); fa.caption('Late picture, size only', `TI ${fmt(S.TI)} ms`); fa.corner('bl', ''); const mk = []; if (H.spot) { const q = H.spot, a = [q[0] - H.n / 2, q[1] - H.n / 2], r = Math.hypot(...a), w = [a[0] / r, a[1] / r]; mk.push({ arrow: [q[0] + 34 * w[0], q[1] + 34 * w[1], q[0] + 11 * w[0], q[1] + 11 * w[1]], text: 'scar' }); } fa.marks(mk);
        if (S.map === 'psir') { fb.set({ ...o, a: H.img, wc: .13, ww: .84, key: 'ps' }); fb.caption('Same data, with the sign', 'phase-sensitive: null point uncritical'); } else if (S.map === 't1') { fb.set({ ...o, a: NV.T1.map((v, i) => NV.air[i] ? NaN : v), wc: 1150, ww: 900, map: 'field', key: 't1', unit: 'ms' }); fb.caption('T1 before contrast', 'milliseconds'); } else { fb.set({ ...o, a: ecv(), wc: 40, ww: 80, map: 'hot', key: 'ecv', unit: '%' }); fb.caption('Space outside the cells', 'per cent, from T1 before and after'); } fb.corner('bl', ''); fb.marks([]);
      }
      // ---------- charts ----------
      function charts() {
        if (is('asl')) { const L1 = mrx.LABEL(S.B0), T1b = L1.b, F = (f, arrive, T1) => Array.from({ length: 73 }, (_, i) => [i * .05, 100 * epg.asl({ f, arrive, tau: S.tau, wait: i * .05, eff: .85, T1b, T1 })]); cc.caption('How long to wait', 'click to choose'); cc.set({ x: { label: 'Seconds after the label ends', min: 0, max: 3.6, unit: 's', name: 'Wait' }, y: { label: '% of the signal', min: 0 }, series: [{ name: 'Grey matter', color: 'var(--c3)', width: 2.4, pts: F(62, 1.05 + S.slow, L1.g) }, { name: 'White matter', color: 'var(--c0)', width: 2, pts: F(24, 1.4 + S.slow, L1.w) }, { name: 'Late arrival', color: 'var(--c1)', dash: true, width: 2, pts: F(62, 2.25 + S.slow, L1.g) }], marks: [{ x: S.wait, text: 'picture', color: 'var(--wax)' }] }); }
        if (is('dce') && D) { const pts = a => a.map((v, i) => [D.t[i], v]); cc.caption('Rise of the signal', 'click for the picture at that moment'); cc.set({ x: { label: 'Seconds', min: 0, max: 330, unit: 's', name: 'Time' }, y: { label: '% above the start', min: 0 }, series: [...(D.curve.lesion ? [{ name: 'Lesion', color: 'var(--c1)', width: 2.6, pts: pts(D.curve.lesion) }] : []), { name: 'Prostate', color: 'var(--c3)', width: 2, pts: pts(D.curve.gland) }, { name: 'Muscle', color: 'var(--c0)', width: 1.6, pts: pts(D.curve.muscle) }], marks: [{ x: 20, text: 'injection', color: 'var(--ink)', fade: true }, { x: S.t, color: 'var(--wax)' }] }); }
        if (is('lge')) { const RR = 1800, M = T1 => Array.from({ length: 71 }, (_, i) => { const t = 100 + i * 10; return [t, 100 * (1 - 2 * Math.exp(-t / T1) + Math.exp(-RR / T1))]; }), sick = { mi: 290, myo: 319, amy: 330 }[S.heart], amy = S.heart === 'amy'; cc.caption('Magnetisation after the inversion', '10 minutes after contrast'); cc.set({ x: { label: 'Inversion time, TI (ms)', min: 100, max: 800, unit: 'ms', name: 'TI' }, y: { label: '% of M₀', min: -60, max: 100 }, series: [...(amy ? [] : [{ name: 'Healthy muscle', color: 'var(--c0)', width: 2.4, pts: M(460) }]), ...(sick ? [{ name: amy ? 'Muscle' : 'Scar', color: 'var(--c1)', width: 2.4, pts: M(sick) }] : []), { name: 'Blood', color: 'var(--c4)', width: 2, pts: M(amy ? 360 : 315) }], marks: [{ x: S.TI, color: 'var(--wax)' }, { y: 0, color: 'var(--ink)', fade: true }] });
          if (S.heart === 'mi') { const k = S.wall <= .02 ? 0 : S.wall <= .25 ? 1 : S.wall <= .5 ? 2 : S.wall <= .75 ? 3 : 4; cd.caption('Does the wall recover?', 'share of segments after the vessel is opened'); cd.set({ x: { label: 'Depth of the scar, % of the wall', min: .4, max: 5.6, ticks: RECOVER.map((r, i) => [i + 1, r[0]]) }, y: { label: '%', min: 0, max: 100 }, series: [{ name: '', color: 'var(--c0)', bars: true, barWidth: .62, pts: RECOVER.map((r, i) => [i + 1, i === k ? 0 : r[1]]) }, { name: '', color: 'var(--c1)', bars: true, barWidth: .62, pts: RECOVER.map((r, i) => [i + 1, i === k ? r[1] : 0]) }], points: RECOVER.map((r, i) => ({ x: i + 1, y: r[1] + 3, text: r[1] + ' %', bare: true })), legend: false }); }
          else if (H) { const q = part(), R = [q.ok && ['Healthy part', q.ok[0]], q.sick && ['Diseased part', q.sick[0]]].filter(Boolean); cd.caption('Space outside the cells', 'normal about 21 to 29 %'); cd.set({ x: { min: .4, max: 2.6, ticks: R.map((r, i) => [i + 1, r[0]]) }, y: { label: '% of the muscle', min: 0, max: 80 }, series: [{ name: '', color: 'var(--c3)', bars: true, barWidth: .5, pts: R.map((r, i) => [i + 1, r[1]]) }], points: R.map((r, i) => ({ x: i + 1, y: r[1] + 3, text: fmt(r[1]) + ' %', bare: true })), marks: [{ y: 29, color: 'var(--ink)', fade: true }], legend: false }); } }
      }
      // ---------- controls ----------
      const A_ = () => is('asl'), D_ = () => is('dce'), H_ = () => is('lge'), nulls = T1 => T1 * Math.log(2 / (1 + Math.exp(-1800 / T1))), type = () => { if (!D || !D.curve.lesion) return null; const L = D.curve.lesion; let pk = 0; L.forEach((v, i) => { if (D.t[i] <= 145) pk = Math.max(pk, v); }); const m = Math.max(1, Math.round(20 / S.every)), e = L.slice(-m).reduce((a, b) => a + b, 0) / m, d = 100 * (e - pk) / (100 + pk); return { pk, d, n: d > 10 ? 'I, keeps rising' : d < -10 ? 'III, washes out' : 'II, level' }; };
      c.console(ui.group('Question', ui.seg('mode', null, [['asl', 'How much blood arrives'], ['dce', 'How fast it leaks'], ['lge', 'Where it stays']]), ui.toggle('play', 'Running', { when: () => !H_() })),
        ui.group('Patient', ui.seg('what', null, [['none', 'Healthy'], ['stroke', 'Blocked artery'], ['tumour', 'Tumour']], { when: A_ }), ui.slider('slow', 'Blood arrives later by', 0, 1.5, .1, { unit: 's', dec: 1, when: A_ }), ui.seg('kind', 'Lesion', Object.entries(KIND), { when: D_ }), ui.seg('heart', 'Heart', Object.entries(HEART), { when: H_ }), ui.slider('wall', 'Depth of the scar', .1, 1, .05, { fmt: v => fmt(100 * v) + ' % of the wall', when: () => H_() && S.heart === 'mi' }), ui.slider('hct', 'Haematocrit', 25, 55, 1, { unit: '%', when: () => H_() && S.map === 'ecv' })),
        ui.group('Scan', ui.seg('B0', 'Field', [[1.5, '1.5 T'], [3, '3 T']], { when: A_ }), ui.slider('tau', 'Label for', .5, 3, .1, { unit: 's', dec: 1, when: A_ }), ui.slider('wait', 'Then wait', .2, 3.6, .05, { unit: 's', dec: 2, when: A_ }), ui.slider('avg', 'Pairs of pictures', 4, 80, 2, { when: A_ }), ui.slider('every', 'One picture every', 3, 60, 1, { unit: 's', when: D_ }), ui.slider('t', 'Show the moment', 0, 330, 1, { unit: 's', when: D_ }), ui.slider('TI', 'Inversion time, TI', 100, 800, 5, { unit: 'ms', when: H_ }), ui.row(ui.button('Null healthy muscle', () => { S.TI = Math.round(nulls(460) / 5) * 5; }, { small: true, when: H_ }))),
        ui.group('Show', ui.seg('diff', 'Below', [['dM', 'Difference'], ['true', 'Truth']], { when: A_ }), ui.seg('dmap', 'Map', [['ktr', 'Leak rate'], ['auc', 'First 90 s'], ['late', 'Late change']], { when: D_ }), ui.seg('map', 'Right', [['psir', 'With the sign'], ['t1', 'T1 map'], ['ecv', 'ECV map']], { when: H_ }),
          ui.read(() => { if (A_()) { if (!A) return []; const f = grey(A.cbf), t = grey(A.seen); return [['Grey matter, measured', fmt(f), Math.abs(f / t - 1) > .15 ? 'warn' : 'ok'], ['Truth, 3 mm pixels', fmt(t)], ['Truth, no blur', fmt(grey(A.true))], ['Scan time', fmt(S.avg * 2 * LEN() / 60, 1) + ' min']]; } if (D_()) { const k = type(); return [...(k ? [['Curve type', k.n, k.d < -10 ? 'warn' : undefined], ['Rise in 2 minutes', fmt(k.pk) + ' %'], ['Then', (k.d > 0 ? '+' : '') + fmt(k.d) + ' %']] : [['Lesion', 'none']]), ...(D ? [['Leak rate, fitted', fmt(D.fit, 2) + ' /min', Math.abs(D.fit / D.real - 1) > .3 ? 'warn' : 'ok'], ['Truth', fmt(D.real, 2) + ' /min']] : [])]; } if (!H) return []; const q = part(), nl = nulls(S.heart === 'amy' ? 330 : 460); return [['Muscle is black at', fmt(nl) + ' ms', Math.abs(S.TI - nl) < 16 ? 'ok' : undefined], ['Blood is black at', fmt(nulls(S.heart === 'amy' ? 360 : 315)) + ' ms'], ...(q.sick ? [['T1 before contrast there', fmt(q.sick[1]) + ' ms'], ['ECV there', fmt(q.sick[0]) + ' %', 'warn']] : []), ...(q.ok ? [['ECV elsewhere', fmt(q.ok[0]) + ' %']] : [])]; })));
      ready = true;
      return {
        update(d) {
          if (d.first || d.has('mode')) vis(is('asl') ? [sc, fb, cc, fd] : is('dce') ? [fa, fb, cc, cap] : [fa, fb, cc, cd]); if (is('dce') && ceKey !== S.kind) { ceKey = S.kind; CE = CEof(S.kind); }
          if (is('asl')) { head(); if (d.first || ['mode', 'tau', 'wait', 'avg', 'slow', 'what', 'B0'].some(k => d.has(k))) goA(); else showA(); if (d.first || !S.play || App.still.matches) { for (const b of B) { const q = P[b.k]; if (b.u > q.cross) b.m = Math.exp(-(b.u - q.cross) * 2); } clock = S.tau + S.wait + .2; tick(0); } sc.invalidate(); }
          if (is('dce')) { if (d.first || ['mode', 'kind', 'every'].some(k => d.has(k)) || !D) goD(); else showD(); cap.redraw(); } if (is('lge')) { if (d.first || ['mode', 'heart', 'wall', 'TI'].some(k => d.has(k)) || !H) goH(); else showH(); } charts();
        },
        frame(t) { if (is('dce') && S.play && !App.still.matches) cap.draw(t); },
        values: () => { const k = is('dce') ? type() : null, q = is('lge') && H ? part() : null; return { err: is('asl') && A ? Math.abs(grey(A.cbf) / grey(A.seen) - 1) : 1, cbf: A ? fmt(grey(A.cbf)) + ' ml/100 g/min' : '', want: is('asl') && A ? fmt(grey(A.seen)) + ' ml/100 g/min' : '', pure: is('asl') && A ? fmt(grey(A.true)) + ' ml/100 g/min' : '', ctype: k ? k.n[2] === 'I' || k.n.startsWith('III') ? 3 : k.n.startsWith('II') ? 2 : 1 : 0, fitErr: D ? Math.abs(D.fit / D.real - 1) : 1, fit: D ? fmt(D.fit, 2) + ' per minute' : '', nul: Math.abs(S.TI - nulls(460)), nulT: fmt(nulls(460)) + ' ms', ecv: q && q.sick ? fmt(q.sick[0]) + ' %' : 'normal everywhere' }; },
        close() { pg.dispose(); },
      };
    },
  });
  const R_ = String.raw;
  App.text.mrperf = {
    read: R_`
## Three questions, three scans
| | Spin labels (ASL) | T2* passage (DSC) | Leak (DCE) |
| Contrast agent | None | Yes, fast injection | Yes |
| Signal | 0.5 to 1 % difference | Falls | Rises |
| Time | 4 to 5 min | 2 min | 5 to 10 min |
| Gives | Flow in ml/100 g/min | Blood volume, transit time | Leak rate, space between cells |
| Weak point | Blood that arrives late | Leaky vessels, skull base | Movement, needs the artery curve |


## Blood as its own contrast agent
Protons of the blood are [[turned upside down in the neck|mode=asl;what=none]]. They flow into the brain and lower its signal a little. A second picture without the label is subtracted.

Good for children, for bad kidneys, and when you want to repeat it. Look for:
- [[Blocked artery|mode=asl;what=stroke]]: low flow, with bright vessels at the edge. The label is still on its way there: collateral flow
- [[Tumour|mode=asl;what=tumour]]: high flow in high-grade glioma and meningioma
- High flow during a seizure. In the hour or so after it, flow is often *low*
- Bright signal in a vein: a shunt

! Dark on ASL can mean *no flow* or *late flow*. A longer wait tells them apart.

## Curves of a lesion
| Type | Curve | In the breast |
| [[I\|mode=dce;kind=slow]] | Keeps rising after 2 minutes, by more than 10 % | Mostly benign |
| [[II\|mode=dce;kind=flat]] | Stays level | In between |
| [[III\|mode=dce;kind=wash]] | Falls by more than 10 % | Suspicious |

Shape and borders count more than the curve. In the prostate only *early focal* enhancement that fits a lesion on T2 or diffusion matters; the type of curve does not.

## Scars of the heart
Ten to twenty minutes after the injection, agent has left healthy muscle but stays where there is more space between the cells.

| Pattern | Think of |
| [[From the inner layer outwards, in one artery's area\|mode=lge;heart=mi]] | Infarct |
| [[Outer layer or middle of the wall\|mode=lge;heart=myo]] | Myocarditis, sarcoid |
| [[Everywhere, muscle and blood hard to null\|mode=lge;heart=amy]] | Amyloid |

An infarct deeper than half of the wall seldom recovers after the vessel is opened.

Scar and blood can look alike, so a thin scar on the inner side is easy to miss: both offer the agent about 60 % of their volume. *Dark blood* methods take the blood signal away, with an extra pulse or by choosing an inversion time that nulls blood.`,
    physics: R_`
## Flow from a label
$$ CBF = \frac{6000\, \lambda\, \Delta M\, e^{\,w/T_{1b}}}{2\, \alpha\, T_{1b}\, M_0\, (1 - e^{-\tau/T_{1b}})} $$
$\lambda = 0.9$ ml/g, $\alpha = 0.85$ (how well the label works), $T_{1b} = 1.65$ s at 3 T, $\tau$: length of the label, $w$: waiting time.
= Grey matter, measured | cbf
= Truth at this pixel size | want
= Truth without blur | pure

Two reasons for a low number: grey matter is only 3 mm thick, so white matter and fluid mix into every pixel (**partial volume**), and part of the label passes into tissue, where it decays faster than in blood.

Why wait at all? The formula assumes that all labelled blood has arrived. [[Too short|mode=asl;wait=0.6;slow=0.6]], and the label sits in the arteries: bright vessels, too little in the tissue. Too long, and the label has decayed. For adult patients 2 s is recommended, for healthy adults under 70 1.8 s. Several waiting times in one scan give the arrival time as well.

3 T helps twice: more signal, and a longer T1 of blood.

## The leak
$$ \frac{dC_t}{dt} = K^{trans}\, C_p - k_{ep}\, C_t \qquad k_{ep} = \frac{K^{trans}}{v_e} $$
$C_p$: concentration in plasma, $v_e$: share of space between the cells. Large $K^{trans}$ with small $v_e$: fast in, fast out, the curve [[washes out|mode=dce;kind=wash;every=3]].
= Leak rate from the fit | fit
[[One picture per minute|mode=dce;kind=wash;every=45]] misses the peak in the artery, and the numbers become nonsense while the pictures still look fine.

Fast enough *and* sharp enough: **view sharing** (TWIST, TRICKS, 4D-TRAK). The centre of k-space is measured in every picture, the outer parts in turn, and borrowed from the neighbours.

## Null the healthy muscle
$$ M(TI) = M_0 \left( 1 - 2e^{-TI/T_1} + e^{-T_R/T_1} \right) = 0 $$
= Healthy muscle is black at | nulT
[[Too early|mode=lge;heart=mi;TI=200]]: muscle is still upside down. On a picture that shows only the size it looks bright, and the scar dark. The [[phase-sensitive picture|mode=lge;heart=mi;TI=200;map=psir]] keeps the sign, so it stays right.

## Space outside the cells
$$ ECV = (1 - Hct)\, \frac{1/T_{1,post} - 1/T_{1,pre}}{1/T_{1,blood\,post} - 1/T_{1,blood\,pre}} $$
Agent goes wherever there is no cell. Blood, where we know the free share from the haematocrit, serves as the ruler.
= ECV of the diseased part | ecv`,
    build: R_`
## Fit a leak in every pixel
The equation of the leak can be integrated once. Then it is linear in its unknowns and a whole volume takes a second.
${'```'}python
import numpy as np

def cumtrapz(y, dt):
    return np.concatenate([np.zeros((1, *y.shape[1:])), np.cumsum((y[1:] + y[:-1]) / 2, 0) * dt])

def fit_tofts(ct, cp, dt):
    """ct: [time, pixels], cp: [time] in plasma, dt in minutes. Returns Ktrans, ve, vp."""
    icp, ict = cumtrapz(cp, dt), cumtrapz(ct, dt)
    out = np.zeros((3, ct.shape[1]))
    for p in range(ct.shape[1]):
        A = np.column_stack([icp, -ict[:, p], cp])
        a, kep, vp = np.linalg.lstsq(A, ct[:, p], rcond=None)[0]
        k = a - kep * vp
        out[:, p] = k, k / kep, vp
    return out

fine = np.arange(0, 5, 1 / 60)                               # one second steps
cp = 5 * (np.exp(-0.17 * fine) - np.exp(-6 * fine))
K, ve, vp = 0.5, 0.3, 0.05
ct = np.array([K * np.sum(cp[:i + 1] * np.exp(-K / ve * (fine[i] - fine[:i + 1]))) / 60 for i in range(len(fine))]) + vp * cp
for step in (2, 10, 30, 60):
    k, e, v = fit_tofts(ct[::step, None], cp[::step], step / 60)[:, 0]
    print(f"one picture every {step:2d} s: Ktrans {k:.2f}  ve {e:.2f}  vp {v:.2f}")
${'```'}

## DICOM for series in time
| Tag | Use |
| (0018,1060) TriggerTime | Milliseconds from the start, used by some makers |
| (0008,0032) AcquisitionTime | Time of each phase. Sort by this, not by the instance number |
| (0020,0100) TemporalPositionIdentifier | Phase number |
| (0018,9257) ASL Context | LABEL, CONTROL or M_ZERO_SCAN (enhanced MR) |
| (0018,0082) InversionTime | For scar pictures |

Maps are best stored as **Parametric Map** objects or as MR images with real-world value mapping, so that 0.25 means 0.25 per minute in every viewer.

## Pitfalls for software
- Ktrans depends on the artery curve you use. Do not mix sites that measure it with sites that take one from a paper.
- Movement between phases creates false enhancement at every edge. Register first, and look at the subtraction pictures.
- In ASL, find the order label–control before you subtract. Swapped, the brain has negative flow.
- T1 maps differ between methods and field strengths. Normal values belong to one scanner and one sequence.`,
    try: [['Choose label and wait so that the measured flow is within 10 % of the truth at this pixel size, although blood arrives 0.6 s late', (S, v) => S.mode === 'asl' && S.slow >= .6 && v.err < .1], ['Make bright vessels appear by waiting too short', S => S.mode === 'asl' && S.wait <= .8], ['Show a lesion with washout and fit its leak rate within 15 %', (S, v) => S.mode === 'dce' && S.kind === 'wash' && v.fitErr < .15], ['Null the healthy muscle in an infarct', (S, v) => S.mode === 'lge' && S.heart === 'mi' && v.nul < 12], ['Find the disease in which muscle and blood turn black at almost the same time', S => S.mode === 'lge' && S.heart === 'amy']],
  };
})();
