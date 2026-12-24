// Contrast-enhanced ultrasound: a bubble that sings, and what livers do with it.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen } = App, { vessel, clamp, TAU, rng } = IL;
  // Enhancement over time against normal liver (1 = like liver). Points: [seconds, relative brightness]
  const LES = {
    hcc: ['Hepatocellular carcinoma', [[0, 0], [12, .1], [20, 2.3], [35, 1.5], [70, 1], [120, .75], [240, .62]], 'Bright early, washes out late (after 60 s) and mildly. LI-RADS 5 in a liver at risk.'],
    met: ['Metastasis', [[0, 0], [12, .1], [18, 1.6], [28, .9], [45, .45], [70, .25], [240, .1]], 'Short rim, washes out before 60 s and becomes punched out.'],
    haem: ['Haemangioma', [[0, 0], [15, .1], [25, .5], [45, .75], [90, 1.05], [180, 1.2], [240, 1.2]], 'Bright knots at the edge fill towards the centre. Never washes out.'],
    fnh: ['Focal nodular hyperplasia', [[0, 0], [10, .2], [16, 2.4], [30, 1.6], [60, 1.2], [120, 1.12], [240, 1.1]], 'Fills from the centre like a wheel, stays bright.'],
    cyst: ['Cyst', [[0, 0], [240, 0]], 'Nothing enters. Ever.'],
    abscess: ['Abscess', [[0, 0], [14, .3], [22, 1.8], [50, 1.1], [100, .8], [240, .7]], 'Rim and walls enhance, the pus does not.'],
  };
  const liver = IL.curve([[0, 0], [10, .02], [18, .22], [30, .62], [45, .95], [70, 1], [120, .8], [180, .55], [240, .36]]), cur = {}; for (const k in LES) cur[k] = IL.curve(LES[k][1]);
  App.station({
    id: 'bubble', title: 'Contrast bubbles', find: 'CEUS contrast enhanced ultrasound microbubble SonoVue Lumason Definity harmonic subharmonic pulse inversion amplitude modulation mechanical index washout LI-RADS HCC haemangioma metastasis FNH Rayleigh Plesset',
    lede: 'A shell of fat around a drop of gas, smaller than a red cell. It answers a gentle pulse with overtones that no tissue can make.',
    state: { R0: 1.5, f: 2.5, MI: .08, cyc: 4, les: 'hcc', t: 22, run: false, mode: 'pi', play: true, view: 'out' },
    build(c) {
      const { S, ui } = c; c.layout('"a k" 1fr "f m" 1fr / minmax(0,1fr) minmax(0,1.18fr)'); const sc = c.scene('a', { eye: [0, -15, 3.2], at: [0, 0, 0], up: [0, 0, 1], min: 3, max: 40, fov: 32, hint: 'One bubble, slowed a million times' }), ch = c.chart('k', { cap: 'What it sends back' }), film = c.film('f', { cap: 'Liver with contrast', window: false }), tc = c.chart('m', { cap: 'Brightness over time', onPick: x => { S.t = clamp(Math.round(x), 0, 240); S.run = false; } });
      let B = null, B2 = null, ph = 0, acc = 0, noise = null; const gas = new T3.Mesh(new T3.SphereGeometry(1, 48, 32), new T3.MeshPhysicalMaterial({ color: 0x9fd6ff, transparent: true, opacity: .32, roughness: .05, metalness: 0, clearcoat: 1, side: T3.DoubleSide, depthWrite: false })), lipN = 900, lip = App.models.instanced(new T3.SphereGeometry(.05, 8, 6), new T3.MeshStandardMaterial({ color: 0xe8b04a, roughness: .5 }), Array.from({ length: lipN }, () => [0, 0, 0])), rbc = Sh.group(), rings = []; sc.add(gas, lip, rbc);
      const pr = [[0, -.32], [1.2, -.62], [2.6, -1.05], [3.5, -.9], [3.9, 0], [3.5, .9], [2.6, 1.05], [1.2, .62], [0, .32]], red = new T3.Mesh(new T3.LatheGeometry(pr.map(p => new T3.Vector2(p[0], p[1])), 48), new T3.MeshStandardMaterial({ color: 0xa31818, roughness: .5, side: T3.DoubleSide })); red.rotation.set(1.15, .2, .5); red.position.set(5.2, 3, -.4); rbc.add(red); for (let i = 0; i < 4; i++) { const r = new T3.Mesh(new T3.SphereGeometry(1, 48, 24), App.ghost('#7fd8ff', { base: 0, rim: .35, pow: 3 })); rings.push(r); sc.add(r); } sc.tag('Red cell, 8 µm', () => [5.2, 3, 3.6]); const tag = sc.tag('', () => [0, 0, 2.6 * S.R0 / 1.5]);
      const gold = Math.PI * (3 - Math.sqrt(5)), obj = new T3.Object3D(); function size(r) { gas.scale.setScalar(r); for (let i = 0; i < lipN; i++) { const y = 1 - 2 * (i + .5) / lipN, q = Math.sqrt(1 - y * y), a = i * gold; obj.position.set(Math.cos(a) * q * r, Math.sin(a) * q * r, y * r); obj.scale.setScalar(.75 + .3 * S.R0 / 1.5); obj.updateMatrix(); lip.setMatrixAt(i, obj.matrix); } lip.instanceMatrix.needsUpdate = true; }
      function solve() { const o = { R0: S.R0, f: S.f, MI: S.MI, cycles: S.cyc }; B = vessel.bubble(o); B2 = vessel.bubble({ ...o, invert: true }); const n = Math.min(B.out.length, B2.out.length), sum = new Float32Array(n), tis = (inv) => { const y = new Float32Array(n); for (let i = 0; i < n; i++) { const p = (inv ? -1 : 1) * B.drive[i] / 1000; y[i] = p + .06 * S.MI * p * p / Math.max(.05, S.MI * Math.sqrt(S.f)); } return y; }, T1 = tis(false), T2 = tis(true), tsum = new Float32Array(n); for (let i = 0; i < n; i++) { sum[i] = B.out[i] + B2.out[i]; tsum[i] = T1[i] + T2[i]; } const a = vessel.spec(B.out, B.dt), b = vessel.spec(sum, B.dt), t = vessel.spec(T1, B.dt), u = vessel.spec(tsum, B.dt), db = (q, m) => q.pts.filter(p => p[0] < S.f * 3.6).map(p => [p[0], Math.max(-60, 20 * Math.log10(p[1] / m + 1e-9))]);
        D.gain = 20 * Math.log10(b.max / a.max); D.tis = 20 * Math.log10(u.max / t.max + 1e-6);
        if (S.view === 'out') { const pi = S.mode === 'pi'; ch.caption('What comes back', pi ? 'two pulses, upright and inverted, added' : 'one ordinary pulse'); ch.set({ x: { label: 'MHz', min: 0, max: S.f * 3.5, unit: 'MHz', name: 'Frequency' }, y: { label: 'dB', min: -60, max: 6 }, series: [{ name: 'bubble', color: 'var(--c0)', pts: db(pi ? b : a, a.max) }, { name: 'tissue', color: 'var(--c1)', pts: db(pi ? u : t, t.max), dash: true }], marks: [{ x: S.f, text: 'sent' }, { x: 2 * S.f, text: 'double' }] }); } else { const pts = [], pd = []; for (let i = 0; i < n; i += 2) { pts.push([B.t[i], B.r[i]]); pd.push([B.t[i], S.R0 * (1 + B.drive[i] / Math.max(100, S.MI * 1600) * .3)]); } ch.caption('Radius over time', 'dashed: the pulse'); ch.set({ x: { label: 'µs', min: 0, max: B.t[n - 1], unit: 'µs', name: 'Time' }, y: { label: 'µm', min: 0, max: Math.max(2.2 * S.R0, B.hi * S.R0 * 1.05) }, series: [{ name: 'radius', color: 'var(--c0)', pts }, { name: 'pulse', color: 'var(--c1)', pts: pd, dash: true }], legend: false }); } } const D = {};
      function bg() { const n = 220, r = rng(6), G = IL.gaussian(r), a = new Float32Array(n * n), b = new Float32Array(n * n), c2 = new Float32Array(n * n); for (let i = 0; i < a.length; i++) { a[i] = G(); b[i] = G(); c2[i] = r(); } const A = IL.blur2(a, n, n, 1.1), Bb = IL.blur2(b, n, n, 1.1), C = IL.blur2(c2, n, n, 9); noise = { n, s: Float32Array.from(A, (v, i) => Math.hypot(v, Bb[i]) * 3.1), c: C }; }
      /** The nodule: how each kind fills. q 0 centre .. 1 rim, w angle */
      function fill(k, q, w, t) { const v = cur[k](t); if (k === 'cyst') return q > .94 ? liver(t) * .9 : 0; if (k === 'haem') { const front = 1.02 - clamp((t - 18) / 160, 0, 1) * 1.05, kn = .5 + .5 * Math.sin(w * 6 + 1); return q > front - .16 * kn ? Math.max(liver(t) * 1.1, .25 + .85 * clamp((t - 14) / 30, 0, 1)) * (t < 14 ? 0 : 1) : 0; } if (k === 'met') { const rim = q > .7; return t < 40 ? (rim ? v * liver(Math.max(t, 24)) * 1.5 : v * .25 * liver(t)) : v * liver(t); } if (k === 'abscess') return q > .72 || Math.abs(Math.sin(w * 1.5 + q * 4)) < .12 ? v * Math.max(.45, liver(t)) : 0; if (k === 'fnh') { const wheel = t < 22 ? clamp((t - 9) / 8 - q * .9, 0, 1) * (1 + .6 * Math.max(0, Math.cos(w * 7))) : 1; return v * Math.max(.42, liver(t)) * (q < .12 && t > 20 ? .45 : wheel); } return v * Math.max(t < 60 ? .42 : 0, liver(t)); }
      function image() { if (!noise) bg(); const { n, s, c: C } = noise, a = new Float32Array(n * n), t = S.t, lv = liver(t), dead = S.MI > .3 ? clamp((S.MI - .3) * 2.6, 0, .96) : 0, weak = clamp(S.MI / .06, .15, 1), art = Math.exp(-(((t - 17) / 7) ** 2)) * 1.6 + lv * .5; for (let j = 0, i = 0; j < n; j++) for (let x = 0; x < n; x++, i++) { const X = x - n / 2, Y = j + 30, r = Math.hypot(X, Y), w = Math.atan2(X, Y); if (r < 40 || r > 236 || Math.abs(w) > .72) { a[i] = NaN; continue; } const dx = (x - 118) / 40, dy = (j - 116) / 37, q = Math.hypot(dx, dy) * (1 + .05 * Math.sin(3 * Math.atan2(dy, dx) + 1)), ves = Math.min(Math.abs(Math.sin(x * .035 + j * .021 + 1) * 26 + (j - 78) * .5), Math.abs(Math.cos(x * .028 - j * .03) * 30 + (x - 40) * .55)); let v = q < 1 ? fill(S.les, q, Math.atan2(dy, dx), t) : lv; if (q >= 1.03 && ves < 2.2) v = Math.max(v, art); if (q >= 1 && q < 1.03) v = v * .8; const tissue = S.mode === 'pi' ? .035 : .42 * (q < 1 ? (S.les === 'cyst' ? .05 : .7) : 1); a[i] = 255 * clamp(Math.pow((v * (1 - dead) * weak * .62 + tissue) * (.45 + s[i] * .6) + .01 * s[i], .72), 0, 1); } film.set({ a, w: n, h: n, mm: .45, wc: 127, ww: 255, key: 'ceus', win: false, map: 'hot' }); film.caption('Liver with contrast', `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} min, ${t < 10 ? 'before arrival' : t < 35 ? 'arterial phase' : t < 120 ? 'portal phase' : 'late phase'}`); film.marks([{ ring: [118, 116, 44, 41], dash: true, thin: true }]); }
      function curves() { const A = [], L = []; for (let t = 0; t <= 240; t += 2) { L.push([t, 100 * liver(t)]); let v = 0, k = 0; for (let q = .02; q < 1; q += .02) for (const w of [.4, 1, 1.6]) { v += fill(S.les, q, w, t) * q; k += q; } A.push([t, 100 * v / k]); } tc.caption('Brightness over time', LES[S.les][0]); tc.set({ x: { label: 'Seconds after injection', min: 0, max: 240, unit: 's', name: 'Time' }, y: { label: 'liver peak = 100', min: 0, max: 130 }, series: [{ name: 'lesion', color: 'var(--c1)', pts: A }, { name: 'liver', color: 'var(--c2)', pts: L }], marks: [{ x: S.t, color: '#ffe14d' }, { x: 60, text: '60 s', dash: true, row: 1 }] }); }
      c.console(ui.group('Lesion!', ui.seg('les', null, Object.entries(LES).map(([k, v]) => [k, v[0]]))), ui.group('Time', ui.slider('t', 'After injection', 0, 240, 1, { unit: 's' }), ui.row(ui.button('Play from the start', () => { S.t = 0; S.run = true; }, { go: true }))), ui.group('Pulse', ui.slider('MI', 'Mechanical index', .02, 1.4, .02, { log: true, dec: 2 }), ui.slider('f', 'Frequency', 1, 8, .1, { unit: 'MHz' }), ui.slider('cyc', 'Length', 2, 10, 1, { unit: 'cycles' }), ui.seg('mode', 'Method', [['one', 'Ordinary'], ['pi', 'Pulse inversion']])), ui.group('Bubble', ui.slider('R0', 'Radius', .6, 5, .1, { unit: 'µm' }), ui.seg('view', 'Chart', [['out', 'Spectrum'], ['rad', 'Radius']]), ui.toggle('play', 'Vibrate')),
        ui.group('Result', ui.read(() => [['Resonance', fmt(vessel.reso(S.R0), 1) + ' MHz'], ['Largest radius', fmt(B ? B.hi : 1, 2) + ' × normal'], ['Bubble', B && B.burst ? 'bursts' : 'survives', B && B.burst ? 'warn' : 'ok'], ['Diagnosis hint', LES[S.les][2]]])));
      return { update(d) { if (d.first || ['R0', 'f', 'MI', 'cyc', 'mode', 'view'].some(k => d.has(k))) { solve(); ph = 0; tag.text = `Radius ${fmt(S.R0, 1)} µm`; tag.tw = 0; size(S.R0); } if (d.first || ['les', 't', 'MI', 'mode'].some(k => d.has(k))) image(); if (d.first || d.has('les') || d.has('t')) curves(); sc.invalidate(); }, frame(t, dt) { if (S.run) { acc += dt; if (acc > .06) { S.t = Math.min(240, S.t + Math.max(1, Math.round(acc * (S.t < 60 ? 14 : 34)))); acc = 0; if (S.t >= 240) S.run = false; } } if (S.play && B && !App.still.matches) { ph += dt * .34; if (ph > 1.25) ph = 0; const i = Math.min(B.r.length - 1, ph * B.r.length | 0), r = clamp(B.r[i], .1, 9); size(r); rings.forEach((q, k) => { const a = ph * 9 - k * 1.4; q.visible = a > 0 && a < 6 && ph < 1; if (q.visible) { q.scale.setScalar(S.R0 + a * 1.6); q.material.uniforms.rim.value = .34 * (1 - a / 6); } }); sc.invalidate(); } }, values: () => ({ res: fmt(vessel.reso(S.R0), 1) + ' MHz', burst: B ? B.burst : false }) };
    },
  });
  const R = String.raw;
  App.text.bubble = {
    read: R`
## When it helps
Kidney failure, iodine allergy, a nodule that stayed unclear on CT or MR, guidance for ablation. No radiation, no kidney damage, repeatable, and you watch every second live. The gas (sulphur hexafluoride or a perfluorocarbon) leaves through the lungs within 15 minutes.

! Bubbles stay **inside the vessels**. There is no interstitial phase. This is why cholangiocarcinoma washes out here, but keeps contrast on CT and MR.

## Phases in the liver
| Phase | Time |
| Arterial | 10 to 35 s |
| Portal | 30 to 120 s |
| Late | 2 to 6 min |

## Two questions
**1. How does it fill?** [[Rim|les=met;t=20]], [[knots at the edge|les=haem;t=30]], [[from the centre|les=fnh;t=14]], [[all at once|les=hcc;t=20]].

**2. Does it wash out, when and how much?**
| Washout | Think of |
| None | [[Haemangioma\|les=haem;t=200]], [[FNH\|les=fnh;t=200]], benign |
| Late (after 60 s) and mild | [[Hepatocellular carcinoma\|les=hcc;t=150]] |
| Early (before 60 s) or marked | [[Metastasis\|les=met;t=55]], cholangiocarcinoma |

## Technique
- Inject, flush with saline, clock on. A thin needle breaks bubbles.
- MI below **0.1**. Look continuously in the first minute, then briefly every 30 s.
- One flash with a [[high index|MI=1]] destroys all bubbles in the slice. The refill shows perfusion.

## Not taught here
Who may have the agent, and in which dose, stands on its label and in the rules of your department.`,
    physics: R`
## Why a bubble is loud
Its radius follows the pulse, and gas is thousands of times easier to compress than tissue. The equation of Rayleigh and Plesset, solved here with a shell:
$$ \rho \left( R \ddot{R} + \frac{3}{2} \dot{R}^2 \right) = p_g \left( \frac{R_0}{R} \right)^{3 \gamma} - p_0 - \frac{2 \sigma}{R} - 4 \mu \frac{\dot{R}}{R} - p_{shell} - p(t) $$

## Resonance
= At this radius | res
A bubble of 3 µm diameter rings at 3 to 5 MHz. It is a lucky accident that lung capillaries let through the size that answers in the diagnostic range.

## Overtones
Swelling is easier than shrinking. Therefore the radius curve is not a mirror image ([[look|view=rad;MI=0.2]]) and contains double frequency.
| Mechanical index | Bubble |
| below 0.05 | Small, even movement |
| 0.05 to 0.2 | Overtones: imaging range |
| above 0.3 | Shell cracks |
| above 0.7 | Bursts at once |

## Pulse inversion
Send a pulse, then its mirror image, and add both echoes.
- **Tissue** answers in proportion: the sum is almost zero.
- **Bubble** does not: the even overtones remain.
Switch between [[ordinary|mode=one]] and [[pulse inversion|mode=pi]] and watch the tissue vanish.`,
    build: R`
## Two contrast methods
| Method | Pulses | Keeps |
| Pulse inversion | +1, −1 | Even harmonics, high resolution |
| Amplitude modulation | 0.5, 1, 0.5 | Nonlinear fundamental, deeper |
| Both combined | +0.5, −1, +0.5 | Best suppression of tissue |
${'```'}python
import numpy as np

KEEP = {"inversion": ([1, -1],       [1, 1]),       # pulses sent, factors for the echoes
        "amplitude": ([.5, 1, .5],   [-1, 1, -1]),
        "both":      ([.5, -1, .5],  [1, 1, 1])}

def combine(e, scheme):
    """e: (pulses, samples) echoes. What is linear cancels, bubbles stay."""
    sent, k = map(np.asarray, KEEP[scheme])
    if abs(np.dot(sent, k)) > 1e-9:
        raise ValueError("tissue would not cancel")
    return (k[:, None] * e).sum(0)
${'```'}

## Time–intensity curves
Work on **linear** data, never on log-compressed grey values. Fit a gamma or lognormal curve and report peak, time to peak, area, mean transit time. Correct for breathing first (register frames to the grey picture shown beside the contrast picture).
${'```'}python
power = 10 ** (grey / 255 * dynamic_range_db / 10)    # echo power grows with the number of bubbles
curve = power[:, mask].mean(1)
${'```'}

## Super-resolution
A single bubble gives a blurred spot, but its **centre** can be found within a few micrometres. Follow hundreds of thousands of bubbles over minutes, and vessels of 10 to 20 µm appear at a depth of centimetres. The steps: clutter filter (SVD), localisation, tracking (Hungarian algorithm or Kalman filter), accumulation. The limit is time: large vessels fill fast, capillaries slowly.

## Beyond pictures
Focused sound with bubbles opens the blood-brain barrier for hours. Trials test it for drugs against glioma and Alzheimer's disease. The controller listens to the subharmonic (stable) and to broad noise (danger) in real time.`,
    try: [['Hit the resonance of the bubble', (S, v) => Math.abs(S.f - vessel.reso(S.R0)) < .3], ['Burst the bubble', (S, v) => v.burst], ['Find a lesion with washout before 60 s', S => S.les === 'met' && S.t > 35 && S.t < 60], ['Show late, mild washout', S => S.les === 'hcc' && S.t > 100]],
  };
})();
