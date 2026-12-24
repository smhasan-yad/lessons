// Balloon-expandable cobalt-chromium stent on its balloon, bare and ePTFE-covered, and what it does at the narrowed origin of an iliac artery.
// Facts the shapes follow (no maker's drawing was used):
//   iliac stents of this kind: 5 to 10 mm wide, lengths about 16 to 60 mm, 0.035 in (0.89 mm) wire, catheters 80 and 120 or 130 cm        (FDA IFU P110011 Assurant Cobalt; P120003 iCast)
//   bare 6 F sheath, nominal pressure 8 atm, rated burst 10 to 12 atm depending on the size (Assurant)        contrast : saline 1 : 1, purge with suction, never beyond rated burst
//   covered (ePTFE round a stainless stent, iCast): 8 x 38 mm is 34.7 mm long at nominal pressure, 7 F for the larger sizes, inflate at least 15 s, overlap stents 10 mm
//   pressure drop: a mean gradient above 10 mm Hg with a vasodilator is the usual mark of a significant iliac narrowing (PMC4646587)
// Strut size (about 0.09 x 0.12 mm), recoil (about 4 %), the shortening of the bare stent (about 4 %), flow (6 ml/s at rest, 18 with a vasodilator) and the lesion are round teaching values.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, rod, smooth, hill, offset } = IR, TAU = 2 * Math.PI;
  // ---------- the balloon catheter, tip at x = 0 ----------
  const TIP = 6, CONE = 5.5, WORK = 40, END = -(TIP + 2 * CONE + WORK), MID = -(TIP + CONE + WORK / 2), HB = -215, FILM = .06, CR = 2.1;
  const ST = size => MESH.stent({ rings: 12, crowns: 8, len: 37, dia: size, crimp: CR, short: .04, w: .15, t: .09, link: 2 });
  const CV = size => MESH.stent({ rings: 12, crowns: 8, len: 37, dia: size, crimp: CR + .1, short: .09, w: .15, t: .09, link: 2 });
  const SIZES = [6, 8, 10], BARE = Object.fromEntries(SIZES.map(s => [s, ST(s)])), COVER = Object.fromEntries(SIZES.map(s => [s, CV(s)])), M8 = BARE[8];
  /** The folded balloon under the stent: three wings laid round the shaft. */
  const folded = (x, th) => { const e = Math.min(1, Math.max(0, Math.min(-TIP - x, x - END) / 3)), saw = ((th / (TAU / 3)) % 1 + 1) % 1; return .72 + e * (.17 + .1 * saw); };
  const CONES = x => { const n = Math.min(-TIP - x, x - END) / CONE; return smooth(n, 0, 1); };
  const tableShape = { D: () => CR, x: MID, mid: true };
  const openShape = { D: () => 8, x: MID, mid: true, place: (x, th, r, o) => MESH.straight(x, th, r, o) };

  // ---------- the arteries ----------
  const way = Kit.track([[70, -95, 0], [48, -63, 0], [30, -37, 0], [16, -18, 0], [5, -3, 0], [1, 14, 0], [0, 45, 0], [0, 80, 0]], { n: 240 });
  const R0 = 4, LES = 103, HALF = 11, DMIN = 3.2, STENT = 97.5, ORIGIN = 113;
  const env = s => hill(s, LES, HALF, .75);
  /** Lumen of the diseased artery before anything is done: thicker plaque on one side. */
  const rFree = (s, th) => R0 - (R0 - DMIN / 2) * env(s) * (1 + .3 * Math.cos(th - 1.3));
  let ART;
  const art = () => ART || (ART = (() => {
    const T = Kit.tree([
      { way: [[0, 82, 0], [0, 46, 0], [0, 11, 0]], r: 8, wall: 1.3, shut: true },
      { way: [[0, 9, 0], [5, -3, 0], [16, -18, 0], [30, -37, 0], [48, -63, 0], [63, -85, 0]], r: R0, wall: 1.1 },
      { way: [[0, 9, 0], [-5, -3, 0], [-16, -18, 0], [-30, -37, 0], [-48, -63, 0], [-63, -85, 0]], r: R0, wall: 1.1 },
      { way: [[30, -37, 0], [33, -47, -6], [32, -62, -11], [30, -74, -13]], r: s => 2.8 - .8 * s, wall: .8 },
      { way: [[-30, -37, 0], [-33, -47, -6], [-32, -62, -11], [-30, -74, -13]], r: s => 2.8 - .8 * s, wall: .8 },
    ], { wall: 1.1, blend: 4 });
    // everything that contrast fills, except the diseased artery: that one changes and is its own solid
    const C = Kit.tree([
      { way: [[0, 82, 0], [0, 46, 0], [0, 11, 0]], r: 8, shut: true },
      { way: [[0, 9, 0], [-5, -3, 0], [-16, -18, 0], [-30, -37, 0], [-48, -63, 0], [-63, -85, 0]], r: R0, shut: true },
    ], { wall: 1, blend: 4 });
    return { wall: Kit.G.field(T.wall, .66), rest: Kit.G.field(C.lumen, 1.1) };
  })());
  // which of 121 points of the artery's middle line is nearest, looked up in a fine grid instead of searched each time
  const pts = []; for (let i = 0; i <= 120; i++) pts.push(way.at(60 + i * .5, new Array(12)).slice(0, 3));
  const GRID = new Int16Array(76 * 126).fill(-1), near = (x, y) => { const c = Math.round((x + 2) / .4) + 76 * Math.round((y + 36) / .4); if (GRID[c] >= 0) return GRID[c]; const X = (c % 76) * .4 - 2, Y = Math.floor(c / 76) * .4 - 36; let best = 1e9, k = 0; for (let i = 0; i <= 120; i++) { const d = (X - pts[i][0]) ** 2 + (Y - pts[i][1]) ** 2; if (d < best) { best = d; k = i; } } return GRID[c] = k; };
  const LESS = { D: (s, th) => 2 * rFree(ORIGIN + 3 - s, th), x: ORIGIN + 3, place: MESH.along(way, 0) };
  const PL = { a: ORIGIN + 3 - (LES + HALF), b: ORIGIN + 3 - (LES - HALF) }, DYE = { D: () => .02, x: 120, place: MESH.along(way, 0) };
  const plaqueGeo = R => MESH.sleeve(LESS, PL.a, PL.b, 0, (p, th) => { const s = ORIGIN + 3 - p; return Math.max(.03, R(s) - rFree(s, th)); }, { ns: 40, nt: 44 });
  const dyeGeo = R => MESH.sleeve(DYE, 0, 46, 0, (p, th) => Math.max(.2, R(120 - p, th) - .05), { ns: 70, nt: 30 });

  /** Pressure lost over a short narrowing (friction plus the jet behind it, after Young and Tsai), mm Hg. d: width mm, len: mm, q: ml/s, in an artery of 8 mm */
  const drop = (d, len, q) => { const mu = .0035, rho = 1060, Q = q * 1e-6, ds = d * 1e-3, A0 = Math.PI * (R0 * 1e-3) ** 2, As = Math.PI * ds * ds / 4, v = Math.max(0, Q / As - Q / A0); return (128 * mu * Q * len * 1e-3 / (Math.PI * ds ** 4) - 128 * mu * Q * len * 1e-3 / (Math.PI * (2 * R0 * 1e-3) ** 4) + 1.52 * rho / 2 * v * v) / 133.32; };

  /** Everything that follows from the moment u and the choices s. */
  const state = (u, s) => {
    const leg = Bench.leg, size = s.size, covered = s.kind === 'covered', M = (covered ? COVER : BARE)[size], crimp = covered ? CR + .1 : CR, rec = covered ? .05 : .04;
    const up = leg(u, 4.05, 4.95), down = leg(u, 5, 5.35), P = u < 4 ? 0 : 10 * up * (1 - down) - down;
    const peakUp = u < 5 ? up : 1, ends = smooth(peakUp, .08, .5), mid = smooth(peakUp, .3, .95), recoil = rec * leg(u, 5, 5.4);
    /** width of the stent at s mm from its leading end: the ends open first */
    const Dia = x => { const k = Math.min(1, Math.max(0, Math.min(x, 37 - x) / 9)), open = ends + (mid - ends) * smooth(k, 0, 1); return crimp + (size - crimp) * open * (1 - recoil); };
    const final = size * (1 - rec), placed = u >= 5.4;
    // the narrowest width left
    const dMin = u < 4 ? DMIN : Math.max(DMIN, Dia(18.5));
    const sheath = u < 1 ? 28 : u < 2 ? 28 + 94 * leg(u, 1.05, 2) : u < 3 ? 122 : u < 6 ? 122 - 52 * leg(u, 3.05, 3.9) : 70 - 8 * leg(u, 6, 6.6);
    const dil = u < 2.45 ? sheath + 12 : sheath + 12 - 110 * leg(u, 2.45, 2.75);
    const tip = u < 2.7 ? 20 : u < 5.35 ? 20 + (STENT - MID - 20) * leg(u, 2.7, 3) : STENT - MID - (STENT - MID - 22) * leg(u, 5.4, 6);
    const wire = 40 + 112 * leg(u, 0, 1);
    const after = u >= 5.4, d = after ? Math.min(2 * R0 + .8, Math.max(DMIN, final)) : DMIN;
    return { u, size, covered, M, P, up, Dia, final, placed, dMin, sheath, dil, tip, wire, recoil, d, after, rest: Math.max(0, drop(d, after ? 37 : 2 * HALF * .7, 6)), hyper: Math.max(0, drop(d, after ? 37 : 2 * HALF * .7, 18)) };
  };

  MACHINES.stent = {
    id: 'stent', unit: 1, floor: -26, ao: .014, dot: .42,
    view: { dir: [.2, .34, 1], open: [.28, .5, 1], laid: [.03, 1, .6], cut: [.14, .34, 1], list: ['stent', 'balloon', 'tip', 'bands', 'cstent'], list2: ['stent', 'balloon', 'tip', 'bands', 'cstent', 'film'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [MID, 0, 0], range: 4 },
    systems: [['stent', 'Stent'], ['bal', 'Balloon'], ['shaft', 'Shaft and hub'], ['access', 'Sheath and wire'], ['body', 'Arteries']],
    build(K) {
      // ---------- stent ----------
      K.part('stent', { sys: 'stent', film: 'silver', t: [.25, .9], to: [0, 12, 0], pin: [MID + 6, 1.1, .3], look: [.2, .35, 1] }, p => p.put('cobalt', M8.geo(tableShape)));
      const show = { D: () => 8, x: MID - 2, mid: true, w: .34, t: .22 };
      const at = [0, -16, 0];
      K.part('film', { sys: 'stent', aside: true, t: [.25, .9], to: [0, -13, 0], pin: [MID - 10, -12.5, 2], look: [.2, .3, 1] }, p => p.in(at, null, () => p.put('eptfe', MESH.sleeve({ D: () => 8, x: MID - 2 + COVER[8].layout(show).total / 2 }, COVER[8].layout(show).total * .42, COVER[8].layout(show).total, .1, .16, { ns: 40, nt: 56 }))));
      K.part('cstent', { sys: 'stent', aside: true, t: [.25, .9], to: [0, -5, 0], pin: [MID + 8, -12, 1], look: [.2, .3, 1] }, p => p.in(at, null, () => p.put('cobalt', COVER[8].geo(show))));
      // ---------- balloon ----------
      K.part('balloon', { sys: 'bal', t: [.18, .75], to: [0, 4.5, 0], pin: [-10, 1, .4], look: [.3, .35, 1] }, p => p.put('nylon#cfe6f2', Kit.G.vessel(IR.line(END, -TIP), (k, th) => folded(END + k * (-TIP - END), th * D) - FILM, FILM, { n: 90, seg: 60 })));
      K.part('bands', { sys: 'bal', t: [.32, .88], to: [0, -4.5, 0], pin: [-TIP - CONE, .9, .4], look: [.2, .3, 1] }, p => { for (const x of [-TIP - CONE + .2, END + CONE - .2]) tube(p, 'platinum', x - .6, x + .6, .655, .73, { n: 4, seg: 28 }); });
      K.part('tip', { sys: 'bal', t: [.18, .75], to: [11, 0, 0], pin: [-2, .6, 0], look: [.4, .3, 1] }, p => { tube(p, 'pebax#2f6fb0', -TIP, 0, .475, x => .52 + .28 * smooth(-x, 0, 4.5), { n: 20, seg: 28 }); });
      // ---------- shaft and hub ----------
      K.part('inner', { sys: 'shaft', t: [.32, .88], to: [0, -9, 0], pin: [-44, -.5, .4], look: [.2, .3, 1] }, p => { tube(p, 'ptfe', HB + 45, -TIP + .4, .475, .53, { n: 100, seg: 18 }); tube(p, 'pebax#b9c8d6', HB + 45, -TIP + .4, .53, .65, { n: 100, seg: 18 }); });
      K.part('outer', { sys: 'shaft', t: [0, 1], to: [0, 0, 0], pin: [-80, .9, 0], look: [.2, .3, 1] }, p => { tube(p, 'pebax#2c5f98', HB + 45, END - .2, .72, .84, { n: 80, seg: 28 }); tube(p, 'pebax#2c5f98', END - 1.2, END + .5, .85, .93, { n: 4, seg: 28 }); });
      K.part('relief', { sys: 'shaft', t: [.18, .75], to: [-3, 9, 0], pin: [HB + 40, 2.4, 0], look: [.2, .3, 1] }, p => tube(p, 'rubber#1f4d7e', HB + 15, HB + 52, .85, x => .95 + 2 * smooth(-x, -(HB + 52), -(HB + 15)) + (x < HB + 41 && Math.sin((x - HB) * 2.4) > 0 ? .22 : 0), { n: 100, seg: 30 }));
      K.part('hub', { sys: 'shaft', t: [.18, .75], to: [-15, 0, 0], pin: [HB - 1, 5, 4], look: [.1, .3, 1] }, p => {
        p.loft('acrylic#cfe0ee', [[0, 3.4, 3.4, 2.2], [6, 4.4, 4.2, 2.6], [16, 8.2, 4.8, 3], [27, 11.4, 4.8, 3.2], [31, 10.8, 4.2, 3]], { at: [HB + 15, -3.2, 0], rot: [0, 0, 90], t: .9 });
        tube(p, 'plastic#e7edf2', HB - 16, HB + 15, .55, 1.6, { n: 12, seg: 20 }); p.in([HB + 1, -2.2, 0], [0, 0, 32], () => tube(p, 'plastic#e7edf2', -21, 0, .55, 1.4, { n: 12, seg: 18 }));
        p.decal(L.plate('Radyssey Iliac', ['8 × 37 mm   0.035 in   6 F', 'nominal 8 atm', 'rated burst 12 atm'], { w: 470, bg: '#ffffff', c: '#16324d' }), 15.5, [HB - 1.6, -3.4, 5.1]);
      });
      K.part('wport', { sys: 'shaft', t: [.18, .75], to: [-30, 6, 0], pin: [HB - 21, 3, 1], look: [-.3, .3, 1] }, p => { IR.luerF(p, [HB - 16, 0, 0], [0, 180, 0], { mat: 'plastic#f2f5f7' }); p.decal(L.text('WIRE', { px: 40, c: '#24425f' }), 5.2, [HB - 19.4, 0, 1.2]); });
      const PORT = [HB - 16.8, -13.3, 0];
      K.part('bport', { sys: 'shaft', t: [.18, .75], to: [-28, -10, 0], pin: [HB - 22, -16, 1], look: [-.3, .2, 1] }, p => { IR.luerF(p, PORT, [0, 180, -32], { mat: 'plastic#4c93cf' }); p.in(PORT, [0, 0, 32], () => p.decal(L.text('BALLOON', { px: 40, c: '#ffffff' }), 6.4, [-3.4, 0, 1.2])); });
      // ---------- sheath, dilator, wire ----------
      K.part('sheath', { sys: 'access', aside: true, t: [0, .6], to: [0, -9, 0], pin: [-40, -30, 2], look: [.2, .3, 1] }, p => p.in([0, -31, 0], null, () => tube(p, 'nylon#a8bcd4', -130, 0, 1.13, x => 1.36 - .1 * smooth(x, -2.5, 0), { n: 100, seg: 32 })));
      K.part('smark', { sys: 'access', aside: true, t: [0, .6], to: [0, -12, 0], pin: [-2.4, -29.6, 1], look: [.3, .3, 1] }, p => p.in([0, -31, 0], null, () => tube(p, 'platinum', -3.4, -1.8, 1.37, 1.45, { n: 3, seg: 32 })));
      K.part('valve', { sys: 'access', aside: true, t: [0, .6], to: [-8, -9, 0], pin: [-140, -25, 3], look: [.1, .3, 1] }, p => p.in([0, -31, 0], null, () => {
        p.lathe('plastic#d9e2e8', [[1.15, -146], [4.2, -146], [4.6, -143], [4.6, -135], [2.6, -133], [1.7, -130], [1.15, -130]], null, { ax: 'x', seg: 36 });
        p.cyl('rubber#3b4b58', 4.8, 3.2, [-147.6, 0, 0], { ax: 'x', b: .8 }).cyl('plastic#c23b34', 2.1, 9, [-139, 7, 0], { b: .4 });
        p.pipe('nylon#d9ecf7', [[-139, 11, 0], [-140, 17, 0], [-150, 19, 0], [-162, 16, 0]], 1.3, { n: 24, seg: 12 }); IR.luerF(p, [-162, 16, 0], [0, 180, -14], { mat: 'plastic#c23b34' });
        p.decal(L.text('6 F', { px: 44, c: '#1d3346' }), 4.6, [-139, 0, 4.7]);
      }));
      K.part('dilator', { sys: 'access', aside: true, t: [0, .6], to: [12, -12, 0], pin: [8, -38, 1], look: [.3, .3, 1] }, p => p.in([0, -39, 0], null, () => { tube(p, 'pebax#5b4a86', -150, 12, .475, x => 1.05 - .55 * smooth(x, 3, 12), { n: 90, seg: 26 }); tube(p, 'plastic#5b4a86', -160, -150, .475, 2.6, { n: 4, seg: 24 }); }));
      K.part('wire', { sys: 'access', t: [.05, .6], to: [0, 22, 0], pin: [14, .4, 0], look: [.3, .3, 1] }, p => p.in([28, 0, 0], null, () => IR.wire(p, 270, .889, { floppy: 32 })));

      // ---------- only while it is used ----------
      const A = art();
      K.part('artery', { sys: 'body', pin: [14, 44, 0] }, p => p.put('artery', A.wall));
      K.part('plaque', { sys: 'body', pin: [13, -14, 0] }, p => p.put('plaque', plaqueGeo(() => R0 + .05)));
      K.part('dye', { sys: 'body', cut: false, tag: false }, p => { p.put('contrast', A.rest); p.put('contrast#d0402f', dyeGeo(rFree)); });
      K.part('pcath', { sys: 'access', cut: false, pin: [0, 40, 2] }, p => tube(p, 'pebax#3f9b6a', -190, 0, .47, .66, { n: 120, seg: 20 }));
      K.flow({ id: 'blood', name: 'Blood', color: '#ff5a4d', until: .1, r: .42, speed: 40, parts: [], paths: [[0, 0], [1, .4], [-1, -.3], [.3, -1], [-.5, .9]].map(([y, z]) => ({ path: Array.from({ length: 40 }, (_, i) => { const s = 190 - i / 39 * 160, q = way.at(s, new Array(12)), k = s > ORIGIN ? 1 : .6; return [q[0] + q[3] * y * k, q[1] + q[4] * y * k, q[2] + z * k]; }) })) });
    },
    monitor: { kind: 'xray', at: [-30, -6, 0], size: 100, plain: true, iodine: .5, text: 'the stent on its balloon, on the table' },
    use: {
      legs: 7, cut: 'half', floor: null, only: ['artery', 'plaque', 'dye', 'pcath'], without: ['cstent'], secs: [3, 3.4, 4.2, 3.2, 4, 3.4, 3],
      set: [{ k: 'kind', t: 'The stent is', v: 'bare', list: [['bare', 'Bare'], ['covered', 'Covered']] }, { k: 'size', t: 'Stent and balloon', v: 8, list: [[6, '6 mm'], [8, '8 mm'], [10, '10 mm']] }],
      view: { box: [[10, -14, 0], [46, 58, 16]], dir: [.02, .04, 1] },
      look: [{ box: [[6, -4, 0], [90, 108, 22]], dir: [.04, .05, 1] }, { box: [[10, -6, 0], [70, 90, 18]], dir: [.02, .04, 1] }, { box: [[18, -26, 0], [62, 76, 18]], dir: [-.12, .1, 1] }, null, { box: [[18, -24, 0], [56, 70, 18]], dir: [.02, .04, 1] }, { box: [[10, -13, 0], [34, 44, 16]], dir: [-.18, .14, 1] }, null, { box: [[8, -6, 0], [72, 96, 18]], dir: [.02, .04, 1] }],
      flow: u => u < 1.7 || u > 6.5 ? 'blood' : '',
      at(B, u, s) {
        const q = state(u, s), M = q.M, path = MESH.along(way, 0);
        // where the stent is: before it opens it rides on the catheter, afterwards it stays
        const cx = q.u >= 4 ? STENT : q.tip + MID;
        const shape = { D: q.Dia, x: cx, mid: true, place: path }, total = M.layout(shape).total, top = cx + total / 2;
        const skey = [s.kind, s.size, cx.toFixed(1), q.Dia(18).toFixed(2), q.Dia(0).toFixed(2)].join();
        if (B.sk_ !== skey || B.by.get('stent').key_ !== 'u') {
          B.sk_ = skey; MESH.write(B, 'stent', { cobalt: [M.geo(shape)] }); B.by.get('stent').key_ = 'u';
          if (q.covered) MESH.write(B, 'film', { eptfe: [MESH.sleeve({ D: q.Dia, x: top, place: path }, 0, total, .1, .16, { ns: 40, nt: 56 })] });
        }
        B.away('film', !q.covered);
        // wall and plaque give way where the stent presses
        const touch = q.up > 0 || u >= 5, at = st => st > top || st < top - total ? 0 : q.Dia(top - st) / 2 + (q.covered ? .12 : .045);
        const wallR = st => { const r = touch ? at(st) : 0; return R0 + Math.max(0, (r ? r + .42 * env(st) : 0) - R0) * (1 - smooth(st, 107, 112)); };
        const push = st => { let a = 0; for (let k = -4; k <= 4; k++) a += wallR(st + k * .8) - R0; return a / 9; };
        const key = touch ? q.Dia(18).toFixed(2) + q.Dia(0).toFixed(2) + s.kind : '0';
        if (B.wk_ !== key || B.by.get('artery').key_ === undefined) {
          B.wk_ = key; const T = []; for (let i = 0; i <= 120; i++) T.push(push(60 + i * .5));
          
          B.morph('artery', (x, y, z, o) => { o[0] = x; o[1] = y; o[2] = z; if (x < -2 || y > 22 || x > 28 || y < -36) return; const k = near(x, y), p = pts[k], d = Math.hypot(x - p[0], y - p[1], z), w = 1 - smooth(d, 5.6, 8.5); if (!w || !T[k] || d < .1) return; const f = 1 + T[k] * w / d; o[0] = p[0] + (x - p[0]) * f; o[1] = p[1] + (y - p[1]) * f; o[2] = z * f; }, key);
          B.by.get('artery').key_ = key;
          const lum = (st, th) => Math.max(rFree(st, th), touch ? at(st) : 0);
          MESH.write(B, 'plaque', { plaque: [plaqueGeo(st => R0 + push(st))] });
          // the plaque is squeezed: its inner face is the stent
          if (touch) MESH.write(B, 'plaque', { plaque: [MESH.sleeve({ D: (p, th) => 2 * lum(ORIGIN + 3 - p, th), x: ORIGIN + 3, place: path }, PL.a, PL.b, 0, (p, th) => { const st = ORIGIN + 3 - p; return Math.max(.03, R0 + push(st) - lum(st, th)); }, { ns: 40, nt: 44 })] });
          B.lum_ = lum;
        }
        const dsa = u < .55 || u > 6.65; B.away('dye', !dsa);
        // the contrast is only reshaped while it can be seen
        if (dsa && (B.dk_ !== key || B.by.get('dye').key_ !== key)) { B.dk_ = key; MESH.write(B, 'dye', { contrast: [art().rest, dyeGeo(B.lum_)] }); B.by.get('dye').key_ = key; }
        // catheters follow the lumen
        B.thread('wire', way, q.wire - 28, { key: q.wire.toFixed(2) });
        B.thread(['sheath', 'smark'], way, q.sheath, { key: q.sheath.toFixed(2), pre: (x, y, z, o) => { o[0] = x; o[1] = y + 31; o[2] = z; } });
        B.thread('valve', way, q.sheath, { key: q.sheath.toFixed(2), rigid: -130, pre: (x, y, z, o) => { o[0] = x; o[1] = y + 31; o[2] = z; } });
        B.thread('dilator', way, q.dil - 12, { key: q.dil.toFixed(2), pre: (x, y, z, o) => { o[0] = x; o[1] = y + 39; o[2] = z; } });
        B.away('dilator', u > 2.76);
        const gone = u < 2.55; B.away(['balloon', 'bands', 'tip', 'inner', 'outer', 'relief', 'hub', 'wport', 'bport'], gone); B.away('stent', gone); if (gone) B.away('film', true);
        const tk = q.tip.toFixed(2);
        B.thread(['tip', 'inner', 'outer', 'bands'], way, q.tip, { key: tk }); B.thread(['relief', 'hub', 'wport', 'bport'], way, q.tip, { key: tk, rigid: HB + 45 });
        const full = q.up * (1 - Bench.leg(u, 5, 5.35)), wrap = Bench.leg(u, 5.1, 5.4), bk = tk + '|' + full.toFixed(3) + '|' + wrap.toFixed(2) + '|' + q.Dia(18).toFixed(2) + q.Dia(0).toFixed(2) + s.size;
        B.thread('balloon', way, q.tip, { key: bk, pre: (x, y, z, o) => {
          const r = Math.hypot(y, z) || 1e-6, th = Math.atan2(z, y), f0 = folded(x, th), outside = r > f0 - FILM / 2;
          // open: under the stent as wide as the stent, beyond its ends a shoulder, then the cones
          const xs = x - MID, half = total / 2, under = Math.abs(xs) <= half, dia = under ? q.Dia(half - xs) : q.size, R = .75 + (Math.max(.9, dia / 2 - .1) - .75) * CONES(x);
          const flat = f0 + (u > 5.1 ? .22 * wrap * Math.max(0, Math.sin(3 * th)) * CONES(x) : 0), target = full > 0 ? Math.max(flat, under && u < 5 ? R : .75 + (R - .75) * full) : flat, k = (target - (outside ? 0 : FILM)) / r;
          o[0] = x; o[1] = y * k; o[2] = z * k; } });
        // control: a thin catheter reaches the aorta for the pressure
        const pc = u > 5.9; B.away('pcath', !pc); if (pc) { const t = 40 + 112 * Bench.leg(u, 6.1, 6.8); B.thread('pcath', way, t, { key: t.toFixed(2) }); }
      },
      read(u, s) {
        const q = state(u, s), M = q.M, total = M.layout({ D: q.Dia }).total;
        const bad = q.after && q.final < 7.4, big = q.size > 9 && u > 4.4;
        const out = [['Pressure', q.P < -.05 ? 'suction' : `${q.P.toFixed(1)} atm`], ['Stent', u < 2.55 ? 'not yet in' : `${q.Dia(18.5).toFixed(1)} mm${q.after ? ', recoiled' : ''}`, big ? 'warn' : ''], ['Stent length', `${total.toFixed(1)} mm`], ['Metal on the wall', q.covered ? 'all covered' : u < 4.5 ? 'crimped' : `${Math.round(M.share(q.Dia(18.5)) * 100)} %`]];
        out.push(['Drop at rest', `${q.rest.toFixed(0)} mm Hg`], ['With vasodilator', `${q.hyper.toFixed(0)} mm Hg`, q.hyper > 10 ? 'warn' : 'good']);
        if (bad) out[1] = ['Stent', `${q.final.toFixed(1)} mm: loose in an 8 mm artery`, 'warn'];
        if (big) out[0] = ['Artery stretched', `${Math.round((q.Dia(0) / 8 - 1) * 100)} % too wide`, 'warn'];
        return out;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-30, -6, 0], size: 100, plain: true, iodine: .5, text: 'the stent on its balloon, on the table' },
      watch: u => u < .55 || u > 6.65 ? { kind: 'dsa', name: 'DSA', at: [6, -8, 0], size: 110, iodine: .8, gain: 1.1, text: 'contrast in the aorta and both iliac arteries' } : { kind: 'xray', name: 'Fluoroscopy', at: [13, -17, 0], size: 70, plain: false, iodine: .5, text: 'markers, stent and wire' },
    },
  };
})();
