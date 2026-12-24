// Tunnelled, cuffed haemodialysis catheter, the tools that place it through the right internal jugular vein, and the blood it carries.
// Facts the shapes and numbers follow (no maker's drawing was used):
//   14.5 F (4.8 mm), two lumens divided by a septum, radiopaque polyurethane, white tissue cuff, flows up to 500 mL/min, peel-away sheath with a valve that does not seal fully     Merit ProGuide instructions for use
//   exit 8 to 10 cm below the collarbone, cuff at least 2 to 3 cm from the exit, wire to the junction of cava and atrium, tip at that junction or in the right atrium     same
//   tip in the mid right atrium; dysfunction: under 300 mL/min at a pre-pump pressure more negative than -250 mmHg (the 2006 definition it quotes); citrate or heparin lock     KDOQI vascular access 2019
//   recirculation at 300 mL/min: 1.2 % with the lines the right way, 24.9 % swapped      Enfermeria Nefrologica 2012;15(1):28 (28 catheters)
//   lumen shape, inner radius 1.85 mm and blood viscosity 3.5 mPa s are assumed
// Seen from: +y is the front of the chest, +x towards the head, +z towards the patient's left.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, smooth } = IR;
  const A = [.05, .6], B = [.18, .75], C = [.32, .88];
  const LH = 310, L1 = 130, R = 28, RO = 2.42, RI = 1.9, SPLIT = 28, MMHG = 133.32;

  // ---------- the catheter is built bent into a U, as it lies in its tray; s = distance from the tip ----------
  const U = (s, lat, y, o) => {
    if (s <= L1) { o[0] = -s; o[2] = lat; } else if (s >= L1 + Math.PI * R) { o[0] = -L1 + (s - L1 - Math.PI * R); o[2] = -2 * R - lat; } else { const a = (s - L1) / R; o[0] = -L1 - Math.sin(a) * (R + lat); o[2] = -R + Math.cos(a) * (R + lat); }
    o[1] = y; return o;
  };
  const unU = (x, y, z) => x >= -L1 ? (z > -R ? [-x, z] : [L1 + Math.PI * R + x + L1, -2 * R - z]) : [L1 + R * Math.atan2(-(x + L1), z + R), Math.hypot(x + L1, z + R) - R];
  /** The U as a track from x = a to x = b (x = minus the distance from the tip). */
  const UT = (a, b) => ({ len: b - a, at(t, q) { const s = -(a + t), k = s <= L1 ? 0 : s >= L1 + Math.PI * R ? Math.PI : (s - L1) / R, p = U(s, 0, 0, [0, 0, 0]); q[0] = p[0]; q[1] = 0; q[2] = p[2]; q[3] = 0; q[4] = 1; q[5] = 0; q[6] = -Math.sin(k); q[7] = 0; q[8] = Math.cos(k); q[9] = Math.cos(k); q[10] = 0; q[11] = Math.sin(k); return q; }, get pts() { const q = []; return [0, .25, .5, .75, 1].map(f => { this.at(f * (b - a), q); return [q[0], q[1], q[2]]; }); } });
  const along = (p, mat, a, b, ri, th, o = {}) => p.put(mat, Kit.G.vessel(UT(a, b), () => ri, () => th, { n: o.n || Math.max(4, Math.ceil((b - a) / 2)), seg: o.seg || 32, from: o.from, arc: o.arc }));
  const solid = (p, mat, a, b, r, o = {}) => p.put(mat, Kit.G.rod(UT(a, b), typeof r === 'function' ? (t, g) => r(a + t * (b - a), g) : () => r, { n: o.n || Math.max(4, Math.ceil((b - a) / 2)), seg: o.seg || 20 }));

  // ---------- the way through the patient ----------
  const EXIT = [40, 15, 19], VENA = [126, 4, 38.5];
  const IN = [EXIT, [56, 11.5, 22], [78, 11, 26.5], [100, 9, 31], [118, 7, 35.5], VENA, [127, -5, 40], [117, -13, 41], [97, -23, 45], [82, -33, 48], [64, -49, 55], [46, -62, 59], [20, -70, 60], [-8, -76, 60], [-32, -80, 63], [-60, -92, 72], [-105, -102, 78]];
  let WAY;
  const way = () => {
    if (WAY) return WAY;
    const len = a => Kit.track(a, { n: 200 }).len, tipAt = k => len(IN.slice(0, k + 1));
    const ra = tipAt(14) - 12, lead = LH - ra, pre = 380, start = [EXIT[0] - pre, 17, 8];
    const T = Kit.track([start, [EXIT[0] - 90, 19, 12], [EXIT[0] - lead, 17, 15], ...IN], { n: 800 });
    const q = [], near = P => { let best = 0, d = 1e9; for (let s = 0; s <= T.len; s += .5) { T.at(s, q); const e = Math.hypot(q[0] - P[0], q[1] - P[1], q[2] - P[2]); if (e < d) { d = e; best = s; } } return best; };
    const exit = near(EXIT), Z = exit - lead, E = exit - Z, V = near(VENA) - Z, cvj = near([-8, -76, 60]) - Z, mid = near([-27, -79, 62]) - Z, svc = near([33, -66, 59.5]) - Z;
    return WAY = { T, Z, E, V, tail: LH - V, tip: { ra: mid, cvj, svc }, cuff: LH - (E + 25), ivc: T.len - Z, start: near(VENA) };
  };
  const norm = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /** Middle of the catheter at arc a (mm from the hub) while d mm of it have still to come and a loop of Lp mm stands out of the neck; k: how far the end reaches down the vein. */
  const centre = (a, d, Lp, k) => {
    const W = way(), q = [], at = s => { W.T.at(W.Z + s, q); return [q[0], q[1], q[2]]; };
    if (a < 0 && !d) { const p = at(0), e = at(1); return [p[0] + (e[0] - p[0]) * a, p[1] + (e[1] - p[1]) * a, p[2] + (e[2] - p[2]) * a]; }
    const s = a - d;
    if (s <= W.V) return at(s);
    if (s <= W.V + Lp) { const t = (s - W.V) / Lp, p = at(W.V), h = Math.sin(Math.PI * t); return [p[0] - Lp * .16 * h, p[1] + Lp * .36 * h, p[2] - Lp * .2 * Math.sin(2 * Math.PI * t)]; }
    return at(W.V + (s - Lp - W.V) * k);
  };
  /** Point function for B.morph: from the built U into the patient. extra(x, y, z): a change of the built point first.
      The path and its frame are worked out every 1.5 mm and read off between, so that a whole catheter moves in a moment. */
  const paths = new Map();
  const inside = (d, Lp, k, extra) => {
    const key = d.toFixed(1) + Lp.toFixed(1) + k.toFixed(3); let T = paths.get(key);
    if (!T) { if (paths.size > 6) paths.delete(paths.keys().next().value); paths.set(key, T = []); }
    const STEP = 1.5, A0 = -120, make = i => { const a = A0 + i * STEP, c = centre(a, d, Lp, k), f = centre(a + .8, d, Lp, k), g = centre(a - .8, d, Lp, k), t = norm([f[0] - g[0], f[1] - g[1], f[2] - g[2]]), v = norm(cross(t, [.05, 1, .25])), u = cross(v, t); return T[i] = [c[0], c[1], c[2], u[0], u[1], u[2], v[0], v[1], v[2]]; };
    return (x, y, z, o) => {
      if (extra) [x, y, z] = extra(x, y, z);
      const [s, lat] = unU(x, y, z), h = Math.max(0, (LH - s - A0) / STEP), i = Math.floor(h), f = h - i, P = T[i] || make(i), Q = T[i + 1] || make(i + 1);
      for (let j = 0; j < 3; j++) o[j] = P[j] + (Q[j] - P[j]) * f + (P[3 + j] + (Q[3 + j] - P[3 + j]) * f) * y + (P[6 + j] + (Q[6 + j] - P[6 + j]) * f) * lat;
    };
  };
  const CATH = ['shaft', 'septum', 'tip', 'eyes', 'cuff', 'hub', 'wings', 'legA', 'legV', 'clampA', 'clampV', 'luerA', 'luerV', 'capA', 'capV', 'lumA', 'lumV'];
  const HUB = L1 + Math.PI * R, HX = LH - HUB - L1;          // x of the hub in the built shape
  const LEG = s => [[HX + 12, 0, -2 * R + s * 1.6], [HX + 24, 0, -2 * R + s * 6], [HX + 42, 0, -2 * R + s * 14], [HX + 70, 0, -2 * R + s * 17]];
  const skinY = (x, z) => { const k = x < 70 ? 19 : x < 100 ? 19 - (x - 70) / 30 * 4 : x < 118 ? 15 - (x - 100) / 18 * 4 : x < 135 ? 11 - (x - 118) / 17 * 4 : 7 - (x - 135) * .1; return k - Math.pow(Math.max(0, Math.abs(z - 34) - 8) / 48, 2) * 9; };
  const IJV = [[97, -23, 45], [112, -16, 42], [126, -11.5, 40], [145, -12, 37], [168, -14, 35]], CCA = [[62, -55, 68], [97, -26, 56], [118, -20, 52.5], [145, -20, 50], [168, -21, 48]];
  // the needle line into the neck: from outside (s = 0) down into the vein
  const ENTRY = [[158, 34.5, 36], [96, -38.7, 42.8]], entryDir = () => norm([0, 1, 2].map(i => ENTRY[1][i] - ENTRY[0][i]));
  const onEntry = depth => { const d = entryDir(), P = [118, -12.7, 41]; return [0, 1, 2].map(i => P[i] + d[i] * depth); };
  const lineTrack = (p, d) => Kit.track([[p[0] - d[0] * 300, p[1] - d[1] * 300, p[2] - d[2] * 300], p], { n: 4 });
  /** Put a straight part (tip at x = 0) with its tip at P, pointing along d. */
  const aim = (P, d, more) => { const v = norm(cross(d, [0, 0, 1])), w = cross(v, d); return (x, y, z, o) => { if (more) [x, y, z] = more(x, y, z); o[0] = P[0] + d[0] * x + v[0] * y + w[0] * z; o[1] = P[1] + d[1] * x + v[1] * y + w[1] * z; o[2] = P[2] + d[2] * x + v[2] * y + w[2] * z; }; };

  /** Pressure lost along one D-shaped lumen (Pa). Q in mL/s. Laminar flow in a half circle of radius 1.85 mm. */
  const drop = (Q, len) => { const r = .00185, area = Math.PI * r * r / 2, dh = 2 * Math.PI * r / (Math.PI + 2); return 31.5 * .0035 * (Q * 1e-6 / area) * len / (dh * dh); };

  const state = (u, s) => {
    const W = way(), leg = Bench.leg, Q = +s.flow;
    const press = u < 1 ? Math.max(s.probe === 'press' ? 1 - leg(u, .7, .95) : 0, IR.hill(u, .45, .35)) : 0;
    const needle = leg(u, .62, 1), needleOut = leg(u, 1.55, 1.85);
    const wire = leg(u, 1.1, 1.9), wireOut = leg(u, 4.3, 4.6);
    const tun = leg(u, 2.3, 3), feed = leg(u, 4.6, 5.15), peel = leg(u, 4.95, 5.55);
    const k = feed > .999 ? (W.tip[s.tip] - W.V) / W.tail : 1;
    const d = (LH - W.E) * (1 - tun), Lp = W.tail * (1 - feed);
    const sheath = leg(u, 3.3, 3.9), dil = leg(u, 4.05, 4.4), flush = leg(u, 5.6, 6), lock = leg(u, 6.1, 6.45), run = leg(u, 6.6, 7);
    const dp = drop(Q / 60, .36), cuffCm = 2.5;
    return { u, press, needle, needleOut, wire, wireOut, tun, feed, peel, k, d, Lp, sheath, dil, flush, lock, run, Q, dp, cuffCm, open: u > 5.55 && u < 6.3 || u > 6.75, running: u > 6.75 };
  };

  MACHINES.dialysis = {
    id: 'dialysis', unit: 1, floor: -14, ao: .016, dot: .7,
    view: { dir: [.05, 1, .55], open: [.1, 1, .6], laid: [.02, 1, .55], cut: [.02, 1, .2], list: ['shaft', 'hub', 'cuff', 'clampA', 'clampV', 'slice', 'tunneler', 'sheath'], list2: ['shaft', 'septum', 'tip', 'cuff', 'slice', 'sheath', 'valve', 'needle'] },
    cut: { a: [0, 1, 0], b: [1, 0, 0], at: [-80, 0, 0], range: 90 },
    systems: [['cath', 'Catheter'], ['ends', 'Hub and lines'], ['cross', 'Cut across the shaft'], ['tools', 'Placing tools'], ['scan', 'Ultrasound'], ['vessel', 'Veins and arteries'], ['body', 'Neck and chest']],
    frames: {},
    build(K) {
      const W = way();
      // ---------- shaft ----------
      const PU = 'plastic#d9d2c0', S = { sys: 'cath' };
      K.part('shaft', { ...S, film: 'titanium', t: C, to: [0, 0, 0], pin: [-70, 3, 0], look: [.1, 1, .6] }, p => { along(p, PU, -(LH - 4), -SPLIT, RI, RO - RI, { n: 190 }); along(p, PU, -SPLIT, -3, RI, RO - RI, { from: 0, arc: 180, n: 24, seg: 20 }); });
      K.part('septum', { ...S, film: 'titanium', t: B, to: [0, 14, 0], pin: [-100, 2.4, 0], look: [.1, 1, .5] }, p => solid(p, 'plastic#b9ae98', -(LH - 4), -3, (x, g) => 1 / Math.max(Math.abs(Math.cos(g * D)) / 1.95, Math.abs(Math.sin(g * D)) / .24), { n: 190, seg: 28 }));
      K.part('tip', { ...S, film: 'titanium', t: A, to: [14, 4, 0], pin: [-1.5, 2.6, 1.5], look: [.5, .7, .7] }, p => { along(p, PU, -3, -.6, RI, RO - RI, { from: 0, arc: 180, seg: 20 }); along(p, PU, -.6, 0, 1.1, RO - 1.3, { from: 0, arc: 180, seg: 20 }); along(p, 'plastic#b9ae98', -SPLIT - .8, -SPLIT, .3, RO - .35, { from: 180, arc: 8, seg: 6 }); });
      K.part('eyes', { ...S, t: B, to: [0, 10, 14], pin: [-14, 1, 3.4], look: [0, .4, 1] }, p => { for (const [x, z] of [[-9, 1], [-16, 1], [-36, -1], [-43, -1]]) p.torus('black', .85, .22, [x, 0, z * 2.38], { ax: 'z' }); });
      K.part('cuff', { ...S, t: B, to: [0, 16, 0], pin: [-W.cuff, 3.6, 0], look: [.1, .8, 1] }, p => { along(p, 'dacron#eceee8', -W.cuff - 4, -W.cuff + 4, RO - .02, .85, { n: 10 }); for (let i = 0; i < 140; i++) { const s = W.cuff - 3.8 + (i * .37) % 7.6, a = i * 2.39996, q = U(s, Math.sin(a) * 3.25, Math.cos(a) * 3.25, [0, 0, 0]); p.ball('dacron#f6f7f2', .32, q, { n: 6 }); } });
      // ---------- hub and extension legs ----------
      const E = { sys: 'ends' };
      K.part('hub', { ...E, t: C, to: [0, 0, 0], pin: [HX + 5, 6, -2 * R], look: [.2, 1, .8] }, p => p.in([HX - 5, 0, -2 * R], null, () => { p.lathe('plastic#e9e4d6', [[0, 0], [RO + .1, 0], [4, 5], [6, 13], [5.6, 19], [3, 20], [0, 20]], null, { ax: 'x', seg: 40 }); }));
      K.part('wings', { ...E, t: A, to: [0, 16, 0], pin: [HX + 4, 2, -2 * R - 13], look: [.2, 1, -.4] }, p => { for (const k of [-1, 1]) p.ext('silicone#dfe5e8', Kit.P2.rrect(9, 11, 3.5), 1.6, [HX + 4, -2.4, -2 * R + k * 8.6], { ax: 'y', b: .5, holes: [Kit.P2.circle(1.6, 16)] }); p.box('silicone#dfe5e8', [9, 1.4, 8], [HX + 4, -3, -2 * R], { r: .4 }); });
      for (const [id, s, col, name] of [['A', 1, '#d63a32', 'ARTERIAL'], ['V', -1, '#2f62c8', 'VENOUS']]) {
        const P = LEG(s), end = P[P.length - 1];
        K.part('leg' + id, { ...E, t: B, to: [16, 6, s * 8], pin: [P[2][0] - 6, 3, P[2][2]], look: [.2, 1, s * .4] }, p => p.pipe('silicone#e4eef3', P, 2.6, { n: 40, seg: 20 }));
        K.part('clamp' + id, { ...E, t: A, to: [12, 22, s * 14], pin: [P[2][0], 6.5, P[2][2]], look: [.2, 1, s * .5] }, p => p.in([P[2][0], 0, P[2][2]], [0, -s * 16, 0], () => { const m = 'plastic' + col; p.box(m, [7, 1.6, 13], [0, 4.1, 0], { r: .7 }).box(m, [7, 1.6, 13], [0, -4.1, 0], { r: .7 }).box(m, [7, 9.6, 1.8], [0, 0, -6.6], { r: .7 }).box(m, [2.4, 1.2, 2.4], [0, 3, 0], { r: .5 }).box(m, [2.4, 1.2, 2.4], [0, -3, 0], { r: .5 }).box(m, [7, 3, 1.8], [0, -2.6, 6.2], { r: .6 }); p.decal(L.text(id === 'A' ? '1.7 mL' : '1.8 mL', { px: 60, c: '#ffffff' }), 6.4, [0, 4.95, 0], { rot: [-90, 0, 0] }); }));
        K.part('luer' + id, { ...E, t: B, to: [30, 8, s * 10], pin: [end[0] + 6, 5.5, end[2]], look: [.3, 1, s * .4] }, p => IR.luerF(p, [end[0] - 1, 0, end[2]], null, { mat: 'plastic' + col }));
        K.part('cap' + id, { ...E, t: A, to: [48, 10, s * 12], pin: [end[0] + 14, 4, end[2]], look: [.3, 1, s * .4] }, p => p.in([end[0] + 9.5, 0, end[2]], null, () => { p.lathe('plastic' + col, [[0, 0], [4.6, 0], [4.6, 6], [3.8, 7], [0, 7]], null, { ax: 'x', seg: 32 }); p.around(16, 4.6, q => q.box('plastic' + col, [5, .5, .9], [2.8, 0, 0], { r: .2 }), { ax: 'x' }); }));
      }
      // blood standing in the lumens
      for (const [id, a0, col] of [['lumA', 180, 'blood#b3121c'], ['lumV', 0, 'blood#3b4fa8']]) K.part(id, { sys: 'cath', cut: false, tag: false, film: false }, p => { const z = a0 ? -1 : 1; p.put(col, Kit.G.rod({ len: LH - (a0 ? SPLIT : 2), pts: [[0, 0, 0], [1, 0, 0]], at: (t, q) => { UT(-LH + 4, a0 ? -SPLIT : -2).at(t * (LH - 4 - (a0 ? SPLIT : 2)) / (LH - (a0 ? SPLIT : 2)), q); q[0] += q[6] * z * .95; q[2] += q[8] * z * .95; return q; } }, () => .8, { n: 150, seg: 10 })); });
      // ---------- the cut across the shaft, six times as large ----------
      K.part('slice', { sys: 'cross', t: A, to: [0, 18, 0], pin: [-60, 16, 32], look: [1, .5, .4], film: false }, p => p.in([-60, 2, 34], [0, 0, 90], () => {
        tube(p, PU, -5, 5, RI * 6, RO * 6, { n: 2, seg: 64 }); p.box('plastic#b9ae98', [10, RI * 12 - .2, 2.6], [0, 0, 0], { r: .2 });
        for (const [k, c] of [[-1, '#b3121c'], [1, '#3b4fa8']]) p.ext('blood' + c, Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI; return [k * (1.5 + Math.sin(a) * (RI * 6 - 1.9)), Math.cos(a) * (RI * 6 - .4)]; }), 6, [0, 0, 0], { ax: 'x' });
        p.decal(L.text('CUT ACROSS × 6', { px: 60, c: '#eaf4ff' }), 30, [5.6, 0, 19], { rot: [-90, 0, -90] });
      }));
      // ---------- tools ----------
      const T = { sys: 'tools' };
      const Z = 62;
      K.part('needle', { ...T, cut: false, t: A, to: [0, 12, 8], pin: [-20, 1.2, Z], look: [.1, 1, .5] }, p => p.in([0, 0, Z], null, () => { p.put('steel#d5dbe0', LN.ground(IR.line(-70, 0), .42, .64, [-1.6, 0, 0], norm([1, .55, 0]), { n: 40, seg: 16 })); IR.luerF(p, [-78, 0, 0], null, { mat: 'acrylic#dfeaf2' }); for (let i = 1; i < 4; i++) tube(p, 'steel#eef2f4', -i * 1.4 - 1, -i * 1.4 - .4, .64, .72, { n: 2, seg: 16 }); }));
      K.part('wire', { ...T, cut: false, t: B, to: [0, 6, 16], pin: [-60, 1, Z + 14], look: [.1, 1, .6], film: 'steel' }, p => p.in([0, 0, Z + 14], null, () => IR.wire(p, 150, .9, { floppy: 30, n: 260 })));
      K.part('dilator', { ...T, t: A, to: [0, 14, 20], pin: [-50, 3, Z + 28], look: [.1, 1, .6] }, p => p.in([0, 0, Z + 28], null, () => { tube(p, 'plastic#3f8f7a', -120, 0, .55, x => x < -22 ? 2.55 : .75 + 1.8 * (-x / 22), { n: 70, seg: 24 }); IR.luerF(p, [-130, 0, 0], null, { mat: 'plastic#3f8f7a' }); }));
      K.part('sheath', { ...T, t: B, to: [0, 22, 24], pin: [-60, 4.5, Z + 46], look: [.1, 1, .6] }, p => p.in([0, 0, Z + 46], null, () => { for (const from of [2, 182]) tube(p, 'ptfe#e8e3d8', -100, -8, 2.62, x => x > -12 ? 2.95 - .25 * (x + 12) / 4 : 2.98, { n: 46, seg: 22, from, arc: 176 }); }));
      K.part('valve', { ...T, t: A, to: [-10, 30, 24], pin: [-108, 8, Z + 46], look: [.1, 1, .6] }, p => p.in([-106, 0, Z + 46], null, () => { tube(p, 'plastic#3f8f7a', -5, 7, 2.7, 5.2, { n: 4, seg: 32 }); p.cyl('silicone#8a9aa4', 3.4, 1.4, [-3, 0, 0], { ax: 'x', b: .4 }); for (const k of [-1, 1]) p.ext('plastic#3f8f7a', Kit.P2.rrect(9, 13, 3), 2, [2, -1, k * 10.5], { ax: 'y', b: .6 }); }));
      K.part('tunneler', { ...T, t: C, to: [20, 16, 30], pin: [-30, 2.4, Z + 70], look: [.1, 1, .6] }, p => p.in([60, 0, Z + 70], null, () => { const w = []; for (let i = 0; i <= 20; i++) { const x = -i * 9; w.push([x, 0, i > 3 ? 0 : 0]); } p.put('steel#cfd5da', Kit.G.rod(w, t => t < .015 ? 1.2 + t / .015 : 2.2, { n: 80, seg: 20 })); for (let i = 0; i < 3; i++) IR.rod(p, 'steel#cfd5da', -180 - 4 - i * 3.4, -180 - 1.6 - i * 3.4, x => 1.3 + .8 * (x + 184 + i * 3.4) / 2.4, { n: 4, seg: 20 }); IR.rod(p, 'steel#cfd5da', -194, -180, 1.2, { n: 4, seg: 16 }); }));
      // ---------- ultrasound ----------
      const PB = { sys: 'scan', cut: false, film: false };
      K.part('probe', { ...PB, t: A, to: [0, 18, -30], pin: [118, 46, 38], look: [.6, .5, -.5] }, p => p.in([118, 11.5, 38], null, () => { p.box('plastic#e7ebee', [12, 14, 42], [0, 12, 0], { r: 4 }); p.box('plastic#cfd6dc', [11, 36, 24], [0, 36, 0], { r: 5 }); p.pipe('rubber#2a3138', [[0, 54, 0], [0, 68, 0], [-14, 80, -10], [-40, 78, -22]], 2.6, { n: 30, seg: 12 }); }));
      K.part('face', { ...PB, t: A, to: [0, 6, -30], pin: [118, 13, 56], look: [.6, .4, -.5] }, p => p.box('silicone#3a4650', [9, 4, 38], [118, 13.4, 38], { r: 1.6 }));

      // ---------- the patient ----------
      const F = Kit.sdf, V = { sys: 'vessel', cut: false }, BD = { sys: 'body', cut: false };
      K.part('veins', { ...V, pin: [30, -60, 66] }, p => {
        if (!VT) { const Tr = Kit.tree([{ way: [[-32, -80, 62], [-8, -76, 60], [20, -70, 60], [46, -62, 59], [58, -55, 56]], r: 9.5 }, { way: [[-32, -80, 62], [-60, -92, 72], [-108, -103, 79]], r: 9 }, { way: [[46, -62, 59], [64, -49, 55], [82, -33, 48], [99, -22, 44.6]], r: 7.4 }, { way: [[82, -33, 48], [84, -34, 20], [78, -42, -22], [62, -60, -55]], r: 5.5 }, { way: [[46, -62, 59], [66, -45, 76], [80, -32, 105], [86, -30, 160]], r: 6.5 }], { wall: 1.7, blend: 5 });
          const up = (w, r) => F.way(w.map(a => [a[0], a[1] + r * .95, a[2]]), r * .9);
          VT = Kit.G.field(F.cut(.6, Tr.wall, F.or(3, up([[-60, -92, 72], [-34, -80, 62], [-8, -76, 60], [20, -70, 60], [46, -62, 59], [64, -49, 55], [82, -33, 48], [101, -21, 44]], 8), up([[46, -62, 59], [66, -45, 76], [80, -32, 105]], 6.5))), 1); }
        p.put('veinin', VT);
      });
      K.part('jug', { ...V, pin: [152, -5, 36] }, p => p.put('veinin', Kit.G.vessel(Kit.track(IJV, { n: 80 }), () => 6.6, () => .9, { n: 90, seg: 40 })));
      K.part('jugblood', { ...V, tag: false }, p => p.put('blooded#5a2f6a', Kit.G.rod(IJV, () => 6.5, { n: 90, seg: 32 })));
      K.part('carotid', { ...V, pin: [150, -14, 50] }, p => p.put('artery', Kit.G.vessel(Kit.track(CCA, { n: 80 }), () => 3.6, () => 1.2, { n: 90, seg: 32 })));
      K.part('cblood', { ...V, tag: false }, p => p.put('blood#8a1620', Kit.G.rod(CCA, () => 3.55, { n: 90, seg: 24 })));
      K.part('skin', { ...BD, tag: false, pin: [20, 19, 56] }, p => p.put('skin', LN.slab(-55, 175, -8, 82, skinY, (x, z) => skinY(x, z) - 1.8, { cell: 3 })));
      K.part('neck', { ...BD, tag: false, pin: [150, -30, 62] }, p => { p.put('fat', LN.slab(92, 165, 12, 74, (x, z) => skinY(x, z) - 1.82, (x, z) => skinY(x, z) - 8, { cell: 4 })); p.put('muscle', LN.slab(92, 165, 12, 74, (x, z) => skinY(x, z) - 8.02, () => -38, { cell: 4 })); });
      K.part('bones', { ...BD, pin: [83, -3, 58] }, p => {
        const bone = (w, r, n = 30) => p.put('bone', Kit.G.rod(w, r, { n, seg: 14 }));
        bone([[88, -8, 80], [82, -4, 55], [81, -3, 30], [88, -8, 4], [96, -30, -28]], t => 5.6 + 1.2 * Math.pow(Math.abs(t - .45) * 2, 2)); bone([[88, -8, 90], [82, -4, 115], [81, -3, 140], [88, -8, 166]], 5.8);
      } );
      K.part('ribs', { ...BD, tag: false, pin: [22, -40, -30] }, p => { const bone = (w, r, n = 30) => p.put('bone', Kit.G.rod(w, r, { n, seg: 14 })); bone([[-75, -9, 85], [-20, -8, 85], [40, -9, 85], [80, -11, 85]], (t, a) => 1 / Math.hypot(Math.cos(a * D) / 12, Math.sin(a * D) / 4.5));
        bone([[-150, -158, 85], [-40, -150, 85], [70, -148, 85], [175, -136, 85]], t => 15 + 3.5 * Math.pow(Math.abs(Math.sin(t * Math.PI * 13)), .5), 110);
        for (const x of [-105, -63, -20, 22, 60]) for (const side of [-1, 1]) { const Zs = z => side < 0 ? z : 170 - z; bone([[x + 34, -150, Zs(68)], [x + 22, -156, Zs(25)], [x + 8, -125, Zs(-52)], [x, -80, Zs(-68)], [x - 2, -40, Zs(-56)], [x, -24, Zs(-32)], [x, -22, Zs(12)], [x - 3, -20, Zs(50)], [x - 8, -12, Zs(76)]], 4.6, 60); }
      });
      K.part('lungs', { ...BD, tag: false, film: false, pin: [-20, -80, -40] }, p => { LU = LU || [Kit.G.field(F.rough(F.egg([-6, -100, 0], [98, 52, 50]), 1.5, 30), 4), Kit.G.field(F.rough(F.egg([-6, -100, 178], [98, 52, 50]), 1.5, 30), 4)]; for (const g of LU) p.put('lung', g); });
      K.part('heart', { ...BD, tag: false, pin: [-60, -55, 100] }, p => { HT = HT || [Kit.G.field(F.rough(F.or(10, F.egg([-66, -82, 108], [34, 30, 38]), F.egg([-44, -86, 114], [28, 26, 26])), .8, 18), 3.5), Kit.G.field(F.rough(F.egg([-38, -80, 66], [25, 22, 25]), .6, 12), 2.5)]; p.put('muscle#8c3a38', HT[0]); p.put('blooded#7a2540', HT[1]); });
      // ---------- flows ----------
      const c = a => centre(a, 0, 0, (W.tip.ra - W.V) / W.tail), line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => c(a + (b - a) * i / n));
      K.flow({ id: 'run', name: 'Blood through the catheter', color: '#ffd9d6', until: .1, r: .8, speed: 40, parts: [], paths: [{ path: [[-44, -80, 62], ...line(LH - SPLIT, 0, 60)] }, { path: [...line(0, LH, 60), [-46, -83, 70]] }] });
      K.flow({ id: 'back', name: 'Recirculation', color: '#ff8a6a', until: .1, r: .8, speed: 30, parts: [], paths: [{ path: [...line(LH - 70, LH - 2, 20), [-30, -73, 68], c(LH - SPLIT - 2), ...line(LH - SPLIT, 0, 60)] }, { path: [...line(0, LH - 40, 50)] }] });
    },
    monitor: { kind: 'xray', at: [-60, 0, 0], size: 250, plain: true, dir: [0, 1, 0], up: [0, 0, -1], text: 'catheter on the table: the polyurethane is radiopaque' },
    use: {
      legs: 7, cut: 'half', floor: null, secs: [3, 2.6, 3.6, 3.6, 3.4, 4.6, 3, 3.6],
      only: ['veins', 'jug', 'jugblood', 'carotid', 'cblood', 'skin', 'neck', 'bones', 'ribs', 'lungs', 'heart', 'lumA', 'lumV'], without: ['slice'],
      set: [
        { k: 'probe', t: 'Probe in step 1', v: 'light', list: [['light', 'Light touch'], ['press', 'Pressing']] },
        { k: 'tip', t: 'Tip', v: 'ra', list: [['ra', 'Right atrium'], ['cvj', 'Cava meets atrium'], ['svc', 'Upper vena cava']] },
        { k: 'flow', t: 'Blood pump', v: '300', list: [['200', '200 mL/min'], ['300', '300 mL/min'], ['400', '400 mL/min']] },
        { k: 'lines', t: 'Lines', v: 'right', list: [['right', 'Red to red'], ['swap', 'Swapped']] },
      ],
      view: { box: [[55.0, -25.0, 45.0], [250, 140, 90]], dir: [.05, 1, .45] },
      look: [{ box: [[118.0, 4.0, 45.0], [80, 76, 60]], dir: [1, 0.5, 0.2] }, { box: [[130.0, 10.0, 43.0], [60, 64, 34]], dir: [0.4, 0.6, 1] }, { box: [[50.0, -40.0, 52.5], [200, 100, 45]], dir: [0.02, 1, 0.35] }, { box: [[40, 10, 28], [200, 40, 60]], dir: [0.02, 1, 0.45] }, { box: [[127.5, 17.5, 40.0], [95, 75, 40]], dir: [0.05, 0.9, 1] }, { box: [[45, -15, 35], [235, 125, 75]], dir: [0.02, 1, 0.5] }, { box: [[32, -30, 32], [220, 110, 85]], dir: [0.02, 1, 0.3] }, { box: [[22, -30, 26], [230, 110, 100]], dir: [0.02, 1, 0.34] }],
      flow: (u, s) => u > 6.75 ? (s.lines === 'swap' ? 'back' : 'run') : '',
      at(B_, u, s) {
        const q = state(u, s), W = way();
        // ---- the catheter ----
        const here = u >= 2.3; B_.away(CATH, !here);
        if (here) {
          const key = [q.d.toFixed(1), q.Lp.toFixed(1), q.k.toFixed(3)].join(), f = inside(q.d, q.Lp, q.k);
          for (const id of ['shaft', 'septum', 'tip', 'eyes', 'cuff', 'hub', 'wings', 'legA', 'legV', 'luerA', 'luerV', 'lumA', 'lumV']) B_.morph(id, f, key);
          for (const [id, sg] of [['A', 1], ['V', -1]]) {
            const P = LEG(sg)[2], shut = q.open ? 0 : 1;
            B_.morph('clamp' + id, inside(q.d, q.Lp, q.k, (x, y, z) => [x, Math.abs(y) < 4 ? y * (1 - .55 * shut * Math.max(0, 1 - Math.abs(z - P[2]) / 5)) : y, z]), key + shut);
            const off = q.u > 6.5 || q.u > 5.5 && q.u < 6.45 ? 1 : 0; B_.away('cap' + id, off); B_.morph('cap' + id, f, key);
          }
        }
        B_.away(['lumA', 'lumV'], u < 5.55);
        // ---- probe, needle, wire ----
        B_.away(['probe', 'face'], u > 1.75);
        B_.away('needle', u < .62 || q.needleOut > .98);
        const dn = entryDir(); B_.morph('needle', aim(onEntry(1.6 - 44 * (1 - q.needle) - 60 * q.needleOut), dn), q.needle.toFixed(3) + q.needleOut.toFixed(3));
        const wireOn = u > 1.1 && q.wireOut < .98; B_.away('wire', !wireOn);
        if (wireOn) {
          if (!WT) WT = Kit.track([[205, 120, 20], [185, 70, 28], [150, 28, 36], [134, 8.5, 38.2], [122, -9, 40.5], [108, -18, 43], [97, -23, 45], [82, -33, 48], [64, -49, 55], [46, -62, 59], [20, -70, 60], [-8, -76, 60], [-32, -80, 63], [-60, -92, 72], [-105, -102, 78]], { n: 400 });
          const vein = Kit.track([[134, 8.5, 38.2], [122, -9, 40.5], [108, -18, 43]], { n: 20 }).len, q0 = []; let s0 = 0, best = 1e9; for (let a = 0; a < 200; a += 1) { WT.at(a, q0); const e = Math.hypot(q0[0] - 118, q0[1] + 12.7, q0[2] - 41); if (e < best) { best = e; s0 = a; } }
          const tip = s0 + (WT.len - 4 - s0) * q.wire - (WT.len - s0 + vein) * q.wireOut; B_.thread('wire', WT, Math.max(1, tip), { key: tip.toFixed(1), pre: (x, y, z, o) => { o[0] = x < -30 ? -30 + (x + 30) * 2.3 : x; o[1] = y; o[2] = z - 76; } });
        }
        // ---- tunneller: ahead of the catheter's tip on the way through the tunnel ----
        const tn = u > 2.05 && u < 3.25; B_.away('tunneler', !tn);
        if (tn) {
          const tipArc = LH - q.d, pull = Bench.leg(u, 3, 3.2) * 90, f = (x, y, z, o) => { const a = tipArc + pull + (x - 60) + 196, c = centre(a, 0, W.tail, 1), g = centre(a + 1, 0, W.tail, 1), t = norm([g[0] - c[0], g[1] - c[1], g[2] - c[2]]), v = norm(cross(t, [.05, 1, .25])), w = cross(v, t); o[0] = c[0] + w[0] * y + v[0] * (z - Z_); o[1] = c[1] + w[1] * y + v[1] * (z - Z_); o[2] = c[2] + w[2] * y + v[2] * (z - Z_); };
          B_.morph('tunneler', f, q.d.toFixed(1) + pull.toFixed(1));
        }
        // ---- dilator and sheath with its valve ----
        const sh = u > 3.3 && q.peel < .98, di = u > 3.3 && q.dil < .98; B_.away(['sheath', 'valve'], !sh); B_.away('dilator', !di);
        const deep = -70 * (1 - q.sheath) + 16;
        if (di) B_.morph('dilator', aim(onEntry(deep + 9 - 120 * q.dil), dn, (x, y, z) => [x, y, z - 90]), deep.toFixed(1) + q.dil.toFixed(3));
        if (sh) {
          const p = q.peel, hubAt = onEntry(deep - 62);
          B_.morph('sheath', aim(onEntry(deep), dn, (x, y, z) => { const zz = z - 108, k = Math.max(0, (-x - 100 * (1 - p)) / 30), g = zz >= 0 ? 1 : -1; return [x * .62 - 34 * p, y, zz + g * Math.min(14, k * 8) * p]; }), deep.toFixed(1) + p.toFixed(3));
          B_.morph('valve', aim(hubAt, dn, (x, y, z) => { const zz = z - 108, g = zz >= 0 ? 1 : -1; return [x + 106 - 34 * p, y, zz + g * 16 * p]; }), deep.toFixed(1) + p.toFixed(3));
        }
        // ---- the neck vein gives way to the probe ----
        const squash = (x, y, z, o) => { const k = q.press * IR.hill(x, 118, 22), cy = -14.5; o[0] = x; o[1] = y > cy ? cy + (y - cy) * (1 - .86 * k) - 0 : y; o[2] = z + (z - 40.5) * .22 * k; };
        B_.morph('jug', squash, q.press.toFixed(3)); B_.morph('jugblood', squash, q.press.toFixed(3));
        const sink = (x, y, z, o) => { o[0] = x; o[1] = y - q.press * 4.5; o[2] = z; }; B_.morph('probe', sink, q.press.toFixed(3)); B_.morph('face', sink, q.press.toFixed(3));
        // ---- what is seen of the body ----
        const us = u < 1.75;
        B_.mist(['skin', 'lungs', 'heart', 'jugblood', 'ribs'], true); B_.mist('jug', u >= 1); B_.mist('bones', us); B_.away('neck', !us); B_.mist('neck', us); B_.away('lungs', us);
        B_.tint('lumA', s.lines === 'swap' && q.running ? '#5a2a7a' : null, .8);
      },
      read(u, s) {
        const q = state(u, s), W = way(), out = [];
        if (u < 1) out.push(['Jugular vein', q.press > .5 ? 'flattens' : 'open, lateral to the artery', 'good'], ['Carotid artery', 'round, pulsing']);
        if (u >= 1 && u < 1.55) out.push(['Needle tip', 'in the vein', 'good']);
        if (u >= 1.55 && u < 2.3) out.push(['Wire tip', q.wire > .97 ? 'inferior vena cava' : 'on its way']);
        if (u >= 2.3 && u < 4.6) out.push(['Cuff', q.tun < .99 ? 'being drawn in' : `${q.cuffCm} cm from the exit`, q.tun < .99 ? '' : 'good']);
        if (u >= 3.3 && u < 5.5) out.push(['Sheath valve', 'slows blood and air, no full seal', 'warn']);
        if (u >= 5.15) out.push(['Tip', { ra: 'right atrium', cvj: 'cava meets atrium', svc: 'upper vena cava' }[s.tip], s.tip === 'svc' ? 'warn' : 'good']);
        if (u > 5.5 && u < 6.5) out.push(['Blood back, both lumens', s.tip === 'svc' ? 'check: may be poor' : 'free', s.tip === 'svc' ? 'warn' : 'good']);
        if (u > 6.1 && u < 6.6) out.push(['Lock', 'volume printed on each clamp']);
        if (u > 6.75) {
          const mm = q.dp / MMHG;
          out.push(['Blood pump', `${s.flow} mL/min`], ['Lost in one lumen', `${Math.round(mm)} mmHg`], ['Recirculation', s.lines === 'swap' ? 'about 25 % (at 300)' : 'about 1 % (at 300)', s.lines === 'swap' ? 'warn' : 'good']);
          if (s.tip === 'svc') out.push(['Suction', 'wall may be drawn onto the holes', 'warn']);
        }
        if (u >= 2.3 && u < 5.15) out.push(['Cuff from the tip', `${Math.round(W.cuff / 10)} cm`]);
        return out.slice(0, 6);
      },
      rest: { kind: 'xray', name: 'Radiograph', at: [-60, 0, 0], size: 250, plain: true, dir: [0, 1, 0], up: [0, 0, -1], text: 'catheter on the table: the polyurethane is radiopaque' },
      watch: (u, s) => u < 1.55 ? { kind: 'us', name: 'Ultrasound', at: [118, +(11 - Bench.leg(u, .1, .45) * 0 - (u < 1 ? Math.max(s.probe === 'press' ? 1 - Bench.leg(u, .7, .95) : 0, IR.hill(u, .45, .35)) : 0) * 4.5).toFixed(2), 40], u: [0, 0, 1], v: [0, -1, 0], wide: 38, depth: 38, mhz: 10, gain: 0, text: 'across the right side of the neck: vein left, artery right' }
        : { kind: 'xray', name: 'Fluoroscopy', at: [35, -50, 55], size: 270, dir: [0, 1, 0], up: [1, 0, 0], plain: false, iodine: 1, gain: 1, text: u < 2.3 ? 'wire past the heart into the inferior vena cava' : u < 4.6 ? 'catheter in its tunnel, wire still in the vein' : 'catheter tip and the course over the collarbone' },
    },
  };
  const Z_ = 132;
  let VT, LU, HT, WT;
})();
