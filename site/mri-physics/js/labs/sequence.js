// Pulse sequence: slice selection, encoding, k-space path, timing, SAR.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen } = App, { mr, clamp, TAU, lerp } = IL, G = mr.GAMMA, KIND = { se: 'Spin echo', ir: 'Inversion recovery', tse: 'Turbo spin echo', gre: 'Gradient echo', ssfp: 'Balanced SSFP', epi: 'Echo planar', dwi: 'Diffusion' };
  const COLS = ['#dd5c86', '#9880ee', '#1fa08f', '#3e97ea', '#ffe14d'], LONG = { ir: 'Inversion recovery spin echo', dwi: 'Diffusion-weighted echo planar imaging', epi: 'Echo planar imaging (gradient echo)' };
  const TIMES = { se: [['TE', .08, .74]], gre: [['TE', .105, .49]], ir: [['TI', .04, .4], ['TE', .4, .74]], dwi: [['Δ', .2, .452], ['TE', .04, .786]] };
  /** Events of one TR as [start, end, row, amplitude, kind, name], row 0 RF, 1 Gz, 2 Gy, 3 Gx, 4 signal; times 0..1. */
  function events(k, FA) {
    const e = [], rfp = (a, b, h, n) => e.push([a, b, 0, h, 'rf', n]), z = (a, b, v, m) => e.push([a, b, 1, v, m]), y = (a, b, v, m) => e.push([a, b, 2, v, m]), x = (a, b, v) => e.push([a, b, 3, v]), s = (a, b, h) => e.push([a, b, 4, h, 'echo']);
    /** Echo planar readout: n echoes of length d from time a, prephased just before. */
    const train = (a, n, d, top) => { y(a - .045, a - .008, -1); x(a - .045, a - .008, -.86 * d * .75 / 2 / .037); for (let i = 0; i < n; i++) { const t = a + i * d; x(t, t + d * .86, i & 1 ? -.75 : .75); s(t, t + d * .86, top * Math.exp(-Math.abs(i - (n - 1) / 2) * .16) * Math.exp(-i * .05)); if (i < n - 1) y(t + d * .84, t + d * 1.02, .3, 'blip'); } };
    if (k === 'se') { rfp(.02, .14, .5, '90°'); z(.02, .14, 1); z(.15, .21, -1); y(.16, .24, 1, 'steps'); x(.16, .25, .5); rfp(.36, .48, 1, '180°'); z(.36, .48, 1); x(.62, .86, .38); s(.62, .86, .7); }
    else if (k === 'ir') { rfp(.005, .075, 1, '180°'); z(.005, .075, 1); z(.09, .15, .8); rfp(.365, .435, .5, '90°'); z(.365, .435, 1); z(.44, .475, -1); y(.445, .495, 1, 'steps'); x(.445, .495, .5); rfp(.535, .605, 1, '180°'); z(.535, .605, 1); x(.65, .83, .28); s(.65, .83, .7); }
    else if (k === 'tse') { rfp(.01, .06, .5, '90°'); z(.01, .06, 1); z(.065, .09, -1); x(.07, .1, .72); const n = 4, d = .22; for (let i = 0; i < n; i++) { const t = .13 + i * d; rfp(t - .025, t + .025, 1, '180°'); z(t - .025, t + .025, 1); const a = [-.9, -.35, .3, .85][i]; y(t + .032, t + .056, a); x(t + .062, t + .158, .45); s(t + .062, t + .158, .8 * Math.exp(-i * .32)); y(t + .163, t + .187, -a); } }
    else if (k === 'gre') { rfp(.03, .18, FA / 180 + .15, FA + '°'); z(.03, .18, 1); z(.2, .28, -1); y(.2, .3, 1, 'steps'); x(.2, .32, -.42); x(.36, .62, .4); s(.36, .62, .6); z(.7, .86, .8); y(.7, .8, -1, 'steps'); }
    else if (k === 'ssfp') { rfp(.03, .17, FA / 180 + .2, '±' + FA + '°'); z(.03, .17, 1); z(.19, .27, -1); y(.19, .29, 1, 'steps'); x(.19, .3, -.45); x(.34, .64, .33); s(.34, .64, .8); x(.68, .79, -.45); y(.68, .78, -1, 'steps'); z(.7, .78, -1); }
    else if (k === 'dwi') { rfp(.01, .07, .5, '90°'); z(.01, .07, 1); z(.075, .11, -1); z(.2, .34, 1.1, 'diff'); rfp(.383, .443, 1, '180°'); z(.383, .443, .7); z(.452, .592, 1.1, 'diff'); train(.64, 7, .0425, .75); }
    else { rfp(.01, .08, .5, '90°'); z(.01, .08, 1); z(.085, .12, -1); train(.16, 12, .066, .8); }
    return e;
  }
  /** The diagram. o: { kind, t: playhead or null, tbw, win, turn: phase step -1..1, times: arrows for TE and TI } */
  function diagram(g, w, h, E, o) {
    const L = 74, W = w - 90, rows = ['Pulse', 'Slice, Gz', 'Phase, Gy', 'Readout, Gx', 'Signal'], top = 30, rh = (h - top - 6) / 5, X = t => L + t * W;
    rows.forEach((r, i) => { const y = top + rh * (i + .5); pen.text(g, r, 10, y, { color: '#c5d5e4' }); pen.line(g, [[L, y], [L + W, y]], { color: '#3a5877', width: 1 }); });
    for (const [a, b, r, v, k, n] of E) {
      const y = top + rh * (r + .5), A = rh * .42 * v, on = o.t !== null && o.t >= a && o.t <= b, col = k === 'diff' ? '#f0913a' : COLS[r]; g.globalAlpha = on || o.t === null ? 1 : .72;
      if (k === 'rf') { const p = []; for (let i = 0; i <= 60; i++) { const q = i / 60 * 2 - 1, z = Math.PI * o.tbw / 2 * q; p.push([X(a + (b - a) * i / 60), y - A * (Math.abs(z) < 1e-6 ? 1 : Math.sin(z) / z) * (o.win ? .5 + .5 * Math.cos(Math.PI * q) : 1)]); } pen.line(g, p, { color: col, width: on ? 2.6 : 1.8 }); pen.text(g, n, X((a + b) / 2), y - rh * .5 + 2, { align: 'center', color: '#f0b7c9', size: 11 }); }
      else if (k === 'echo') { const p = []; for (let i = 0; i <= 80; i++) { const q = i / 80 * 2 - 1; p.push([X(a + (b - a) * i / 80), y - A * Math.exp(-q * q * 5) * Math.cos(q * 26)]); } pen.line(g, p, { color: col, width: 1.5 }); }
      else { const x0 = X(a), x1 = X(b), q = Math.min(4, (x1 - x0) * .2), box = m => [[x0, y], [x0 + q, y - A * m], [x1 - q, y - A * m], [x1, y]]; if (k === 'steps') { for (let i = -3; i <= 3; i++) pen.line(g, box(i / 3), { color: col, width: 1, fill: i === 3 ? 'rgba(31,160,143,.12)' : null }); if (o.t !== null) pen.line(g, box(o.turn), { color: '#fff', width: 1.6 }); } else pen.line(g, box(1), { color: col, width: on ? 2.4 : 1.6, fill: col + (on ? '77' : '33') }); }
      g.globalAlpha = 1;
    }
    if (o.t !== null) pen.line(g, [[X(o.t), top - 8], [X(o.t), h - 4]], { color: '#ffe14d', width: 1.6 });
    if (o.times) (TIMES[o.kind] || []).forEach(([n, a, b], i, all) => { const y = n === 'Δ' ? top + rh * 2 - 5 : top + rh * 5 - 9, m = X((a + b) / 2); pen.arrow(g, m - 16, y, X(a), y, { color: '#93a9c0', width: 1, head: 5 }); pen.arrow(g, m + 16, y, X(b), y, { color: '#93a9c0', width: 1, head: 5 }); pen.text(g, n, m, y, { align: 'center', color: '#c5d5e4' }); });
  }
  App.SEQKIND = Object.fromEntries(Object.keys(KIND).map(k => [k, LONG[k] || KIND[k]]));
  /** Paints one diagram without a playhead, for the question bank. */
  App.seqPic = k => { const E = events(k, k === 'gre' ? 25 : 60); return (g, w, h) => diagram(g, w, h, E, { kind: k, t: null, tbw: 4, win: true, turn: 0, times: false }); };
  const USUAL = { se: [500, 90], ir: [4000, 90], tse: [4000, 90], gre: [150, 60], epi: [3000, 90], ssfp: [5, 60], dwi: [5000, 90] };      // TR in ms and flip angle that each kind starts with
  App.station({
    id: 'sequence', title: 'The pulse sequence', find: 'pulse sequence diagram slice selection gradient phase encoding frequency encoding readout RF bandwidth sinc slice thickness crosstalk turbo factor echo train EPI SAR scan time',
    lede: 'A sequence is sheet music for four instruments: radio pulse and three gradients. Move the playhead and see what each note does.',
    state: { kind: 'se', t: .2, play: true, thick: 5, tbw: 4, dur: 3, FA: 90, win: true, sl: 0, TR: 500, TE: 20, ny: 256, etl: 8, nex: 1, R: 1, gap: 10, B0: 1.5, slices: 20, fov: 240, bw: 200, plot: 'profile' }, preset: o => USUAL[o.kind] ? { TR: USUAL[o.kind][0], FA: USUAL[o.kind][1], ...o } : o,
    build(c) {
      const { S, ui } = c; c.layout('"a a b" 1.15fr "d k p" 1fr / minmax(0,.95fr) minmax(0,.75fr) minmax(0,1.15fr)'); const dia = c.graphic('a', { cap: 'Sequence diagram', paint: (g, w, h) => draw(g, w, h), onPick: (x, y, ph, v) => { if (ph !== 'hover') { S.play = false; S.t = clamp((x - 74) / (v.w - 90), 0, .999); } } }), sc = c.scene('b', { eye: [-420, -620, 240], at: [0, 10, 0], up: [0, 0, 1], min: 200, max: 2000, fov: 28, plate: false, hint: 'Slab: tipped by the pulse' }), rf = c.graphic('d', { cap: 'Pulse and its frequencies', paint: pulse }), ks = c.graphic('k', { cap: 'Path in k-space', paint: path }), ch = c.chart('p', { cap: 'Slice profile' }); let E = null, prof = null, u = 0;
      const hd = new T3.Group(); hd.position.z = -1640; sc.add(hd); App.patient3d({ add: o => hd.add(o), get gone() { return sc.gone; }, set dirty(v) { sc.dirty = true; } }, { pose: 'down', organs: ['brain', 'bone'], region: 'head', s: 2.6, skinS: 6, clip: null }); const slab = Sh.box(1, 1, 1, App.beam('#ffe14d', .28)), rim = Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, .9), arr = [...Array(11)].map(() => { const a = Sh.arrow(App.mat('wax', { color: '#9880ee', emissive: '#3b2c85', emissiveIntensity: .8 }), 2.6); sc.add(a); return a; }); sc.add(slab, rim); const tg = sc.tag('', () => [-150, -90, 130]);
      const Gs = () => S.tbw / S.dur / G / (S.thick / 1000), Gx = () => S.bw * S.ny / (G * S.fov), GyMax = () => S.ny / (2 * S.fov) * 1000 / (G * 1.2); // kHz/(MHz/T·m) → mT/m
      const act = t => E.filter(e => t >= e[0] && t <= e[1]);
      const turn = (k = 0) => Math.sin((u - 1.3 * k) * .9), draw = (g, w, h) => { if (E) diagram(g, w, h, E, { kind: S.kind, t: S.t, tbw: S.tbw, win: S.win, turn: turn(), times: true }); };
      const SAY = { rf: ['Radio pulse: only this slab tips', '180° pulse: the fan of spins turns over'], z: ['Slice gradient: frequency depends on height', 'Rewinder: the slice is back in step'], y: ['Phase gradient: rows get a head start'], x: ['Readout: every column has its own note', 'Prephaser puts the echo in the middle'], diff: ['Diffusion gradient: water that moves loses its step', 'Second lobe: only still water comes back into step'], inv: ['Inversion: the magnetisation points backwards', 'Waiting for TI: each tissue recovers with its own T1'], none: ['Waiting while T1 and T2 act'] };
      function show3d() {
        const a = act(S.t), on = r => a.find(e => e[2] === r), rfOn = on(0), gz = on(1), gy = on(2), gx = on(3), z = S.sl; slab.scale.set(210, 260, Math.max(2, S.thick)); slab.position.set(0, 6, z); slab.material.opacity = rfOn ? .6 : .24; const q = [[-105, -124], [105, -124], [105, 136], [-105, 136], [-105, -124]].map(p => [...p, z]); Sh.setLine(rim, q);
        const v = gx ? [1, 0, gx[3]] : gy ? [0, 1, gy[3] * (gy[4] === 'steps' ? turn() : 1)] : gz ? [0, 0, gz[3]] : null; arr.forEach((r, i) => { const s = (i / 10 - .5) * 2; if (!v) { r.visible = false; return; } if (gz && !gx && !gy) r.to([-128, 0, s * 105 - 0], [-128 - 38 - s * 30 * gz[3], 0, s * 105]); else if (gx) r.to([s * 98, -124, z], [s * 98, -124, z + 34 + s * 26 * gx[3]]); else r.to([-105, 6 + s * 122, z], [-105, 6 + s * 122, z + 34 + s * 26 * v[2]]); });
        tg.text = S.kind === 'ir' && S.t < .36 ? (rfOn ? SAY.inv[0] : SAY.inv[1]) : gz && gz[4] === 'diff' ? SAY.diff[S.t < .4 ? 0 : 1] : rfOn ? rfOn[5] === '180°' ? SAY.rf[1] : SAY.rf[0] : gx ? (on(4) ? SAY.x[0] : SAY.x[1]) : gy ? SAY.y[0] : gz ? (gz[3] < 0 ? SAY.z[1] : SAY.z[0]) : SAY.none[0]; sc.invalidate();
      }
      function pulse(g, w, h) { const n = 128, W = mr.sinc(n, S.tbw, S.win), b1 = [12, 34, w * .46, h - 58], b2 = [w * .54, 34, w * .43, h - 58], y0 = b1[1] + b1[3] * .75; pen.line(g, [[b1[0], y0], [b1[0] + b1[2], y0]], { color: '#3a5877' }); pen.line(g, Array.from(W, (v, i) => [b1[0] + i / (n - 1) * b1[2], y0 - v * b1[3] * .68]), { color: '#dd5c86', width: 2 }); pen.text(g, fmt(S.dur, 1) + ' ms', b1[0], h - 10, { color: '#93a9c0' }); const m = 512, re = new Float64Array(m), im = new Float64Array(m); for (let i = 0; i < n; i++) re[(i - n / 2 + m) % m] = W[i]; IL.fft(re, im); let mx = 0; const A = []; for (let i = -60; i <= 60; i++) { const q = (i + m) % m, v = Math.hypot(re[q], im[q]); mx = Math.max(mx, v); A.push([i, v]); } const kh = n / S.dur / m, span = 60 * kh; const yb = b2[1] + b2[3] * .92; pen.line(g, A.map(([i, v]) => [b2[0] + (i + 60) / 120 * b2[2], yb - v / mx * b2[3] * .82]), { color: '#9880ee', width: 2, fill: 'rgba(152,128,238,.18)' }); pen.text(g, `bandwidth ${fmt(S.tbw / S.dur, 2)} kHz`, b2[0], h - 10, { color: '#93a9c0' }); pen.text(g, `±${fmt(span, 1)} kHz`, b2[0] + b2[2], 32, { align: 'right', color: '#93a9c0', size: 11 }); }
      function path(g, w, h) { const R = Math.min(w, h - 34) / 2 - 8, X = w / 2, Y = 28 + (h - 34) / 2; g.strokeStyle = '#3a5877'; g.strokeRect(X - R, Y - R, 2 * R, 2 * R); pen.line(g, [[X - R, Y], [X + R, Y]], { color: '#2c4865', width: 1 }); pen.line(g, [[X, Y - R], [X, Y + R]], { color: '#2c4865', width: 1 }); const one = !['epi', 'dwi', 'tse'].includes(S.kind), sum = (r, f) => E.filter(e => e[2] === r && f(e)).reduce((q, e) => q + Math.abs(e[3]) * (e[1] - e[0]), 0), echo = E.find(e => e[4] === 'echo'), ro = E.find(e => e[2] === 3 && e[0] === echo[0]), fy = E.find(e => e[2] === 2), cal = [Math.abs(ro[3]) * (ro[1] - ro[0]) / 2, S.kind === 'tse' ? .024 : Math.abs(fy[3]) * (fy[1] - fy[0])], bl = sum(2, e => e[4] === 'blip'), up = bl ? 2 * cal[1] / bl : 1; if (one) for (let q = 14; q > 0; q--) { const y = Y - turn(q) * (S.kind === 'se' || S.kind === 'ir' ? -1 : 1) * R; pen.line(g, [[X - R, y], [X + R, y]], { color: `rgba(255,225,77,${(.42 - q * .025).toFixed(3)})`, width: 1 }); } let kx = 0, ky = 0; const P = [[0, 0]], step = .001, cur = one ? turn() : 1; let last = null; for (let t = 0; t <= S.t; t += step) { for (const e of act(t)) { if (e[4] === 'rf') { const mid = (e[0] + e[1]) / 2; if (e[5] === '180°' && t >= mid && t - step < mid) { kx = -kx; ky = -ky; P.push(null, [kx, ky]); } if (e[5] !== '180°' && t < e[1]) { kx = ky = 0; if (P.length > 1 && P[P.length - 1]) P.push(null); } } if (e[2] === 3) kx += e[3] * step / cal[0] * 1; if (e[2] === 2) ky += e[3] * (e[4] === 'steps' ? cur : 1) * step / cal[1] * (e[4] === 'blip' ? up : 1); } P.push([kx, ky]); last = act(t).some(e => e[2] === 4); if (last) P[P.length - 1].s = 1; } let seg = []; const put = () => { if (seg.length > 1) pen.line(g, seg, { color: seg.s ? '#ffe14d' : '#5d7ea3', width: seg.s ? 2.2 : 1.3, dash: seg.s ? null : [3, 3] }); }; for (const p of P) { if (!p) { put(); seg = []; continue; } const q = [X + clamp(p[0], -1.1, 1.1) * R, Y - clamp(p[1], -1.1, 1.1) * R]; if (seg.length && !!seg.s !== !!p.s) { put(); seg = [seg[seg.length - 1]]; } seg.s = p.s; seg.push(q); } put(); g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(X + clamp(kx, -1.1, 1.1) * R, Y - clamp(ky, -1.1, 1.1) * R, 4, 0, 7); g.fill(); pen.text(g, 'kx', X + R - 3, Y - 8, { align: 'right', color: '#93a9c0', size: 11 }); pen.text(g, 'ky', X + 5, Y - R + 9, { color: '#93a9c0', size: 11 }); }
      function chart() {
        if (S.plot === 'profile') { const zs = Float32Array.from({ length: 121 }, (_, i) => (i / 120 - .5) * S.thick * 4), p = mr.profile(mr.sinc(128, S.tbw, S.win), S.dur, S.kind === 'gre' || S.kind === 'ssfp' ? S.FA : S.FA, Gs(), zs); prof = p; const d = S.thick * (1 + S.gap / 100), nb = []; zs.forEach((z, i) => nb.push([z + d, p.xy[i]])); ch.caption('Slice profile', 'computed with the Bloch equations'); ch.set({ x: { label: 'Height (mm)', min: -S.thick * 2, max: S.thick * 2, unit: 'mm', name: 'Height' }, y: { label: 'signal', min: 0, max: 1.05 }, series: [{ name: 'this slice', color: 'var(--c3)', pts: Array.from(zs, (z, i) => [z, p.xy[i]]), area: true }, { name: 'next slice', color: 'var(--c0)', pts: nb.filter(q => q[0] <= S.thick * 2), dash: true }], marks: [{ x: -S.thick / 2 }, { x: S.thick / 2 }] }); }
        else if (S.plot === 'thick') { const L = []; for (let G1 = 5; G1 <= 45; G1 += 1) L.push([G1, S.tbw / S.dur / G / (G1 / 1000)]); ch.caption('Slice thickness'); ch.set({ x: { label: 'Slice gradient (mT/m)', min: 5, max: 45, unit: 'mT/m', name: 'Gradient' }, y: { label: 'mm', min: 0 }, series: [{ color: 'var(--c3)', pts: L }], marks: [{ x: clamp(Gs(), 5, 45), text: 'now' }] }); }
        else { const f = B => { const r = []; for (let a = 20; a <= 180; a += 5) r.push([a, sar(B, a)]); return r; }; ch.caption('Heating of the head', 'estimate for a refocusing train'); ch.set({ x: { label: 'Refocusing angle (degrees)', min: 20, max: 180, unit: '°', name: 'Angle' }, y: { label: 'SAR (W/kg)', min: 0, max: Math.min(12, Math.max(4, sar(S.B0, 180) * 1.1)) }, series: [{ name: fmt(S.B0, 1) + ' T', color: 'var(--c3)', pts: f(S.B0) }].concat(S.B0 !== 1.5 ? [{ name: '1.5 T', color: 'var(--c0)', dash: true, pts: f(1.5) }] : []), marks: [{ y: 3.2, text: 'head limit 3.2' }] }); }
      }
      const pulses = () => ({ tse: S.etl, se: 1, dwi: 1, ir: 2 }[S.kind] || 0), sar = (B, a) => mr.sar({ B0: B, pulses: Math.max(.3, pulses()), FA: a, slices: S.kind === 'gre' || S.kind === 'ssfp' ? 1 : S.slices, TR: S.TR, tau: S.dur }), tot = () => S.kind === 'epi' || S.kind === 'dwi' ? S.TR * S.nex / 1000 : S.TR * S.ny * S.nex / ((S.kind === 'tse' ? S.etl : 1) * S.R) / 1000, vox = () => (S.fov / S.ny) ** 2 * S.thick;
      const tick = d => { if (!S.play || App.still.matches) return; S.t = (S.t + d * .11) % 1; if (S.t < d * .12) u += 1.3; };
      c.console(ui.group('Sequence', ui.seg('kind', null, Object.entries(KIND)), ui.toggle('play', 'Playing')), ui.group('Pulse', ui.slider('FA', 'Flip angle', 5, 180, 5, { unit: '°' }), ui.slider('dur', 'Duration', 1, 8, .5, { unit: 'ms' }), ui.slider('tbw', 'Zero crossings', 2, 12, 1), ui.toggle('win', 'Smooth ends')), ui.group('Slice', ui.slider('thick', 'Thickness', 1, 12, .5, { unit: 'mm' }), ui.slider('gap', 'Gap', 0, 100, 5, { unit: '%' }), ui.slider('sl', 'Position', -70, 90, 1, { unit: 'mm' })), ui.group('Timing', ui.slider('TR', 'TR', 5, 8000, 5, { unit: 'ms', log: true }), ui.slider('ny', 'Phase steps', 64, 512, 32), ui.slider('etl', 'Turbo factor', 2, 64, 1, { when: s => s.kind === 'tse' }), ui.slider('nex', 'Averages', 1, 8, 1), ui.slider('R', 'Acceleration', 1, 4, 1, { unit: '×' })), ui.group('Field', ui.seg('B0', null, [[1.5, '1.5 T'], [3, '3 T'], [7, '7 T']])), ui.group('Chart', ui.seg('plot', null, [['profile', 'Slice profile'], ['thick', 'Thickness'], ['sar', 'SAR']])),
        ui.group('Consequences', ui.read(() => [['Slice gradient', fmt(Gs(), 1) + ' mT/m', Gs() > 45 ? 'warn' : ''], ['Readout gradient', fmt(Gx(), 1) + ' mT/m'], ['Scan time', tot() > 90 ? fmt(tot() / 60, 1) + ' min' : fmt(tot(), 1) + ' s'], ['Voxel', `${fmt(S.fov / S.ny, 2)} × ${fmt(S.fov / S.ny, 2)} × ${fmt(S.thick, 1)} mm`], ['Relative SNR', fmt(100 * mr.snr({ B0: S.B0, vox: vox() * 5 / 4.39, nex: S.nex, ny: S.ny, bw: S.bw, R: S.R })) + ' %'], ['Fat displaced by', fmt(3.5 * S.B0 * G / S.bw, 1) + ' pixels'], ['SAR estimate', fmt(sar(S.B0, S.kind === 'tse' ? 180 : S.FA), 2) + ' W/kg', sar(S.B0, S.kind === 'tse' ? 180 : S.FA) > 3.2 ? 'warn' : '']])));
      return { update(d) { if (d.first || d.has('kind') || d.has('FA') || d.has('tbw') || d.has('win')) E = events(S.kind, S.FA); if (d.has('kind') && !d.first) { S.TR = USUAL[S.kind][0]; S.FA = USUAL[S.kind][1]; } if (d.first || [...d].some(k => k !== 't')) { chart(); rf.redraw(); } dia.redraw(); ks.redraw(); show3d(); }, frame(t, dt) { tick(Math.min(dt, .05)); }, values: () => ({ gs: fmt(Gs(), 1) + ' mT/m', time: tot() > 90 ? fmt(tot() / 60, 1) + ' min' : fmt(tot(), 1) + ' s', bw: fmt(S.tbw / S.dur, 2) + ' kHz', sar: fmt(sar(S.B0, S.kind === 'tse' ? 180 : S.FA), 2) + ' W/kg', T: tot(), H: sar(S.B0, S.kind === 'tse' ? 180 : S.FA) }) };
    },
  });
  const R = String.raw;
  App.text.sequence = {
    read: R`
## Position from frequency, in three steps
1. **Slice.** A gradient along z makes the resonance frequency rise with height. A pulse with a narrow band of frequencies tips only one slab. [[Watch it|kind=se;t=0.08;play=false]].
2. **Phase.** A short gradient along y gives every row a head start. It is repeated with another strength for every line of the picture. This is why scan time counts the **phase steps**.
3. **Frequency.** During the echo a gradient along x is on. Each column now sends its own note, and a Fourier transform separates them. [[Watch it|kind=se;t=0.74;play=false]].

Each step has its own experiment in [[Where the signal comes from|@place:mode=slice;pl=z]].

## Families
| Sequence | Idea | Price |
| [[Spin echo\|kind=se]] | One line per TR, refocused | Slow |
| [[Turbo spin echo\|kind=tse]] | Many 180° pulses, many lines per TR | Bright fat, heating, slight blur |
| [[Gradient echo\|kind=gre]] | Small angle, no 180° | Sensitive to field errors (T2*) |
| [[Balanced SSFP\|kind=ssfp]] | All gradients rewound to zero | Dark bands where the field is uneven |
| [[Inversion recovery\|kind=ir]] | A 180° pulse first, then wait until one tissue has no signal (STIR, FLAIR) | Slow, less signal |
| [[Echo planar\|kind=epi]] | The whole picture after one pulse | Strong distortion near air |
| [[Diffusion\|kind=dwi]] | Two strong gradients around the 180° pulse, then echo planar | Long TE, distortion |

## Scan time
$$ T = \frac{TR \cdot N_{phase} \cdot N_{averages}}{\text{turbo factor} \cdot R} $$
= With your settings | time

## Trading
You can have two of three: **detail, signal, speed**.
- Twice the averages: 1.4 times the signal, twice the time.
- Half the pixel size in both directions: a quarter of the signal per voxel.
- Twice the bandwidth: less chemical shift and distortion, 0.7 times the signal.

## Heating
Refocusing pulses deposit energy. [[Turbo spin echo at 3 T|kind=tse;B0=3;etl=24;plot=sar]] reaches the limit first. Remedies: longer TR, fewer slices, smaller refocusing angle, parallel imaging, gradient echo.
| Limit (IEC, normal mode) | W/kg |
| Whole body | 2 |
| Head | 3.2 |
| Trunk, local | 10 |`,
    physics: R`
## Slice selection
$$ \Delta z = \frac{BW_{RF}}{\frac{\gamma}{2\pi} \, G_z} $$
= Bandwidth of the pulse | bw
= Gradient needed | gs
A sharp slab needs a sinc-shaped pulse, because the Fourier transform of a sinc is a box. A real pulse is cut off, so the box has soft shoulders. See the profile change with [[2|tbw=2]] and [[10 zero crossings|tbw=10]].

## Crosstalk
If neighbouring profiles overlap, the overlap is tipped twice and saturates. A gap of 10 to 20 % or an interleaved order (1, 3, 5, then 2, 4, 6) avoids it.

## Spatial encoding is a Fourier transform
$$ S(t) = \int \rho(\vec{r}) \, e^{-2\pi i \, \vec{k}(t) \cdot \vec{r}} \, d\vec{r} \qquad \vec{k}(t) = \frac{\gamma}{2\pi} \int_0^{t} \vec{G}(\tau) \, d\tau $$
The gradient history decides where in k-space the scanner stands. A 180° pulse mirrors the position through the centre. That is all a sequence does: drive a path and read along it. The small square shows the path.

## Field of view and pixel
$$ FOV = \frac{1}{\Delta k} \qquad \Delta x = \frac{1}{2 k_{max}} $$

## SAR
$$ SAR \propto B_0^2 \, \alpha^2 \cdot \frac{\text{number of pulses}}{TR \cdot \text{pulse length}} $$
= Rough estimate now | sar`,
    build: R`
## Sequences as code
A vendor's sequence is written in C or C++ inside the vendor's own environment (IDEA, EPIC, Paradise). For research, **Pulseq** lets you write it in Python and run the same file on several scanners. A whole simple gradient echo, one line per repetition:
${'```'}python
import numpy as np, pypulseq as pp

fov, n, thick = 0.24, 128, 0.005
sys = pp.Opts(max_grad=30, grad_unit="mT/m", max_slew=120, slew_unit="T/m/s")
seq = pp.Sequence(sys)
rf, gz, gzr = pp.make_sinc_pulse(np.deg2rad(15), duration=2e-3, slice_thickness=thick,
                                 apodization=0.5, time_bw_product=4, system=sys, return_gz=True)
gx = pp.make_trapezoid("x", flat_area=n / fov, flat_time=3.2e-3, system=sys)
adc = pp.make_adc(n, duration=gx.flat_time, delay=gx.rise_time, system=sys)
pre = pp.make_trapezoid("x", area=-gx.area / 2, duration=1e-3, system=sys)
for step in (np.arange(n) - n / 2) / fov:
    gy = pp.make_trapezoid("y", area=step, duration=1e-3, system=sys)
    seq.add_block(rf, gz)
    seq.add_block(pre, gy, gzr)
    seq.add_block(gx, adc)
    seq.add_block(pp.make_delay(4e-3))
print(seq.check_timing())
seq.write("gre.seq")
${'```'}

## Reading protocols in DICOM
| Tag | Name |
| (0018,0080), (0018,0081) | RepetitionTime, EchoTime |
| (0018,0091) | EchoTrainLength |
| (0018,0095) | PixelBandwidth (Hz per pixel) |
| (0018,0088) | SpacingBetweenSlices (thickness **plus** gap) |
| (0018,1312) | InPlanePhaseEncodingDirection (ROW or COL) |
| (0018,1316) | SAR |
A volume computed as thickness × slices is wrong when there is a gap. Use the positions.

## Checking a protocol automatically
Compare every header with the reference protocol of its study: TE within 10 %, voxel size exact, same phase direction. In trials with many centres a protocol is often changed without a word, and a script finds it on the same day.`,
    try: [['Select a slice of 2 mm with a gradient below 45 mT/m', S => S.thick <= 2 && S.tbw / S.dur / G / (S.thick / 1000) < 45], ['With a turbo spin echo, scan 256 lines in under a minute at TR 4000 ms', (S, v) => S.kind === 'tse' && S.TR >= 4000 && S.ny >= 256 && v.T < 60], ['Exceed the SAR limit for the head', (S, v) => v.H > 3.2], ['Stop the playhead on the echo', S => !S.play && S.kind === 'se' && S.t > .62 && S.t < .86]],
  };
})();
