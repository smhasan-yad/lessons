// CT artefacts: ten causes, each beside its remedy.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig } = App, { ct, clamp, TAU, id } = IL, D = Math.PI / 180, W = App.WINDOWS, body = { fov: 340, bow: 'body', opts: { region: 'trunk' } }, headV = { fov: 236, cy: 5, bow: 'head', kernel: 'brain', opts: { region: 'head' } }, lin = (a, b, s) => a + (b - a) * s;
  // every entry: with the problem, with the remedy, what the slider means. s runs from 0 to 1.
  const A = {
    cup: { name: 'Cupping', win: [0, 160], of: s => { const r = lin(60, 160, s), p = { z: 0, fov: 340, bow: 'none', phantom: [[id.csf, 0, 0, r]], mAs: 600, slice: 10 }; return [{ ...p, water: false }, { ...p, water: true }]; }, say: s => 'Water ' + fmt(lin(12, 32, s)) + ' cm wide', fix: 'Correction for water' },
    bone: { name: 'Beam hardening', win: [40, 90], of: s => { const k = Math.round(lin(14, 8, s)) * 10, p = { ...headV, z: 1614, kVp: k, mAs: 500, slice: 5, sub: [-1.2, 1.2] }; return [p, { ...p, bone: true }]; }, say: s => Math.round(lin(14, 8, s)) * 10 + ' kVp', fix: 'Correction for bone' },
    metal: { name: 'Metal', win: [40, 500], of: s => { const k = Math.round(lin(14, 8, s)) * 10, p = { ...body, fov: 380, z: 908, kVp: k, mAs: 250, opts: { region: 'trunk', findings: ['hip'] } }; return [p, { ...p, mar: true }]; }, say: s => Math.round(lin(14, 8, s)) * 10 + ' kVp', fix: 'Metal artefact reduction' },
    starve: { name: 'Photon starvation', win: [40, 500], of: s => { const m = Math.round(Math.exp(lin(Math.log(90), Math.log(6), s))), p = { ...body, fov: 380, z: 908, kVp: 100, mAs: m, slice: 2.5 }; return [{ ...p, adaptive: false }, { ...p, adaptive: true, mAs: m * 1.6 }]; }, say: s => Math.round(Math.exp(lin(Math.log(90), Math.log(6), s))) + ' mAs', fix: 'Raw-data filter, more mA sideways' },
    motion: { name: 'Movement', win: [40, 110], of: s => { const n = 600, d = lin(0, 7, s), sh = new Float32Array(n * 3); for (let v = 0; v < n; v++) { const u = 1 / (1 + Math.exp(-(v / n - .7) * 60)); sh[v * 3] = d * u; sh[v * 3 + 2] = d * u * .9 * D; } const p = { ...headV, z: 1672, nv: n, mAs: 300 }; return [{ ...p, shift: sh, shiftKey: 'm' + d }, { ...p, nv: 396, arc: 237.6 * D, mAs: 300 * .66 }]; }, say: s => fmt(lin(0, 7, s), 1) + ' mm in mid-turn', fix: 'Faster: only the first 238°' },
    ring: { name: 'Rings', win: [38, 70], of: s => { const e = lin(.002, .03, s), g = new Float32Array(736).fill(1); for (const [k, q] of [[392, 1], [431, -1], [432, -1], [470, .8], [330, .7], [505, -1.2]]) g[k] = 1 + e * q; const p = { ...headV, z: 1690, mAs: 400, kernel: 'std' }; return [{ ...p, gain: g }, p]; }, say: s => 'Channels off by ' + fmt(lin(.2, 3, s), 1) + ' %', fix: 'Air calibration' },
    trunc: { name: 'Truncation', win: [60, 500], of: s => { const r = lin(170, 100, s), p = { ...body, z: 1112, trunc: r, mAs: 250 }; return [p, { ...p, extend: true }]; }, say: s => 'Measured field ' + fmt(lin(34, 20, s)) + ' cm', fix: 'Projections continued by estimate' },
    views: { name: 'Too few views', win: [40, 400], of: s => { const n = Math.round(Math.exp(lin(Math.log(400), Math.log(36), s))), p = { ...body, z: 1112, mAs: 300 }; return [{ ...p, nv: n }, { ...p, nv: 900 }]; }, say: s => Math.round(Math.exp(lin(Math.log(400), Math.log(36), s))) + ' views', fix: '900 views' },
    pv: { name: 'Partial volume', win: [40, 120], of: s => { const t = lin(2, 20, s), n = 9, p = { ...headV, z: 1590, mAs: 400 }; return [{ ...p, slice: t, sub: Array.from({ length: n }, (_, i) => ((i + .5) / n - .5) * t) }, { ...p, slice: 1.2, sub: [0], bone: true }]; }, say: s => fmt(lin(2, 20, s)) + ' mm slice', fix: '1.2 mm slice' },
    mill: { name: 'Helical windmill', win: [40, 400], of: s => { const h = lin(.5, 9, s), n = 9, k = 7, zs = Array.from({ length: n }, (_, i) => (i / (n - 1) - .5) * h), p = { ...headV, kernel: 'std', z: 1596, mAs: 400, slice: 4, nv: 600 }; return [{ ...p, zs, zOf: v => { const u = v / 600 * k % 1; return Math.round(u * (n - 1)); } }, { ...p, sub: [-1, 1] }]; }, say: s => 'Rows ' + fmt(lin(.5, 9, s), 1) + ' mm apart', fix: 'Thin rows, lower pitch' },
  };
  App.CTART = A;
  App.station({
    id: 'ctartifacts', title: 'CT artefacts', find: 'beam hardening cupping streak metal artifact reduction MAR photon starvation motion ring truncation undersampling partial volume helical windmill cone beam',
    lede: 'Every fault is made in the raw data, shown beside its remedy, and subtracted from it. The raw data tell you where it came from.',
    state: { a: 'metal', s: 60, swap: false },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.5fr "c d" 1fr / minmax(0,1fr) minmax(0,1fr)'); const f1 = c.film('a', { cap: 'With the fault' }), f2 = c.film('b', { cap: 'With the remedy' }), sg = c.film('c', { cap: 'Raw data', sub: 'one row per view', window: false, fmt: v => fmt(v, 1) + ' g/cm²' }), df = c.film('d', { cap: 'Difference', sub: 'blue is too dark, orange too bright', window: false }); let st = null; const E = () => A[S.a];
      const go = c.live(async (draft, stale) => {
        const e = E(), s = S.s / 100, [p, q] = e.of(s), more = { draft: draft && !p.gain && !p.shift && !p.zs, keep: true }; f1.busy(.05); const r = await App.sim.ctScan(c, { ...p, ...more, progress: x => f1.busy(x === null ? null : x * .5) }); if (stale()) return; show(f1, r, p, e); sino(r);
        const t = await App.sim.ctScan(c, { ...q, ...more, progress: x => f1.busy(x === null ? null : .5 + x * .5) }); if (stale()) return; show(f2, t, q, e); f1.busy(null); const d = new Float32Array(r.img.length); if (r.n === t.n) for (let i = 0; i < d.length; i++) d[i] = r.img[i] - t.img[i]; const k = Math.min(400, e.win[1]) * .8; df.set({ a: d, w: r.n, h: r.n, mm: p.fov / r.n, wc: 0, ww: k * 2, map: 'diff', crop: p.bow === 'body' ? .76 : 1, unit: 'HU', key: S.a + 'd', win: false });
        const roi = (im, x, y, w) => IL.roi(im, r.n, r.n, (x + p.fov / 2) / p.fov * r.n, (y + p.fov / 2) / p.fov * r.n, w / p.fov * r.n); st = { sd: err(r, S.a === 'pv' ? t : r), sd2: err(t), mid: roi(r.img, 0, 0, 12).mean, mid2: roi(t.img, 0, 0, 12).mean }; c.touch();
      });
      // error against the known patient, in soft tissue away from bone and gas
      const err = (r, ref = r) => { const G = ref.grid, M = ref.maps, pv = S.a === 'pv', k = pv ? Math.round(2 * r.n / G) : 0, far = []; if (pv) for (let b = -6; b <= 6; b += 2) for (let a = -6; a <= 6; a += 2) far.push([a, b]); else far.push([7, 0], [-7, 0], [0, 7], [0, -7]);   // partial volume: compare both with the thin slice itself, averaged a little to take out the noise
        const at = (i, j) => { if (!k) return r.img[j * r.n + i]; let s = 0, n = 0; for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) { const p = (j + b) * r.n + i + a; if (p >= 0 && p < r.img.length) { s += r.img[p]; n++; } } return s / n; }, hu = (x, y) => { const q = (y * G + x) * 4; return 1000 * (M[q] + 1.355 * M[q + 1] + 30 * M[q + 3] - 1); }; let s = 0, n = 0; for (let y = 8; y < G - 8; y += 3) for (let x = 8; x < G - 8; x += 3) { const v = hu(x, y); if (v < -160 || v > 200) continue; let ok = true; for (const [a, b] of far) { const u = hu(x + a, y + b); if (Math.abs(u - v) > 60) { ok = false; break; } } if (!ok) continue; const i = Math.round((x + .5) / G * r.n - .5), j = Math.round((y + .5) / G * r.n - .5), d = clamp(at(i, j) - v, -800, 800); s += d * d; n++; } return Math.sqrt(s / Math.max(1, n)); };
      const low = t => /^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
      function show(f, r, p, e) { f.set({ a: r.img, w: r.n, h: r.n, mm: p.fov / r.n, wc: e.win[0], ww: e.win[1], unit: 'HU', key: S.a, crop: p.bow === 'body' ? .76 : 1 }); if (S.a !== 'cup') f.corner('tl', 'R'); else f.corner('tl', ''); }
      function sino(r) { let m = 0; for (const v of r.p) if (v > m) m = v; const nd = r.geo.nd, nv = r.geo.nv; sg.set({ a: r.p, w: nd, h: nv, mm: [1, nd / nv * .52], wc: m * .5, ww: m, key: 'k' + Math.random(), win: false }); }
      c.console(ui.group('Artefact!', ui.seg('a', null, Object.entries(A).map(([k, v]) => [k, v.name]))), ui.group('How bad', ui.slider('s', 'Severity', 0, 100, 5, { unit: '%' }), ui.read(() => [['Meaning', E().say(S.s / 100)], ['Remedy', E().fix]])), ui.group('Error in soft tissue', ui.read(() => st ? [...(S.a === 'pv' ? [['Averaged over', '4 mm']] : []), ['With the fault', fmt(st.sd) + ' HU', st.sd > st.sd2 * 1.4 ? 'warn' : ''], ['With the remedy', fmt(st.sd2) + ' HU', 'ok'], ...(S.a === 'cup' ? [['Centre, with fault', fmt(st.mid) + ' HU'], ['Centre, corrected', fmt(st.mid2) + ' HU']] : [])] : [['With the fault', '…']])));
      return { update(d) { f1.caption('With the fault', low(E().say(S.s / 100))); f2.caption('With the remedy', low(E().fix)); go(); }, values: () => ({ err: st ? fmt(st.sd) + ' HU' : '…', e: st ? st.sd : 0 }) };
    },
  });
  const R = String.raw;
  App.text.ctartifacts = {
    read: R`
## Recognise, explain, repair
| Artefact | Looks like | Cause | Remedy |
| [[Cupping\|a=cup]] | Centre of a uniform object too dark | The beam hardens on its way, the middle seems to absorb less | Water correction (every scanner), bowtie filter |
| [[Beam hardening\|a=bone]] | Dark bands between dense bones, typically between the petrous bones | Two dense objects in one line | Higher kVp, bone correction, dual energy at high keV |
| [[Metal\|a=metal]] | Black and white streaks | Hardening, starvation, scatter and edges together | {{MAR}} software, higher kVp, tilt, thinner rows |
| [[Photon starvation\|a=starve]] | Fine horizontal streaks through shoulders or pelvis | Too few photons along the longest path | Current modulation, arms up, raw-data filter |
| [[Movement\|a=motion]] | Double contours, streaks from edges | The patient changed between views | Faster turn, breath hold, gating, half scan |
| [[Rings\|a=ring]] | Circles around the centre | One detector channel reads wrong in every view | Air calibration, repair |
| [[Truncation\|a=trunc]] | Bright rim at the edge of the field, wrong HU | Part of the body lies outside the measured field | Centre the patient, extended field of view |
| [[Too few views\|a=views]] | Fine rays far from dense edges | Not enough angles | More views per turn |
| [[Partial volume\|a=pv]] | Grey smears near bone, density that is not there | Different tissues in one voxel | Thin slices |
| [[Windmill\|a=mill]] | Spokes that turn as you scroll | Table moves between views, rows too far apart | Lower pitch, thinner rows |

! A quick test: **does it turn when you scroll?** Then it is helical. **Is it a perfect circle around the isocentre?** Then it is the detector. **Does it follow lines through dense objects?** Then it is the beam.

## Do not call these disease
- Dark band across the pons: beam hardening, not infarct.
- Low density in the aortic root, moving with the pulse: movement, not dissection.
- Streaks from dense contrast in the superior vena cava: not embolism.
- Metal reduction can invent new shadows next to an implant. Always look at the uncorrected series as well.`,
    physics: R`
## Why one ray lies
Reconstruction assumes that each ray gives the sum of attenuation along a line. The scanner measures
$$ y = -\ln \frac{\int N(E)\,E\,e^{-\int \mu(E)\,dl}\,dE}{\int N(E)\,E\,dE} $$
which is less than proportional for thick or dense objects, since soft photons leave the beam first. Any mismatch between rays that cross the same point appears as a streak along those rays.
= Average error now | err

## Metal, step by step
The remedy here is the oldest one: find the metal shadow in the sinogram, delete it, bridge it by interpolation from both sides, reconstruct, put the metal back. The bridge is a guess, so fine detail next to the implant suffers. Modern versions first subtract a tissue-class prior (normalised MAR) and repeat (iterative MAR).

## Rings
A channel at distance s from the central ray sees the same radius from every angle:
$$ r = R_F \sin\gamma $$
An error of only [[0.5 %|a=ring;s=25]] gives a visible ring. In an object of uniform density the ring of the innermost channels is the strongest, since its error is spread over the shortest circle.

## Movement
Data from before and after the movement do not agree. The [[half scan|a=motion;s=70]] uses only the first 238°, which is enough to reconstruct. The price is noise, because a third of the photons is thrown away.`,
    build: R`
## A recipe for clean-up code
1. **Work in projection space when you can.** An artefact that is a mess in the picture is often a single line in the sinogram: a ring is one column, starvation is a few rows, metal is a sine band.
2. **Without raw data**, project the picture yourself, repair, and reconstruct (as pseudo raw data). Kernel, window and rounding to whole HU limit the result.

${'```'}python
def ring_filter(sino, size=9):
    """Remove columns that differ from their neighbours in every view."""
    from scipy.ndimage import median_filter
    column = sino.mean(axis=0)
    stripe = column - median_filter(column, size)
    return sino - stripe
${'```'}

## Why it matters for AI
- A model for haemorrhage may read a beam-hardening band as blood. Train with artefacts, and measure performance for scans with and without.
- Simulate: take a clean scan, project, add the fault, reconstruct. You know the truth for each voxel. This page does precisely that.
- Reject or flag before inference: field truncated, metal above 3000 HU, noise in air too high, slices missing.
- With metal artefact reduction or an extended field of view a part of the picture is **estimated**. No standard element says so. Look for hints in *ConvolutionKernel*, *SeriesDescription* and the private elements of the vendor.`,
    try: [['Make rings and find them in the raw data', S => S.a === 'ring'], ['Find the tube voltage with the smallest metal error', (S, v) => S.a === 'metal' && v.e > 0 && S.s <= 10], ['Show that thick slices darken the posterior fossa', S => S.a === 'pv' && S.s >= 60], ['Freeze movement of 5 mm or more', S => S.a === 'motion' && S.s >= 72]],
  };
})();
