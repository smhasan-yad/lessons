// Flow: time of flight, phase contrast, contrast timing.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen } = App, { dti: D, V, clamp, us, mr, TAU, rng } = IL, ZN = 1500;
  App.station({
    id: 'flow', title: 'Flow and angiography', find: 'MR angiography time of flight TOF inflow saturation band MOTSA phase contrast VENC aliasing contrast enhanced MRA bolus timing centric k-space ringing flow void 4D flow',
    lede: 'Blood moves while the scanner listens. It can shine without contrast, tell its speed, or spoil the picture.',
    state: { mode: 'tof', v: 40, TR: 25, FA: 20, slabs: 3, sat: true, an: true, B0: 3, venc: 100, beat: .1, run: true, ves: 0, dose: .1, rate: 2, tc: 22, order: 'centric', T: 24 },
    build(c) {
      const { S, ui } = c; c.layout('"a b s" 1.35fr "a b k" 1fr / minmax(0,1.1fr) minmax(0,1.1fr) minmax(0,1.15fr)'); const fa = c.film('a', { cap: 'From the front', window: false }), fb = c.film('b', { cap: 'From above', window: false, onPick: (x, y) => { if (S.mode === 'pc' && P) { let b = 0, d = 1e9; P.V.forEach((q, i) => { const e = Math.hypot(q.x - x, q.y - y); if (e < d) { d = e; b = i; } }); S.ves = b; } } }), sc = c.scene('s', { eye: [360, -360, 90], at: [0, 0, 0], up: [0, 0, 1], min: 200, max: 1500, fov: 32 }), ch = c.chart('k', { cap: 'Signal', onPick: x => { if (S.mode === 'pc') { S.run = false; S.beat = clamp(x, 0, .999); } if (S.mode === 'ce') S.tc = Math.round(clamp(x, 5, 70)); } });
      let vol = null, key = '', P = null, parts = null, kin = null, big = 0;
      // ----- vessel in 3D -----
      const N = 700, R = 26, L = 260, im = new T3.InstancedMesh(new T3.SphereGeometry(3.1, 10, 8), new T3.MeshLambertMaterial({ emissive: '#000' }), N), q = Array.from({ length: N }, (_, i) => { const r = rng(i + 3), a = r() * TAU, s = Math.sqrt(r()) * .94; return { a, s, z: (r() - .5) * L, n: 0 }; }), M4 = new T3.Matrix4(), C = new T3.Color(); im.frustumCulled = false; sc.add(im); const wall = new T3.Mesh(new T3.CylinderGeometry(R + 2, R + 2, L, 48, 1, true), App.ghost('#c5d5e4', { base: .02, rim: .3, glow: .2 })); wall.rotation.x = Math.PI / 2; sc.add(wall); const slab = new T3.Group(); sc.add(slab); const slabs = [0, 1, 2, 3, 4].map(() => { const b = Sh.box(1, 1, 1, App.beam('#ffe14d', .16)); slab.add(b); return b; }), arrows = [...Array(7)].map(() => { const a = Sh.arrow(App.mat('wax', { color: '#e8f1fa', emissive: '#4a6076', emissiveIntensity: .5 }), 1.6); sc.add(a); return a; }); const t1 = sc.tag('', () => [74, 0, -112]), t2 = sc.tag('slab', () => S.mode === 'tof' ? [-78, 0, 96] : null); let flash = 0;
      const T1b = () => S.B0 > 2 ? 1650 : 1480, wave = (F, b) => F.at(((b % 1) + 1) % 1), wrap = v => ((v + S.venc) % (2 * S.venc) + 2 * S.venc) % (2 * S.venc) - S.venc;
      function particles(dt) {
        const v0 = S.mode === 'pc' ? us.FLOW.cca.psv * Math.max(.03, wave(us.FLOW.cca, S.beat)) * .6 : S.mode === 'ce' ? 30 : S.v, k = 1.1, H = S.mode === 'tof' ? 190 / S.slabs : 0, sig0 = D.tofSignal(0, 1, S.TR, S.FA, T1b()), ce = S.mode === 'ce' && kin ? gre(kin.a[Math.round(S.tc)] || 0) / kin.top : 0;
        for (let i = 0; i < N; i++) { const p = q[i], v = v0 * 1.9 * (1 - p.s * p.s) + 1.2; p.z += v * k * dt; if (p.z > L / 2) { p.z -= L; p.n = 0; } const x = Math.cos(p.a) * p.s * R, y = Math.sin(p.a) * p.s * R; if (S.mode === 'tof') { const u = p.z + 95, in_ = u >= 0 && u <= 190, d = in_ ? u % H : 0, g = in_ ? D.tofSignal(d * 60 / 190 * S.slabs / S.slabs, v, S.TR, S.FA, T1b()) / sig0 : 0; const gb = D.tofSignal(1e6, 1, S.TR, S.FA, 1100) / sig0, b = in_ ? .03 + .8 * clamp((g - gb) / (1 - gb), 0, 1) ** 2 : 0; C.setRGB(in_ ? b : .32, in_ ? b * .88 : .02, in_ ? b * .6 : .03); } else if (S.mode === 'pc') { const w = wrap(v0 * 1.9 * (1 - p.s * p.s)) / S.venc; if (w >= 0) C.setRGB(.55, .5 - .49 * w, .5 - .5 * w); else C.setRGB(.5 + .5 * w, .5 + .4 * w, .75); } else C.setRGB(.1 + .7 * ce, .015 + .6 * ce, .02 + .25 * ce); M4.makeTranslation(x, y, p.z); im.setMatrixAt(i, M4); im.setColorAt(i, C); }
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; arrows.forEach((a, i) => { if (S.mode !== 'pc') { a.visible = false; return; } const s = (i / 6 - .5) * 1.85, v = v0 * 1.9 * (1 - s * s); a.to([s * R, 0, -20], [s * R, 0, -20 + v * .95]); }); flash += dt; slabs.forEach((b, i) => { b.visible = S.mode === 'tof' && i < S.slabs; if (!b.visible) return; b.scale.set(150, 150, H - 4); b.position.set(0, 0, -95 + H * (i + .5)); b.material.opacity = Math.floor(flash * 3) % S.slabs === i ? .34 - .5 * (flash * 3 % 1) * .4 : .09; });
        t1.text = S.mode === 'tof' ? 'fresh blood enters here' : S.mode === 'pc' ? 'colour: phase of the spins' : 'contrast medium in blood'; sc.invalidate();
      }
      const gre = mM => { const T = 1 / (1000 / T1b() + 4.5 * mM), E = Math.exp(-.004 / T), a = 30 * Math.PI / 180; return Math.sin(a) * (1 - E) / (1 - Math.cos(a) * E) * Math.exp(-.0013 * 6 * mM); };
      // ----- pictures -----
      async function head(stale) { const k = S.an ? 'an' : ''; if (!vol || key !== k) { fa.busy(.02); vol = await c.volume('head', { findings: S.an ? ['aneurysm'] : [], progress: p => { if (c.alive) fa.busy(p < 1 ? p : null); } }); key = k; } return !stale() && c.alive; }
      const go = c.live(async (draft, stale) => {
        if (S.mode === 'pc') { await phase(stale); return; } if (!await head(stale)) return; const G = vol.G, o = { lab: vol.lab, G: { nx: G.nx, ny: G.ny, nz: G.nz, s: G.s, o: G.o }, z0: 1545, z1: 1730, slabs: S.slabs, v: S.v, TR: S.TR, FA: S.FA, T1b: T1b(), noise: .006, ven: !S.sat, B0: S.B0 };
        if (S.mode === 'tof') { fa.busy(.5); const r = await c.run('dti.tof', o); if (stale()) return; fa.busy(null); const hi = Math.max(.1, D.tofSignal(20, Math.max(40, S.v), S.TR, S.FA, T1b()) * 1.02), lo = D.tofSignal(1e6, 1, S.TR, S.FA, S.B0 > 2 ? 1100 : 850) * 1.0, w = { wc: (hi + lo) / 2, ww: Math.max(.03, hi - lo) }; big = hi; fa.set({ a: r.cor, w: r.nx, h: r.nz, mm: 1, ...w, key: 'cor', win: false, fmt: v => fmt(v * 1000) }); fb.set({ a: r.ax, w: r.nx, h: r.ny, mm: 1, ...w, key: 'ax', win: false, fmt: v => fmt(v * 1000) }); fa.caption('From the front', 'brightest point along each line'); fb.caption('From above'); fa.corner('tl', 'R'); fb.corner('tl', 'R'); fa.marks([]); fb.marks(S.an ? [{ ring: [37 - G.o[0], -4 - G.o[1], 8, 8], text: 'aneurysm', at: [37 - G.o[0] + 14, -4 - G.o[1] - 34] }] : []); }
        else { if (!parts || parts.key !== key) { fa.busy(.5); parts = await c.run('dti.tof', { ...o, z0: 1501, z1: 1740, parts: true }); if (stale()) return; parts.key = key; fa.busy(null); } bolus(); const s = shown(S.tc), e = shown(kin.best); draw(fa, s, S.tc); draw(fb, e, kin.best); }
        curve(); c.touch();
      });
      /** k-space of the arteries and veins, each weighted with the contrast present when that line was read. */
      function shown(tc) { const n = 256, f = im2 => { const re = new Float32Array(n * n), i0 = new Float32Array(n * n), { nx, nz } = parts, ox = n - nx >> 1, oy = n - nz >> 1; for (let y = 0; y < nz; y++) for (let x = 0; x < nx; x++) re[(y + oy) * n + x + ox] = im2[y * nx + x]; IL.fft2(re, i0, n, n); return [re, i0]; }; const K = shown.K && shown.k === parts ? shown.K : (shown.k = parts, shown.K = [f(parts.cor), f(parts.sag)]); const T = S.T, out = K.map(([re, i0], j) => { const a = re.slice(), b = i0.slice(), cv = j ? kin.v : kin.a; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const kx = (x + n / 2) % n - n / 2, ky = (y + n / 2) % n - n / 2, r = Math.min(1, Math.hypot(kx, ky) / (n / 2)), t = S.order === 'centric' ? tc + r * r * T : tc + ky / (n / 2) * T / 2, m = gre(cv[clamp(Math.round(t), 0, cv.length - 1)]) / kin.top; a[y * n + x] *= m; b[y * n + x] *= m; } IL.fft2(a, b, n, n, true); return a; }); const { nx, nz } = parts, ox = n - nx >> 1, oy = n - nz >> 1, A = new Float32Array(nx * nz); for (let y = 0; y < nz; y++) for (let x = 0; x < nx; x++) { const p = (y + oy) * n + x + ox; A[y * nx + x] = Math.max(parts.back[y * nx + x] * .9, Math.abs(out[0][p]), Math.abs(out[1][p]) * .9); } return A; }
      function draw(f, a, tc) { f.set({ a, w: parts.nx, h: parts.nz, mm: 1, wc: .46, ww: .9, key: 'ce', win: false, fmt: v => fmt(v * 100) }); f.caption(f === fa ? 'Your timing' : 'Best timing', `centre of k-space at ${fmt(tc)} s`); f.marks([]); f.corner('tl', 'R'); }
      function bolus() { const k = [S.dose, S.rate].join(); if (kin && kin.k === k) return; const ml = S.dose * 75 / .5, r = App.sim.kinetics({ ml, conc: 500, rate: S.rate, chaser: 25, weight: 75, co: 5.2, end: 90 }), n = 91, a = Array.from({ length: n }, (_, i) => r.aorta[Math.max(0, i - 2)] || 0), v = new Array(n).fill(0); let s = 0; for (let i = 0; i < n; i++) { s += ((a[i - 4] || 0) - s) / 4; v[i] = s * .8; } let best = 0; for (let i = 5; i < 60; i++) if (a[i] - 1.2 * v[i] > a[best] - 1.2 * v[best]) best = i; kin = { k, a, v, best, ml, top: gre(Math.max(...a)) }; }
      async function phase(stale) {
        const g = App.sim.mrGrid({ plane: 'ax', at: ZN, fov: 130, cx: 0, cy: 6 }), n = 256, px = 130 / 256; if (!P) { fb.busy(.4); const lab = await c.run('patient.sliceLabels', { g, opts: {} }), l = lab.lab || lab, seen = new Uint8Array(n * n), Vs = []; if (stale()) return; fb.busy(null); const { id } = IL, A = id.bart, B = id.bven; for (let p = 0; p < n * n; p++) { if (seen[p] || (l[p] !== A && l[p] !== B)) continue; const st = [p], mem = [], w = l[p]; seen[p] = 1; while (st.length) { const e = st.pop(); mem.push(e); for (const d of [1, -1, n, -n]) { const f = e + d; if (f >= 0 && f < n * n && !seen[f] && l[f] === w) { seen[f] = 1; st.push(f); } } } if (mem.length < 25) continue; let x = 0, y = 0; mem.forEach(e => { x += e % n; y += e / n | 0; }); x /= mem.length; y /= mem.length; const r = Math.sqrt(mem.length / Math.PI), xm = (x / n - .5) * 130, big = r * px > 2.4, art = w === A; Vs.push({ x, y, r, mem, art, side: xm < 0 ? 'right' : 'left', name: (xm < 0 ? 'Right ' : 'Left ') + (art ? big ? 'carotid' : 'vertebral' : 'jugular'), F: art ? big ? us.FLOW.cca : us.FLOW.ica : null, k: art ? big ? 1 : .55 : -1 }); } Vs.sort((a, b) => (b.art - a.art) || b.mem.length - a.mem.length); const dir = new Float32Array(n * n), who = new Int8Array(n * n).fill(-1); Vs.forEach((q, i) => q.mem.forEach(e => { const d = Math.hypot(e % n - q.x, (e / n | 0) - q.y) / (q.r + .6); dir[e] = Math.max(0, 1 - d ** 2.4); who[e] = i; })); P = { V: Vs, dir, who, l, G: IL.gaussian(rng(9)), px }; }
        pcDraw(); curve(); c.touch();
      }
      const speed = (q, b) => q.F ? q.F.psv * q.k * wave(q.F, b) : -(18 + 7 * Math.sin(TAU * (b + .2)));
      function pcDraw() { const n = 256, a = new Float32Array(n * n), m = new Float32Array(n * n), { T } = IL, g = P.G, sd = S.venc * 1.414 / Math.PI; for (let p = 0; p < n * n; p++) { const t = T[P.l[p]], w = P.who[p], q = w >= 0 ? P.V[w] : null, mg = q ? 1 : t.pd * (t.ff > .5 ? .6 : .42) * (IL.mr.relax(t, 3).T2 > 8 ? 1 : .15), snr = mg * 32; m[p] = mg + g() * .03; a[p] = snr < 1 ? (g() * 9 % 1) * S.venc : wrap((q ? speed(q, S.beat) * P.dir[p] : 0) + g() * sd / snr); } fa.set({ a: m, w: n, h: n, mm: P.px, wc: .55, ww: 1.1, key: 'mag', win: false, fmt: v => fmt(v * 100) }); fb.set({ a, w: n, h: n, mm: P.px, wc: 0, ww: 2 * S.venc, unit: ' cm/s', key: 'pc', win: false }); fa.caption('Magnitude', 'blood is bright by inflow'); fb.caption('Velocity', 'white: to the head, black: to the heart'); const q = P.V[S.ves] || P.V[0]; fb.marks(q ? [{ ring: [q.x, q.y, q.r + 4, q.r + 4], text: q.name.toLowerCase(), at: [q.x + (q.x < 128 ? 30 : -30), q.y + 40] }] : []); fa.marks([]); fa.corner('tl', 'R'); fb.corner('tl', 'R'); }
      const flowOf = (q, b, w) => { let s = 0; for (const e of q.mem) { const v = speed(q, b) * P.dir[e]; s += w ? wrap(v) : v; } return s * (P.px / 10) ** 2; };
      function curve() {
        if (S.mode === 'tof') { const X = [], F = (v, t) => Array.from({ length: 61 }, (_, i) => [i, t ? D.tofSignal(1e6, 1, S.TR, S.FA, t) : D.tofSignal(i, v, S.TR, S.FA, T1b())]); ch.caption('Signal inside the slab'); ch.set({ x: { label: 'Depth in the slab (mm)', min: 0, max: 60, unit: 'mm', name: 'Depth' }, y: { label: 'signal', min: 0 }, series: [{ name: `${S.v} cm/s`, color: 'var(--c3)', pts: F(S.v) }, { name: '10 cm/s', color: 'var(--c0)', pts: F(10) }, { name: 'brain', color: 'var(--c1)', pts: F(0, S.B0 > 2 ? 1100 : 850), dash: true }], marks: [{ x: 185 / S.slabs > 60 ? 60 : 185 / S.slabs, text: 'end of slab' }] }); }
        else if (S.mode === 'pc') { const q = P.V[S.ves] || P.V[0], tr = [], ms = []; for (let i = 0; i <= 60; i++) { tr.push([i / 60, flowOf(q, i / 60)]); ms.push([i / 60, flowOf(q, i / 60, true)]); } ch.caption(q.name, 'flow over one heartbeat'); ch.set({ x: { label: 'Heartbeat', min: 0, max: 1, name: 'Phase' }, y: { label: 'ml/s' }, series: [{ name: 'true', color: 'var(--c0)', pts: tr, dash: true }, { name: 'measured', color: 'var(--c3)', pts: ms }], marks: [{ x: S.beat }] }); D2.true = tr.reduce((a, b) => a + b[1], 0) / 61 * 60; D2.meas = ms.reduce((a, b) => a + b[1], 0) / 61 * 60; D2.peak = Math.max(...Array.from({ length: 60 }, (_, i) => Math.abs(speed(q, i / 60)))); }
        else if (kin) { const f = a => a.slice(0, 81).map((v, i) => [i, v]); ch.caption('Contrast in the neck'); ch.set({ x: { label: 'Time after injection (s)', min: 0, max: 80, unit: 's', name: 'Time' }, y: { label: 'mmol/l', min: 0 }, series: [{ name: 'artery', color: 'var(--c4)', pts: f(kin.a) }, { name: 'vein', color: 'var(--c0)', pts: f(kin.v) }], marks: [{ x: S.order === 'centric' ? S.tc : S.tc - S.T / 2, x2: S.order === 'centric' ? S.tc + S.T : S.tc + S.T / 2 }, { x: S.tc, text: 'centre' }] }); }
      }
      const D2 = { true: 0, meas: 0, peak: 0 };
      c.console(ui.group('Method', ui.seg('mode', null, [['tof', 'Time of flight'], ['pc', 'Phase contrast'], ['ce', 'With contrast']])), ui.group('Blood', ui.slider('v', 'Speed', 2, 100, 1, { unit: 'cm/s', when: s => s.mode === 'tof' }), ui.toggle('an', 'Aneurysm', { when: s => s.mode !== 'pc' })), ui.group('Sequence', ui.slider('TR', 'TR', 5, 60, 1, { unit: 'ms', when: s => s.mode === 'tof' }), ui.slider('FA', 'Flip angle', 5, 80, 1, { unit: '°', when: s => s.mode === 'tof' }), ui.slider('slabs', 'Slabs', 1, 5, 1, { when: s => s.mode === 'tof' }), ui.toggle('sat', 'Saturate veins', { when: s => s.mode === 'tof' }), ui.seg('B0', 'Field', [[1.5, '1.5 T'], [3, '3 T']])), ui.group('Velocity', ui.slider('venc', 'VENC', 10, 250, 5, { unit: 'cm/s', when: s => s.mode === 'pc' }), ui.slider('beat', 'Moment in the heartbeat', 0, .99, .01, { fmt: v => fmt(v * 100) + ' %', when: s => s.mode === 'pc' }), ui.toggle('run', 'Heart beats', { when: s => s.mode === 'pc' })), ui.group('Contrast', ui.slider('tc', 'Centre of k-space at', 5, 70, 1, { unit: 's', when: s => s.mode === 'ce' }), ui.slider('T', 'Scan lasts', 6, 40, 1, { unit: 's', when: s => s.mode === 'ce' }), ui.seg('order', 'Order', [['centric', 'Centre first'], ['linear', 'Centre in the middle']], { when: s => s.mode === 'ce' }), ui.slider('rate', 'Injection', .5, 5, .5, { unit: 'ml/s', when: s => s.mode === 'ce' }), ui.slider('dose', 'Amount of contrast', .05, .2, .01, { fmt: v => fmt(v / .1, 1) + ' × usual', when: s => s.mode === 'ce' })),
        ui.group('Result', ui.read(() => S.mode === 'tof' ? [['Pulses seen per slab', fmt(185 / S.slabs / (S.v * 10) / S.TR * 1e6 / 1000, 1)], ['Vessel to brain, deep', fmt(D.tofSignal(185 / S.slabs, S.v, S.TR, S.FA, T1b()) / D.tofSignal(1e6, 1, S.TR, S.FA, S.B0 > 2 ? 1100 : 850), 1) + ' : 1', D.tofSignal(185 / S.slabs, S.v, S.TR, S.FA, T1b()) / D.tofSignal(1e6, 1, S.TR, S.FA, S.B0 > 2 ? 1100 : 850) < 1.8 ? 'warn' : 'ok']] : S.mode === 'pc' ? P ? [['Vessel', (P.V[S.ves] || P.V[0]).name], ['Highest speed', fmt(D2.peak) + ' cm/s'], ['Flow measured', fmt(D2.meas) + ' ml/min', Math.abs(D2.meas - D2.true) > 25 ? 'warn' : 'ok'], ['Flow in truth', fmt(D2.true) + ' ml/min'], ['Noise at rest', fmt(S.venc * 1.414 / Math.PI / 10, 1) + ' cm/s']] : [] : kin ? [['Contrast medium', fmt(kin.ml, 1) + ' ml'], ['Artery at the centre', fmt(kin.a[S.tc], 1) + ' mmol/l'], ['Vein at the centre', fmt(kin.v[S.tc], 1) + ' mmol/l', kin.v[S.tc] > kin.a[S.tc] * .4 ? 'warn' : 'ok'], ['Best centre', fmt(kin.best) + ' s']] : [])));
      let acc = 0; return { update(d) { if (d.first || [...d].some(k => !['beat', 'ves', 'run'].includes(k))) go(); else if (S.mode === 'pc' && P) { pcDraw(); curve(); c.touch(); } }, frame(t, dt) { const e = Math.min(dt, .05); if (!App.still.matches || !particles.once) { particles(App.still.matches ? 0 : e); particles.once = 1; } if (S.mode === 'pc' && S.run && P && !App.still.matches && (acc += e) > .07) { S.beat = +((S.beat + acc * .45) % 1).toFixed(3); acc = 0; } }, values: () => ({ peak: fmt(D2.peak) + ' cm/s', flow: fmt(D2.meas) + ' ml/min', pk: D2.peak, m: D2.meas, t: D2.true, dt: kin ? Math.abs(S.tc - kin.best) : 99, ratio: D.tofSignal(185 / S.slabs, S.v, S.TR, S.FA, T1b()) / D.tofSignal(1e6, 1, S.TR, S.FA, S.B0 > 2 ? 1100 : 850) }) };
    },
  });
  const R = String.raw;
  App.text.flow = {
    read: R`
## Blood can be black or white
| Sequence | Blood | Why |
| Spin echo | black ({{flow void}}) | It left the slice between 90° and 180° |
| Gradient echo | bright | Fresh blood was not yet saturated |
| Slow or turbulent | grey, unreliable | Can imitate a clot |
! A missing flow void means: slow, turbulent or absent flow. Confirm before you call an occlusion.

## Three ways to an angiogram
**[[Time of flight|mode=tof]].** Short TR saturates everything that stays. Blood that enters is fresh and shines. No contrast medium.
- Slow blood fades on its way through the slab. Try [[8 cm/s|mode=tof;v=8;slabs=1]] and then [[more slabs|mode=tof;v=8;slabs=5]].
- A saturation band above the slab removes veins.
- Overcalls stenosis, because turbulent blood loses signal. Subacute clot (methaemoglobin) and fat are bright and can imitate flow.

**[[Phase contrast|mode=pc]].** A pair of opposite gradients gives moving spins a phase that is proportional to speed. It measures flow in ml/min.
- **VENC** is the highest speed that fits. Above it, white turns to black: [[aliasing|mode=pc;venc=40]].
- Too high a VENC drowns slow flow in noise. Choose about 25 % above the expected peak.

**[[Contrast medium|mode=ce]].** Gadolinium shortens T1 of blood. Everything depends on timing.
- [[Too early|mode=ce;tc=10;order=centric]]: only the edges of the vessels appear (ringing).
- [[Too late|mode=ce;tc=40;order=centric]]: the jugular veins cover the arteries.

## Typical values
| Vessel | Peak | VENC |
| Aorta | 100 to 150 cm/s | 150 to 200 |
| Carotid | 60 to 100 cm/s | 100 to 120 |
| Aortic stenosis, severe | above 400 cm/s | 500 and more |
| Portal vein | 15 to 25 cm/s | 40 |
| CSF in the aqueduct | 3 to 8 cm/s | 10 to 20 |

## Where it matters
Shunt (Qp/Qs), regurgitation, coarctation, venous sinus thrombosis, carotid dissection (bright crescent on fat-suppressed T1), normal pressure hydrocephalus.`,
    physics: R`
## Inflow
After n pulses the magnetisation falls towards the steady state:
$$ M_n = M_{ss} + (1 - M_{ss}) \, (\cos\alpha \; e^{-TR/T1})^{n} \qquad n = \frac{d}{v \cdot TR} $$
Fresh blood has n = 0 and full signal. A longer TR gives fewer pulses for the same path, but brain also recovers. A thin slab keeps n small. At 3 T the longer T1 of brain darkens the background, so angiograms get better.

## Phase of moving spins
A bipolar gradient cancels for spins at rest. For velocity v:
$$ \phi = \gamma \, M_1 \, v \qquad v = \frac{\phi}{\pi} \, VENC $$
Phase is only known between −180° and +180°. A phase of 200° is read as −160°.
= Highest speed in the vessel | peak
$$ \sigma_v = \frac{\sqrt{2}}{\pi} \cdot \frac{VENC}{SNR} $$

## Flow
$$ Q = \sum_{pixels} v_i \, A_{pixel} $$
= Flow measured in this vessel | flow
Errors: slice not perpendicular (up to 15° is harmless), fewer than 4 pixels across, background phase from eddy currents (0.5 cm/s over a whole aorta is a lot).

## Contrast and k-space
$$ \frac{1}{T1} = \frac{1}{T1_0} + r_1 C $$
With r₁ = 4.5 per mmol/l and second and 5 mmol/l, T1 of blood falls from 1500 to about 43 ms. The **centre** of k-space sets the brightness, the edge the outline. If contrast rises during the centre, the edge gets more weight and vessels look hollow. *Your timing* is computed this way: every line of k-space is weighted with the contrast present when it was read.`,
    build: R`
## Velocity from DICOM
Phase pictures look like normal pictures. The scale hides in the header, and every vendor hides it elsewhere.
${'```'}python
import numpy as np, pydicom

ds = pydicom.dcmread("phase_0012.dcm")
px = ds.pixel_array * float(ds.RescaleSlope) + float(ds.RescaleIntercept)
venc = 150.0                       # cm/s, from (0018,9197)/(0018,9217) in enhanced MR, else a private tag
half = 4096.0                      # Siemens: -4096 .. 4094 stands for -VENC .. +VENC
velocity = px / half * venc

def unwrap_time(v, venc):
    """v: (phases, y, x). Remove jumps between neighbouring heart phases."""
    jump = np.diff(v, axis=0, prepend=v[:1])
    turns = np.cumsum(np.where(jump > venc, -1, np.where(jump < -venc, 1, 0)), axis=0)
    return v + 2 * venc * turns

def flow_ml_per_min(v, mask, spacing_mm):
    area = spacing_mm[0] * spacing_mm[1] / 100          # cm2
    return (v * mask).sum(axis=(1, 2)).mean() * area * 60
${'```'}

## Checks for a flow program
- A phantom at rest must give zero. Subtract a plane fitted to static tissue.
- **Conservation:** flow in the ascending aorta equals superior vena cava plus descending aorta. No reference standard needed, and it finds most mistakes.
- Compare Qp and Qs in healthy people: 1.0 ± 0.1.

## Vessel segmentation
In CTA the hard part is bone, in time of flight it is **slow flow**: a network trained on normal vessels cuts off distal branches. Train with several speeds, and report the length of the found centreline (clDice), not only Dice. In a vessel viewer the MIP hides what lies behind, so always offer the source slices.

## 4D flow
Three directions of velocity, a volume, 20 to 30 heart phases. A data set has 2 to 6 GB, scan time 8 to 15 min. From it come streamlines, wall shear stress and pressure differences. Noise falls when you demand that velocity has no sources (div v = 0).`,
    try: [['Make slow blood (≤ 10 cm/s) visible to the top', (S, v) => S.mode === 'tof' && S.v <= 10 && v.ratio > 1.5], ['Create aliasing in the carotid', (S, v) => S.mode === 'pc' && S.venc < v.pk], ['Measure flow within 5 % of the truth', (S, v) => S.mode === 'pc' && v.t && Math.abs(v.m / v.t - 1) < .05 && S.venc < 180], ['Hit the best moment for contrast', (S, v) => S.mode === 'ce' && v.dt <= 2]],
  };
})();
