// Retrievable conical vena cava filter (nitinol, six arms and six legs), its delivery sheath and the set that takes it out again.
// Facts the shapes follow (no maker's drawing was used):
//   filter 50 mm long, 12 struts laser cut from one tube: 6 upper arms (centring) and 6 lower legs with anchors; retrieval hook at the apex, cut from the same piece   [PMC4640910]
//   for a vena cava up to 28 mm; introducer sheath 8.4 F inside (2.8 mm), 55 cm, over a 0.035 in wire; dilator with two marks 28 mm apart to measure the cava          [PMC4640910, BD product page]
//   retrieval from the jugular vein: 20 mm loop snare, 9 F retrieval sheath inside an 11 F sheath                                                                      [PMC4640910]
//   tilt counts as significant above 15 degrees                                                                                                                        [PMC4862852, SIR definitions]
//   remove when protection is no longer needed; a decision model put the best time between day 29 and 54                                                              [FDA communication 2014, as reported]
// The free width of the legs (about 32 mm), the strut thickness (0.45 mm), the stiffness of nitinol (about 60 GPa) and the pull and push numbers are estimates.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, rod, smooth } = IR, A = [.05, .6], B = [.18, .75], C = [.32, .88];
  // ---------- the filter, apex (retrieval hook) at x = 0, feet at -50 ----------
  const NECK = -7, FOOT = -47, ARM = -33, WIRE = .23, RFREE = 16, AFREE = 14.6, R0 = .85;
  const legP = x => { const d = Math.min(1, Math.max(0, (NECK - x) / (NECK - FOOT))); return R0 + (RFREE - R0) * (d * 1.06 - .06 * d * d * d * d); };
  const armP = x => { const d = Math.min(1, Math.max(0, (NECK - x) / (NECK - ARM))); return R0 + (AFREE - R0) * Math.sin(d * 1.42) / Math.sin(1.42) - 1.3 * smooth(d, .82, 1); };
  const AZ = { legs: 30, arms: 0 };
  const strutPath = (P, end, az, n = 40) => { const c = Math.cos(az * D), s = Math.sin(az * D); return Array.from({ length: n + 1 }, (_, i) => { const x = NECK + 1 + (end - NECK - 1) * i / n, r = x > NECK ? R0 - .1 : P(x); return [x, r * c, r * s]; }); };
  /** One strut of the fan the vertex belongs to. */
  const nearest = (y, z, az0) => { const th = Math.atan2(z, y) / D; return az0 + 60 * Math.round((th - az0) / 60); };
  // ---------- the track in the body: right iliac vein, then straight up the vena cava ----------
  const way = Kit.track([[-44, -150, 0], [-31, -122, 0], [-15, -94, 0], [-4, -76, 0], [0, -58, 0], [0, -40, 0], [0, 0, 0], [0, 60, 0], [0, 150, 0]], { n: 300 });
  const sAt = (T, y) => { const q = new Array(12); let a = 0, b = T.len; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; T.at(m, q); if (q[1] < y) a = m; else b = m; } return a; };
  const S0 = sAt(way, 0), leftWay = Kit.track([[46, -150, 0], [32, -120, 0], [15, -93, 0], [4, -75, 0], [0, -58, 0], [0, -40, 0], [0, 0, 0], [0, 60, 0], [0, 150, 0]], { n: 300 }), L0 = sAt(leftWay, 0);
  const APEX = 18;                                                                                     // height of the hook when it is placed: just below the lowest renal vein (left, at y = 24, 6 mm in radius)

  /** Everything that follows from the moment u and the choices s. */
  const state = (u, s) => {
    const leg = Bench.leg, D_ = +s.width, R = D_ / 2, tiltSet = +s.tilt, V = +s.clot;
    const sheathIn = leg(u, .35, 1), unsheath = leg(u, 1.1, 1.95), back = leg(u, 2.05, 2.55);
    // the sheath mouth, measured from the apex of the filter (0: apex just inside)
    const mouth = -62 * unsheath, armsOpen = smooth(-mouth, 31, 40), legsOpen = smooth(-mouth, 46.5, 55);
    const tilt = Math.min(tiltSet, Math.asin(Math.min(.99, (R - 2.9) / -ARM)) / D) * legsOpen, touches = tiltSet > 0 && Math.sin(tiltSet * D) * -ARM >= R - 2.9;
    // the clot arrives, a wide cava lets the filter slide
    const come = leg(u, 2.25, 2.85), pack = leg(u, 2.75, 3), lysis = leg(u, 3.1, 3.65), slide = (D_ > 28 ? 13 : 0) * leg(u, 2.85, 3);
    // retrieval: the loop comes down from the neck, closes, the sheath rides down
    const snare = leg(u, 3.45, 3.85), close = leg(u, 3.82, 4), down = leg(u, 4.1, 4.95), out = leg(u, 5.05, 5.75);
    const rm = 12 - 70 * down;                                                                        // mouth of the retrieval sheath, from the apex
    const lift = 95 * out, apexY = APEX + slide + lift;
    const Vc = Math.PI * R * R * (NECK - FOOT) / 3, hf = Math.cbrt(Math.min(1, V * 1000 / Vc)), open = 1 - hf * hf * (1 - lysis);
    const free = Math.max(0, RFREE - R), EI = 60000 * Math.pow(.45, 4) / 12, push = 3 * EI * free / Math.pow(42, 3);   // newton per leg: square strut, cantilever
    const off = Math.sin(tilt * D) * -ARM;
    return { u, D: D_, R, tilt, tiltSet, touches, V, Vc, hf, open, push, mouth, armsOpen, legsOpen, sheathIn, back, come, pack, lysis, slide, snare, close, down, rm, lift, apexY, hookGap: Math.max(0, R - off - 2.6) };
  };
  /** Shape of the filter at moment q: x from the apex, y and z from the axis of the cava. */
  const filterShape = (q, group) => (x, y, z, o) => {
    const az = group ? nearest(y, z, AZ[group]) : 0, c = Math.cos(az * D), sn = Math.sin(az * D), dyFoot = (FOOT - ARM) * Math.sin(q.tilt * D), wallR = f => -dyFoot * Math.cos(f * D) + Math.sqrt(Math.max(1, (q.R - .25) ** 2 - (dyFoot * Math.sin(f * D)) ** 2));
    let px = x, py = y, pz = z;
    if (group) {
      const P = group === 'legs' ? legP : armP, end = group === 'legs' ? FOOT : ARM, rho = y * c + z * sn, tau = -y * sn + z * c, k = group === 'legs' ? q.legsOpen : q.armsOpen;
      const reach = group === 'legs' ? Math.min(RFREE, wallR(az)) : Math.min(AFREE - 1.3, q.R - .35), full = R0 + (P(x) - R0) * (reach - R0) / ((group === 'legs' ? RFREE : AFREE - 1.3) - R0), held = Math.min(P(x), 1.05);
      let n = x > NECK ? Math.min(P(x), R0 - .1) : held + (full - held) * k, off = (rho - (x > NECK ? R0 - .1 : P(x))) * (x < end ? .25 + .75 * k : 1);
      // the retrieval sheath rides down from above: what it has passed is folded, what is still below runs from its mouth to the wall
      if (q.down > 0 && x < NECK) { const rm = q.rm, t = Math.min(1, Math.max(0, (rm - x) / Math.max(1, rm - end))), outer = R0 + (full - R0) * (reach - 1.05 < 0 ? 0 : 1), foot = 1.05 + (R0 + (P(end) - R0) * (reach - R0) / ((group === 'legs' ? RFREE : AFREE - 1.3) - R0) - 1.05) * smooth(rm, end - 6, end + 26); n = x >= rm ? Math.min(outer, 1.05) : 1.05 + (foot - 1.05) * Math.pow(t, .8) * Math.min(1, outer / Math.max(.1, outer)); off *= x >= rm ? .25 : 1; }
      py = (n + off) * c - tau * sn; pz = (n + off) * sn + tau * c;
    }
    if (!group && px > -4) { const inSheath = Math.max(1 - smooth(-q.mouth, 0, 9), q.down > 0 ? smooth(px - q.rm, -1, 2) : 0), f = 1 - .55 * inSheath; py *= f; pz *= f; }
    o[0] = px; o[1] = py + (px - ARM) * Math.sin(q.tilt * D) * (q.down > 0 ? smooth(q.rm, -50, 4) : 1); o[2] = pz;
  };

  // ---------- anatomy ----------
  let W; const anatomy = () => {
    if (W) return W;
    const T = Kit.tree([{ way: [[-38, -136, 0], [-31, -122, 0], [-18, -99, 0], [-8, -80, 0], [-1, -64, 0], [0, -48, 0], [0, -20, 0], [0, 30, 0], [0, 92, 0]], r: s => 7.6 + 4.4 * smooth(s, .2, .36), n: 90 }, { way: [[0, 33, 0], [-17, 34, -1], [-30, 36, -5], [-42, 37, -10]], r: 5.6 }, { way: [[0, 24, 0], [18, 26, 3], [32, 28, 0], [46, 29, -8]], r: 6 }, { way: [[0, -62, 0], [8, -80, 0], [18, -98, 0], [32, -120, 0], [40, -136, 0]], r: 7.6 }], { wall: 1.5, blend: 5 });
    const F = Kit.sdf, verts = [], discs = [];
    for (let i = 0; i < 5; i++) { const y = 56 - i * 33; verts.push(F.or(3, F.box([3, y, -34], [17, 12.5, 11], 8), F.box([3, y - 1, -52], [5, 9, 9], 4), F.box([-14, y + 1, -47], [8, 3.5, 4], 3), F.box([20, y + 1, -47], [8, 3.5, 4], 3))); discs.push(F.box([3, y - 16.5, -34], [17.4, 3.4, 11.4], 3.3)); }
    return W = { wall: Kit.G.field(T.wall, .85), lumen: Kit.G.field(T.lumen, 1.1), verts: verts.map(v => Kit.G.field(v, 1.6)), discs: discs.map(v => Kit.G.field(v, 1.5)) };
  };
  /** The cava at another width: points near its axis move in or out, the side branches stay. */
  const widen = R => (x, y, z, o) => { const r = Math.hypot(x, z), k = smooth(y, -86, -58) * (1 - smooth(r, 14.5, 30)), n = r + (R - 12) * Math.min(1, r / 11) * k, f = r > 1e-6 ? n / r : 1; o[0] = x * f; o[1] = y; o[2] = z * f; };

  const DS = -150;                                                                                      // back end of the delivery sheath as built
  MACHINES.filter = {
    id: 'filter', unit: 1, floor: -62, ao: .014, dot: .55, light: [-.5, 1, .9],
    view: { dir: [.14, .34, 1], open: [.3, .45, 1], laid: [.03, 1, .6], cut: [.1, .25, 1], list: ['legs', 'arms', 'hook', 'apex', 'anchors'], list2: ['legs', 'arms', 'hook', 'dsheath', 'loop', 'pusher', 'dilator', 'cartridge', 'calib'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [-26, 0, 0], range: 14 },
    systems: [['filter', 'Filter'], ['deliver', 'Delivery'], ['retrieve', 'Retrieval'], ['body', 'Body']],
    build(K) {
      const strut = (p, P, end, az) => p.pipe('nitinol#b9c2cc', strutPath(P, end, az, 46), WIRE, { raw: true, seg: 6 });
      // ---------- the filter ----------
      K.part('legs', { sys: 'filter', t: C, to: [0, 0, 0], pin: [-44, 14, 8], look: [.3, .2, 1] }, p => { for (let i = 0; i < 6; i++) strut(p, legP, FOOT, AZ.legs + 60 * i); });
      K.part('arms', { sys: 'filter', t: C, to: [0, 13, 0], pin: [-30, 13.4, 0], look: [.3, .3, 1] }, p => { for (let i = 0; i < 6; i++) strut(p, armP, ARM, AZ.arms + 60 * i); });
      K.part('anchors', { sys: 'filter', t: C, to: [-9, 0, 0], pin: [-49, 15, 8.6], look: [-.3, .2, 1] }, p => { for (let i = 0; i < 6; i++) { const az = AZ.legs + 60 * i, c = Math.cos(az * D), s = Math.sin(az * D), at = (x, r) => [x, r * c, r * s]; p.pipe('nitinol#8f9aa6', [at(FOOT + .6, RFREE - .15), at(FOOT - 1, RFREE + .25), at(FOOT - 2.3, RFREE + .95), at(FOOT - 2.2, RFREE + 1.5)], .2, { seg: 6, n: 10 }); p.pipe('nitinol#8f9aa6', [at(FOOT + 2.2, legP(FOOT + 2.2)), at(FOOT + 1.6, RFREE + .5), at(FOOT + 2.3, RFREE + 1.25)], .17, { seg: 6, n: 8 }); } });
      K.part('apex', { sys: 'filter', t: C, to: [6, 0, 0], pin: [-6, 1.3, 0], look: [.3, .3, 1] }, p => { tube(p, 'nitinol#a3adb8', NECK - .8, -3.6, .3, x => 1.12 - .35 * smooth(x, -4.6, -3.6), { n: 14, seg: 30 }); p.torus('nitinol#8f9aa6', 1.08, .09, [NECK + .5, 0, 0], { ax: 'x' }); });
      K.part('hook', { sys: 'filter', t: B, to: [16, 0, 0], pin: [-.3, 2.2, 0], look: [.1, .1, 1] }, p => p.pipe('nitinol#c9d1da', [[-4.2, 0, 0], [-2.2, 0, 0], [-.9, .35, 0], [-.1, 1.3, 0], [-.35, 2.3, 0], [-1.3, 2.75, 0], [-2.5, 2.5, 0]], .36, { seg: 10, n: 30 }));
      // ---------- the loaded delivery sheath, below the open filter ----------
      const Y = -34, lo = (p, fn) => p.in([0, Y, 0], null, fn), hi = (p, fn) => p.in([0, -Y, 0], null, fn);
      K.part('dsheath', { sys: 'deliver', t: B, to: [0, -12, 0], pin: [-78, -32, 0], look: [.2, .3, 1] }, p => lo(p, () => { const q = p; (p => tube(p, 'nylon#cfe0f2', DS, .4, 1.4, x => 1.72 - .14 * smooth(x, -6, .4), { n: 90, seg: 30 }))(q); }));
      K.part('dmark', { sys: 'deliver', t: B, to: [12, -12, 0], pin: [-1.6, -32, 0], look: [.2, .3, 1] }, p => lo(p, () => { const q = p; (p => tube(p, 'platinum', -3, -1.4, 1.74, 1.98, { n: 4, seg: 30 }))(q); }));
      K.part('dhub', { sys: 'deliver', t: B, to: [-20, -12, 0], pin: [DS - 8, -30, 2], look: [-.2, .3, 1] }, p => lo(p, () => { const q = p; (p => {
        p.lathe('plastic#3f6f9f', [[1.45, 0], [2.4, 0], [3.2, -5], [4.4, -6], [4.4, -15], [3.6, -17], [1.45, -17]], [DS + .5, 0, 0], { ax: 'x', seg: 36 });
        p.cyl('silicone#46586a', 3.4, 2.6, [DS - 17.8, 0, 0], { ax: 'x', b: .5 }).ring('plastic#dfe7ee', 1.5, 4.2, 3.4, [DS - 19, 0, 0], { ax: 'x', b: .5 });
        p.pipe('nylon#d9ecf7', [[DS - 10, -4, 0], [DS - 11, -9, 1], [DS - 7, -13, 2], [DS + 4, -13.5, 2]], 1.3, { n: 24, seg: 10 }); IR.tap(p, [DS + 15, -13.5, 2], [0, 0, 0], { turn: 90 });
        p.decal(L.text('8.4 F', { px: 44, c: '#ffffff' }), 6.4, [DS - 9, .2, 4.5]);
      })(q); }));
      K.part('dilator', { sys: 'deliver', t: A, to: [34, -24, 0], pin: [9, -33.2, 0], look: [.2, .3, 1] }, p => lo(p, () => { const q = p; (p => { tube(p, 'pebax#d8c9a8', DS - 26, 18, .5, x => x > 6 ? .62 + .68 * smooth(18 - x, 0, 12) : 1.33, { n: 110, seg: 22 }); IR.luerF(p, [DS - 26, 0, 0], [0, 180, 0], { mat: 'plastic#e7d9b8' }); })(q); }));
      K.part('calib', { sys: 'deliver', t: A, to: [34, -31, 0], pin: [-24, -32.3, 0], look: [.2, .3, 1] }, p => lo(p, () => { const q = p; (p => { for (const x of [-30, -2]) tube(p, 'platinum', x - 1, x, 1.34, 1.39, { n: 3, seg: 22 }); })(q); }));
      K.part('pusher', { sys: 'deliver', t: A, to: [-36, -20, 0], pin: [-116, -33.1, 0], look: [.2, .3, 1] }, p => lo(p, () => { const q = p; (p => { tube(p, 'pebax#2e8a74', DS - 44, -55.6, .5, .95, { n: 90, seg: 16 }); tube(p, 'steel', -55.6, -51.2, .5, 1.3, { n: 4, seg: 24 }); p.cyl('plastic#2e8a74', 2.8, 9, [DS - 48, 0, 0], { ax: 'x', b: 1 }); })(q); }));
      K.part('packed', { sys: 'deliver', aside: true, t: C, to: [0, -4, 6], pin: [-26, -33, 1], look: [.2, .3, 1] }, p => lo(p, () => { const q = p; (p => {
        for (let i = 0; i < 6; i++) { p.pipe('nitinol#b9c2cc', strutPath(x => Math.min(legP(x), .9), FOOT, AZ.legs + 60 * i, 30), WIRE, { raw: true, seg: 6 }); p.pipe('nitinol#d3dae1', strutPath(x => Math.min(armP(x), .9), ARM, AZ.arms + 60 * i, 24), WIRE, { raw: true, seg: 6 }); }
        tube(p, 'nitinol#a3adb8', NECK - .8, -3.6, .3, 1.1, { n: 4, seg: 24 }); p.pipe('nitinol#c9d1da', [[-4.2, 0, 0], [-2, 0, 0], [-.8, .3, 0], [-.3, .9, 0], [-1.1, 1.05, 0]], .3, { seg: 8, n: 18 });
      })(q); }));
      K.part('cartridge', { sys: 'deliver', aside: true, t: A, to: [0, -36, 14], pin: [-30, -31, 0], look: [.2, .3, 1] }, p => lo(p, () => { const q = p; (p => { tube(p, 'acrylic#cfe6f5', -58, 4, 2.1, 2.5, { n: 4, seg: 30 }); tube(p, 'plastic#3f8fd0', -66, -58, 1.45, 3.6, { n: 4, seg: 30 }); tube(p, 'plastic#d8dee3', 4, 9, 1.85, 3, { n: 4, seg: 30 }); p.decal(L.text('FEMORAL  ▶', { px: 40, c: '#123152' }), 17, [-30, 0, 2.7]); })(q); }));
      K.part('wire', { sys: 'deliver', t: A, to: [52, -46, 0], pin: [30, -33.5, 0], look: [.2, .3, 1] }, p => lo(p, () => { const q = p; (p => p.in([44, 0, 0], null, () => IR.wire(p, 195, .889, { floppy: 30 })))(q); }));
      // ---------- retrieval set, above the filter; it comes from the other end ----------
      K.part('loop', { sys: 'retrieve', t: B, to: [0, 14, 0], pin: [0, 44, 0], look: [-.6, .2, 1] }, p => hi(p, () => { const q = p; (p => {
        const ring = Array.from({ length: 49 }, (_, i) => { const a = i / 48 * Math.PI * 2; return [-1.2 * (1 - Math.cos(a)) / 2, 10 * Math.cos(a), 10 * Math.sin(a)]; });
        p.pipe('nitinol#c2cad3', ring, .2, { raw: true, seg: 8 }); p.pipe('gold', ring.slice(0, 25).map(([x, y, z]) => [x + .02, y, z]), .27, { raw: true, seg: 8 });
        p.pipe('nitinol#c2cad3', [[0, 10, 0], [1.6, 9.8, 0], [4, 7, 0], [8, 2.4, 0], [13, .2, 0], [18, 0, 0]], .22, { seg: 8, n: 40 });
        p.pipe('nitinol#c2cad3', [[18, 0, 0], [60, 0, 0]], .3, { raw: false, seg: 8, n: 30 });
      })(q); }));
      K.part('scath', { sys: 'retrieve', t: B, to: [20, 14, 0], pin: [50, 35.2, 0], look: [.2, .3, 1] }, p => hi(p, () => { const q = p; (p => { tube(p, 'pebax#7a5aa0', 16, 160, .45, .95, { n: 80, seg: 18 }); tube(p, 'platinum', 17, 18.4, .96, 1.05, { n: 2, seg: 18 }); IR.luerF(p, [160, 0, 0], null, { mat: 'plastic#d7c8e8' }); })(q); }));
      K.part('vise', { sys: 'retrieve', t: A, to: [52, 14, 0], pin: [186, 37, 0], look: [.2, .3, 1] }, p => hi(p, () => { const q = p; (p => { p.lathe('plastic#44515e', [[.35, 0], [2, 0], [3.2, 3], [3.2, 11], [2.4, 13], [.35, 13]], [178, 0, 0], { ax: 'x', seg: 24 }); p.in([184, 0, 0], null, () => p.around(10, 3.2, q => q.box('plastic#2b343d', [6, .6, .8], null, { r: .2 }), { ax: 'x' })); tube(p, 'nitinol', 170, 178, .05, .3, { n: 2, seg: 10 }); })(q); }));
      K.part('rsheath', { sys: 'retrieve', t: B, to: [34, 26, 0], pin: [70, 36, 0], look: [.2, .3, 1] }, p => hi(p, () => { const q = p; (p => { tube(p, 'nylon#e2d4f4', 24, 140, 1.25, 1.55, { n: 70, seg: 24 }); tube(p, 'platinum', 25, 26.6, 1.56, 1.68, { n: 2, seg: 24 }); p.lathe('plastic#7a5aa0', [[1.28, 0], [2.4, 0], [3.4, 4], [3.4, 11], [1.28, 11]], [139.5, 0, 0], { ax: 'x', seg: 28 }); })(q); }));
      K.part('asheath', { sys: 'retrieve', t: A, to: [50, 38, 0], pin: [86, 36.6, 0], look: [.2, .3, 1] }, p => hi(p, () => { const q = p; (p => { tube(p, 'pebax#8fa9c4', 46, 126, 1.75, 2.15, { n: 50, seg: 28 }); p.lathe('plastic#35607f', [[1.8, 0], [3, 0], [4.2, 4], [4.6, 5], [4.6, 13], [1.8, 13]], [125.5, 0, 0], { ax: 'x', seg: 32 }); p.cyl('plastic#35607f', 1.7, 7, [134, 6, 0], { b: .4 }); p.decal(L.text('11 F', { px: 44, c: '#ffffff' }), 5.4, [134, 0, 4.75]); })(q); }));

      // ---------- only while it is used ----------
      const G = anatomy();
      K.part('cava', { sys: 'body', pin: [-13, -8, 0] }, p => p.put('vein', G.wall));
      K.part('dye', { sys: 'body', tag: false }, p => p.put('contrast', G.lumen));
      K.part('spine', { sys: 'body', film: 'spongy', pin: [-12, -44, -30] }, p => { for (const v of G.verts) p.put('bone', v); for (const v of G.discs) p.put('cartilage', v); });
      K.part('clot', { sys: 'body', pin: [-2, -2, 2], cut: false }, p => rod(p, 'clot', -26, 0, (x, a) => { const e = smooth(x, -26, -19) * smooth(-x, 0, 6); return Math.max(.25, (3.4 + .5 * Math.sin(x * .9 + a * .06) + .35 * Math.sin(x * 2.1 - a * .1)) * Math.sqrt(Math.max(.02, e))); }, { n: 60, seg: 30 }));

      const stream = (T, a, b, dy, dz, k) => ({ path: Array.from({ length: 36 }, (_, i) => { const s = a + (b - a) * i / 35, q = T.at(s, new Array(12)), f = q[1] > -60 ? k : k * .55; return [q[0] + f * dy, q[1], q[2] + f * dz]; }) });
      K.flow({ id: 'blood', name: 'Blood', color: '#7f9bff', until: .1, r: .55, speed: 34, parts: [], paths: [stream(way, 20, way.len - 70, 7, -1, 1), stream(way, 20, way.len - 70, -3, -7, 1), stream(leftWay, 20, leftWay.len - 70, 6, -5, 1), stream(leftWay, 20, leftWay.len - 70, -7, -2, 1), stream(leftWay, 20, leftWay.len - 70, 1, -9, 1), { path: [[-40, 37, -9], [-22, 35, -3], [-8, 36, -2], [-6, 56, -2], [-6, 90, -2]] }, { path: [[44, 29, -7], [28, 28, 1], [10, 27, 2], [6, 50, -2], [6, 90, -2]] }] });
    },
    monitor: { kind: 'xray', at: [-26, 0, 0], size: 74, plain: true, text: 'the filter on the table' },
    use: {
      legs: 6, cut: 'half', floor: null, only: ['cava', 'dye', 'spine', 'clot'], without: ['packed', 'cartridge'], secs: [3, 3.6, 3.4, 3.6, 3.6, 3.4],
      set: [{ k: 'width', t: 'The vena cava is', v: 24, list: [[20, '20 mm'], [24, '24 mm'], [30, '30 mm, too wide']] }, { k: 'tilt', t: 'The filter settles with a tilt of', v: 0, list: [[0, 'none'], [10, '10°'], [20, '20°']] }, { k: 'clot', t: 'The clot from the leg holds', v: 1, list: [[.3, '0.3 ml'], [1, '1 ml'], [3, '3 ml']] }],
      view: { box: [[0, -22, 0], [62, 112, 20]], dir: [.14, .12, 1] },
      look: [{ box: [[0, -28, 0], [110, 160, 20]], dir: [.05, .06, 1] }, { box: [[0, -16, 0], [60, 100, 20]], dir: [.14, .1, 1] }, { box: [[0, -10, 0], [46, 70, 30]], dir: [.3, .2, 1] }, { box: [[0, -10, 0], [46, 70, 30]], dir: [.14, .12, 1] }, { box: [[0, 18, 0], [40, 66, 30]], dir: [.26, .18, 1] }, { box: [[0, -2, 0], [48, 84, 30]], dir: [.18, .14, 1] }, { box: [[0, -28, 0], [110, 160, 20]], dir: [.05, .06, 1] }],
      flow: u => (u < .05 || (u > 2.05 && u < 3.05) || u > 5.95) ? 'blood' : '',
      at(Bn, u, s) {
        const q = state(u, s), leg = Bench.leg, apex = S0 + q.apexY, k = [q.D, q.tilt, q.mouth.toFixed(2), q.rm.toFixed(2), q.down.toFixed(3), q.apexY.toFixed(2)].join(), turn = 90;
        Bn.morph('cava', widen(q.R), 'w' + q.D);
        const dye = u < .5 || (u > 2.95 && u < 3.12) || u > 5.8; Bn.away('dye', !dye); if (dye) Bn.morph('dye', widen(q.R), 'w' + q.D);
        // the filter: in the sheath it travels with it
        const travel = 1 - q.sheathIn, fs = apex - 120 * travel, gone = u > 5.85, inBody = u >= .55 && !gone; Bn.away(['legs', 'arms', 'anchors', 'apex', 'hook'], !inBody);
        if (inBody) {
          Bn.thread('legs', way, fs, { key: k + travel.toFixed(3), twist: turn, pre: filterShape(q, 'legs') });
          Bn.thread('arms', way, fs, { key: k + travel.toFixed(3), twist: turn, pre: filterShape(q, 'arms') });
          Bn.thread('anchors', way, fs, { key: k + travel.toFixed(3), twist: turn, pre: filterShape(q, 'legs') });
          Bn.thread(['apex', 'hook'], way, fs, { key: k + travel.toFixed(3), twist: turn, pre: filterShape(q, '') });
        }
        // delivery: sheath with dilator over the wire, then the filter pushed to the mouth, then the sheath drawn back
        const low = (x, y, z, o) => { o[0] = x; o[1] = y + 34; o[2] = z; };
        const dil = u < .62, sheathUp = u < 2.6, mouthS = u < .35 ? S0 - 74 : u < 1.05 ? S0 - 74 + (apex - S0 + 74) * leg(u, .35, .6) : apex + q.mouth - 150 * q.back;
        Bn.away(['dsheath', 'dmark', 'dhub'], !sheathUp); Bn.away(['dilator', 'calib'], !dil); Bn.away('wire', !(u < .75)); Bn.away('pusher', !(u >= .6 && u < 2.55));
        if (sheathUp) Bn.thread(['dsheath', 'dmark', 'dhub'], way, mouthS, { key: mouthS.toFixed(1), twist: turn, pre: low });
        if (dil) Bn.thread(['dilator', 'calib'], way, mouthS - 150 * leg(u, .5, .62), { key: (mouthS - 150 * leg(u, .5, .62)).toFixed(1), twist: turn, pre: low });
        if (u < .75) Bn.thread('wire', way, mouthS + 55 - 190 * leg(u, .5, .75), { key: (mouthS + 55 - 190 * leg(u, .5, .75)).toFixed(1), twist: turn, pre: low });
        if (u >= .6 && u < 2.55) Bn.thread('pusher', way, fs - 150 * q.back, { key: (fs - 150 * q.back).toFixed(1), twist: turn, pre: low });
        // retrieval from above
        const ret = u > 3.4; Bn.away(['loop', 'scath', 'vise', 'rsheath', 'asheath'], !ret);
        if (ret) {
          const off = Math.sin(q.tilt * D) * -ARM * (q.down > 0 ? smooth(q.rm, -50, 4) : 1), hy = off + 1.2, loopX = 46 * (1 - q.snare) - 2.2, c = 1 - .87 * q.close, ls = apex + loopX;
          Bn.thread('loop', way, ls, { key: ls.toFixed(1) + q.close.toFixed(3) + off.toFixed(2), twist: turn, pre: (x, y, z, o) => { const w = 1 - smooth(x, 3, 16), f = 1 - (1 - c) * w; y -= 34; o[0] = x; o[1] = y * f + hy * (1 - smooth(x, 3, 60)) * q.snare; o[2] = z * f; } });
          const mouth = Math.max(q.rm, loopX - 4), sm = apex + (q.down > 0 ? q.rm : 52 - 24 * q.snare);
          Bn.thread('rsheath', way, sm - 24, { key: sm.toFixed(1) + off.toFixed(2), twist: turn, pre: (x, y, z, o) => { o[0] = x; o[1] = y - 34 + off * (1 - smooth(x - 24, 0, 40)) * q.snare; o[2] = z; } });
          Bn.thread('scath', way, apex + loopX, { key: ls.toFixed(1) + off.toFixed(2), twist: turn, pre: (x, y, z, o) => { o[0] = x; o[1] = y - 34 + hy * (1 - smooth(x - 16, 0, 44)) * q.snare; o[2] = z; } });
          const high = (x, y, z, o) => { o[0] = x; o[1] = y - 34; o[2] = z; };
          Bn.thread('vise', way, apex + loopX, { key: ls.toFixed(1), twist: turn, pre: high });
          Bn.thread('asheath', way, apex + 30 - 46, { key: (apex + q.lift).toFixed(1) + off.toFixed(2), twist: turn, pre: (x, y, z, o) => { o[0] = x; o[1] = y - 34 + off * (1 - smooth(x, 60, 110)) * q.snare; o[2] = z; } });
        }
        // the clot
        const cl = u > 2.22 && q.lysis < .97; Bn.away('clot', !cl);
        if (cl) {
          const h = Math.max(6, (NECK - FOOT) * q.hf), shrink = 1 - q.lysis, rest = L0 + q.apexY, len = 26, start = sAt(leftWay, -128), at = start + (rest - 24 - start) * q.come, big = Math.cbrt(q.V), reachR = Math.min(RFREE, q.R - .25);
          Bn.thread('clot', leftWay, at + 24 * q.pack, { key: [at.toFixed(1), q.pack.toFixed(3), q.lysis.toFixed(3), q.D, q.tilt, q.V, q.apexY.toFixed(1)].join(), twist: turn, pre: (x, y, z, o) => {
            const t = (x + len) / len, th = Math.atan2(z, y), frac = Math.min(1.25, Math.hypot(y, z) / 3.6), x1 = NECK - .6 - h * (1 - t), cone = R0 + (legP(x1) - R0) * (reachR - R0) / (RFREE - R0), r1 = frac * Math.max(.35, cone - .75) * (.55 + .45 * smooth(t, 0, .22)), r0 = Math.hypot(y, z) * Math.min(1.9, .75 + .3 * big), p = q.pack;
            const px = x * (.55 + .2 * big) * (1 - p) + (x1 - 0) * p, r = (r0 * (1 - p) + r1 * p) * (.3 + .7 * shrink); o[0] = px * 1 + 0; o[1] = r * Math.cos(th) + (px - ARM) * Math.sin(q.tilt * D) * p; o[2] = r * Math.sin(th);
          } });
        }
      },
      read(u, s) {
        const q = state(u, s), L_ = [['Vena cava', `${q.D} mm`, q.D > 28 ? 'warn' : ''], ['Push of one leg', `about ${Math.round(q.push * 1000)} mN`, q.D > 28 ? 'warn' : ''], ['Tilt', `${Math.round(q.tiltSet ? (q.u < 1.9 ? 0 : q.tilt) : 0)}°`, q.tiltSet > 15 ? 'warn' : ''], ['Hook to wall', q.legsOpen < .9 ? 'in the sheath' : q.hookGap < .3 ? 'touches' : `${q.hookGap.toFixed(1)} mm`, q.legsOpen > .9 && q.hookGap < 1 ? 'warn' : '']];
        if (u > 2.8 && u < 3.6) L_.push(['Lumen still open beside the clot', `${Math.round(q.open * 100)} %`, q.open > .5 ? 'good' : 'warn']); else L_.push(['Cone can hold', `${(q.Vc / 1000).toFixed(1)} ml`]);
        if (q.slide > .5 && u < 5) L_.push(['Filter has slid', `${q.slide.toFixed(0)} mm up`, 'warn']);
        return L_;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-26, 0, 0], size: 74, plain: true, text: 'the filter on the table' },
      watch: u => (u < .5 || (u > 2.95 && u < 3.12) || u > 5.8) ? { kind: 'dsa', name: 'DSA', at: [0, u < 4 && u > 1 ? 0 : -20, 0], size: u < 4 && u > 1 ? 90 : 150, iodine: .13, text: u < 1 ? 'cavogram: width and renal veins' : u < 4 ? 'the clot as a filling defect' : 'control cavogram' } : { kind: 'xray', name: 'Fluoroscopy', at: [0, u < .9 ? -30 : 2, 0], size: u < .9 || u > 5.2 ? 130 : 78, plain: false, gain: .8, text: 'no contrast: metal and bone only' },
    },
  };
})();
