// Contrast medium: injection, circulation, phases, triggering.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig } = App, { clamp, T, id } = IL, LEV = { abdomen: ['Kidneys, pancreas', 1112, 340], liver: ['Liver', 1165, 340], heart: ['Heart', 1256, 350], pulm: ['Pulmonary arteries', 1352, 350], pelvis: ['Pelvis', 940, 350] }, CUR = [['aorta', 'Aorta', 'var(--c4)'], ['pulm', 'Pulmonary artery', 'var(--c0)'], ['portal', 'Portal vein', 'var(--c3)'], ['liver', 'Liver', 'var(--c1)'], ['kcor', 'Renal cortex', 'var(--c2)'], ['panc', 'Pancreas', 'var(--c5)']];
  App.station({
    id: 'bolus', title: 'Contrast timing', find: 'contrast medium iodine injection rate flow bolus tracking trigger test bolus arterial phase portal venous phase late CTA CTPA saline chaser cardiac output',
    lede: 'Inject, let the heart do the rest, and choose the second to scan. The body turns the same bolus into six different pictures.',
    state: { ml: 100, conc: 350, rate: 4, chaser: 40, weight: 75, co: 6.2, kVp: 120, lev: 'abdomen', t: 36, play: false, speed: 6, trig: 100, delay: 10, find: ['haemangioma', 'metastases'] },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.45fr "c c" .8fr / minmax(0,.75fr) minmax(0,1.25fr)'); const sc = c.scene('a', { eye: [560, -1750, 1500], at: [0, 0, 1170], up: [0, 0, 1], min: 500, max: 4000, fov: 28, hint: 'Vessels light up as contrast arrives' }), film = c.film('b', { cap: 'CT now', onWheel() { return false; } }), ch = c.chart('c', { cap: 'Enhancement after the start of the injection', onPick: x => { S.t = clamp(Math.round(x), 0, 239); S.play = false; } });
      const P = App.patient3d(sc, { pose: 'up', region: 'trunk', organs: ['bone', 'art', 'vein', 'pulm', 'portal', 'heart', 'liver', 'kidney', 'spleen'], s: 3.2, look: { bone: { base: .1, rim: .35 }, liver: { base: .06 }, art: { base: .08 }, vein: { base: .08 }, pulm: { base: .08 }, portal: { base: .08 }, heart: { base: .1 }, kidney: { base: .1 } } }), ring = Sh_ring(); sc.add(ring); let D = null, K = null, k = 25, F = 0;
      function Sh_ring() { return App.shape.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, .9); }
      const lev = () => LEV[S.lev], load = c.live(async (d, stale) => { const [, z, fov] = lev(), n = 340, ny = 250, p = fov / n; film.busy(.4); const r = await c.run('jobs.phases', { g: { o: [-fov / 2 + p / 2, -ny * p / 2 + p / 2, z], u: [p, 0, 0], v: [0, p, 0], w: [0, 0, 1], nx: n, ny, nz: 1 }, opts: { region: 'trunk', findings: S.find } }); if (stale()) return; D = { ...r, n, ny, fov, buf: new Float32Array(n * ny) }; film.busy(null); draw(); }, { single: true });
      const at = (key, t) => { const a = clamp(t, 0, K.t.length - 1.01), i = a | 0; return (K[key][i] * (1 - a + i) + K[key][i + 1] * (a - i)) * k; };
      function run() { K = App.sim.kinetics({ ml: S.ml, conc: S.conc, rate: S.rate, chaser: S.chaser, weight: S.weight, co: S.co, end: 240 }); k = App.sim.iodineK(App.sim.ctBeam(S.kVp).N, { w: 14 + S.weight * .09 }); chart(); draw(); }
      const Ttrig = () => IL.kin.trigger(K, S.trig, k), scanAt = () => Ttrig() + S.delay, above = hu => { let n = 0; for (const v of K.aorta) if (v * k >= hu) n++; return n; }, peak = key => { let m = 0, i = 0; K[key].forEach((v, j) => { if (v > m) { m = v; i = j; } }); return [i, m * k]; };
      function chart() { const mk = [{ x: S.t, text: fmt(S.t) + ' s', color: '#ffe14d' }], tt = Ttrig(); if (isFinite(tt)) mk.push({ x: tt, text: 'trigger', color: '#93a9c0', dash: true, row: 1 }, { x: tt + S.delay, text: 'scan', color: '#93a9c0', dash: true, row: 2 }); ch.set({ x: { label: 'Seconds after the start of the injection', min: 0, max: 180, unit: 's', name: 'Time' }, y: { label: 'Enhancement (HU)', min: 0 }, series: CUR.map(([key, name, color]) => ({ name, color, pts: K.t.slice(0, 181).map((t, i) => [t, K[key][i] * k]) })), marks: mk }); }
      function draw() {
        if (!K) return; const set = (n, v, lo) => { const m = P.parts[n]; if (!m) return; const u = m.material.uniforms, q = clamp(v / 260, 0, 1); u.base.value = lo + q * .85; u.glow.value = .45 + q * .9; }; set('art', at('aorta', S.t), .06); set('pulm', at('pulm', S.t), .06); set('portal', at('portal', S.t), .06); set('vein', at('ivc', S.t), .06); set('liver', at('liver', S.t) * 1.2, .05); set('kidney', at('kcor', S.t), .08); set('spleen', at('spleen', S.t), .06); set('heart', (at('pulm', S.t) + at('aorta', S.t)) / 2, .08); const [, z, f] = lev(), a = f / 2; App.shape.setLine(ring, [[-a, -a * .7, z], [a, -a * .7, z], [a, a * .7, z], [-a, a * .7, z], [-a, -a * .7, z]]); sc.invalidate();
        if (!D) return; const { base, M, buf, n, ny, fov } = D, C = IL.kin.labels(K, S.t); buf.set(base); for (const { l, m } of M) { const v = C[l] * k; if (v < .5) continue; for (let i = 0; i < buf.length; i++) if (m[i]) buf[i] += v * m[i]; } film.set({ a: buf, w: n, h: ny, mm: fov / n, wc: S.lev === 'pulm' ? 160 : 100, ww: S.lev === 'pulm' ? 700 : 400, unit: 'HU', key: S.lev }); film.corner('tl', 'R').corner('bl', `${fmt(S.t)} s, ${phase(S.t)}`); film.caption('CT now', lev()[0].toLowerCase());
      }
      const phase = t => { const a = at('aorta', t), p = at('portal', t), v = at('pulm', t), l = at('liver', t); if (a < 15 && v < 40) return 'nothing yet'; if (a < 80) return v > a ? 'pulmonary arterial' : 'washing out'; if (p < 25 && a > 80) return 'early arterial'; if (a > p * 1.35) return 'late arterial'; if (l > 30 && t < 110) return 'portal venous'; if (t < 170) return 'nephrographic'; return 'delayed'; };
      let q = 0; c.console(ui.group('Injection', ui.slider('ml', 'Volume', 20, 180, 5, { unit: 'ml' }), ui.slider('conc', 'Concentration', 240, 400, 10, { unit: 'mg/ml' }), ui.slider('rate', 'Flow rate', 1, 7, .5, { unit: 'ml/s' }), ui.slider('chaser', 'Saline afterwards', 0, 60, 10, { unit: 'ml' })), ui.group('Patient', ui.slider('weight', 'Weight', 40, 140, 5, { unit: 'kg' }), ui.slider('co', 'Cardiac output', 2, 10, .2, { unit: 'l/min' }), ui.seg('find', 'Findings', [['haemangioma', 'Haemangioma'], ['metastases', 'Metastases'], ['cyst', 'Cyst']], { multi: true })), ui.group('Time', ui.row(ui.button('Inject', () => { S.t = 0; q = 0; S.play = true; }, { go: true }), ui.toggle('play', 'Running')), ui.slider('t', 'Now', 0, 239, 1, { unit: 's' }), ui.slider('speed', 'Speed', 1, 20, 1, { unit: '×' }), ui.select('lev', 'Slice', Object.entries(LEV).map(([a, b]) => [a, b[0]])), ui.slider('kVp', 'Tube voltage', 70, 140, 10, { unit: 'kVp' })), ui.group('Bolus tracking', ui.slider('trig', 'Trigger in the aorta', 50, 200, 10, { unit: 'HU' }), ui.slider('delay', 'Then wait', 0, 60, 1, { unit: 's' }), ui.row(ui.button('Go to the scan', () => { const t = scanAt(); if (isFinite(t)) { S.play = false; S.t = Math.round(t); } else App.toast('The aorta never reaches the trigger. Lower it, or inject more or faster.'); }))),
        ui.group('Result', ui.read(() => K ? [['Iodine given', fmt(S.ml * S.conc / 1000, 1) + ' g'], ['Per kilogram', fmt(S.ml * S.conc / S.weight) + ' mg'], ['Iodine per second', fmt(S.rate * S.conc / 1000, 2) + ' g'], ['Aortic peak', `${fmt(peak('aorta')[1])} HU at ${peak('aorta')[0]} s`], ['Aorta above 250 HU', fmt(above(250)) + ' s'], ['Liver peak', `${fmt(peak('liver')[1])} HU at ${peak('liver')[0]} s`], ['Trigger, scan', isFinite(Ttrig()) ? `${fmt(Ttrig())} s, ${fmt(scanAt())} s` : 'never']] : [])));
      return { update(d) { if (d.first || ['ml', 'conc', 'rate', 'chaser', 'weight', 'co', 'kVp'].some(x => d.has(x))) run(); else if (d.has('t') || d.has('trig') || d.has('delay')) { chart(); draw(); } if (d.first || d.has('lev') || d.has('find')) load(); }, frame(t, dt) { if (!S.play) { q = S.t; return; } q += dt * S.speed; if (q >= 200) { S.play = false; return; } if (Math.round(q) !== S.t) S.t = Math.round(q); }, values: () => K ? { peak: fmt(peak('aorta')[1]) + ' HU', plateau: fmt(above(250)) + ' s', g: fmt(S.rate * S.conc / 1000, 2) + ' g/s', liver: fmt(peak('liver')[1]) + ' HU', pk: peak('aorta')[1], lv: peak('liver')[1], ab: above(250), phase: phase(S.t) } : {} };
    },
  });
  const R = String.raw;
  App.text.bolus = {
    read: R`
## The phases
Press *Inject*, or drag the yellow line in the chart.
| Phase | Usual delay | Best for |
| [[Pulmonary arterial\|lev=pulm;t=18;play=false]] | 15 to 25 s | Pulmonary embolism |
| [[Early arterial\|lev=abdomen;t=26;play=false]] | 20 to 30 s | CT angiography, bleeding |
| [[Late arterial\|lev=liver;t=38;play=false]] | 35 to 40 s | Hepatocellular carcinoma, pancreas (up to 45 s) |
| [[Portal venous\|lev=liver;t=72;play=false]] | 60 to 80 s | Metastases, most abdominal scans |
| [[Nephrographic\|lev=abdomen;t=100;play=false]] | 90 to 120 s | Renal masses |
| [[Delayed\|lev=liver;t=180;play=false]] | 3 to 10 min | Washout, fibrous tumours, urinary tract |

## Three rules of thumb
1. **Arteries follow flow.** Peak brightness of the aorta depends on iodine per second. Double the [[flow rate|rate=6;t=30]] and arteries get brighter and peak earlier.
2. **Liver follows dose.** Brightness of the liver depends on total iodine per kilogram, about 500 to 600 mg/kg, and hardly on the rate.
3. **The heart sets the clock.** With a [[weak heart|co=2.6]] everything arrives late, and the aorta becomes brighter, not darker, since the bolus is diluted less.
For these reasons a fixed delay fails in the sick patients who need the scan most. Track the bolus instead.

## Bolus tracking and test bolus
**Tracking:** scan one slice every second at low dose, start when the aorta has risen by [[100 HU|trig=100]]. The delay after the trigger covers table movement and breath hold. **Test bolus:** inject 10 to 20 ml first, measure the time to peak, plan the scan. It costs time and contrast but also tests the vein.

## Lesions tell their story over time
[[Haemangioma|lev=liver;find=haemangioma;t=180]] fills slowly and stays bright like blood. [[Metastases|lev=liver;find=metastases;t=72]] of bowel cancer are best seen dark in the portal phase, when the liver is brightest.

## Not taught here
Who may have a contrast medium, how much of it, and what to do about kidneys, thyroid and allergy are decisions of your department. This lab explains only where the contrast goes and when.`,
    physics: R`
## Compartments
The body is modelled as a chain of mixed vessels: arm vein, right heart, lungs, left heart, aorta, then organs in parallel and veins back. In each,
$$ V \frac{dC}{dt} = Q \, (C_{in} - C) $$
Organs have a second space outside the vessels, filled through leaky capillaries:
$$ V_e \frac{dC_e}{dt} = PS \, (C - C_e) $$
The brain has none, thanks to the blood–brain barrier.

## Why the aortic peak behaves so
During the injection the aorta climbs towards
$$ \Delta HU \approx k \cdot \frac{\text{iodine per second}}{\text{cardiac output}} $$
= Iodine per second | g
= Peak in the aorta | peak
= Aorta above 250 HU for | plateau
k is about 25 to 30 HU per mg/ml at 120 kVp and 45 at 80 kVp. This is why [[80 kVp|kVp=80]] needs only two thirds of the contrast.

## Saline
A [[chaser|chaser=40]] pushes the 15 to 20 ml that would stay in the arm vein. It lengthens the plateau and washes the superior vena cava clean, which removes streaks in the chest. [[Without it|chaser=0]] the peak is lower and shorter.

## Matching bolus and scan
A long scan with a fast table can outrun the bolus in the legs. Injection time should be about scan time plus the delay after the trigger. If a scanner covers the chest in one second, 40 ml are enough, but timing must be exact.`,
    build: R`
## Knowing the phase from pixels
Headers seldom state the phase reliably. *SeriesDescription* is free text in every language, and *ContrastBolusStartTime* (0018,1042) is mostly empty. Robust software measures it:
${'```'}python
def phase(aorta, portal, liver, liver_plain=55):
    """HU medians inside segmentations of the same scan."""
    if aorta < 100:
        return "none or very late"
    if portal < 80:
        return "early arterial"
    if aorta > 1.35 * portal:
        return "late arterial"
    return "portal venous" if liver > liver_plain + 30 else "late"
${'```'}
With a segmentation of aorta, portal vein, kidneys and liver (for example from TotalSegmentator) such rules, or a small classifier on the same numbers, reach high accuracy.

## Why it matters
- A liver-lesion model trained in the portal phase fails in the arterial phase. Route each series by its measured phase.
- Vessel segmentation needs arterial HU well above muscle. Refuse a CTA with less than about 200 HU in the target vessel, and say so in the report.
- Injector data (rate, volume, pressure) can be sent as a DICOM structured report (TID 11000 and following). Worth asking for in a research setting.

## Pharmacokinetics in code
This page integrates the compartments with a step of 50 ms (explicit Euler). The step must be shorter than the smallest V/Q in the model, or the numbers oscillate.`,
    try: [['Reach 400 HU in the aorta', (S, v) => v.pk >= 400], ['Keep the aorta above 250 HU for 25 s', (S, v) => v.ab >= 25], ['Trigger the scan in a patient with weak heart output', S => S.co <= 3 && S.t > 40], ['Raise the liver by 50 HU in a 110 kg patient', (S, v) => S.weight >= 110 && v.lv >= 50]],
  };
})();
