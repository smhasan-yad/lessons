// CT dose: CTDI, DLP, SSDE, tube current modulation, effective dose.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig } = App, { ct, clamp, TAU, id } = IL, D2 = Math.PI / 180;
  const EX = {
    head: { name: 'Head', z: [1545, 1745], kVp: 120, mAs: 300, pitch: .6, k: 'head', ph: 'head', at: 1665, ref: 75 }, chest: { name: 'Chest', z: [1165, 1450], kVp: 110, mAs: 90, pitch: 1.2, k: 'chest', ph: 'body', at: 1310, ref: null }, lung: { name: 'Lung screening', z: [1165, 1450], kVp: 100, mAs: 28, pitch: 1.2, k: 'chest', ph: 'body', at: 1310, ref: 3 },
    abdo: { name: 'Abdomen and pelvis', z: [870, 1260], kVp: 120, mAs: 160, pitch: 1, k: 'abdomen', ph: 'body', at: 1112, ref: 25 }, child: { name: 'Abdomen of a child of 5', z: [870, 1130], kVp: 90, mAs: 90, pitch: 1.2, k: 'abdomen', ph: 'body', at: 1000, ref: 7.5, dref: 16, size: .55 },
  }, KP = [['head', .0021], ['neck', .0059], ['chest', .014], ['abdomen', .015]];
  App.station({
    id: 'ctdose', title: 'CT dose', find: 'CTDI CTDIvol CTDIw DLP SSDE effective dose k factor tube current modulation AEC DRL diagnostic reference level risk phantom RDSR water equivalent diameter',
    lede: 'The number on the console is the dose to a block of plastic. Find out what it says about a patient, and which levers really lower it.',
    state: { ex: 'abdo', kVp: 120, mAs: 160, pitch: 1, z0: 870, z1: 1260, size: 1, aec: true, ph: 1, ir: 0, at: 1112, ph2: 'body' },
    preset(o, S) { if (o.ex && EX[o.ex]) { const e = EX[o.ex]; return { kVp: e.kVp, mAs: e.mAs, pitch: e.pitch, z0: e.z[0], z1: e.z[1], at: e.at, size: e.size || 1, ph2: e.ph, ...o }; } return o; },
    build(c) {
      const { S, ui } = c; c.layout('"a b c" 1.35fr "a d d" 1fr / minmax(0,.62fr) minmax(0,1fr) minmax(0,1fr)'); const film = c.film('a', { cap: 'Plan', window: false, onPick: pick, fmt: () => '' }), map = c.film('b', { cap: 'Dose in the slice', window: false, fmt: v => fmt(v, 1) + ' mGy' }), sc = c.scene('c', { eye: [420, -330, -620], at: [0, 0, 0], up: [0, -1, 0], min: 260, max: 1800, fov: 30, hint: 'Test cylinders with a 10 cm chamber' }), ch = c.chart('d', { cap: 'Tube current along the patient' });
      // --- the two acrylic phantoms ---
      const ghost = App.ghost('#bfe3ff', { base: .16, rim: .5 }), rot = new T3.Group(); sc.add(rot); const cyl = (r, m) => { const g = Sh.spin([[0, -75], [r, -75], [r, 75], [0, 75]], m, [0, 0, 0], [0, 0, 0]); return g; }, big = cyl(160, ghost), small = cyl(80, App.ghost('#ffd9e6', { base: .2, rim: .6 })); rot.add(big, small); const holes = [[0, 0]].concat([0, 1, 2, 3].map(i => [Math.sin(i * Math.PI / 2), -Math.cos(i * Math.PI / 2)])), pins = holes.map(() => { const p = Sh.spin([[0, -50], [5, -50], [5, 50], [0, 50]], App.mat('wax', { emissive: '#ffe14d', emissiveIntensity: .5 })); rot.add(p); return p; }), tag = holes.map((h, i) => sc.tag('', () => [pins[i].position.x, pins[i].position.y, -80])); const tube = Sh.group(), cone = Sh.cone([0, -420, 0], [[-150, 330, -20], [150, 330, -20], [150, 330, 20], [-150, 330, 20]], 0xffe9a0, .12); tube.add(Sh.slab(70, 60, 60, 10, 'shell2', [0, -440, 0]), cone); sc.add(tube);
      let ap = null, la = null, sct = null, P = null, M = null; const e = () => EX[S.ex], irk = () => [1, .7, .45][S.ir], kpart = z => z > 1530 ? .0021 : z > 1450 ? .0059 : z > 1200 ? .014 : .015;
      const diam = z => { const j = clamp(Math.round((1750 - z) / 3), 0, ap.length - 1); return [ap[j] * S.size, la[j] * S.size]; }, dw = z => { const [a, b] = diam(z); return Math.sqrt(a * b); }, refD = () => e().dref || (S.ph2 === 'head' ? 17 : 27);   // thickness for which the reference mAs is meant: children have their own
      const mA = z => { const base = S.mAs * irk(); return !S.aec || !ap ? base : clamp(base * Math.exp(.115 * (dw(z) - refD())), base * .12, base * 3.2); };
      function sums() { if (!ap) return null; let s = 0, n = 0, eff = 0, ss = 0; const dz = 6; for (let z = S.z0; z <= S.z1; z += dz) { const m = mA(z), v = ct.ctdi(S.kVp, m, S.pitch, S.ph2); s += v; n++; eff += v * dz / 10 * kpart(z) * (S.ph2 === 'head' && z < 1530 ? .5 : 1); ss += v * ct.ssdeF(dw(z), S.ph2); } const v = s / n, over = 3.8 * S.pitch * .6, L = (S.z1 - S.z0) / 10 + over; return { v, L, dlp: v * L * S.ph, eff: eff * L / ((S.z1 - S.z0) / 10) * S.ph * (S.size < .8 ? 2.1 : 1), ssde: ss / n, max: Math.max(...[...Array(n)].map((_, i) => ct.ctdi(S.kVp, mA(S.z0 + i * dz), S.pitch, S.ph2))) }; }
      async function plan() { film.busy(.1); const a = await App.sim.scout({ px: 1.5, progress: p => c.alive && film.busy(p) }), b = await App.sim.scout({ px: 1.5, lat: true }); if (!c.alive) return; sct = a; const prof = s => { const out = []; for (let j = 0; j + 1 < s.h; j += 2) { let m = 0; const row = s.L.subarray(j * s.w, (j + 1) * s.w), q = Float32Array.from(row).sort(); for (let i = 0; i < 24; i++) m += q[q.length - 1 - i]; out.push(m / 24 / .195); } return IL.blur2(Float32Array.from(out), out.length, 1, 3); }; ap = prof(a); la = prof(b); film.busy(null); film.set({ a: a.img, w: a.w, h: a.h, mm: a.px, wc: .46, ww: .86, key: 's', win: false }); all(); slice(); }
      function lines() { if (!sct) return; const y = z => (sct.Z1 - z) / sct.px; film.marks([{ line: [[4, y(S.z1)], [sct.w - 4, y(S.z1)]], text: 'end', at: [8, y(S.z1) - 6], exact: true }, { line: [[4, y(S.z0)], [sct.w - 4, y(S.z0)]], text: 'start', at: [8, y(S.z0) + 26], exact: true }, { line: [[20, y(S.at)], [sct.w - 20, y(S.at)]], exact: true, thin: true, color: '#dd5c86', dash: true }]); }
      let drag = null; function pick(x, y, ph) { if (!sct) return; const z = sct.Z1 - y * sct.px; if (ph === 'down') { const L = [['z0', S.z0], ['z1', S.z1], ['at', S.at]].sort((a, b) => Math.abs(a[1] - z) - Math.abs(b[1] - z)); drag = L[0][0]; } if (drag) S[drag] = Math.round(clamp(z, drag === 'z1' ? S.z0 + 30 : 866, drag === 'z0' ? S.z1 - 30 : 1744)); if (ph === 'up') drag = null; }
      const slice = c.live(async (d, stale) => { if (!ap) return; const hd = S.at > 1500, fov = hd ? 236 : 350, n = 128, m = await c.run('ct.maps', { z: S.at, n, fov, cy: hd ? 5 : 0, ss: 1, opts: { region: hd ? 'head' : 'trunk' } }); if (stale()) return; const [a, b] = diam(S.at), w = S.aec ? Array.from({ length: 24 }, (_, i) => Math.exp(.05 * (b - a) * -Math.cos(2 * (i + .5) / 24 * TAU))) : null, r = await c.run('jobs.ctDose', { maps: m.maps, n, fov: fov * S.size, mu: .1 * Math.pow(120 / S.kVp, .4), bow: hd ? 'head' : 'body', weight: w }); if (stale()) return; M = { ...r, n, fov: fov * S.size, maps: m.maps }; paint(); });
      function paint() { if (!M || !ap) return; const loc = ct.ctdi(S.kVp, mA(S.at), S.pitch, S.ph2) * ct.ssdeF(dw(S.at), S.ph2) * S.ph, k = loc / M.mean, a = Float32Array.from(M.dose, (v, i) => M.maps[i * 4] + M.maps[i * 4 + 1] > .05 ? v * k : NaN); let mx = 0; for (const v of a) if (v > mx) mx = v; map.set({ a, w: M.n, h: M.n, mm: M.fov / M.n, wc: mx * .5, ww: mx, map: 'hot', key: 'd' + Math.random(), win: false, crop: S.at > 1500 ? 1 : .8 }); const c0 = a[(M.n >> 1) * M.n + (M.n >> 1)] || 0; M.c = c0; M.mx = mx; map.caption('Dose in the slice', `up to ${sig(mx)} mGy, centre ${sig(c0)}`); c.touch(); }
      function chart() { if (!ap) return; const A = [], B = []; for (let z = S.z0; z <= S.z1; z += 3) { A.push([z, mA(z)]); B.push([z, S.mAs * irk()]); } ch.caption('Tube current along the patient', S.aec ? 'adapted to thickness' : 'constant'); ch.set({ x: { label: 'Position along the patient (mm)', min: S.z0, max: S.z1, unit: 'mm', name: 'z' }, y: { label: 'mAs per turn', min: 0 }, series: [{ name: 'used', color: 'var(--c4)', pts: A, area: true }, { name: 'reference', color: 'var(--c0)', pts: B, dash: true }], marks: [{ x: S.at, text: 'slice', color: '#dd5c86' }] }); }
      function phantom() { const hd = S.ph2 === 'head', R = hd ? 70 : 150, w = ct.ctdi(S.kVp, S.mAs * irk(), 1, S.ph2), ce = hd ? w * .98 : w * .6, pe = (w - ce / 3) * 1.5; big.visible = !hd; pins.forEach((p, i) => p.position.set(holes[i][0] * R, holes[i][1] * R, 0)); tag.forEach((t, i) => { t.text = (i ? 'edge ' : 'centre ') + fmt(i ? pe : ce, 1) + ' mGy'; t.hide = i > 1; t.tw = 0; }); P = { w, ce, pe }; sc.invalidate(); }
      const all = () => { lines(); chart(); phantom(); paint(); c.touch(); };
      c.console(ui.group('Examination', ui.select('ex', null, Object.entries(EX).map(([k, v]) => [k, v.name])), ui.slider('kVp', 'Tube voltage', 70, 140, 10, { unit: 'kVp' }), ui.slider('mAs', 'Reference mAs', 10, 500, 5, { log: true }), ui.slider('pitch', 'Pitch', .4, 3.2, .05)), ui.group('Levers', ui.toggle('aec', 'Adapt current to the patient'), ui.seg('ir', 'Reconstruction', [[0, 'FBP'], [1, 'Iterative'], [2, 'Deep learning']]), ui.seg('ph', 'Phases', [[1, '1'], [2, '2'], [3, '3'], [4, '4']]), ui.slider('size', 'Patient size', .5, 1.5, .05, { unit: '×' })), ui.group('Test cylinder', ui.seg('ph2', null, [['head', '16 cm (head)'], ['body', '32 cm (body)']]), ui.read(() => P ? [['Centre', fmt(P.ce, 1) + ' mGy'], ['Edge', fmt(P.pe, 1) + ' mGy'], ['Weighted, CTDIw', fmt(P.w, 1) + ' mGy']] : [])),
        ui.group('Report', ui.read(() => { const r = sums(); if (!r) return [['CTDIvol', '…']]; const ref = e().ref; return [['CTDIvol', sig(r.v) + ' mGy', ref && r.v > ref ? 'warn' : ''], ['Scan length', fmt(r.L, 1) + ' cm'], ['DLP', sig(r.dlp) + ' mGy cm'], ['Size-specific, SSDE', sig(r.ssde) + ' mGy'], ['Effective dose', sig(r.eff) + ' mSv'], ['As natural background', r.eff / 2.4 < .7 ? fmt(r.eff / 2.4 * 12, 1) + ' months' : fmt(r.eff / 2.4, 1) + ' years'], ['Noise, relative', fmt(100 * Math.sqrt(S.mAs ? 160 / S.mAs / irk() : 1) * (S.ir ? [1, .84, .67][S.ir] : 1)) + ' %']]; })));
      plan().catch(x => { if (x !== App.STALE) film.message(App.gpu.error || 'The scout could not be computed.'); }); let a0 = 0;
      return { update(d) { if (d.has('ex') && !d.first) { const q = e(); Object.assign(S, { kVp: q.kVp, mAs: q.mAs, pitch: q.pitch, z0: q.z[0], z1: q.z[1], at: q.at, size: q.size || 1, ph2: q.ph }); } if (d.first) phantom(); else all(); if (['at', 'kVp', 'aec', 'size'].some(k => d.has(k)) || d.first) slice(); if (d.has('z0') || d.has('z1')) slice(); }, frame(t, dt) { if (App.still.matches) return; a0 += dt * 1.4; tube.rotation.z = a0; sc.invalidate(); }, values: () => { const r = sums(); return r ? { v: sig(r.v) + ' mGy', dlp: sig(r.dlp) + ' mGy cm', eff: sig(r.eff) + ' mSv', ssde: sig(r.ssde) + ' mGy', w: P ? sig(P.w) + ' mGy' : '', E: r.eff, V: r.v, SS: r.ssde } : {}; } };
    },
  });
  const R = String.raw;
  App.text.ctdose = {
    read: R`
## Four numbers, four meanings
| Quantity | Says | Does not say |
| {{CTDIvol}} (mGy) | Output of the scanner per slice, measured in a plastic cylinder | The dose of this patient |
| {{DLP}} (mGy cm) | CTDIvol × length: total output | Which organs were hit |
| {{SSDE}} (mGy) | Average dose at the middle of the scan, corrected for size | Risk |
| Effective dose (mSv) | One figure to compare examinations | The risk of an individual |

! The same CTDIvol gives a **thin** patient more dose, since less tissue shields the centre. Compare [[size 0.7|size=0.7;aec=false]] with [[size 1.4|size=1.4;aec=false]] and watch SSDE.

## Levers, strongest first
1. **Do not scan.** Is ultrasound or MRI enough? Is there a recent scan?
2. **Fewer phases.** Each one adds its full dose: [[three phases|ph=3]].
3. **Scan less length.** Drag the lines. One extra slice of testis or thyroid adds nothing but dose.
4. **Lower kVp** with contrast in slim patients. Iodine gets brighter, so more noise is tolerable. From 120 to 100 kVp at the same mAs saves about 40 %.
5. **[[Current modulation|aec=true]].** More in the shoulders and pelvis, less in the lungs. Centre the patient, or it computes the wrong size.
6. **Better reconstruction.** 30 to 55 % less at the same noise.

## Reference levels
A diagnostic reference level is the 75th percentile of typical doses in many departments. It is not a limit. Being constantly above asks for a reason.
| Test cylinder, ACR accreditation | Reference | Must not exceed |
| Adult head | 75 mGy | 80 mGy |
| Adult abdomen | 25 mGy | 30 mGy |
| Child, abdomen (16 cm phantom) | 15 mGy | 20 mGy |

## Skin
One scan is far from injuring skin. Repeated perfusion scans of the head are not: from about 3 Gy hair falls out for some weeks. In 2008 and 2009 wrong protocols overexposed several hundred patients in the USA, and some of them lost their hair.

## CT as fluoroscopy
For a biopsy the table stands still, the tube keeps turning, and the screen shows several pictures a second while the needle moves. Every turn hits the **same ring of skin**. At 120 kV and 40 mA that is about 3 mGy each second, so ten minutes come close to 2 Gy, where skin turns red.
- **Look, move, look.** Single shots between the steps of the needle save about nine tenths.
- Low current (10 to 50 mA) is enough to see a needle. Thick slices help.
- Never hold the needle in the beam with your fingers. Use a holder. Stand back or behind a screen. Scatter is strongest in front of the opening, close to the patient. Beside the gantry its housing shields you.
- With the table still, CTDIvol adds up all turns. It is still the dose to a plastic cylinder, so for this ring of skin it is only a rough guide: ask the physicist after long cases.`,
    physics: R`
## From chamber to CTDI
A pencil chamber 10 cm long lies in the centre and in four holes 1 cm under the surface while the tube turns once.
$$ CTDI_{100} = \frac{1}{N T} \int_{-50}^{+50} D(z)\,dz \qquad CTDI_w = \tfrac{1}{3} CTDI_{centre} + \tfrac{2}{3} CTDI_{edge} $$
$$ CTDI_{vol} = \frac{CTDI_w}{\text{pitch}} \qquad DLP = CTDI_{vol} \cdot L $$
= Weighted, CTDIw | w
= CTDIvol | v
= DLP | dlp

## What it scales with
$$ CTDI_{vol} \propto \frac{mAs}{\text{pitch}} \cdot kVp^{\,2.5 \ldots 2.8} $$

## Correcting for size
SSDE multiplies by a factor that falls with the water-equivalent diameter (AAPM reports 204 and 220):
$$ SSDE = CTDI_{vol} \cdot 3.70 \, e^{-0.0367 \, D_w} $$
= Size-specific dose | ssde
For a child of 18 cm the factor is 1.9. The console shows 8 mGy, the child receives 15.

## Effective dose
$$ E \approx k \cdot DLP $$
| Region | k, adult (mSv per mGy cm) |
| Head | 0.0021 |
| Neck | 0.0059 |
| Chest | 0.014 |
| Abdomen, pelvis | 0.015 |
= Effective dose | eff
These are the factors most people use (AAPM Report 96, older tissue weights). With newer weights and body models they shift by some tens of per cent ([[UK review 2016|^https://pubmed.ncbi.nlm.nih.gov/26544160]]), so name the source with every dose.

It is an average over ages and sexes with an uncertainty of about 40 %. For risk, ICRP uses 5 % additional cancer mortality per sievert for a population: 10 mSv means about 1 in 2000, against a natural lifetime risk of about 1 in 4 to 5.

## Where the dose sits
In a head the centre gets about as much as the edge. In a large body the centre gets half. See the map, and change [[the size|size=1.45]].`,
    build: R`
## Dose in DICOM
Screenshots of the dose page are for people. Software reads the **Radiation Dose Structured Report** (RDSR, SOP class 1.2.840.10008.5.1.4.1.1.88.67), one container per scan phase:
${'```'}python
import pydicom

def walk(node):
    for item in node.get("ContentSequence", []):
        name = item.ConceptNameCodeSequence[0].CodeMeaning if "ConceptNameCodeSequence" in item else ""
        if "MeasuredValueSequence" in item:
            m = item.MeasuredValueSequence[0]
            yield name, float(m.NumericValue), m.MeasurementUnitsCodeSequence[0].CodeValue
        yield from walk(item)

for name, value, unit in walk(pydicom.dcmread("dose_sr.dcm")):
    if name in ("Mean CTDIvol", "DLP"):
        print(name, value, unit)
${'```'}

## Water-equivalent diameter from pixels
$$ D_w = 2 \sqrt{\left(\frac{\overline{HU}}{1000} + 1\right) \cdot \frac{A}{\pi}} $$
Average over every pixel inside the skin, lungs included. Remove the table first. With truncated slices use the scout.

## A small dose-monitoring service
1. The scanner sends the RDSR to a node (a C-STORE receiver, or Orthanc with a script).
2. Extract CTDIvol, DLP, kVp, pitch, protocol, scanner. Drop identity.
3. Map protocol names to a common list (RadLex Playbook). This is the hard part.
4. Show the median per protocol and scanner against the reference level. Alert on outliers, not on every scan.
Open-source start: OpenREM.

## In a product
Scanners warn before a scan that would pass the **alert value**, by default a CTDIvol of 1 Gy (NEMA XR 25). Each protocol can also have a lower **notification value**. If your software suggests protocols, the same rules belong in your risk file.`,
    try: [['Bring abdomen and pelvis below 5 mSv in one phase', (S, v) => S.ex === 'abdo' && S.ph === 1 && S.z1 - S.z0 >= 340 && v.E < 5], ['Show that a thin patient gets more than CTDIvol says', (S, v) => S.size <= .75 && v.SS > v.V * 1.3], ['Plan a lung screening scan below 1.5 mSv', (S, v) => S.ex === 'lung' && v.E < 1.5], ['Watch the current rise in shoulders and pelvis', S => S.aec && S.z1 > 1440 && S.z0 < 900]],
  };
})();
