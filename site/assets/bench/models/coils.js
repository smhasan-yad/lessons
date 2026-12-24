// Embolisation coils (pushable and detachable), a braided nitinol plug and gelatine sponge, and the closing of a bleeding gastroduodenal artery from both sides.
// Facts the shapes follow (no maker's drawing was used):
//   a coil is wound twice: a fine platinum wire into a thin primary coil (0.012 to 0.018 in across), and that coil into its final loops (about 2 to 20 mm); fibres of polyester or nylon   [PMC10910180 table, Boston Scientific product pages]
//   first coil about 20 to 30 % wider than the artery: smaller ones travel on, much larger ones stay stretched                                                                              [Radiopaedia, coils]
//   the duodenum is fed from two sides (gastroduodenal artery from above, pancreaticoduodenal arcade from the superior mesenteric artery): close beyond and before the bleeding point         [PMC, sandwich technique]
//   vascular plug: nitinol braid, about 30 to 50 % wider than the vessel, on a delivery wire with a screw, through a 0.038 in compatible catheter (sizes 4 to 8 mm)                           [Abbott AVP 4]
//   gelatine sponge: pieces of 1 to 2 mm; the vessel can open again after about 2 weeks to 3 months                                                                                          [PMC review]
//   packing of 24 % or more of the volume was linked with no compaction in aneurysms of visceral arteries                                                                                    [Yasumoto 2013, as cited by Endovascular Today]
// Estimates: wire 0.075 mm, width of the artery 4 mm, the flow numbers and the clotting times.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, rod, smooth, hill } = IR, A = [.05, .6], B = [.18, .75], C = [.32, .88], TAU = Math.PI * 2;
  const D1 = .36, WR = .0375, LEN = 140;                                                              // primary coil diameter, wire radius, length of a coil
  // ---------- shapes of coils ----------
  /** Points of a wire wound round a path: the primary coil. T: track, from..to along it, pitch: distance of the turns. */
  const winding = (T, from, to, pitch, per, R = D1 / 2 - WR) => { const q = new Array(12), n = Math.ceil((to - from) / pitch * per), out = []; for (let i = 0; i <= n; i++) { const s = from + (to - from) * i / n, a = i / per * TAU; T.at(s, q); const c = R * Math.cos(a), w = R * Math.sin(a); out.push([q[0] + q[3] * c + q[6] * w, q[1] + q[4] * c + q[7] * w, q[2] + q[5] * c + q[8] * w]); } return out; };
  /** The final loops round an axis: a list of points. frame: (t) gives the place on the axis of the vessel t mm further on. */
  const loops = (frame, len, radius, pitch, jig = 1) => { const out = []; let t = 0, s = 0, a = 0, prev = null; while (s < len) { const k = smooth(a, 0, 4), r = radius * (.82 + .18 * Math.sin(a * 1.618) * jig) * (.35 + .65 * k), tilt = .45 * jig * radius * Math.sin(a * .73 + 1); t = pitch * a / TAU; const f = frame(t + tilt * Math.cos(a) * .6 + radius * .1), c = Math.cos(a) * r, w = Math.sin(a) * r, p = [f.p[0] + f.u[0] * c + f.v[0] * w, f.p[1] + f.u[1] * c + f.v[1] * w, f.p[2] + f.u[2] * c + f.v[2] * w]; if (prev) s += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]); out.push(p); prev = p; a += .26; if (a > 900) break; } return out; };
  const alongX = x0 => t => ({ p: [x0 + t, 0, 0], u: [0, 1, 0], v: [0, 0, 1] });
  /** Short polyester fibres standing out of the primary coil, along a track. */
  const fibres = (p, mat, T, from, to, every, len, seed) => { const r = Kit.rand(seed), q = new Array(12); for (let s = from; s < to; s += every) { T.at(s, q); const a = r() * TAU, c = Math.cos(a), w = Math.sin(a), n = [q[3] * c + q[6] * w, q[4] * c + q[7] * w, q[5] * c + q[8] * w], l = len * (.6 + .6 * r()), tw = (r() - .5) * .8, at = (k, m) => [q[0] + n[0] * (D1 * .42 + k) + q[9] * m, q[1] + n[1] * (D1 * .42 + k) + q[10] * m, q[2] + n[2] * (D1 * .42 + k) + q[11] * m]; p.pipe(mat, [at(0, 0), at(l * .55, tw * .3), at(l, tw)], .014, { raw: true, seg: 4 }); } };
  const braid = (p, mat, x0, x1, R, n, turns, r = .045) => { for (const dir of [1, -1]) for (let k = 0; k < n; k++) { const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60, x = x0 + (x1 - x0) * t, e = R(t), a = k / n * TAU + dir * turns * TAU * t; pts.push([x, e * Math.cos(a), e * Math.sin(a)]); } p.pipe(mat, pts, r, { raw: true, seg: 4 }); } };

  // ---------- anatomy of the use: +x patient left, +y head ----------
  const GDA = [[34, 20, 0], [20, 19.5, 0], [8, 18.6, 0], [2, 16.5, 0], [-.6, 11, 0], [-1.3, 3, 0], [-2, -6, 0], [-2.6, -15, 0], [-2.6, -23, 0], [1, -28.5, 0], [8, -31.5, 0], [18, -32, 0], [30, -31, 0]];
  const gda = Kit.track(GDA, { n: 300 }), sAt = y => { const q = new Array(12); let best = 0, d = 1e9; for (let s = 0; s < gda.len; s += .25) { gda.at(s, q); if (q[0] < 6 && q[1] < 14 && Math.abs(q[1] - y) < d) { d = Math.abs(q[1] - y); best = s; } } return best; };
  const S_DIST = sAt(-12.5), S_PROX = sAt(9.5);                                                       // where each plug of coils begins (proximal end, towards the hub)
  const RV = 2;
  const vesselFrame = s0 => { const q = new Array(12); return t => { gda.at(s0 + t, q); return { p: [q[0], q[1], q[2]], u: [q[3], q[4], q[5]], v: [q[6], q[7], q[8]] }; }; };
  /** Track of a coil that leaves the catheter at sTip and lies from s0 on: catheter straight, then the loops. */
  const coilTrack = (sTip, s0, size, drift) => {
    const pts = [], q = new Array(12); for (let s = Math.max(0, sTip - 30); s < sTip - .3; s += 1.2) { gda.at(s, q); pts.push([q[0], q[1], q[2]]); }
    const back = pts.length; let shape;
    if (size === 'big') { shape = []; let sum = 0, prev = null; for (let t = 0; sum < LEN; t += .35) { gda.at(s0 + t - 2, q); const a = 1.45 * Math.sin(t * 1.15), b = 1.25 * Math.sin(t * .77 + 1.3), p = [q[0] + q[3] * a + q[6] * b, q[1] + q[4] * a + q[7] * b, q[2] + q[5] * a + q[8] * b]; if (prev) sum += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]); shape.push(p); prev = p; if (t > 60) break; } }
    else { const R = size === 'small' ? 1.3 : RV - D1 / 2 - .02; shape = loops(vesselFrame(s0 + drift), LEN, R, size === 'small' ? 1.3 : .46, size === 'small' ? .5 : 1); }
    for (const p of shape) pts.push(p);
    let len = 0; const cum = [0]; for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); cum.push(len); }
    // a track that keeps every point: straight pieces between them
    const at = (s, o) => { let lo = 0, hi = pts.length - 2; const over = s < 0 ? s : s > len ? s - len : 0, x = Math.min(len, Math.max(0, s)); while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cum[m] <= x) lo = m; else hi = m - 1; } const a = pts[lo], b = pts[lo + 1], l = cum[lo + 1] - cum[lo] || 1, f = (x - cum[lo]) / l, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, tz = (b[2] - a[2]) / l; let nx = -tz * tx, ny = -tz * ty, nz = 1 - tz * tz; const h = Math.hypot(nx, ny, nz) || 1; nx /= h; ny /= h; nz /= h; o[0] = a[0] + (b[0] - a[0]) * f + tx * over; o[1] = a[1] + (b[1] - a[1]) * f + ty * over; o[2] = a[2] + (b[2] - a[2]) * f + tz * over; o[3] = nx; o[4] = ny; o[5] = nz; o[6] = ty * nz - tz * ny; o[7] = tz * nx - tx * nz; o[8] = tx * ny - ty * nx; o[9] = tx; o[10] = ty; o[11] = tz; return o; };
    return { at, len, out: back ? cum[back] : 0 };
  };

  const state = (u, s) => {
    const leg = Bench.leg, both = s.doors === 'both', size = s.size;
    const inCath = leg(u, .25, 1), c1 = leg(u, 1.15, 1.6), c2 = leg(u, 1.6, 2), back = leg(u, 2.25, 3), c3 = leg(u, 3.15, 3.6), c4 = leg(u, 3.6, 4), off = leg(u, 4.2, 4.75), time = leg(u, 4.2, 5.6);
    // catheter tip: past the leak, then back above it
    const sFar = S_DIST - 1.2, sNear = S_PROX - 1.2, tip = u < 1 ? 3 + (sFar - 3) * inCath : sFar + (sNear - sFar) * back - 34 * off;
    const coils = [c1, c2, c3, c4].map((c, i) => (i < 2 && !both) ? 0 : c);
    const V1 = Math.PI * (D1 / 2) ** 2 * LEN, pack = n => n * V1 / (Math.PI * RV * RV * 4.6 * Math.max(1, n));
    const good = size === 'right', drift = size === 'small' ? 1 : 0;
    // how fast blood clots on the metal
    const rate = s.metal === 'bare' ? .45 : 1, clot = smooth(time * rate + (u > 5.6 ? .12 * leg(u, 5.6, 6) : 0), 0, 1);
    // flow left through one plug: what the metal mass alone lets through (Kozeny-Carman), then the clot
    const plug = (n) => { if (!n) return 1; if (size === 'small') return .96; const p = size === 'big' ? .09 : pack(n), k = D1 * D1 * (1 - p) ** 3 / (180 * p * p), len = (size === 'big' ? 20 : 4.6 * n) * 1e-3, A_ = Math.PI * RV * RV * 1e-6, Rm = 3.5e-3 * len / (k * 1e-6 * A_), Rbed = 7e9, metal = 1 / (1 + Rm / Rbed); return metal * (1 - clot * (size === 'big' ? .35 : n < 2 ? .75 : 1)); };
    const nDist = (coils[0] > .9 ? 1 : 0) + (coils[1] > .9 ? 1 : 0), nProx = (coils[2] > .9 ? 1 : 0) + (coils[3] > .9 ? 1 : 0), front = plug(nProx), backF = plug(nDist), leak = .65 * front + .35 * backF;
    return { u, size, both, tip, coils, c: [c1, c2, c3, c4], pack: pack(2), good, drift, clot, front, backF, leak, nDist, nProx, inCath, off, time };
  };

  let W; const anatomy = () => {
    if (W) return W;
    const T = Kit.tree([{ way: GDA, r: s => s < .2 ? 2.7 - 3.5 * Math.max(0, s - .1) * 2 : s > .72 ? 2 - .75 * smooth(s, .72, .95) : 2.02, n: 90 },
      { way: [[2, 16.5, 0], [-6, 22, 0], [-12, 31, -1], [-15, 41, -2]], r: 2.2 }, { way: [[-2, -6, 0], [-6, -7, .5], [-9, -8.6, .3], [-11.8, -9.2, 0]], r: .75, wall: .5 },
      { way: [[-2.6, -23, 0], [-6, -29, 0], [-9, -37, 0], [-6, -45, 0], [3, -49, 0], [13, -47, 0], [20, -41, -2], [26, -40, -4]], r: 1.35 }], { wall: .7, blend: 1.4 });
    const F = Kit.sdf, duo = Kit.track([[-6, 10, -3], [-17, 4, -1], [-19, -9, 0], [-17, -22, -1], [-7, -38, -9]]);
    const outer = F.way(duo, () => 8.6, { flat: true }), inner = F.way(duo, () => 6.6, { flat: true, more: [4, 4] }), crater = F.ball([-11.6, -9.2, 0], 2);
    const wall = F.cut(.4, F.cut(.6, outer, inner), crater);
    return W = { wall: Kit.G.field(T.wall, .38), lumen: Kit.G.field(T.lumen, .5), duo: Kit.G.field(wall, .75, { box: [-31, -50, -15, 4, 22, 9] }) };
  };

  // ---------- the model ----------
  const HERO = [-11, 3, 0];
  MACHINES.coils = {
    id: 'coils', unit: 1, floor: -30, ao: .014, dot: .3, light: [-.5, 1, .9],
    view: { dir: [.12, .28, 1], open: [.2, .5, 1], laid: [.03, 1, .6], cut: [.08, .2, 1], list: ['coil', 'stretched', 'plug', 'sponge', 'dcoil'], list2: ['coil', 'stretched', 'plug', 'sponge', 'dcoil', 'joint'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 8 },
    systems: [['coil', 'Pushable coil'], ['det', 'Detachable coil'], ['plug', 'Plug'], ['sponge', 'Sponge'], ['body', 'Body'], ['deliver', 'Catheter'], ['placed', 'Coils in the artery']],
    build(K) {
      // ---------- the coil in its final shape, large and in front ----------
      const heroPts = loops(alongX(HERO[0]), 74, 2.55, .8, 1), hero = Kit.track(heroPts, { n: 700 });
      K.part('coil', { sys: 'coil', t: C, to: [0, 3, 3], pin: [-8, 5.6, 1], look: [.3, .35, 1] }, p => p.pipe('platinum', winding(hero, 0, hero.len, .095, 9), WR, { raw: true, seg: 5 }));
      K.part('fibres', { sys: 'coil', t: C, to: [0, 9, 3], pin: [-6, 5.8, 1], look: [.3, .35, 1] }, p => fibres(p, 'dacron#e9efe4', hero, 2, hero.len - 2, .34, .85, 5));
      K.part('ends', { sys: 'coil', t: B, to: [-4, 3, 3], pin: [HERO[0] + .4, 3.6, .4], look: [-.3, .3, 1] }, p => { for (const e of [heroPts[0], heroPts[heroPts.length - 1]]) p.in([e[0], e[1] + HERO[1], e[2]], null, () => p.ball('platinum', D1 * .56, [0, -HERO[1], 0], { n: 10 })); });
      // ---------- the same kind of coil stretched in its loading tube ----------
      const Y = -9, straight = IR.line(-27, 13), lo = (p, fn) => p.in([0, Y, 0], null, fn);
      K.part('stretched', { sys: 'coil', t: C, to: [0, -1, 6], pin: [-12, Y + .2, 0], look: [.1, .2, 1] }, p => lo(p, () => { p.pipe('platinum', winding({ at(s, q) { return straight.at(s, q); } }, 0, 40, .095, 9), WR, { raw: true, seg: 5 }); fibres(p, 'dacron#e9efe4', straight, .6, 39, .42, .3, 8); p.ball('platinum', D1 * .56, [13.1, 0, 0], { n: 10 }); }));
      K.part('ltube', { sys: 'coil', t: B, to: [0, -5, 6], pin: [8, Y + .8, 0], look: [.2, .3, 1] }, p => lo(p, () => { tube(p, 'acrylic#d8ecf8', -30, 14.5, .52, .82, { n: 30, seg: 30 }); tube(p, 'plastic#3f8fd0', -33, -30, .52, 1.6, { n: 4, seg: 30 }); tube(p, 'plastic#3f8fd0', 14.5, 16.5, .52, 1.15, { n: 4, seg: 30 }); }));
      K.part('pusher', { sys: 'coil', t: A, to: [-10, -3, 6], pin: [-38, Y + .4, 0], look: [.1, .3, 1] }, p => lo(p, () => { rod(p, 'steel#c9ced2', -42, -31, .23, { n: 30, seg: 10 }); rod(p, 'wirex#cfd6dc', -31, -27.4, .24, { n: 30, seg: 10 }); p.ball('steel', .26, [-27.3, 0, 0], { n: 8 }); }));
      // ---------- detachable coil with its joint ----------
      const det = Kit.track(loops(alongX(3.5), 42, 2.0, .9, .7), { n: 500 }), DH = [0, 10, 0];
      K.part('dcoil', { sys: 'det', t: C, to: [3, 5, 0], pin: [7, DH[1] + 2, 0], look: [.2, .3, 1] }, p => p.in(DH, null, () => { p.pipe('platinum', winding(det, 0, det.len, .11, 8), WR, { raw: true, seg: 5 }); const q = det.at(0, new Array(12)); p.pipe('platinum', winding(Kit.track([[-2, 0, 0], [0, .1, 0], [1.6, .9, .3], [q[0], q[1], q[2]]]), 0, Math.hypot(q[0] + 2, q[1], q[2]) * 1.06, .11, 8), WR, { raw: true, seg: 5 }); }));
      K.part('joint', { sys: 'det', t: B, to: [-2, 8, 0], pin: [-2.6, DH[1] + .5, .3], look: [0, .2, 1] }, p => p.in(DH, null, () => {
        // two hooks that lie in each other: they cannot part while the tube is round them
        p.cyl('platinum', D1 * .52, .9, [-2.4, 0, 0], { ax: 'x', b: .05 }); p.box('steel#dfe5ea', [.8, .13, .24], [-3.1, .09, 0], { r: .04 }); p.ball('steel#dfe5ea', .13, [-3.5, -.02, 0], { n: 10 }); p.box('platinum', [.8, .13, .24], [-3.15, -.09, 0], { r: .04 }); p.ball('platinum', .13, [-2.75, .02, 0], { n: 10 }); }));
      K.part('dpusher', { sys: 'det', t: A, to: [-10, 8, 0], pin: [-22, DH[1] + .3, 0], look: [.1, .3, 1] }, p => p.in(DH, null, () => { rod(p, 'steel#c9ced2', -28, -4, .2, { n: 30, seg: 10 }); p.cyl('steel#dfe5ea', .2, .7, [-3.8, 0, 0], { ax: 'x', b: .03 }); }));
      K.part('dsleeve', { sys: 'det', t: A, to: [-4, 13, 0], pin: [-8, DH[1] + .7, 0], look: [.2, .3, 1] }, p => p.in(DH, null, () => tube(p, 'nylon#cfe4f7', -16, -1.4, .44, .55, { n: 20, seg: 24 })));
      // ---------- braided plug on its screw cable ----------
      const PL = [6, -18, 0], lobe = t => .42 + 2.55 * Math.pow(Math.abs(Math.sin(t * Math.PI * 2)), .55) * (t > .5 ? 1 : .96);
      K.part('plug', { sys: 'plug', t: C, to: [3, -5, 3], pin: [8.5, PL[1] + 3, 0], look: [.2, .35, 1] }, p => p.in(PL, null, () => braid(p, 'nitinol#c4ccd4', 0, 13, lobe, 18, .85)));
      K.part('pmarks', { sys: 'plug', t: B, to: [10, -5, 3], pin: [13.6, PL[1] + .6, 0], look: [.4, .3, 1] }, p => p.in(PL, null, () => { tube(p, 'platinum', -.9, .25, .2, .52, { n: 3, seg: 24 }); rod(p, 'platinum', 12.75, 13.9, .52, { n: 3, seg: 24 }); }));
      K.part('screw', { sys: 'plug', t: B, to: [-5, -5, 3], pin: [-1.6, PL[1] + .4, 0], look: [0, .3, 1] }, p => p.in(PL, null, () => { const pr = [[0, -2.6]]; for (let i = 0; i < 9; i++) pr.push([.17, -2.6 + i * .18 + .02], [.25, -2.6 + i * .18 + .1], [.17, -2.6 + i * .18 + .17]); pr.push([.17, -.95], [0, -.95]); p.lathe('steel#e1e6ea', pr, null, { ax: 'x', seg: 20 }); tube(p, 'steel#b9c0c7', -2.4, -.9, .27, .45, { n: 3, seg: 20 }); }));
      K.part('cable', { sys: 'plug', t: A, to: [-14, -5, 3], pin: [-18, PL[1] + .4, 0], look: [.2, .3, 1] }, p => p.in(PL, null, () => { rod(p, 'steel#c9ced2', -28, -2.5, .2, { n: 40, seg: 10 }); rod(p, 'wirex#d7dde2', -10, -2.5, .27, { n: 30, seg: 12 }); p.cyl('plastic#44515e', 1.2, 4.5, [-29.5, 0, 0], { ax: 'x', b: .5 }); }));
      // ---------- gelatine sponge ----------
      const SP = [21, -5, 0], rnd = Kit.rand(3);
      K.part('sponge', { sys: 'sponge', t: C, to: [8, 0, 0], pin: [SP[0], SP[1] + 4, 2], look: [.3, .4, 1] }, p => { const F = Kit.sdf; let f = F.box(SP, [4, 3.2, 2.2], .5); const holes = []; for (let i = 0; i < 85; i++) holes.push(F.ball([SP[0] + (rnd() - .5) * 8, SP[1] + (rnd() - .5) * 6.4, SP[2] + (rnd() < .6 ? 2.15 : (rnd() - .5) * 4.4)], .22 + .36 * rnd())); f = F.cut(0, f, F.or(0, ...holes)); p.put('plastic#f3ead2', Kit.G.field(f, .17)); });
      K.part('pledgets', { sys: 'sponge', t: B, to: [9, -5, 0], pin: [21, -12, 0], look: [.3, .4, 1] }, p => { for (let i = 0; i < 16; i++) p.box('plastic#efe2c0', [1.1 + .7 * rnd(), 1 + .5 * rnd(), 1 + .4 * rnd()], [18 + (i % 4) * 2.1 + rnd(), -11.5 - Math.floor(i / 4) * 1.9 - rnd() * .5, (rnd() - .5) * 2], { r: .3, rot: [rnd() * 90, rnd() * 90, rnd() * 90] }); });

      // ---------- only while it is used ----------
      const G = anatomy();
      K.part('artery', { sys: 'body', pin: [16, 21.5, 0] }, p => p.put('artery', G.wall));
      K.part('duodenum', { sys: 'body', pin: [-24, -14, 0] }, p => p.put('mucosa', G.duo));
      K.part('dye', { sys: 'body', tag: false }, p => p.put('contrast', G.lumen));
      K.part('leak', { sys: 'body', pin: [-14, -12, 0], cut: false }, p => { const F = Kit.sdf; p.put('contrast', Kit.G.field(F.rough(F.or(1.2, F.ball([-11.8, -9.4, 0], 1.5), F.egg([-14.6, -11.6, 0], [2.6, 3.4, 2.2]), F.ball([-15.8, -15.5, .4], 2)), .5, 3), .42)); });
      K.part('spill', { sys: 'body', pin: [-16, -16, 1], cut: false }, p => { const F = Kit.sdf; p.put('blooded', Kit.G.field(F.rough(F.or(1, F.ball([-11.9, -9.6, 0], 1.2), F.egg([-14.3, -12.5, -.6], [2.3, 3.3, 1.6]), F.egg([-16, -18, -1], [1.6, 2.6, 1.4])), .45, 2.5), .4)); });
      const seg = s0 => { const T = Kit.track(Array.from({ length: 12 }, (_, i) => { const q = gda.at(s0 + .2 + 9 * i / 11, new Array(12)); return [q[0], q[1], q[2]]; })); return T; };
      K.part('thrombus', { sys: 'body', pin: [-2.2, -17, 1.8] }, p => { for (const s0 of [S_DIST, S_PROX]) p.put('clot', Kit.G.rod(seg(s0), (t, a) => 1.86 * Math.sqrt(Math.max(.03, hill(t, .5, .56, .25))) * (.94 + .06 * Math.sin(t * 40 + a * .07)), { n: 40, seg: 28 })); });
      // microcatheter, tip at x = 0
      K.part('mcath', { sys: 'deliver', pin: [20, 20, 0], cut: false }, p => { tube(p, 'pebax#5f8fd0', -80, -.3, .27, x => .43 + .07 * smooth(-x, 6, 20), { n: 130, seg: 16 }); });
      K.part('mmark', { sys: 'deliver', pin: [0, 0, 0], cut: false, tag: false }, p => tube(p, 'platinum', -1.3, -.4, .435, .49, { n: 4, seg: 18 }));
      for (let i = 0; i < 4; i++) K.part('c' + (i + 1), { sys: 'placed', pin: [-2, i < 2 ? -15 - i : 6 - i, 1.6], cut: false, twin: i ? 'c1' : undefined }, p => { const T = IR.line(-LEN, 0); p.pipe('platinum', winding(T, 0, LEN, .24, 7, D1 / 2 - .05), .05, { raw: true, seg: 4 }); fibres(p, 'dacron#e6ecdf', T, 1, LEN - 1, 1.6, .42, 20 + i); });

      const stream = (pts, k = 0) => ({ path: pts });
      K.flow({ id: 'all', name: 'Blood', color: '#ff6a55', until: .1, r: .3, speed: 16, parts: [], paths: [stream(GDA.slice(0, 9).map(p => [p[0], p[1], p[2] + .3])), stream(GDA.slice(0, 7).concat([[-6, -7, .5], [-9, -8.6, .3], [-12, -9.2, 0], [-15, -13, 0]])), stream([[34, 20, -.5], [2, 16.5, -.5], [-6, 22, 0], [-12, 31, -1], [-15, 41, -2]]), stream([[26, -40, -4], [20, -41, -2], [13, -47, 0], [3, -49, 0], [-6, -45, 0], [-9, -37, 0], [-6, -29, 0], [-2.6, -23, 0], [-2.6, -15, 0], [-2, -6, 0], [-6, -7, .5], [-11.8, -9.2, 0]])] });
      K.flow({ id: 'back', name: 'Blood from below', color: '#ffb04d', until: -1, r: .3, speed: 14, parts: [], paths: [stream([[26, -40, -4], [20, -41, -2], [13, -47, 0], [3, -49, 0], [-6, -45, 0], [-9, -37, 0], [-6, -29, 0], [-2.6, -23, 0], [-2.6, -15, 0], [-2, -6, 0], [-6, -7, .5], [-11.8, -9.2, 0], [-15, -13, 0]]), stream([[34, 20, -.5], [2, 16.5, -.5], [-6, 22, 0], [-12, 31, -1], [-15, 41, -2]])] });
      K.flow({ id: 'liver', name: 'Blood to the liver', color: '#ff6a55', until: -1, r: .3, speed: 16, parts: [], paths: [stream([[34, 20, 0], [8, 18.6, 0], [2, 16.5, 0], [-6, 22, 0], [-12, 31, -1], [-15, 41, -2]])] });
    },
    monitor: { kind: 'xray', at: [-4, -5, 0], size: 58, plain: true, text: 'coils, plug and sponge on the table' },
    use: {
      legs: 6, cut: 'half', floor: null, only: ['artery', 'duodenum', 'dye', 'leak', 'spill', 'thrombus', 'mcath', 'mmark', 'c1', 'c2', 'c3', 'c4'],
      without: ['coil', 'fibres', 'ends', 'stretched', 'ltube', 'pusher', 'dcoil', 'joint', 'dpusher', 'dsleeve', 'plug', 'pmarks', 'screw', 'cable', 'sponge', 'pledgets'], secs: [2.6, 3.6, 3, 3.6, 3, 3],
      set: [{ k: 'size', t: 'The loops of the coil are', v: 'right', list: [['small', '3 mm: too small'], ['right', '5 mm: right'], ['big', '10 mm: too large']] }, { k: 'metal', t: 'The coil is', v: 'fibred', list: [['fibred', 'with fibres'], ['bare', 'bare metal']] }, { k: 'doors', t: 'Coils are placed', v: 'both', list: [['both', 'beyond and before'], ['front', 'before only']] }],
      view: { box: [[-2, -9, 0], [44, 66, 12]], dir: [.1, .1, 1] },
      look: [null, null, { box: [[-4, -14, 0], [22, 26, 8]], dir: [.16, .1, 1] }, null, { box: [[-2, 2, 0], [24, 36, 8]], dir: [.16, .1, 1] }, null, null],
      flow: (u, s) => { const q = state(u, s); return q.leak > .12 ? (q.backF < .5 ? 'all' : q.front < .4 ? 'back' : 'all') : 'liver'; },
      at(Bn, u, s) {
        const q = state(u, s);
        const run = u < .2 || (u > 4.9 && u < 5.1) || u > 5.8; Bn.away('dye', !run);
        const bleeding = run && q.leak > .12; Bn.away('leak', !bleeding); Bn.away('spill', q.leak < .12 && u < 5);
        if (bleeding) Bn.morph('leak', (x, y, z, o) => { const k = .35 + .65 * Math.min(1, q.leak); o[0] = -11.8 + (x + 11.8) * k; o[1] = -9.3 + (y + 9.3) * k; o[2] = z * k; }, q.leak.toFixed(2));
        // the lumen beyond a closed place no longer fills
        if (run) Bn.morph('dye', (x, y, z, o) => { let k = 1; const inGda = x > -4.6 && x < 1.5 && y < 12; if (inGda && q.front < .3 && y < 8 && !(q.backF > .5 && y < -12.5)) k = .02; if (inGda && q.backF < .3 && y < -16 && y > -24) k = .02; if (q.front < .3 && q.backF < .3 && x < -2.8 && x > -12 && y > -11 && y < -5) k = .02; const cx = y > -24 ? -2.2 : x; o[0] = k < 1 ? cx + (x - cx) * k : x; o[1] = y; o[2] = z * k; }, [q.front < .3, q.backF < .3, q.backF > .5].join());
        const cathOn = u >= .25 && u < 4.7; Bn.away(['mcath', 'mmark'], !cathOn); if (cathOn) Bn.thread(['mcath', 'mmark'], gda, q.tip, { key: q.tip.toFixed(2) });
        q.coils.forEach((c, i) => {
          const id = 'c' + (i + 1), on = c > .002; Bn.away(id, !on); if (!on) return;
          const distal = i < 2, s0 = (distal ? S_DIST : S_PROX) + (1 - i % 2) * 4.3, sTip = (distal ? S_DIST : S_PROX) - 1.2 + (i % 2 ? -.2 : 0);
          // a coil that is too small swims away with the blood once it is out
          const swim = q.drift ? Bench.leg(u, (distal ? 1.6 : 3.6) + (i % 2) * .4, (distal ? 2.3 : 4.3) + (i % 2) * .4) : 0, T = coilTrack(sTip, s0, q.size, swim * (distal ? 20 + i * 3 : 22 + i * 2));
          const lead = c < .999 ? T.out - .5 + (T.len - T.out + .5) * 0 + c * LEN : LEN + T.out - .3;
          Bn.thread(id, T, Math.min(T.len, lead), { key: [q.size, lead.toFixed(1), swim.toFixed(3), c.toFixed(3)].join() });
        });
        const grow = q.clot * (q.size === 'small' ? 0 : 1); Bn.away('thrombus', !(grow > .02 && (q.nDist + q.nProx) > 0));
        if (grow > .02) Bn.morph('thrombus', (x, y, z, o) => { const dist = y < -3, have = dist ? q.nDist : q.nProx, k = have ? (q.size === 'big' ? .45 : 1) * (.25 + .75 * grow) : .02; const cx = dist ? -2.4 : -1; o[0] = cx + (x - cx) * k; o[1] = y; o[2] = z * k; }, [grow.toFixed(2), q.nDist, q.nProx, q.size].join());
      },
      read(u, s) {
        const q = state(u, s), pc = v => `${Math.round(v * 100)} %`;
        const L_ = [['Bleeding, compared with before', pc(q.leak), q.leak < .12 ? 'good' : 'warn'], ['From above', q.front > .12 ? 'open' : 'closed', q.front > .12 ? 'warn' : 'good'], ['From below', q.backF > .12 ? 'open' : 'closed', q.backF > .12 ? 'warn' : 'good']];
        L_.push(['Packing of one plug', q.size === 'right' ? (q.nDist + q.nProx ? pc(q.pack * (Math.max(q.nDist, q.nProx) / 2)) : '0 %') : q.size === 'big' ? 'loose, about 9 %' : 'none: coils gone', q.size === 'right' ? '' : 'warn']);
        L_.push(['Wire in one coil', `${(Math.PI * (D1 / 2) ** 2 * LEN).toFixed(0)} mm³ in ${LEN / 10} cm`]);
        return L_;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-4, -5, 0], size: 58, plain: true, text: 'coils, plug and sponge on the table' },
      watch: u => (u < .2 || (u > 4.9 && u < 5.1) || u > 5.8) ? { kind: 'dsa', name: 'DSA', at: [-3, -8, 0], size: 70, iodine: .5, text: u < 1 ? 'contrast leaves the artery into the duodenum' : 'control run' } : { kind: 'xray', name: 'Fluoroscopy', at: [-2, -8, 0], size: 52, plain: false, gain: .9, text: 'the catheter and the coils' },
    },
  };
})();
