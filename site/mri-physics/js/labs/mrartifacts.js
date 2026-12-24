// MR artefacts: fault and remedy, computed.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig } = App, { mr, clamp, TAU, rng } = IL, SE = { ...App.MRP.t2, B0: 1.5, flow: 'void' }, T1 = { ...App.MRP.t1, B0: 1.5 }, ax = { plane: 'ax', at: 1672, fov: 230, cy: 4 };
  const wob = (n, a, kind) => { const dx = new Float32Array(n), dy = new Float32Array(n), r = rng(8); let x = 0, y = 0; for (let i = 0; i < n; i++) { if (kind === 'nod') { if (i > n * .38) { x = a * .5; y = a; } if (i > n * .66) { x = -a * .4; y = a * .3; } } else { y = a * Math.sin(TAU * i / 9.3); } dx[i] = x + (r() - .5) * a * .1; dy[i] = y; } return { dx, dy }; };
  // each fault: setup(strength 0..1) → [ options with fault, options with remedy ], texts
  const A = {
    motion: { name: 'Movement', set: k => [{ ...ax, seq: SE, acq: { motion: wob(256, 5 * k, 'nod') } }, { ...ax, seq: SE }], what: k => `head nods by ${fmt(5 * k, 1)} mm`, fix: 'hold still, faster sequence or PROPELLER' },
    ghost: { name: 'Pulsation', set: k => [{ plane: 'ax', at: 1190, fov: 350, coil: .3, nex: 3, seq: { ...T1, seq: 'GRE', TR: 60, TE: 4.6, FA: 40, flow: 'inflow' }, acq: { pulse: { amp: .95 * k, period: 5.3 } } }, { plane: 'ax', at: 1190, fov: 350, coil: .3, nex: 3, seq: { ...T1, seq: 'GRE', TR: 60, TE: 4.6, FA: 40, flow: 'void' } }], what: k => `blood signal varies by ${fmt(95 * k)} %`, fix: 'saturation band below the slice, gating' },
    wrap: { name: 'Wrap-around', set: k => [{ ...ax, seq: SE, acq: { fovp: 1 - .55 * k } }, { ...ax, seq: SE }], what: k => `phase field of view ${fmt(100 - 55 * k)} %`, fix: 'larger field of view or oversampling' },
    shift: { name: 'Chemical shift', set: k => [{ plane: 'ax', at: 1112, fov: 350, seq: { ...T1, B0: 3 }, bw: Math.round(440 - 385 * k), coil: .3, nex: 3, thick: 6, noise: .0015 }, { plane: 'ax', at: 1112, fov: 350, seq: { ...T1, B0: 3 }, bw: 440, coil: .3, nex: 3, thick: 6, noise: .0015 }], what: k => `fat moves ${fmt(447 / (440 - 385 * k), 1)} pixels`, fix: 'higher bandwidth, fat suppression' },
    india: { name: 'Black outlines', set: k => [{ plane: 'ax', at: 1112, fov: 350, seq: { seq: 'GRE', TR: 150, TE: 4.6 - 2.3 * Math.min(1, k / .6), FA: 70, B0: 1.5 }, bw: 440, coil: .3, nex: 3 }, { plane: 'ax', at: 1112, fov: 350, seq: { seq: 'GRE', TR: 150, TE: 4.6, FA: 70, B0: 1.5 }, bw: 440, coil: .3, nex: 3 }], what: k => `TE ${fmt(4.6 - 2.3 * Math.min(1, k / .6), 1)} ms: fat lags water by ${fmt(360 - 180 * Math.min(1, k / .6))}°`, fix: 'choose an in-phase TE (4.6 ms at 1.5 T)' },
    suscept: { name: 'Susceptibility', set: k => { const F = { c: [0, 4, 1604], s: 4, n: 64, nz: 32 }, b = { ...ax, at: 1604, field: F }; return [{ ...b, seq: { seq: 'GRE', TR: 500, TE: 5 + 45 * k, FA: 25, B0: 3 }, deph: { thick: 5, te: 5 + 45 * k }, bw: 120 }, { ...b, seq: { ...SE, B0: 3 }, bw: 260 }]; }, what: k => `gradient echo, TE ${fmt(5 + 45 * k)} ms, 3 T`, fix: 'spin echo, short TE, thin slices' },
    epi: { name: 'Echo-planar distortion', set: k => { const F = { c: [0, 4, 1618], s: 4, n: 64, nz: 32 }, b = { ...ax, at: 1618, field: F, seq: { seq: 'DWI', TR: 5000, TE: 80, b: 0, B0: 3, fatsat: true }, nx: 128, ny: 128 }; return [{ ...b, acq: { epi: 20 + 60 * k } }, { ...b, acq: { epi: (20 + 60 * k) / 5 } }]; }, what: k => `readout lasts ${fmt(20 + 60 * k)} ms`, fix: 'parallel imaging, segments, reversed-phase correction' },
    gibbs: { name: 'Truncation (Gibbs)', set: k => [{ plane: 'sag', at: 0, fov: 260, cy: 4, cz: 1600, seq: SE, ny: Math.round(256 - 176 * k), rec: { hann: false }, noise: .001 }, { plane: 'sag', at: 0, fov: 260, cy: 4, cz: 1600, seq: SE, ny: 256, noise: .001 }], what: k => `${Math.round(256 - 176 * k)} phase steps`, fix: 'more phase steps, filter' },
    zipper: { name: 'Zipper', set: k => [{ ...ax, seq: SE, acq: { zipper: .32 * k } }, { ...ax, seq: SE }], what: () => 'radio signal enters the room', fix: 'close the door, remove the source' },
    spike: { name: 'Spike (herringbone)', set: k => [{ ...ax, seq: SE, acq: { spike: [[24, -17, 40 * k]] } }, { ...ax, seq: SE }], what: () => 'one false sample in 65,536', fix: 'repeat the scan, service: loose metal, dry air' },
    cross: { name: 'Crosstalk', set: k => [{ plane: 'sag', at: 0, fov: 300, cy: 10, cz: 1075, seq: { ...SE, TR: 4000 }, cross: k, noise: .003 }, { plane: 'sag', at: 0, fov: 300, cy: 10, cz: 1075, seq: { ...SE, TR: 4000 }, noise: .003 }], what: () => 'slices of two stacks cross', fix: 'gap between slices, no crossing over the canal' },
    shade: { name: 'Dielectric shading', set: k => [{ plane: 'ax', at: 1165, fov: 350, seq: { ...SE, B0: 3 }, shade: k, noise: .004 }, { plane: 'ax', at: 1165, fov: 350, seq: { ...SE, B0: 3 }, noise: .004 }], what: () => 'RF waves cancel in the abdomen at 3 T', fix: 'two transmit channels, dielectric pads, 1.5 T' },
  };
  /** Two faults that act on the finished picture: saturation where slice stacks cross, and RF shading. */
  const post = App.MRPOST = (o, img) => { if (!o.cross && !o.shade) return img; const out = Float32Array.from(img), n = 256; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i / n - .5) * o.fov, y = (j / n - .5) * o.fov; let g = 1; if (o.cross) for (let s = -2; s <= 2; s++) { const u = Math.abs((y - s * 36 + 8) * .96 + x * .28); g *= 1 - .8 * o.cross * Math.exp(-((u / 5) ** 4)); } if (o.shade) g = 1 - o.shade * .85 * Math.exp(-(((x - 30) / 62) ** 2 + ((y + 28) / 40) ** 2)) + o.shade * .35 * Math.exp(-(((x + 118) / 36) ** 2 + (y / 60) ** 2)); out[j * n + i] *= g; } return out; };
  App.MRART = A;
  App.station({
    id: 'mrartifacts', title: 'MR artefacts', find: 'MR artefact motion ghosting pulsation wrap aliasing chemical shift India ink susceptibility Gibbs truncation zipper spike herringbone crosstalk dielectric EPI distortion magic angle fat suppression failure',
    lede: 'Each fault is made the way a scanner makes it, in the raw data or in the field, and repaired beside it.',
    state: { a: 'motion', s: 60, dir: 'ap' },
    build(c) {
      const { S, ui } = c; c.layout('"a b c" 1fr "a b d" 1fr / minmax(0,1.32fr) minmax(0,1.32fr) minmax(0,1fr)'); const f = c.film('a', { cap: 'With the fault', window: false }), r = c.film('b', { cap: 'With the remedy', window: false }), k = c.film('c', { cap: 'Raw data', window: false }), e = c.film('d', { cap: 'Difference', window: false }); let err = 0;
      const go = c.live(async (draft, stale) => {
        const q = A[S.a], [o1, o2] = q.set(S.s / 100); f.busy(.4); r.busy(.4); const sw = S.dir === 'lr', run = o => App.sim.mrScan(c, { findings: [], ...o, wantK: true, acq: { ...o.acq, swap: sw }, rec: { ...o.rec } }), [x, y] = await Promise.all([run(o1), run(o2)]); if (stale()) return; f.busy(null); r.busy(null);
        const A1 = post(o1, x.img), A2 = post(o2, y.img), w = App.sim.mrWindow(A2, .985), w1 = S.a === 'suscept' ? App.sim.mrWindow(A1, .985) : w, fp = o1.acq && o1.acq.fovp || 1, base = { w: 256, h: 256, mm: o1.fov / 256, key: S.a, win: false, fmt: v => fmt(v * 1000) }; f.set({ ...base, a: A1, ...w1, mm: sw ? [base.mm * fp, base.mm] : [base.mm, base.mm * fp] }); r.set({ ...base, a: A2, ...w }); f.caption('With the fault', q.what(S.s / 100)); r.caption('With the remedy', q.fix); f.corner('tl', o1.plane === 'sag' ? 'A' : 'R');
        const n = x.k.nx, m = x.k.ny, L = new Float32Array(n * m); let mx = 0; for (let i = 0; i < L.length; i++) { L[i] = Math.log(1 + 400 * Math.hypot(x.k.re[i], x.k.im[i])); mx = Math.max(mx, L[i]); } k.set({ a: L, w: n, h: m, mm: [1, n / m], wc: mx * .52, ww: mx * .9, key: 'k' + S.a, win: false, fmt: () => '' }); k.caption('Raw data', sw ? 'phase runs left to right' : 'phase runs up and down'); const D = new Float32Array(65536); let s = 0, t = 0; const z = S.a === 'suscept' || S.a === 'wrap' ? 0 : 1; for (let i = 0; i < 65536; i++) { D[i] = (A1[i] - A2[i]) * z; s += (A1[i] - A2[i]) ** 2; t += A2[i] ** 2; } err = Math.sqrt(s / t); if (!z) { e.set({ a: new Float32Array(65536).fill(-9), w: 256, h: 256, wc: 0, ww: 1, key: 'none', win: false, fmt: () => '' }); e.message(S.a === 'wrap' ? 'Another field of view, so no difference picture.' : 'Different contrast, so no difference picture. Look at the frontal sinus and the petrous bones.'); } else { e.message(null); e.set({ a: D, w: 256, h: 256, wc: 0, ww: w.ww * 1.1, map: 'diff', key: 'd' + S.a, win: false, fmt: v => fmt(v * 1000) }); } c.touch();
      });
      c.console(ui.group('Artefact!', ui.seg('a', null, Object.entries(A).map(([q, v]) => [q, v.name]))), ui.group('How bad', ui.slider('s', 'Severity', 0, 100, 5, { unit: '%' }), ui.seg('dir', 'Phase direction', [['ap', 'Up and down'], ['lr', 'Left to right']])), ui.group('Notes', ui.read(() => [['Meaning', A[S.a].what(S.s / 100)], ['Remedy', A[S.a].fix], S.a === 'suscept' || S.a === 'wrap' ? null : ['Difference', fmt(err * 100) + ' %']])));
      return { update() { go(); }, values: () => ({ err: fmt(err * 100) + ' %', e: err }) };
    },
  });
  const R = String.raw;
  App.text.mrartifacts = {
    read: R`
## Which direction does it run?
The fastest way to a diagnosis. Along **phase**: movement, pulsation, wrap, echo-planar distortion. Along **frequency**: chemical shift. In both: Gibbs, susceptibility. Now swap the [[phase direction|a=motion;dir=lr]] and see it turn.

| Artefact | Looks like | Cause | Remedy |
| [[Movement\|a=motion]] | Repeated edges along phase | Position changes between lines | Calm the patient, speed, rotating strips |
| [[Pulsation\|a=ghost]] | Row of ghosts of a vessel | Blood signal changes from line to line | Saturation band, gating, swap phase |
| [[Wrap-around\|a=wrap]] | Nose at the back of the head | Field of view too small | Oversample, swap |
| [[Chemical shift\|a=shift]] | Dark and bright rim at fat borders | Fat runs at another frequency | More bandwidth |
| [[Black outlines\|a=india]] | Ink line around organs | Opposed-phase TE in gradient echo | In-phase TE |
| [[Susceptibility\|a=suscept]] | Signal hole near air or metal | Field uneven, T2* loss | Spin echo, short TE |
| [[Echo-planar distortion\|a=epi]] | Stretched frontal lobe | Slow walk along phase | Parallel imaging |
| [[Gibbs\|a=gibbs]] | Fine lines beside sharp borders, false {{syrinx}} | Too few samples | More phase steps |
| [[Zipper\|a=zipper]] | Dotted line | Outside radio signal | Door, devices |
| [[Spike\|a=spike]] | Fabric pattern over everything | Electric spark | Service |
| [[Crosstalk\|a=cross]] | Dark bands across spine | Slices overlap | Gaps, angle |
| [[Dielectric shading\|a=shade]] | Dark patch in the abdomen at 3 T | RF wavelength like body width | Two transmitters |

## Three that this page cannot show
- **Magic angle.** Tendons at 55° to the field are bright at short TE. Check on T2: a tear stays bright, the magic angle fades.
- **Failed fat suppression.** One region of fat stays bright, or water is suppressed instead. Neck and ankles are typical. Compare with STIR.
- **Metal.** Holes with bright rims. Use spin echo with high bandwidth, thin slices, special sequences (VAT, SEMAC, MAVRIC), 1.5 T.

! Artefacts can also help. Signal that drops **inside** an adrenal nodule on the opposed-phase picture shows fat in its cells and speaks for an adenoma. A black **outline** only shows a border between fat and water, as around a myelolipoma. Blooming finds microbleeds, flow voids show vessels.`,
    physics: R`
## Movement
A shift d between two lines multiplies a line with a phase:
$$ S(k) \rightarrow S(k) \, e^{-2\pi i k d} $$
Lines along frequency are read in milliseconds and see no movement. Lines along phase are seconds apart and do. So ghosts always run along phase, whatever the direction of movement.

## Distance between ghosts
For a rhythm of period T, in a sequence that reads one line per TR:
$$ \Delta = \frac{TR \cdot N_y \cdot N_{avg}}{T} \; \text{pixels} $$
With a train of echoes the distance shrinks by about the length of the train and depends on the order of the lines.

## Chemical shift in pixels
$$ n = \frac{3.5 \cdot 10^{-6} \cdot f_0}{BW_{pixel}}, \quad f_0 = \frac{\gamma}{2 \pi} B_0 $$

## Echo planar
One blip along phase takes the time of a full line, so the effective bandwidth along phase is only 10 to 30 Hz per pixel. A field error of 100 Hz moves tissue by 3 to 10 pixels:
$$ \Delta y = \frac{\Delta f}{BW_{phase}} $$
Parallel imaging with factor R shortens the walk and divides the shift by R.

## Gibbs
Cutting the Fourier series leaves an overshoot of 9 % at a sharp border, no matter how many samples. More samples only make it narrower.

## Where the field error here comes from
The page takes the air spaces of the virtual patient, computes the disturbance of the field as a convolution with a magnetic dipole, removes what a linear shim can remove, and uses the rest in Hz.
= Difference to the repaired picture | err`,
    build: R`
## Correct distortion like the pros
Take the same echo-planar picture twice with opposite phase direction. Distortion turns round, so the field can be computed and removed. That is **topup** in FSL:
${'```'}bash
fslmerge -t both ap_b0 pa_b0
printf "0 -1 0 0.05\n0 1 0 0.05\n" > acq.txt      # direction and readout time (s)
topup --imain=both --datain=acq.txt --config=b02b0.cnf --out=field
eddy --imain=dwi --mask=mask --acqp=acq.txt --index=index.txt --bvecs=bvecs --bvals=bvals --topup=field --out=clean
${'```'}
The rows in *acq.txt* must fit the data. If both carry the same sign, nothing is repaired. If they are only swapped, and topup and eddy get the same file, the pictures still come out right, but the field map has the wrong sign. A readout time that is wrong by the same factor everywhere cancels in topup and eddy, but then the field map has the wrong unit. Always look at an overlay with the T1 picture.

## Automatic quality control
| Fault | Simple measure |
| Movement | Signal in air along phase against air along frequency |
| Wrap | Tissue touching the border on two opposite sides |
| Spikes | Single outliers in the log of k-space |
| Shading | Ratio of bias field maximum and minimum |
Tools: MRIQC for brain. Better than a yes or no: store the numbers and look at the worst 5 %.

## Simulate to train
Real artefact examples are rare and never come with a clean twin. Simulated ones come in pairs, as here. Damage k-space of clean scans and train a detector or a corrector. TorchIO has RandomMotion, RandomGhosting, RandomSpike and RandomBiasField ready to use.`,
    try: [['Turn the ghosts by 90°', S => S.a === 'motion' && S.dir === 'lr'], ['Fold the picture strongly', S => S.a === 'wrap' && S.s >= 80], ['Shift fat by more than 4 pixels', S => S.a === 'shift' && 447 / (440 - 3.85 * S.s) > 4], ['See the false line in the spinal cord', S => S.a === 'gibbs' && S.s >= 60]],
  };
})();
