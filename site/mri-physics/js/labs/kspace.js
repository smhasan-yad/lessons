// k-space: what each sample does, partial sampling, trajectories, parallel imaging.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig, pen } = App, { mr, clamp, TAU, rng } = IL, N = 128;
  App.station({
    id: 'kspace', title: 'k-space', find: 'k-space Fourier transform centre periphery contrast resolution partial Fourier zero filling parallel imaging SENSE GRAPPA g-factor compressed sensing radial spiral propeller EPI undersampling aliasing',
    lede: 'MRI never takes a picture. It collects waves. Paint in the raw data, leave things out, change the path, and watch what the picture loses.',
    state: { mode: 'sample', kind: 'cartesian', frac: 1, keep: 'all', size: 30, R: 1, coils: 8, pf: 1, noise: .4, shots: 48, brush: 5, tool: 'look', kx: 6, ky: 3, off: 0, play: false, clear: 0, proto: 't2', hann: false, under: 'regular', first: 'top', homo: true },
    build(c) {
      const { S, ui } = c; c.layout('"a b c" 1fr "a b d" 1fr / minmax(0,1.32fr) minmax(0,1.32fr) minmax(0,1fr)'); const kf = c.film('a', { cap: 'Raw data (k-space)', window: false, onPick: touch }), im = c.film('b', { cap: 'Picture', window: false }), wv = c.film('c', { cap: 'One sample, one wave', window: false }), d4 = c.film('d', { cap: 'What is missing', window: false });
      let src = null, K = null, kc = null, mask = new Uint8Array(N * N).fill(1), hand = null, full = null, order = null, hi = 1; const zone = (i, j) => { const x = i - N / 2, y = j - N / 2, r = Math.hypot(x, y), q = S.size / 100 * N / 2; return S.keep === 'all' ? true : S.keep === 'centre' ? r <= q : r > q; };
      async function load() { im.busy(.4); const p = App.MRP[S.proto], r = await App.sim.mrScan(c, { plane: 'ax', at: 1672, fov: 230, cy: 4, seq: { ...p, B0: 3 }, noise: 0, wantK: true, findings: ['tumour'], nx: N, ny: N, rec: { hann: false } }); if (!c.alive) return; K = r.k; const f = mr.recon(K, { out: N }); src = f; hi = App.sim.mrWindow(f, .985).ww; full = f; im.busy(null); go(); }
      function build() {
        const L = S.R, r = rng(7); order = []; for (let j = 0; j < N; j++) { const a = Math.abs(j - N / 2); let on = 1; if (S.pf < 1 && j < N * (1 - S.pf)) on = 0; if (S.mode === 'sample' && L > 1) { if (S.under === 'random') on = on && (a < 8 || r() < 1 / L * 1.1 / (1 + a / 90)) ? 1 : 0; else on = on && j % L === 0 ? 1 : 0; } for (let i = 0; i < N; i++) { const p = j * N + i; mask[p] = on && zone(i, j) && (!hand || !hand[p]) ? 1 : 0; } }
        const m = Math.round(S.frac * N); if (m < N) { const seq = [...Array(N).keys()].sort((a, b) => S.first === 'centre' ? Math.abs(a - N / 2) - Math.abs(b - N / 2) : a - b); for (let q = m; q < N; q++) mask.fill(0, seq[q] * N, (seq[q] + 1) * N); }
      }
      let noiseK = null; const noisy = () => { if (!noiseK || noiseK.s !== S.noise) { const g = IL.gaussian(rng(11)), a = new Float32Array(N * N * 2); for (let i = 0; i < a.length; i++) a[i] = g() * S.noise * .02; noiseK = { a, s: S.noise }; } return noiseK.a; };
      const go = c.live(async (draft, stale) => {
        if (!K) return; build(); const nz = noisy(), re = new Float32Array(N * N), iM = new Float32Array(N * N); for (let i = 0; i < N * N; i++) { re[i] = K.re[i] + nz[i * 2]; iM[i] = K.im[i] + nz[i * 2 + 1]; }
        let pic, traj = null, extra = null, st = ''; if (S.mode === 'path' && S.kind !== 'cartesian') { const o = { kind: S.kind, n: N, img: full, shots: S.kind === 'epi' ? 1 : S.shots, golden: false, offres: S.off, noise: S.noise * .03, withPath: true }, r = await c.run('mr.gridRecon', { ...o, upTo: S.frac < 1 ? Math.round(S.frac * mr.trajectory(S.kind, N, o).kx.length) : undefined }); if (stale()) return; pic = r.img; traj = r.tr; }
        else if (S.mode === 'sense') { const r = await c.run('jobs.sense', { img: full, n: N, R: S.R, nc: S.coils, noise: S.noise * .02 }); if (stale()) return; pic = r.img; extra = r; }
        else pic = mr.recon({ re, im: iM, nx: N, ny: N }, { out: N, mask, homodyne: S.pf < 1 && S.homo, hann: S.hann });
        im.set({ a: pic, w: N, h: N, mm: 230 / N, wc: hi / 2, ww: hi, key: 'p', win: false, fmt: v => fmt(v * 1000) }); im.corner('tl', 'R'); im.caption(S.mode === 'sense' ? 'Unfolded picture' : 'Picture', S.mode === 'path' && S.kind !== 'cartesian' ? `${fmt(traj.kx.length)} samples in ${traj.shots} ${traj.shots === 1 ? "shot" : "shots"}` : '');
        const lg = new Float32Array(N * N); let mx = 0; for (let i = 0; i < N * N; i++) { const v = Math.log(1 + 400 * Math.hypot(re[i], iM[i])); mx = Math.max(mx, v); lg[i] = v; } const ov = new Uint8ClampedArray(N * N * 4); if (S.mode !== 'path') for (let i = 0; i < N * N; i++) if (!(S.mode === 'sense' ? (i / N | 0) % S.R === 0 : mask[i])) ov.set([10, 20, 34, 225], i * 4); kf.set({ a: lg, w: N, h: N, wc: mx * .52, ww: mx * .9, key: 'k', win: false, over: { a: ov }, fmt: (v, x, y, i, j) => `kx ${i - N / 2}, ky ${N / 2 - j}` });
        if (S.mode === 'path' && S.kind !== 'cartesian' && traj) { const L = [], n = Math.min(traj.kx.length, S.frac < 1 ? Math.round(S.frac * traj.kx.length) : 1e9), per = traj.per, step = Math.max(1, Math.round(per / 400)); for (let s = 0; s * per < n; s += Math.max(1, Math.round(traj.shots / 40))) { const p = []; for (let i = s * per; i < Math.min(n, (s + 1) * per); i += step) p.push([traj.kx[i] + N / 2, traj.ky[i] + N / 2]); if (p.length > 1) L.push({ line: p, exact: true, thin: true, color: s ? 'rgba(152,128,238,.75)' : '#ffe14d' }); } kf.marks(L); } else kf.marks(S.mode === 'sample' ? [{ ring: [S.kx + N / 2 + .5, N / 2 - S.ky + .5, 2.6, 2.6], exact: true }] : []);
        if (S.mode === 'sense') { d4.set({ a: extra.g, w: N, h: N, wc: 1.6, ww: 1.8, map: 'hot', key: 'g', win: false, dec: 2 }); d4.caption('Noise amplification (g-factor)', '1 is ideal'); wv.set({ a: extra.alias, w: N, h: extra.alias.length / N, mm: [1, 1], wc: hi / 2 * 1.3, ww: hi * 1.6, key: 'al' + S.R, win: false }); wv.caption('Folded picture of one coil', `1 of ${S.R} lines measured`); let g = 0, n = 0; for (let i = 0; i < N * N; i++) if (full[i] > .06) { g += extra.g[i]; n++; } D.g = g / n; }
        else { const df = new Float32Array(N * N); let e = 0, t = 0; for (let i = 0; i < N * N; i++) { df[i] = pic[i] - full[i]; e += df[i] ** 2; t += full[i] ** 2; } D.err = Math.sqrt(e / t); d4.set({ a: df, w: N, h: N, wc: 0, ww: hi * .8, map: 'diff', key: 'd', win: false, fmt: v => fmt(v * 1000) }); d4.caption('Difference from the complete picture', `error ${fmt(D.err * 100)} %`); wave(); }
        c.touch();
      }); const D = { err: 0, g: 1 };
      function wave() { const a = new Float32Array(N * N), x = S.kx + N / 2, y = N / 2 - S.ky, p = clamp(y, 0, N - 1) * N + clamp(x, 0, N - 1), re = K.re[p], q = K.im[p], A = Math.hypot(re, q), ph = Math.atan2(q, re); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) a[j * N + i] = Math.cos(TAU * (S.kx * (i - N / 2) - S.ky * (j - N / 2)) / N + ph) * A * N; let mx = A * N || 1; wv.set({ a, w: N, h: N, wc: 0, ww: mx * 2.2, key: 'w' + S.kx + S.ky, win: false, fmt: () => '' }); wv.caption('One sample, one wave', S.kx || S.ky ? `${fmt(230 / Math.hypot(S.kx, S.ky), 1)} mm per wave, strength ${sig(A / Math.max(1e-9, Math.hypot(K.re[N / 2 * N + N / 2], K.im[N / 2 * N + N / 2])) * 100, 2)} % of the centre` : 'centre: mean brightness'); }
      function touch(x, y, ph) { const i = clamp(Math.floor(x), 0, N - 1), j = clamp(Math.floor(y), 0, N - 1); if (S.tool === 'look' || S.mode !== 'sample') { S.kx = i - N / 2; S.ky = N / 2 - j; return; } if (!hand) hand = new Uint8Array(N * N); const b = S.brush; for (let q = -b; q <= b; q++) for (let p = -b; p <= b; p++) if (p * p + q * q <= b * b && i + p >= 0 && i + p < N && j + q >= 0 && j + q < N) hand[(j + q) * N + i + p] = S.tool === 'erase' ? 1 : 0; S.clear++; }
      Object.assign(S, { under: S.under || 'regular', first: S.first || 'top', homo: S.homo === undefined ? true : S.homo }); load();
      c.console(ui.group('What to do', ui.seg('mode', null, [['sample', 'Leave samples out'], ['path', 'Change the path'], ['sense', 'Use several coils']])), ui.group('Samples', ui.seg('keep', 'Keep', [['all', 'All'], ['centre', 'Centre only'], ['edge', 'Edge only']], { when: s => s.mode === 'sample' }), ui.slider('size', 'Radius', 2, 100, 1, { unit: '%', when: s => s.mode === 'sample' && s.keep !== 'all' }), ui.slider('pf', 'Partial Fourier', .5, 1, .0625, { fmt: v => fmt(v * 100) + ' %', when: s => s.mode === 'sample' }), ui.toggle('homo', 'Fill by symmetry', { when: s => s.pf < 1 && s.mode === 'sample' })), ui.group('Speed', ui.slider('R', 'Acceleration', 1, 6, 1, { unit: '×', when: s => s.mode !== 'path' }), ui.seg('under', 'Skip lines', [['regular', 'Regularly'], ['random', 'At random']], { when: s => s.mode === 'sample' }), ui.slider('coils', 'Coils', 2, 32, 2, { when: s => s.mode === 'sense' })), ui.group('Path', ui.seg('kind', null, [['cartesian', 'Lines'], ['radial', 'Radial'], ['spiral', 'Spiral'], ['epi', 'Echo planar']], { when: s => s.mode === 'path' }), ui.slider('shots', 'Shots', 4, 200, 4, { when: s => s.mode === 'path' && (s.kind === 'radial' || s.kind === 'spiral') }), ui.slider('off', 'Field error', 0, 6, .25, { unit: 'turns per shot', when: s => s.mode === 'path' && s.kind !== 'cartesian' })), ui.group('Acquire', ui.slider('frac', 'Collected so far', .02, 1, .01, { fmt: v => fmt(v * 100) + ' %' }), ui.row(ui.button('Collect', () => { S.frac = .02; S.play = true; }, { go: true })), ui.seg('first', 'Begin with', [['top', 'Edge'], ['centre', 'Centre']]), ui.slider('noise', 'Noise', 0, 3, .1)), ui.group('Brush', ui.seg('tool', null, [['look', 'Look'], ['erase', 'Erase'], ['draw', 'Restore']]), ui.slider('brush', 'Size', 0, 20, 1), ui.row(ui.button('Restore all', () => { hand = null; S.clear++; }))), ui.group('Contrast', ui.seg('proto', null, [['t1', 'T1'], ['t2', 'T2'], ['flair', 'FLAIR']])),
        ui.group('Numbers', ui.read(() => { let n = 0; if (S.mode !== 'path') for (let i = 0; i < N * N; i++) n += S.mode === 'sense' ? 0 : mask[i]; return [S.mode === 'sample' ? ['Samples kept', fmt(n / N / N * 100) + ' %'] : null, S.mode !== 'sense' ? ['Error of the picture', fmt(D.err * 100) + ' %'] : ['Mean g-factor', fmt(D.g, 2), D.g > 2 ? 'warn' : 'ok'], S.mode === 'sense' ? ['Signal to noise left', fmt(100 / Math.sqrt(S.R) / D.g) + ' %'] : null, ['Sample here', `kx ${S.kx}, ky ${S.ky}`]]; })));
      let acc = 0; return { update(d) { if (d.has('proto')) { load(); return; } if (d.has('mode') && !d.first) { if (S.mode === 'sense' && S.R === 1) S.R = 2; if (S.mode === 'path' && S.kind === 'cartesian') S.kind = 'radial'; if (S.mode === 'sample') S.R = 1; } if (!d.first && [...d].every(k => k === 'kx' || k === 'ky' || k === 'tool' || k === 'brush')) { if (K && S.mode === 'sample') { wave(); kf.marks([{ ring: [S.kx + N / 2 + .5, N / 2 - S.ky + .5, 2.6, 2.6], exact: true }]); } c.touch(); return; } if (!d.first) go(); }, frame(t, dt) { if (S.play) { acc += Math.min(dt, .05); if (acc > .04) { S.frac = Math.min(1, +(S.frac + acc * .28).toFixed(3)); acc = 0; if (S.frac >= 1) S.play = false; } } }, values: () => ({ err: fmt(D.err * 100) + ' %', g: fmt(D.g, 2), e: D.err, G: D.g, erased: hand ? 1 : 0 }) };
    },
  });
  const R = String.raw;
  App.text.kspace = {
    read: R`
## What you are looking at
Each point of the raw data stands for **one wave across the whole picture**. Its place gives direction and fineness of the wave, its value gives strength and shift. Click around: *One sample, one wave* shows it. The picture is the sum of all 16,384.

! No point of k-space belongs to a point of the picture. Every sample touches every pixel.

## Centre and edge
- [[Centre only|mode=sample;keep=centre;size=20]]: contrast and brightness are right, detail is gone.
- [[Edge only|mode=sample;keep=edge;size=20]]: only outlines are left.
- **Zero filling:** the computer surrounds the measured centre with zeros, so 256 measured lines can become [[a picture with 512|mode=sample;keep=centre;size=60]]. It looks smoother. Detail that was not measured stays away.

For this reason contrast in a turbo spin echo depends on the echo that fills the **centre** (the effective TE), and contrast angiography must reach the centre when the artery is brightest.

## Shortcuts
| Trick | What is skipped | Cost |
| [[Partial Fourier\|mode=sample;keep=all;pf=0.625]] | An eighth to almost half, filled by symmetry | Noise, errors where phase changes |
| [[Skip every second line\|mode=sample;keep=all;R=2;under=regular]] | Detail stays, field of view halves | The picture folds |
| [[Parallel imaging\|mode=sense;R=2]] | The same, unfolded with coil positions | Noise, more in the middle |
| [[Random skipping\|mode=sample;keep=all;R=3;under=random]] | Folding becomes noise-like | Iterative reconstruction needed |

## Paths
- **Lines:** robust, the standard.
- [[Radial|mode=path;kind=radial;shots=64]]: every spoke crosses the centre, so movement is averaged. With few spokes come streaks.
- [[Spiral|mode=path;kind=spiral;shots=16]]: fastest, but a [[field error|mode=path;kind=spiral;shots=16;off=3]] blurs it.
- [[Echo planar|mode=path;kind=epi]]: all in one shot. A field error **shifts** the picture along the phase direction, see [[here|mode=path;kind=epi;off=4]].
- **PROPELLER** (BLADE): rotating strips, corrects movement of the head within the slice, not out of it.

## One bad sample
A single spike covers the whole picture with stripes. Use the brush to [[erase|tool=erase]] some points and look at the difference.`,
    physics: R`
## Fourier pair
$$ S(k_x, k_y) = \iint \rho(x,y) \, e^{-2\pi i (k_x x + k_y y)} \, dx \, dy $$
The picture comes back with the inverse transform.

## Sampling rules
$$ FOV = \frac{1}{\Delta k} \qquad \Delta x = \frac{FOV}{N} $$
Spacing of samples sets the field of view. Extent sets the detail. If you double the spacing, the field of view halves and what lies outside folds in.

## Symmetry
If the object were purely real, then
$$ S(-k) = S^{*}(k) $$
and half would be enough. Real pictures carry a slowly changing phase, so partial Fourier takes 5/8 to 7/8 and corrects the phase from the centre.
= Error of the current picture | err

## Parallel imaging
With R-fold skipping, R places fold onto one pixel. Each coil c sees them with its own sensitivity:
$$ a_c = \sum_{r=1}^{R} C_c(x_r) \, \rho(x_r) \qquad \Rightarrow \qquad \hat{\rho} = (C^{H} C)^{-1} C^{H} a $$
Where the coils see the folded places alike, the inversion is unstable and noise grows by the {{g-factor}}:
$$ SNR_R = \frac{SNR}{g \sqrt{R}} $$
= Mean g-factor | g
**SENSE** solves this in the picture, **GRAPPA** estimates missing lines in k-space from a few extra central lines.

## Compressed sensing
Pictures are sparse: after a wavelet transform most numbers are near zero. If folding looks like noise (random skipping), one can search for the sparsest picture that agrees with the data:
$$ \min_x \; \lVert F_u x - y \rVert_2^2 + \lambda \lVert \Psi x \rVert_1 $$
Many deep-learning reconstructions keep this form and put a trained network in the place of the term with Ψ. Others only clean up the finished picture.`,
    build: R`
## FFT without the usual shift bug
The scanner stores the centre of k-space in the middle of the array, the FFT expects it in the corner:
${'```'}python
import numpy as np

def to_image(k):
    return np.fft.fftshift(np.fft.ifft2(np.fft.ifftshift(k, axes=(-2, -1)), norm="ortho"), axes=(-2, -1))

def combine(coil_images):
    return np.sqrt((np.abs(coil_images) ** 2).sum(axis=0))   # root sum of squares
${'```'}
Leave out the last shift and the picture is cut into four and put together wrongly: you see it at once. Leave out the one before the transform and only the phase becomes a checkerboard. Magnitude looks fine, which is why that bug lives so long, until you interpolate or apply a phase correction.

## SENSE for one column
${'```'}python
def sense_unfold(alias, sens, R):
    """alias: (coils, y/R) complex, sens: (coils, y). Returns the unfolded column."""
    coils, ny = sens.shape
    out = np.zeros(ny, complex)
    for y in range(ny // R):
        rows = y + np.arange(R) * (ny // R)
        C = sens[:, rows]
        out[rows] = np.linalg.pinv(C) @ alias[:, y]
    return out
${'```'}

## Paths other than lines
Samples between grid points are spread onto the grid with a small kernel (**gridding**, here Kaiser–Bessel, width 4, on a doubled grid), weighted by local sampling density, transformed, and divided by the kernel's transform. This page does exactly that in a worker.

## Open data
**fastMRI** (knee, brain, prostate, breast) contains raw k-space. A first project: train a U-Net from folded to complete pictures, then test on another contrast. You will see how confidently it invents structures. This {{hallucination}} is the central safety question of learned reconstruction.`,
    try: [['Keep 20 % of the radius and still recognise the ventricles', S => S.mode === 'sample' && S.keep === 'centre' && S.size <= 20], ['Fold the picture', S => S.mode === 'sample' && S.R >= 2 && S.under === 'regular'], ['Push the mean g-factor above 1.5', (S, v) => S.mode === 'sense' && v.G > 1.5], ['Erase part of the raw data by hand', (S, v) => v.erased > 0], ['Blur a spiral with a field error', S => S.mode === 'path' && S.kind === 'spiral' && S.off >= 2]],
  };
})();
