// Photons in matter: Monte Carlo tracks, attenuation, scatter, contrast, photon noise.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig } = App, { mc, xray: X, clamp } = IL, MM = { water: 'Water', muscle: 'Muscle', adipose: 'Fat', lung: 'Lung', bone: 'Bone', Al: 'Aluminium', Cu: 'Copper', Pb: 'Lead', I: 'Iodine 3 %' }, HUE = ['#7fc4ff', '#ff9d3a', '#ffe14d'];
  const VS = 'attribute float al; attribute vec4 col; varying float vL; varying vec4 vC; void main(){ vL = al; vC = col; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', FS = 'uniform float t; varying float vL; varying vec4 vC; void main(){ if (vL > t) discard; float a = vC.a * (.38 + .62 * exp(-(t - vL) * .09)); gl_FragColor = vec4(vC.rgb, a); }';
  App.station({
    id: 'photons', title: 'Photons in the body', find: 'photoelectric Compton coherent scatter attenuation Monte Carlo noise grid K edge',
    lede: 'Each photon does one of four things: nothing, a glancing bounce, a scattering collision, or it vanishes. An X-ray image is a map of the ones that did nothing.',
    state: { mat: 'water', thick: 16, mode: 'beam', E: 60, kVp: 80, n: 3e6, ins: 'bone', half: 8, gap: 2, grid: 0, show: 'both', plot: 'mu', run: 0 },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.1fr "a c" 1fr / minmax(0,1.15fr) minmax(0,1fr)');
      const sc = c.scene('a', { eye: [420, -640, 60], at: [0, 0, -140], min: 150, max: 2600, hint: 'Blue: coherent. Orange: Compton. Yellow: photoelectric. White: straight through', tick }), film = c.film('b', { cap: 'What the detector sees', fmt: v => fmt(v) + ' keV' }), ch = c.chart('c', { cap: 'Attenuation' });
      const u = { t: { value: 0 } }, lm = new T3.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: T3.AdditiveBlending }), lines = new T3.LineSegments(new T3.BufferGeometry(), lm), ends = new T3.Points(new T3.BufferGeometry(), new T3.PointsMaterial({ size: 7, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false })); lines.frustumCulled = ends.frustumCulled = false; lines.renderOrder = ends.renderOrder = 8; sc.add(lines, ends);
      const slab = Sh.box(1, 1, 1, App.ghost('#7fb2df', { base: .06, rim: .12 })), edge = new T3.LineSegments(new T3.EdgesGeometry(new T3.BoxGeometry(1, 1, 1)), new T3.LineBasicMaterial({ color: 0x8fb9dd, transparent: true, opacity: .55 })), ball = Sh.ball(1, App.ghost('#f2ead6', { base: .22, rim: .6 })), det = Sh.screen(128, 128), src = Sh.cone([0, 0, 300], [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]], 0xffe9a0, .07); sc.add(slab, edge, ball, det, src); sc.tag('Detector', () => [S.half * 10, 0, -(S.thick + S.gap) * 10 - 10]); sc.tag(' ', () => null);
      let A = null, tot = 0, tk = [], epoch = 0; const NP = 60;
      function geometry() { const t = S.thick * 10, w = 300; slab.scale.set(w, w, t); slab.position.z = -t / 2; edge.scale.copy(slab.scale); edge.position.copy(slab.position); ball.visible = S.ins !== 'none'; ball.scale.setScalar(18); ball.position.set(0, 0, -t * .5); const d = -(S.thick + S.gap) * 10, h = S.half * 10; det.place([-h, h, d], [2 * h, 0, 0], [0, -2 * h, 0]); Sh.setCone(src, [0, 0, 1e3], [[-h, -h, 0], [h, -h, 0], [h, h, 0], [-h, h, 0]].map(p => [p[0] * .8, p[1] * .8, 0])); sc.invalidate(); }
      function tracks(L) { const p = [], al = [], col = [], e = [], ec = [], C = new T3.Color(); for (const t of L.slice(0, 190)) { let s = 0; const P = [[t.p[0][0], t.p[0][1], -14], ...t.p]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), k = i < 2 ? -1 : t.k[i - 2]; C.set(k < 0 ? '#dfeeff' : HUE[k] || '#dfeeff'); const op = k < 0 ? (t.k.length ? .5 : .28) : .85; p.push(a[0] * 10, a[1] * 10, -a[2] * 10, b[0] * 10, b[1] * 10, -b[2] * 10); al.push(s, s + d); s += d; col.push(C.r, C.g, C.b, op, C.r, C.g, C.b, op); if (i < P.length && t.k[i - 1] !== undefined) { e.push(b[0] * 10, b[1] * 10, -b[2] * 10); C.set(HUE[t.k[i - 1]]); ec.push(C.r, C.g, C.b); } } } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('al', new T3.Float32BufferAttribute(al, 1)); g.setAttribute('col', new T3.Float32BufferAttribute(col, 4)); lines.geometry.dispose(); lines.geometry = g; const q = new T3.BufferGeometry(); q.setAttribute('position', new T3.Float32BufferAttribute(e, 3)); q.setAttribute('color', new T3.Float32BufferAttribute(ec, 3)); ends.geometry.dispose(); ends.geometry = q; u.t.value = App.still.matches ? 1e4 : 0; sc.invalidate(); }
      function tick(t, dt) { if (App.still.matches) return false; u.t.value += dt * 26; ends.material.opacity = clamp((u.t.value - 16) / 20, 0, .9); if (u.t.value > 150 && tk.length > 380) { tk = tk.slice(190).concat(tk.slice(0, 190)); tracks(tk); } return u.t.value < 170; }
      const args = (n, seed, tr) => ({ material: S.mat, thick: S.thick, lateral: 15, ...(S.mode === 'mono' ? { E: S.E } : { spec: Array.from(X.beam({ kVp: S.kVp, filter: { Al: 2.5 } }).N) }), n, field: S.half, sid: 100, detHalf: S.half, detBins: 30, detPix: NP, depthBins: 50, gap: S.gap, seed, tracks: tr, insert: S.ins === 'none' ? null : { material: S.ins, x: 0, y: 0, z: S.thick / 2, r: 1.8 } });
      const start = c.live(async (draft, stale) => { const me = ++epoch, want = S.n, step = Math.min(want, 6e4), jobs = Math.ceil(want / step); A = null; tot = 0; let done = 0; film.busy(.02); const base = 11 + S.run * 1000; await Promise.all(Array.from({ length: jobs }, (_, i) => c.run('mc.slab', args(step, base + i, i ? 0 : 600), { dead: () => !c.alive || me !== epoch }).then(r => { if (me !== epoch) return; if (!i) { tk = r.tracks; tracks(tk); } const first = !A; if (first) A = r; else for (const k of ['dep', 'depP', 'detP', 'detS', 'specP', 'specS', 'angle']) r[k].forEach((v, j) => { A[k][j] += v; }); if (!first) { r.img.P.forEach((v, j) => { A.img.P[j] += v; A.img.S[j] += r.img.S[j]; }); for (const k in r.cnt) A.cnt[k] += r.cnt[k]; } tot += step; film.busy(++done / jobs); if (done % 4 === 1 || done === jobs) paint(); }, e => { if (e !== App.STALE) throw e; }))); }, { single: true });
      let m = {}; function measure() { const g = X.grid(S.grid, 55), N = NP, k = N / (2 * S.half), P = A.img.P, Q = A.img.S; let bp = 0, bs = 0, op = 0, os = 0, nb = 0, no = 0; const M = 100 / (100 - S.gap - S.thick / 2), rr = 1.8 * M; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const r = Math.hypot((i + .5) / k - S.half, (j + .5) / k - S.half); if (r < rr * .7) { op += P[j * N + i]; os += Q[j * N + i]; no++; } else if (r > rr * 1.35 && r < rr * 2.3) { bp += P[j * N + i]; bs += Q[j * N + i]; nb++; } } bp /= nb; bs /= nb; op /= no; os /= no; const c0 = 1 - op / bp, b = bp * g.Tp + bs * g.Ts, o = op * g.Tp + os * g.Ts; return { spr: bs / bp, sprg: bs * g.Ts / (bp * g.Tp), c0, c1: 1 - o / b, g }; }
      function paint() {
        if (!A) return; m = measure(); const n = NP * NP, a = new Float32Array(n), g = m.g, p = S.show !== 'scatter' ? 1 : 0, s = S.show !== 'primary' ? 1 : 0; for (let i = 0; i < n; i++) a[i] = A.img.P[i] * g.Tp * p + A.img.S[i] * g.Ts * s; let sm = 0; for (const v of a) sm += v; sm /= n; film.set({ a, w: NP, h: NP, mm: 2 * S.half * 10 / NP, wc: sm * .85, ww: sm * 1.5, map: 'inv', key: 'x' + Math.random(), sharp: true, win: false }); film.corner('tl', '').corner('bl', `${sig(tot)} photons sent`); film.corner('br', `SPR ${fmt(m.sprg, 2)}`);
        const im = det.g.createImageData(NP, NP); for (let i = 0; i < n; i++) { const v = clamp(255 * (1 - (a[i] - sm * .1) / (sm * 1.5)), 0, 255); im.data.set([v, v, v, 235], i * 4); } det.cv.width = det.cv.height = NP; det.g.putImageData(im, 0, 0); det.flush(); sc.invalidate(); chart(); ui.reads.forEach(f => f()); c.touch();
      }
      const mean = () => S.mode === 'mono' ? S.E : X.beam({ kVp: S.kVp, filter: { Al: 2.5 } }).mean;
      function chart() {
        const pl = S.plot; if (pl === 'mu') { const T = mc.table(S.mat), at = k => { const o = []; for (let e = 10; e <= 150; e++) o.push([e, T[e * 4 + k]]); return o; }; ch.caption('Attenuation coefficient', MM[S.mat]); ch.set({ x: { label: 'Photon energy (keV)', min: 10, max: 150, log: true, unit: 'keV', name: 'Energy', ticks: [10, 20, 30, 50, 70, 100, 150] }, y: { label: 'per cm', log: true, min: Math.max(1e-4, T[150 * 4] / 60), max: T[10 * 4] * 1.4 }, series: [{ name: 'Total', color: '#dce8f3', pts: at(0) }, { name: 'Photoelectric', color: 'var(--c1)', pts: at(3) }, { name: 'Compton', color: 'var(--c0)', pts: at(2) }, { name: 'Coherent', color: 'var(--c2)', pts: at(1) }], marks: [{ x: mean(), text: `${fmt(mean())} keV` }] }); return; }
        if (!A) return; if (pl === 'depth') { const z = i => (i + .5) / 50 * S.thick, f = 100 / A.dep.reduce((a, b) => Math.max(a, b), 0); ch.caption('Energy left behind', 'by depth, highest = 100 %'); ch.set({ x: { label: 'Depth (cm)', min: 0, max: S.thick, unit: 'cm', name: 'Depth' }, y: { label: '% of maximum', min: 0, max: 105, unit: '%' }, series: [{ name: 'All photons', color: 'var(--c1)', pts: Array.from(A.dep, (v, i) => [z(i), v * f]) }, { name: 'First collisions only', color: 'var(--c0)', pts: Array.from(A.depP, (v, i) => [z(i), v * f]) }] }); }
        if (pl === 'angle') { const f = 100 / (A.angle.reduce((a, b) => a + b, 0) || 1); ch.caption('Compton scatter angle', 'share of collisions per 5°'); ch.set({ x: { label: 'Angle from the original direction (degrees)', min: 0, max: 180, unit: '°', name: 'Angle' }, y: { label: '%', min: 0, unit: '%' }, series: [{ color: 'var(--c1)', pts: Array.from(A.angle, (v, i) => [i * 5 + 2.5, v * f]), bars: true }] }); }
        if (pl === 'spec') { const f = 1e4 / tot, P = [], Q = []; const M = Math.max(S.kVp, S.mode === 'mono' ? S.E + 5 : 0); for (let e = 10; e <= M; e += 2) { P.push([e, (A.specP[e] + A.specP[e + 1]) / 2 * f]); Q.push([e, (A.specS[e] + A.specS[e + 1]) / 2 * f]); } ch.caption('Energy at the detector', 'per 10 000 sent'); ch.set({ x: { label: 'Photon energy (keV)', min: 10, max: M + 5, unit: 'keV', name: 'Energy' }, y: { label: 'photons per keV', min: 0 }, series: [{ name: 'Primary', color: 'var(--c0)', pts: P }, { name: 'Scatter', color: 'var(--c1)', pts: Q }] }); }
      }
      c.console(ui.group('Beam', ui.seg('mode', 'Photons', [['beam', 'Tube spectrum'], ['mono', 'One energy']]), ui.slider('kVp', 'Tube voltage', 40, 150, 5, { unit: 'kVp', when: s => s.mode === 'beam' }), ui.slider('E', 'Photon energy', 15, 150, 1, { unit: 'keV', when: s => s.mode === 'mono' }), ui.slider('half', 'Field, side length', 3, 14, .5, { fmt: v => fmt(v * 2) + ' cm' })), ui.group('Object', ui.select('mat', 'Slab', Object.entries(MM)), ui.slider('thick', 'Thickness', 1, 30, 1, { unit: 'cm' }), ui.select('ins', 'Ball inside, 3.6 cm', [['none', 'None'], ['bone', 'Bone'], ['lung', 'Lung'], ['I', 'Iodine 3 %'], ['adipose', 'Fat']])),
        ui.group('Detector', ui.slider('gap', 'Air gap', 0, 40, 1, { unit: 'cm' }), ui.seg('grid', 'Grid ratio', [[0, 'None'], [8, '8:1'], [12, '12:1'], [16, '16:1']]), ui.seg('show', 'Show', [['both', 'All'], ['primary', 'Primary'], ['scatter', 'Scatter']])), ui.group('Counting', ui.slider('n', 'Photons sent', 1e3, 3e7, 1e3, { log: true, fmt: v => sig(Math.round(v)) }), ui.button('Send again', () => { S.run++; }, { small: true })),
        ui.group('Counted', ui.read(() => { if (!A) return [['Status', 'counting']]; const k = A.cnt, a = k.photo + k.compton + k.coherent; return [['Straight through', fmt(100 * k.primary / tot, 2) + ' %'], ['Scatter to primary', fmt(m.spr, 2)], ['Photoelectric events', fmt(100 * k.photo / a) + ' %'], ['Compton', fmt(100 * k.compton / a) + ' %'], ['Coherent', fmt(100 * k.coherent / a) + ' %'], ['Energy absorbed', fmt(100 * k.absorbed / k.inE) + ' %'], ...(S.ins === 'none' ? [] : [['Ball contrast, primary', fmt(100 * m.c0) + ' %'], ['Ball contrast, seen', fmt(100 * m.c1) + ' %']])]; })), ui.group('Chart', ui.seg('plot', null, [['mu', 'Attenuation'], ['depth', 'Depth'], ['angle', 'Angles'], ['spec', 'Spectrum']])));
      return { update(d) { if (d.first || ['thick', 'half', 'gap', 'ins'].some(k => d.has(k))) geometry(); if (d.first || ['mat', 'thick', 'mode', 'E', 'kVp', 'n', 'ins', 'half', 'gap', 'run'].some(k => d.has(k))) { chart(); start(); } else paint(); }, values: () => { const T = mc.table(S.mat), e = Math.round(mean()) * 4, mu = T[e]; return { mu: sig(mu) + ' per cm', hvl: fmt(Math.LN2 / mu, 1) + ' cm', left: fmt(100 * Math.exp(-mu * S.thick), 2) + ' %', pe: fmt(100 * T[e + 3] / mu) + ' %', spr: A ? fmt(m.spr, 2) : '…', c0: A ? fmt(100 * m.c0) + ' %' : '…', c1: A ? fmt(100 * m.c1) + ' %' : '…', csf: A ? fmt(1 / (1 + m.sprg), 2) : '…', bucky: fmt(1 / ((m.g ? m.g.Tp : 1) + (m.spr || 0) * (m.g ? m.g.Ts : 1)) * (1 + (m.spr || 0)), 1), sprn: m.spr || 0, sprg: m.sprg || 0 }; } };
    },
  });
  const R = String.raw;
  App.text.photons = {
    read: R`
## Four things a photon can do
| Event | What happens | Depends on | In the image |
| Nothing | Reaches the detector on a straight line | | The picture itself |
| Photoelectric | Photon disappears, an inner electron is thrown out | About Z³ / E³ and density | Contrast, and dose |
| Compton | Bounces off an outer electron, keeps most of its energy | Electron density, falls slowly with E | Fog (scatter), and dose |
| Coherent | Changes direction only | Low energies, a few per cent | Slight blur |
Watch the tracks: [[water at 80 kVp|mat=water;kVp=80;mode=beam]] is mostly orange, because in soft tissue Compton scatter dominates above about 26 keV. [[Bone|mat=bone;thick=6]] turns yellow: photoelectric wins there up to about 45 keV.

## Contrast comes from differences in attenuation
- Bone differs from soft tissue in Z and density, so its contrast is high at low energy and fades as kVp rises.
- Soft tissues differ from each other mainly in density, so their contrast is always small.
- Iodine and barium have K edges at 33.2 and 37.4 keV. Just above the edge they stop far more photons. This is why angiography uses 65 to 80 kVp: many photons sit just above 33 keV. [[Look at the edge|mat=I;plot=mu]].

## Scatter is the main enemy of contrast
Behind an abdomen most photons reaching the film have been scattered. They carry no information about where they came from. [[Send a wide beam through 25 cm|mat=water;thick=25;half=14;grid=0;ins=bone]] and compare *primary* with *seen* contrast. Four remedies:
1. **Collimate.** [[Make the field small|half=4]]. Less tissue lit, less scatter, less dose. Always the first choice.
2. **Grid.** [[Add a 12:1 grid|half=14;grid=12]]. Lead strips stop slanted photons. Costs 3 to 6 times the dose (Bucky factor).
3. **Air gap.** [[Move the detector 30 cm away|grid=0;gap=30]]. Scatter spreads out and misses. Adds magnification, so use a long distance.
4. **Compression.** Thinner tissue, less scatter and less dose. The basis of mammography.

## Noise is counting
Photons arrive at random. If 10 000 land on a pixel the count varies by 100, that is 1 %. If 100 land, it varies by 10 %. [[Send 5 000|n=5000]], then [[ten million|n=10000000]]. Four times the dose halves the noise.
! A digital image that looks grainy was underexposed. A digital image that looks perfect may have been overexposed: the picture alone does not warn you.`,
    physics: R`
## Attenuation
$$ I = I_0\,e^{-\mu x} \qquad \mu = \rho\,\left(\frac{\mu}{\rho}\right) \qquad HVL = \frac{0.693}{\mu} $$
= Coefficient of this slab at the mean energy | mu
= Half-value layer of the slab | hvl
= Left after the whole slab, by the formula | left
= Share of photoelectric absorption | pe

## Photoelectric effect
$$ \frac{\tau}{\rho} \propto \frac{Z^{3}}{E^{3}} $$
The exponent on Z is between 3 and 4 (quoted as Z³ per gram). It jumps at each shell's binding energy. The vacancy gives a characteristic photon or an Auger electron. In tissue both are absorbed on the spot.

## Compton scatter
Energy after a deflection by angle θ:
$$ E' = \frac{E}{1 + \frac{E}{511}(1 - \cos\theta)} $$
A 60 keV photon turned right round keeps 49 keV, so scatter is hard to remove by energy. Angles follow the Klein-Nishina formula, with fewer small angles than for free electrons because the electrons are bound. [[See the angles|plot=angle]].

## What scatter does to contrast
$$ C_{seen} = \frac{C_{primary}}{1 + S/P} $$
= Scatter to primary ratio behind the slab | spr
= Contrast with primary photons only | c0
= Contrast with scatter | c1
= Factor by which contrast drops | csf

## Grids
$$ \text{ratio} = \frac{h}{D} \qquad \text{Bucky factor} = \frac{\text{all photons in}}{\text{all photons out}} $$
= Bucky factor of the chosen grid here | bucky
Cut-off errors: off-centre (even loss over the film), wrong distance (dark in the middle, light at both edges), upside down (only a central band), tilted (even loss).

## How this simulation works
Each photon is followed with NIST XCOM cross-sections. The free path is drawn from
$$ s = -\frac{\ln(1 - u)}{\mu_{max}} $$
and a collision is accepted with probability μ/μ_max (Woodcock tracking), so one routine handles any shape. Direction after a collision is sampled from the Klein-Nishina or coherent distribution. Fluorescence and electron transport are ignored: secondary electrons travel less than 0.2 mm here.`,
    build: R`
## A Monte Carlo photon tracker
This is the whole idea. The version on this page adds coherent scatter, a tube spectrum and an insert, and runs on every processor core at once.
${'```'}python
import numpy as np
rng = np.random.default_rng(1)

def track(E, thick, mu_tot, mu_compton):
    """returns 'primary', 'scatter' or 'absorbed'"""
    z, w, hits = 0.0, 1.0, 0            # depth, direction cosine
    while True:
        z += w * -np.log(rng.random()) / mu_tot(E)
        if z > thick:  return 'scatter' if hits else 'primary'
        if z < 0:      return 'back'
        if rng.random() > mu_compton(E) / mu_tot(E):
            return 'absorbed'
        # Klein-Nishina by rejection
        a = E / 511
        while True:
            c = 2 * rng.random() - 1
            p = 1 / (1 + a * (1 - c))
            if rng.random() < p * p * (p + 1 / p - 1 + c * c) / 2:
                break
        E *= p
        s, phi = np.sqrt(1 - c * c), 2 * np.pi * rng.random()
        w = w * c - np.sqrt(max(0, 1 - w * w)) * s * np.cos(phi)
        hits += 1
${'```'}
## Where this is used in practice
- **Dose calculation:** organ dose tables for CT and radiography come from Monte Carlo runs in computational phantoms.
- **Scatter correction:** flat-panel CT and grid-less chest systems estimate scatter from a fast model and subtract it. On the console it may be called a *virtual grid*.
- **Training data for AI:** simulated pairs of noisy and clean images.
- Standard packages: GEANT4 / GATE, EGSnrc, PENELOPE, MCNP, and MC-GPU for graphics cards.

## Testing a simulator
A simulator is only useful once it agrees with something known. This one was checked against the formula for primary transmission (0.1273 simulated, 0.1276 calculated for 10 cm of water at 60 keV) and against published scatter fractions. Do the same with any model you train or write: find the case with a known answer first.
Good habits: fix the random seed, report the statistical error, and split the work so that each worker has its own random stream.`,
    try: [['Bring the scatter-to-primary ratio below 1 behind at least 20 cm of tissue without a grid', (S, v) => S.thick >= 20 && S.grid === 0 && v.sprn > 0 && v.sprn < 1], ['Now get there with a grid and a full 24 cm field', (S, v) => S.thick >= 20 && S.half >= 12 && S.grid > 0 && v.sprg > 0 && v.sprg < 1], ['Find the K edge of iodine on the attenuation chart', S => S.mat === 'I' && S.plot === 'mu'], ['Make noise hide the bone ball, then bring it back', (() => { let low = false; return S => { if (S.n <= 4000) low = true; return low && S.n >= 1e6; }; })()]],
  };
})();
