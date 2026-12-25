// Weighting: TR, TE, TI, flip angle, fat, gadolinium.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig } = App, { mr, clamp, T, id, roi } = IL, MRP = App.MRP;
  const VIEW = { headax: { name: 'Head, axial', plane: 'ax', at: 1672, lo: 1580, hi: 1735, fov: 230, cy: 4, axis: 'z' }, headsag: { name: 'Head, sagittal', plane: 'sag', at: 2, lo: -60, hi: 60, fov: 260, cy: 4, cz: 1622, axis: 'x' }, headcor: { name: 'Head, coronal', plane: 'cor', at: 4, lo: -70, hi: 80, fov: 250, cz: 1628, axis: 'y' }, spine: { name: 'Lumbar spine, sagittal', plane: 'sag', at: 0, lo: -30, hi: 30, fov: 300, cy: 10, cz: 1075, axis: 'x' }, liver: { name: 'Upper abdomen, axial', plane: 'ax', at: 1150, lo: 1040, hi: 1230, fov: 350, cy: 0, axis: 'z' }, pelvis: { name: 'Pelvis, sagittal', plane: 'sag', at: 0, lo: -40, hi: 40, fov: 280, cy: 5, cz: 915, axis: 'x' }, hips: { name: 'Hips, coronal', plane: 'cor', at: -2, lo: -50, hi: 50, fov: 380, cz: 930, axis: 'y' } };
  const HEADF = [['infarct', 'Infarct'], ['tumour', 'Tumour'], ['plaques', 'MS plaques'], ['ich', 'Haemorrhage'], ['subdural', 'Subdural']], BODYF = [['haemangioma', 'Haemangioma'], ['cyst', 'Cyst'], ['metastases', 'Metastases'], ['steatosis', 'Fatty liver'], ['gallstone', 'Gallstone']], HIPF = [['fracture', 'Hip fracture']], head = S => S.view.startsWith('head');
  /** The view that shows a finding, and the slice through it. */
  const seen = k => { const f = IL.patient.FINDINGS.find(q => q.key === k); if (!f) return null; if (HEADF.some(q => q[0] === k)) return ['headax', f.at[2]]; if (HIPF.some(q => q[0] === k)) return ['hips', f.at[1]]; return ['liver', f.at[2]]; };
  const CUR = [['fat', 'fat', 'var(--c1)'], ['wm', 'white matter', 'var(--c0)'], ['gm', 'grey matter', 'var(--c3)'], ['csf', 'fluid', 'var(--c2)']], BC = [['fat', 'fat', 'var(--c1)'], ['liver', 'liver', 'var(--c0)'], ['spleen', 'spleen', 'var(--c3)'], ['csf', 'fluid', 'var(--c2)'], ['muscle', 'muscle', 'var(--c4)']];
  App.station({
    id: 'contrast', title: 'Weighting', find: 'T1 weighted T2 weighted proton density FLAIR STIR MPRAGE SSFP TR TE TI flip fat suppression chemical shift Dixon in phase opposed phase gadolinium enhancement contrast magic',
    lede: 'The same slice can look like ten different ones. Choose how long to wait and how long to listen, and decide which tissue shines.',
    state: { proto: 't1', seq: 'SE', TR: 500, TE: 12, TI: 160, FA: 90, B0: 1.5, view: 'headax', pos: 1672, fs: false, gd: false, find: ['tumour'], ax: 'TE', x: 20, y: -40, r: 6, inv: false },
    preset(o, S) { if (o.proto && MRP[o.proto]) { const p = MRP[o.proto]; o = { seq: p.seq, TR: p.TR, TE: p.TE, ...(p.TI ? { TI: p.TI } : {}), ...(p.FA ? { FA: p.FA } : {}), ...o }; } const f = o.find && o.find[0] && seen(o.find[0]); if (f && !o.view && S.view.slice(0, 4) !== f[0].slice(0, 4)) o = { ...o, view: f[0] }; if (f && o.pos === undefined && (o.view || S.view) === f[0]) o = { ...o, pos: Math.round(f[1]) }; if (o.view && VIEW[o.view] && o.pos === undefined) o = { ...o, pos: VIEW[o.view].at }; return o; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.15fr "a c" 1fr / minmax(0,1.25fr) minmax(0,1fr)'); const film = c.film('a', { cap: 'Picture', onPick(x, y) { const f = VIEW[S.view].fov; S.x = Math.round((x + .5) * f / 256 - f / 2); S.y = Math.round((y + .5) * f / 256 - f / 2); }, onWheel(d) { const v = VIEW[S.view]; S.pos = clamp(S.pos - d * 2, v.lo, v.hi); return true; } }), sc = c.scene('b', { eye: [420, -900, 1900], at: [0, 0, 1600], up: [0, 0, 1], min: 200, max: 3000, fov: 30, hint: 'Drag the slice' }), ch = c.chart('c', { cap: 'Signal' }); let D = null, m = null;
      const body = App.patient3d(sc, { pose: 'down', organs: ['bone', 'brain', 'liver', 'kidney', 'art'], region: 'all', s: 3.4 }), scr = App.shape.screen(256, 256), edge = App.shape.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, .95); scr.renderOrder = 4; sc.add(scr, edge); const V = () => VIEW[S.view];
      sc.grab = e => { const h = sc.hit(e, scr); if (!h) return null; const v = V(), a = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[v.axis], p = h.point.toArray(), t0 = sc.along(e, p, a), s0 = S.pos; return { move(ev) { const t = sc.along(ev, p, a); if (t !== null) S.pos = Math.round(clamp(s0 + t - t0, v.lo, v.hi)); }, up() {} }; };
      function place() { const v = V(), g = App.sim.mrGrid({ ...v, at: S.pos }), n = 256, U = g.u.map(q => q * n), W = g.v.map(q => q * n), p = g.o; scr.place(p, U, W); const q = [p, IL.V.add(p, U), IL.V.add(IL.V.add(p, U), W), IL.V.add(p, W), p]; App.shape.setLine(edge, q); sc.invalidate(); }
      const seq = () => ({ seq: S.seq, TR: S.TR, TE: S.TE, TI: S.TI, FA: S.FA, B0: S.B0, fatsat: S.fs, gd: S.gd ? 1 : 0, flow: S.seq === 'SE' || S.seq === 'IR' ? 'void' : S.seq === 'GRE' ? 'inflow' : null });
      const go = c.live(async (draft, stale) => { const v = V(), r = await App.sim.mrScan(c, { ...v, at: S.pos, seq: seq(), findings: S.find, thick: head(S) ? 5 : 6, nex: head(S) ? 1 : 2, coil: head(S) ? .12 : .35, wantLab: true, nx: draft ? 192 : 256, ny: draft ? 192 : 256 }); if (stale() && draft) return; D = r; const w = App.sim.mrWindow(r.img, S.view === 'liver' || S.view === 'spine' || S.view === 'pelvis' || S.view === 'hips' ? .97 : .988); film.set({ a: r.img, w: 256, h: 256, mm: v.fov / 256, ...w, key: S.view + S.seq + S.TR + S.TE + S.TI + S.FA + S.fs, fmt: q => fmt(q * 1000), frame: true }); film.corner('tl', v.plane === 'sag' ? 'A' : 'R').corner('bl', label()); const g = scr.g; g.clearRect(0, 0, 256, 256); const cv = document.createElement('canvas'); cv.width = cv.height = 256; const q = cv.getContext('2d'), d = film.og.getImageData(0, 0, 256, 256); for (let i = 0; i < r.lab.length; i++) if (!r.lab[i]) d.data[i * 4 + 3] = 0; q.putImageData(d, 0, 0); g.drawImage(cv, 0, 0); scr.flush(); sc.invalidate(); measure(); });
      const label = () => `TR ${fmt(S.TR, S.TR < 20 ? 1 : 0)}  TE ${fmt(S.TE, S.TE < 10 ? 1 : 0)}` + (S.seq === 'IR' || S.seq === 'MPRAGE' ? `  TI ${fmt(S.TI)}` : '') + (S.seq === 'GRE' || S.seq === 'SSFP' || S.seq === 'MPRAGE' ? `  ${S.FA}°` : '');
      function measure() { if (!D) return; const f = V().fov, k = 256 / f, x = (S.x + f / 2) * k - .5, y = (S.y + f / 2) * k - .5, q = roi(D.img, 256, 256, x, y, S.r * k), l = D.lab[clamp(Math.round(y), 0, 255) * 256 + clamp(Math.round(x), 0, 255)]; m = { s: q.mean, sd: q.sd, l, t: T[l] }; film.marks([{ ring: [x, y, S.r * k, S.r * k], exact: true, text: m.t.name.toLowerCase(), at: [x + S.r * k + 3, y - S.r * k - 3] }]); chart(); c.touch(); }
      const val = (key, o) => { const t = mr.table({ ...seq(), ...o, flow: null }), i = id[key]; return Math.hypot(t.W[i] + t.F[i], t.Fi[i]); };
      function chart() { const X = S.ax, R = { TE: [0, X === 'TE' && S.seq !== 'SE' && S.seq !== 'IR' ? 60 : 250, 'Echo time TE (ms)'], TR: [S.seq === 'SE' || S.seq === 'IR' ? 100 : 5, S.seq === 'SE' ? 5000 : S.seq === 'IR' ? 10000 : 800, 'Repetition time TR (ms)'], TI: [20, 4000, 'Inversion time TI (ms)'], FA: [1, 90, 'Flip angle (degrees)'] }[X], K = (head(S) ? CUR : BC).slice(); if (m && m.l && !K.some(k => id[k[0]] === m.l) && K.length < 6) K.push([m.t.key, 'in the circle', '#ffe14d']); const n = 60, ser = K.map(([k, name, color]) => ({ name, color, pts: [...Array(n + 1)].map((_, i) => { const x = R[0] + (R[1] - R[0]) * i / n; return [x, val(k, { [X]: Math.max(x, .5) })]; }) })); ch.caption('Signal against ' + X, label()); ch.set({ x: { label: R[2], min: R[0], max: R[1], unit: X === 'FA' ? '°' : 'ms', name: X }, y: { label: 'signal', min: 0 }, series: ser, marks: [{ x: S[X], text: X }] }); }
      const time = () => S.seq === 'SE' ? S.TR * 256 / (S.TR > 1500 ? 16 : 1) / 1000 : S.seq === 'IR' ? S.TR * 256 / 16 / 1000 : S.seq === 'MPRAGE' ? S.TR * 192 / 2 / 1000 : S.TR * 256 / 1000, set = k => { const p = MRP[k]; Object.assign(S, { proto: k, seq: p.seq, TR: p.TR, TE: p.TE, ...(p.TI ? { TI: S.B0 > 2 && k === 'flair' ? 2500 : S.B0 > 2 && k === 'stir' ? 210 : p.TI } : {}), ...(p.FA ? { FA: p.FA } : {}) }); };
      c.console(ui.group('Protocol', ui.seg('proto', null, Object.entries(MRP).map(([k, v]) => [k, v.name]))), ui.group('Timing', ui.seg('seq', 'Sequence', [['SE', 'Spin echo'], ['IR', 'Inversion'], ['GRE', 'Gradient echo'], ['SSFP', 'SSFP'], ['MPRAGE', 'MPRAGE']]), ui.slider('TR', 'TR', 3, 12000, 1, { unit: 'ms', log: true }), ui.slider('TE', 'TE', 1, 250, .2, { unit: 'ms', log: true }), ui.slider('TI', 'TI', 50, 3500, 10, { unit: 'ms', log: true, when: s => s.seq === 'IR' || s.seq === 'MPRAGE' }), ui.slider('FA', 'Flip angle', 1, 90, 1, { unit: '°', when: s => s.seq === 'GRE' || s.seq === 'SSFP' || s.seq === 'MPRAGE' })), ui.group('Prepare', ui.toggle('fs', 'Suppress fat'), ui.toggle('gd', 'Gadolinium given'), ui.seg('B0', 'Field', [[.55, '0.55 T'], [1.5, '1.5 T'], [3, '3 T']])), ui.group('Slice', ui.select('view', null, Object.entries(VIEW).map(([k, v]) => [k, v.name])), ui.seg('find', 'Findings', () => head(S) ? HEADF : S.view === 'hips' ? HIPF : BODYF, { multi: true, when: s => s.view !== 'spine' && s.view !== 'pelvis' })), ui.group('Chart against', ui.seg('ax', null, [['TE', 'TE'], ['TR', 'TR'], ['TI', 'TI'], ['FA', 'Flip']])),
        ui.group('In the circle', ui.read(() => m ? [['Tissue', m.t.name], ['Signal', fmt(m.s * 1000)], ['Signal to noise', fmt(m.s / Math.max(.004, m.sd * .7))], ['Grey : white', head(S) ? fmt(val('gm', {}) / Math.max(1e-4, val('wm', {})), 2) : fmt(val('liver', {}) / Math.max(1e-4, val('spleen', {})), 2) + ' (liver : spleen)'], ['Time for one slice stack', time() > 90 ? fmt(time() / 60, 1) + ' min' : fmt(time(), 1) + ' s']] : [])));
      return { update(d) { if (d.has('proto') && !d.first && MRP[S.proto]) set(S.proto); if (d.has('view') && !d.first) { const v = V(); S.pos = v.at; S.find = head(S) ? ['tumour'] : S.view === 'hips' ? ['fracture'] : S.view === 'liver' ? ['haemangioma'] : []; S.x = 0; S.y = 0; const z = head(S) ? 1600 : S.view === 'liver' ? 1150 : S.view === 'spine' ? 1080 : 920; sc.look([460, -950, z + 320], [0, 0, z]); } if (d.has('view') || d.has('pos') || d.first) place(); if (d.first || ['seq', 'TR', 'TE', 'TI', 'FA', 'B0', 'view', 'pos', 'fs', 'gd', 'find'].some(k => d.has(k))) go(); else measure(); }, values: () => { const w = val('wm', {}), g = val('gm', {}), f = val('csf', {}), fa = val('fat', {}), tu = val('tumour', {}), inf = val('infarct', {}); return { w, g, f, fa, tu, inf, gw: fmt(g / Math.max(w, 1e-4), 2), key: m ? m.t.key : '' }; } };
    },
  });
  const R = String.raw;
  App.text.contrast = {
    read: R`
## The two dials
- **TR**, the wait between pulses, decides how much **T1** matters. Short TR: only tissues that recover fast are bright.
- **TE**, the time until listening, decides how much **T2** matters. Long TE: only tissues that keep their signal are bright.
| | Short TE | Long TE |
| Short TR | [[T1\|proto=t1]] | mixed, not used |
| Long TR | [[Proton density\|proto=pd]] | [[T2\|proto=t2]] |

## Bright on T1: a short list
Fat, gadolinium, [[methaemoglobin|proto=t1;find=subdural]] (subacute blood), melanin, thick protein, some calcium, manganese in the basal ganglia of liver patients. Ask which one before you write "enhancement", and compare with the plain T1.

## Bright on T2
Almost every disease, because most of them bring water. T2 finds, T1 and the rest explain.

## The special ones
| Sequence | Trick | Shows |
| [[FLAIR\|proto=flair;find=plaques]] | TI at the null of fluid | Lesions beside the ventricles, subarachnoid blood |
| [[STIR\|proto=stir;view=spine]] | TI at the null of fat | Marrow oedema, near metal |
| [[T2*\|proto=t2s;find=ich]] | No refocusing | Microbleeds, calcium |
| [[MPRAGE\|proto=mprage]] | Inversion plus small flip angles, 3D | Anatomy, volumes |
| [[Balanced SSFP\|proto=ssfp;view=liver]] | Everything refocused, contrast T2/T1 | Heart, fluid, fast |

## Enhancement
Give [[gadolinium|proto=t1;gd=true;find=tumour]]. It shortens T1 of water around it. In the brain it leaves the vessels where the barrier is broken, and normally where there is none: pituitary gland, pineal gland, choroid plexus, dura. After contrast, [[suppress fat|gd=true;fs=true]] in orbit, neck, spine and breast, or enhancement hides in bright fat.

## Fat: four ways to remove it
1. **Spectral saturation.** Fat runs 3.5 ppm slower than water. Works poorly near metal and in uneven fields.
2. **STIR.** Robust, but kills everything with a T1 like fat, **including gadolinium**. Never use STIR to look for enhancement.
3. **Dixon.** Two echoes, [[in phase|seq=GRE;TR=150;FA=70;TE=4.6;view=liver;find=steatosis]] and [[opposed phase|seq=GRE;TR=150;FA=70;TE=2.3;view=liver;find=steatosis]], then add and subtract. A fatty liver loses signal in opposed phase. Out come four pictures: in phase, opposed phase, water only, fat only. Where the field is uneven the computer can mix up the last two: a **fat-water swap**. One region then shows fat where water should be. Look at all four before you call it disease.
4. **Water excitation.** Only water is tipped.`,
    physics: R`
## Spin echo
$$ S \propto \rho \, (1 - e^{-TR/T_1}) \, e^{-TE/T_2} $$

## Inversion recovery
$$ S \propto \rho \, |1 - 2 e^{-TI/T_1} + e^{-TR/T_1}| \, e^{-TE/T_2} \qquad TI_{null} = T_1 \left[ \ln 2 - \ln(1 + e^{-TR/T_1}) \right] $$

## Best contrast between two tissues
For T2, the difference is largest near
$$ TE_{best} = \frac{\ln(T_{2a}/T_{2b})}{1/T_{2b} - 1/T_{2a}} $$
which lies between the two T2 values. The chart shows it: look where two curves are furthest apart.
= Grey to white signal ratio now | gw

## Chemical shift
Fat and water differ by 3.5 ppm, 220 Hz at 1.5 T and 440 Hz at 3 T. They point the same way every 1/220 s = 4.5 ms and opposite in between:
| | 1.5 T | 3 T |
| Opposed phase | 2.3 ms | 1.15 ms |
| In phase | 4.5 ms | 2.3 ms |
Use opposed phase **first**, then in phase. Otherwise T2* loss from iron looks like fat.

## Gadolinium
$$ \frac{1}{T_1} = \frac{1}{T_{1,0}} + r_1 \, C $$
Relaxivity r1 of most agents is 3.5 to 5 per mM per second. An agent with a higher r1, such as gadopiclenol with about 12, does the same with less. How much is given, and to whom, stands on the label of each agent and is not part of this lesson. In tissue T1 wins. In very high concentration, as in the bladder, T2 shortening wins and urine turns **black**.`,
    build: R`
## MR numbers have no unit
CT gives HU. MR gives whatever coil, gain and software produce. The same white matter is 400 on one scanner and 1100 on the next. Before any model:
1. **Bias field correction** (N4) removes the slow shading of the coil.
2. **Normalise.** Z-score inside a brain mask is the usual baseline. Histogram matching or white-matter peak work better across sites.
3. **Resample** to one voxel size.
${'```'}python
import numpy as np, SimpleITK as sitk

img = sitk.ReadImage("t1.nii.gz", sitk.sitkFloat32)
mask = sitk.OtsuThreshold(img, 0, 1, 200)
img = sitk.N4BiasFieldCorrection(img, mask)
a = sitk.GetArrayFromImage(img); m = sitk.GetArrayFromImage(mask) > 0
a = (a - a[m].mean()) / a[m].std()
${'```'}

## Which sequence is this?
Do not trust *SeriesDescription*. Use the physics in the header: RepetitionTime (0018,0080), EchoTime (0018,0081), InversionTime (0018,0082), FlipAngle (0018,1314), ScanningSequence, SequenceVariant, ContrastBolusAgent.
${'```'}python
def weighting(ds):
    seq = ds.ScanningSequence             # "SE", or a list such as ["GR", "IR"]
    tr, te = float(ds.RepetitionTime), float(ds.EchoTime)
    ti = float(ds.get("InversionTime") or 0)
    if "EP" in seq:             return "EPI"    # diffusion, perfusion, function
    if ti > 1500 and te > 70:   return "FLAIR"
    if 100 < ti < 260:          return "STIR"
    if "GR" in seq:             return "T1" if te < 10 else "T2*"   # MPRAGE too
    if te > 60:                 return "T2"
    if 700 < ti < 1200:         return "T1"     # T1 FLAIR
    return "T1" if tr < 900 else "PD"
${'```'}
Rules like these sort the usual brain series. They fail for angiography and balanced sequences, so test them on some hundred series of your own hospital first. A small image classifier can decide the rest, and disagreement between the two flags a series for a human.

## Synthetic MRI
Measure T1, T2 and proton density once, then compute T1, T2, proton density and inversion weightings afterwards, just as this page does from its tissue table. Diffusion and T2* cannot be made this way, and synthetic FLAIR shows more artefacts than a measured one. It also makes endless training data with perfect labels. SynthSeg goes one step further: it paints label maps with random greys, blur and noise, so the network never gets used to one contrast and works on all of them.`,
    try: [['Make fluid black and plaques bright', (S, v) => v.f < .04 && S.seq === 'IR' && S.TE >= 70 && S.find.includes('plaques')], ['Make fat black without suppression', (S, v) => !S.fs && v.fa < .035], ['Enhance the tumour to one and a half times the signal of white matter', (S, v) => S.gd && v.tu > 1.5 * v.w], ['Show a fatty liver in opposed phase', S => S.view === 'liver' && S.find.includes('steatosis') && S.seq === 'GRE' && Math.abs(S.TE - (S.B0 > 2 ? 1.15 : 2.3)) < .3]],
  };
})();
