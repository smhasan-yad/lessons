// What many catheters share: tubes, hubs, taps, wires, the pressure gun, pieces of vessel. Millimetres everywhere. Devices are built along x with the tip at x = 0 and the body towards -x.
(function () {
  'use strict';
  const { P2, D, label: L } = Kit, IR = window.IR = {};
  /** French size to millimetres of outer diameter, inches to millimetres. */
  IR.fr = f => f / 3; IR.inch = i => i * 25.4;
  /** A straight way along x from a to b. Angle 0 is up (+y), 90 is towards the viewer (+z). */
  IR.line = (a, b) => ({ len: b - a, pts: [[a, 0, 0], [b, 0, 0]], at(s, q) { q[0] = a + s; q[1] = q[2] = q[3] = q[5] = q[6] = q[7] = q[10] = q[11] = 0; q[4] = q[8] = q[9] = 1; return q; } });
  /** Hollow tube along x. ri, ro: numbers or functions (x, angle). Closed, so the cut shows a wall. */
  IR.tube = (p, mat, a, b, ri, ro, o = {}) => { const f = v => typeof v === 'function' ? (s, g) => v(a + s * (b - a), g) : () => v, i = f(ri), e = f(ro); return p.put(mat, Kit.G.vessel(IR.line(a, b), i, (s, g) => e(s, g) - i(s, g), { n: o.n || 40, seg: o.seg || 28, from: o.from, arc: o.arc })); };
  /** Solid along x, radius r: number or function of x. */
  IR.rod = (p, mat, a, b, r, o = {}) => p.put(mat, Kit.G.rod(IR.line(a, b), typeof r === 'function' ? (s, g) => r(a + s * (b - a), g) : r, { n: o.n || 40, seg: o.seg || 20 }));
  const smooth = IR.smooth = (x, a, b) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  /** Hill of height 1 round c, reaching zero at c - w and c + w. */
  IR.hill = (x, c, w, p = 1) => { const k = Math.abs(x - c) / w; return k >= 1 ? 0 : Math.pow(.5 + .5 * Math.cos(Math.PI * k), p); };
  /** Radius at angle a (degrees) of a circle of radius r whose middle lies e away from the axis, towards angle a0. */
  IR.offset = (a, r, e, a0) => { const f = (a - a0) * D, s = e * Math.sin(f); return e * Math.cos(f) + Math.sqrt(Math.max(1e-6, r * r - s * s)); };

  // ---------- couplings ----------
  /** Female luer: the socket every syringe fits (ISO 80369-7, 6 % taper, 4.3 mm wide at the mouth). Base at x = 0, mouth at x = 10 of the local frame. */
  IR.luerF = (p, at, rot, o = {}) => p.in(at, rot, () => { const m = o.mat || 'acrylic#dfeaf2'; p.lathe(m, [[.7, 0], [2.7, 0], [3, 1.4], [3.15, 7], [3.75, 7.5], [3.75, 9.7], [3.5, 10], [2.15, 10], [1.95, 2.6], [.7, 1.8]], null, { ax: 'x', seg: 28 }); for (const s of [-1, 1]) p.box(m, [1.7, 1.3, 2.6], [8.9, s * 3.9, 0], { r: .3 }); if (o.wings !== false) p.ext(m, P2.rrect(4.6, 15, 1.6), 1.1, [3.4, 0, 0], { b: .3 }); if (o.ring) p.ring(o.ring, 3.05, 3.5, 1.6, [5.6, 0, 0], { ax: 'x', b: .3 }); });
  /** Male luer with its screw collar. Base at x = 0, tip at x = 10. */
  IR.luerM = (p, at, rot, o = {}) => p.in(at, rot, () => { const m = o.mat || 'plastic#eef2f5'; p.lathe('acrylic#e8f0f5', [[.7, 0], [3, 0], [3, 1.6], [2.12, 2], [1.95, 10], [.7, 10]], null, { ax: 'x', seg: 26 }).ring(m, 4.05, 5, 8, [5, 0, 0], { ax: 'x', b: .3 }).ring(m, 2.4, 4.6, 1.2, [1.2, 0, 0], { ax: 'x', b: .2 }); p.in([5, 0, 0], null, () => p.around(14, 5.05, q => q.box(m, [6.6, .55, .8], null, { r: .2 }), { ax: 'x' })); });
  /** Three-way tap. Through line along x (from -12 to 12), side port along +y, lever on +z. turn: angle of the lever (0: closed towards the side port). */
  IR.tap = (p, at, rot, o = {}) => p.in(at, rot, () => { const c = o.c || '#3f8fd0'; p.cyl('acrylic#e4edf3', 4.4, 9, null, { ax: 'z', b: .5 }).ring('acrylic#e4edf3', .9, 3, 8, [-7.6, 0, 0], { ax: 'x', b: .3 }).ring('acrylic#e4edf3', .9, 3, 8, [7.6, 0, 0], { ax: 'x', b: .3 }); if (o.three !== false) p.ring('acrylic#e4edf3', .9, 3, 7, [0, 7.2, 0], { ax: 'y', b: .3 }); p.in([0, 0, 5.4], [0, 0, o.turn || 0], () => { p.cyl('plastic' + c, 4.7, 2.4, null, { ax: 'z', b: .4 }).ext('plastic' + c, P2.rrect(4.2, 13, 1.8), 2, [0, 8, .3], { b: .4 }); for (const s of [-1, 1]) p.ext('plastic' + c, P2.rrect(5, 3, 1.2), 2, [s * 5.4, 0, .3], { b: .4 }); p.decal(L.text('OFF', { px: 46, c: '#ffffff' }), 3.4, [0, 9.4, 1.42], { rot: [0, 0, 90] }); }); if (o.ends !== false) { IR.luerM(p, [-10, 0, 0], [0, 180, 0]); IR.luerF(p, [10.6, 0, 0], null, { wings: false }); } });

  // ---------- wires ----------
  /** Guidewire along x with its tip at x = 0. d: diameter. Nitinol or steel core that tapers towards the tip, coil or polymer round it. */
  IR.wire = (p, len, d, o = {}) => { const r = d / 2, f = o.floppy || 30; if (o.hydro) { IR.rod(p, 'hydro', -len, 0, x => r * Math.sqrt(Math.min(1, Math.max(.0004, -x / r * 2 - Math.pow(-x / r, 2) > 0 && -x < r ? 1 - Math.pow(1 + x / r, 2) : 1))), { n: o.n || 150, seg: 12 }); return; } IR.rod(p, 'steel#c5ccd3', -len, -f, r * .98, { n: o.n || 110, seg: 12 }); IR.rod(p, 'wirex#cfd6dc', -f, -r * .5, r, { n: 46, seg: 12 }); p.ball('steel#dfe4e8', r, [-r * .55, 0, 0], { n: 8 }); };

  // ---------- pressure gun ----------
  /** Dial of a gauge, drawn to scale: 0 at 225 degrees, max at -45 degrees. */
  IR.dial = (max, rbp) => L.art('dial' + max + (rbp || ''), 640, 640, (g, w) => {
    g.fillStyle = '#fbfbf7'; g.beginPath(); g.arc(320, 320, 318, 0, 7); g.fill(); g.translate(320, 320); const A = v => (135 + 270 * v / max) * D; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (rbp) { g.strokeStyle = '#d23a2f'; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 282, A(rbp), A(max)); g.stroke(); }
    g.strokeStyle = g.fillStyle = '#18222c'; for (let v = 0; v <= max; v++) { const a = A(v), big = v % 5 === 0 || v === max && max % 5 > 2; g.lineWidth = big ? 9 : 4; g.beginPath(); g.moveTo(Math.cos(a) * 288, Math.sin(a) * 288); g.lineTo(Math.cos(a) * (big ? 240 : 262), Math.sin(a) * (big ? 240 : 262)); g.stroke(); if (v % 5 === 0) { g.font = '600 58px Inter, Segoe UI'; g.fillText(v, Math.cos(a) * 192, Math.sin(a) * 192); } }
    g.fillStyle = '#5a6873'; g.font = '600 24px Inter, Segoe UI'; for (let k = 0; k <= max * 14.7; k += 100) { const a = A(k / 14.696); g.fillText(k, Math.cos(a) * 128, Math.sin(a) * 128); }
    g.fillStyle = '#18222c'; g.font = '600 44px Inter, Segoe UI'; g.fillText('atm', 0, 196); g.fillStyle = '#5a6873'; g.font = '500 28px Inter, Segoe UI'; g.fillText('psi', 0, 240); g.fillText('−', -148, 236); });
  /** Degrees to turn a needle that was built pointing straight up. */
  IR.needleTurn = (atm, max) => 135 - Math.max(-18, 270 * atm / max);
})();
