// Four special contrasts: susceptibility weighting, magnetisation transfer, double inversion, and fluid that is flipped back.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt } = App, { epg, mr, T, id, clamp } = IL, N = 256;
  const NAME = { wm: 'White matter', gm: 'Grey matter', csf: 'Fluid', plaque: 'MS plaque', bart: 'Blood', muscle: 'Muscle', cart: 'Cartilage', fat: 'Fat', cord: 'Cord', disc: 'Disc' }, COL = { wm: 'var(--c0)', gm: 'var(--c3)', csf: 'var(--c2)', plaque: 'var(--c4)', bart: 'var(--c4)', muscle: 'var(--c1)', fat: 'var(--c1)', cord: 'var(--c0)', disc: 'var(--c3)', cart: 'var(--c5)' };
  App.station({
    id: 'special', title: 'Special contrasts', nav: 'Special contrasts', find: 'susceptibility weighted imaging SWI SWAN venous BOLD phase mask minimum intensity projection microbleed calcification magnetisation transfer MTR bound pool off-resonance saturation double inversion recovery DIR cortical plaque driven equilibrium RESTORE DRIVE FRFSE fast recovery',
    lede: 'Four tricks that ordinary weighting cannot do: iron and calcium told apart by phase, large molecules made visible, two tissues nulled at once, and fluid made bright in half the time.',
    state: { mode: 'swi', z: 1688, B0: 3, TE: 20, bleeds: true, calc: true, power: 4, slices: 8, left: 't2s', ph: 'phase', out: 'mip', names: false, shape: 'bleed', b1: 3.5, off: 1500, mton: true, TI1: 3000, TI2: 450, TR2: 9000, TR: 1500, etl: 16, esp: 15 },
    preset(o) { if (o.mode && o.mode !== 'swi') o = { B0: 1.5, ...o }; if (o.mode === 'dir' && o.TI1 === undefined && o.TI2 === undefined) { const T1 = k => IL.mr.relax(IL.T[IL.id[k]], o.B0).T1, q = IL.epg.nullTwo(T1('csf'), T1('wm'), 9000); o = { TI1: Math.round(q.TI1 / 10) * 10, TI2: Math.round(q.TI2 / 5) * 5, TR2: 9000, ...o }; } return o; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1fr "c d" 1fr / minmax(0,1fr) minmax(0,1fr)'); const is = m => S.mode === m;
      const fa = c.film('a', { cap: 'Picture' }), fb = c.film('b', { cap: 'Comparison' }), fc = c.film('c', { cap: 'Combined' }), cc = c.chart('c', { cap: 'Signal', onPick: x => { if (is('mt')) S.off = Math.round(clamp(x, 200, 20000) / 50) * 50; else if (is('drive')) S.TR = Math.round(clamp(x, 600, 6000) / 50) * 50; } }), cd = c.chart('d', { cap: 'By tissue' }), sc = c.scene('d', { eye: [190, -250, 110], at: [0, 0, 0], up: [0, 0, 1], min: 120, max: 700, fov: 30, hint: 'Red: field stronger. Blue: field weaker' });
      const vis = L => [fa, fb, fc, cc, cd, sc].forEach(v => { v.el.style.display = L.includes(v) ? '' : 'none'; });
      // ---------- the field round a small ball ----------
      const lobes = new T3.Group(), ballM = new T3.MeshStandardMaterial({ roughness: .5 }), ball = new T3.Mesh(new T3.SphereGeometry(13, 40, 28), ballM), mk = (a0, a1) => { const p = []; for (let i = 0; i <= 48; i++) { const t = a0 + (a1 - a0) * i / 48, r = 62 * Math.cbrt(Math.abs(3 * Math.cos(t) ** 2 - 1)); p.push([Math.max(1e-3, r * Math.sin(t)), r * Math.cos(t)]); } return p; }, A0 = Math.acos(1 / Math.sqrt(3)), mUp = App.ghost('#ff7a45', { base: .22, rim: .7, pow: 1.6 }), mDn = App.ghost('#3e97ea', { base: .22, rim: .7, pow: 1.6 }), poles = [Sh.spin(mk(1e-3, A0), mUp), Sh.spin(mk(Math.PI - A0, Math.PI - 1e-3), mUp)], belt = Sh.spin(mk(A0, Math.PI - A0), mDn); lobes.add(...poles, belt); sc.add(lobes, ball, Sh.arrow('steel', 2).to([-88, 0, -46], [-88, 0, 46])); sc.tag('B₀', () => [-88, 0, 58]); const tg = sc.tag('', () => [0, 0, -92]);
      function shape3() { const cal = S.shape === 'calc'; ballM.color.set(cal ? '#f1ecdf' : '#8d1f1b'); poles.forEach(p => { p.material = cal ? mDn : mUp; }); belt.material = cal ? mUp : mDn; tg.text = cal ? 'Calcium weakens the field above and below' : 'Old blood strengthens the field above and below'; sc.invalidate(); }
      // ---------- susceptibility ----------
      let W = null; const goS = c.live(async (draft, stale) => { if (!is('swi') || draft) return; [fa, fb, fc].forEach(f => f.busy(.4)); const r = await c.run('mrx.swi', { z: S.z, B0: S.B0, TE: S.TE, TR: 28, FA: 15, bleeds: S.bleeds, calc: S.calc, power: S.power, slices: S.slices, thick: 2 }, { pri: 1 }); if (stale()) return; [fa, fb, fc].forEach(f => f.busy(null)); W = r; showS(); c.touch(); });
      function showS() {
        if (!W || !is('swi')) return; const mm = W.px, put = (f, a, lo, hi, key, t, s) => { f.set({ a, w: N, h: N, mm, wc: (lo + hi) / 2, ww: hi - lo, key, crop: .94 }); f.caption(t, s); f.corner('bl', 'R'); f.marks(S.names ? W.B.map(b => ({ ring: [b.x, b.y, Math.max(6, b.r * 3), Math.max(6, b.r * 3)], text: b.k === 'bleed' ? 'blood' : 'calcium', color: b.k === 'bleed' ? undefined : '#9cc9f5' })) : []); }, top = a => IL.quantile(a, .996, 3), m = S.left === 'mag' ? W.mag : W.t2s; put(fa, m, 0, top(m) * 1.22, 'a' + S.left, S.left === 'mag' ? 'Magnitude' : 'Ordinary T2*', S.left === 'mag' ? `3D gradient echo, 2 mm, TE ${fmt(S.TE)} ms` : 'gradient echo, 5 mm');
        const P = { raw: [W.raw, -Math.PI, Math.PI, 'Phase as measured', 'jumps from white to black at 180°'], phase: [W.phase, -1.4, 1.4, 'Phase, slow changes removed', 'veins show the shade of old blood'], mask: [W.mask, 0, 1.02, 'Mask made from the phase', 'white: 1, black: 0'] }[S.ph]; put(fb, P[0], P[1], P[2], 'b' + S.ph, P[3], P[4]); const q = S.out === 'mip' ? W.mip : W.swi; put(fc, q, 0, top(W.swi), 'c', S.out === 'mip' ? `Darkest value through ${S.slices} slices` : 'One slice, magnitude times mask', S.out === 'mip' ? 'veins join up to lines' : `mask applied ${S.power} times`);
      }
      // ---------- pictures from tissue tables ----------
      const VIEW = { mt: { plane: 'ax', at: 1690, fov: 225, cy: -1, region: 'head', findings: ['plaques'], thick: 5 }, dir: { plane: 'ax', at: 1690, fov: 225, cy: -1, region: 'head', findings: ['plaques'], thick: 4 }, drive: { plane: 'sag', at: 0, fov: 300, cy: 10, cz: 1075, thick: 4, coil: .3 } };
      const table = (seq, f) => { const tab = mr.table({ ...seq, B0: S.B0 }); for (const t of T) if (t.pd) tab.W[t.i] = f(t, mr.relax(t, S.B0), tab.W[t.i]); return tab; }, scan = (tab, seq, noise, seed) => App.sim.mrScan(c, { ...VIEW[S.mode], seq: { ...seq, B0: S.B0 }, tab, noise, seed });
      const film = (f, a, top, key, t, s) => { f.set({ a, w: N, h: N, mm: VIEW[S.mode].fov / N, wc: top / 2, ww: top, key }); f.caption(t, s); f.corner('bl', is('drive') ? 'A' : 'R'); f.marks([]); };
      const go = c.live(async (draft, stale) => {
        if (is('swi')) return; const mode = S.mode; let A, B; if (is('mt')) { const q = { seq: 'GRE', TR: 60, TE: 5, FA: 25 }, on = table(q, (t, r, w) => w * left(t.key, r).left), no = mr.table({ ...q, B0: S.B0 }); [A, B] = await Promise.all([scan(on, q, .0022, 4), scan(no, q, .0022, 7)]); if (stale() && draft || S.mode !== mode) return; const top = IL.quantile(B.img, .97, 3) * 1.05, M = Float32Array.from(A.img, (v, i) => B.img[i] > top * .16 ? clamp(100 * (1 - v / B.img[i]), -10, 80) : NaN); film(fa, S.mton ? A.img : B.img, top, 'mt', S.mton ? 'With the transfer pulse' : 'Without the transfer pulse', 'gradient echo, TR 60, TE 5 ms'); fb.set({ a: M, w: N, h: N, mm: VIEW.mt.fov / N, wc: 28, ww: 56, key: 'mtr', map: 'hot', unit: '%' }); fb.caption('Transfer ratio', 'per cent of signal lost'); fb.corner('bl', 'R'); return; }
        if (is('dir')) { const q = { seq: 'IR', TR: S.TR2, TE: 25, TI: 2500 }, d = table(q, (t, r) => t.pd * (1 - t.ff) * Math.abs(epg.doubleIR(r.T1, S.TI1, S.TI2, S.TR2)) * Math.exp(-25 / r.T2)); d.F = d.F.map((v, i) => v ? T[i].pd * T[i].ff * Math.abs(epg.doubleIR(260, S.TI1, S.TI2, S.TR2)) * .5 : 0); const f = { ...App.MRP.flair, TI: mr.nullTI ? mr.nullTI(mr.relax(T[id.csf], S.B0).T1, 9000) : 2480 }; [A, B] = await Promise.all([scan(d, q, .0045, 4), scan(undefined, f, .0055, 7)]); if (stale() && draft || S.mode !== mode) return; film(fa, A.img, IL.quantile(A.img, .985, 3) * 1.1, 'dir', 'Double inversion', `TI ${fmt(S.TI1)} and ${fmt(S.TI2)} ms`); film(fb, B.img, IL.quantile(B.img, .985, 3) * 1.1, 'flair', 'FLAIR for comparison', 'same slice'); return; }
        const q = { seq: 'SE', TR: S.TR, TE: 100 }, tr = S.etl * S.esp, mkT = back => { const tb = table(q, (t, r) => t.pd * (1 - t.ff) * epg.drive({ ...r, TR: S.TR, TE: 100, train: tr, back }).s); return tb; }; [A, B] = await Promise.all([scan(mkT(false), q, .0035, 4), scan(mkT(true), q, .0035, 7)]); if (stale() && draft || S.mode !== mode) return; const top = IL.quantile(B.img, .99, 3) * 1.05; film(fa, A.img, top, 'dr', 'Ordinary turbo spin echo', `TR ${fmt(S.TR)}, TE 100 ms`); film(fb, B.img, top, 'dr', 'With the flip-back pulse', 'same times, same grey scale');
      });
      const left = (k, r) => epg.mt({ key: k, ...r, b1: S.b1, off: S.off }), rel = k => mr.relax(T[id[k]], S.B0), dirS = k => { const r = rel(k); return T[id[k]].pd * epg.doubleIR(r.T1, S.TI1, S.TI2, S.TR2) * Math.exp(-25 / r.T2); };
      function charts() {
        const bars = (K, f, y, cap, sub, o = {}) => { cd.caption(cap, sub); cd.set({ x: { min: .4, max: K.length + .6, ticks: K.map((k, i) => [i + 1, NAME[k].split(' ')[0]]) }, y: { label: y, min: 0, ...o }, series: [{ name: '', color: 'var(--c3)', pts: K.map((k, i) => [i + 1, f(k)]), bars: true, barWidth: .6 }], legend: false }); };
        if (is('mt')) { const K = ['wm', 'gm', 'plaque', 'csf']; cc.caption('Where the pulse is tuned', 'signal left for each distance from water'); cc.set({ x: { label: 'Distance from water (Hz)', min: 100, max: 60000, log: true, unit: 'Hz', name: 'Offset' }, y: { label: '% left', min: 0, max: 102 }, series: K.map(k => ({ name: NAME[k], color: COL[k], width: 2.2, pts: Array.from({ length: 61 }, (_, i) => { const off = 100 * 600 ** (i / 60); return [off, 100 * epg.mt({ key: k, ...rel(k), b1: S.b1, off }).left]; }) })), marks: [{ x: S.off, text: 'pulse', color: 'var(--wax)' }] }); bars(['wm', 'gm', 'plaque', 'muscle', 'bart', 'csf'], k => 100 * (1 - left(k, rel(k)).left), '% lost', 'Transfer ratio by tissue', 'the bound share decides'); }
        if (is('dir')) { const K = ['wm', 'gm', 'plaque', 'csf'], E = S.TI1 + S.TI2, steady = (T1, t) => t < S.TI1 ? 1 - 2 * Math.exp(-t / T1) : 1 - 2 * Math.exp(-(t - S.TI1) / T1) + 2 * Math.exp(-t / T1); cc.caption('Magnetisation after both pulses', 'both lines must cross zero at the end'); cc.set({ x: { label: 'Time (ms)', min: 0, max: E * 1.12, unit: 'ms', name: 'Time' }, y: { label: '% of M₀', min: -100, max: 100 }, series: K.map(k => ({ name: NAME[k], color: COL[k], width: 2, pts: Array.from({ length: 141 }, (_, i) => { const t = E * 1.12 * i / 140; return [t, 100 * steady(rel(k).T1, t)]; }) })), marks: [{ x: S.TI1, text: '2nd pulse', color: 'var(--c4)' }, { x: E, text: 'read', color: 'var(--wax)', row: 1 }, { y: 0, color: 'var(--ink)', fade: true }] }); bars(['gm', 'plaque', 'wm', 'csf'], k => 100 * Math.abs(dirS(k)), '% of M₀', 'What is left', 'signal at the readout'); }
        if (is('drive')) { const tr = S.etl * S.esp, K = ['csf', 'cord', 'disc'], F = (k, back) => Array.from({ length: 55 }, (_, i) => { const TR = 600 + i * 100; return [TR, 100 * T[id[k]].pd * epg.drive({ ...rel(k), TR, TE: 100, train: tr, back }).s]; }); cc.caption('Signal against repetition time', 'dashed: without the flip-back pulse'); cc.set({ x: { label: 'TR (ms)', min: 600, max: 6000, unit: 'ms', name: 'TR' }, y: { label: '% of M₀', min: 0 }, series: K.flatMap(k => [{ name: NAME[k], color: COL[k], width: 2.4, pts: F(k, true) }, { name: '', color: COL[k], width: 1.4, dash: true, pts: F(k, false) }]), marks: [{ x: S.TR, color: 'var(--wax)' }] });
          const w = back => { const r = rel('csf'), q = epg.drive({ ...r, TR: S.TR, TE: 100, train: tr, back }), P = []; for (let k = 0; k < 2; k++) { const o = k * S.TR; for (let i = 0; i <= 20; i++) P.push([o + i / 20 * tr, 100 * q.m * Math.exp(-i / 20 * tr / r.T2)]); P.push([o + tr, 100 * q.end]); for (let i = 1; i <= 30; i++) { const t = i / 30 * (S.TR - tr); P.push([o + tr + t, 100 * (1 - (1 - q.end) * Math.exp(-t / r.T1))]); } } return P; }; cd.caption('Fluid through two repetitions', 'flipped back, it need not start from zero'); cd.set({ x: { label: 'Time (ms)', min: 0, max: 2 * S.TR, unit: 'ms', name: 'Time' }, y: { label: '% of M₀', min: 0, max: 100 }, series: [{ name: 'With', color: 'var(--c2)', width: 2.4, pts: w(true) }, { name: 'Without', color: 'var(--ink)', width: 1.6, dash: true, pts: w(false) }] }); }
      }
      const both = (a, b) => { const q = epg.nullTwo(rel(a).T1, rel(b).T1, S.TR2); S.TI1 = Math.round(q.TI1 / 10) * 10; S.TI2 = Math.round(q.TI2 / 5) * 5; };
      const W_ = () => is('swi'), M_ = () => is('mt'), D_ = () => is('dir'), R_ = () => is('drive');
      c.console(ui.group('Contrast', ui.seg('mode', null, [['swi', 'Susceptibility'], ['mt', 'Transfer'], ['dir', 'Double inversion'], ['drive', 'Flip back']]), ui.seg('B0', 'Field', [[1.5, '1.5 T'], [3, '3 T']])),
        ui.group('Tissue', ui.toggle('bleeds', 'Small old bleeds', { when: W_ }), ui.toggle('calc', 'Calcium', { when: W_ }), ui.toggle('names', 'Show the names', { when: W_ }), ui.slider('z', 'Level', 1676, 1702, 2, { unit: 'mm', when: W_ }), ui.toggle('mton', 'Transfer pulse on', { when: M_ }), ui.row(ui.button('Fluid and white matter', () => both('csf', 'wm'), { small: true, when: D_ }), ui.button('Fluid and grey matter', () => both('csf', 'gm'), { small: true, when: D_ }))),
        ui.group('Scan', ui.slider('TE', 'Echo time, TE', 5, 50, 1, { unit: 'ms', when: W_ }), ui.slider('slices', 'Slices joined', 1, 12, 1, { when: W_ }), ui.slider('power', 'Mask applied', 0, 8, 1, { fmt: v => v + ' times', when: W_ }), ui.slider('b1', 'Strength of the pulse', .5, 6, .1, { unit: 'µT', dec: 1, when: M_ }), ui.slider('off', 'Distance from water', 200, 20000, 50, { unit: 'Hz', log: true, when: M_ }), ui.slider('TI1', 'First wait, TI 1', 200, 4500, 10, { unit: 'ms', when: D_ }), ui.slider('TI2', 'Second wait, TI 2', 50, 1200, 5, { unit: 'ms', when: D_ }), ui.slider('TR', 'Repetition, TR', 600, 6000, 50, { unit: 'ms', when: R_ }), ui.slider('etl', 'Echoes in the train', 4, 40, 1, { when: R_ })),
        ui.group('Show', ui.seg('left', 'Left', [['t2s', 'T2*'], ['mag', 'Magnitude']], { when: W_ }), ui.seg('ph', 'Right', [['raw', 'Raw phase'], ['phase', 'Phase'], ['mask', 'Mask']], { when: W_ }), ui.seg('out', 'Below', [['swi', 'One slice'], ['mip', 'Joined']], { when: W_ }), ui.seg('shape', 'Field round', [['bleed', 'Blood'], ['calc', 'Calcium']], { when: W_ }),
          ui.read(() => { if (W_()) return []; if (M_()) { const w = 100 * (1 - left('wm', rel('wm')).left), f = 100 * (1 - left('csf', rel('csf')).left); return [['White matter loses', fmt(w) + ' %', w > 30 ? 'ok' : undefined], ['Grey matter loses', fmt(100 * (1 - left('gm', rel('gm')).left)) + ' %'], ['Fluid loses', fmt(f) + ' %', f > 10 ? 'warn' : 'ok']]; } if (D_()) return [['White matter left', fmt(100 * Math.abs(dirS('wm')), 1) + ' %', Math.abs(dirS('wm')) < .02 ? 'ok' : 'warn'], ['Fluid left', fmt(100 * Math.abs(dirS('csf')), 1) + ' %', Math.abs(dirS('csf')) < .03 ? 'ok' : 'warn'], ['Grey matter left', fmt(100 * Math.abs(dirS('gm')), 1) + ' %']]; const tr = S.etl * S.esp, r = rel('csf'), a = epg.drive({ ...r, TR: S.TR, TE: 100, train: tr }), b = epg.drive({ ...r, TR: S.TR, TE: 100, train: tr, back: true }); return [['Fluid, gain', fmt(b.s / a.s, 1) + ' times', 'ok'], ['Same fluid without it needs', need(b.s) + ' TR'], ['Scan time', fmt(S.TR * 256 / S.etl / 60000, 1) + ' min']]; })));
      const need = s => { for (let TR = 600; TR <= 15000; TR += 50) if (epg.drive({ ...rel('csf'), TR, TE: 100, train: S.etl * S.esp }).s >= s) return fmt(TR) + ' ms'; return 'over 15 s'; };
      return {
        update(d) {
          if (d.has('mode') && !d.first) { S.B0 = is('swi') ? 3 : 1.5; } if ((d.first || d.has('mode') || d.has('B0')) && is('dir') && !d.has('TI1')) both('csf', 'wm'); if (d.has('B0') && !d.first && is('swi') && !d.has('TE')) S.TE = S.B0 > 2 ? 20 : 40;
          vis(is('swi') ? [fa, fb, fc, sc] : [fa, fb, cc, cd]); if (is('swi')) { shape3(); if (d.first || ['mode', 'z', 'B0', 'TE', 'bleeds', 'calc', 'power', 'slices'].some(k => d.has(k))) goS(); else showS(); } else { charts(); go(); }
        },
        values: () => ({ wmLoss: 100 * (1 - left('wm', rel('wm')).left), flLoss: 100 * (1 - left('csf', rel('csf')).left), dw: Math.abs(dirS('wm')), df: Math.abs(dirS('csf')), dg: Math.abs(dirS('gm')), gain: epg.drive({ ...rel('csf'), TR: S.TR, TE: 100, train: S.etl * S.esp, back: true }).s / epg.drive({ ...rel('csf'), TR: S.TR, TE: 100, train: S.etl * S.esp }).s }),
      };
    },
  });
  const R_ = String.raw;
  App.text.special = {
    read: R_`
## Susceptibility weighting
A thin 3D gradient echo keeps both halves of the signal: size and **phase**. Iron turns the phase one way, calcium the other. The phase becomes a [[mask|mode=swi;ph=mask]] and darkens the picture, and [[several slices are joined|mode=swi;out=mip;slices=8]] by taking the darkest value. Names: SWI (Siemens) and SWIp (Philips). SWAN (GE) is a relative that uses only the size, so look for a separate phase picture.

| Look for | Pattern |
| Small old bleeds in the lobes | Amyloid angiopathy |
| Small old bleeds in deep grey matter and brainstem | High blood pressure |
| Bleeds at the border of grey and white matter, corpus callosum | Shearing injury |
| A thick dark vessel in stroke | Clot in the artery |
| Dark dilated veins | Blocked sinus, or slow flow that takes up more oxygen |

! Blood or calcium? Look at a vein in the same [[phase picture|mode=swi;ph=phase;names=true]]. Old blood has the shade of the vein, calcium the opposite one. Which of them is white depends on the maker.

> Do not measure small bleeds here. They look larger than they are, and more so with longer TE and higher field. This is called blooming.

## Magnetisation transfer
Some protons sit on large molecules. You never see them: their signal is gone within microseconds. But a [[pulse beside the water frequency|mode=mt;off=1500]] hits only them, and they pass the loss on to the water. White matter loses a lot, fluid nothing.
- Darker background in time-of-flight angiography
- Contrast uptake stands out more
- A lower transfer ratio means damaged tissue, often lost myelin: a [[plaque|mode=mt;mton=true]] shows it. Swelling lowers it too, so it proves nothing by itself

> Every turbo spin echo with many slices does this without being asked: the pulses of the neighbour slices are off-resonance here. One reason why fat and fluid look so bright on it.

## Double inversion
[[Two inversions|mode=dir]] switch off fluid *and* white matter. What remains is mostly cortex. It shows more plaques in and near it than FLAIR does, but still misses most of those that lie purely in the cortex. Also used for small malformations of the cortex in epilepsy. The price is little signal and a long scan.

Do not confuse it with the double inversion that makes [[blood black|@moving:mode=black]].

## Fluid flipped back
Fluid needs many seconds to recover. A [[last pulse|mode=drive;TR=1500]] turns what is left of its signal back along the field, and the next repetition starts nearly full. Names: RESTORE, FRFSE, DRIVE. Good for spine and joints with a short TR.`,
    physics: R_`
## Phase
$$ \varphi = -\gamma\, \Delta B \, TE $$
Slow changes across the head come from air and bone. They are removed by comparing each pixel with a smoothed copy of the complex picture. The rest is local.

Outside a small ball the field changes as
$$ \Delta B = \frac{\Delta\chi}{3} B_0 \left( \frac{a}{r} \right)^3 (3\cos^2\theta - 1) $$
Positive above and below, negative at the sides: the lobes in the 3D view. For calcium $\Delta\chi$ is negative and [[the lobes swap|mode=swi;shape=calc]].

The mask is 1 for positive phase and falls to 0 at −180°. It is multiplied four times:
$$ S_{SWI} = |S| \cdot f^4 $$

Since $\varphi \propto B_0 \cdot TE$, 20 ms at 3 T do the work of 40 ms at 1.5 T.

## Two pools
Water: a line some ten hertz wide. Protons on large molecules: a line some ten **kilo**hertz wide. A pulse 1 to 2 kHz away hits only the wide one. In the steady state
$$ \frac{M}{M_0} \approx \frac{R_1 + k\,(1-s)}{R_1 + k} $$
$k$ is the exchange rate, $s$ how well the bound pool is saturated. The transfer ratio is
$$ MTR = \frac{S_0 - S_{MT}}{S_0} $$
Too [[close to water|mode=mt;off=250]] and the pulse kills the water itself. Too [[far away|mode=mt;off=20000]] and even the wide line hardly takes it up.

## Two inversions, two zeros
$$ M(TI_1, TI_2) = 1 - 2e^{-TI_2/T_1} + 2e^{-(TI_1 + TI_2)/T_1} - e^{-TR/T_1} $$
Two unknown times, two tissues with $M = 0$: solvable. It works for any pair with different T1.

## Flip back
After a train of length $T$ the fluid still has $e^{-T/T_2}$ of its signal. Brought back to the field direction, the steady state before the next pulse is
$$ M = \frac{1 - E}{1 - E\, e^{-T/T_2}} \qquad E = e^{-(TR - T)/T_1} $$
Fluid has $T_2 \approx 2$ s, so almost everything returns. Brain with $T_2 \approx 90$ ms hardly notices.`,
    build: R_`
## Make your own SWI
Many archives keep magnitude and phase as two series. Then it takes a few lines:
${'```'}python
import numpy as np
from scipy.ndimage import gaussian_filter

def swi(mag, phase, sigma=6, power=4, slabs=8):
    """mag, phase (radians): arrays [z, y, x]. Paramagnetic must be negative; otherwise pass -phase."""
    z = mag * np.exp(1j * phase)
    low = np.stack([gaussian_filter(s.real, sigma) + 1j * gaussian_filter(s.imag, sigma) for s in z])
    local = np.angle(z * np.conj(low))                    # high-pass phase, no unwrapping needed
    mask = np.where(local < 0, 1 + local / np.pi, 1.0)
    out = mag * mask ** power
    mip = np.stack([out[k:k + slabs].min(0) for k in range(len(out) - slabs + 1)])
    return out, mip, local

z, y, x = np.mgrid[-8:8, -48:48, -48:48].astype(float)
r = np.sqrt(x**2 + y**2 + z**2) + 1e-6
dipole = np.where(r > 2, (2 / r) ** 3 * (3 * z**2 / r**2 - 1), 0)
out, mip, local = swi(np.ones_like(r), -1.5 * dipole + 0.01 * x)
print("darkest value with blood:", round(float(out.min()), 2))
${'```'}

## Traps in the header
| Tag | Watch out |
| (0008,0008) ImageType | M, P, SWI, MNIP or MINIP: which of the pictures is this? |
| (0028,1053) RescaleSlope | Phase is stored as integers, for example 0 to 4095 for −180° to 180°. Convert first |
| (0018,0087) MagneticFieldStrength | Needed to compare phase between scanners |

The **sign** of the phase is not standardised. Test it with a known vein before you label calcium. A network trained on one maker and used on another will swap blood and calcium.

## From phase to maps
**Quantitative susceptibility mapping** solves the dipole equation backwards and gives iron and calcium in parts per million, with the correct sign and without blooming. The equation has no answer on a cone in k-space ($3\cos^2\theta = 1$), so every method has to fill that cone with assumptions. This is one of the places where learned reconstruction works well.`,
    try: [['Tell blood from calcium in the phase picture, then check with the names', S => S.mode === 'swi' && S.ph === 'phase' && S.bleeds && S.calc && S.names], ['Make white matter lose 40 % or more while fluid loses less than 5 %', (S, v) => S.mode === 'mt' && v.wmLoss >= 40 && v.flLoss < 5], ['Bring the pulse so close to water that the fluid suffers too', (S, v) => S.mode === 'mt' && v.flLoss > 25], ['Switch off fluid and grey matter at the same time', (S, v) => S.mode === 'dir' && v.dg < .02 && v.df < .03], ['Make fluid at least 3 times brighter without changing TR', (S, v) => S.mode === 'drive' && v.gain >= 3]],
  };
})();
