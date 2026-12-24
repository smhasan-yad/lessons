// Gastrostomy tube placed under fluoroscopy: balloon tube, locking-loop tube, T-fasteners, needle, wire, dilators, and the upper abdomen they go through.
// Facts the shapes and numbers follow (no maker's drawing was used):
//   three T-fasteners in a triangle, J wire through the needle, track dilated at least 4 F larger than the tube, balloon filled with water (7 to 10 mL standard size, never air),
//   outer disc 2 to 3 mm above the skin, balloon volume checked weekly, the epigastric artery avoided      Avanos MIC gastrostomy feeding tube instructions for use
//   colon between wall and stomach: do not place it through the skin this way      SIR multidisciplinary guideline on enteral access 2011
//   a track younger than about 4 weeks is not formed; tubes put back within 3 days of falling out succeed more often than later      review of catheter dislodgement, PMC4447882
//   sizes in the model (20 F tube, 24 F dilator) and every organ distance are round figures
// Seen from: +y is the front of the patient, +x towards the head, +z towards the patient's left.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, smooth } = IR;
  const A = [.05, .6], B = [.18, .75], C = [.32, .88];
  const norm = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const DIR = norm([-.08, -1, 0]), SKIN = [0, 0, 0];
  const at = depth => [SKIN[0] + DIR[0] * depth, SKIN[1] + DIR[1] * depth, SKIN[2] + DIR[2] * depth];
  /** Put a part that was built along x (tip at x = 0, moved aside by z0) with its tip at P, pointing along d. */
  const aim = (P, d, z0 = 0, more) => { const v = norm(cross(d, [0, 0, 1])), w = cross(v, d); return (x, y, z, o) => { z -= z0; if (more) [x, y, z] = more(x, y, z); o[0] = P[0] + d[0] * x + v[0] * y + w[0] * z; o[1] = P[1] + d[1] * x + v[1] * y + w[1] * z; o[2] = P[2] + d[2] * x + v[2] * y + w[2] * z; }; };

  // ---------- the stomach: built full of air; empty, it falls back from the wall ----------
  const SW = [[30, -62, 58], [20, -58, 42], [4, -55, 18], [-4, -54, -6], [-8, -58, -28], [-6, -66, -46]], SR = [6, 31, 30, 27, 19, 7];
  const lerpZ = (z, k) => { const P = SW; if (z >= P[0][2]) return P[0][k]; for (let i = 1; i < P.length; i++) if (z >= P[i][2]) { const f = (z - P[i][2]) / (P[i - 1][2] - P[i][2]); return P[i][k] + (P[i - 1][k] - P[i][k]) * f; } return P[P.length - 1][k]; };
  const rad = t => { const k = t * (SR.length - 1), i = Math.min(SR.length - 2, Math.floor(k)), f = k - i; return SR[i] + (SR[i + 1] - SR[i]) * f * f * (3 - 2 * f); };
  /** f = 1 full of air, 0 empty. */
  const flat = f => (x, y, z, o) => { const cx = lerpZ(z, 0), cy = lerpZ(z, 1), g = 1 - f; o[0] = cx + (x - cx) * (1 - .35 * g); o[1] = cy - 9 * g + (y - cy) * (1 - .68 * g); o[2] = z; };
  const colonShift = f => (x, y, z, o) => { o[0] = x - 48 * f; o[1] = y - 6 * f; o[2] = z; };
  // T-fasteners: three corners of a triangle round the puncture
  const TF = [[15, 0, 0], [-8, 0, 13], [-8, 0, -13]];
  const which = (x, z) => { let k = 0, d = 1e9; TF.forEach((p, i) => { const e = Math.hypot(x - p[0], z - p[2]); if (e < d) { d = e; k = i; } }); return k; };
  const WALL = -29;                                   // inner face of the front wall of the full stomach

  const state = (u, s) => {
    const leg = Bench.leg, loop = s.tube === 'loop';
    const air = s.air === 'full' ? leg(u, .1, .95) : 0;
    const tf = [0, 1, 2].map(i => leg(u, 1.1 + i * .27, 1.4 + i * .27));
    const needle = leg(u, 2.1, 2.55), wire = leg(u, 2.55, 2.98), needleOut = leg(u, 3.02, 3.2);
    const dil1 = leg(u, 3.2, 3.45) - leg(u, 3.45, 3.6), dil2 = leg(u, 3.6, 3.85) - leg(u, 3.88, 4);
    const tubeIn = leg(u, 4.05, 4.5), wireOut = leg(u, 4.5, 4.72), fill = leg(u, 4.65, 5), snug = leg(u, 5.1, 5.5), dye = leg(u, 5.55, 6), gone = leg(u, 6.25, 6.9);
    const window_ = air > .8;
    return { u, loop, air, tf, needle, wire, needleOut, dil1, dil2, tubeIn, wireOut, fill, snug, dye, gone, window_ };
  };
  const HUBX = -150;

  MACHINES.gtube = {
    id: 'gtube', unit: 1, floor: -16, ao: .016, dot: .7,
    view: { dir: [.1, .6, 1], open: [.2, .7, 1], laid: [.02, 1, .55], cut: [.05, .3, 1], list: ['shaft', 'balloon', 'disc', 'feed', 'med', 'bval', 'loop', 'tbar', 'needle'], list2: ['shaft', 'balloon', 'disc', 'tip', 'lumen', 'loop', 'string', 'tneedle'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 40 },
    systems: [['tube', 'Balloon tube'], ['loopt', 'Loop tube'], ['fix', 'T-fasteners'], ['tools', 'Placing tools'], ['wall', 'Abdominal wall'], ['gut', 'Stomach and bowel'], ['body', 'Around them']],
    frames: {},
    build(K) {
      const PU = 'silicone#e9eef2', T = { sys: 'tube', cut: true };
      // ---------- the balloon tube, tip at x = 0 ----------
      K.part('shaft', { ...T, t: C, to: [0, 0, 0], pin: [-80, 4, 0], look: [.1, .5, 1], film: 'pebax' }, p => { tube(p, PU, HUBX + 8, -3, 2.25, 3.35, { n: 90, seg: 32 }); for (let x = -130; x <= -34; x += 10) tube(p, 'black', x, x + .5, 3.33, 3.38, { n: 2, seg: 32 }); });
      K.part('lumen', { ...T, t: B, to: [0, 10, 14], pin: [-60, 3, 1], look: [.1, .5, 1] }, p => p.pipe('nylon#b9d4ea', [[HUBX + 6, 2.8, 0], [-70, 2.8, 0], [-17, 2.8, 0], [-14, 4.2, 0]], .42, { n: 60, seg: 8 }));
      K.part('tip', { ...T, t: A, to: [18, 0, 0], pin: [-2, 3.8, 0], look: [.5, .5, 1], film: 'pebax' }, p => { tube(p, PU, -3, 0, x => 2.25 - .25 * (x + 3) / 3, x => 3.35 - .9 * Math.pow((x + 3) / 3, 2), { n: 10, seg: 32 }); });
      K.part('balloon', { ...T, t: B, to: [0, 26, 0], pin: [-14, 12, 0], look: [.1, .5, 1] }, p => p.lathe('nylon#cfe3f4', [[3.36, -25], [4.2, -24.5], [8.5, -22], [11.6, -18], [12.4, -14], [11.6, -10], [8.5, -6], [4.2, -3.6], [3.36, -3.2], [3.36, -4.1], [4, -4.3], [8, -6.5], [11, -10.3], [11.8, -14], [11, -17.7], [8, -21.5], [4, -23.7], [3.36, -24.2], [3.36, -25]], null, { ax: 'x', seg: 48 }));
      K.part('water', { sys: 'tube', cut: true, tag: false, pin: [-14, 7, 4] }, p => p.lathe('saline#9fd0ee', [[3.4, -24], [8, -21.4], [10.9, -17.6], [11.7, -14], [10.9, -10.4], [8, -6.6], [3.4, -4.3], [3.4, -24]], null, { ax: 'x', seg: 40 }));
      K.part('disc', { ...T, t: A, to: [0, 18, 0], pin: [-56, 17, 0], look: [.3, .6, 1] }, p => p.in([-56, 0, 0], null, () => { p.lathe('silicone#dfe6ea', [[3.4, -3.5], [6, -3.5], [6, -1], [17, -1.4], [18, 0], [17, 1.2], [6, 1.6], [6, 3], [3.4, 3], [3.4, -3.5]], null, { ax: 'x', seg: 48 }); }));
      K.part('yhub', { ...T, t: C, to: [0, 0, 0], pin: [HUBX, 6, 0], look: [.1, .5, 1] }, p => { tube(p, 'silicone#d5dde3', HUBX - 8, HUBX + 10, 2.3, x => 4.4 + 1.4 * Math.max(0, (HUBX + 4 - x) / 12), { n: 18, seg: 32 }); });
      K.part('feed', { ...T, t: B, to: [-20, 0, 0], pin: [HUBX - 26, 8, 0], look: [.1, .5, 1] }, p => { tube(p, 'silicone#d5dde3', HUBX - 20, HUBX - 8, 2.3, 4.4, { n: 4, seg: 28 }); tube(p, 'plastic#8a4fb5', HUBX - 34, HUBX - 20, x => 2.4, x => x < HUBX - 29 ? 5.4 : 4.6, { n: 16, seg: 32 }); });
      K.part('med', { ...T, t: B, to: [-10, 18, 0], pin: [HUBX - 12, 17, 0], look: [.1, .6, 1] }, p => { p.pipe('silicone#d5dde3', [[HUBX + 2, 4, 0], [HUBX - 6, 9, 0], [HUBX - 14, 12, 0]], 2.4, { n: 20, seg: 16 }); p.in([HUBX - 18, 13.2, 0], [0, 0, -17], () => { tube(p, 'plastic#e8a12f', -6, 4, 1.6, 3.6, { n: 3, seg: 28 }); }); });
      K.part('bval', { ...T, t: B, to: [-4, -16, 14], pin: [HUBX - 6, -12, 0], look: [.1, .2, 1] }, p => { p.pipe('silicone#d5dde3', [[HUBX + 2, -4, 0], [HUBX - 3, -9, 0], [HUBX - 8, -11, 0]], 1.6, { n: 16, seg: 14 }); tube(p, 'plastic#2f7fc8', HUBX - 8, HUBX - 3, 0.9, 2.6, { n: 2, seg: 20 }); p.in([HUBX - 11, -11, 0], null, () => tube(p, 'plastic#2f7fc8', -5, 3, 1.1, 3.6, { n: 3, seg: 24 })); p.decal(L.text('BAL. 7–10 mL', { px: 60, c: '#dff0ff' }), 17, [HUBX - 8, -18, 0]); });
      // ---------- the locking-loop tube ----------
      const LT = { sys: 'loopt', cut: true }, LZ = 45;
      const curl = (x0, r) => { const w = []; for (let i = 0; i <= 8; i++) w.push([x0 - 40 + i * 4, 0, 0]); for (let i = 1; i <= 22; i++) { const a = i / 22 * Math.PI * 1.85; w.push([x0 - 8 + Math.sin(a) * r, r - Math.cos(a) * r, 0]); } return w; };
      K.part('loop', { ...LT, t: C, to: [0, 0, 10], pin: [0, 20, LZ], look: [.2, .3, 1], film: 'pebax' }, p => p.in([0, 0, LZ], null, () => { const w = [[-140, 0, 0], [-100, 0, 0], [-70, 0, 0], ...curl(0, 10)]; p.pipe('plastic#d8cdb4', w, 2.2, { n: 150, seg: 18 }); for (let i = 0; i < 4; i++) { const a = (.9 + i * 1.1); p.ball('black', .8, [-8 + Math.sin(a) * 8, 10 - Math.cos(a) * 8, 1.4], { n: 8 }); } }));
      K.part('string', { ...LT, t: B, to: [0, 18, 10], pin: [-4, 12, LZ], look: [.2, .3, 1] }, p => p.in([0, 0, LZ], null, () => p.pipe('nylon#3f7fd0', [[-138, 2.5, 0], [-100, 1.2, 0], [-40, 1.2, 0], [-14, 1.2, 0], [-1, 6, 0], [-8, 18, 0], [-14, 8, 0]], .3, { n: 100, seg: 8 })));
      K.part('lock', { ...LT, t: A, to: [-18, 14, 10], pin: [-148, 8, LZ], look: [.2, .5, 1] }, p => p.in([0, 0, LZ], null, () => { tube(p, 'plastic#2f7fc8', -158, -140, 1.8, x => x < -150 ? 5.6 : 4.4, { n: 12, seg: 28 }); p.box('plastic#e8b92f', [8, 3, 3], [-146, 6, 0], { r: 1 }); IR.luerF(p, [-168, 0, 0], null, { mat: 'acrylic#dfeaf2' }); }));
      // ---------- T-fasteners ----------
      const FX = { sys: 'fix', cut: true };
      // built where they end up: bar inside the stomach against the wall, button on the skin
      const tfp = (id, o, fn) => K.part(id, o, p => TF.forEach(q => fn(p, q)));
      tfp('tbar', { ...FX, t: A, to: [0, -14, 0], pin: [15, WALL, 0], look: [.1, -.3, 1], film: 'steel' }, (p, q) => p.pipe('steel#c9ced3', [[q[0] - 4.5, WALL - 1, q[2]], [q[0] + 4.5, WALL - 1, q[2]]], .75, { n: 6, seg: 12 }));
      tfp('tthread', { ...FX, t: B, to: [0, 0, 0], pin: [15, -12, 0], look: [.1, .3, 1] }, (p, q) => p.pipe('nylon#e8e4da', [[q[0], WALL - 1, q[2]], [q[0], WALL / 2, q[2]], [q[0], 3, q[2]]], .22, { n: 30, seg: 6 }));
      tfp('tbutton', { ...FX, t: A, to: [0, 14, 0], pin: [15, 5, 0], look: [.2, .7, 1] }, (p, q) => { p.cyl('foam#f2efe6', 3.4, 2.4, [q[0], 1.4, q[2]], { ax: 'y', b: .6 }); p.cyl('steel#c9ced3', 1.1, 1.6, [q[0], 3.4, q[2]], { ax: 'y', b: .2 }); });
      K.part('tneedle', { sys: 'fix', cut: false, t: A, to: [0, 16, -30], pin: [-30, 2, -40], look: [.2, .5, 1] }, p => p.in([0, 0, -40], null, () => { p.put('steel#d5dbe0', LN.ground(IR.line(-70, 0), .45, .66, [-2, 0, 0], norm([1, .5, 0]), { n: 40, seg: 16 })); IR.luerF(p, [-78, 0, 0], null, { mat: 'acrylic#cfe6c8' }); p.pipe('steel#c9ced3', [[-6, .9, 0], [3, .9, 0]], .5, { n: 4, seg: 10 }); }));
      // ---------- tools ----------
      const O = { sys: 'tools', cut: false };
      K.part('needle', { ...O, t: A, to: [0, 8, -44], pin: [-30, 2, -54], look: [.2, .5, 1], film: 'steel' }, p => p.in([0, 0, -54], null, () => { p.put('steel#d5dbe0', LN.ground(IR.line(-80, 0), .5, .64, [-2, 0, 0], norm([1, .55, 0]), { n: 40, seg: 16 })); IR.luerF(p, [-89, 0, 0], null, { mat: 'acrylic#f2c9c9' }); }));
      K.part('wire', { ...O, t: B, to: [0, 6, -56], pin: [-60, 1, -68], look: [.2, .5, 1], film: 'steel' }, p => p.in([0, 0, -68], null, () => p.pipe('steel#c5ccd3', [...Array.from({ length: 21 }, (_, i) => [-170 + i * 8, 0, 0]), [-5, 0, 0], [0, 1.5, 0], [1, 4.5, 0], [-1.5, 7, 0], [-4.5, 6.5, 0]], .48, { n: 220, seg: 8 })));
      const dil = (id, fr, col, z, to) => K.part(id, { ...O, t: A, to: [0, 14, to], pin: [-60, fr / 6 + 1, z], look: [.2, .5, 1] }, p => p.in([0, 0, z], null, () => { tube(p, 'plastic' + col, -110, 0, .55, x => x < -30 ? fr / 6 : .7 + (fr / 6 - .7) * (-x / 30), { n: 60, seg: 24 }); IR.luerF(p, [-120, 0, 0], null, { mat: 'plastic' + col }); }));
      dil('dil1', 14, '#3f8f7a', -84, -66); dil('dil2', 24, '#8a5a3f', -100, -74);
      K.part('ng', { sys: 'tools', cut: false, pin: [56, -66, 26], film: 'pebax' }, p => p.pipe('nylon#cfe6c0', [[105, -68, 14], [78, -78, 20], [48, -74, 26], [24, -62, 24], [8, -60, 14], [2, -66, 4]], 2.2, { n: 60, seg: 12 }));
      K.part('dye', { sys: 'tools', cut: true, tag: false, pin: [0, -74, 8] }, p => p.put('contrast#e9dfa8', Kit.G.ball(1, { n: 32 })));
      // ---------- abdominal wall ----------
      const X0 = -90, X1 = 80, Z0 = -70, Z1 = 75, W = { sys: 'wall', film: false, cut: true };
      const slab = (y0, y1, cell = 4) => LN.slab(X0, X1, Z0, Z1, () => y0, () => y1, { cell });
      K.part('skin', { ...W, film: 'skin', pin: [50, 0, 0] }, p => p.put('skin', slab(0, -2.2)));
      K.part('fat', { ...W, film: 'fat', pin: [50, -9, 0] }, p => p.put('fat', slab(-2.22, -13)));
      K.part('muscle', { ...W, film: 'muscle', pin: [50, -19, 0] }, p => { p.put('fascia', slab(-13.02, -14)); p.put('muscle', slab(-14.02, -23)); });
      K.part('periton', { ...W, film: 'fascia', pin: [50, -24, 0] }, p => p.put('fascia#d9e2e4', slab(-23.02, -24.6)));
      K.part('epigastric', { sys: 'wall', cut: true, pin: [30, -19, 42] }, p => { for (const z of [-44, 44]) { p.put('artery', Kit.G.vessel(Kit.track([[X0, -20, z * 1.05], [0, -19, z], [X1, -18, z * .9]], { n: 40 }), () => 1.6, () => .6, { n: 40, seg: 16 })); } });
      // the fat that fills the belly between the organs: drawn as glass, and dark grey on the CT
      K.part('omentum', { sys: 'body', cut: true, tag: false, film: 'fat', pin: [-70, -60, 40] }, p => p.put('fat', LN.slab(X0, X1, Z0, Z1, () => -24.62, () => -122, { cell: 8 })));
      // ---------- stomach, bowel, neighbours ----------
      const F = Kit.sdf, G = { sys: 'gut' };
      const sTrack = () => Kit.track(SW, { n: 120 });
      K.part('stomach', { ...G, cut: true, pin: [24, -52, 36], film: 'bowel' }, p => p.put('bowel#d9877f', Kit.G.vessel(sTrack(), t => rad(t) - 3.4, () => 3.4, { n: 90, seg: 56 })));
      K.part('mucosa', { ...G, cut: true, tag: false, film: 'mucosa', pin: [-16, -70, 0] }, p => p.put('mucosa#c9605c', Kit.G.vessel(sTrack(), (t, a) => rad(t) - 4.3 - 1.1 * Math.max(0, Math.cos(a * D * 11 + t * 6)) * (t > .1 && t < .9 ? 1 : 0), (t, a) => .9 + 1.1 * Math.max(0, Math.cos(a * D * 11 + t * 6)) * (t > .1 && t < .9 ? 1 : 0), { n: 90, seg: 110 })));
      K.part('gas', { ...G, cut: true, tag: false, film: 'air', pin: [0, -40, 0] }, p => p.put('air', Kit.G.rod(SW, t => Math.max(1, rad(t) - 6), { n: 60, seg: 36 })));
      K.part('pylorus', { ...G, cut: true, pin: [-6, -60, -50], film: 'bowel' }, p => { p.put('bowel#c9706a', Kit.G.vessel(Kit.track([[-6, -66, -45], [-4, -70, -55], [4, -78, -62], [-20, -82, -64]], { n: 40 }), t => t < .2 ? 3 : 8, t => t < .2 ? 5 : 2.4, { n: 40, seg: 32 })); });
      const CW = [[-8, -38, 75], [-10, -38, 40], [-4, -38, 5], [-8, -39, -30], [-4, -44, -70]];
      K.part('colon', { ...G, cut: true, pin: [-56, -40, 10], film: 'bowel' }, p => p.put('bowel#b9a08a', Kit.G.vessel(Kit.track(CW, { n: 100 }), t => 11.5 + 2.6 * Math.pow(Math.abs(Math.sin(t * Math.PI * 11)), .6), () => 1.8, { n: 130, seg: 44 })));
      K.part('cgas', { ...G, cut: true, tag: false, film: 'air', pin: [-60, -40, 0] }, p => p.put('air', Kit.G.rod(CW, t => 7 + 3.5 * Math.pow(Math.abs(Math.sin(t * Math.PI * 11)), 2), { n: 110, seg: 24 })));
      const BD = { sys: 'body' };
      K.part('liver', { ...BD, cut: true, pin: [60, -40, -20], film: 'liver' }, p => { LV = LV || Kit.G.field(F.rough(F.cut(3, F.egg([72, -52, -34], [42, 30, 56]), F.egg([30, -76, -5], [30, 34, 40])), .8, 25), 3); p.put('liver', LV); });
      K.part('pancreas', { ...BD, cut: true, pin: [-12, -92, 10], film: 'medulla' }, p => { PA = PA || Kit.G.field(F.rough(F.way([[-22, -92, -30], [-14, -90, 0], [2, -96, 30], [18, -102, 46]], 9), 1.6, 9), 2.2); p.put('fat#e0b46a', PA); });
      K.part('aorta', { ...BD, cut: true, pin: [50, -108, 6] }, p => p.put('artery', Kit.G.vessel(Kit.track([[-95, -106, -14], [0, -108, -12], [85, -112, -12]], { n: 30 }), () => 9, () => 1.8, { n: 40, seg: 32 })));
      K.part('spine', { ...BD, cut: true, pin: [30, -135, 0] }, p => { p.put('bone', Kit.G.rod([[-95, -137, -34], [0, -136, -34], [85, -140, -34]], t => 19 + 3 * Math.pow(Math.abs(Math.sin(t * Math.PI * 6)), .5), { n: 90, seg: 24 })); });
      K.part('ribs', { ...BD, cut: true, pin: [40, -30, 66] }, p => { for (const [x, z] of [[46, 40], [66, 26]]) p.put('cartilage', Kit.G.rod([[x + 14, -14, z - 24], [x, -17, z], [x - 22, -26, z + 24], [x - 42, -52, z + 36]], () => 4.6, { n: 40, seg: 14 })); });
      // ---------- flows ----------
      K.flow({ id: 'airin', name: 'Air in', color: '#d8f2ff', until: .1, r: 1, speed: 30, parts: [], paths: [{ path: [[105, -68, 14], [78, -78, 20], [48, -74, 26], [24, -62, 24], [8, -60, 14], [2, -66, 4], [-6, -45, -4]] }] });
      K.flow({ id: 'feed', name: 'Feed', color: '#f4e7b0', until: .1, r: 1.1, speed: 22, parts: [], paths: [{ path: [[0, 88, 0], at(HUBX + 56), at(0), at(48), [-8, -70, -10]] }] });
    },
    monitor: { kind: 'xray', at: [-70, 0, -10], size: 250, plain: true, dir: [0, 1, 0], up: [0, 0, -1], text: 'tubes and tools on the table' },
    use: {
      legs: 7, cut: 'half', floor: null, secs: [2.6, 4, 4.4, 4, 4, 4.6, 3.4, 4.6],
      only: ['skin', 'fat', 'muscle', 'periton', 'epigastric', 'stomach', 'mucosa', 'gas', 'pylorus', 'colon', 'cgas', 'liver', 'pancreas', 'aorta', 'spine', 'ribs', 'omentum', 'ng', 'dye', 'water'], without: ['lumen'],
      set: [
        { k: 'air', t: 'Stomach', v: 'full', list: [['full', 'Filled with air'], ['empty', 'Left empty']] },
        { k: 'tube', t: 'Tube', v: 'balloon', list: [['balloon', 'Balloon'], ['loop', 'Locking loop']] },
      ],
      view: { box: [[-6, -45, 0], [150, 120, 100]], dir: [.05, .25, 1] },
      look: [{ box: [[-4, -55, 0], [150, 120, 60]], dir: [.03, .12, 1] }, , { box: [[0, -22, 0], [70, 70, 40]], dir: [.12, .4, 1] }, { box: [[0, -22, 0], [70, 84, 40]], dir: [.05, .18, 1] }, { box: [[4, -4, 0], [90, 110, 40]], dir: [.05, .2, 1] }, { box: [[2, -26, 0], [74, 80, 40]], dir: [.08, .25, 1] }, { box: [[4, -8, 0], [120, 140, 50]], dir: [.08, .25, 1] }, { box: [[2, -16, 0], [96, 110, 50]], dir: [.08, .3, 1] }],
      flow: (u, s) => u > .1 && u < 1 && s.air === 'full' ? 'airin' : u > 6.02 && u < 6.25 ? 'feed' : '',
      at(B_, u, s) {
        const q = state(u, s);
        // ---- stomach and colon ----
        const k = q.air.toFixed(3), f = flat(q.air); for (const id of ['stomach', 'mucosa', 'gas', 'pylorus']) B_.morph(id, id === 'pylorus' ? null : f, id === 'pylorus' ? undefined : k);
        B_.away('gas', q.air < .05); B_.morph('colon', colonShift(q.air), k); B_.morph('cgas', colonShift(q.air), k);
        B_.away('ng', u > 6.02);
        // ---- T-fasteners: needle down, bar out, thread drawn ----
        const tfk = q.tf.map(v => v.toFixed(2)).join();
        const drop = part => (x, y, z, o) => { const i = which(x, z), v = q.tf[i], down = Math.min(1, v / .75); if (part === 'bar') { o[0] = x; o[1] = v <= 0 ? y + 60 : y + (1 - down) * (-WALL + 3); o[2] = z; } else if (part === 'thread') { o[0] = x; o[1] = 3 + (y - 3) * Math.max(.02, down); o[2] = z; } else { o[0] = x; o[1] = y + (1 - LN.smooth(v, .75, 1)) * 12; o[2] = z; } };
        B_.away(['tbar', 'tthread', 'tbutton'], q.tf[0] < .02); B_.morph('tbar', drop('bar'), tfk); B_.morph('tthread', drop('thread'), tfk); B_.morph('tbutton', drop('button'), tfk);
        const act = q.tf.findIndex(v => v > .001 && v < .999); B_.away('tneedle', act < 0);
        if (act >= 0) { const v = q.tf[act], p = TF[act], down = Math.min(1, v / .7) - LN.smooth(v, .72, 1); B_.morph('tneedle', aim([p[0], 14 - down * 46, p[2]], [0, -1, 0], -40), act + v.toFixed(3)); }
        // ---- needle and wire ----
        B_.away('needle', q.needle < .01 || q.needleOut > .98);
        B_.morph('needle', aim(at(-30 + 76 * q.needle - 90 * q.needleOut), DIR, -54), q.needle.toFixed(3) + q.needleOut.toFixed(3));
        const wireOn = q.wire > .01 && q.wireOut < .98; B_.away('wire', !wireOn);
        if (wireOn) { const tip = 40 + 30 * q.wire - 130 * q.wireOut; B_.morph('wire', aim(at(tip), DIR, -68, (x, y, z) => [x, y * 2.4 * q.wire, z]), tip.toFixed(1) + q.wire.toFixed(2)); }
        // ---- dilators ----
        for (const [id, v, z0] of [['dil1', q.dil1, -84], ['dil2', q.dil2, -100]]) { B_.away(id, v < .02); if (v >= .02) B_.morph(id, aim(at(-20 + 76 * v), DIR, z0), v.toFixed(3)); }
        // ---- the tube ----
        const BAL = ['shaft', 'tip', 'balloon', 'water', 'disc', 'yhub', 'feed', 'med', 'bval'], LOOP = ['loop', 'string', 'lock'];
        const on = q.tubeIn > .01; B_.away(BAL, !on || q.loop); B_.away(LOOP, !on || !q.loop);
        const pull = q.gone * 130;
        if (on && !q.loop) {
          // the tip goes in to 62 mm, then the tube is drawn back until the balloon meets the wall
          const tip = -20 + 84 * q.tubeIn - 10 * q.snug - pull, P = at(tip), key = tip.toFixed(1);
          for (const id of ['shaft', 'tip', 'yhub', 'feed', 'med', 'bval']) B_.morph(id, aim(P, DIR), key);
          const fill = q.fill * (1 - Bench.leg(u, 6.2, 6.3) * .25), grow = (x, y, z) => { const r = Math.hypot(y, z) || 1e-6, nr = 3.36 + Math.max(0, r - 3.36) * (.04 + .96 * fill); return [x, y * nr / r, z * nr / r]; };
          B_.morph('balloon', aim(P, DIR, 0, grow), key + fill.toFixed(3)); B_.morph('water', aim(P, DIR, 0, grow), key + fill.toFixed(3)); B_.away('water', fill < .08);
          // the disc slides down the shaft to 2 to 3 mm above the skin
          const skinX = -tip, dx = (skinX - 6 - (1 - q.snug) * 48) - (-56);
          B_.morph('disc', aim(P, DIR, 0, (x, y, z) => [x + Math.min(0, dx) * (1 - q.gone), y, z]), key + dx.toFixed(1));
        }
        if (on && q.loop) {
          const tip = -10 + 62 * q.tubeIn - 8 * q.snug - pull, P = at(tip), straight = (1 - q.fill) , key = tip.toFixed(1) + straight.toFixed(3);
          // while the wire or stylet is inside, the loop is pulled straight; the string draws it shut
          const un = (x, y, z) => x < -30 ? [x, y, z] : [x + straight * y * 1.1, y * (1 - straight), z];
          B_.morph('loop', aim(P, DIR, 45, un), key); B_.morph('string', aim(P, DIR, 45, un), key); B_.morph('lock', aim(P, DIR, 45), tip.toFixed(1));
        }
        // ---- contrast through the tube collects at the back of the stomach ----
        const dye = q.dye * (1 - .5 * q.gone); B_.away('dye', dye < .03); const wf = flat(q.air), o0 = [0, 0, 0];
        B_.morph('dye', (x, y, z, o) => { const w = Math.cbrt(dye) * (1 + .13 * Math.sin(Math.atan2(y, z) * 9) * Math.cos(x * 3)); wf(-6 + x * 17 * w, -76 + y * 7 * w, 12 + z * 24 * w, o0); o[0] = o0[0]; o[1] = o0[1]; o[2] = o0[2]; }, dye.toFixed(3) + k);
        B_.mist('omentum', true);
      },
      read(u, s) {
        const q = state(u, s), out = [];
        const path = q.air > .8 ? ['stomach against the wall', 'good'] : ['colon lies in front', 'warn'];
        if (u < 1.05 || s.air === 'empty') out.push(['Window to the stomach', path[0], path[1]]);
        if (u < 1.05) out.push(['Air in the stomach', s.air === 'full' ? `${Math.round(q.air * 100)} % of full` : 'none', q.air > .8 ? 'good' : '']);
        if (u >= 1.1 && u < 3) out.push(['T-fasteners in', `${q.tf.filter(v => v > .9).length} of 3`]);
        if (u >= 2.1 && u < 4.05) out.push(['Needle and wire', s.air === 'empty' ? 'would pass through colon' : q.wire > .9 ? 'wire coiled in the stomach' : q.needle > .9 ? 'needle in the stomach' : 'on the way', s.air === 'empty' ? 'warn' : '']);
        if (u >= 3.2 && u < 4.05) out.push(['Track', 'widened past the tube size']);
        if (u >= 4.5 && u < 6.2) out.push(q.loop ? ['Loop', q.fill > .9 ? 'locked' : 'closing', q.fill > .9 ? 'good' : ''] : ['Water in balloon', `${(q.fill * 8).toFixed(0)} mL`, q.fill > .9 ? 'good' : '']);
        if (u >= 5.55 && u < 6.3) out.push(['Contrast', q.dye > .6 ? 'fills folds, none outside' : 'going in', q.dye > .6 ? 'good' : '']);
        if (u >= 6.3) out.push(['Tube', q.gone > .5 ? 'fallen out' : 'in place', q.gone > .5 ? 'warn' : 'good'], ['Track', 'not formed before about 4 weeks', 'warn'], ['T-fasteners', 'still hold stomach to wall']);
        return out.slice(0, 6);
      },
      rest: { kind: 'xray', name: 'Radiograph', at: [-70, 0, -10], size: 250, plain: true, dir: [0, 1, 0], up: [0, 0, -1], text: 'tubes and tools on the table' },
      watch: (u, s) => u < 1.05 ? { kind: 'ct', name: 'CT, side view', at: [-4, 20, 4], u: [-1, 0, 0], v: [0, -1, 0], size: 170, level: 20, width: 500, text: 'front at the top, head to the left: air is black' }
        : u > 5.5 && u < 6.25 ? { kind: 'xray', name: 'Fluoroscopy, front', at: [-6, -55, 8], dir: [0, 1, 0], up: [1, 0, 0], size: 125, plain: false, iodine: 1, text: 'contrast outlines the folds of the stomach' }
          : { kind: 'xray', name: 'Fluoroscopy, side', at: [-2, -38, 0], dir: [0, 0, 1], up: [0, 1, 0], size: 150, plain: true, iodine: 1, gain: 1, text: u < 2.1 ? 'T-fasteners hold the stomach to the wall' : u < 3.2 ? 'needle and wire in the gas of the stomach' : u < 4.05 ? 'dilator over the wire' : u < 6.3 ? 'tube in the stomach, disc on the skin' : 'the tube has come out' },
    },
  };
  let LV, PA;
})();
