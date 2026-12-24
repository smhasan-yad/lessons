// Bloch equations: spins, pulses, relaxation, echoes.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen } = App, { mr, clamp, T, id, TAU } = IL, D2 = Math.PI / 180, L = 100, N = 41, TIS = { wm: ['White matter', 'wm'], gm: ['Grey matter', 'gm'], csf: ['Cerebrospinal fluid', 'csf'], fat: ['Fat', null], liver: ['Liver', 'liver'], muscle: ['Muscle', 'muscle'] }, COL = { wm: 'var(--c0)', gm: 'var(--c3)', csf: 'var(--c2)', fat: 'var(--c1)' };
  const rel = (k, B) => k === 'fat' ? (B > 2 ? { T1: 385, T2: 68, T2s: 40 } : { T1: 290, T2: 80, T2s: 50 }) : mr.relax(T[id[TIS[k][1]]], B);
  App.station({
    id: 'spins', title: 'Spins, pulses and echoes', find: 'Bloch equation precession Larmor magnetisation flip angle 90 180 pulse T1 recovery T2 decay T2* dephasing FID spin echo gradient echo inversion Ernst angle steady state',
    lede: 'One yellow arrow is all that MRI measures. Tip it, let it relax, let its parts run apart, then call them back.',
    state: { prog: 'se', tis: 'wm', B0: 1.5, FA: 90, TE: 80, TR: 1200, TI: 400, unev: 8, speed: 60, frame: 'rot', play: true, spins: true, plot: 'both', hits: 0, hits180: 0 },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1fr "a c" 1fr / minmax(0,1.15fr) minmax(0,1fr)'); const sc = c.scene('a', { eye: [250, -330, 190], at: [0, 0, 8], up: [0, 0, 1], min: 200, max: 900, fov: 32, hint: 'Yellow: the sum. Thin: parts of the tissue at slightly different frequency', tick }), scope = c.graphic('b', { cap: 'What the coil receives', paint: trace }), ch = c.chart('c', { cap: 'Tissues compared' });
      const ring = (r, f, col, a) => Sh.line([...Array(73)].map((_, i) => f(r * Math.cos(i / 72 * TAU), r * Math.sin(i / 72 * TAU))), col, a); sc.add(ring(L, (x, y) => [x, y, 0], 0x7fa3c6, .8), ring(L, (x, y) => [x, 0, y], 0x4b6d90, .4), ring(L, (x, y) => [0, x, y], 0x4b6d90, .4), Sh.line([[0, 0, -L], [0, 0, L * 1.35]], 0x93a9c0, .7), Sh.line([[-L * 1.15, 0, 0], [L * 1.15, 0, 0]], 0x4b6d90, .7), Sh.line([[0, -L * 1.15, 0], [0, L * 1.15, 0]], 0x4b6d90, .7), Sh.spin([[0, 0], [L, 0]], App.beam('#7fb2e0', .05))); sc.tag('B₀', [0, 0, L * 1.42]); const xt = sc.tag('x', [L * 1.24, 0, 0]), yt = sc.tag('y', [0, L * 1.24, 0]);
      const net = Sh.arrow(App.mat('wax', { color: '#ffe14d', emissive: '#8a7710', emissiveIntensity: .7 }), 3.2), b1 = Sh.arrow(App.mat('wax', { color: '#dd5c86', emissive: '#7a2040', emissiveIntensity: .7 }), 2.4), coil = Sh.group(Sh.wire([...Array(33)].map((_, i) => [Math.cos(i / 32 * TAU) * 34, L * 1.5, Math.sin(i / 32 * TAU) * 34]), 2.6, App.mat('copper', { emissive: '#ffd9a0', emissiveIntensity: 0 }), true, 60)); sc.add(net, b1, coil); const b1t = sc.tag('RF pulse', () => [b1.tip ? b1.tip[0] : 0, b1.tip ? b1.tip[1] : 0, 6]), ct = sc.tag('Receive coil', [0, L * 1.5, 48]);
      const geo = new T3.BufferGeometry(), pos = new Float32Array(N * 6), col = new Float32Array(N * 6); geo.setAttribute('position', new T3.BufferAttribute(pos, 3)); geo.setAttribute('color', new T3.BufferAttribute(col, 3)); const fan = new T3.LineSegments(geo, new T3.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .85 })); fan.frustumCulled = false; const tips = new T3.InstancedMesh(new T3.SphereGeometry(2.1, 10, 8), new T3.MeshBasicMaterial(), N), m4 = new T3.Matrix4(); sc.add(fan, tips); const u01 = [...Array(N)].map((_, i) => (i + .5) / N - .5), hue = u => u < 0 ? [.24 + .3 * (1 + 2 * u), .6 + .2 * (1 + 2 * u), .92] : [.92, .55 + .3 * (1 - 2 * u), .16 + .6 * (1 - 2 * u)]; u01.forEach((u, i) => { const k = hue(u); for (let j = 0; j < 2; j++) col.set(k, i * 6 + j * 3); tips.setColorAt(i, new T3.Color(...k)); });
      let M = [], df = [], t = 0, cyc = 0, pulse = null, hist = [], marks = [], lab = 0, echo = 0, r = null, idx = 0; const reset = () => { M = u01.map(() => [0, 0, 1]); t = cyc = idx = 0; pulse = null; hist = []; marks = []; echo = 0; };
      const prog = () => ({ se: [[0, 90, 0, '90°'], [S.TE / 2, 180, Math.PI / 2, '180°']], gre: [[0, S.FA, 0, S.FA + '°']], ir: [[0, 180, 0, '180°'], [S.TI, 90, 0, '90°']], free: [] })[S.prog], period = () => S.prog === 'free' ? Infinity : Math.max(S.TR, S.prog === 'se' ? S.TE * 1.3 : S.prog === 'ir' ? S.TI + 60 : 5);
      const fire = (deg, ph, name) => { pulse = { a: deg * D2, ph, done: 0, T: .28 + deg / 420 }; marks.push([t, name]); }, sum = () => { let x = 0, y = 0, z = 0; for (const m of M) { x += m[0]; y += m[1]; z += m[2]; } return [x / N, y / N, z / N]; };
      function setup() { r = rel(S.tis, S.B0); df = u01.map(u => Math.tan(Math.PI * u * .93) * S.unev / 2.2 * .5); }
      function tick(now, dt) {
        dt = Math.min(dt, .05); if (S.play) { if (pulse) { const f = Math.min(1 - pulse.done, dt / pulse.T); for (const m of M) mr.pulse(m, pulse.a * f, pulse.ph); pulse.done += f; if (pulse.done >= .9999) pulse = null; } else { let left = dt * S.speed; const E = prog(), Tp = period(); while (left > 1e-6 && !pulse) { const next = idx < E.length ? E[idx][0] : Tp, d = Math.min(left, Math.max(0, next - cyc)); if (d > 0) { const n = Math.max(1, Math.ceil(d / 2)); for (let k = 0; k < n; k++) { M.forEach((m, i) => mr.free(m, d / n, df[i], r.T1, r.T2)); t += d / n; cyc += d / n; const v = sum(); hist.push([t, Math.hypot(v[0], v[1]), v[2]]); } left -= d; } if (cyc >= next - 1e-6) { if (idx < E.length) { const e = E[idx++]; fire(e[1], e[2], e[3]); } else { cyc = 0; idx = 0; if (S.prog === 'gre') M.forEach(m => { m[0] *= S.TR < 60 ? 0 : 1; m[1] *= S.TR < 60 ? 0 : 1; }); } } if (d === 0 && !pulse && cyc < next - 1e-6) break; } } const w = win(); while (hist.length && hist[0][0] < t - w) hist.shift(); marks = marks.filter(q => q[0] > t - w); lab += dt * TAU * .55; }
        const v = sum(), a = S.frame === 'lab' ? lab : 0, ca = Math.cos(-a), sa = Math.sin(-a), R = (x, y) => [x * ca - y * sa, x * sa + y * ca]; M.forEach((m, i) => { const [x, y] = R(m[0], m[1]); pos[i * 6 + 3] = x * L; pos[i * 6 + 4] = y * L; pos[i * 6 + 5] = m[2] * L; m4.makeTranslation(x * L, y * L, m[2] * L); tips.setMatrixAt(i, m4); }); geo.attributes.position.needsUpdate = true; tips.instanceMatrix.needsUpdate = true; fan.visible = tips.visible = S.spins; const [x, y] = R(v[0], v[1]); net.to([0, 0, 0], [x * L, y * L, v[2] * L]); if (pulse) { const [p, q] = R(Math.cos(pulse.ph), Math.sin(pulse.ph)); b1.tip = [p * L * 1.05, q * L * 1.05]; b1.to([0, 0, 0], [b1.tip[0], b1.tip[1], 0]); } b1.visible = !!pulse; b1t.hide = !pulse; const sgn = Math.hypot(v[0], v[1]); coil.children[0].material.emissiveIntensity = pulse ? 0 : sgn * 1.4; xt.text = S.frame === 'lab' ? 'x' : "x′"; yt.text = S.frame === 'lab' ? 'y' : "y′"; scope.draw(); if (Math.floor(now * 5) !== last) { last = Math.floor(now * 5); c.touch(); } return true;
      }
      let last = 0; const win = () => S.prog === 'free' ? 1200 : S.prog === 'gre' ? Math.max(8 * S.TR, 300) : period() * 1.6;
      function trace(g, w, h) { const b = [14, 54, w - 28, h - 76], W = win(), t0 = Math.max(0, t - W), X = q => b[0] + (q - t0) / W * b[2], Y = v => b[1] + b[3] * (1 - (v + 1) / 2); for (const y of [-1, 0, 1]) pen.line(g, [[b[0], Y(y)], [b[0] + b[2], Y(y)]], { color: y ? '#2c4865' : '#486789', width: 1 }); let px = -99; for (const [q, n] of marks) { if (q < t0) continue; pen.line(g, [[X(q), b[1]], [X(q), b[1] + b[3]]], { color: '#dd5c86', width: 1.2, dash: [3, 4] }); if (S.prog !== 'gre' || S.TR > 40) { const lx = Math.max(X(q) + 4, px); pen.text(g, n, lx, b[1] + b[3] + 11, { color: '#f0b7c9' }); px = lx + n.length * 7 + 5; } } const H = hist.filter(q => q[0] >= t0); if (H.length > 2) { const fr = S.frame === 'lab' ? .055 : 0; pen.line(g, H.map(q => [X(q[0]), Y(q[2])]), { color: '#3e97ea', width: 1.8 }); if (fr) pen.line(g, H.map(q => [X(q[0]), Y(q[1] * Math.cos(q[0] * TAU * fr))]), { color: 'rgba(255,225,77,.6)', width: 1 }); pen.line(g, H.map(q => [X(q[0]), Y(q[1])]), { color: '#ffe14d', width: 2.2 }); if (S.prog === 'se') for (const [q, n] of marks) if (n === '90°' && q + S.TE < t && q + S.TE > t0) pen.text(g, 'echo', X(q + S.TE), Y(1) + 8, { color: '#fff', align: 'center' }); } pen.text(g, 'yellow: across the field (signal)', b[0], 40, { color: '#ffe98a' }); pen.text(g, 'blue: along the field', b[0] + b[2], 40, { color: '#9cc9f5', align: 'right' }); pen.text(g, fmt(W) + ' ms wide', b[0] + b[2], h - 11, { align: 'right', color: '#93a9c0' }); }
      function chart() {
        const K = ['fat', 'wm', 'gm', 'csf'], rs = K.map(k => rel(k, S.B0)), ser = f => K.map((k, i) => ({ name: TIS[k][0].toLowerCase().replace('cerebrospinal fluid', 'CSF'), color: COL[k], pts: f(rs[i]) }));
        if (S.plot === 't1') { ch.caption('T1: recovery along the field'); ch.set({ x: { label: 'Time after a 90° pulse (ms)', min: 0, max: 4000, unit: 'ms', name: 'Time' }, y: { label: 'fraction', min: 0, max: 1 }, series: ser(q => [...Array(81)].map((_, i) => [i * 50, 1 - Math.exp(-i * 50 / q.T1)])), marks: [{ x: S.TR, text: 'TR' }] }); }
        else if (S.plot === 't2') { ch.caption('T2: decay across the field'); ch.set({ x: { label: 'Time after a 90° pulse (ms)', min: 0, max: 300, unit: 'ms', name: 'Time' }, y: { label: 'fraction', min: 0, max: 1 }, series: ser(q => [...Array(61)].map((_, i) => [i * 5, Math.exp(-i * 5 / q.T2)])), marks: [{ x: S.TE, text: 'TE' }] }); }
        else if (S.plot === 'ernst') { ch.caption('Gradient echo signal', `TR ${fmt(S.TR)} ms`); ch.set({ x: { label: 'Flip angle (degrees)', min: 0, max: 90, unit: '°', name: 'Flip' }, y: { label: 'signal', min: 0 }, series: ser(q => [...Array(46)].map((_, i) => [i * 2, mr.signal({ seq: 'GRE', TR: S.TR, TE: 0, FA: i * 2 }, q.T1, q.T2, q.T2s, 1)])), marks: [{ x: S.FA, text: 'flip' }] }); }
        else { const p = (TE) => ser(q => [...Array(61)].map((_, i) => [i * 5, (1 - Math.exp(-S.TR / q.T1)) * Math.exp(-i * 5 / q.T2)])); ch.caption('Signal of a spin echo', `TR ${fmt(S.TR)} ms`); ch.set({ x: { label: 'Echo time TE (ms)', min: 0, max: 300, unit: 'ms', name: 'TE' }, y: { label: 'signal', min: 0, max: 1 }, series: p(), marks: [{ x: S.TE, text: 'TE' }] }); }
      }
      const hit = (d, ph) => { if (S.prog !== 'free') S.prog = 'free'; setTimeout(() => { fire(d, ph, d + '°'); S.play = true; if (d === 180) S.hits180++; else S.hits++; }, 0); };
      c.console(ui.group('Experiment', ui.seg('prog', null, [['se', 'Spin echo'], ['gre', 'Gradient echo'], ['ir', 'Inversion'], ['free', 'By hand']]), ui.row(ui.button('90°', () => hit(90, 0), { go: true }), ui.button('180°', () => hit(180, Math.PI / 2)), ui.button('Own angle', () => hit(S.FA, 0)), ui.button('Start over', reset))), ui.group('Timing', ui.slider('TR', 'Repetition, TR', 5, 5000, 5, { unit: 'ms', log: true }), ui.slider('TE', 'Echo, TE', 10, 250, 5, { unit: 'ms' }), ui.slider('TI', 'Inversion, TI', 50, 2500, 10, { unit: 'ms', when: s => s.prog === 'ir' }), ui.slider('FA', 'Flip angle', 5, 180, 5, { unit: '°' })), ui.group('Tissue', ui.select('tis', null, Object.entries(TIS).map(([k, v]) => [k, v[0]])), ui.seg('B0', 'Field', [[1.5, '1.5 T'], [3, '3 T'], [7, '7 T']]), ui.slider('unev', 'Field unevenness', 0, 40, 1, { unit: 'Hz' })), ui.group('View', ui.seg('frame', 'Stand', [['rot', 'on the carousel'], ['lab', 'beside it']]), ui.slider('speed', 'Speed', 2, 2000, 1, { unit: 'ms per s', log: true }), ui.toggle('play', 'Running'), ui.toggle('spins', 'Single parts')), ui.group('Chart', ui.seg('plot', null, [['both', 'Spin echo'], ['t1', 'T1'], ['t2', 'T2'], ['ernst', 'Flip angle']])),
        ui.group('Now', ui.read(() => { const v = sum(), q = rel(S.tis, S.B0); return [['T1', fmt(q.T1) + ' ms'], ['T2', fmt(q.T2) + ' ms'], ['T2* here', fmt(1 / (1 / q.T2 + Math.PI * S.unev / 1000 * .5)) + ' ms'], ['Along the field', fmt(v[2] * 100) + ' %'], ['Across, signal', fmt(Math.hypot(v[0], v[1]) * 100) + ' %'], ['Ernst angle', fmt(mr.ernst(S.TR, q.T1)) + '°'], ['Null at TI', fmt(mr.nullTI(S.TR < 1500 ? 6000 : S.TR, q.T1)) + ' ms']]; })));
      return { update(d) { if (d.first) { setup(); reset(); } if (['tis', 'B0', 'unev'].some(k => d.has(k))) setup(); if (d.has('prog') && !d.first) { reset(); if (S.prog === 'gre' && S.FA === 90) { S.FA = 30; if (S.TR > 300) S.TR = 50; } if (S.prog === 'se' && S.TR < 200) S.TR = 1200; if (S.prog === 'ir' && S.TR < 1500) S.TR = 3000; S.plot = { se: 'both', gre: 'ernst', ir: 't1', free: S.plot }[S.prog]; } if (d.has('TE') || d.has('TR') || d.has('TI')) { cyc = 0; idx = 0; } chart(); }, values: () => { const q = rel(S.tis, S.B0); return { t1: fmt(q.T1) + ' ms', t2: fmt(q.T2) + ' ms', ernst: fmt(mr.ernst(S.TR, q.T1)) + '°', nul: fmt(mr.nullTI(6000, q.T1)) + ' ms', E: mr.ernst(S.TR, q.T1), Z: mr.nullTI(S.TR, q.T1) }; } };
    },
  });
  const R = String.raw;
  App.text.spins = {
    read: R`
## Three things happen, at the same time
1. **A pulse tips the arrow.** Only the part lying across the field makes signal.
2. **T1 recovery.** The arrow grows back along the field as energy goes into the surroundings (the lattice).
3. **T2 decay.** Neighbours disturb each other at random, and the parts lose step for good.
On top, an uneven field makes parts run at different speed. This extra loss is **not** random, and together with T2 it is called T2*.

! T2* dephasing can be undone, T2 cannot. That is the whole idea of the spin echo.

## Watch the echo
Run the [[spin echo|prog=se;tis=wm;TE=80;unev=12;speed=40]]. After 90° the thin arrows fan out: blue ones slow, orange ones fast. The 180° pulse flips the fan like a pancake. The fast ones are now behind, catch up, and at TE everything meets again. In this model the peak is lower than the start by T2 alone. In a patient, water that wanders costs a little more.

## Gradient echo
No 180° pulse, so T2* stays in the picture: blood products and calcium turn black. Since no 180° is needed, small flip angles and a [[short TR|prog=gre;TR=30;FA=20]] are possible, and scans take seconds. After some pulses a steady state forms.

## Inversion
[[Turn everything upside down|prog=ir;tis=fat;TI=170;TR=3000]] and wait. Each tissue passes through zero at its own time. A pulse at that moment leaves it black: **STIR** for fat, **FLAIR** for fluid.
$$ TI_{null} \approx 0.69 \cdot T_1 $$
This holds when TR is much longer than T1. For fluid it is not, so the true TI is shorter: about 2,500 ms instead of 3,000 ms at a TR of 9 s.

## Typical values at 1.5 T
| Tissue | T1 (ms) | T2 (ms) |
| Fat | 290 | 80 |
| White matter | 600 to 750 | 75 to 90 |
| Grey matter | 950 to 1100 | 95 to 100 |
| Fluid | over 4000 | over 1500 |
At [[3 T|B0=3]] T1 is longer, T2 slightly shorter.`,
    physics: R`
## Bloch equations
$$ \frac{d\vec{M}}{dt} = \gamma \, \vec{M} \times \vec{B} - \frac{M_x \hat{x} + M_y \hat{y}}{T_2} - \frac{(M_z - M_0)\, \hat{z}}{T_1} $$
In the rotating frame ("on the carousel") the big field disappears. Only RF pulses and small frequency differences remain.
= T1 of this tissue | t1
= T2 | t2

## Solutions between pulses
$$ M_z(t) = M_0 + (M_z(0) - M_0) \, e^{-t/T_1} \qquad M_{xy}(t) = M_{xy}(0) \, e^{-t/T_2} $$
$$ \frac{1}{T_2^{*}} = \frac{1}{T_2} + \frac{1}{T_2'} $$

## Flip angle
$$ \alpha = \gamma \int B_1(t) \, dt $$
Twice the amplitude or twice the time doubles the angle. Energy goes with amplitude squared, so a 180° pulse costs four times as much {{SAR}} as a 90° pulse of equal length.

## Steady state and Ernst angle
$$ S = M_0 \sin\alpha \, \frac{1 - e^{-TR/T_1}}{1 - \cos\alpha \, e^{-TR/T_1}} \, e^{-TE/T_2^{*}} \qquad \cos\alpha_E = e^{-TR/T_1} $$
= Best flip angle now | ernst

## Why T1 depends on field and tissue
Energy leaves fastest when molecules tumble at the Larmor frequency. Fat tumbles about right, free water far too fast, protein-bound water too slowly. At higher field the frequency rises and fewer molecules match, so T1 grows. T2 suffers from any slow motion, so solids lose signal within microseconds and stay invisible.`,
    build: R`
## A Bloch simulator in 25 lines
This is what runs behind the arrows:
${'```'}python
import numpy as np

def rot(axis, a):
    c, s = np.cos(a), np.sin(a)
    return {"x": np.array([[1, 0, 0], [0, c, s], [0, -s, c]]),
            "y": np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]]),
            "z": np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]])}[axis]

def free(M, dt, T1, T2, df):
    """dt, T1, T2 in ms, df in Hz (one value per spin). M: (3, n)."""
    phi = 2 * np.pi * df * dt / 1000
    x = M[0] * np.cos(phi) + M[1] * np.sin(phi)
    y = -M[0] * np.sin(phi) + M[1] * np.cos(phi)
    e1, e2 = np.exp(-dt / T1), np.exp(-dt / T2)
    return np.array([x * e2, y * e2, M[2] * e1 + 1 - e1])

df = np.random.standard_cauchy(500) * 4
M = np.zeros((3, 500)); M[2] = 1
M = rot("x", np.pi / 2) @ M
M = free(M, 40, 700, 80, df)
M = rot("y", np.pi) @ M
M = free(M, 40, 700, 80, df)
print(np.hypot(*M[:2].mean(axis=1)), np.exp(-80 / 80))
${'```'}
The two printed numbers agree: the echo has lost only T2.

## Where simulators are used
- **MR fingerprinting.** Simulate a dictionary of signal curves for many T1 and T2, then find the best match for each voxel.
- **Quantitative maps** as input for AI: T1 in ms can be compared between scanners far better than "bright", but only at the same field and with the same, checked method.
- **Synthetic training data.** From one set of T1, T2 and proton-density maps you can compute spin echo and inversion contrasts, though not diffusion, T2* or flow.

## Extended phase graphs
Trains with many pulses (TSE, balanced SSFP) need thousands of spins to simulate directly. Phase graphs follow a few Fourier states instead and are hundreds of times faster.`,
    try: [['Make a spin echo by hand: 90°, wait, 180°', S => S.prog === 'free' && S.hits > 0 && S.hits180 > 0], ['Set the flip angle to within 3° of the Ernst angle', (S, v) => S.prog === 'gre' && Math.abs(S.FA - v.E) <= 3], ['Null one tissue with inversion', (S, v) => S.prog === 'ir' && Math.abs(S.TI - v.Z) < 25], ['Watch the spins from beside the carousel', S => S.frame === 'lab']],
  };
})();
