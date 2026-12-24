// Dual-energy and photon-counting CT.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig, pen } = App, { ct, clamp, T, id, roi, xray } = IL, FOV = 340, N = 512, DOSE = { ml: 100, conc: 350, rate: 4, weight: 75, co: 6.2, end: 240 }, WHEN = { none: ['None', -1], art: ['Arterial', 36], port: ['Portal', 72] };
  const SRC = { dual: { name: 'Two tubes, 80/140 kVp', lo: 'at 80 kVp', hi: 'at 140 kVp with tin' }, pcd: { name: 'Photon counting', lo: '25 to 65 keV', hi: 'above 65 keV' } };
  App.station({
    id: 'spectral', title: 'Dual energy and photon counting', find: 'spectral CT dual-energy DECT photon-counting PCCT iodine map virtual non-contrast VNC monoenergetic keV material decomposition K-edge uric acid stone gout threshold',
    lede: 'Two pictures at two energies hold more than density. They tell iodine from calcium, remove contrast after the fact, and show the patient at any energy you choose.',
    state: { src: 'dual', show: 'mono', keV: 70, phase: 'port', z: 1112, mAs: 240, find: ['kidneystone', 'cyst'], x: 6, y: -14, r: 5, plot: 'curve', th: 65 },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1fr "c b" 1fr / minmax(0,.95fr) minmax(0,1.05fr)'); const det = c.graphic('a', { cap: 'Two ways to detect', paint: detector }), film = c.film('b', { cap: 'Picture', onPick(x, y) { S.x = Math.round((x + .5) * FOV / film.im.w - FOV / 2); S.y = Math.round((y + .5) * FOV / film.im.w - FOV / 2); }, onWheel(d) { S.z = clamp(S.z - d * 4, 890, 1240); return true; } }), ch = c.chart('c', { cap: 'CT number against energy' });
      let D = null, m = null; const kE = E => ct.iodineHU(E), bins = () => [25, S.th];
      const go = c.live(async (draft, stale) => {
        const t = WHEN[S.phase][1], conc = t < 0 ? null : IL.kin.labels(App.sim.kinetics(DOSE), t), o = { z: S.z, fov: FOV, bow: 'body', opts: { findings: S.find, region: 'trunk' }, conc, concKey: S.phase, sub: [-1, 1], slice: 4, kernel: 'soft', draft }; let lo, hi, kl, kh, Q; // D is replaced only when everything is there film.busy(.05);
        if (S.src === 'dual') { const a = await App.sim.ctScan(c, { ...o, kVp: 80, mAs: S.mAs * 1.5, seed: 3, progress: p => film.busy(p === null ? null : p / 2) }); if (stale() && draft) return; const b = await App.sim.ctScan(c, { ...o, kVp: 140, tin: .4, mAs: S.mAs * 1.2, seed: 7, progress: p => film.busy(p === null ? null : .5 + p / 2) }); lo = a.img; hi = b.img; kl = App.sim.iodineK(App.sim.ctBeam(80).N); kh = App.sim.iodineK(App.sim.ctBeam(140, .4).N); Q = b; }
        else { const a = await App.sim.ctScan(c, { ...o, kVp: 120, mAs: S.mAs, det: 'pcd', bins: bins(), progress: p => film.busy(p) }), B = App.sim.ctBeam(120).N; [lo, hi] = a.img; kl = App.sim.iodineK(B, { pcd: true, lo: 25, hi: S.th }); kh = App.sim.iodineK(B, { pcd: true, lo: S.th, hi: 999 }); Q = a; }
        if (stale() && draft) return; const M = ct.twoMaterial(lo, hi, kl, kh); D = { lab: Q.lab, grid: Q.grid, n: Q.n, lo, hi, kl, kh, I: M.I, W: M.W }; film.busy(null); show();
      });
      function show() {
        if (!D) return; const n = D.n, base = { w: n, h: n, mm: FOV / n, crop: .76 }, P = SRC[S.src]; let t, sub = '';
        if (S.show === 'mono') { t = 'Virtual ' + S.keV + ' keV'; const k = kE(S.keV); film.set({ ...base, a: ct.mono(D.W, D.I, S.keV), wc: 50 + Math.min(90, k * 1.4), ww: 400 + k * 6, unit: 'HU', key: 'mono' }); sub = S.keV < 60 ? 'iodine bright, more noise' : S.keV > 100 ? 'iodine and metal faint' : 'close to a 120 kVp scan'; }
        else if (S.show === 'iodine') { t = 'Iodine map'; sub = 'mg iodine per ml'; film.set({ ...base, a: D.I, wc: 5, ww: 10, map: 'hot', unit: 'mg/ml', dec: 1, key: 'iod' }); } else if (S.show === 'vnc') { t = 'Virtual non-contrast'; sub = 'iodine removed'; film.set({ ...base, a: D.W, wc: 40, ww: 350, unit: 'HU', key: 'vnc' }); } else { const h = S.show === 'high'; t = h ? 'High energy' : 'Low energy'; sub = h ? P.hi : P.lo; film.set({ ...base, a: h ? D.hi : D.lo, wc: h ? 45 : 90, ww: h ? 350 : 500, unit: 'HU', key: S.show }); }
        film.caption(t, sub); film.corner('tl', 'R'); measure();
      }
      function measure() { if (!D) return; const n = D.n, k = n / FOV, x = (S.x + FOV / 2) * k - .5, y = (S.y + FOV / 2) * k - .5, q = a => roi(a, n, n, x, y, S.r * k), l = q(D.lo), h = q(D.hi), i = q(D.I), w = q(D.W); m = { lo: l.mean, hi: h.mean, I: i.mean, W: w.mean, sd: q(ct.mono(D.W, D.I, S.keV)).sd, ratio: (l.mean) / (h.mean), t: T[D.lab[clamp(Math.round((y + .5) * D.grid / n), 0, D.grid - 1) * D.grid + clamp(Math.round((x + .5) * D.grid / n), 0, D.grid - 1)]] }; film.marks([{ ring: [x, y, S.r * k, S.r * k], exact: true }]); chart(); c.touch(); }
      function chart() {
        if (!D || !m) return; if (S.plot === 'curve') { const A = [], B = [], C = []; for (let E = 40; E <= 190; E += 3) { A.push([E, m.W + kE(E) * m.I]); B.push([E, IL.huAt(T[id.fat], E)]); C.push([E, IL.huAt(T[id.kstone], E)]); } const top = Math.max(250, A[0][1] * 1.1); ch.caption('CT number against energy'); ch.set({ x: { label: 'Virtual energy (keV)', min: 40, max: 190, unit: 'keV', name: 'Energy' }, y: { label: 'HU', min: -150, max: top }, series: [{ name: 'in the circle', color: 'var(--c4)', pts: A }, { name: 'calcium stone', color: 'var(--c1)', pts: C.map(p => [p[0], Math.min(p[1], top * 1.4)]), dash: true }, { name: 'fat', color: 'var(--c0)', pts: B, dash: true }], marks: [{ x: S.keV, text: S.keV + ' keV' }] }); }
        else if (S.plot === 'pair') { const P = {}, n = D.n; for (let j = 3; j < n; j += 5) for (let i = 3; i < n; i += 5) { const g = D.grid / n, l = D.lab[((j + .5) * g | 0) * D.grid + ((i + .5) * g | 0)]; if (!l) continue; const t = T[l].key, k = /fat/.test(t) ? 'fat' : /cort|spong|marrow|kstone|cart/.test(t) ? 'bone' : l === id.bart || l === id.bven || l === id.bpor || l === id.kcor || l === id.kmed ? 'blood, kidney' : 'soft tissue'; (P[k] = P[k] || []).push([D.hi[j * n + i], D.lo[j * n + i]]); } const col = { fat: 'var(--c0)', 'soft tissue': 'var(--c2)', 'blood, kidney': 'var(--c4)', bone: 'var(--c1)' }; ch.caption('Every pixel, low against high energy'); ch.set({ x: { label: 'High energy (HU)', min: -200, max: 500, unit: 'HU', name: 'High' }, y: { label: 'Low energy (HU)', min: -200, max: 700 }, series: Object.keys(col).filter(k => P[k]).map(k => ({ name: k, color: col[k], pts: P[k].filter((_, i) => i % Math.ceil(P[k].length / 420) === 0), dots: true, r: 2 })).concat([{ name: 'water plus iodine', color: '#ffe14d', pts: [[0, 0], [400, 400 * D.kl / D.kh]], dash: true }]), points: [{ x: m.hi, y: m.lo, text: 'circle', color: '#ffe14d' }], hover: false }); }
        else { const lo = S.src === 'dual' ? App.sim.ctBeam(80).N : App.sim.ctBeam(120).N, hi = S.src === 'dual' ? App.sim.ctBeam(140, .4).N : null, pts = (N, a = 0, b = 999) => { const r = [], mx = Math.max(...N); for (let e = 20; e <= 145; e++) r.push([e, e >= a && e < b ? N[e] / mx : 0]); return r; }; ch.caption('Photons by energy'); ch.set({ x: { label: 'Photon energy (keV)', min: 20, max: 145, unit: 'keV', name: 'Energy' }, y: { label: 'relative number', min: 0, max: 1.05 }, series: S.src === 'dual' ? [{ name: '80 kVp', color: 'var(--c4)', pts: pts(lo), area: true }, { name: '140 kVp with tin', color: 'var(--c0)', pts: pts(hi), area: true }] : [{ name: 'lower bin', color: 'var(--c4)', pts: pts(lo, 25, S.th), area: true }, { name: 'upper bin', color: 'var(--c0)', pts: pts(lo, S.th), area: true }], marks: [{ x: 33.2, text: 'iodine K edge' }] }); }
      }
      // --- the two detectors, animated ---
      const ph = [], cnt = [0, 0]; let sum = 0, trace = [], last = 0, spawn = 0; const spec = (() => { const B = App.sim.ctBeam(120).N, C = []; let s = 0; for (let e = 0; e < B.length; e++) { s += B[e] || 0; C.push(s); } return C.map(v => v / s); })(), draw = () => { const u = Math.random(); let a = 0; while (spec[a] < u) a++; return a; };
      function detector(g, w, h, t) {
        const dt = Math.min(.05, Math.max(0, t - last)); last = t; const mid = w / 2, top = 34, crys = top + 20, bot = top + 20 + (h - top) * .3, L = 12, colr = e => e >= S.th ? '#3e97ea' : '#dd5c86'; g.fillStyle = 'rgba(122,190,170,.16)'; g.fillRect(L, crys, mid - 2 * L, bot - crys); g.fillStyle = 'rgba(150,130,230,.16)'; g.fillRect(mid + L, crys, mid - 2 * L, bot - crys); g.strokeStyle = '#4b6d90'; g.strokeRect(L, crys, mid - 2 * L, bot - crys); g.strokeRect(mid + L, crys, mid - 2 * L, bot - crys); for (let i = 1; i < 3; i++) { const x = L + (mid - 2 * L) * i / 3; g.fillStyle = '#c9d6e2'; g.fillRect(x - 2, crys, 4, bot - crys); }
        pen.text(g, 'Scintillator', L + 6, crys - 9); pen.text(g, 'Semiconductor', mid + L + 6, crys - 9); g.fillStyle = '#5d7ea3'; g.fillRect(L, bot + 2, mid - 2 * L, 7); for (let i = 0; i < 9; i++) g.fillRect(mid + L + (mid - 2 * L) * i / 9 + 1, bot + 2, (mid - 2 * L) / 9 - 2, 7);
        spawn += dt * 5; while (spawn > 1) { spawn--; const e = draw(), x = Math.random(); ph.push({ e, x, y: 0, s: 0, d: crys + (bot - crys) * (.1 + .5 * Math.random()), age: 0 }); } const base = h - 16, amp = base - bot - 26;
        for (let i = ph.length - 1; i >= 0; i--) { const p = ph[i]; if (!p.s) { p.y += dt * 260; if (top - 10 + p.y >= p.d) p.s = 1; } else p.age += dt; for (const side of [0, 1]) { const x = (side ? mid : 0) + L + 8 + p.x * (mid - 2 * L - 16), c0 = colr(p.e); if (!p.s) pen.line(g, [[x, Math.max(top - 6, top - 24 + p.y)], [x, top - 10 + p.y]], { color: side ? c0 : '#e6eef6', width: 1.8 }); else if (!side) { const r = p.age * 90; g.fillStyle = `rgba(180,255,220,${clamp(.5 - p.age * .7, 0, .5)})`; const s0 = L + (mid - 2 * L) * Math.floor(p.x * 3) / 3 + 2; g.save(); g.beginPath(); g.rect(s0, crys, (mid - 2 * L) / 3 - 4, bot - crys); g.clip(); g.beginPath(); g.arc(x, p.d, r, 0, 7); g.fill(); g.restore(); } else { const y = p.d + p.age * 170; if (y < bot) { g.fillStyle = c0; for (let q = 0; q < 7; q++) { g.beginPath(); g.arc(x + Math.sin(q * 2.4) * (2 + p.age * 7), y + Math.cos(q * 1.7) * 4, 1.6, 0, 7); g.fill(); } } else if (!p.hit) { p.hit = 1; cnt[p.e >= S.th ? 1 : 0]++; sum += p.e; trace.push({ t, e: p.e }); } } } if (p.age > 1.1) ph.splice(i, 1); }
        trace = trace.filter(q => t - q.t < 4); g.strokeStyle = '#7fd0b8'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 60; i++) { const tt = t - 4 + i / 15, v = trace.reduce((s, q) => s + (tt > q.t ? q.e * Math.exp(-(tt - q.t) / .5) : 0), 0) / 330 + Math.sin(i * 7.3 + Math.floor(t * 9)) * .02 + .05; const X = L + i / 60 * (mid - 2 * L), Y = base - clamp(v, 0, 1.05) * amp; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); pen.text(g, 'one sum, noise included', L + 4, h - 6, { color: '#93a9c0' });
        for (const q of trace) { const X = mid + L + (1 - (t - q.t) / 4) * (mid - 2 * L), H = q.e / 120 * amp; g.strokeStyle = colr(q.e); g.lineWidth = 2.4; g.beginPath(); g.moveTo(X - 4, base); g.quadraticCurveTo(X, base - 2 * H + H * .02, X + 4, base); g.stroke(); } for (const [e, s] of [[25, 'noise level'], [S.th, S.th + ' keV']]) { const y = base - e / 120 * amp; pen.line(g, [[mid + L, y], [w - L, y]], { color: '#ffe14d', width: 1, dash: [4, 4] }); pen.text(g, s, w - L - 2, y + (e === 25 ? 8 : -7), { align: 'right', color: '#ffe14d' }); } pen.text(g, `${cnt[0]} low, ${cnt[1]} high`, mid + L + 4, h - 6, { color: '#93a9c0' });
      }
      c.console(ui.group('Scanner', ui.select('src', null, Object.entries(SRC).map(([k, v]) => [k, v.name])), ui.slider('mAs', 'Exposure', 60, 600, 20, { unit: 'mAs' }), ui.slider('th', 'Upper threshold', 45, 90, 5, { unit: 'keV', when: s => s.src === 'pcd' })), ui.group('Show', ui.seg('show', null, [['mono', 'Virtual energy'], ['iodine', 'Iodine map'], ['vnc', 'Without contrast'], ['low', 'Low'], ['high', 'High']]), ui.slider('keV', 'Energy', 40, 190, 5, { unit: 'keV', when: s => s.show === 'mono' })), ui.group('Patient', ui.seg('phase', 'Contrast', Object.entries(WHEN).map(([k, v]) => [k, v[0]])), ui.seg('find', 'Findings', [['kidneystone', 'Kidney stone'], ['cyst', 'Cyst'], ['haemangioma', 'Haemangioma'], ['hip', 'Metal hip']], { multi: true }), ui.slider('z', 'Slice position', 890, 1240, 1, { unit: 'mm' })), ui.group('Chart', ui.seg('plot', null, [['curve', 'Energy curve'], ['pair', 'Pixel pairs'], ['spec', 'Spectra']])),
        ui.group('In the circle', ui.read(() => m ? [['Low, high', fmt(m.lo) + ', ' + fmt(m.hi) + ' HU'], ['Ratio', fmt(m.ratio, 2)], ['Iodine', fmt(m.I, 1) + ' mg/ml'], ['Without contrast', fmt(m.W) + ' HU'], ['Spread at ' + S.keV + ' keV', fmt(m.sd, 1) + ' HU'], ['Tissue here', m.t ? m.t.name : '']] : [['Low, high', '…']])));
      return { update(d) { if (d.first || ['src', 'phase', 'z', 'mAs', 'find', 'th'].some(k => d.has(k))) go(); else if (d.has('show') || (d.has('keV') && S.show === 'mono')) show(); else measure(); }, frame(t) { det.draw(t); }, values: () => ({ iod: m ? fmt(m.I, 1) + ' mg/ml' : '…', w: m ? fmt(m.W) + ' HU' : '…', key: m && m.t ? m.t.key : '', kl: D ? fmt(D.kl, 1) : '…', kh: D ? fmt(D.kh, 1) : '…', sd: m ? m.sd : 0 }) };
    },
  });
  const R = String.raw;
  App.text.spectral = {
    read: R`
## What a second energy adds
At one energy a pixel gives one number, and dilute iodine at 100 HU looks the same as soft calcium at 100 HU. At two energies they part, because iodine absorbs low-energy photons much more strongly.

## How to get two energies
| Method | How | Remark |
| Two scans | One after the other | Cheap, but the patient moves in between |
| Fast switching | 80 and 140 kVp in turn, thousands of times a second | Same time and place, less clean separation |
| Dual source | [[Two tubes at two voltages\|src=dual]] | Good separation with a tin filter, smaller field for one tube |
| Dual layer | Two scintillators on top of each other | Always on, even afterwards |
| [[Photon counting\|src=pcd]] | Every photon is measured by itself | Always on, sharper, no electronic noise |

## Pictures you get
- [[Virtual single energy|show=mono;keV=50]]. At 40 to 55 keV iodine is two to three times as bright: rescue for a weak bolus, better view of hypervascular tumours, less contrast medium. At [[140 keV|show=mono;keV=140;find=hip;z=908]] streaks from metal shrink.
- [[Iodine map|show=iodine;phase=port]]. Perfusion of the lung in embolism, enhancement of a renal mass. Where real enhancement begins depends on the scanner: 0.5 to 1.3 mg/ml with two tubes, 1.2 to 2 mg/ml with fast switching.
- [[Virtual non-contrast|show=vnc;phase=port]]. Saves the scan without contrast. Fat and calcium are slightly off, and small stones may vanish.
- **Material tests.** Uric acid has a low-to-high ratio near 1, calcium stones clearly above. The same test shows gout crystals. Water in bone marrow shows a fresh fracture.

! Look at [[the bones in the iodine map|show=iodine;phase=none]]. No contrast was given, yet they light up. Two pictures can separate only two materials, and calcium is forced into the mixture. Three-material methods add an assumption about volume to handle this.

## Photon counting in one paragraph
A layer of cadmium telluride or silicon turns each photon straight into a pulse of charge. The height of the pulse gives the energy, thresholds sort it into bins. No light has to be kept apart, so there are no dead walls between elements and pixels can be 0.2 mm. Pulses below 25 keV are discarded, and electronic noise with them. Each photon counts once instead of by its energy, which favours the soft photons that carry iodine contrast.`,
    physics: R`
## Two unknowns, two equations
$$ HU_{low} = W + k_{low} \cdot c \qquad HU_{high} = W + k_{high} \cdot c $$
$$ c = \frac{HU_{low} - HU_{high}}{k_{low} - k_{high}} $$
c is iodine in mg/ml, W the picture without it.
= Response at low energy, HU per mg/ml | kl
= Response at high energy | kh
= Iodine in the circle | iod
= Without contrast | w

## The basis picture
Between 40 and 150 keV every tissue without a K edge can be written as a mix of two functions, one for the photoelectric effect and one for Compton scatter:
$$ \mu(E) = a \cdot \frac{1}{E^{3}} + b \cdot f_{KN}(E) $$
Two measurements fix a and b, and with them the attenuation at **every** energy. This is what the energy slider does.

## Noise
A difference of two noisy pictures is noisier than each. Virtual pictures are quietest near 70 keV, where the noise of the two cancels best, and noisy at 40 keV. Real scanners repair this by filtering the high and low frequencies differently. This page does not, so you can see the raw behaviour.

## K edge imaging
At its K edge an element suddenly absorbs more. Iodine has its edge at 33.2 keV, below most of the useful beam. Gadolinium (50.2), ytterbium (61.3), gold (80.7) and bismuth (90.5) lie inside it. With three or more bins a photon-counting scanner could map several contrast agents at once.

## Limits of counting
- **Pulse pile-up.** Two photons at once count as one with the sum of energies. Rates reach hundreds of millions per mm² each second.
- **Charge sharing.** The cloud splits between two pixels and is counted twice at half energy.
- **K escape.** Cadmium and tellurium send out their own X-rays of 23 to 31 keV.`,
    build: R`
## Decomposition in six lines
${'```'}python
import numpy as np

def decompose(low, high, k_low, k_high):
    """Iodine (mg/ml) and iodine-free image from two registered HU volumes."""
    iodine = (low - high) / (k_low - k_high)
    return iodine, high - k_high * iodine

def mono(iodine, vnc, k_of_energy):
    return vnc + k_of_energy * iodine
${'```'}
Get k from a scan of tubes with known iodine content, for each kVp pair **and patient size**. The response drops as the beam hardens in a larger patient.

## Data you will meet
- **Spectral series** arrive as separate CT series: mono + 40 to 190 keV, iodine, VNC, effective Z. The kind is written in *ImageType* and in *SeriesDescription*, differently by each maker.
- Iodine maps may store mg/ml × 10 or a colour overlay. Look at *RescaleType* (0028,1054) and *RealWorldValueMapping* (0040,9096).
- *(0018,9361) Multi-energy CT Acquisition* says YES or NO. The energy of a virtual picture stands in *(0018,937C) Monoenergetic Energy Equivalent*.

## For AI
- Train on virtual energies as augmentation. A network that has seen 50 to 100 keV pictures copes with 80 kVp scans it has never seen.
- Iodine density is a physical quantity. It transfers between scanners better than HU in the portal phase.
- Photon-counting pictures at 0.2 mm have 1024 pixels a side and 10 times the data. Check the assumptions about size in your pipeline.`,
    try: [['Make the aorta brighter than 300 HU with a virtual energy', (S, v) => S.show === 'mono' && S.keV <= 55 && S.phase !== 'none'], ['Remove the contrast afterwards', S => S.show === 'vnc' && S.phase !== 'none'], ['Read more than 5 mg/ml of iodine in a kidney or vessel', (S, v) => parseFloat(v.iod) > 5 && /k|b/.test(v.key)], ['Watch photons being counted one by one', S => S.src === 'pcd']],
  };
})();
