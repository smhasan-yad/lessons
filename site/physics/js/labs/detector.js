// Detectors: how a photon becomes a number, MTF, noise, DQE, sampling.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig } = App, { xray: X, clamp, jobs: J } = IL, NAMES = { csi: 'Flat panel, CsI needles', gos: 'Flat panel, powder', se: 'Flat panel, selenium', cr: 'CR plate', film: 'Film-screen' }, A = 100, M = 7;
  App.station({
    id: 'detector', title: 'Detectors and image quality', find: 'MTF DQE NPS line pairs aliasing Nyquist CsI selenium CR flat panel pixel binning contrast detail characteristic curve',
    lede: 'A detector is judged by three questions: how sharp, how noisy, and how much of the information that arrived does it keep?',
    state: { det: 'csi', bin: 3, dose: 2.5, focal: 0, plot: 'dqe', labels: false, noise: true, freq: 2 },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.1fr "c b" 1fr / minmax(0,1fr) minmax(0,1.12fr)');
      const sc = c.scene('a', { eye: [930, -1330, 980], at: [0, 20, 130], min: 300, max: 4200, plate: true, hint: '', tick }), film = c.film('b', { cap: 'Test object, 5 × 5 cm', fmt: v => fmt(v, 2) }), ch = c.chart('c', { cap: 'DQE' });
      const root = new T3.Group(); sc.add(root); let top = 200, layer = null, store = new Float32Array(M * M), read = -1; const px = new T3.InstancedMesh(new T3.BoxGeometry(A * .78, A * .78, 8), new T3.MeshStandardMaterial({ roughness: .5, metalness: .1 }), M * M), glassP = Sh.box(M * A + 60, M * A + 60, 14, 'glass', [0, 0, -34]), m4 = new T3.Matrix4(), col = new T3.Color(); root.add(px, glassP);
      const gate = Sh.group(...Array.from({ length: M }, (_, i) => Sh.box(M * A + 110, 5, 5, 'copper', [10, (i - 3) * A + 44, -18]))), data = Sh.group(...Array.from({ length: M }, (_, i) => Sh.box(5, M * A + 110, 5, 'blue', [(i - 3) * A + 44, 10, -24]))), amps = Sh.group(...Array.from({ length: M }, (_, i) => Sh.slab(46, 60, 18, 5, 'dark', [(i - 3) * A + 44, M * A / 2 + 90, -24]))), line = Sh.box(M * A + 100, 14, 9, App.mat('orange', { emissive: 0xffa030, emissiveIntensity: .9 })); root.add(gate, data, amps, line); line.visible = false;
      for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { m4.makeTranslation((i - 3) * A, (j - 3) * A, 0); px.setMatrixAt(j * M + i, m4); }
      const NP = 1500, pos = new Float32Array(NP * 3).fill(1e6), cc = new Float32Array(NP * 3), life = new Float32Array(NP), from = new Float32Array(NP * 3), to = new Float32Array(NP * 3), dur = new Float32Array(NP), kind = new Uint8Array(NP); let head = 0; const pg = new T3.BufferGeometry(); pg.setAttribute('position', new T3.BufferAttribute(pos, 3)); pg.setAttribute('color', new T3.BufferAttribute(cc, 3)); const pts = new T3.Points(pg, new T3.PointsMaterial({ size: 9, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, blending: T3.AdditiveBlending })); pts.frustumCulled = false; pts.renderOrder = 9; root.add(pts);
      const spawn = (a, b, d, k, rgb) => { const i = head; head = (head + 1) % NP; from.set(a, i * 3); to.set(b, i * 3); dur[i] = d; life[i] = 0; kind[i] = k; cc.set(rgb, i * 3); return i; };
      function build() {
        if (layer) { root.remove(layer); layer.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } const W = M * A; sc.clearTags(); if (S.det === 'csi') { const G = new T3.CylinderGeometry(11, 12, 1, 6), m = App.ghost('#9fd8c2', { base: .1, rim: .4, pow: 1.6 }), P = []; for (let y = -W / 2 + 14; y < W / 2; y += 25) for (let x = -W / 2 + 14 + (Math.round(y / 25) & 1) * 12; x < W / 2; x += 25) P.push([x, y]); layer = new T3.InstancedMesh(G, m, P.length); const q = new T3.Quaternion().setFromAxisAngle(new T3.Vector3(1, 0, 0), Math.PI / 2); P.forEach(([x, y], i) => { const h = 330 + 14 * Math.sin(x * 3.1 + y * 1.7); m4.compose(new T3.Vector3(x, y, 14 + h / 2), q, new T3.Vector3(1, h, 1)); layer.setMatrixAt(i, m4); }); top = 340; }
        else { const thick = S.det === 'se' ? 300 : S.det === 'gos' ? 230 : 150, c0 = { gos: '#cfe0c8', se: '#c79be0', cr: '#a7c4ee', film: '#d8dcc8' }[S.det]; layer = new T3.Group(); layer.add(Sh.box(W, W, thick, App.ghost(c0, { base: .1, rim: .35 }), [0, 0, 14 + thick / 2])); if (S.det !== 'se') { const r = IL.rng(3), im = new T3.InstancedMesh(new T3.IcosahedronGeometry(1, 0), App.ghost(c0, { base: .12, rim: .5 }), 420); for (let i = 0; i < 420; i++) { m4.makeScale(...[0, 0, 0].map(() => 9 + 9 * r())); m4.setPosition((r() - .5) * W, (r() - .5) * W, 20 + r() * (thick - 12)); im.setMatrixAt(i, m4); } layer.add(im); } else layer.add(Sh.box(W, W, 5, App.mat('copper', { opacity: .5, transparent: true }), [0, 0, 14 + thick + 3])); top = 14 + thick; } root.add(layer);
        const flat = S.det !== 'cr' && S.det !== 'film'; gate.visible = data.visible = amps.visible = flat; px.visible = flat; glassP.visible = true; store.fill(0); life.fill(9); dur.fill(0); pos.fill(1e6);
        sc.tag({ csi: 'Caesium iodide needles', gos: 'Phosphor powder', se: 'Amorphous selenium', cr: 'Storage phosphor', film: 'Screen phosphor' }[S.det], [-W / 2, 0, top * .75]); if (S.det === 'se') sc.tag('Electrode, several kV', [W / 2, 0, top]); if (flat) { sc.tag(S.det === 'se' ? 'Charge collector and switch' : 'Photodiode and switch', [W / 2 - 60, -W / 2, 0]); sc.tag('Gate line', [-W / 2 - 40, -A, -18]); sc.tag('Data line', [-A, W / 2 + 30, -24]); sc.tag('Amplifier', [A * 2, W / 2 + 90, -24]); } else sc.tag(S.det === 'cr' ? 'Trapped charge, read by a laser' : 'Film emulsion', [W / 2 - 40, -W / 2, 4]); sc.invalidate();
      }
      let clock = 0, scan = 0, rows = 0; const g = IL.gaussian(IL.rng(8)), rnd = IL.rng(12);
      function tick(t, dt) {
        const W = M * A; clock += dt; scan += dt; if (clock > .33 && read < 0) { clock = 0; const x = (rnd() - .5) * W * .9, y = (rnd() - .5) * W * .9, z = Math.max(24, top - 10 + Math.log(1 - rnd() * .92) * top * .42); spawn([x, y, top + 420], [x, y, z], .3, 1, [1, .85, .35]); }
        for (let i = 0; i < NP; i++) { if (!dur[i]) continue; life[i] += dt; const u = Math.min(1, life[i] / dur[i]), e = kind[i] === 2 ? 1 - (1 - u) ** 2 : u; for (let k = 0; k < 3; k++) pos[i * 3 + k] = from[i * 3 + k] + (to[i * 3 + k] - from[i * 3 + k]) * e; if (u >= 1) { const [x, y, z] = [to[i * 3], to[i * 3 + 1], to[i * 3 + 2]], kd = kind[i]; dur[i] = 0; pos[i * 3] = 1e6; if (kd === 1) burst(x, y, z); else if (kd === 2) { const a = Math.floor(x / A + M / 2), b = Math.floor(y / A + M / 2); if (a >= 0 && b >= 0 && a < M && b < M) store[b * M + a] += 1; } } }
        if (scan > 6 && read < 0 && S.det !== 'cr' && S.det !== 'film') { read = 0; rows = 0; } if (read >= 0) { rows += dt; line.visible = true; line.position.set(10, (read - 3) * A + 44, -18); if (rows > .24) { rows = 0; for (let i = 0; i < M; i++) { if (store[read * M + i] > 4) spawn([(i - 3) * A + 44, (read - 3) * A + 44, -24], [(i - 3) * A + 44, W / 2 + 90, -24], .22, 3, [.4, .75, 1]); store[read * M + i] = 0; } if (++read >= M) { read = -1; scan = 0; line.visible = false; } } } else line.visible = false;
        for (let i = 0; i < M * M; i++) { const v = clamp(store[i] / 70, 0, 1); col.setRGB(.05 + .5 * v, .09 + .8 * v, .14 + .45 * v); px.setColorAt(i, col); } px.instanceColor.needsUpdate = true; pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true; return !App.still.matches;
      }
      function burst(x, y, z) { const d = S.det, sp = d === 'csi' ? 7 : d === 'se' ? 3 : z * .62 + 14, rgb = d === 'se' ? [.45, .7, 1] : d === 'cr' ? [.45, .55, 1] : [.4, 1, .55]; for (let i = 0; i < 34; i++) { const tx = x + g() * sp, ty = y + g() * sp, t = .45 + rnd() * .4; spawn([x + g() * 3, y + g() * 3, z], [tx, ty, 6], d === 'csi' || d === 'se' ? t : t * 1.3, d === 'cr' || d === 'film' ? 3 : 2, rgb); if (d === 'se' && i % 2) spawn([x, y, z], [x + g() * 3, y + g() * 3, top], t, 3, [1, .55, .5]); } }
      const D = () => X.DETECTORS[S.det], pitch = () => S.bin * 50 / 1024, nyq = () => .5 / pitch(), q = () => S.dose * 30174, view = () => Object.assign({}, D(), { pitch: pitch() });
      const mtf = (det, f) => { const p = det.pitch * f, s = p < 1e-6 ? 1 : Math.abs(Math.sin(Math.PI * p) / (Math.PI * p)); return s / (1 + (f / det.h50) ** 2); };
      const go = c.live(async () => { const r = await c.run('jobs.phantomDR', { det: D(), bin: S.bin, dose: S.dose, focal: S.focal, noise: S.noise, film: S.det === 'film', seed: 4 }); film.set({ a: r.img, w: r.n, h: r.n, mm: r.px, wc: S.det === 'film' ? .5 : .86, ww: S.det === 'film' ? .9 : S.dose < .3 ? 1 : .5, map: 'inv', key: 'p' + (S.det === 'film'), sharp: true }); film.corner('tr', `${fmt(r.px * 1000)} µm pixels`).corner('bl', `${sig(S.dose)} µGy`); mark(); });
      function mark() { if (!S.labels) { film.marks([]); return; } const im = film.im; if (!im) return; const k = im.w / 50, L = J.BARS.map((f, i) => ({ line: [], text: '' })); film.marks([...J.BARS.map((f, i) => ({ line: [[(2 + (i % 4) * 7) * k, (10.2 + (i / 4 | 0) * 9) * k], [(7.4 + (i % 4) * 7) * k, (10.2 + (i / 4 | 0) * 9) * k]], text: String(f), at: [(3.4 + (i % 4) * 7) * k, (11 + (i / 4 | 0) * 9) * k], exact: true, thin: true })), ...J.DISC.c.map((v, i) => ({ line: [[.6 * k, (25.5 + i * 5.2) * k], [1.3 * k, (25.5 + i * 5.2) * k]], text: fmt(v * 100, 1) + ' %', at: [.6 * k, (23.6 + i * 5.2) * k], exact: true, thin: true }))]); }
      function chart() {
        const F = []; for (let f = 0; f <= 6; f += .05) F.push(f); const L = Object.keys(NAMES), hue = { csi: 'var(--c0)', gos: 'var(--c1)', se: 'var(--c3)', cr: 'var(--c2)', film: 'var(--c5)' }, me = view();
        if (S.plot === 'curve') { const E = []; for (let e = -2; e <= 2.01; e += .05) E.push(10 ** e); ch.caption('Response to dose'); ch.set({ x: { label: 'Detector dose (µGy)', min: .01, max: 100, log: true, unit: 'µGy', name: 'Dose' }, y: { label: 'Film density', min: 0, max: 3.5 }, series: [{ name: 'Film', color: 'var(--c5)', pts: E.map(e => [e, X.filmOD(e)]) }, { name: 'Digital, scaled', color: 'var(--c0)', pts: E.map(e => [e, clamp(1.65 + Math.log10(e / 2.5) * .8, 0, 3.4)]) }], marks: [{ x: S.dose, text: 'now' }] }); return; }
        const same = S.plot === 'mtf' ? d => f => mtf(d, f) : d => f => X.dqe(d, f, q()); ch.caption(S.plot === 'mtf' ? 'Sharpness: MTF' : 'Efficiency: DQE', S.plot === 'mtf' ? 'pixel aperture included' : `at ${sig(S.dose)} µGy`);
        ch.set({ x: { label: 'Spatial frequency (line pairs per mm)', min: 0, max: 6, unit: 'lp/mm', name: 'Frequency' }, y: { label: S.plot === 'mtf' ? 'MTF' : 'DQE', min: 0, max: S.plot === 'mtf' ? 1 : .9 }, series: [S.det, ...L.filter(k => k !== S.det && k !== 'film')].slice(0, 4).map((k, i) => { const d = i ? X.DETECTORS[k] : me, f = same(d); return { name: NAMES[k].replace('Flat panel, ', ''), color: hue[k], pts: F.map(x => [x, f(x)]), width: i ? 1.4 : 2.6, dash: i ? '4 4' : null }; }), marks: [{ x: nyq(), text: 'Nyquist' }] });
      }
      c.console(ui.group('Detector', ui.select('det', 'Type', Object.entries(NAMES)), ui.seg('bin', 'Pixel size', [[2, '98 µm'], [3, '146 µm'], [4, '195 µm'], [6, '293 µm'], [8, '391 µm']])), ui.group('Exposure', ui.slider('dose', 'Detector dose', .05, 40, .05, { unit: 'µGy', log: true }), ui.slider('focal', 'Focal spot blur', 0, 1, .05, { unit: 'mm' }), ui.toggle('noise', 'Noise'), ui.toggle('labels', 'Label the test object')), ui.group('Chart', ui.seg('plot', null, [['dqe', 'DQE'], ['mtf', 'MTF'], ['curve', 'Response']])),
        ui.group('Measured by formula', ui.read(() => { const d = view(); let f10 = 0; while (f10 < 12 && mtf(d, f10) > .1) f10 += .02; return [['Pixel pitch', fmt(pitch() * 1000) + ' µm'], ['Nyquist limit', fmt(nyq(), 2) + ' lp/mm'], ['MTF falls to 10 %', fmt(f10, 1) + ' lp/mm'], ['Photons per pixel', sig(q() * pitch() ** 2)], ['Absorbed', fmt(100 * X.absorb(D(), 55)) + ' %'], ['DQE at 0', fmt(100 * X.dqe(d, 0, q())) + ' %'], [`DQE at ${S.freq} lp/mm`, fmt(100 * X.dqe(d, S.freq, q())) + ' %'], ['Noise per pixel', fmt(100 / Math.sqrt(q() * pitch() ** 2 * X.absorb(D(), 55) * d.swank), 1) + ' %']]; })));
      return { update(d) { if (d.first || d.has('det')) build(); if (d.first || ['det', 'bin', 'dose', 'focal', 'noise'].some(k => d.has(k))) go(); if (d.has('labels') && !d.first) mark(); chart(); }, values: () => ({ ny: fmt(nyq(), 2) + ' lp/mm', n: sig(q() * pitch() ** 2), noise: fmt(100 / Math.sqrt(q() * pitch() ** 2 * X.absorb(D(), 55) * D().swank), 2) + ' %', eta: fmt(100 * X.absorb(D(), 55)) + ' %', nyq: nyq(), dqe0: X.dqe(view(), 0, q()) }) };
    },
  });
  const R = String.raw;
  App.text.detector = {
    read: R`
## Two routes from photon to number
- **Indirect.** Photon, light, charge. [[Caesium iodide|det=csi]] grows as needles that guide light like glass fibres, so the layer can be thick without much blur. In a [[powder screen|det=gos]] light spreads sideways.
- **Direct.** Photon, charge. In [[selenium|det=se]] a strong field pulls the charge straight down. Very sharp, but it absorbs poorly above 50 keV, so it is used for mammography.
- **Storage.** A [[CR plate|det=cr]] keeps the energy in traps until a red laser releases it as blue light. Read it within hours: the image fades by about a quarter in 8 hours.

## Three measures
| Measure | Question it answers | Better when |
| {{MTF}} | How much contrast is left at a given fineness? | Close to 1 up to high frequency |
| {{NPS}} | How is the noise spread over coarse and fine? | Low |
| {{DQE}} | What share of the arriving information is kept? | Close to 1 |
DQE is the most useful single number, because it includes sharpness and noise together. A panel with twice the DQE gives the same picture at half the dose. [[Compare the types|plot=dqe]].

## Read the test object
Switch the [[labels on|labels=true]].
- **Bars.** The finest group you can separate is the limiting resolution. [[Bin the pixels to 391 µm|bin=8]]: groups above 1.3 lp/mm do not just vanish, they come back as false, coarser bars. This is {{aliasing}}.
- **Discs.** Each row halves the contrast, each column the size. Large faint discs are lost to noise, small ones to blur. [[Lower the dose to 0.2 µGy|bin=3;dose=0.2]], then [[raise it to 20|dose=20]].

## Film for comparison
Film has a fixed response curve: too little and it is white, too much and it is black. [[See the curves|plot=curve;det=film]]. Digital panels respond in proportion to dose over a range of more than 10 000 to 1. This latitude separates **taking** the picture from **showing** it, and it allows dose creep.`,
    physics: R`
## Sampling
$$ f_{Nyquist} = \frac{1}{2\,\Delta x} $$
= Nyquist limit now | ny
Detail finer than this is recorded at a false frequency, mirrored about the limit: 3 lp/mm sampled at 5 per mm appears as 2 lp/mm.

## Modulation transfer
$$ MTF(f) = \left|\mathcal{F}\{LSF(x)\}\right| \qquad MTF_{total} = MTF_{focus}\cdot MTF_{layer}\cdot MTF_{pixel} $$
The pixel alone gives |sin(πfΔx) / (πfΔx)|, which is still 0.64 at the Nyquist limit. MTFs multiply, so the worst part of the chain sets the result.

## Counting noise
$$ \sigma = \sqrt{N} \qquad SNR = \sqrt{N} \qquad \frac{\sigma}{N} = \frac{1}{\sqrt{N}} $$
= Photons reaching one pixel | n
= Noise after absorption | noise

## Detective quantum efficiency
$$ DQE(f) = \frac{SNR^2_{out}(f)}{SNR^2_{in}(f)} = \frac{MTF^2(f)}{q\; NNPS(f)} $$
= Share of photons absorbed at 55 keV | eta
DQE can never exceed this share. At very low dose the electronic noise is no longer small beside the photon noise, and DQE falls: [[0.05 µGy|dose=0.05;plot=dqe]].

## The Rose criterion
A disc is reliably seen when
$$ C\,\sqrt{N_{area}} \geq 3 \;\text{to}\; 5 $$
Halve the contrast and you need four times the dose, or twice the diameter.`,
    build: R`
## Measure the MTF of any system
You need one sharp, slightly tilted edge. The tilt gives you samples between the pixels.
${'```'}python
import numpy as np

def mtf_slanted_edge(img, px, angle_deg, over=4):
    a = np.radians(angle_deg)
    y, x = np.indices(img.shape)
    d = (x - img.shape[1] / 2) * np.cos(a) + (y - img.shape[0] / 2) * np.sin(a)
    b = np.round(d * over).astype(int); b -= b.min()
    esf = np.bincount(b.ravel(), img.ravel()) / np.maximum(np.bincount(b.ravel()), 1)
    lsf = np.gradient(esf) * np.hanning(esf.size)
    m = np.abs(np.fft.rfft(lsf))
    return np.fft.rfftfreq(esf.size, px / over), m / m[0]

def nnps(flat, px, n=128):
    r = [flat[j:j+n, i:i+n] for j in range(0, flat.shape[0]-n+1, n//2)
                            for i in range(0, flat.shape[1]-n+1, n//2)]
    r = [(p - p.mean()) / p.mean() for p in r]
    return px * px / n**2 * np.mean([np.abs(np.fft.fft2(p))**2 for p in r], axis=0)

# q: photons per mm2, about 30 174 per uGy for the RQA5 beam
# dqe = mtf**2 / (q * nnps_radial)
${'```'}
These two functions are the core of acceptance testing (IEC 62220-1). The same edge method measures CT, a phone camera, or a neural network that claims to sharpen images. Try it live in the code lab.

## Things that surprise software people
- Raw panel values are not calibrated. Each pixel has its own offset and gain, and offsets drift with temperature. Panels take dark frames between exposures.
- **Lag and ghosting:** some charge stays trapped and appears in the next frame. It matters in fluoroscopy and in cone-beam CT.
- Resampling in a viewer changes the MTF again. Bilinear zoom blurs, nearest neighbour aliases. Measurements should run on the stored pixels, never on the screen.
- **Super-resolution** by a network adds plausible detail, not measured detail. The DQE of the detector is still the upper limit of what was known.`,
    try: [['Make the bars reappear with the wrong spacing', S => S.bin >= 6], ['Find the lowest dose at which the 5 % row is still visible, below 1 µGy', S => S.dose < 1 && S.dose >= .1 && S.noise], ['Pick the detector with the best MTF', S => S.det === 'se' && S.plot === 'mtf'], ['Show why film needs an exact exposure', S => S.det === 'film' && S.plot === 'curve']],
  };
})();
