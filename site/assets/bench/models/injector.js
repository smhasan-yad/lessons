// Power injector for angiography: head with syringe in its pressure jacket, the drive behind the piston, console, high-pressure line, catheter and an aorta.
// Facts the numbers follow (the machine itself is generic, no maker's drawing was used):
//   viscosity of iopamidol 300 and 370 at 20 and 37 degrees: 8.8 / 4.7 and 20.9 / 9.4 cP; density about 1.34 and 1.41      Isovue prescribing information (FDA)
//   catheter bores 4 F 1.07 mm, 5 F 1.17 mm, 6 F 1.37 mm                                                                   Merit Performa brochure
//   2.7 F microcatheter: bore 0.65 mm, at most 750 psi, about 3 mL/s                                                        Terumo Progreat product page
//   pressure ratings of the other catheters, the bore of the connecting line, the drive (screw lead 5 mm, gears 20 to 1) and every size of the head are round figures
// Pressure lost: laminar flow by Poiseuille, turbulent flow by the Blasius law, plus the jet at the outlet; side holes of a pigtail are left out.
(function () {
  'use strict';
  const { D, label: L, P2 } = Kit, { tube, rod, smooth } = IR;
  const BORE = 44, AREA = Math.PI * BORE * BORE / 4, LEAD = 5, PIV = [-300, -80], TIP = 24;
  const CATH = { f4: { t: '4 F pigtail', d: 1.07, len: 1000, max: 1050, od: 1.35 }, f5: { t: '5 F pigtail', d: 1.17, len: 1000, max: 1200, od: 1.67 }, f6: { t: '6 F pigtail', d: 1.37, len: 1000, max: 1200, od: 2 }, micro: { t: '2.7 F microcatheter', d: .65, len: 1100, max: 750, od: .9 } };
  const MU = { '370': { '20': 20.9, '37': 9.4 }, '300': { '20': 8.8, '37': 4.7 } }, RHO = { '370': 1405, '300': 1339 };
  const QSET = 10, VSET = 20, RISE = .5;
  const flowFor = s => {
    const c = CATH[s.cath], mu = MU[s.conc][s.temp], rho = RHO[s.conc];
    const loss = Q => LN.drop(Q, c.d, c.len, mu, rho, 1.5) + LN.drop(Q, 1.8, 1200, mu, rho);
    const need = loss(QSET), lim = c.max * LN.PSI, q = need <= lim ? QSET : LN.flowAt(lim, loss), T = VSET / q + RISE / 2;
    return { c, mu, rho, loss, need, q, T, held: need > lim };
  };
  const FLOWS = {}; const fk = s => s.cath + s.conc + s.temp; const get = s => FLOWS[fk(s)] || (FLOWS[fk(s)] = flowFor(s));
  const ALL = []; for (const cath in CATH) for (const conc of ['370', '300']) for (const temp of ['20', '37']) ALL.push({ cath, conc, temp });
  const vol = (F, t) => t <= 0 ? 0 : Math.min(VSET, t < RISE ? F.q * t * t / (2 * RISE) : F.q * (t - RISE / 2));
  const rate = (F, t) => t <= 0 || t >= F.T ? 0 : F.q * Math.min(1, t / RISE);
  const VB = 150, WASH = 2.2;                                                       // blood speed in the aorta, mm/s; seconds shown after the injection
  const state = (u, s) => {
    const F = get(s), leg = Bench.leg;
    const fill = leg(u, .1, .95), purge = leg(u, 1.15, 1.9), connect = leg(u, 2.15, 2.85), set = leg(u, 3, 3.5);
    const t = u <= 4 ? 0 : u <= 5 ? (u - 4) * (F.T + .4) : F.T + .4 + (u - 5) * WASH;
    const V = vol(F, t), q = rate(F, t);
    const inSyr = fill * 100 - purge * 4 - V, piston = -Math.max(1.4, inSyr * 1000 / AREA);
    const tilt = 32 - 46 * leg(u, 2.05, 2.7);
    return { u, F, fill, purge, connect, set, t, V, q, piston, tilt, P: q > 0 ? F.loss(q) : 0 };
  };
  /** A point of the head, turned about the yoke. */
  const turned = deg => { const C = Math.cos(deg * D), S = Math.sin(deg * D); return (x, y, z, o) => { const dx = x - PIV[0], dy = y - PIV[1]; o[0] = PIV[0] + dx * C - dy * S; o[1] = PIV[1] + dx * S + dy * C; o[2] = z; }; };
  const spin = (x, y, z, cy, cz, a) => { const C = Math.cos(a), S = Math.sin(a), Y = y - cy, Z = z - cz; return [x, cy + Y * C - Z * S, cz + Y * S + Z * C]; };
  const gear = (teeth, m) => { const r = teeth * m / 2, out = []; for (let i = 0; i < teeth; i++) for (const [k, dr] of [[0, -1.2 * m], [.18, -1.2 * m], [.34, .9 * m], [.62, .9 * m], [.8, -1.2 * m]]) { const a = (i + k) / teeth * Math.PI * 2; out.push([(r + dr) * Math.cos(a), (r + dr) * Math.sin(a)]); } return out; };

  // ---------- the patient ----------
  const AY = -100, XB = 150, XT = 430, SRC = 345;
  const BR = {
    renalL: { x: 292, r: 3.4, w: [[292, AY, 8], [288, AY - 4, 30], [278, AY - 10, 55], [268, AY - 14, 68]] },
    renalR: { x: 300, r: 3.4, w: [[300, AY, -8], [296, AY - 6, -30], [286, AY - 14, -55], [272, AY - 18, -68]] },
    sma: { x: 318, r: 3.6, w: [[318, AY + 8, 0], [314, AY + 30, 2], [285, AY + 40, 6], [240, AY + 40, 12], [200, AY + 34, 4]] },
    celiac: { x: 340, r: 4, w: [[340, AY + 8, 0], [342, AY + 26, 2], [352, AY + 34, 18], [356, AY + 34, 48]] },
    hepatic: { x: 340, d: 28, r: 2.8, w: [[343, AY + 27, 2], [338, AY + 36, -14], [348, AY + 40, -38], [362, AY + 40, -55]] },
    iliacL: { x: XB, r: 6.5, w: [[XB + 4, AY, 2], [130, AY - 3, 18], [100, AY - 8, 34], [62, AY - 14, 44]] },
    iliacR: { x: XB, r: 6.5, w: [[XB + 4, AY, -2], [130, AY - 3, -18], [100, AY - 8, -34], [62, AY - 14, -44]] },
  };
  let SAMPLES;
  const samples = () => SAMPLES || (SAMPLES = Object.values(BR).flatMap(b => { const T = Kit.track(b.w, { n: 24 }), q = []; return Array.from({ length: 25 }, (_, i) => { T.at(T.len * i / 24, q); return { b, s: T.len * i / 24, c: [q[0], q[1], q[2]] }; }); }));
  const NEAR = new Map();
  /** The high-pressure line for a head tilt and for how far its end has been brought to the catheter hub (0..1). */
  const lineWay = (deg, c) => {
    const C = Math.cos(deg * D), S = Math.sin(deg * D), dx = TIP - PIV[0], dy = -PIV[1];
    const P0 = [PIV[0] + dx * C - dy * S, PIV[1] + dx * S + dy * C, 0], idle = [70, -20, 90], hub = [10, AY - 19, -53];
    const P3 = idle.map((v, i) => v + (hub[i] - v) * c), P1 = [P0[0] + C * 90, P0[1] + S * 90, 0], P2_ = [P3[0] - 90, P3[1] + 50 * (1 - c), P3[2] + 40 * (1 - c) - 4];
    const bez = t => { const k = 1 - t; return [0, 1, 2].map(i => k * k * k * P0[i] + 3 * k * k * t * P1[i] + 3 * k * t * t * P2_[i] + t * t * t * P3[i]); };
    return Array.from({ length: 201 }, (_, j) => {
      const t = j / 200, A = bez(Math.max(0, t - .004)), B = bez(Math.min(1, t + .004));
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]]; const l = Math.hypot(...d) || 1; d = d.map(v => v / l);
      const nl = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / nl, d[0] / nl, 0], b = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]];
      return { c: bez(t), d, n, b };
    });
  };
  let REST; const ONLINE = new Map();
  /** Where a built point of the line sits on it: station and offsets. */
  const onLine = (x, y, z) => {
    const key = Math.round(x * 50) * 1e11 + Math.round(y * 50) * 1e6 + Math.round(z * 50) * 1e1; let v = ONLINE.get(key); if (v) return v;
    REST = REST || lineWay(0, 1); let i = 0, best = 1e12;
    REST.forEach((f, j) => { const e = (x - f.c[0]) ** 2 + (y - f.c[1]) ** 2 + (z - f.c[2]) ** 2; if (e < best) { best = e; i = j; } });
    const f = REST[i], o = [x - f.c[0], y - f.c[1], z - f.c[2]], dot = a => o[0] * a[0] + o[1] * a[1] + o[2] * a[2];
    v = [i, dot(f.n), dot(f.b)]; ONLINE.set(key, v); return v;
  };
  const CATHWAY = [[20, AY - 18, -52], [62, AY - 14, -44], [100, AY - 8, -34], [130, AY - 3, -18], [160, AY - 1, -4], [220, AY + 2, -1], [300, AY + 1, 0], [338, AY, 0], [351, AY + 2, 2], [356, AY, 6], [352, AY - 5, 5], [346, AY - 4, 0]];

  MACHINES.injector = {
    id: 'injector', unit: 1, floor: -500, ao: .012, dot: 1.2,
    view: { dir: [.25, .3, 1], open: [.35, .4, 1], laid: [.02, 1, .6], cut: [.05, .2, 1], list: ['syringe', 'jacket', 'screw', 'motor', 'loadcell', 'screen', 'line', 'plunger'], list2: ['motor', 'pinion', 'idler', 'screwgear', 'screw', 'nut', 'loadcell', 'ram'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [-250, -40, 0], range: 300 },
    systems: [['syr', 'Syringe and jacket'], ['drive', 'Drive'], ['ctrl', 'Sensing and control'], ['path', 'Line and catheter'], ['stand', 'Head and stand'], ['pt', 'Patient']],
    frames: {},
    build(K) {
      const SY = { sys: 'syr', cut: true };
      K.part('syringe', { ...SY, t: [.2, .7], to: [120, 90, 0], pin: [-30, 26, 0], look: [.2, .4, 1], film: false }, p => { tube(p, 'acrylic#d9e8f2', -130, 0, 22, 23.8, { n: 4, seg: 56 }); tube(p, 'acrylic#d9e8f2', 0, 15, x => 22 - 20 * x / 15, x => 23.8 - 19.8 * x / 15, { n: 14, seg: 56 }); tube(p, 'acrylic#d9e8f2', 15, TIP, 1.6, 4, { n: 3, seg: 28 }); tube(p, 'plastic#e6ecef', -134, -130, 22, 27, { n: 2, seg: 56 }); for (let ml = 25; ml <= 150; ml += 25) { const x = -ml * 1000 / AREA; tube(p, 'black', x - .4, x + .4, 23.75, 23.9, { n: 2, seg: 40, from: 20, arc: 100 }); p.decal(L.text(ml + '', { px: 40, c: '#1c252d' }), 7.5, [x, 6, 23.3], { rot: [-15, 0, 0] }); } });
      K.part('charge', { ...SY, tag: false, pin: [-30, 0, 22], film: false }, p => { rod(p, 'contrast#e7dc9a', -100, 0, 21.8, { n: 30, seg: 48 }); rod(p, 'contrast#e7dc9a', 0, 15, x => 21.8 - 20.3 * x / 15, { n: 12, seg: 40 }); });
      K.part('bubbles', { sys: 'syr', tag: false, pin: [-10, 18, 0], film: false }, p => { for (const [x, y, z, r] of [[-6, 16, 2, 3.6], [-16, 18.5, -4, 2.4], [-28, 19, 3, 1.8], [2, 11, -3, 2], [-40, 20, -2, 1.4]]) p.ball('acrylic#ffffff', r, [x, y, z], { n: 12 }); });
      K.part('jacket', { ...SY, t: [.05, .5], to: [240, 150, 0], pin: [-70, 32, 0], look: [.2, .5, 1], film: false }, p => { tube(p, 'acrylic#eef4f8', -128, 1, 24.2, 30, { n: 4, seg: 56 }); tube(p, 'alu#c3cad0', 1, 10, 9, 31, { n: 3, seg: 56 }); tube(p, 'alu#c3cad0', -132, -122, 30, 34, { n: 3, seg: 56 }); for (let i = 0; i < 4; i++) { const a = i * 90 * D + .6; p.box('alu#c3cad0', [8, 6, 6], [-126, Math.cos(a) * 34, Math.sin(a) * 34], { r: 1.5 }); } });
      K.part('sleeve', { ...SY, t: [.1, .6], to: [120, -110, 0], pin: [-70, -34, 0], look: [.3, -.3, 1], film: false }, p => { tube(p, 'silicone#8a3f3a', -108, -30, 30.2, 34, { n: 8, seg: 40, from: 95, arc: 170 }); for (let x = -100; x <= -38; x += 9) tube(p, 'copper', x, x + 1.6, 34, 34.8, { n: 2, seg: 30, from: 100, arc: 160 }); p.pipe('black', [[-104, -34, 8], [-120, -44, 12], [-138, -50, 14]], 1.6, { n: 20, seg: 8 }); });
      K.part('plunger', { ...SY, t: [.25, .75], to: [-30, 130, 0], pin: [-60, 16, 0], look: [.2, .4, 1], film: false }, p => { p.lathe('rubber#353b42', [[0, -12], [20, -12], [21.9, -10.5], [21.9, -8], [20.5, -7], [21.9, -6], [21.9, -3.5], [20, -2], [6, 0], [0, 0]], null, { ax: 'x', seg: 56 }); });
      // ---------- drive: everything rides on the screw axis ----------
      const DR = { sys: 'drive', cut: false };
      K.part('ram', { ...DR, t: [.3, .8], to: [0, 110, 0], pin: [-90, 11, 0], look: [.2, .4, 1] }, p => { tube(p, 'steel#d0d6db', -128, -12, 9, 11, { n: 4, seg: 36 }); tube(p, 'steel#d0d6db', -17, -12, 9, 15, { n: 3, seg: 36 }); });
      K.part('loadcell', { sys: 'ctrl', cut: false, t: [.35, .85], to: [0, 150, 0], pin: [-134, 17, 0], look: [.3, .5, 1] }, p => { tube(p, 'alu#d7dbdf', -140, -128, 9, 18, { n: 3, seg: 40 }); tube(p, 'copper', -135.5, -132.5, 18, 18.4, { n: 2, seg: 40 }); p.box('black', [8, 7, 6], [-134, 20, 0], { r: 1 }); p.pipe('plastic#d8a13a', [[-134, 23, 0], [-150, 34, -8], [-200, 40, -20]], 1, { n: 24, seg: 8 }); });
      K.part('nut', { ...DR, t: [.3, .8], to: [0, 70, 90], pin: [-152, 0, 26], look: [.3, .4, 1] }, p => { tube(p, 'steel#b9c2ca', -164, -140, 8.6, 14, { n: 3, seg: 36 }); p.ext('steel#b9c2ca', P2.rrect(52, 34, 8), 8, [-144, 0, 0], { rot: [0, 90, 0], holes: [P2.circle(8.8, 36), P2.circle(3.4, 20, -19, 0), P2.circle(3.4, 20, 19, 0)] }); });
      K.part('balls', { ...DR, tag: false, pin: [-152, -9, 6] }, p => { for (let i = 0; i < 30; i++) { const a = i * 36 * D, x = -162 + i * .7; p.ball('chrome', 1.3, [x, Math.cos(a) * 8.4, Math.sin(a) * 8.4], { n: 8 }); } });
      K.part('screw', { ...DR, t: [.45, .95], to: [0, -90, 90], pin: [-260, 7, 0], look: [.2, .3, 1] }, p => { rod(p, 'steel#9aa4ad', -404, -140, 6.8, { n: 6, seg: 28 }); p.pipe('steel#cfd5da', Array.from({ length: 848 }, (_, i) => { const a = i / 18 * Math.PI * 2; return [7.4 * Math.cos(a), -118 + i * 5 / 18, -7.4 * Math.sin(a)]; }).map(q => [q[1] - 260, q[0], -q[2]]), 1, { n: 800, seg: 6 }); });
      K.part('rails', { ...DR, t: [.4, .9], to: [0, -40, 140], pin: [-240, 0, 19], look: [.2, .3, 1] }, p => { for (const z of [-19, 19]) p.pipe('chrome', [[-372, 0, z], [-137, 0, z]], 3, { n: 4, seg: 16 }); });
      K.part('bearing', { ...DR, t: [.45, .95], to: [-20, 80, 60], pin: [-372, 17, 0], look: [-.2, .4, 1] }, p => { tube(p, 'steel#aab3ba', -376, -368, 13, 18, { n: 2, seg: 36 }); for (let i = 0; i < 12; i++) p.ball('chrome', 2.6, [-372, Math.cos(i * 30 * D) * 10, Math.sin(i * 30 * D) * 10], { n: 10 }); tube(p, 'steel#aab3ba', -376, -368, 6.9, 7.6, { n: 2, seg: 36 }); });
      const G = (mat, n, x, y, z, w, bore) => q => q.ext(mat, gear(n, 1), w, [x, y, z], { rot: [0, 90, 0], b: .5, holes: [P2.circle(bore, 20), ...(n > 20 ? [0, 1, 2, 3, 4].map(i => P2.circle(n * .09, 20, Math.cos(i * 72 * D) * n * .27, Math.sin(i * 72 * D) * n * .27)) : [])] });
      K.part('screwgear', { ...DR, t: [.55, 1], to: [-90, 40, 0], pin: [-384, 30, 0], look: [-.3, .3, 1] }, p => { G('brass', 60, -385, 0, 0, 9, 6.8)(p); });
      K.part('idler', { ...DR, t: [.55, 1], to: [-110, -70, 40], pin: [-397, -60, 0], look: [-.3, .1, 1] }, p => { G('steel#b9c2ca', 12, -385, -36, 0, 9, 2.5)(p); G('brass', 48, -396, -36, 0, 9, 2.5)(p); p.pipe('chrome', [[-404, -36, 0], [-376, -36, 0]], 2.5, { n: 2, seg: 16 }); });
      K.part('pinion', { ...DR, t: [.55, 1], to: [-60, -40, 120], pin: [-396, -36, 38], look: [-.3, .2, 1] }, p => { G('steel#b9c2ca', 12, -396, -36, 30, 9, 2.6)(p); p.pipe('chrome', [[-406, -36, 30], [-389, -36, 30]], 2.6, { n: 2, seg: 16 }); });
      K.part('motor', { ...DR, t: [.6, 1], to: [-170, -40, 100], pin: [-440, -12, 46], look: [-.3, .4, 1] }, p => p.in([0, -36, 30], null, () => { tube(p, 'alu#b7bec5', -470, -406, 22, 25, { n: 3, seg: 48, from: 90, arc: 270 }); tube(p, 'copper', -462, -414, 13, 21.5, { n: 3, seg: 40, from: 90, arc: 270 }); for (let i = 0; i < 9; i++) { const a = (100 + i * 31) * D; p.box('steel#4a4f56', [50, 3, 3], [-438, Math.cos(a) * 12.6, Math.sin(a) * 12.6], { r: .6, rot: [-(100 + i * 31), 0, 0] }); } tube(p, 'alu#8d959d', -406, -402, 4, 25, { n: 2, seg: 48 }); tube(p, 'alu#8d959d', -474, -470, 4, 25, { n: 2, seg: 48 }); }));
      K.part('rotor', { ...DR, t: [.6, 1], to: [-240, -40, 100], pin: [-488, -36, 48], look: [-.3, .3, 1] }, p => p.in([0, -36, 30], null, () => { rod(p, 'steel#7e8890', -464, -412, 11.5, { n: 4, seg: 32 }); for (let i = 0; i < 8; i++) p.box(i % 2 ? 'plastic#c0392b' : 'plastic#2c5aa0', [46, 1.2, 7], [-438, Math.cos(i * 45 * D) * 11.6, Math.sin(i * 45 * D) * 11.6], { r: .4, rot: [-i * 45, 0, 0] }); rod(p, 'chrome', -486, -404, 2.6, { n: 2, seg: 16 }); p.cyl('acrylic#e8eef2', 15, 1.2, [-482, 0, 0], { ax: 'x', b: .3 }); for (let i = 0; i < 40; i++) p.box('black', [1.4, 4, .7], [-482, Math.cos(i * 9 * D) * 12, Math.sin(i * 9 * D) * 12], { r: .1, rot: [-i * 9, 0, 0] }); }));
      // ---------- control ----------
      const CT = { sys: 'ctrl', cut: false };
      K.part('board', { ...CT, t: [.2, .7], to: [-60, -190, 0], pin: [-300, -66, 20], look: [.2, .7, 1], film: false }, p => p.board(150, 76, [-290, -68, 4], { rot: [-90, 0, 0], colour: '' }));
      K.part('screen', { ...CT, t: [.1, .5], to: [-60, 90, 0], pin: [-400, 270, 10], look: [0, 0, 1], film: false }, p => {
        p.box('plastic#dfe4e8', [236, 156, 22], [-400, 205, 0], { r: 8 }).box('black', [214, 134, 1], [-400, 205, 11.2], { r: 1 });
        const text = (t, x, y, w, c, k = 0) => p.decal(L.text(t, { px: 44, c }), w, [x, y, (SHOWN.includes(k) ? 11.9 : 5) + k * .02], { glow: 1 });
        const row = (t, y) => text(t, -462, y, t.length * 4.4, '#8fa6b8');
        row('FLOW SET', 262); text('10 mL/s', -368, 262, 42, '#ffffff'); row('VOLUME', 246); text('20 mL', -368, 246, 32, '#ffffff'); row('RISE TIME', 230); text('0.5 s', -368, 230, 28, '#ffffff');
        row('LIMIT', 214); [750, 1050, 1200].forEach((v, k) => text(v + ' psi', -368, 214, 46, '#ffd166', k + 1));
        row('CATHETER', 198); Object.values(CATH).forEach((c, k) => text(c.t, -360, 198, c.t.length * 4.3, '#ffffff', k + 4));
        row('CONTRAST', 182); ['370 mgI/mL', '300 mgI/mL'].forEach((t, k) => text(t, -365, 182, 48, '#ffffff', k + 8));
        row('SYRINGE', 166); ['20 °C', '37 °C'].forEach((t, k) => text(t, -368, 166, 30, '#ffffff', k + 10));
        row('REACHED', 148); SCREENQ.length = 0; for (const s of ALL) { const t = get(s).q.toFixed(1) + ' mL/s'; if (!SCREENQ.includes(t)) SCREENQ.push(t); } SCREENQ.forEach((t, k) => text(t, -368, 148, 42, '#7ee0a0', k + 12));
      });
      K.part('airsensor', { ...CT, t: [.15, .6], to: [60, 130, 60], pin: [0, 16, 0], look: [.3, .5, 1], film: false }, p => { p.box('plastic#e9b92f', [22, 8, 18], [0, 6.4, 0], { r: 2 }).box('plastic#e9b92f', [22, 8, 18], [0, -6.4, 0], { r: 2 }).box('plastic#c99a1f', [22, 20, 3], [0, 0, -8], { r: 1 }); for (const y of [3.4, -3.4]) p.cyl('ceramic', 4, 1.6, [0, y, 0], { ax: 'y', b: .4 }); p.pipe('black', [[0, 10, -6], [-16, 18, -14], [-34, 14, -18]], 1.2, { n: 16, seg: 8 }); });
      // ---------- line, catheter ----------
      const LI = { sys: 'path', cut: false };
      K.part('line', { ...LI, t: [.1, .5], to: [0, -90, 90], pin: [100, -40, 30], look: [.2, .5, 1], film: 'pvc' }, p => { const way = lineWay(0, 1); p.pipe('acrylic#cfe6f2', way.map(f => f.c), 2.9, { n: 200, seg: 14 }); });
      K.part('linefill', { ...LI, tag: false, pin: [100, -40, 33], film: false }, p => p.pipe('contrast#e7dc9a', lineWay(0, 1).map(f => f.c), 1.6, { n: 200, seg: 8 }));
      K.part('luer', { ...LI, t: [.15, .55], to: [40, -40, 130], pin: [0, 8, 0], look: [.2, .5, 1], film: false }, p => { IR.luerM(p, [-6, 0, 0], null, { mat: 'plastic#2f7fc8' }); });
      K.part('catheter', { ...LI, t: [.1, .5], to: [60, -130, 80], pin: [200, AY + 6, -1], look: [.2, .8, 1], film: 'pebax' }, p => { p.pipe('plastic#d96f5f', CATHWAY, 1.7, { n: 260, seg: 12 }); for (const q of [[353, AY + 1.4, 3.4], [355.4, AY - 1, 6], [353, AY - 4.4, 5.6]]) p.ball('black', 1.1, q, { n: 8 }); IR.luerF(p, [10, AY - 19, -53], [0, -14, 0], { mat: 'plastic#d96f5f' }); });
      K.part('bottle', { ...SY, cut: false, sys: 'path', t: [.05, .4], to: [120, 160, 0], pin: [-22, 290, 16], look: [.2, .2, 1], film: false }, p => { p.lathe('acrylic#dcebd8', [[0, 58], [26, 58], [30, 52], [30, -20], [24, -32], [10, -38], [9, -48], [0, -48]], [-20, 262, 0], { seg: 40 }); p.lathe('contrast#e7dc9a', [[0, 30], [28.4, 30], [28.4, -20], [23, -30.5], [8.8, -37], [0, -37]], [-20, 262, 0], { seg: 32 }); p.cyl('rubber#6a7076', 10, 10, [-20, 212, 0], { ax: 'y', b: 1 }); });
      K.part('filltube', { ...LI, t: [.05, .4], to: [90, 90, 90], pin: [-40, 200, 0], look: [.2, .2, 1], film: false }, p => p.pipe('acrylic#cfe6f2', [[-20, 208, 0], [-24, 190, 0], [-44, 178, 0], [-70, 170, 0], [-81, 160, 0]], 4, { n: 60, seg: 16 }));
      // ---------- head and stand ----------
      const ST = { sys: 'stand', cut: false };
      K.part('housing', { ...ST, cut: true, t: [0, .45], to: [0, 0, -170], pin: [-300, 56, 20], look: [.2, .5, 1], film: false }, p => { const at = [-312, -8, 6], rot = [0, 90, 0]; p.ext('plastic#e8ecef', P2.rrect(128, 132, 26), 344, at, { rot, b: 2, holes: [P2.rrect(116, 120, 22)] }); p.ext('plastic#dfe4e8', P2.rrect(128, 132, 26), 7, [-137, -8, 6], { rot, b: 2, holes: [P2.circle(13, 40, 6, 8)] }); p.ext('plastic#dfe4e8', P2.rrect(128, 132, 26), 8, [-488, -8, 6], { rot, b: 2.5 }); p.decal(L.text('150 mL · 1200 psi', { px: 44, c: '#2b3a47' }), 90, [-240, 6, 70.3]); p.cyl('plastic#2e9d5b', 7, 4, [-190, 34, 70], { ax: 'z', b: 1.5 }); p.cyl('plastic#c0392b', 10, 5, [-160, 34, 70], { ax: 'z', b: 2 }); });
      K.part('yoke', { ...ST, t: [.05, .4], to: [0, -90, 0], pin: [-300, -84, 74], look: [.2, .2, 1], film: false }, p => { for (const z of [-58, 70]) { p.box('alu#9aa3ab', [40, 70, 8], [-300, -98, z], { r: 3 }); p.cyl('steel#7d8790', 15, 10, [PIV[0], PIV[1], z], { ax: 'z', b: 2 }); } p.box('alu#9aa3ab', [56, 22, 136], [-300, -138, 6], { r: 6 }); });
      K.part('stand', { ...ST, t: [0, .35], to: [0, -130, -60], pin: [-300, -300, 24], look: [.2, .2, 1], film: false }, p => { p.cyl('alu#c3cad0', 22, 310, [-300, -300, 0], { ax: 'y', b: 2 }); for (let i = 0; i < 5; i++) p.in([-300, -462, 0], [0, i * 72, 0], () => { p.box('plastic#cfd6dc', [180, 18, 34], [90, 0, 0], { r: 7 }); p.cyl('rubber#2a3138', 20, 16, [172, -18, 0], { ax: 'z', b: 3 }); }); p.pipe('alu#c3cad0', [[-300, -230, 0], [-362, -215, 0], [-368, -170, 0]], 7, { n: 20, seg: 12 }); p.pipe('alu#aab2b9', [[-400, 128, -8], [-400, 96, -40], [-372, 40, -82], [-330, -30, -88], [-300, -140, -70]], 9, { n: 30, seg: 14 }); p.pipe('chrome', [[-300, -150, -70], [-160, -40, -105], [-60, 180, -100], [-40, 318, -60], [-20, 334, 0], [-20, 320, 0]], 4, { n: 60, seg: 10 }); });
      // ---------- patient ----------
      const PT = { sys: 'pt', cut: false };
      K.part('table', { ...PT, film: false, pin: [260, AY - 40, 70], tag: false }, p => p.box('foam#3d4a57', [420, 14, 190], [240, AY - 40, 0], { r: 6 }));
      K.part('aorta', { ...PT, pin: [390, AY + 12, 0], film: false }, p => { p.put('artery', Kit.G.vessel(Kit.track([[XB, AY, 0], [260, AY, 0], [XT, AY, 0]], { n: 60 }), t => 9.6 + 1.6 * t, () => 1.4, { n: 80, seg: 36 })); for (const k in BR) p.put('artery', Kit.G.vessel(Kit.track(BR[k].w, { n: 40 }), () => BR[k].r, () => .9, { n: 40, seg: 18 })); });
      K.part('kidneys', { ...PT, pin: [270, AY - 14, 98], film: false }, p => { for (const k of [-1, 1]) { const g = Kit.sdf.egg([262 - k * 6, AY - 16, k * 90], [46, 18, 24]); p.put('kidney', Kit.G.field(Kit.sdf.cut(3, g, Kit.sdf.egg([266, AY - 16, k * 66], [18, 20, 14])), 3.2)); } });
      K.part('dyeaorta', { ...PT, tag: false, pin: [250, AY, 9] }, p => p.in([0, AY, 0], null, () => rod(p, 'contrast#f0e4a0', XB, XT, x => 9.4 + 1.6 * (x - XB) / (XT - XB), { n: 120, seg: 28 })));
      K.part('dyebranches', { ...PT, tag: false, pin: [300, AY + 34, 20] }, p => { for (const k in BR) p.put('contrast#f0e4a0', Kit.G.rod(Kit.track(BR[k].w, { n: 40 }), () => BR[k].r - .25, { n: 48, seg: 14 })); });
    },
    monitor: { kind: 'xray', name: 'Radiograph', at: [-275, -25, 0], size: 430, sod: 1500, plain: true, dir: [0, 0, -1], up: [0, 1, 0], text: 'the injector itself: the drive of steel and brass' },
    use: {
      legs: 5, cut: 'half', floor: null, secs: [3.4, 3.4, 3.4, 2.6, 5],
      set: [
        { k: 'cath', t: 'Catheter', v: 'f5', list: [['f4', '4 F'], ['f5', '5 F'], ['f6', '6 F'], ['micro', '2.7 F micro']] },
        { k: 'conc', t: 'Contrast, mg iodine/mL', v: '370', list: [['300', '300'], ['370', '370']] },
        { k: 'temp', t: 'Syringe', v: '37', list: [['20', 'Room, 20 °C'], ['37', 'Warmed, 37 °C']] },
      ],
      view: { box: [[-70, 20, 0], [850, 560, 200]], dir: [.05, .2, 1] },
      look: [{ box: [[-190, 90, 0], [600, 420, 160]], dir: [.08, .15, 1] }, { box: [[-200, 50, 0], [620, 400, 160]], dir: [.1, .15, 1] }, { box: [[-30, -40, 0], [640, 340, 140]], dir: [.15, .35, 1] }, { box: [[-330, 100, 0], [330, 300, 100]], dir: [0, .05, 1] }, { box: [[-20, -30, 0], [820, 430, 180]], dir: [.05, .3, 1] }, { box: [[110, -70, 0], [640, 260, 180]], dir: [.05, .75, 1] }],
      flow: () => '',
      at(B_, u, s) {
        const q = state(u, s), F = q.F, P = q.piston, deg = q.tilt, T = turned(deg), o = [0, 0, 0];
        const onHead = (id, f, key) => B_.morph(id, f ? (x, y, z, out) => { const p = f(x, y, z); T(p[0], p[1], p[2], out); } : T, deg.toFixed(2) + (key || ''));
        for (const id of ['syringe', 'jacket', 'sleeve', 'rails', 'bearing', 'board', 'housing', 'motor']) onHead(id);
        const pk = P.toFixed(2);
        onHead('plunger', (x, y, z) => [x + P, y, z], pk);
        onHead('charge', (x, y, z) => [x <= 0 ? x * (-P) / 100 : x, y, z], pk); B_.away('charge', -P < 1.6);
        onHead('bubbles', (x, y, z) => [Math.max(P + 3, x) + q.purge * 14, y * (1 - .8 * q.purge), z], pk + q.purge.toFixed(2)); B_.away('bubbles', q.fill < .4 || q.purge > .8);
        onHead('ram', (x, y, z) => [x + P, y, z], pk); onHead('loadcell', (x, y, z) => [x + (x > -141 ? P : P * Math.max(0, (x + 200) / 59)), y, z], pk);
        onHead('nut', (x, y, z) => [x + P, y, z], pk);
        // the screw turns once for every 5 mm the piston moves; the gears follow, motor 20 times as fast
        const a = P / LEAD * Math.PI * 2, ak = a.toFixed(3);
        onHead('balls', (x, y, z) => { const p = spin(x, y, z, 0, 0, a * .5); p[0] += P; return p; }, ak);
        onHead('screw', (x, y, z) => spin(x, y, z, 0, 0, a), ak);
        onHead('screwgear', (x, y, z) => spin(x, y, z, 0, 0, a), ak);
        onHead('idler', (x, y, z) => spin(x, y, z, -36, 0, -5 * a), ak);
        onHead('pinion', (x, y, z) => spin(x, y, z, -36, 30, 20 * a), ak);
        onHead('rotor', (x, y, z) => spin(x, y, z, -36, 30, 20 * a), ak);
        // ---- screen: keep the chosen entry of every row ----
        const keep = new Set([0, 1 + [750, 1050, 1200].indexOf(F.c.max), 4 + Object.keys(CATH).indexOf(s.cath), s.conc == '370' ? 8 : 9, s.temp == '20' ? 10 : 11, u >= 4.1 ? 12 + SCREENQ.indexOf(F.q.toFixed(1) + ' mL/s') : 0]);
        B_.morph('screen', (x, y, z, out) => { const k = z > 11.75 && z < 13 ? Math.round((z - 11.9) / .02) : z > 4.9 && z < 6.5 ? Math.round((z - 5) / .02) : 0; if (keep.has(k)) { out[0] = x; out[1] = y; out[2] = k ? 11.9 + k * .02 : z; } else { out[0] = -400; out[1] = 205; out[2] = 5; } }, [...keep].join());
        // ---- the line: from the tip of the syringe to the hub of the catheter ----
        const c = q.connect, lk = deg.toFixed(2) + c.toFixed(3), way = lineWay(deg, c), on = u >= 1.05;
        const along = (x, y, z, out) => { const [i, a2, b2] = onLine(x, y, z), f = way[i]; for (let k = 0; k < 3; k++) out[k] = f.c[k] + f.n[k] * a2 + f.b[k] * b2; };
        B_.away(['line', 'airsensor', 'luer'], !on); B_.away('linefill', u < 1.5);
        B_.morph('line', along, lk); B_.morph('linefill', along, lk);
        const place = (id, i) => { const f = way[i]; B_.morph(id, (x, y, z, w) => { for (let k = 0; k < 3; k++) w[k] = f.c[k] + f.d[k] * x + f.n[k] * y + f.b[k] * z; }, lk); };
        place('airsensor', 40); place('luer', 200);
        B_.away(['bottle', 'filltube'], u >= 1.02);
        // ---- contrast in the patient: it starts at the pigtail and is carried towards the feet ----
        const t = q.t, has = (xpos, delay) => { const tl = t - delay; if (tl <= 0) return 0; const front = SRC - VB * tl, tail = SRC - VB * Math.max(0, tl - F.T), reflux = 4 + 3 * F.q; return xpos >= front && xpos <= (tl < F.T ? SRC + reflux * Math.min(1, tl / .5) : tail) ? 1 : 0; };
        const tk = t.toFixed(3) + F.q.toFixed(2);
        B_.away(['dyeaorta', 'dyebranches'], t <= .03);
        B_.morph('dyeaorta', (x, y, z, out) => { const k = has(x, 0) ? 1 : 0; out[0] = x; out[1] = AY + (y - AY) * k; out[2] = z * k; }, tk);
        const S = samples();
        B_.morph('dyebranches', (x, y, z, out) => { const key = Math.round(x * 20) * 1e10 + Math.round(y * 20) * 1e5 + Math.round(z * 20); let best = NEAR.get(key); if (!best) { let d = 1e9; for (const p of S) { const e = (x - p.c[0]) ** 2 + (y - p.c[1]) ** 2 + (z - p.c[2]) ** 2; if (e < d) { d = e; best = p; } } NEAR.set(key, best); } const ok = has(best.b.x, (best.s + (best.b.d || 0)) / VB); if (ok) { out[0] = x; out[1] = y; out[2] = z; } else { out[0] = best.c[0]; out[1] = best.c[1]; out[2] = best.c[2]; } }, tk);
        B_.mist(['aorta', 'table'], true);
      },
      read(u, s) {
        const q = state(u, s), F = q.F, out = [];
        const N = (q.q ? q.P : q.V ? F.loss(F.q) : 0) * AREA / 1e9;
        if (u < 2) out.push(['Contrast in the syringe', `${Math.max(0, Math.round(-q.piston * AREA / 1000))} mL`], ['Air', q.purge > .8 ? 'out' : q.fill > .4 ? 'bubbles at the tip' : 'filling', q.purge > .8 ? 'good' : 'warn']);
        else if (u < 4) out.push(['Line', q.connect > .95 ? 'joined wet to wet' : 'open end', q.connect > .95 ? 'good' : 'warn'], ['Viscosity', `${F.mu} mPa·s`], ['Needed for 10 mL/s', LN.pres(F.need), F.held ? 'warn' : 'good'], ['Limit', `${F.c.max} psi`]);
        else out.push([q.q ? 'Flow now' : q.V ? 'Flow reached' : 'Flow ready', `${(q.q || F.q).toFixed(1)} of 10 mL/s`, F.held ? 'warn' : 'good'], [q.q ? 'Pressure' : 'Peak pressure', LN.pres(q.q ? q.P : F.loss(F.q)) + (F.held ? ', at the limit' : ''), F.held ? 'warn' : ''], ['Delivered', `${q.V.toFixed(1)} mL`], [q.q || !q.V ? 'Force on the plunger' : 'Peak force', `${N.toFixed(1)} kN`], ['Lasts', `${F.T.toFixed(1)} s`], ['Motor', q.q ? `${Math.round(q.q * 1000 / AREA / LEAD * 20 * 60)} rpm` : 'stopped']);
        return out.slice(0, 6);
      },
      rest: { kind: 'xray', name: 'Radiograph', at: [-275, -25, 0], size: 430, sod: 1500, plain: true, dir: [0, 0, -1], up: [0, 1, 0], text: 'the injector itself: the drive of steel and brass' },
      watch: (u, s) => {
        const F = get(s), base = { at: [262, AY, 0], size: 240, sod: 1100, dir: [0, -1, 0], up: [1, 0, 0] };
        if (u <= 4) return { ...base, kind: 'xray', name: 'Fluoroscopy', plain: true, iodine: 1, text: 'pigtail in the aorta, head at the top' };
        return { ...base, kind: 'dsa', name: 'DSA', iodine: (+s.conc / 370) * F.q / (F.q + 40) * 1.7, text: F.held ? `the limit holds the flow at ${F.q.toFixed(1)} mL/s: thin, late filling` : 'aorta and its branches fill from the pigtail down' };
      },
    },
  };
  const SCREENQ = [], SHOWN = [0, 3, 5, 8, 11];
})();
