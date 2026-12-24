// CT perfusion in stroke: from tissue curves to core and penumbra.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig } = App, { clamp } = IL, N = 128, MAPS = { cbf: ['Blood flow', 'ml/100 g/min', 40, 80], cbv: ['Blood volume', 'ml/100 g', 3, 6], mtt: ['Transit time', 's', 8, 16], tmax: ['Tmax', 's', 6, 12] };
  App.station({
    id: 'perf', title: 'Perfusion and stroke', find: 'CT perfusion CTP stroke core penumbra mismatch CBF CBV MTT Tmax deconvolution SVD AIF arterial input function RAPID thrombectomy MR perfusion DSC',
    lede: 'Scan the same slice every 1.5 seconds while contrast passes, and turn 16,000 curves into one question: how much brain can still be saved?',
    state: { core: 16, pen: 40, noise: 3, smooth: 1.8, slow: 1, thr: 12, cb: 30, tm: 6, len: 66, x: 34, y: 60 },
    build(c) {
      const { S, ui } = c; c.layout('"a b e" 1fr "c d f" 1fr / minmax(0,1fr) minmax(0,1fr) minmax(0,1.5fr)'); const F = {}, pick = (x, y) => { S.x = clamp(Math.round(x), 2, N - 3); S.y = clamp(Math.round(y), 2, N - 3); }; for (const [k, a] of [['cbf', 'a'], ['cbv', 'b'], ['mtt', 'c'], ['tmax', 'd']]) F[k] = c.film(a, { cap: MAPS[k][0], sub: MAPS[k][1], window: false, onPick: pick }); const res = c.film('e', { cap: 'Verdict', window: false, onPick: pick }), ch = c.chart('f', { cap: 'Curves' }); let D = null, st = null;
      const go = c.live(async (d, stale) => { res.busy(.4); const r = await c.run('jobs.ctp', { z: 1672, core: S.core, pen: S.pen, noise: S.noise, smooth: S.smooth, co: S.slow, thr: S.thr / 100, end: S.len }); if (stale()) return; D = r; res.busy(null); for (const k in F) F[k].set({ a: D[k], w: N, h: N, mm: D.fov / N, wc: MAPS[k][2], ww: MAPS[k][3], map: k === 'mtt' || k === 'tmax' ? 'hot' : 'stiff', dec: 1, key: k, win: false }); verdict(); });
      function verdict() {
        if (!D) return; const ov = new Uint8ClampedArray(N * N * 4), g = new Float32Array(N * N); let c0 = 0, h0 = 0, truth = 0; for (let p = 0; p < N * N; p++) { const hu = IL.huAt(IL.T[D.lab[p]] || IL.T[0], 70); g[p] = D.lab[p] ? hu : -1000; if (!D.brain[p]) continue; const hyp = D.tmax[p] > S.tm, core = hyp && D.cbf[p] < D.ref * S.cb / 100; if (core) { c0++; ov.set([226, 72, 88, 200], p * 4); } else if (hyp) { h0++; ov.set([244, 196, 72, 165], p * 4); } if (D.dead[p]) truth++; } const vox = (D.fov / N) ** 2 * 10 / 1000; st = { core: c0 * vox, hyp: (c0 + h0) * vox, truth: truth * vox }; st.mis = st.hyp - st.core; st.ratio = st.core > .3 ? st.hyp / st.core : Infinity;
        res.set({ a: g, w: N, h: N, mm: D.fov / N, wc: 40, ww: 90, over: { a: ov }, unit: 'HU', key: 'v', win: false }); res.caption('Verdict', 'red: core, yellow: at risk'); res.corner('tl', 'R'); curves();
      }
      function curves() {
        if (!D) return; const p = S.y * N + S.x, q = S.y * N + (N - 1 - S.x), T = [...Array(D.nt).keys()], at = p => T.map(i => [i * D.dt, D.ts[i * N * N + p]]), art = T.map(i => [i * D.dt, D.aif[i] / 20]); for (const k in F) F[k].marks([{ ring: [S.x, S.y, 4, 4], exact: true }]); res.marks([{ ring: [S.x, S.y, 4, 4], exact: true, text: 'here' }, { ring: [N - 1 - S.x, S.y, 4, 4], exact: true, thin: true }]);
        ch.set({ x: { label: 'Seconds', min: 0, max: S.len, unit: 's', name: 'Time' }, y: { label: 'Enhancement (HU)', min: -4 }, series: [{ name: 'artery ÷ 20', color: 'var(--c4)', pts: art }, { name: 'here', color: '#ffe14d', pts: at(p) }, { name: 'mirror side', color: 'var(--c0)', pts: at(q) }] }); c.touch();
      }
      const v = k => D ? D[k][S.y * N + S.x] : NaN; c.console(ui.group('Stroke', ui.slider('core', 'Core radius', 0, 34, 1, { unit: 'mm' }), ui.slider('pen', 'Territory at risk', 0, 56, 1, { unit: 'mm' })), ui.group('Scan', ui.slider('noise', 'Noise per picture', 0, 20, 1, { unit: 'HU' }), ui.slider('len', 'Scan duration', 30, 90, 3, { unit: 's' }), ui.slider('slow', 'Slow circulation', 1, 2.4, .1, { unit: '×' })), ui.group('Software', ui.slider('smooth', 'Spatial smoothing', .6, 3.5, .1, { unit: 'px' }), ui.slider('thr', 'Noise cut-off', 2, 40, 1, { unit: '%' }), ui.slider('cb', 'Core: flow below', 15, 45, 1, { unit: '% of normal' }), ui.slider('tm', 'At risk: Tmax above', 3, 10, .5, { unit: 's' })),
        ui.group('Here', ui.read(() => D && v('cbf') === v('cbf') ? [['Flow', fmt(v('cbf'), 1)], ['Volume', fmt(v('cbv'), 1)], ['Transit time', fmt(v('mtt'), 1) + ' s'], ['Tmax', fmt(v('tmax'), 1) + ' s']] : [['Flow', 'outside brain']])), ui.group('In this 10 mm slice', ui.read(() => st ? [['Core', fmt(st.core, 1) + ' ml'], ['True core', fmt(st.truth, 1) + ' ml'], ['Tmax above ' + fmt(S.tm, 1) + ' s', fmt(st.hyp, 1) + ' ml'], ['Mismatch', fmt(st.mis, 1) + ' ml'], ['Ratio', isFinite(st.ratio) ? fmt(st.ratio, 1) : 'no core']] : [])));
      return { update(d) { if (d.first || ['core', 'pen', 'noise', 'smooth', 'slow', 'thr', 'len'].some(k => d.has(k))) go(); else if (d.has('cb') || d.has('tm')) verdict(); else curves(); }, values: () => st ? { core: fmt(st.core, 1) + ' ml', mis: fmt(st.mis, 1) + ' ml', ratio: isFinite(st.ratio) ? fmt(st.ratio, 1) : 'none', r: st.ratio, err: st.core - st.truth } : {} };
    },
  });
  const R = String.raw;
  App.text.perf = {
    read: R`
## Four maps, one story
| Map | Meaning | Core | Tissue at risk |
| {{CBF}} | Blood per minute through 100 g | Very low | Low |
| {{CBV}} | Blood held in 100 g | **Low** | Normal or raised, vessels widen |
| {{MTT}} | Time blood needs to pass | Long | Long |
| {{Tmax}} | Delay of the arrival | Long | Long |
Click in any map. The chart shows the curve at that point and at the mirror point.

## Core and penumbra
- **Core** is taken as flow below 30 % of the other side.
- **Critically hypoperfused** is Tmax above 6 s.
- **Mismatch** is the difference: brain that may survive if the vessel opens in time.
In late-window thrombectomy trials, patients were chosen by small core and large mismatch. DEFUSE 3 (6 to 16 h) asked for a core below 70 ml, a mismatch of at least 15 ml and a ratio of at least 1.8. Newer trials also showed benefit with large cores, so perfusion informs the decision but no longer makes it alone.

## Before you trust the maps
1. **Curves.** The arterial curve must rise, peak and return. With a [[scan too short|len=30;slow=1.6]] it is cut off and volume and transit time are wrong.
2. **Artery and vein.** Is the arterial point in a clean vessel?
3. **Movement.** Look at the source pictures.
4. **Mimics.** Old infarct, tight carotid stenosis (delay on the whole side), seizure (raised flow), vasospasm.
5. **Early reperfusion.** Flow may be normal over tissue that is already dead.
! "Ghost core": in the first two hours low flow may overestimate the dead tissue. The plain CT still counts.`,
    physics: R`
## Indicator dilution
The tissue curve is the arterial curve blurred by the time blood needs to pass:
$$ C(t) = \frac{\rho}{k_H} \, CBF \cdot \int_0^{t} C_a(\tau)\, R(t - \tau)\, d\tau $$
R(t) is the residue: the share of a sharp bolus still in the tissue after time t. It starts at 1 and falls to 0.

## Turning it round
Deconvolution gives CBF · R(t). Its height is the flow, and the time of its maximum is **Tmax**.
$$ CBV = \frac{k_H}{\rho} \cdot \frac{\int C\,dt}{\int C_a\,dt} \qquad MTT = \frac{CBV}{CBF} $$
The second formula is the central volume principle.

## Noise is the enemy
Deconvolution divides by the arterial spectrum, which is nearly zero at high frequency. There it would amplify noise without limit, so small components are cut off. Set the [[cut-off low|thr=2]] and the maps break into speckle. Set it [[high|thr=35]] and flow is underestimated, since sharp residues are flattened. Every vendor chooses differently, which is one reason why packages disagree on volumes.
= Core now | core
= Mismatch now | mis

## The same in MRI
In dynamic susceptibility contrast (DSC) perfusion, gadolinium shortens T2* and the signal *drops*. Concentration comes from
$$ C(t) \propto \frac{-1}{TE} \ln \frac{S(t)}{S_0} $$
After that the mathematics is the same. Leakage through a broken barrier must be corrected in tumours. {{ASL}} labels blood by magnetism instead and needs no contrast.`,
    build: R`
## A complete pipeline
1. Correct movement: register every time point to the first.
2. Remove skull and vessels, convert to enhancement (subtract the first pictures).
3. Find the arterial curve: early, high, narrow. The venous curve: late, highest. Use the vein to correct partial volume in the small artery.
4. Smooth in space.
5. Deconvolve, make maps.
6. Thresholds, volumes, report.

${'```'}python
import numpy as np

def perfusion(ct, aif, dt, cut=0.12, rho=1.04, kh=0.73):
    """ct: (time, y, x) enhancement in HU. Fourier form of block-circulant SVD."""
    n = 2 * len(aif)
    A = np.fft.rfft(aif, n)
    keep = np.abs(A) > cut * np.abs(A).max()
    inv = np.where(keep, np.conj(A) / np.maximum(np.abs(A) ** 2, 1e-12), 0)
    r = np.fft.irfft(np.fft.rfft(ct, n, axis=0) * inv[:, None, None], n, axis=0)
    cbf = r.max(axis=0) / dt * 6000 * kh / rho        # ml/100 g/min
    tmax = r[: n // 2].argmax(axis=0) * dt
    cbv = ct.sum(axis=0) / aif.sum() * 100 * kh / rho
    return cbf, cbv, cbv / cbf * 60, tmax
${'```'}
A circulant matrix is diagonal in Fourier space, so the block-circulant SVD of the literature and this filter are the same operation. It also makes the result independent of a delay between artery and tissue.

## Regulated software
Perfusion packages are medical devices. Clearance rests on agreement with truth in digital phantoms, exactly like the one on this page, plus reader studies. If you build one: show failure (cut-off curve, movement) loudly, store thresholds in the report, and lock the version.

## Validate yourself
You know the true core here. Change noise, smoothing and cut-off, and watch the bias of the measured core against the *true core*. That curve belongs in every technical file.`,
    try: [['Create a mismatch ratio above 1.8 with a core', (S, v) => v.r > 1.8 && isFinite(v.r)], ['Spoil the maps with a scan that is too short', S => S.len <= 36], ['Measure the core within 1 ml of the truth with 6 HU of noise or more', (S, v) => S.noise >= 6 && S.core >= 10 && Math.abs(v.err) < 1], ['Show a whole territory already dead', S => S.core >= 28 && S.pen <= S.core + 4]],
  };
})();
