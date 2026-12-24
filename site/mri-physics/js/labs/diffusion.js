// Diffusion: random walkers, tensor, DWI pictures and fibre tracking.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen } = App, { dti: D, V, clamp, rng } = IL, KIND = { free: 'Open water', axons: 'Nerve fibres', cross: 'Crossing fibres', cells: 'Cells' }, SC = 9;
  const CELLS = { free: { r: 3, gap: 1 }, axons: { r: 3.2, gap: 1.2 }, cross: { r: 3.2, gap: 1.2 }, cells: { r: 4.5, gap: 1.8 } };
  /** One mesh for many streamlines, coloured by direction: red left-right, green front-back, blue up-down. */
  function tubes(lines, rad) {
    const N = 5, P = [], Nn = [], C = [], I = []; let base = 0; for (const L of lines) { const n = L.length / 3 | 0, st = n > 60 ? 2 : 1, idx = []; for (let i = 0; i < n; i += st) idx.push(i); if (idx[idx.length - 1] !== n - 1) idx.push(n - 1); let u = null; idx.forEach((i, k) => { const g = q => [L[q * 3], L[q * 3 + 1], L[q * 3 + 2]], a = g(idx[Math.max(0, k - 1)]), b = g(idx[Math.min(idx.length - 1, k + 1)]), t = V.norm(V.sub(b, a)), p = g(i); u = u ? V.norm(V.mad(u, t, -V.dot(u, t))) : V.norm(V.cross(t, Math.abs(t[2]) < .9 ? [0, 0, 1] : [1, 0, 0])); const w = V.cross(t, u); for (let j = 0; j < N; j++) { const f = j / N * 6.2832, c = Math.cos(f), s = Math.sin(f), d = [u[0] * c + w[0] * s, u[1] * c + w[1] * s, u[2] * c + w[2] * s]; P.push(p[0] + d[0] * rad, p[1] + d[1] * rad, p[2] + d[2] * rad); Nn.push(...d); C.push(.02 + .9 * t[0] * t[0], .02 + .62 * t[1] * t[1], .05 + 1.1 * t[2] * t[2]); } if (k) for (let j = 0; j < N; j++) { const a0 = base + (k - 1) * N + j, a1 = base + (k - 1) * N + (j + 1) % N, b0 = a0 + N, b1 = a1 + N; I.push(a0, a1, b0, a1, b1, b0); } }); base += idx.length * N; }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); g.setIndex(I); return new T3.Mesh(g, new T3.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: 0, side: T3.DoubleSide }));
  }
  const dot = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill(); return new T3.CanvasTexture(cv); };
  App.station({
    id: 'diffusion', title: 'Diffusion and tracts', find: 'diffusion DWI ADC b-value restriction T2 shine-through infarct abscess tensor DTI fractional anisotropy tractography CSD free water kurtosis NODDI eddy topup corticospinal arcuate Stejskal Tanner pair of gradients amplitude duration separation b-value timing',
    lede: 'Water never stands still. Watch how cells and fibres hold it back, how that becomes a grey value, and how a computer draws tracts from it.',
    state: { view: 'water', kind: 'axons', gap: 1.2, perm: 0, cloud: false, play: true, ang: 0, b: 1000, find: ['infarct'], z: 1672, x: -44, y: 6, r: 6, nex: 4, seed: 'cst', model: 'one', fa: .2, turn: 12, tum: false, fwe: false, noise: 2, G: 40, del: 20, pau: 8.5, who: 'walk' },
    preset(o, S) { if (o.kind && o.gap === undefined && CELLS[o.kind]) o = { ...o, gap: CELLS[o.kind].gap }; if (o.find && o.find.length && o.z === undefined) { const f = IL.patient.FINDINGS.find(q => q.key === o.find[0]); if (f) o = { z: f.at[2], x: f.at[0], y: f.at[1], ...o }; } return o; },
    build(c) {
      const { S, ui } = c; c.layout('"a p q" 1.12fr "a r c" 1fr / minmax(0,1.42fr) minmax(0,1fr) minmax(0,1fr)');
      const sc = c.scene('a', { eye: [520, -760, 430], at: [0, 0, 0], up: [0, 0, 1], min: 160, max: 4000, fov: 30, hint: 'Drag to turn' }), pick = (x, y, ph) => { S.x = Math.round((x / 256 - .5) * 230); S.y = Math.round((y / 256 - .5) * 230 + 4); }, f0 = c.film('p', { cap: 'b = 0', onPick: pick, window: false }), fb = c.film('q', { cap: 'DWI', onPick: pick, window: false }), fa = c.film('r', { cap: 'ADC map', onPick: pick, window: false }), ch = c.chart('c', { cap: 'Signal against b' });
      // ----- water between cells -----
      const W = new T3.Group(), TR = new T3.Group(); sc.add(W, TR); let w = null, cells = null, u = 0, fit = { l: [2, 2, 2], v: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], fa: 0, md: 2 }, tick = 0; const N = 2600, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), pg = new T3.BufferGeometry(); pg.setAttribute('position', new T3.BufferAttribute(pos, 3)); pg.setAttribute('color', new T3.BufferAttribute(col, 3)); const pts = new T3.Points(pg, new T3.PointsMaterial({ size: 11, map: dot(), alphaTest: .4, vertexColors: true, transparent: true, depthWrite: false })); pts.frustumCulled = false; W.add(pts);
      const ell = new T3.Mesh(new T3.SphereGeometry(1, 48, 32), App.ghost('#ffe14d', { base: .1, rim: .8, glow: .5 })); ell.renderOrder = 6; W.add(ell); const gm = App.mat('wax', { color: '#3e97ea', emissive: '#12406e', emissiveIntensity: .7 }), grad = Sh.arrow(gm, 4); W.add(grad); sc.tag('gradient direction', () => S.view === 'water' || S.view === 'pair' && !(on() >= 0) ? V.mul(dir(), 290) : null); sc.tag('gradient on', () => S.view === 'pair' && on() >= 0 ? V.mul(dir(), 312) : null);
      const opt = () => ({ kind: S.kind, r: CELLS[S.kind].r, gap: S.gap, D: S.kind === 'free' ? 3 : 2, perm: S.perm / 100 });
      function structure() {
        if (cells) { W.remove(cells); cells.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } cells = new T3.Group(); W.add(cells); const o = opt(), a = 2 * o.r + o.gap, H = 24, m = App.ghost(S.kind === 'cells' ? '#dd5c86' : '#9880ee', { base: .035, rim: .42, glow: .35 }), put = (geo, L) => { const q = new T3.InstancedMesh(geo, m.clone(), L.length), M = new T3.Matrix4(); L.forEach((p, i) => { M.compose(new T3.Vector3(...p.p.map(v => v * SC)), p.q || new T3.Quaternion(), new T3.Vector3(1, 1, 1)); q.setMatrixAt(i, M); }); cells.add(q); };
        if (S.kind === 'cells') { const L = []; for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) L.push({ p: [x * a, y * a, z * a] }); put(new T3.SphereGeometry(o.r * SC, 18, 12), L); }
        else if (S.kind === 'axons') { const L = [], h = a * .8660254, q = new T3.Quaternion().setFromAxisAngle(new T3.Vector3(1, 0, 0), Math.PI / 2); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const x = i * a + (j & 1 ? a / 2 : 0), y = j * h; if (Math.hypot(x, y) < H) L.push({ p: [x, y, 0], q }); } put(new T3.CylinderGeometry(o.r * SC, o.r * SC, 2 * H * SC, 18, 1, true), L); }
        else if (S.kind === 'cross') { const A = [], qz = new T3.Quaternion().setFromAxisAngle(new T3.Vector3(1, 0, 0), Math.PI / 2); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) A.push(i & 1 ? { p: [i * a, 0, j * a] } : { p: [i * a, j * a, 0], q: qz }); put(new T3.CylinderGeometry(o.r * SC, o.r * SC, 2 * H * SC, 16, 1, true), A); }
        restart();
      }
      function restart() { w = D.walkers(opt(), N, 40, 5); for (let i = 0; i < N; i++) { const k = w.c[i] > 0 ? [.42, .3, 1] : [.03, .75, .5]; col.set(k, i * 3); } pg.attributes.color.needsUpdate = true; }
      function place() { for (let i = 0; i < N * 3; i++) pos[i] = (w.p[i] - w.p0[i] * u) * SC; pg.attributes.position.needsUpdate = true; const s = fit.l.map(l => Math.sqrt(2 * Math.max(.02, l) * w.t) * 1.6 * SC), M = new T3.Matrix4().makeBasis(...fit.v.map((v, i) => new T3.Vector3(...(i === 2 ? V.cross(fit.v[0], fit.v[1]) : v)))); ell.quaternion.setFromRotationMatrix(M); ell.scale.set(...s); ell.visible = u > .5 && w.t > 3; cells.visible = u < .6; const a = S.ang * Math.PI / 180, d = [Math.sin(a) * -.8, Math.sin(a) * -.6, Math.cos(a)]; grad.to(V.mul(d, 215), V.mul(d, 275)); sc.invalidate(); }
      const measure = () => { const m = D.eig(D.tensor(w)); fit = { ...m, fa: D.fa(m.l), md: (m.l[0] + m.l[1] + m.l[2]) / 3 }; };
      function curve() { if (S.view !== 'water') return; const a = S.ang * Math.PI / 180, d = [Math.sin(a) * -.8, Math.sin(a) * -.6, Math.cos(a)], al = [], ac = [], th = []; for (let b = 0; b <= 3000; b += 150) { al.push([b, D.decay(w, [0, 0, 1], b)]); ac.push([b, D.decay(w, [-.8, -.6, 0], b)]); th.push([b, D.decay(w, d, b)]); } ch.caption('Signal against b', `after ${fmt(w.t)} ms of walking`); const L = S.kind === 'cells' || S.kind === 'free'; ch.set({ x: { label: 'b-value (s/mm²)', min: 0, max: 3000, unit: '', name: 'b' }, y: { label: 'signal', min: 0, max: 1 }, series: L ? [{ name: 'any direction', color: 'var(--c3)', pts: th }] : [{ name: 'along', color: 'var(--c0)', pts: al }, { name: 'across', color: 'var(--c1)', pts: ac }, { name: 'gradient', color: '#ffffff', pts: th, dash: true }], marks: [{ x: S.b }] }); }
      // ----- two gradients -----
      const dir = () => { const a = S.ang * Math.PI / 180; return [Math.sin(a) * -.8, Math.sin(a) * -.6, Math.cos(a)]; }, PO = () => ({ ...opt(), G: S.G, del: S.del, Del: S.del + S.pau, d: dir(), n: N }), bv = () => D.bOf(S.G, S.del, S.del + S.pau); let pr = null, pc = null, wait = 0;
      const on = () => pr && [pr.t1, pr.t2].findIndex(t => pr.t >= t && pr.t < t + S.del), good = () => pc && pc.of === JSON.stringify(PO()), last = k => good() ? pc[k][pc[k].length - 1] : NaN;
      /** Every point wears its phase: yellow as at the start, blue when it points the other way. */
      function paint() { const s = S.who === 'still', p = s ? pr.w.p0 : pr.w.p, ph = s ? pr.still : pr.ph; for (let i = 0; i < N; i++) { const j = i * 3, f = (1 + Math.cos(ph[i])) / 2; for (let k = 0; k < 3; k++) pos[j + k] = p[j + k] * SC; col[j] = .015 + .985 * f; col[j + 1] = .07 + .6 * f; col[j + 2] = .8 - .77 * f; } pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true; ell.visible = false; cells.visible = true; faint(true); const d = dir(), g = on() >= 0; grad.to(V.mul(d, 215), V.mul(d, g ? 300 : 275)); gm.emissiveIntensity = g ? 2.2 : .25; sc.invalidate(); }
      function faint(f) { pts.renderOrder = f ? 5 : 0; pts.material.size = f ? 24 : 11; cells.traverse(o => { if (o.material) o.material.uniforms.rim.value = f ? .13 : .42; }); }
      function fresh() { pr = D.pair(PO()); wait = 0; paint(); }
      function plot() { if (S.view !== 'pair' || !pr) return; const ok = good(), line = k => ok ? pc.t.map((x, i) => [x, pc[k][i]]) : [], g = t => ({ x: t, x2: t + S.del, text: 'gradient', color: '#3e97ea', fade: .22 }); ch.caption('Signal up to the echo', `b = ${fmt(bv())} s/mm²`); ch.set({ x: { label: 'time (ms)', min: 0, max: pr.TE * 1.02, unit: 'ms', name: 'Time' }, y: { label: 'signal', min: 0, max: 1 }, series: [{ name: 'standing still', color: 'var(--c1)', pts: line('still') }, { name: 'walking', color: 'var(--c0)', pts: line('walk') }], marks: [g(pr.t1), g(pr.t2), { x: pr.TE / 2, text: '180°', color: '#93a9c0', row: 1 }, { x: pr.t, color: '#ffffff', dash: false }] }); }
      const both = c.live(async (draft, stale) => { const q = PO(), r = await c.run('dti.pairCurve', q); if (stale()) return; pc = { ...r, of: JSON.stringify(q) }; plot(); c.touch(); });
      const reachB = b => { let a = 1, z = 60; for (let i = 0; i < 30; i++) { const m = (a + z) / 2; if (D.bOf(S.G, m, m + S.pau) < b) a = m; else z = m; } S.del = clamp(Math.round(a * 2) / 2, 3, 60); };
      const now = () => { if (!pr) return ''; const k = on(); return k === 0 ? 'marking the place' : k === 1 ? 'removing the mark' : pr.t < pr.t1 ? 'all in step' : pr.t >= pr.TE - .01 ? 'echo' : pr.t < pr.t2 ? 'marked, waiting' : 'on to the echo'; };
      // ----- tracts -----
      let body = null, mesh = null, res = null, tum = null, box = null; const HOME = { water: [[520, -760, 430], [0, 0, 0]], pair: [[560, -820, 70], [0, 0, 10]], tracts: [[190, -330, 1742], [0, 6, 1662]] };
      function brain() { if (body) return; body = App.patient3d({ add: o => TR.add(o), get gone() { return sc.gone; }, set dirty(v) { sc.dirty = true; } }, { skin: false, pose: 'up', organs: ['brain'], region: 'head', s: 2, look: { brain: { base: .02, rim: .3, glow: .25 } } }); tum = new T3.Group(); tum.add(new T3.Mesh(new T3.SphereGeometry(15, 40, 26), App.ghost('#dd5c86', { base: .35, rim: .7 })), new T3.Mesh(new T3.SphereGeometry(29, 40, 26), App.ghost('#3e97ea', { base: .04, rim: .3 }))); tum.position.set(...D.TUM); TR.add(tum); }
      const track = c.live(async (draft, stale) => { const r = await c.run('dti.tracts', { seed: S.seed, model: S.model, fa: S.fa, angle: S.turn, noise: S.noise, tumour: S.tum, fwe: S.fwe, n: S.seed === 'whole' ? 900 : 320 }); if (stale()) return; res = r; if (mesh) { TR.remove(mesh); mesh.geometry.dispose(); } mesh = tubes(r.lines, S.seed === 'whole' ? .42 : .55); TR.add(mesh); sc.invalidate(); reach(); c.touch(); });
      function reach() { if (S.view !== 'tracts' || !res) return; const R = res.reach; if (S.seed === 'cst') { ch.caption('Where the motor fibres arrive'); ch.set({ x: { min: .4, max: 3.6, ticks: [[1, 'leg'], [2, 'hand'], [3, 'face']] }, y: { label: 'lines', min: 0, max: 140 }, series: [{ name: '', color: 'var(--c0)', pts: [[1, R.leg || 0], [2, R.hand || 0], [3, R.face || 0]], bars: true, barWidth: .6 }] }); } else { const L = res.lines.map(l => l.length / 3), n = 14, h = new Float32Array(n); L.forEach(v => h[Math.min(n - 1, v / 20 | 0)]++); ch.caption('Length of the lines'); ch.set({ x: { label: 'mm', min: 0, max: 280, unit: 'mm', name: 'Length' }, y: { label: 'lines', min: 0 }, series: [{ color: 'var(--c0)', pts: Array.from(h, (v, i) => [i * 20 + 10, v]), bars: true }] }); } }
      function show() { sc.el.querySelector('.hint').textContent = S.view === 'pair' ? 'Yellow: as at the start. Blue: turned the other way.' : 'Drag to turn'; W.visible = S.view !== 'tracts'; TR.visible = S.view === 'tracts'; if (S.view === 'tracts') { brain(); tum.visible = S.tum; } sc.look(...HOME[S.view]); sc.invalidate(); }
      // ----- pictures -----
      let A = null, B = null, M = null; const grid = { plane: 'ax', fov: 230, cy: 4 };
      const scan = c.live(async (draft, stale) => { f0.busy(.4); const q = { ...grid, at: S.z, findings: S.find, nx: 128, ny: 128, nex: S.nex, bw: 300, rec: {} }, sq = { seq: 'DWI', TR: 6000, TE: 80, B0: 3, fatsat: true }, [r0, r1] = await Promise.all([App.sim.mrScan(c, { ...q, seq: { ...sq, b: 0 }, seed: 5 }), App.sim.mrScan(c, { ...q, seq: { ...sq, b: S.b }, seed: 9 })]); if (stale()) return; f0.busy(null); A = r0.img; B = r1.img; const W0 = App.sim.mrWindow(A, .985); M = new Float32Array(A.length); const cut = W0.ww * .13; for (let i = 0; i < M.length; i++) M[i] = A[i] > cut ? clamp(Math.log(A[i] / Math.max(1e-6, B[i])) / Math.max(1, S.b) * 1e6, -200, 4000) : NaN; const o = { w: 256, h: 256, mm: 230 / 256, crop: .8 }; f0.set({ ...o, a: A, ...W0, key: 'b0', fmt: v => fmt(v * 1000) }); fb.set({ ...o, a: B, wc: W0.wc * Math.exp(-S.b * .00075) * 1.25, ww: W0.ww * Math.exp(-S.b * .00075) * 1.25, key: 'b' + S.b, fmt: v => fmt(v * 1000) }); fb.caption(`b = ${S.b}`); fa.set({ ...o, a: M, wc: 1300, ww: 2600, unit: ' ×10⁻⁶ mm²/s', key: 'adc' }); f0.corner('tl', 'R'); ring(); c.touch(); });
      const at = a => a ? IL.roi(a, 256, 256, (S.x / 230 + .5) * 256, ((S.y - 4) / 230 + .5) * 256, S.r / 230 * 256).mean : NaN; const ring = () => [f0, fb, fa].forEach(f => f.marks([{ ring: [(S.x / 230 + .5) * 256, ((S.y - 4) / 230 + .5) * 256, S.r / 230 * 256, S.r / 230 * 256], exact: true }])), adc = () => Math.log(at(A) / at(B)) / S.b * 1e6;
      const F = [['infarct', 'Acute infarct'], ['tumour', 'Tumour'], ['plaques', 'MS plaques'], ['ich', 'Haemorrhage']];
      c.console(ui.group('Look at', ui.seg('view', null, [['water', 'Water'], ['pair', 'Two gradients'], ['tracts', 'Tracts']])),
        ui.group('Tissue', ui.seg('kind', null, Object.entries(KIND), { when: s => s.view !== 'tracts' }), ui.slider('gap', 'Space between cells', .2, 6, .1, { unit: 'µm', when: s => s.view !== 'tracts' && s.kind !== 'free' }), ui.slider('perm', 'Leaky membranes', 0, 20, 1, { unit: '%', when: s => s.view !== 'tracts' && s.kind !== 'free' })),
        ui.group('The two gradients', ui.seg('who', null, [['walk', 'Water walks'], ['still', 'Water stands still']], { when: s => s.view === 'pair' }), ui.slider('G', 'Strength', 10, 300, 5, { unit: 'mT/m', when: s => s.view === 'pair' }), ui.slider('del', 'Each lasts', 3, 60, .5, { unit: 'ms', when: s => s.view === 'pair' }), ui.slider('pau', 'Pause between them', 6, 60, .5, { unit: 'ms', when: s => s.view === 'pair' }), ui.row(ui.button('Make b = 1,000', () => reachB(1000), { when: s => s.view === 'pair' }), ui.button('Use this b for the pictures', () => { S.b = clamp(Math.round(bv() / 50) * 50, 50, 3000); }, { when: s => s.view === 'pair' }))), ui.group('Walk', ui.row(ui.button('Start again', () => { if (S.view === 'pair') { fresh(); plot(); S.play = true; } else restart(); }, { when: s => s.view !== 'tracts' })), ui.toggle('play', 'Walking', { when: s => s.view === 'water' }), ui.toggle('play', 'Slow motion', { when: s => s.view === 'pair' }), ui.toggle('cloud', 'Bring all starts together', { when: s => s.view === 'water' }), ui.slider('ang', 'Gradient to fibres', 0, 90, 5, { unit: '°', when: s => s.view !== 'tracts' })),
        ui.group('Tracking', ui.select('seed', 'Bundle', [['cst', 'Corticospinal tract'], ['cc', 'Corpus callosum'], ['af', 'Arcuate fasciculus'], ['whole', 'Whole brain']], { when: s => s.view === 'tracts' }), ui.seg('model', 'Model of a voxel', [['one', 'One tensor'], ['two', 'Several fibres']], { when: s => s.view === 'tracts' }), ui.slider('fa', 'Stop below FA', .05, .6, .01, { when: s => s.view === 'tracts' }), ui.slider('turn', 'Largest bend', 2, 30, 1, { unit: '° per mm', when: s => s.view === 'tracts' }), ui.slider('noise', 'Noise in direction', 0, 15, 1, { unit: '°', when: s => s.view === 'tracts' })), ui.group('Tumour', ui.toggle('tum', 'Tumour with oedema', { when: s => s.view === 'tracts' }), ui.toggle('fwe', 'Remove free water', { when: s => s.view === 'tracts' && s.tum })),
        ui.group('Pictures', ui.slider('b', 'b-value', 50, 3000, 50, { unit: 's/mm²' }), ui.slider('nex', 'Averages', 1, 12, 1), ui.slider('z', 'Height', 1600, 1735, 1, { unit: 'mm' }), ui.seg('find', 'Findings', F, { multi: true })),
        ui.group('In the circle', ui.read(() => [['b = 0', fmt(at(A) * 1000)], ['b = ' + S.b, fmt(at(B) * 1000)], ['ADC', fmt(adc()) + ' ×10⁻⁶ mm²/s', adc() < 600 ? 'warn' : '']])), ui.group('In the model', ui.read(() => S.view === 'water' ? [['Walking for', fmt(w ? w.t : 0) + ' ms'], ['Fastest direction', fmt(fit.l[0], 2) + ' µm²/ms'], ['Slowest direction', fmt(fit.l[2], 2) + ' µm²/ms'], ['Mean (MD)', fmt(fit.md, 2) + ' µm²/ms'], ['Anisotropy (FA)', fmt(fit.fa, 2)]] : S.view === 'pair' ? (pr ? [['Now', now()], ['b-value', fmt(bv()) + ' s/mm²'], ['Start to start (Δ)', fmt(S.del + S.pau, 1) + ' ms'], ['Shortest echo time', fmt(pr.TE, 1) + ' ms'], ['One turn every', fmt(2 * Math.PI / (.00026752 * S.G * S.del), 1) + ' µm'], ['Left after walking', good() ? fmt(last('walk') * 100) + ' %' : '…'], ['Left after T2 of 80 ms', fmt(Math.exp(-pr.TE / 80) * 100) + ' %']] : []) : res ? [['Lines', fmt(res.lines.length)], ['Mean length', fmt(res.lines.reduce((a, l) => a + l.length / 3, 0) / Math.max(1, res.lines.length)) + ' mm'], S.seed === 'cst' ? ['Reach the face area', fmt(res.reach.face || 0), res.reach.face > 10 ? 'ok' : 'warn'] : S.seed === 'af' ? ['Complete, right and left', `${res.reach.right || 0} and ${res.reach.left || 0}`, (res.reach.right || 0) < 20 ? 'warn' : 'ok'] : null] : [])));
      return {
        update(d) { if (d.first || d.has('kind') || d.has('gap')) structure(); if (d.has('perm')) restart(); if (d.first || d.has('view')) { show(); if (!d.first && S.view === 'water') { gm.emissiveIntensity = .7; faint(false); restart(); } } if (S.view === 'pair') { if (d.first || ['view', 'kind', 'gap', 'perm', 'G', 'del', 'pau', 'ang'].some(k => d.has(k))) { fresh(); both(); } else if (d.has('who')) paint(); plot(); } if (S.view === 'tracts' && ['view', 'seed', 'model', 'fa', 'turn', 'noise', 'tum', 'fwe'].some(k => d.first || d.has(k))) { if (tum) tum.visible = S.tum; track(); reach(); } if (d.first || ['b', 'nex', 'z', 'find'].some(k => d.has(k))) scan(); if (d.has('x') || d.has('y')) { ring(); c.touch(); } if (S.view === 'water') { measure(); curve(); } },
        frame(t, dt) { if (S.view === 'pair' && pr) { if (S.play) { if (pr.t < pr.TE - 1e-9) { for (let n = Math.max(1, Math.round(Math.min(dt, .05) * pr.TE / 9 / pr.dt)); n > 0 && pr.step(); n--); paint(); } else if ((wait += dt) > 4) fresh(); if ((tick += dt) > .15) { tick = 0; plot(); c.touch(); } } return; } if (S.view !== 'water' || !w) return; const go = S.cloud ? 1 : 0, still = App.still.matches; if (Math.abs(u - go) > .002) u += (go - u) * Math.min(1, dt * (still ? 60 : 3.2)); if (S.play && w.t < 60) { const n = Math.max(1, Math.round(Math.min(dt, .05) * 60)); for (let i = 0; i < n; i++) D.walk(w, opt(), .12); } place(); if ((tick += dt) > .35) { tick = 0; if (w.t > 1) measure(); curve(); c.touch(); } },
        values: () => ({ fa: fmt(fit.fa, 2), md: fmt(fit.md, 2) + ' µm²/ms', adc: fmt(adc()) + ' ×10⁻⁶ mm²/s', bn: fmt(bv()) + ' s/mm²', te: pr ? fmt(pr.TE, 1) + ' ms' : 'open Two gradients', left: good() ? fmt(last('walk') * 100) + ' %' : 'open Two gradients', B: bv(), E: D.pairTime(S.del, S.del + S.pau).TE, A: adc(), F: fit.fa, T: w ? w.t : 0, face: res ? res.reach.face || 0 : 0, right: res ? res.reach.right || 0 : 0 }),
      };
    },
  });
  const R = String.raw;
  App.text.diffusion = {
    read: R`
## What the b-value does
Two strong gradients around the 180° pulse mark every proton with its place and then remove the mark. Whoever moved in between keeps a wrong phase and loses signal. Water that is held back stays **bright**.

Watch it [[in slow motion|view=pair;who=walk;kind=axons;ang=0;G=40;del=20;pau=8.5;play=true]]. Yellow protons point the way they did at the start, blue ones the opposite way. The first gradient paints stripes, the second wipes them off. If the water [[stood still|view=pair;who=still;kind=axons;ang=0;G=40;del=20;pau=8.5;play=true]], all of it would point the same way again. Water that walks ends in mixed colours, and mixed directions cancel. [[Across the fibres|view=pair;who=walk;kind=axons;ang=90;G=40;del=20;pau=8.5;play=true]] the walls hold it back, and most of the signal stays.

| | DWI | ADC | Meaning |
| Acute infarct | bright | dark | Water trapped in swollen cells |
| [[Tumour oedema\|find=tumour;x=-34;y=60]] | bright or grey | bright | {{T2 shine-through}} |
| Fluid | dark | bright | Free movement |
| Old haemorrhage | dark | not usable | Signal lost by iron |

! Never call restriction from the DWI alone. Look at the ADC map.

## True restriction: the list
Infarct, abscess (pus), lymphoma and other dense tumours, active demyelination at the rim, Creutzfeldt–Jakob disease (cortex, striatum), seizures (for a short time), diffuse axonal injury.

Not on the list: the epidermoid cyst. It is bright on DWI, but mostly from its long T2. Its ADC lies below that of fluid and *above* that of brain.

## Calculated b-values
From pictures at b = 50 and 800 the computer can work out how b = 1,500 or 2,000 would look. It draws the straight line through both and follows it further:
$$ S(b) = S_0\,e^{-b \cdot ADC} $$
The picture has less noise and less distortion than a measured one, because its echo time is short. That helps in the prostate. It invents nothing new: where the line is not straight, or where a point was already pure noise, the result is wrong.

## Infarct over time
| Time | DWI | ADC | FLAIR |
| Minutes to 4.5 h | bright | dark | often normal |
| 6 h to 4 days | bright | darkest | bright |
| 7 to 14 days | still bright | back to normal ({{pseudonormalisation}}) | bright |
| Months | dark or grey | bright | bright rim |
Mismatch between bright DWI and normal FLAIR suggests an age below 4.5 hours, useful in a wake-up stroke.

## Why nerve fibres are special
Water runs three times faster [[along the fibres|view=water;kind=axons;ang=0;cloud=true]] than [[across|view=water;kind=axons;ang=90;cloud=true]]. A tensor describes this with an ellipsoid. **FA** says how stretched it is, **MD** how large.
| Number | Goes down in | Goes up in |
| FA | Axon loss, oedema, crossing fibres | Loss of one of two crossing bundles |
| MD (like ADC) | Infarct, dense tumour | Oedema, gliosis, ageing |
| Radial diffusivity | | Loss of myelin |
| Axial diffusivity | Fresh axonal injury | Varies later, no reliable sign |

## Reading a tract picture
Colours show direction: **red** left to right, **green** front to back, **blue** up and down. Tracts are a calculation, never anatomy.
- With [[one tensor per voxel|view=tracts;seed=cst;model=one;tum=false]] the motor fibres of the face are missing, since they cross the callosal and arcuate fibres.
- With [[several fibres per voxel|view=tracts;seed=cst;model=two;tum=false]] they appear.
- In [[oedema|view=tracts;seed=af;model=one;tum=true;fwe=false]] the arcuate fasciculus seems to be gone. In this model [[removing the free water|view=tracts;seed=af;model=one;tum=true;fwe=true]] brings it back. In a patient that works sometimes, not always.

! A missing tract before surgery does not prove that it is destroyed. A drawn tract does not prove function.`,
    physics: R`
## Random walk
$$ \langle r^2 \rangle = 6 D t $$
Free water at body temperature: D = 3 µm²/ms. In 50 ms a molecule travels about 30 µm, more than a cell is wide. So the walls leave their mark, though the voxel is 2000 µm wide.

## Stejskal and Tanner
$$ b = \gamma^2 G^2 \delta^2 \left( \Delta - \frac{\delta}{3} \right) \qquad S = S_0 \, e^{-b \cdot ADC} $$
$$ ADC = \frac{1}{b_2 - b_1} \ln \frac{S_1}{S_2} $$
= ADC in the circle | adc

## T2 shine-through
$$ S = PD \cdot e^{-TE/T2} \cdot e^{-b \cdot ADC} $$
A long T2 can win against fast diffusion. The ADC cancels the first factor.

## What makes b large
| Change | b becomes | Price |
| Gradient twice as strong | 4 times as large | Nerve stimulation, eddy currents, a hotter coil |
| Gradient twice as long | 4 to 8 times as large | Longer echo time, more lost to T2 |
| Longer pause in between | larger in proportion to Δ − δ/3 | Longer echo time |
So a strong gradient buys a short echo. For b = 1,000 the echo comes after [[95 ms with 25 mT/m|view=pair;G=25;del=28.5;pau=8.5]] and after [[63 ms with 80 mT/m|view=pair;G=80;del=12.5;pau=6]]. White matter then keeps 30 % and 45 % of its signal before any water has moved.
= b of the two gradients | bn
= shortest echo time here | te
= left after walking | left
The model keeps 6 ms free for the 180° pulse and 16 ms for the readout up to the middle of k-space. Real scanners differ a little.

## Tensor
$$ \ln \frac{S(\hat g)}{S_0} = -b \, \hat g^{T} \mathbf{D} \, \hat g $$
Six unknowns need at least six directions and one b = 0. In practice 30 to 64 directions.
$$ FA = \sqrt{\frac{3}{2}} \; \frac{\sqrt{(\lambda_1 - \bar\lambda)^2 + (\lambda_2 - \bar\lambda)^2 + (\lambda_3 - \bar\lambda)^2}}{\sqrt{\lambda_1^2 + \lambda_2^2 + \lambda_3^2}} $$
= FA of the model | fa
= Mean diffusivity | md
The walkers here have no formula for FA. It comes out of their paths, as in tissue. Try [[crossing fibres|view=water;kind=cross;cloud=true]]: every fibre is intact, yet FA falls.

## Beyond the tensor
| Model | Adds | Needs |
| Kurtosis (DKI) | Deviation from a straight line above b = 1500 | 2 shells |
| Spherical deconvolution (CSD) | Several fibre directions | b ≥ 2000, 60 directions |
| NODDI | Neurite density, spread, free water | 2 shells |
| IVIM | Capillary blood below b = 200 | Many low b-values |
| Free water elimination | Separates oedema from tissue | 2 shells, or regularisation |

## Free water
$$ S = S_0 \left[ (1-f) \, e^{-b \, \hat g^{T} \mathbf{D} \hat g} + f \, e^{-b \cdot 3.0 \times 10^{-3}} \right] $$
In the oedema of this model f reaches 0.8. The tensor of the mixture looks round, FA falls below the threshold and tracking stops.`,
    build: R`
## The pipeline, in the right order
Order matters. Noise removal must see untouched data, because interpolation mixes the noise.
1. **Convert** with dcm2niix and check bvals and bvecs
2. **Remove noise** (MP-PCA)
3. **Remove Gibbs ringing**
4. **topup and eddy:** distortion, eddy currents, movement, and rotation of the b-vectors
5. **Bias field**
6. **Fit** tensor, CSD, free water
7. **Track**, then filter (SIFT2, COMMIT)

${'```'}python
from dipy.io.image import load_nifti
from dipy.io.gradients import read_bvals_bvecs
from dipy.core.gradients import gradient_table
from dipy.segment.mask import median_otsu
from dipy.reconst.dti import TensorModel
import dipy.reconst.fwdti as fwdti

data, affine = load_nifti("dwi_clean.nii.gz")
bvals, bvecs = read_bvals_bvecs("dwi.bval", "dwi.rotated.bvec")
gtab = gradient_table(bvals, bvecs=bvecs)
_, mask = median_otsu(data, vol_idx=range(5), median_radius=4)

dti = TensorModel(gtab).fit(data, mask=mask)
fwe = fwdti.FreeWaterTensorModel(gtab).fit(data, mask=mask)   # needs two shells
fa, fa_tissue, free_water = dti.fa, fwe.fa, fwe.f
${'```'}

## The bug that everybody meets once
A wrong sign in one component of the b-vectors. FA looks perfect, because it does not care about signs. The tracts turn into the wrong gyri.
- Look at the corpus callosum in a coronal view: the lines must follow its curve.
- **dwigradcheck** in MRtrix tries all flips and takes the one with the longest tracts.
- FSL stores vectors relative to the picture axes, DICOM relative to the patient. Philips, GE and Siemens differ in private fields. The standard tag is (0018,9089) DiffusionGradientOrientation, the b-value (0018,9087).

## Numbers that follow you into a product
| Choice | Effect |
| FA threshold 0.15 instead of 0.25 | More lines, more false ones |
| Step 0.5 voxel, bend below 45° per step | Usual start |
| Seeds in white matter or at its border | Shifts the length profile |
| Interpolation of tensors | Average the logarithm, or the ellipsoid swells |
Report them with every result. Two programs with the same data can differ by 30 % in the volume of a tract. In a challenge with a known answer, 20 research groups took part, and most programs drew more false bundles than true ones.

## How much may ADC differ?
Scan the same person twice and the mean ADC of the same lesion changes. A change counts only if it is larger than the **repeatability coefficient**, 2.77 times the spread between repeated scans:
| Lesion in | Smallest true change (QIBA, proposed in 2024) |
| Brain | 8 % |
| Breast | 15 % |
| Liver | 27 % |
| Prostate | 27 % |
To test the scanner itself, put tubes with water into melting ice: at 0 °C the ADC must be $1.10 \times 10^{-3}$ mm²/s, on every machine in the world.

## Test the claim
Methods that remove free water promise to bring such fibres back. Here you can test the promise: switch the [[correction|view=tracts;seed=af;tum=true;fwe=true]] and compare the number of complete lines on both sides.`,
    try: [['Find an ADC below 600 in the infarct', (S, v) => v.A < 600], ['Reach b = 1,000 with an echo time below 65 ms', (S, v) => S.view === 'pair' && v.B > 950 && v.B < 1100 && v.E < 65], ['Lower FA below 0.5 with intact fibres', (S, v) => S.view === 'water' && S.kind === 'cross' && v.F < .5 && v.T > 10], ['Bring the motor fibres of the face back', (S, v) => S.view === 'tracts' && S.seed === 'cst' && v.face > 20], ['Save the arcuate fasciculus beside the tumour', (S, v) => S.view === 'tracts' && S.seed === 'af' && S.tum && v.right > 40]],
  };
})();
