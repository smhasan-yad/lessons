// Hounsfield units, windows, regions of interest.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig, pen } = App, { ct, clamp, T, id, roi } = IL, W = App.WINDOWS, PH = { none: ['None', -1], art: ['Arterial', 36], port: ['Portal', 72], late: ['Delayed', 220] }, DOSE = { ml: 100, conc: 350, rate: 3.5, weight: 75, co: 6.2, end: 240 }, f = v => Math.sign(v) * Math.log(1 + Math.abs(v) / 80), inv = y => Math.sign(y) * 80 * (Math.exp(Math.abs(y)) - 1), F0 = f(-1000), F1 = f(3000);
  const NAMES = [[-1000, 'Air'], [-840, 'Lung'], [-100, 'Fat'], [45, 'Soft tissue'], [70, 'Fresh blood'], [300, 'Contrast'], [1000, 'Dense bone']];
  App.station({
    id: 'hu', title: 'Hounsfield units and windows', find: 'HU CT number window level width ROI region of interest density attenuation partial volume lung window bone window brain window stroke subdural',
    lede: 'Every pixel is a measurement. Drag the slice through the patient, put the circle on a tissue and read what it is.',
    state: { z: 1112, kVp: 120, mAs: 200, slice: 5, kernel: 'soft', wc: 50, ww: 400, phase: 'none', find: ['cyst'], x: -84, y: 10, r: 8 },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.35fr "c b" .65fr / minmax(0,.9fr) minmax(0,1.1fr)'); const head = () => S.z > 1500, V = () => head() ? { fov: 236, cy: 5, region: 'head', bow: 'head' } : { fov: S.z > 1190 ? 360 : 340, cy: 0, region: 'trunk', bow: 'body' };
      const sc = c.scene('a', { eye: [820, -1820, 1580], at: [0, 0, 1310], up: [0, 0, 1], min: 500, max: 5000, fov: 27, hint: 'Drag the slice up or down' }), film = c.film('b', { cap: 'CT, 5 mm', onPick(x, y) { const v = V(), k = v.fov / film.im.w; S.x = Math.round((x + .5) * k - v.fov / 2); S.y = Math.round((y + .5) * k - v.fov / 2 + v.cy); }, onWheel(d) { S.z = clamp(S.z - d * 4, 870, 1738); return true; }, onWindow(a, b) { S.wc = Math.round(a); S.ww = Math.round(b); } }), rule = c.graphic('c', { cap: 'The scale, and the part you see', paint: ruler, onPick: grab, cursor: 'ew-resize' });
      const sl = App.slicer(sc, { get: () => S.z, set: z => { S.z = Math.round(z); }, lo: 870, hi: 1738 }); let cur = null, m = null, hist = null;
      const go = c.live(async (draft, stale) => {
        const v = V(), t = PH[S.phase][1], conc = t < 0 ? null : IL.kin.labels(App.sim.kinetics(DOSE), t), o = { z: S.z, fov: v.fov, cy: v.cy, bow: v.bow, opts: { findings: S.find, region: v.region }, conc, concKey: S.phase, sub: S.slice > 7 ? [-.4, -.13, .13, .4].map(k => k * S.slice) : S.slice > 2 ? [-.25 * S.slice, .25 * S.slice] : [0], slice: S.slice, kVp: S.kVp, mAs: S.mAs, kernel: S.kernel };
        if (draft && App.gpu.vols[v.region]) { const a = App.sim.ctFast({ region: v.region, z: S.z, fov: v.fov, cy: v.cy, slice: S.slice, art: conc ? conc[id.bart] * 29 : 0, ven: conc ? conc[id.bven] * 29 : 0 }); if (a) { put(a, 320, v, null, 0); return; } }
        const r = await App.sim.ctScan(c, Object.assign(o, { draft, progress: p => film.busy(p) })); if (stale() && draft) return; put(r.img, r.n, v, r.lab, r.grid);
      });
      function put(a, n, v, lab, grid) { cur = { a, n, v, lab, grid }; film.set({ a, w: n, h: n, mm: v.fov / n, wc: S.wc, ww: S.ww, unit: 'HU', key: 'hu', crop: head() ? 1 : .76 }); film.corner('tl', 'R').corner('bl', `z ${fmt(S.z)} mm`); sl.move(S.z, v.fov, 0, v.cy); sl.show(film); const H = new Float32Array(120); for (let i = 0; i < a.length; i++) if (a[i] > -990) { const k = Math.floor((f(a[i]) - F0) / (F1 - F0) * 120); if (k >= 0 && k < 120) H[k]++; } hist = H; measure(); }
      function measure() { if (!cur) return; const { a, n, v } = cur, k = n / v.fov, x = (S.x + v.fov / 2) * k - .5, y = (S.y - v.cy + v.fov / 2) * k - .5; m = roi(a, n, n, x, y, S.r * k); m.x = x; m.y = y; const u = cur.lab && cur.lab[clamp(Math.round((y + .5) * cur.grid / n), 0, cur.grid - 1) * cur.grid + clamp(Math.round((x + .5) * cur.grid / n), 0, cur.grid - 1)]; if (cur.lab) m.t = T[u]; film.marks([{ ring: [x, y, S.r * k, S.r * k], exact: true, text: `${fmt(m.mean)} HU`, at: [x + S.r * k + 6, y - S.r * k - 4] }]); rule.redraw(); c.touch(); }
      const box = v => [12, 32, v.w - 24, v.h - 100], X = (b, hu) => b[0] + (f(clamp(hu, -1000, 3000)) - F0) / (F1 - F0) * b[2];
      function ruler(g, w, h, t, v) {
        const b = box({ w, h }), lo = S.wc - S.ww / 2, hi = S.wc + S.ww / 2, y = b[1] + b[3]; if (hist) { let mx = 0; for (const q of hist) mx = Math.max(mx, q); g.fillStyle = 'rgba(221,92,134,.55)'; g.beginPath(); g.moveTo(b[0], y); for (let i = 0; i < 120; i++) g.lineTo(b[0] + (i + .5) / 120 * b[2], y - Math.pow(hist[i] / mx, .45) * b[3]); g.lineTo(b[0] + b[2], y); g.fill(); }
        const gr = g.createLinearGradient(X(b, lo), 0, Math.max(X(b, hi), X(b, lo) + 1), 0); for (let i = 0; i <= 10; i++) { const hu = lo + (hi - lo) * i / 10, p = (X(b, hu) - X(b, lo)) / Math.max(1e-6, X(b, hi) - X(b, lo)), q = Math.round(i * 25.5); gr.addColorStop(clamp(p, 0, 1), `rgb(${q},${q},${q})`); } g.fillStyle = gr; g.fillRect(b[0], y + 3, b[2], 15); g.strokeStyle = '#40597a'; g.strokeRect(b[0] + .5, y + 3.5, b[2] - 1, 14);
        g.fillStyle = 'rgba(255,225,77,.09)'; g.fillRect(X(b, lo), b[1], X(b, hi) - X(b, lo), b[3]); for (const q of [lo, hi]) { pen.line(g, [[X(b, q), b[1]], [X(b, q), y + 22]], { color: '#ffe14d', width: 1.6 }); g.fillStyle = '#ffe14d'; g.fillRect(X(b, q) - 3, y + 6, 6, 9); }
        for (const q of [-1000, -500, -100, 0, 100, 500, 1000, 3000]) pen.text(g, fmt(q), clamp(X(b, q), 18, w - 16), y + 29, { align: 'center', color: '#93a9c0' }); NAMES.forEach(([q, s], i) => { const x = X(b, q); if (w < 330 && i % 2) return; pen.text(g, s, clamp(x, 14, w - 34), y + 45 + (i % 2) * 15, { align: 'center', color: '#c5d5e4' }); }); if (m) { const x = X(b, m.mean); pen.arrow(g, x, b[1] + 2, x, y - 2, { color: '#ffe14d' }); pen.text(g, 'circle', x + 6, b[1] + 10, { hand: true, color: '#ffe14d' }); }
      }
      let gr = null; function grab(x, y, ph, v) { const b = box(v), hu = inv(F0 + clamp((x - b[0]) / b[2], 0, 1) * (F1 - F0)), lo = S.wc - S.ww / 2, hi = S.wc + S.ww / 2; if (ph === 'hover') return; if (ph === 'down') { const a = Math.abs(x - X(b, lo)), e = Math.abs(x - X(b, hi)); gr = Math.min(a, e) < 14 ? (a < e ? 'lo' : 'hi') : 'mid'; } if (!gr) return; let l = lo, u = hi; if (gr === 'lo') l = Math.min(hu, hi - 2); else if (gr === 'hi') u = Math.max(hu, lo + 2); else { l = hu - S.ww / 2; u = hu + S.ww / 2; } S.wc = Math.round((l + u) / 2); S.ww = Math.max(2, Math.round(u - l)); if (ph === 'up') gr = null; }
      const preset = k => () => { [S.wc, S.ww] = W[k]; };
      c.console(ui.group('Window', ui.row(...[['abdomen', 'Abdomen'], ['liver', 'Liver'], ['lung', 'Lung'], ['bone', 'Bone'], ['brain', 'Brain'], ['stroke', 'Stroke'], ['subdural', 'Subdural'], ['angio', 'Angio']].map(([k, t]) => ui.button(t, preset(k), { small: true }))), ui.slider('wc', 'Centre', -1000, 2000, 1, { unit: 'HU' }), ui.slider('ww', 'Width', 2, 4000, 1, { unit: 'HU', log: true })), ui.group('Scan', ui.slider('z', 'Slice position', 870, 1738, 1, { unit: 'mm' }), ui.slider('kVp', 'Tube voltage', 70, 140, 10, { unit: 'kVp' }), ui.slider('mAs', 'Exposure', 20, 600, 10, { unit: 'mAs', log: true }), ui.seg('slice', 'Thickness (mm)', [[1, '1'], [3, '3'], [5, '5'], [10, '10']]), ui.seg('kernel', 'Kernel', [['soft', 'Soft'], ['std', 'Standard'], ['lung', 'Lung'], ['bone', 'Bone']])),
        ui.group('Patient', ui.seg('phase', 'Contrast', Object.entries(PH).map(([k, v]) => [k, v[0]])), ui.seg('find', 'Findings', [['cyst', 'Cyst'], ['haemangioma', 'Haemangioma'], ['gallstone', 'Gallstone'], ['steatosis', 'Fatty liver'], ['nodule', 'Lung nodule'], ['ich', 'Haemorrhage'], ['subdural', 'Subdural']], { multi: true })), ui.group('Circle', ui.slider('r', 'Radius', 2, 30, 1, { unit: 'mm' }), ui.read(() => m ? [['Mean', fmt(m.mean, 1) + ' HU'], ['Spread (SD)', fmt(m.sd, 1) + ' HU'], ['Area', fmt(Math.PI * S.r ** 2 / 100, 2) + ' cm²'], ['Tissue here', m.t ? m.t.name : '…']] : [['Mean', '…']])));
      c.volume('trunk', { findings: S.find }).catch(() => {}); let fk = S.find.join();
      return { update(d) { if (d.has('wc') || d.has('ww')) { if (film.im && (film.wc !== S.wc || film.ww !== S.ww)) film.window(S.wc, S.ww); if (film.im) sl.show(film); rule.redraw(); } if (d.has('z')) { const v = V(); sl.move(S.z, v.fov, 0, v.cy); } if (d.has('x') || d.has('y') || d.has('r')) measure(); film.caption('CT, ' + fmt(S.slice) + ' mm', S.phase === 'none' ? 'no contrast' : PH[S.phase][0].toLowerCase() + ' phase'); if (d.has('find') && S.find.join() !== fk) { fk = S.find.join(); c.volume(V().region, { findings: S.find }).catch(() => {}); } if (d.has('z') && !App.gpu.vols[V().region]) c.volume(V().region, { findings: S.find }).catch(() => {}); if (d.first || ['z', 'kVp', 'mAs', 'slice', 'kernel', 'phase', 'find'].some(k => d.has(k))) go(); }, values: () => ({ mean: m ? fmt(m.mean, 1) + ' HU' : '…', sd: m ? fmt(m.sd, 1) + ' HU' : '…', key: m && m.t ? m.t.key : '', m: m ? m.mean : 0, s: m ? m.sd : 0 }) };
    },
  });
  const R = String.raw;
  App.text.hu = {
    read: R`
## A scale tied to water
Air is −1000, water is 0. One unit is a thousandth of the attenuation of water, so 60 HU means 6 % more than water. That is all the difference there is between fluid and liver, and CT shows it easily while a radiograph cannot.

## Values to know
| Tissue | HU | Watch out |
| Lung | −950 to −700 | Below −950 counts as {{emphysema}} |
| Fat | −120 to −90 | A spot below −10 in a renal mass is fat: most likely angiomyolipoma |
| Simple fluid | 0 to 20 | [[This cyst\|z=1180;x=-84;y=10;r=8;find=cyst;phase=none]] should not enhance |
| Kidney, spleen, blood | 30 to 50 | Low haematocrit lowers blood |
| Liver | 50 to 65 | [[Fatty liver\|z=1168;x=-95;y=20;r=12;find=steatosis;phase=none]]: below 40, or 10 under the spleen |
| Fresh clot | 60 to 90 | [[Brain haemorrhage\|z=1662;x=28;y=-2;r=6;find=ich;wc=38;ww=80]] fades by about 1.5 HU a day |
| Calcium, bone | 130 to 1500 | 130 HU is the threshold of the {{Agatston score}} |
| Metal | above 3000 | The usual scale ends at 3071 |

## The window
Your eye tells about 50 to 100 greys apart at once, the scan holds 4000. The window picks the part that gets the greys: everything below is black, everything above is white. Drag the yellow edges in the ruler.
| Window | Centre, width | Use |
| [[Brain\|z=1672;wc=38;ww=80;find=]] | 38, 80 | Grey against white matter |
| [[Stroke\|z=1672;wc=34;ww=32;find=]] | 34, 32 | Early loss of grey–white difference |
| [[Subdural\|z=1690;wc=75;ww=215;find=subdural]] | 75, 215 | Blood next to bone |
| [[Liver\|z=1150;wc=80;ww=160;find=haemangioma;phase=port]] | 80, 160 | Lesions close to liver density |
| [[Lung\|z=1352;wc=-600;ww=1500;find=nodule]] | −600, 1500 | Vessels, nodules, interstitium |
| [[Bone\|z=1010;wc=500;ww=2200]] | 500, 2200 | Cortex and trabeculae |

## Measuring well
- Keep the circle inside the lesion, away from edges and streaks. Use two thirds of it and repeat on the next slice.
- Compare with thin slices. A 5 mm nodule in a 10 mm slice is half lung: {{partial volume}}.
- **Enhancement** is real above 20 HU, uncertain between 10 and 20. A cyst next to bright renal cortex may rise by 10 HU without enhancing (pseudoenhancement, from beam hardening correction).
- **Adrenal:** 10 HU or less without contrast is a lipid-rich adenoma.
- Same scanner, same kVp, same phase when you follow a number over time.`,
    physics: R`
## Definition
$$ HU = 1000 \cdot \frac{\mu - \mu_{water}}{\mu_{water}} $$
= Mean in the circle | mean
= Spread | sd

## The number depends on the beam
The attenuation coefficient falls with energy, and it falls faster for elements with high atomic number. Water stays 0 by definition, fat hardly moves, but calcium and iodine rise at low voltage. Try [[80 kVp with contrast|kVp=80;phase=port;z=1112]] and [[140 kVp|kVp=140;phase=port;z=1112]].
| Substance | 80 kVp | 100 kVp | 120 kVp | 140 kVp |
| 1 mg iodine per ml | +45 HU | +35 HU | +30 HU | +26 HU |

## Noise limits the measurement
$$ \sigma_{mean} \approx \frac{SD}{\sqrt{N_{eff}}} $$
Neighbouring pixels share noise, so the effective number is far below the pixel count. A soft kernel lowers the SD without making the mean any more certain. The spread itself follows
$$ SD \propto \frac{1}{\sqrt{mAs \cdot \text{slice thickness}}} $$
Four times the mAs halves it: compare [[50 mAs|mAs=50]] and [[200 mAs|mAs=200]].

## Partial volume
A voxel reports the average of what is inside:
$$ HU = f \cdot HU_A + (1 - f) \cdot HU_B $$
Half fat (−100) and half calcium (+130) reads 15 HU and looks like fluid.`,
    build: R`
## From stored value to HU
Files hold whole numbers. The header says how to turn them into HU:
$$ HU = \text{stored} \cdot \text{RescaleSlope} + \text{RescaleIntercept} $$
Usual values are 1 and −1024. Never assume them. Some makers fill the corners with −2000 or −3024: set these to −1000 before computing statistics.

## The window in code
The DICOM standard defines the linear window with a small offset that many viewers get wrong:
${'```'}python
import numpy as np

def window(hu, center, width):
    """DICOM PS3.3 C.11.2.1.2, linear, 0..255."""
    lo = center - 0.5 - (width - 1) / 2
    y = (hu - lo) / max(width - 1, 1)
    return (np.clip(y, 0, 1) * 255).round().astype(np.uint8)
${'```'}
There are two more functions, *LINEAR_EXACT* and *SIGMOID* (attribute (0028,1056)). Check for them.

## For machine learning
- Clip to a range that suits the task and scale to 0 to 1. For brain work, stack three windows as three channels: brain, subdural, bone.
- Do not normalise each scan by its own mean. HU already have a meaning, and doing so throws it away.
- Augment with small shifts (±10 HU), noise and blur, since these differ between scanners.
- Resample to one spacing **before** cropping, and keep the spacing beside the array.

## Three silent bugs
1. Reading signed data as unsigned (PixelRepresentation, (0028,0103)). Air at −1024 becomes +64,512.
2. Adding the intercept in 16-bit unsigned numbers. −1024 wraps round.
3. Applying the window twice, once in the loader and once in the viewer.`,
    try: [['Find the cyst and measure less than 20 HU inside it', (S, v) => v.key === 'cyst' && v.m < 20 && S.r >= 4], ['Show lung vessels with a lung window', S => S.wc < -400 && S.ww > 1000 && S.z > 1240 && S.z < 1420], ['Measure blood in the aorta above 250 HU', (S, v) => v.key === 'bart' && v.m > 250], ['Bring the spread in liver below 6 HU', (S, v) => v.key === 'liver' && v.s < 6]],
  };
})();
