// Functional MRI: blood oxygen as a sign of work, a whole run with its statistics, and planning an operation beside the hand area.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, MAPS } = App, { epg, T, clamp, lerp } = IL, N = 80, FOV = 220, STEP = 4, HALF = 6;
  const JOB = { right: { n: 'Right hand', z: 1712, say: 'taps the right hand' }, left: { n: 'Left hand', z: 1712, say: 'taps the left hand' }, see: { n: 'Eyes', z: 1652, say: 'looks at a flickering board' }, word: { n: 'Words', z: 1668, say: 'thinks of words' }, none: { n: 'Nothing', z: 1700, say: 'does nothing at all' } };
  const M0 = (B0, TE) => 100 * TE / 1000 * 3.35 * B0 / 3, BETA = 1.5, ALPHA = .38, erf = x => IL.nuc.erf(x), pOf = t => .5 * (1 - erf(t / Math.SQRT2));
  App.station({
    id: 'fmri', title: 'Functional MRI', nav: 'Functional MRI', find: 'fMRI BOLD blood oxygen level dependent haemodynamic response neurovascular coupling deoxyhaemoglobin block design general linear model t map threshold Bonferroni false positive presurgical mapping eloquent cortex motor language lateralisation resting state EPI T2*',
    lede: 'MRI cannot see nerve cells at work. It sees their blood turn redder, a few seconds late, by one or two per cent. The rest is statistics.',
    state: { mode: 'run', task: 'right', z: 1712, B0: 3, TE: 30, TR: 2, mins: 6, on: 20, move: 0, smooth: 5, regress: false, thr: 4, bg: 'epi', low: 'time', px: -1, unc: false, df: 60, dr: 20, bl: 'sig', at: 12, play: true },
    preset(o) { const p = { ...o }; if (o.task && o.z === undefined) p.z = JOB[o.task] ? JOB[o.task].z : 1712; if (o.mode === 'plan') { if (!o.bg) p.bg = 'ana'; if (!o.task) p.task = 'left'; if (!o.z && p.task === 'left') p.z = 1704; } if (o.task || o.mode) p.px = -1; return p; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.12fr "a c" 1fr / minmax(0,1fr) minmax(0,1.04fr)');
      let ready = false; const is = m => S.mode === m, sc = c.scene('a', { eye: [240, -350, 1790], at: [0, 4, 1668], up: [0, 0, 1], min: 120, max: 1500, fov: 30, hint: '', tick: (tm, dt) => ready && tick(tm, dt) }), film = c.film('b', { cap: 'Activity map', window: false, onPick: (x, y, ph) => { if (ph === 'up' || !map) return; const i = clamp(Math.floor(x / 256 * N), 0, N - 1), j = clamp(Math.floor(y / 256 * N), 0, N - 1); S.px = j * N + i; }, fmt: (v, x, y) => { if (!map) return ''; const p = clamp(Math.floor(y / 256 * N), 0, N - 1) * N + clamp(Math.floor(x / 256 * N), 0, N - 1); return `t ${fmt(map.t[p], 1)}, ${fmt(map.beta[p], 1)} %`; } }), ct = c.chart('b', { cap: 'Blood and oxygen', onPick: x => { S.play = false; S.at = clamp(x, 0, 2 * S.on - .1); } }), cl = c.chart('c', { cap: 'Signal', onPick: x => { if (is('bold') && S.bl === 'te') S.TE = Math.round(clamp(x, 5, 100)); else if (!is('bold') && S.low === 'thr') S.thr = Math.round(clamp(x, 1, 10) * 10) / 10; } });
      const vis = (L, v) => L.forEach(q => { q.el.style.display = q === v ? '' : 'none'; });
      // ---------- vessels, oxygen and field ----------
      const BED = new T3.Group(), HEAD = new T3.Group(); sc.add(BED, HEAD); const PATHS = [], K = 9, rn = IL.rng(12); for (let k = 0; k < K; k++) { const a = k / K * Math.PI * 2 + .4 * rn(), r = 26 + 24 * rn(), y = Math.cos(a) * r, z = Math.sin(a) * r, cv = new T3.CatmullRomCurve3([[-150, 0, 0], [-82, 0, 0], [-58, y * .45, z * .45], [-22, y, z], [18, y * 1.05 + 6 * (rn() - .5), z * 1.05 + 6 * (rn() - .5)], [52, y * .5, z * .5], [80, 0, 0], [150, 0, 0]].map(p => new T3.Vector3(...p))); PATHS.push(cv.getSpacedPoints(160)); }
      const wallA = App.ghost('#ff8b7a', { base: .06, rim: .5, pow: 2 }), wallV = App.ghost('#8f8bff', { base: .06, rim: .5, pow: 2 }); BED.add(Sh.rod([-150, 0, 0], [-76, 0, 0], 13, wallA), Sh.rod([74, 0, 0], [150, 0, 0], 17, wallV)); for (const p of PATHS) BED.add(Sh.wire(p.slice(38, 124).filter((_, i) => i % 6 === 0).map(v => v.toArray()), 4.6, wallA));
      const NC = 330, cells = new T3.InstancedMesh(new T3.SphereGeometry(4.1, 12, 8), new T3.MeshBasicMaterial(), NC), C = Array.from({ length: NC }, () => ({ k: rn() * K | 0, s: rn(), a: rn() * 6.283, r: Math.sqrt(rn()) })), m4 = new T3.Matrix4(), qt = new T3.Quaternion(), va = new T3.Vector3(), vb = new T3.Vector3(), vs = new T3.Vector3(), ex = new T3.Vector3(1, 0, 0), col = new T3.Color(); cells.frustumCulled = false; for (let i = 0; i < NC; i++) cells.setColorAt(i, col); BED.add(cells);
      const glow = (color, size) => { const cv = document.createElement('canvas'); cv.width = cv.height = 96; const g = cv.getContext('2d'), k = g.createRadialGradient(48, 48, 1, 48, 48, 48); k.addColorStop(0, '#fff'); k.addColorStop(.3, 'rgba(255,255,255,.5)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 96, 96); const m = new T3.Sprite(new T3.SpriteMaterial({ map: new T3.CanvasTexture(cv), color, transparent: true, blending: T3.AdditiveBlending, depthWrite: false })); m.scale.setScalar(size); return m; };
      const nerve = new T3.MeshStandardMaterial({ color: '#d9c58a', roughness: .6 }), shine = []; for (const [x, y, z] of [[-34, -8, 62], [6, 20, -4], [36, -24, 58], [-8, -14, -60], [30, 10, -58], [-46, 26, 12]]) { const g = new T3.Group(); g.add(Sh.ball(7, nerve, [0, 0, 0], [1, 1, 1.25])); for (let i = 0; i < 7; i++) { const a = rn() * 6.28, b = (rn() - .5) * 2.4, u = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)], L = 15 + 14 * rn(), w = [rn() - .5, rn() - .5, rn() - .5]; g.add(Sh.wire([[0, 0, 0], u.map((q, j) => q * L * .5 + w[j] * 5), u.map((q, j) => q * L + w[j] * 14)], .9, nerve)); } g.position.set(x, y, z); BED.add(g); const h = glow('#ffd24a', 60); h.position.set(x, y, z); BED.add(h); shine.push(h); }
      const FX = 116, fld = Sh.screen(96, 96), W = 74; fld.place([FX, -W, W], [0, 2 * W, 0], [0, 0, -2 * W]); fld.renderOrder = 5; fld.material.depthWrite = false; BED.add(fld); const SP = []; { const wax = App.mat('wax', { color: '#ffe14d', emissive: '#8a7710', emissiveIntensity: .7 }); for (let i = 0; i < 26; i++) { const ring = i < 10 ? 0 : 1, a = ring ? (i - 10) / 16 * Math.PI * 2 : i / 10 * Math.PI * 2 + .3, r = ring ? 58 : 34, o = Sh.arrow(wax, 1); BED.add(o); SP.push({ o, y: Math.cos(a) * r, z: Math.sin(a) * r }); } }
      BED.add(Sh.arrow('steel', 2).to([FX, W + 20, -40], [FX, W + 20, 40])); const tags = [sc.tag('Arteriole', () => [-134, 0, 24], { side: 1 }), sc.tag('Venule', () => [92, 0, -30]), sc.tag('B₀', () => [FX, W + 20, 54]), sc.tag('Field round the vein', () => [FX, 0, W + 10])]; let last = -1;
      let cyc = null; function cycle() {   // one block on, one block off, repeated until it no longer changes
        const dt = .1, on = S.on, n = Math.round(2 * on / dt), df = S.df / 100, dr = S.dr / 100, out = []; let f = 1, a = 0, r = 1, v = 1; for (let q = 0; q < 4; q++) for (let i = 0; i < n; i++) { const u = i * dt < on ? 1 : 0; a += (u - a) * dt / 1.6; f += (1 + df * a - f) * dt / 2.4; r += (1 + dr * a - r) * dt / 1.9; const g = f ** ALPHA; v += (g - v) * dt / (g > v ? 3 : 14); if (q === 3) out.push([i * dt, f, r, v, v * (r / f), M0(S.B0, S.TE) * (1 - v * (r / f) ** BETA), u]); } cyc = out;
      }
      let clk = S.at;   // running time; S.at only says where it stands still
      const now = () => cyc[Math.min(cyc.length - 1, Math.floor(clk / (2 * S.on) * cyc.length))], sat = (q = now()) => 1 - .4 * q[2] / q[1];
      function field(y) { const g = fld.g, im = g.createImageData(96, 96), k = (1 - y) / .4 * 6.5; for (let j = 0; j < 96; j++) for (let i = 0; i < 96; i++) { const Y = (i / 95 - .5) * 2 * W, Z = (.5 - j / 95) * 2 * W, r = Math.hypot(Y, Z), v = r < 17 ? 0 : k * epg.tubeField(Z, Y, 17, Math.PI / 2), p = (j * 96 + i) * 4, a = clamp(Math.abs(v) * .8, 0, 1) * clamp((W - r) / 12, 0, 1); im.data[p] = v > 0 ? 255 : 62; im.data[p + 1] = v > 0 ? 120 : 151; im.data[p + 2] = v > 0 ? 70 : 255; im.data[p + 3] = 210 * a; } g.putImageData(im, 0, 0); fld.flush(); for (const s of SP) { const v = k * epg.tubeField(s.z, s.y, 17, Math.PI / 2), a = v * 2.6, u = [0, Math.sin(a) * 13, Math.cos(a) * 13]; s.o.to([FX + 1, s.y - u[1] / 2, s.z - u[2] / 2], [FX + 1, s.y + u[1] / 2, s.z + u[2] / 2]); } }
      function flow(dt) {
        if (S.play && !App.still.matches) clk = (clk + dt * 3.2) % (2 * S.on); const q = now(), Y = sat(q), on = q[6]; for (let i = 0; i < NC; i++) { const u = C[i]; if (S.play && !App.still.matches) { u.s += dt * .13 * q[1]; if (u.s > 1) { u.s -= 1; u.k = Math.random() * K | 0; } } const P = PATHS[u.k], x = u.s * 159, a = x | 0, f = x - a; va.copy(P[a]).lerp(P[a + 1], f); vb.copy(P[Math.min(160, a + 2)]).sub(P[a]).normalize(); const wide = va.x < -62 ? 9 : va.x > 62 ? 13 : 0, e = wide * clamp((Math.abs(va.x) - 60) / 18, 0, 1) * u.r; va.y += Math.cos(u.a) * e; va.z += Math.sin(u.a) * e; qt.setFromUnitVectors(ex, vb); m4.compose(va, qt, vs.set(wide ? .5 : .8, 1, 1)); cells.setMatrixAt(i, m4); const s = clamp((x / 159 - .27) / .46, 0, 1), o = clamp((lerp(1, Y, s) - .45) / .55, 0, 1); col.setRGB(.24 + .72 * o, .3 - .14 * o, .86 - .72 * o); cells.setColorAt(i, col); }
        cells.instanceMatrix.needsUpdate = cells.instanceColor.needsUpdate = true; const tm = performance.now() / 1000; shine.forEach((h, i) => { h.material.opacity = on ? .5 + .4 * Math.sin(tm * 9 + i * 2) : .04; }); if (Math.abs(Y - last) > .003) { last = Y; field(Y); }
      }
      // ---------- head ----------
      let body = null, plane = null, cubes = null, spots = [], tum = null, map = null, stack = null, ana = null, clus = null, near = null; const Z0 = () => JOB[S.task].z;
      function head() { if (body) return; body = App.patient3d({ add: o => HEAD.add(o), get gone() { return sc.gone; }, set dirty(v) { sc.dirty = true; } }, { skin: true, pose: 'up', organs: ['brain'], region: 'head', s: 2, look: { skin: { base: .015, rim: .28 }, brain: { base: .03, rim: .36, glow: .25 } } }); plane = Sh.screen(256, 256); plane.renderOrder = 4; plane.material.opacity = .92; cubes = new T3.InstancedMesh(new T3.BoxGeometry(FOV / N * .94, FOV / N * .94, STEP * .94), new T3.MeshBasicMaterial({ transparent: true, opacity: .9 }), 6000); cubes.frustumCulled = false; cubes.renderOrder = 6; cubes.setColorAt(0, col); cubes.count = 0; tum = new T3.Group(); tum.add(new T3.Mesh(new T3.SphereGeometry(16, 40, 26), App.ghost('#dd5c86', { base: .3, rim: .7 }))); tum.position.set(-34, 34, 1688); HEAD.add(plane, cubes, tum); for (let i = 0; i < 2; i++) { const h = glow('#ffb02e', 60); HEAD.add(h); spots.push(h); } }
      const args = (z, seed) => ({ z, n: N, fov: FOV, task: S.task, B0: S.B0, TE: S.TE, TR: S.TR, vols: Math.round(S.mins * 60 / S.TR), on: S.on, off: S.on, noise: .012 * 3 / S.B0, physio: 1, move: S.move, drift: .01, smooth: S.smooth, regress: S.regress, findings: is('plan') ? ['tumour'] : undefined, uncouple: is('plan') && S.unc ? .92 : 0, seed });
      const go = c.live(async (draft, stale) => {
        if (is('bold')) return; film.busy(.4); const r = await c.run('mrx.brain', { ...args(S.z, 4 + S.z % 7), pick: S.px >= 0 ? S.px : undefined }, { pri: 1 }); if (stale() && draft) return; map = r; film.busy(null); show(); curve(); c.touch(); if (draft) return; const L = await Promise.all(Array.from({ length: 2 * HALF + 1 }, (_, k) => c.run('mrx.brain', args(Z0() + (k - HALF) * STEP, 11 + k)))); if (stale()) return; stack = L.map((q, k) => ({ t: q.t, beta: q.beta, act: q.act, lab: q.lab, mean: q.mean, grey: q.grey, z: Z0() + (k - HALF) * STEP })); blocks(); show(); curve(); c.touch();
      });
      const anat = c.live(async (draft, stale) => { if (is('bold') || S.bg === 'epi') return; const r = await App.sim.mrScan(c, { plane: 'ax', at: S.z, fov: FOV, cy: -1, region: 'head', seq: { ...(is('plan') ? App.MRP.flair : App.MRP.t1), B0: 1.5 }, findings: is('plan') ? ['tumour'] : undefined, noise: .006 }); if (stale() && draft) return; ana = r.img; show(); });
      const X = i => (i + .5) * FOV / N - FOV / 2, Yp = j => (j + .5) * FOV / N - FOV / 2 - 1;
      function blocks() {   // every pixel above the limit becomes a small block; the largest group is the area
        if (!stack) return; let n = 0; const D = stack.length, id = new Int32Array(D * N * N), get = (k, p) => stack[k].t[p] > S.thr, mp = MAPS.hot; for (let k = 0; k < D && n < 6000; k++) for (let p = 0; p < N * N && n < 6000; p++) if (get(k, p)) { m4.makeTranslation(X(p % N), Yp(p / N | 0), stack[k].z); cubes.setMatrixAt(n, m4); const e = (90 + 165 * clamp((stack[k].t[p] - S.thr) / 8, 0, 1) | 0) * 3; col.setRGB(mp[e] / 255, mp[e + 1] / 255, mp[e + 2] / 255); cubes.setColorAt(n++, col); } cubes.count = n; cubes.instanceMatrix.needsUpdate = true; if (cubes.instanceColor) cubes.instanceColor.needsUpdate = true;
        let best = [], c_ = 0; for (let k = 0; k < D; k++) for (let p = 0; p < N * N; p++) { const q = k * N * N + p; if (id[q] || !get(k, p)) continue; const st = [q], L = []; id[q] = ++c_; while (st.length) { const u = st.pop(); L.push(u); const kk = u / N / N | 0, pp = u % (N * N), i = pp % N, j = pp / N | 0; for (const [a, b, e] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const I = i + a, J = j + b, Q = kk + e; if (I < 0 || J < 0 || Q < 0 || I >= N || J >= N || Q >= D) continue; const w = Q * N * N + J * N + I; if (!id[w] && get(Q, J * N + I)) { id[w] = c_; st.push(w); } } } if (L.length > best.length) best = L; }
        clus = best; near = null; if (is('plan') && best.length > 5) { const Tm = []; stack.forEach(s => { for (let p = 0; p < N * N; p += 1) { const k = T[s.lab[p]].key; if (k === 'tumour' || k === 'necro') Tm.push([X(p % N), Yp(p / N | 0), s.z]); } }); let d = 1e9; for (const q of best) { const pp = q % (N * N), a = [X(pp % N), Yp(pp / N | 0), stack[q / N / N | 0].z]; for (const b of Tm) { const e = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (e < d) { d = e; near = { d, a, b }; } } } }
      }
      const side = () => { let l = 0, r = 0; if (stack) for (const s of stack) for (let p = 0; p < N * N; p++) if (s.t[p] > S.thr) { if (X(p % N) > 12) l++; else if (X(p % N) < -12) r++; } return [l, r]; };
      const tally = () => { let m = 0, hit = 0, all = 0, bad = 0; if (map) for (let p = 0; p < N * N; p++) { if (map.mean[p] < .25 * map.grey || !map.lab[p]) continue; m++; const a = map.cells[p] > .3, f = map.t[p] > S.thr; if (a) all++; if (a && f) hit++; if (f && map.cells[p] < .04) bad++; } return { m, hit, all, bad, p: pOf(S.thr) }; };
      function show() {
        if (!map || is('bold')) return; const U = 256, rgba = new Uint8ClampedArray(U * U * 4), mp = MAPS.hot, an = S.bg !== 'epi' && ana, base = an ? ana : new Float32Array(U * U); for (let j = 0, p = 0; j < U; j++) for (let i = 0; i < U; i++, p++) { const x = (i + .5) / U * N - .5, y = (j + .5) / U * N - .5; if (!an) base[p] = IL.bilinear(map.mean, N, N, x, y); const t = IL.bilinear(map.t, N, N, x, y); if (t > S.thr) { const e = (90 + 165 * clamp((t - S.thr) / 8, 0, 1) | 0) * 3; rgba.set([mp[e], mp[e + 1], mp[e + 2], 235], p * 4); } }
        const top = IL.quantile(base, .985, 3) * (an ? 1.05 : 1.15); film.set({ a: base, w: U, h: U, mm: FOV / U, wc: top / 2, ww: top, key: 'm' + S.bg + S.mode, win: false, over: { a: rgba }, crop: .84 }); film.caption(`${JOB[S.task].n}: t above ${fmt(S.thr, 1)}`, `level ${fmt(S.z)} mm, ${map.series.length} pictures in ${fmt(S.mins)} min`); film.corner('tl', 'R'); const P = q => [(q[0] + FOV / 2) / FOV * U, (q[1] + 1 + FOV / 2) / FOV * U], L = [{ ring: [(map.pick % N + .5) / N * U, ((map.pick / N | 0) + .5) / N * U, 5, 5], exact: true, thin: true }]; if (is('plan') && near && Math.abs(near.a[2] - S.z) < 7) L.push({ line: [P(near.a), P(near.b)], text: fmt(near.d) + ' mm', at: [P(near.a)[0] - 62, (P(near.a)[1] + P(near.b)[1]) / 2], exact: true }); film.marks(L);
        const g = plane.g; g.clearRect(0, 0, 256, 256); const im = g.createImageData(256, 256), k = 255 / top; for (let p = 0; p < U * U; p++) { const v = clamp(base[p] * k, 0, 255), a = rgba[p * 4 + 3]; im.data[p * 4] = a ? rgba[p * 4] : v; im.data[p * 4 + 1] = a ? rgba[p * 4 + 1] : v; im.data[p * 4 + 2] = a ? rgba[p * 4 + 2] : v; im.data[p * 4 + 3] = v < 14 ? 0 : 235; } g.putImageData(im, 0, 0); plane.flush(); plane.place([-FOV / 2, -FOV / 2 - 1, S.z], [FOV, 0, 0], [0, FOV, 0]); sc.invalidate();
      }
      function curve() {
        if (is('bold')) {
          const P = i => cyc.filter((_, k) => k % 5 === 0).map(q => [q[0], 100 * (q[i] - 1)]); ct.caption('In the vein and round it', 'click to stop the time'); ct.set({ x: { label: 'Seconds', min: 0, max: 2 * S.on, unit: 's', name: 'Time' }, y: { label: 'change (%)' }, series: [{ name: 'Blood flow', color: 'var(--c4)', width: 2.2, pts: P(1) }, { name: 'Oxygen use', color: 'var(--c1)', width: 2.2, pts: P(2) }, { name: 'Blood without oxygen', color: 'var(--c0)', width: 2.2, pts: P(4) }], marks: [{ x: 0, x2: S.on, text: 'nerve cells work', color: 'var(--wax)' }, { x: clk, color: 'var(--ink)', fade: true }] });
          if (S.bl === 'sig') { cl.caption('Signal in the picture', `${fmt(S.B0, 1)} T, TE ${fmt(S.TE)} ms`); cl.set({ x: { label: 'Seconds', min: 0, max: 2 * S.on, unit: 's', name: 'Time' }, y: { label: 'change (%)' }, series: [{ name: 'BOLD', color: 'var(--wax)', width: 2.6, pts: cyc.filter((_, k) => k % 5 === 0).map(q => [q[0], q[5]]) }], marks: [{ x: 0, x2: S.on, color: 'var(--wax)' }, { x: clk, color: 'var(--ink)', fade: true }, { y: 0, color: 'var(--ink)', fade: true }], legend: false }); }
          else { const g = gain(), F = B => { const Ts = epg.grey2s(B), R = 3.35 * B / 3 * g; return Array.from({ length: 51 }, (_, i) => { const e = i * 2; return [e, 100 * Math.exp(-e / Ts) * (Math.exp(e / 1000 * R) - 1)]; }); }; cl.caption('Which echo time shows it best', 'the top lies near T2*'); cl.set({ x: { label: 'Echo time, TE (ms)', min: 0, max: 100, unit: 'ms', name: 'TE' }, y: { label: '% of M₀', min: Math.min(0, ...F(7).map(q => q[1])) }, series: [[1.5, 'var(--c0)'], [3, 'var(--c1)'], [7, 'var(--c4)']].map(([B, k]) => ({ name: B + ' T', color: k, width: B === S.B0 ? 2.8 : 1.5, pts: F(B) })), marks: [{ x: S.TE, color: 'var(--wax)' }] }); } return;
        }
        if (!map) return; const V = map.series.length, tt = v => v * S.TR; if (S.low === 'time') { const m = map.series.reduce((a, b) => a + b, 0) / V, b = map.beta[map.pick], mx = map.x.reduce((a, v) => a + v, 0) / V; cl.caption(S.px < 0 ? 'The strongest pixel' : 'The pixel you clicked', `t = ${fmt(map.t[map.pick], 1)}, change ${fmt(b, 1)} %`); const B = []; for (let s = S.on; s < S.mins * 60; s += 2 * S.on) B.push({ x: s, x2: Math.min(S.mins * 60, s + S.on), color: 'var(--wax)' }); cl.set({ x: { label: 'Seconds', min: 0, max: S.mins * 60, unit: 's', name: 'Time' }, y: { label: 'change (%)' }, series: [{ name: 'Measured', color: 'var(--c0)', width: 1.3, pts: map.series.map((v, i) => [tt(i), 100 * (v / m - 1)]) }, { name: 'Expected', color: 'var(--c1)', width: 2.2, pts: Array.from(map.x, (v, i) => [tt(i), b * (v - mx)]) }], marks: B, hover: false }); }
        else { const A = [], F = []; for (let q = 0; q <= 40; q++) { const th = q / 4; let hit = 0, all = 0, bad = 0, fnd = 0; for (let p = 0; p < N * N; p++) { if (map.mean[p] < .25 * map.grey || !map.lab[p]) continue; const a = map.cells[p] > .3, f = map.t[p] > th; if (a) all++; if (a && f) hit++; if (f) { fnd++; if (map.cells[p] < .04) bad++; } } A.push([th, all ? 100 * hit / all : 0]); F.push([th, fnd ? 100 * bad / fnd : 0]); } cl.caption('The price of a threshold', 'known only because this patient is simulated'); cl.set({ x: { label: 'Smallest t that counts', min: 0, max: 10, name: 't' }, y: { label: '%', min: 0, max: 105 }, series: [{ name: 'Active area found', color: 'var(--c2)', width: 2.4, pts: A }, { name: 'False among the found', color: 'var(--c4)', width: 2.4, pts: F }], marks: [{ x: S.thr, text: 'yours', color: 'var(--wax)' }, { x: epg.threshold(.05 / Math.max(1, tally().m)), text: 'corrected', color: 'var(--ink)', row: 1, fade: true }] }); }
      }
      const gain = () => { const f = 1 + S.df / 100, r = 1 + S.dr / 100; return 1 - f ** ALPHA * (r / f) ** BETA; };
      let clock = 0, lastC = 0; const tgJ = sc.tag('', () => [0, -20, 1792]); tgJ.hide = true; function tick(tm, dt) {
        if (is('bold')) { flow(dt); lastC += dt; if (lastC > .22 && S.play) { lastC = 0; curve(); } return true; } if (!body) return false; if (S.play && !App.still.matches) clock += dt * 4; const on = S.task !== 'none' && clock % (2 * S.on) > S.on, L = IL.mrx.TASK[S.task] || []; spots.forEach((h, i) => { h.visible = i < L.length; if (!h.visible) return; const [x, y, z, r, a] = L[i], u = clock % (2 * S.on), k = u > S.on ? 1 - Math.exp(-(u - S.on) / 4) : Math.exp(-u / 5); h.position.set(x, y, z); h.material.opacity = .08 + .5 * k * a; h.scale.setScalar(r * 6); }); const w = on ? JOB[S.task].say : S.task === 'none' ? JOB.none.say : 'rests'; if (tgJ.text !== w) tgJ.text = w; return S.play && !App.still.matches;
      }
      // ---------- controls ----------
      const B_ = () => is('bold'), R_ = () => !is('bold');
      ui.span('TR', 1, 6); ui.span('px', -1, N * N - 1);
      c.console(ui.group('Look at', ui.seg('mode', null, [['bold', 'Where the signal comes from'], ['run', 'A whole scan'], ['plan', 'Before an operation']]), ui.toggle('play', 'Running')),
        ui.group('Task', ui.seg('task', null, () => Object.keys(JOB).filter(k => !is('plan') || k === 'left' || k === 'word').map(k => [k, JOB[k].n]), { when: R_ }), ui.slider('z', 'Level', 1636, 1736, 2, { unit: 'mm', when: R_ }), ui.toggle('unc', 'Vessels near the tumour do not answer', { when: () => is('plan') }), ui.slider('df', 'Flow rises by', 0, 100, 5, { unit: '%', when: B_ }), ui.slider('dr', 'Oxygen use rises by', 0, 40, 2, { unit: '%', when: B_ })),
        ui.group('Scan', ui.seg('B0', 'Field', [[1.5, '1.5 T'], [3, '3 T'], [7, '7 T']]), ui.slider('TE', 'Echo time, TE', 5, 100, 1, { unit: 'ms' }), ui.slider('mins', 'Length', 2, 12, 1, { unit: 'min', when: R_ }), ui.slider('on', 'One block', 8, 40, 2, { unit: 's' }), ui.slider('move', 'Head moves with the task', 0, 3, .1, { unit: 'mm', when: R_ })),
        ui.group('Analysis', ui.slider('thr', 'Smallest t that counts', 1, 10, .1, { dec: 1, when: R_ }), ui.row(ui.button('p < 0.05', () => { S.thr = 1.6; }, { small: true, when: R_ }), ui.button('p < 0.001', () => { S.thr = 3.1; }, { small: true, when: R_ }), ui.button('Corrected', () => { S.thr = Math.ceil(epg.threshold(.05 / Math.max(1, tally().m)) * 10) / 10; }, { small: true, when: R_ })), ui.slider('smooth', 'Smoothing', 0, 12, 1, { unit: 'mm', when: R_ }), ui.toggle('regress', 'Movement in the model', { when: R_ })),
        ui.group('Show', ui.seg('bg', 'Behind the map', [['epi', 'The scan itself'], ['ana', 'Anatomy']], { when: R_ }), ui.seg('low', 'Below', [['time', 'Time course'], ['thr', 'Threshold']], { when: R_ }), ui.seg('bl', 'Below', [['sig', 'Signal'], ['te', 'Echo time']], { when: B_ }),
          ui.read(() => { if (B_()) { const g = gain(); return [['Oxygen left in the veins, rest', '60 %'], ['during the task', fmt(100 * (1 - .4 * (1 + S.dr / 100) / (1 + S.df / 100))) + ' %'], ['Signal change', fmt(M0(S.B0, S.TE) * g, 1) + ' %', g < 0 ? 'warn' : 'ok'], ['T2* of grey matter', fmt(epg.grey2s(S.B0)) + ' ms']]; } const a = tally(), L = [['Pixels tested', fmt(a.m)], ['Chance per pixel', a.p < 1e-4 ? '< 0.0001' : fmt(a.p, a.p < .001 ? 4 : 3)], ['False alarms to expect', a.m * a.p < .1 ? 'below 0.1' : fmt(a.m * a.p, a.m * a.p < 10 ? 1 : 0), a.m * a.p > 1 ? 'warn' : 'ok'], ['False alarms here', fmt(a.bad), a.bad > 3 ? 'warn' : undefined], ['Active area found', a.all ? fmt(100 * a.hit / a.all) + ' %' : 'none exists']]; if (is('plan')) { if (S.task === 'left') L.unshift(['Tumour to hand area', near ? fmt(near.d) + ' mm' : 'nothing found', near && near.d > 10 ? undefined : 'warn']); else { const [l, r] = side(); L.unshift(['Left against right', l + r ? `${fmt(l)} : ${fmt(r)}` : 'nothing found']); } } return L; })));
      ready = true;
      return {
        update(d) {
          if (d.first || d.has('at')) clk = S.at; if (d.has('task') && !d.first) { S.z = Z0(); S.px = -1; } if (d.has('mode') && !d.first) { if (is('plan')) { if (S.task !== 'left' && S.task !== 'word') S.task = 'left'; S.bg = 'ana'; S.z = is('plan') && S.task === 'left' ? 1704 : Z0(); S.px = -1; } } if (['z', 'smooth', 'move', 'mins', 'TE', 'B0', 'on'].some(k => d.has(k)) && !d.first && !d.has('px')) S.px = -1;
          BED.visible = B_(); HEAD.visible = R_(); tags.forEach(t => { t.hide = !B_(); }); vis([film, ct], B_() ? ct : film); if (d.first || d.has('mode')) sc.look(...(B_() ? [[335, -300, 105], [22, 14, -4]] : [[-190 * (is('plan') ? 1 : -1), -262, 1790], [0, 4, 1676]]), d.first ? 0 : 700); tgJ.hide = !is('run');
          if (B_()) { cycle(); last = -1; if (d.first || !S.play || App.still.matches) flow(0); curve(); sc.invalidate(); return; }
          head(); tum.visible = is('plan'); if (d.first || ['mode', 'z', 'bg'].some(k => d.has(k))) { ana = d.has('z') || d.has('mode') ? null : ana; anat(); } if (d.first || ['mode', 'task', 'z', 'B0', 'TE', 'mins', 'on', 'move', 'smooth', 'regress', 'unc', 'px'].some(k => d.has(k))) go(); else if (d.has('thr') || d.has('low') || d.has('bg')) { if (d.has('thr')) blocks(); show(); curve(); }
        },
        values: () => { const a = B_() ? {} : tally(); return { sig: M0(S.B0, S.TE) * gain(), sigp: fmt(M0(S.B0, S.TE) * gain(), 1) + ' %', best: Math.abs(S.TE - epg.grey2s(S.B0)), t2s: fmt(epg.grey2s(S.B0)) + ' ms', bad: a.bad, share: a.all ? a.hit / a.all : 0, exp: a.m ? fmt(a.m * a.p, 1) : '', dist: near ? near.d : null, corr: a.m ? S.thr >= epg.threshold(.05 / a.m) - .06 : false, n: a.m ? fmt(a.m) : '' }; },
      };
    },
  });
  const R_ = String.raw;
  App.text.fmri = {
    read: R_`
## What you look at
A coloured blob on a brain picture is **not a picture of nerve cells**. It marks pixels whose signal went up and down with the task better than chance would allow.

1. Nerve cells work harder. They need oxygen.
2. After about two seconds [[the arterioles open|mode=bold;play=true]]. Flow rises much more than the use of oxygen.
3. So the veins carry *more* oxygen than at rest. Less {{deoxyhaemoglobin}} means a more even field.
4. T2* gets longer and the signal rises by 1 to 3 %. This is the **BOLD** effect.

! No rise in flow, no bright spot. The cells can be alive and at work all the same.

## Before an operation
[[The hand area beside a tumour|mode=plan;task=left;z=1704;unc=false]]: the surgeon wants to know how close it is. In several series the risk of a new deficit was higher when less than about 10 mm lay between them.

| Problem | What you see | What to do |
| [[Vessels near the tumour do not answer\|mode=plan;task=left;unc=true]] | A small or missing area | Say so in the report. Test the vessels with breath holding |
| [[Movement with the task\|mode=run;task=right;move=2.5;regress=false]] | A bright rim along the edge of the brain | Look at the movement curves, put them into the model, repeat |
| Blood products, metal, skull base | A hole in the [[scan itself\|mode=run;bg=epi]] | Look at the raw pictures before you believe "no activity" |
| A large draining vein | The blob sits on a vein, some millimetres away | Compare with the contrast scan |
| Patient did not do the task | Nothing anywhere | Practise outside the scanner. Watch the visual area as a control |

The map shows areas that **take part** in a task. It does not show which of them are indispensable. For that the surgeon stimulates the cortex during the operation.

## Language
[[Word tasks|mode=run;task=word]] show which side leads. In most people it is the left, also in most left-handers.

## Without a task
In **resting-state** scans the patient just lies there. Areas that belong together swing together, slower than once in ten seconds. This helps in children and in patients who cannot follow a task.`,
    physics: R_`
## Size of the effect
Deoxyhaemoglobin is paramagnetic. It adds to the decay rate $R_2^* = 1/T_2^*$ in and around the vessels. With flow $f$, oxygen use $r$ (both compared with rest):
$$ \frac{\Delta S}{S} = M \left( 1 - f^{\,\alpha - \beta}\, r^{\,\beta} \right) \qquad \alpha \approx 0.38,\ \beta \approx 1.5 $$
$M$ is the change you would get if all deoxyhaemoglobin vanished, near 10 % at 3 T and 30 ms.
= Signal change now | sigp

## Echo time
$$ \text{contrast} \propto TE \cdot e^{-TE/T_2^*} \qquad \text{largest at} \quad TE = T_2^* $$
= T2* of grey matter at your field | t2s
In practice about 50 ms at 1.5 T and 30 ms at 3 T: a little below T2*, because more slices fit in and the holes at the skull base get smaller. See [[contrast against echo time|mode=bold;bl=te]].

## Late and slow
The response starts after 2 s, peaks at 5 to 6 s and falls below the start before it settles. The expected signal is the task convolved with this {{haemodynamic response}}:
$$ x(t) = \int \text{task}(\tau)\, h(t - \tau)\, d\tau $$

## One model for each pixel
$$ y = \beta_1 x + \beta_2 + \beta_3 t + \beta_4 t^2 + \varepsilon \qquad t = \frac{\hat{\beta}_1}{SE(\hat{\beta}_1)} $$
The constant and the slow terms absorb brightness and drift. Movement can be added as further columns.

## Thousands of tests
= Pixels tested in this slice | n
= False alarms to expect at your threshold | exp
[[Let the patient do nothing|mode=run;task=none;thr=1.6;low=thr]] and set p < 0.05: activity everywhere. (You may see more false alarms than the formula promises: the noise of one picture leaks into the next.) The strict remedy is to divide by the number of tests (Bonferroni). Softer ones control the share of false pixels (false discovery rate) or the size of groups that chance can make.

> In 2009 a study showed "brain activity" in a dead salmon, to make exactly this point.

## What helps
| Change | Effect |
| Longer scan | t grows with $\sqrt{\text{time}}$ |
| Higher field | Larger effect, but also more distortion |
| [[Smoothing\|mode=run;task=right;smooth=10]] | Less noise, blurred borders |
| Blocks of 15 to 30 s | The response has time to rise and fall |`,
    build: R_`
## The analysis in twenty lines
${'```'}python
import numpy as np
from math import gamma

def hrf(t):
    """Double-gamma response: peak near 5 s, undershoot near 15 s."""
    g = lambda t, a: np.where(t > 0, np.clip(t, 0, None) ** (a - 1) * np.exp(-t) / gamma(a), 0)
    return g(t, 6) - g(t, 16) / 6

rng = np.random.default_rng(0)
TR, n = 2.0, 180
t = np.arange(n) * TR
task = ((t % 40) >= 20).astype(float)                      # 20 s rest, 20 s task
x = np.convolve(task, hrf(np.arange(0, 32, TR)))[:n]
x /= x.max()
X = np.column_stack([x, np.ones(n), np.linspace(-1, 1, n)])   # response, mean, drift

vox = 5000
beta = np.zeros(vox); beta[:200] = 1.5                      # 200 pixels are truly active, 1.5 %
Y = 100 + np.outer(x, beta) + rng.normal(0, 2.0, (n, vox))

B, *_ = np.linalg.lstsq(X, Y, rcond=None)
res = Y - X @ B
s2 = (res ** 2).sum(0) / (n - X.shape[1])
T = B[0] / np.sqrt(s2 * np.linalg.inv(X.T @ X)[0, 0])

for name, thr in [("p < 0.05", 1.65), ("p < 0.001", 3.14), ("Bonferroni", 4.38)]:
    print(f"{name:11s} true {np.sum(T[:200] > thr):4d} of 200   false {np.sum(T[200:] > thr):4d}")
${'```'}
On real data, noise is not independent from one picture to the next. Ready-made packages (SPM, FSL, AFNI, nilearn) model that. Leave it out and your t values are too high.

## From the scanner to the map
1. Convert DICOM to NIfTI and sort it as **BIDS**, with the task times in ${'`events.tsv`'}
2. Correct slice timing and movement, undistort with a scan of opposite phase direction
3. Register to the patient's own T1, for research also to a standard brain
4. Smooth a little, fit the model, set the threshold
5. Write the map back as a DICOM series or overlay for the navigation system. Check left and right with a marker every time you change anything in this chain

| Tag | Meaning |
| (0008,0008) ImageType | MOSAIC: all slices of one time point in one picture (Siemens classic format) |
| (0020,0100) TemporalPositionIdentifier | Which time point |
| (0018,0080) RepetitionTime | Must match your model |
| (0018,0081) EchoTime | 25 to 35 ms at 3 T |

## Warnings for engineers
- In 2016 a large test with resting data showed that some common group methods based on the size of blobs gave far more false results than the promised 5 %, when the first threshold was loose. Test your pipeline with data that contain no task.
- A thresholded map has thrown away most of the information. Train on the time courses or on the full t map.
- Head movement differs between patients and healthy people. A network finds that first and calls it disease.`,
    try: [['Set flow and oxygen use so that the signal falls during the task', (S, v) => S.mode === 'bold' && v.sig < -.3], ['Find the echo time with the strongest contrast at 3 T', (S, v) => S.mode === 'bold' && S.B0 === 3 && v.best < 3], ['Let a patient who does nothing look active, then choose a threshold that ends it', (S, v) => S.mode === 'run' && S.task === 'none' && v.corr && v.bad === 0], ['Make the rim of the brain light up by movement, then repair the model', S => S.mode === 'run' && S.move >= 1.5 && S.regress], ['Measure the distance between the tumour and the hand area', (S, v) => S.mode === 'plan' && S.task === 'left' && v.dist !== null]],
  };
})();
