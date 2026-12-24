// MR spectroscopy: a voxel in the patient, its time signal and spectrum.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig, MAPS } = App, { mr, mrs, clamp } = IL, LIB = Object.entries(mr.PRESETS).map(([k, v]) => [k, v.name]);
  App.station({
    id: 'mrs', title: 'Spectroscopy', find: 'MR spectroscopy MRS NAA choline creatine lactate lipid myo-inositol glutamate 2-hydroxyglutarate PRESS STEAM TE 144 lactate doublet inversion linewidth shimming water suppression LCModel CRLB Hunter angle CSI voxel',
    lede: 'Not a picture but a chemical analysis. Put the voxel into the tumour, into healthy brain and against the skull, and learn when to trust the curve.',
    state: { src: 'voxel', x: -44, y: 24, s: 18, z: 1686, find: ['tumour'], TE: 144, TR: 1500, B0: 1.5, lw: 5, avg: 128, ws: .02, lb: 2, ph: 0, normal: true, map: 'none' },
    build(c) {
      const { S, ui } = c; c.layout('"v s s" 1.4fr "v t f" 1fr / minmax(0,1.12fr) minmax(0,1fr) minmax(0,1fr)'); const film = c.film('v', { cap: 'Voxel', window: false, onPick: (x, y) => { S.x = clamp(Math.round((x / 256 - .5) * 230), -90, 90); S.y = clamp(Math.round((y / 256 - .5) * 230 + 4), -100, 110); if (S.src !== 'voxel') S.src = 'voxel'; } }), ch = c.chart('s', { cap: 'Spectrum' }), rt = c.chart('t', { cap: 'Ratios' }), fd = c.chart('f', { cap: 'What the coil hears' });
      let lab = null, img = null, over = null, cur = null, ref = null, conc = {}, parts = {}; const grid = () => ({ lab, n: 256, fov: 230, cx: 0, cy: 4 }), noise = () => 1.5 * (8000 / S.s ** 3) * Math.sqrt(128 / S.avg) * 1.5 / S.B0;
      const make = (cc, ns, seed) => { const F = mr.fid({ conc: cc, B0: S.B0, TE: S.TE, TR: S.TR, lw: S.lw, noise: ns, water: 70000 * S.ws / 100 * Math.exp(-S.TE / 90), seed }), sp = mr.spectrum(F, { lb: S.lb, phase: S.ph }); return { F, sp, q: mrs.measure(sp, S.lw + S.lb, F.f0) }; };
      const scan = c.live(async (draft, stale) => { film.busy(.4); const r = await App.sim.mrScan(c, { plane: 'ax', at: S.z, fov: 230, cy: 4, seq: { ...App.MRP.t2, B0: 1.5 }, findings: S.find, wantLab: true }); if (stale()) return; film.busy(null); lab = r.lab; img = r.img; await maps(stale); if (!stale()) { spec(); } });
      async function maps(stale) { over = null; if (S.map !== 'none') { const s = 10, r = await c.run('mrs.csi', { ...grid(), s, TE: S.TE, TR: S.TR, B0: S.B0, lw: S.lw, noise: noise() * (S.s / 18) ** 3 * .5 }); if (stale && stale()) return; over = new Uint8ClampedArray(256 * 256 * 4); const m = r.m, w = m * s, mp = MAPS.hot; for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const a = Math.floor(((i / 256 - .5) * 230 + w / 2) / s), b = Math.floor(((j / 256 - .5) * 230 + w / 2) / s); if (a < 0 || b < 0 || a >= m || b >= m) continue; const p = b * m + a, v = S.map === 'cn' ? r.Cho[p] / r.NAA[p] / 2.5 : r.NAA[p] / Math.max(.3, r.Cr[p]) / 2.2; if (!isFinite(v)) continue; const e = (clamp(v, 0, 1) * 255 | 0) * 3; over.set([mp[e], mp[e + 1], mp[e + 2], 135], (j * 256 + i) * 4); } } show(); }
      function show() { if (!img) return; film.set({ a: img, w: 256, h: 256, mm: 230 / 256, ...App.sim.mrWindow(img), key: 'v', win: false, crop: .8, over: over ? { a: over } : null, fmt: () => '' }); film.corner('tl', 'R'); const p = v => (v / 230 + .5) * 256, bx = (x, y) => { const h = S.s / 2; return [[x - h, y - h], [x + h, y - h], [x + h, y + h], [x - h, y + h]].map(q => [p(q[0]), p(q[1] - 4)]); }, sh = 1.2 * mr.GAMMA * S.B0 / (S.B0 > 2 ? 1300 : 1500) * S.s; film.marks([{ line: bx(S.x, S.y), closed: true, exact: true, width: 2 }, { line: bx(S.x + sh, S.y + sh * .5), closed: true, exact: true, thin: true, color: '#9cc9f5', dash: [3, 3] }]); film.caption('Voxel', 'yellow: NAA comes from here, blue: choline'); }
      function spec() {
        if (S.src === 'voxel') { if (!lab) return; const v = mrs.voxel(grid(), S.x, S.y, S.s); conc = v.conc; parts = v.f; } else { conc = mr.PRESETS[S.src].conc; parts = {}; } cur = make(conc, noise(), 3); ref = make(mr.PRESETS.normal.conc, 0, 1); const P = s => { const o = []; for (let i = 0; i < s.ppm.length; i++) if (s.ppm[i] > .3 && s.ppm[i] < 4.25) o.push([-s.ppm[i], s.y[i]]); return o; }, a = P(cur.sp), b = P(ref.sp); let hi = 2, lo = -1; for (const [x, y] of a) if (x > -3.9) { hi = Math.max(hi, y); lo = Math.min(lo, y); } if (S.normal) for (const [x, y] of b) if (x > -3.9) { hi = Math.max(hi, y); lo = Math.min(lo, y); } hi = Math.min(hi, 60); lo = Math.max(lo, -40);
        const names = { NAA: 'NAA', Cr: 'Cr', Cho: 'Cho', mI: 'mI', Lac: 'Lac', ...((conc.HG || 0) > 2 ? {} : { Glx: 'Glx' }) }, pt = []; const at = (list, ppm) => { let m = -1e9; for (const [x, y] of list) if (Math.abs(-x - ppm) < .035) m = Math.max(m, y); return m; }; if (Math.abs(S.ph) < 20) { for (const k in names) { const v = cur.q[k]; if (Math.abs(v) > Math.max(6 * cur.q.sd, hi * .05)) { const h = Math.max(0, at(a, mrs.PEAK[k]), S.normal ? at(b, mrs.PEAK[k]) : 0); pt.push({ x: -mrs.PEAK[k] - (k === 'Cho' ? .05 : k === 'Cr' ? -.05 : 0), y: h, text: names[k], bare: true }); } } if ((conc.Lip || 0) > 2) pt.push({ x: -.95, y: at(a, .9), text: 'Lip', bare: true }); if ((conc.HG || 0) > 2) pt.push({ x: -2.25, y: at(a, 2.25) + hi * .06, text: '2HG', bare: true }); if ((conc.Ala || 0) > 1.5) pt.push({ x: -1.6, y: at(a, 1.47), text: 'Ala', bare: true }); if ((conc.AA || 0) > 2) pt.push({ x: -.9, y: Math.max(0, at(a, .9)), text: 'AA', bare: true }); if ((conc.Ace || 0) > 2) pt.push({ x: -1.85, y: at(a, 1.92), text: 'Ace', bare: true }); if ((conc.Suc || 0) > 2) pt.push({ x: -2.42, y: at(a, 2.4), text: 'Suc', bare: true }); }
        ch.caption('Spectrum', S.src === 'voxel' ? '' : mr.PRESETS[S.src].name); ch.set({ x: { label: 'Chemical shift (ppm)', min: -4.25, max: -.3, ticks: [[-4, '4'], [-3.5, '3.5'], [-3, '3'], [-2.5, '2.5'], [-2, '2'], [-1.5, '1.5'], [-1, '1'], [-.5, '0.5']], name: 'ppm', fmt: v => fmt(-v, 2) }, y: { min: lo * 1.15, max: hi * 1.16, ticks: [[0, '0']] }, series: [...(S.normal ? [{ name: 'healthy white matter', color: '#6f8fb0', pts: b, width: 1.4, dash: true }] : []), { name: 'this voxel', color: 'var(--c3)', pts: a, width: 1.8 }], points: pt });
        const q = cur.q, r = ref.q, R = [['NAA/Cr', q.NAA / q.Cr, r.NAA / r.Cr], ['Cho/Cr', q.Cho / q.Cr, r.Cho / r.Cr], ['Cho/NAA', q.Cho / q.NAA, r.Cho / r.NAA], ['mI/Cr', q.mI / q.Cr, r.mI / r.Cr]]; rt.caption('Ratios of peak heights'); rt.set({ x: { min: .4, max: 4.6, ticks: R.map((e, i) => [i + 1, e[0]]) }, y: { min: 0, max: Math.min(6, Math.max(2.5, ...R.map(e => isFinite(e[1]) ? e[1] : 0)) * 1.05) }, series: [{ name: 'this voxel', color: 'var(--c3)', pts: R.map((e, i) => [i + 1, clamp(isFinite(e[1]) ? e[1] : 0, 0, 9)]), bars: true, barWidth: .55 }, { name: 'healthy', color: '#c5d5e4', pts: R.map((e, i) => [i + 1, e[2]]), dots: true, r: 4 }] }); const n = Math.min(cur.F.n, Math.round(.35 * cur.F.sw)), T = []; for (let i = 0; i < n; i += 1) T.push([i / cur.F.sw * 1000, cur.F.re[i]]); fd.set({ x: { label: 'Time after the echo (ms)', min: 0, max: 350, unit: 'ms', name: 'Time' }, y: { ticks: [[0, '0']] }, series: [{ color: 'var(--c0)', pts: T, width: 1.1 }] }); show(); c.touch();
      }
      c.console(ui.group('Tissue', ui.select('src', 'Where from', [['voxel', 'The voxel in the patient'], ...LIB]), ui.seg('find', 'Findings', [['tumour', 'Tumour'], ['infarct', 'Infarct']], { multi: true, when: s => s.src === 'voxel' }), ui.slider('z', 'Height', 1610, 1730, 1, { unit: 'mm', when: s => s.src === 'voxel' })), ui.group('Voxel', ui.slider('s', 'Side', 8, 30, 1, { unit: 'mm' }), ui.seg('map', 'Map over the slice', [['none', 'None'], ['cn', 'Cho/NAA'], ['nc', 'NAA/Cr']])), ui.group('Sequence', ui.seg('TE', 'Echo time', [[30, '30 ms'], [144, '144 ms'], [288, '288 ms']]), ui.slider('TR', 'TR', 1000, 5000, 100, { unit: 'ms' }), ui.slider('avg', 'Averages', 8, 256, 8), ui.seg('B0', 'Field', [[1.5, '1.5 T'], [3, '3 T'], [7, '7 T']])), ui.group('Quality', ui.slider('lw', 'Linewidth (shim)', 2, 25, 1, { unit: 'Hz' }), ui.slider('ws', 'Water left', .001, 10, .001, { unit: '%', log: true, fmt: v => sig(v, 2) + ' %' })), ui.group('Processing', ui.slider('lb', 'Smoothing', 0, 12, 1, { unit: 'Hz' }), ui.slider('ph', 'Phase', -180, 180, 5, { unit: '°' }), ui.toggle('normal', 'Compare with healthy')),
        ui.group('Judgement', ui.read(() => { if (!cur) return []; const snr = cur.q.NAA / cur.q.sd, f = Object.entries(parts).filter(e => e[1] > .04).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${NAMES[k]} ${fmt(v * 100)} %`).join(', '); return [S.src === 'voxel' ? ['Inside the voxel', f || 'nothing'] : null, ['Signal to noise (NAA)', fmt(snr), snr < 5 ? 'warn' : 'ok'], ['Linewidth', fmt((S.lw + S.lb) / mr.GAMMA / S.B0, 3) + ' ppm', (S.lw) / mr.GAMMA / S.B0 > .1 ? 'warn' : 'ok'], ['Choline displaced by', fmt(1.2 * mr.GAMMA * S.B0 / (S.B0 > 2 ? 1300 : 1500) * S.s, 1) + ' mm'], ['Scan time', fmt(S.TR * S.avg / 60000, 1) + ' min'], ['Verdict', verdict(snr)]]; })));
      const NAMES = { wm: 'white matter', gm: 'grey matter', csf: 'fluid', tumour: 'tumour', necro: 'necrosis', oedema: 'oedema', infarct: 'infarct', blood: 'blood', fat: 'fat' }, verdict = snr => (conc.Lip || 0) > 20 ? 'fat from the scalp, move the voxel' : S.ws > .5 ? 'water covers everything' : S.lw / mr.GAMMA / S.B0 > .12 ? 'shim again, Cho and Cr merge' : snr < 5 ? 'too noisy, larger voxel' : 'usable';
      return { update(d) { if (d.first || d.has('z') || d.has('find')) { scan(); if (d.first && S.src !== 'voxel') spec(); return; } if (['map', 'TE', 'TR', 'B0'].some(k => d.has(k)) && lab && (S.map !== 'none' || d.has('map'))) maps(); spec(); }, values: () => { const q = cur ? cur.q : {}; return { cn: fmt(q.Cho / q.NAA, 2), nc: fmt(q.NAA / q.Cr, 2), snr: fmt(q.NAA / q.sd), CN: q.Cho / q.NAA, lac: q.Lac, sd: q.sd, lip: conc.Lip || 0, merged: S.lw / mr.GAMMA / S.B0 > .12 }; } };
    },
  });
  const R = String.raw;
  App.text.mrs = {
    read: R`
## The peaks
| Peak | ppm | Stands for | Changes |
| NAA | 2.0 | Healthy neurons | Down in almost every disease, up in [[Canavan\|src=canavan;TE=144]] |
| Creatine | 3.0 | Energy store | Fairly stable, so used as reference |
| Choline | 3.2 | Cell membranes | Up in tumour, demyelination, inflammation |
| Myo-inositol | 3.5 | Glia (short TE only) | Up in Alzheimer disease and gliosis, down in [[hepatic encephalopathy\|src=hepatic;TE=30]] |
| Glx | 2.1 to 2.5 | Glutamate and glutamine | Up in hepatic encephalopathy |
| Lactate | 1.3, double | Work without oxygen | Infarct, tumour, abscess, mitochondrial disease |
| Lipid | 0.9 and 1.3 | Dead cells, or **scalp fat** | Necrosis, metastasis, lymphoma |

From right to left the healthy peaks fall: NAA highest, then creatine, choline and myo-inositol lower. The line over their tops ({{Hunter's angle}}) rises by about 45° towards NAA.

## Which echo time?
- **30 ms:** all peaks, more signal, uneven floor.
- **[[144 ms|TE=144;src=infarct]]:** clean floor, and the **lactate doublet points down**, while lipid stays up. The best choice to tell them apart at 1.5 T. At 3 T the box for lactate is shifted so far (chemical shift displacement) that parts of the doublet cancel. A missing peak proves nothing there: use 288 ms or a newer pulse (semi-LASER).
- **288 ms:** [[lactate points up|TE=288;src=infarct]], little signal.

## Patterns
| Pattern | Spectrum |
| [[High-grade glioma\|src=glioma]] | Cho high, NAA low, lactate, lipid |
| [[IDH-mutant glioma\|src=idh;TE=30]] | 2-hydroxyglutarate at 2.25 |
| [[Radiation necrosis\|src=necrosis]] | Everything low, lipid and lactate |
| [[Abscess\|src=abscess]] | Amino acids 0.9, acetate 1.9, succinate 2.4 |
| [[Meningioma\|src=meningioma]] | Alanine 1.5, almost no NAA |
| [[Creatine deficiency\|src=creatine]] | Creatine missing |

## Where to put the voxel
1. Into the [[solid rim|src=voxel;find=tumour;x=-48;y=24;s=14]], not the necrosis.
2. A second one in the same place on the [[other side|src=voxel;x=44;y=24;s=18]].
3. Away from bone, fat, air, ventricles. See what [[scalp fat|src=voxel;x=60;y=10;s=22;TE=30]] does.

! Cho/NAA above 2 suggests tumour. Between 1 and 2 many things fit: inflammation, demyelination, infection. Never read a spectrum without the pictures.`,
    physics: R`
## Chemical shift
Electrons shield the nucleus a little, differently in every bond.
$$ \delta = \frac{f - f_{ref}}{f_0} \cdot 10^6 \; \text{ppm} $$
The scale in ppm does not depend on the field. The distance in Hz does: choline and creatine are 0.18 ppm apart, 11 Hz at 1.5 T and 23 Hz at 3 T.

## Why shimming decides everything
$$ \Delta f = \frac{1}{\pi \, T2^{*}} $$
Two peaks merge when the linewidth reaches their distance. Drag *Linewidth* to [[12 Hz|lw=12]] at 1.5 T. Acceptable: below 0.1 ppm.

## Why lactate turns over
The three protons of the CH₃ group feel the neighbouring CH proton (J = 7 Hz). The refocusing pulse cannot undo this:
$$ S(TE) \propto \cos(\pi J \cdot TE) $$
At TE = 1/J = 144 ms the cosine is −1, at 288 ms +1.

## Size and time
$$ SNR \propto B_0 \cdot V \cdot \sqrt{N_{averages}} $$
Half the side of the voxel means an eighth of the signal. To repair this you need 64 times as many averages.
= Signal to noise now | snr
= Cho/NAA | cn

## Water
Water is thousands of times more concentrated than the metabolites. Suppression pulses (CHESS, WET) must remove more than 99.9 %. Try [[1 % left|ws=1]].

## Displaced voxel
Each peak has its own frequency, so its voxel sits elsewhere:
$$ \Delta x = \frac{\Delta f}{BW_{pulse}} \cdot \text{side} $$
Blue shows the voxel of choline. The error doubles from 1.5 to 3 T and is the reason for sLASER with its broad pulses.`,
    build: R`
## From raw data to a spectrum
${'```'}python
import numpy as np

def spectrum(fid, dwell, f0_mhz, lb=2.0, phase0=0.0, centre_ppm=4.65):
    """fid: complex time signal (already averaged and coil-combined)."""
    n = fid.size
    t = np.arange(n) * dwell
    y = fid * np.exp(-np.pi * lb * t) * np.exp(1j * np.deg2rad(phase0))
    y[0] *= 0.5                                   # avoids a raised baseline
    s = np.fft.fftshift(np.fft.fft(y, 2 * n))
    hz = np.fft.fftshift(np.fft.fftfreq(2 * n, dwell))
    return centre_ppm - hz / f0_mhz, s.real       # check the sign for your vendor

def coil_combine(fids):
    """fids: (coils, samples). Weights and phases from the first point."""
    w = fids[:, 0] / np.linalg.norm(fids[:, 0])
    return (np.conj(w)[:, None] * fids).sum(axis=0)
${'```'}
Do frequency and phase correction **per average**, before summing. A drift of 5 Hz during the scan otherwise widens every line.

## File formats
| Format | Notes |
| Siemens .dat (TWIX), .rda | Raw coils, or combined text |
| GE P-file .7, ScanArchive .h5 | Header layout changes with software version |
| Philips .SDAT/.SPAR | VAX floating point |
| DICOM MR Spectroscopy Storage | Data in (5600,0020), complex pairs of float32 |
| NIfTI-MRS | One open format, JSON header, use this inside your program |

## Counting properly
Peak heights, as in the bars here, are quick and rough. Clinical software fits the whole curve with the known shape of every metabolite (LCModel, Osprey, FSL-MRS, TARQUIN).
$$ \min_{c, \theta} \; \lVert y - \sum_m c_m \, B_m(\theta) - \text{baseline} \rVert^2 $$
The {{Cramér-Rao bound}} gives the smallest possible error of each amplitude. Common rule: do not trust a metabolite above 20 %. But never throw away values only for this reason, since truly low concentrations always have a high relative bound.

## Checks before a result is shown
Software that reports a spectrum needs these before anything else:
1. Linewidth below 0.1 ppm and SNR above 5, else say "not usable" and give the reason.
2. Shares of grey matter, white matter and fluid in the voxel from the segmentation, to correct concentrations.
3. A warning if the voxel is closer than 10 mm to fat.
4. The TE in the report. The same ratio means something else at 30 and at 144 ms.
This lab is a test bench: you know what is inside the voxel, a real patient never tells you.`,
    try: [['Place the voxel in healthy brain (Cho/NAA below 0.9)', (S, v) => S.src === 'voxel' && v.CN < .9 && v.lip < 5], ['Pollute the spectrum with scalp fat', (S, v) => S.src === 'voxel' && v.lip > 20], ['Turn lactate upside down', (S, v) => S.TE === 144 && v.lac < -6 * v.sd], ['Merge choline and creatine', (S, v) => v.merged]],
  };
})();
