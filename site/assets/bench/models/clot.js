// Clot removal set for an acutely blocked leg artery: a multi-side-hole infusion catheter with its tip-occluding wire,
// and a large-lumen aspiration catheter with pump, collection jar and separator.
// Facts the shapes and the use follow (no maker's drawing was used):
//   infusion catheter 4 or 5 F, many side holes over an infusion length of 5 to 50 cm, tip closed by a wire            (maker's product page, Cragg-McNamara)
//   all side holes inside the clot; check angiogram at 6 to 12 h; infusion usually 12 to 24 h, not beyond 48 h as a rule (CIRSE standards, PMC13841680)
//   aspiration catheter 6 to 8 F, suction by 50 mL syringe or pump                                                     (same)
//   pump vacuum up to about 29 inHg (98 kPa)                                                                           (PMC10370637 and references)
// Inner diameters (about 1.8 mm for 6 F, 2.2 mm for 8 F), hole number and size, flow rates, clot shrinkage and blood volumes are teaching values.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, rod, smooth, hill } = IR, TAU = 2 * Math.PI, PI = Math.PI;
  const ART = 5, HUB = -230, AY = -16, KPA = 98;
  const way = Kit.track([[-330, 40, 0], [-200, 40, 0], [-135, 38, 0], [-105, 27, 0], [-82, 9, 0], [-58, 0, 0], [0, -.6, 0], [60, 1.4, 0], [130, -3, 0]], { n: 420 });
  const SX = (() => { const q = new Array(12), T = []; for (let i = 0; i <= 420; i++) { const s = i / 420 * way.len; way.at(s, q); T.push([q[0], s]); } return x => { let i = 1; while (i < 420 && T[i][0] < x) i++; const a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); }; })();
  const at = (s, y = 0) => { const q = way.at(s, new Array(12)); return [q[0] + q[3] * y, q[1] + q[4] * y, q[2] + q[5] * y]; };
  const S0 = SX(-62), S1 = SX(125), CA = SX(2), CB = SX(58), NAR = SX(48);
  const free = st => ART - 2.8 * hill(st, NAR, 7, .5);
  const noise = (st, th) => Math.sin(st * .83 + 3 * th) * Math.sin(st * .31 - 2 * th + 1) + .5 * Math.sin(st * 2.1 + 5 * th);
  const ID = { s6: 1.78, s8: 2.21 };
  /** Force on a clot held at the mouth: pressure difference x area of the opening. */
  const force = m => KPA * 1000 * PI * Math.pow(ID[m] / 2000, 2);

  const state = (u, s) => {
    const leg = Bench.leg, m = s.method, drip = m === 'drip', p = leg(u, 3.05, 3.97), k = m === 's6' ? .76 : 1;
    const bal = u < 5 ? 0 : leg(u, 5.3, 5.7) * (1 - leg(u, 5.75, 5.95)), dil = u >= 5.68;
    // where the clot begins and ends, and what is left on the wall
    let a = CA, b = CB;
    if (drip) { a = CA + 9 * p; b = CB - 4 * p; }
    else a = CA + (CB - CA - (m === 's8' ? 3 : 7)) * p;
    // the balloon presses what is left flat against the wall
    const res = st => ((drip ? .22 : m === 's8' ? .16 : .38) + .55 * hill(st, NAR - 3, 6, .5)) * (dil ? .25 : 1);
    const lum = st => { let f = free(st); if (bal) f = Math.max(f, Math.min(ART, bal * ART)); if (dil) f = Math.max(f, ART - .5 * hill(st, NAR, 7, .5)); return f; };
    /** radius of the open channel through the clot at st */
    const hole = (st, th = 0) => {
      const R = lum(st) / 2; if (st < a - .2 || st > b + .2) { if (drip || st > b) return R - .06; const t = res(st) * .7; return st < CA ? R - .06 : Math.max(.3, R - t * (1 + .5 * noise(st, th))); }
      const start = u < 1.2 ? .02 : st < CA + (CB - CA + 6) * leg(u, 1.2, 1.9) ? (u < 2.1 || !drip ? .5 : .86) : .02;
      if (!drip) return Math.min(R - .06, start);
      const end = Math.max(.9, R - res(st)) * (1 + .1 * noise(st, th));
      return Math.min(R - .06, start + (end - start) * Math.pow(p, .8) + .22 * Math.sin(p * PI) * noise(st * 1.7, th));
    };
    const left = Math.max(0, Math.min(1, drip ? 1 - .9 * Math.pow(p, .85) : 1 - (m === 's8' ? .94 : .86) * p));
    return { u, m, drip, p, k, a, b, lum, hole, res, left, bal, dil, open: u < 3 ? false : p > (drip ? .3 : .85) };
  };

  MACHINES.clot = {
    id: 'clot', unit: 1, floor: -40, ao: .012, dot: .4,
    view: { dir: [.08, .34, 1], open: [.2, .55, 1], laid: [.03, 1, .6], cut: [.05, .24, 1], list: ['icath', 'occl', 'acath', 'jar', 'pump'], list2: ['syr', 'plunger', 'jar', 'pump', 'tubing', 'ihub', 'ahub', 'icath', 'occl', 'acath', 'separator', 'basket'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [-90, 0, 0], range: 6 },
    systems: [['inf', 'Infusion set'], ['asp', 'Aspiration set'], ['other', 'Wire, sheath, balloon'], ['body', 'Leg artery']],
    build(K) {
      const holes = (p, x0, x1, r, n) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n, th = i * 137.5 % 360; p.in([x, 0, 0], [th, 0, 0], () => p.cyl('rubber#101218', .17, .07, [0, r, 0], { ax: 'y' })); } };
      // ---------- infusion set ----------
      K.part('icath', { sys: 'inf', t: [.1, .7], to: [0, 9, 0], pin: [-36, .9, 0], look: [.2, .4, 1] }, p => { tube(p, 'pebax#8a5fc0', HUB, -1, .56, x => .835 - .2 * smooth(x, -4, -1), { n: 150, seg: 22 }); holes(p, -68, -6, .83, 44); });
      K.part('imarks', { sys: 'inf', t: [.15, .75], to: [0, 16, 0], pin: [-68, 1, 0], look: [.3, .4, 1] }, p => { for (const x of [-4.6, -69]) tube(p, 'platinum', x - 1.3, x, .84, .9, { n: 3, seg: 26 }); });
      K.part('occl', { sys: 'inf', t: [.15, .7], to: [34, 3, 0], pin: [4, .5, 0], look: [.4, .3, 1] }, p => { rod(p, 'steel', HUB - 18, 1.2, .44, { n: 120, seg: 14 }); p.ball('platinum', .58, [1.3, 0, 0]); p.cyl('plastic#2b8a63', 2.2, 8, [HUB - 21, 0, 0], { ax: 'x', b: .5 }); });
      K.part('ihub', { sys: 'inf', t: [.1, .6], to: [-14, 9, 0], pin: [HUB - 4, 3.6, 1], look: [-.2, .4, 1] }, p => { IR.luerF(p, [HUB, 0, 0], [0, 180, 0], { mat: 'plastic#f2f5f7' }); p.cyl('plastic#8a5fc0', 2.3, 5, [HUB + 1, 0, 0], { ax: 'x', b: .5 }); p.cyl('plastic#f2f5f7', 1.3, 8, [HUB - 5, 4.6, 0], { ax: 'y', b: .3 }); p.cyl('plastic#8a5fc0', 1.9, 3, [HUB - 5, 9.4, 0], { ax: 'y', b: .4 }); p.decal(L.text('INFUSE', { px: 36, c: '#4a2d7a' }), 7, [HUB - 5, 0, 2.6]); });
      // syringe pump
      const SP = [-268, -4, -34];
      K.part('syr', { sys: 'inf', t: [.05, .55], to: [-22, 14, -8], pin: [SP[0], SP[1] + 16, SP[2] + 8], look: [.2, .5, 1] }, p => p.in(SP, null, () => {
        p.box('cover#e6ebf0', [58, 18, 24], [0, -6, 0], { r: 3 }); p.box('screen', [20, 9, .6], [-12, -5, 12.2], { r: 1 }); p.decal(L.plate('Radyssey Flow', ['pump: example setting', 'see the numbers'], { w: 420, bg: '#14303f', c: '#8fe0b0' }), 19, [-12, -5, 12.6]);
        for (let i = 0; i < 3; i++) p.cyl('plastic#3f8fd0', 2, 1.6, [6 + i * 7, -6, 12.4], { ax: 'z', b: .5 });
        tube(p, 'nylon#dceefa', -18, 20, 6.2, 6.7, { n: 6, seg: 40 });
      }));
      K.part('plunger', { sys: 'inf', t: [.05, .55], to: [-22, 26, -8], pin: [SP[0] - 30, SP[1] + 8, SP[2]], look: [.2, .5, 1] }, p => p.in(SP, null, () => { p.cyl('rubber#2c2f36', 6.1, 3, [-8, 6.5 - 6.5, 0], { ax: 'x', b: .6 }); rod(p, 'plastic#f2f5f7', -36, -9, 2.4, { n: 4, seg: 16 }); p.cyl('plastic#f2f5f7', 6.5, 2, [-37, 0, 0], { ax: 'x', b: .5 }); }));
      // ---------- aspiration set ----------
      const lower = (id, o, f) => K.part(id, o, p => p.in([0, AY, 0], null, () => f(p)));
      lower('acath', { sys: 'asp', t: [.2, .8], to: [0, -8, 0], pin: [-40, AY + 1.5, 0], look: [.3, .4, 1] }, p => { tube(p, 'pebax#2f7fb5', HUB, -.8, 1.105, 1.335, { n: 150, seg: 30 }); });
      lower('amark', { sys: 'asp', t: [.25, .85], to: [14, -10, 0], pin: [-.6, AY + 1.6, 0], look: [.6, .3, 1] }, p => tube(p, 'platinum', -1.8, 0, 1.108, 1.36, { n: 3, seg: 36 }));
      lower('separator', { sys: 'asp', t: [.2, .75], to: [46, -2, 0], pin: [-6, AY + .8, 0], look: [.4, .3, 1] }, p => { rod(p, 'nitinol', HUB - 16, 3, .23, { n: 100, seg: 10 }); tube(p, 'platinum', -9, -3, .2, x => .3 + .6 * Math.pow(Math.sin(PI * (x + 9) / 6), 2), { n: 24, seg: 20 }); p.cyl('plastic#d98a2b', 1.8, 7, [HUB - 18, 0, 0], { ax: 'x', b: .5 }); });
      K.part('basket', { sys: 'asp', aside: true, t: [.2, .8], to: [0, -10, 0], pin: [-30, AY - 14, 2], look: [.1, .3, 1] }, p => p.in([0, AY - 14, 0], null, () => { const M = MESH.stent({ rings: 5, crowns: 4, len: 26, dia: 5, crimp: 1.2, short: .05, w: .16, t: .16, link: 2 }); p.put('nitinol', M.geo({ D: x => 5 - 3.6 * smooth(x, 16, 26), x: -14 })); rod(p, 'nitinol', -90, -38, .24, { n: 20, seg: 10 }); rod(p, 'platinum', -14.4, -11, .3, { n: 3, seg: 10 }); }));
      lower('ahub', { sys: 'asp', t: [.1, .6], to: [-14, -9, 0], pin: [HUB - 6, AY + 4, 1], look: [-.2, .4, 1] }, p => { p.cyl('plastic#2f7fb5', 2.8, 8, [HUB, 0, 0], { ax: 'x', b: .8 }); tube(p, 'nylon#dceefa', HUB - 15, HUB - 3.5, 1.7, 2.7, { n: 4, seg: 32 }); p.cyl('plastic#eef2f5', 3.7, 4, [HUB - 16.5, 0, 0], { ax: 'x', b: .7 }); p.in([HUB - 8, 0, 0], [0, 0, -40], () => { p.cyl('nylon#dceefa', 1.8, 10, [0, -6, 0], { ax: 'y', b: .4 }); p.cyl('plastic#c23b34', 2.5, 4, [0, -12, 0], { ax: 'y', b: .5 }); }); });
      const JAR = [-216, -14, -34];
      K.part('jar', { sys: 'asp', t: [.05, .5], to: [0, 6, -24], pin: [JAR[0], JAR[1] + 12, JAR[2] + 13], look: [.2, .4, 1] }, p => p.in(JAR, null, () => {
        p.lathe('nylon#dceefa', [[0, -24], [13, -24], [13.6, -22], [13.6, 20], [12.8, 20], [12.8, -21.5], [12.4, -23], [0, -23]], null, { ax: 'y' });
        p.cyl('plastic#2f7fb5', 14.4, 4, [0, 22, 0], { ax: 'y', b: 1 }); for (const x of [-6, 6]) p.cyl('plastic#eef2f5', 2, 6, [x, 26, 0], { ax: 'y', b: .4 });
        for (let i = 0; i < 9; i++) p.box('plastic#24425f', [i % 2 ? 2.4 : 4.4, .35, .3], [-5, -19 + i * 4.4, 13.6], { r: .1 }); p.decal(L.text('mL', { px: 40, c: '#24425f' }), 5, [3, 16, 13.8]);
      }));
      const PU = [-176, -20, -34];
      K.part('pump', { sys: 'asp', t: [.05, .5], to: [22, 4, -24], pin: [PU[0], PU[1] + 8, PU[2] + 13], look: [.2, .4, 1] }, p => p.in(PU, null, () => { p.box('cover#dfe6ee', [40, 36, 24], [0, 0, 0], { r: 4 }); p.cyl('plastic#f4f6f8', 10.5, 1.4, [-5, 4, 12.2], { ax: 'z', b: .4 }); p.torus('steel', 10.6, .7, [-5, 4, 12.9], { ax: 'z' }); p.decal(L.text('0  vacuum  29 inHg', { px: 30, c: '#24425f' }), 16, [-5, -1.5, 13.05]); for (let i = 0; i <= 8; i++) { const a = (210 - i * 30) * D; p.box('plastic#24425f', [1.6, .35, .2], [-5 + 8.4 * Math.cos(a), 4 + 8.4 * Math.sin(a), 13], { r: .08, rot: [0, 0, 210 - i * 30] }); } p.cyl('plastic#2b8a63', 3, 3, [12, -9, 12.6], { ax: 'z', b: .8 }); p.decal(L.plate('Radyssey Vac', ['aspiration pump'], { w: 360, bg: '#24425f', c: '#ffffff' }), 22, [-3, -13, 12.3]); }));
      K.part('needle', { sys: 'asp', t: [.05, .5], to: [22, 4, -20], pin: [PU[0] - 9, PU[1] + 2, PU[2] + 14] }, p => p.in([PU[0] - 5, PU[1] + 4, PU[2] + 13.6], null, () => { p.in([0, 0, 0], [0, 0, 210], () => p.box('plastic#c23b34', [8.2, .7, .3], [3.6, 0, 0], { r: .12 })); p.cyl('steel', 1.2, 1, null, { ax: 'z', b: .3 }); }));
      K.part('tubing', { sys: 'asp', t: [.05, .5], to: [-4, -14, 0], pin: [HUB - 26, AY - 9, 0] }, p => { p.put('nylon#dceefa', Kit.G.rod([[HUB - 6, AY - 8, 0], [HUB - 18, AY - 14, -4], [HUB - 24, AY - 2, -20], [JAR[0] - 16, JAR[1] + 34, JAR[2]], [JAR[0] - 6, JAR[1] + 29, JAR[2]]], 1.9, { n: 90, seg: 18 })); p.put('nylon#dceefa', Kit.G.rod([[JAR[0] + 6, JAR[1] + 29, JAR[2]], [JAR[0] + 16, JAR[1] + 35, JAR[2]], [PU[0] - 8, PU[1] + 26, PU[2]], [PU[0] - 2, PU[1] + 18, PU[2]]], 1.9, { n: 50, seg: 18 })); p.box('plastic#c23b34', [6, 7, 5.4], [HUB - 18, AY - 13.6, -4], { r: 1.2, rot: [0, 0, 30] }); });

      // ---------- wire, sheath, balloon ----------
      K.part('wire', { sys: 'other', t: [.05, .6], to: [0, 26, 0], pin: [12, .4, 0], look: [.3, .3, 1] }, p => p.in([36, 0, 0], null, () => IR.wire(p, 300, .889, { floppy: 30, n: 120 })));
      K.part('intro', { sys: 'other', cut: false, pin: [-118, 36, 2] }, p => { tube(p, 'pebax#5d6b78', -68, 0, 1.42, 1.66, { n: 50, seg: 26 }); tube(p, 'plastic#d9e2e8', -82, -68, 1.42, 4.2, { n: 4, seg: 30 }); p.cyl('plastic#3f9b6a', 1.8, 8, [-75, 6, 0], { b: .4 }); });
      K.part('post', { sys: 'other', cut: false, pin: [20, 3, 0] }, p => { tube(p, 'nylon#dff0fa', -46, -6, .7, .76, { n: 40, seg: 30 }); tube(p, 'contrast', -44, -8, .5, .68, { n: 26, seg: 24 }); tube(p, 'pebax#2c5f98', -330, -6, .46, .5, { n: 120, seg: 10 }); tube(p, 'platinum', -45, -43.6, .5, .7, { n: 3, seg: 24 }); tube(p, 'platinum', -8.4, -7, .5, .7, { n: 3, seg: 24 }); });

      // ---------- the leg artery ----------
      const along = MESH.along(way, 0), sl = (D_, a, b, wall, o) => MESH.sleeve({ D: D_, x: b, place: along }, 0, b - a, 0, wall, Object.assign({ ns: 64, nt: 28 }, o));
      const wallSl = (a, b) => MESH.sleeve({ D: () => ART, x: S1, place: along }, 0, S1 - S0, a, b, { ns: 70, nt: 30 });
      K.part('artery', { sys: 'body', pin: [95, 1, 0] }, p => { p.put('intima', wallSl(0, .14)); p.put('artery', wallSl(.14, .62)); p.put('fascia#d9bfa6', wallSl(.76, .4)); });
      K.part('plaque', { sys: 'body', pin: [48, -2.4, 0] }, p => p.put('plaque', sl(v => free(S1 - v) - .02, S0, S1, v => Math.max(.02, (ART - free(S1 - v)) / 2))));
      K.part('clot', { sys: 'body', pin: [20, 1.8, 0] }, p => p.put('clot', sl(() => .04, CA, CB, v => free(CB - v) / 2 - .08, { ns: 80 })));
      const coll = [at(CA - 9, -2), at(CA - 6, -6), at(CA + 6, -9.5), at(SX(30), -10), at(CB - 2, -9), at(CB + 7, -6), at(CB + 9, -2)];
      K.part('collat', { sys: 'body', pin: [30, -10, 1] }, p => { p.put('artery', Kit.G.vessel(coll, .75, .3, { n: 50, seg: 18 })); p.put('contrast', Kit.G.rod(coll, .68, { n: 50, seg: 14 })); });
      K.part('dye', { sys: 'body', cut: false, tag: false }, p => p.put('contrast', sl(() => .04, S0, S1, v => free(S1 - v) / 2 - .08, { ns: 90 })));
      K.part('thigh', { sys: 'body', pin: [-70, 24, 0], film: false }, p => { p.box('fat', [66, 15, 24], [-103, 14.5, -12.5], { r: 2 }); p.box('skin', [66, 3, 24], [-103, 23.5, -12.5], { r: 1.2 }); p.box('muscle', [190, 10, 16], [30, -17, -10], { r: 3 }); });
      // only while it is used
      K.part('itube', { sys: 'inf', cut: false, pin: [-245, 6, -20] }, p => p.put('nylon#dceefa', Kit.G.rod([[-225, 42, 0], [-240, 40, -10], [-250, 10, -34], [-248, -4, -34]], 1.3, { n: 50, seg: 14 })));
      K.part('atube', { sys: 'asp', cut: false, pin: [-214, 20, -20] }, p => p.put('nylon#dceefa', Kit.G.rod([[-225, 40, 0], [-235, 30, -12], [-232, 20, -34], [JAR[0] - 6, JAR[1] + 29, JAR[2]]], 1.9, { n: 60, seg: 16 })));
      K.part('fill', { sys: 'asp', cut: false, tag: false, pin: [JAR[0] + 8, JAR[1] - 14, JAR[2] + 12] }, p => p.put('blood', MESH.sleeve({ D: () => .1, x: 30, place: (x, th, r, o) => { o[0] = JAR[0] + r * Math.sin(th); o[1] = JAR[1] - 23 + x; o[2] = JAR[2] + r * Math.cos(th); return o; } }, 0, 30, 0, 12.2, { ns: 3, nt: 40 })));
      K.part('bits', { sys: 'body', cut: false, tag: false }, p => p.put('clot', Kit.G.swarm(60, .42, { rough: .5, seed: 5 })));
      K.part('drug', { sys: 'inf', cut: false, tag: false }, p => p.put('saline#7fe0a8', Kit.G.swarm(88, .2, { seed: 9 })));
      K.flow({ id: 'blood', name: 'Blood', color: '#ff5a4d', until: .1, r: .36, speed: 40, parts: [], paths: [[0, 0], [.6, .4], [-.6, -.3], [.2, -.6]].map(([y, z]) => ({ path: Array.from({ length: 40 }, (_, i) => { const st = S0 + i / 39 * (S1 - S0), q = way.at(st, new Array(12)), k = .6; return [q[0] + q[3] * y * k, q[1] + q[4] * y * k, q[2] + z * k]; }) })) });
    },
    monitor: { kind: 'xray', at: [-30, -6, 0], size: 90, plain: true, iodine: .5, text: 'the catheters on the table' },
    use: {
      legs: 7, cut: 'half', floor: null, only: ['intro', 'post', 'artery', 'plaque', 'clot', 'collat', 'dye', 'thigh', 'itube', 'atube', 'fill', 'bits', 'drug'], without: ['basket', 'tubing'], secs: [3, 3.4, 3.4, 7, 3.4, 4.5, 3, 3],
      set: [{ k: 'method', t: 'Way of removing the clot', v: 'drip', list: [['drip', 'Slow drip of lytic'], ['s6', 'Suction, 6 F'], ['s8', 'Suction, 8 F']] }, { k: 'limb', t: 'State of the limb (Rutherford)', v: 'IIa', list: [['I', 'I'], ['IIa', 'IIa'], ['IIb', 'IIb'], ['III', 'III']] }],
      view: { box: [[30, -8, 0], [104, 30, 16]], dir: [.03, .06, 1] },
      look: [{ box: [[30, -8, 0], [110, 34, 16]], dir: [.02, .08, 1] }, { box: [[26, -8, 0], [100, 30, 14]], dir: [.02, .1, 1] }, { box: [[24, -8, 0], [86, 26, 12]], dir: [-.08, .16, 1] }, { box: [[28, -8, 0], [82, 26, 12]], dir: [-.05, .12, 1] }, { box: [[30, -8, 0], [104, 30, 14]], dir: [.02, .08, 1] }, { box: [[46, -7, 0], [62, 22, 12]], dir: [.05, .16, 1] }, { box: [[30, -8, 0], [150, 36, 16]], dir: [.02, .08, 1] }, { box: [[30, -8, 0], [130, 34, 16]], dir: [.02, .1, 1] }],
      flow: u => u > 5.95 ? 'blood' : '',
      at(B, u, s) {
        const q = state(u, s), leg = Bench.leg, drip = q.drip, along = MESH.along(way, 0);
        const mk = (D_, a, b, wall, o) => MESH.sleeve({ D: D_, x: b, place: along }, 0, Math.max(.3, b - a), 0, wall, Object.assign({ ns: 64, nt: 28 }, o));
        const key = [s.method, q.p.toFixed(3), q.bal.toFixed(2), q.dil, Math.min(2.2, u).toFixed(2)].join();
        if (B.ck_ !== key || B.by.get('clot').key_ !== 'u') {
          B.ck_ = key; B.by.get('clot').key_ = 'u';
          // the clot: what lies between the open channel and the wall
          const b = drip ? q.b : CB, a = drip ? q.a : Math.min(CB - 2, q.a), h = (v, th) => q.hole(b - v, th);
          MESH.write(B, 'clot', { clot: [mk((v, th) => 2 * h(v, th), a, b, (v, th) => Math.max(.02, q.lum(b - v) / 2 - .04 - h(v, th)), { ns: 80 })] });
          MESH.write(B, 'plaque', { plaque: [mk(v => q.lum(S1 - v) - .02, S0, S1, v => Math.max(.02, (ART - q.lum(S1 - v)) / 2))] });
          const wideV = v => ART + .2 * q.bal * hill(S1 - v, NAR, 16, .5), one = (x, y) => MESH.sleeve({ D: wideV, x: S1, place: along }, 0, S1 - S0, x, y, { ns: 70, nt: 30 });
          MESH.write(B, 'artery', { intima: [one(0, .14)], artery: [one(.14, .62)], fascia: [one(.76, .4)] });
        }
        const dsa = u < .6 || u > 4.42 && u < 5.05 || u > 5.96; B.away('dye', !dsa);
        if (dsa && (B.dk_ !== key || B.by.get('dye').key_ !== 'u')) {
          B.dk_ = key; B.by.get('dye').key_ = 'u';
          const openR = (st, th) => { if (u < .9 && st > CA && st < CB) return .02; const r = st < q.a - .2 && st >= CA && !drip ? q.hole(st, th) : st >= q.a && st <= q.b ? q.hole(st, th) : q.lum(st) / 2 - .08; return Math.max(.02, r); };
          MESH.write(B, 'dye', { contrast: [mk(() => .03, S0, S1, (v, th) => openR(S1 - v, th), { ns: 90 })] });
        }
        // ---------- which set is on the table ----------
        const inf = ['icath', 'imarks', 'occl', 'ihub', 'syr', 'plunger', 'itube', 'drug'], asp = ['acath', 'amark', 'ahub', 'separator', 'jar', 'pump', 'needle', 'atube', 'fill', 'bits'];
        for (const id of inf) B.away(id, !drip); for (const id of asp) B.away(id, drip);
        const inn = u > 1.95 && u < 4.4;
        // the wire first
        const wireTip = SX(-40) + (CB + 14 - SX(-40)) * leg(u, .9, 1.85);
        const wk = wireTip.toFixed(1) + drip;
        B.thread('wire', way, wireTip - 36, { key: wk }); B.away('wire', u < .85 || drip && u > 2.75 && u < 4.4);
        // infusion catheter: tip just beyond the clot; aspiration catheter: tip at the face of the clot
        const home = SX(-50), tipI = home + (CB + 4 - home) * leg(u, 2.05, 2.7) - (CB + 4 - home) * leg(u, 4.02, 4.4);
        const tipA = home + (CA - home) * leg(u, 2.05, 2.7) + (q.a - CA) - (q.a - home) * leg(u, 4.02, 4.4);
        if (drip) {
          B.away(['icath', 'imarks', 'ihub'], !inn); B.away('occl', !(u > 2.75 && u < 4.4));
          B.thread(['icath', 'imarks', 'ihub'], way, tipI, { key: tipI.toFixed(1) });
          B.thread('occl', way, tipI, { key: tipI.toFixed(1) });
          B.away(['syr', 'plunger', 'itube'], !(u > 2.75 && u < 4.1));
          const push = 14 * q.p; B.morph('plunger', (x, y, z, o) => { o[0] = x + push; o[1] = y; o[2] = z; }, push.toFixed(2));
          const hub = at(tipI + HUB - 5, 9);
          if (u > 2.75 && u < 4.1) MESH.write(B, 'itube', { nylon: [Kit.G.rod([hub, [hub[0] - 14, hub[1] - 2, -10], [-262, 16, -30], [-248, -4, -34]], 1.3, { n: 50, seg: 14 })] });
          // drops of the drug leaving the side holes, into the clot
          const on = u > 3.02 && u < 3.98; B.away('drug', !on);
          if (on) { const t = q.p * 26; B.scatter('drug', 88, (i, o) => { const f = (t + i * .618) % 1, x = -68 + 62 * ((i % 44) + .5) / 44, th = (i % 44) * 137.5 * D, c = at(tipI + x), r = .85 + (q.hole(tipI + x) + .5 - .85) * f; o[0] = c[0]; o[1] = c[1] + r * Math.cos(th); o[2] = c[2] + r * Math.sin(th); o[3] = 1 - .6 * f; }, t.toFixed(3)); }
        } else {
          B.away(['acath', 'amark', 'ahub'], !inn); B.away('separator', !(u > 3.1 && u < 4));
          const k = q.k, pre = (dy, extra = 0) => (x, y, z, o) => { o[0] = x + extra; o[1] = (y - dy) * k; o[2] = z * k; };
          B.thread(['acath', 'amark', 'ahub'], way, tipA, { key: tipA.toFixed(1) + k, pre: pre(AY) });
          const jab = u > 3.1 && u < 3.97 ? 3.5 + 4 * Math.sin(q.p * 40) : 0;
          B.thread('separator', way, tipA, { key: tipA.toFixed(1) + jab.toFixed(2), pre: pre(AY, jab) });
          const vac = leg(u, 3.0, 3.1) * (1 - leg(u, 3.98, 4.05));
          B.morph('needle', (x, y, z, o) => { const cx = -181, cy = -16, a = -240 * vac * D, dx = x - cx, dy = y - cy; o[0] = cx + dx * Math.cos(a) - dy * Math.sin(a); o[1] = cy + dx * Math.sin(a) + dy * Math.cos(a); o[2] = z; }, vac.toFixed(2));
          B.away('atube', u < 2.7 || u > 4.1);
          if (u >= 2.7 && u <= 4.1) { const hub = at(tipA + HUB - 12, -8); MESH.write(B, 'atube', { nylon: [Kit.G.rod([hub, [hub[0] - 12, hub[1] - 6, -8], [-232, 14, -30], [-222, 17, -34]], 1.9, { n: 60, seg: 16 })] }); }
          const vol = q.p * (s.method === 's8' ? 1 : .6); B.away('fill', vol <= .005);
          MESH.write(B, 'fill', { blood: [MESH.sleeve({ D: () => .1, x: 34 * vol + .2, place: (x, th, r, o) => { o[0] = -216 + r * Math.sin(th); o[1] = -37 + x; o[2] = -34 + r * Math.cos(th); return o; } }, 0, 34 * vol + .2, 0, 12.2, { ns: 3, nt: 40 })] });
          const sucking = u > 3.05 && u < 3.98; B.away('bits', !sucking);
          if (sucking) { const t = q.p * 9; B.scatter('bits', 60, (i, o) => { const f = (t + i * .618) % 1, back = f * 90 - 2.5, st = tipA - back, c = at(st), th = i * 2.4, r = back < 0 ? (-back / 2.5) * 1.6 + .2 : .55 * k; o[0] = c[0]; o[1] = c[1] + r * Math.cos(th); o[2] = c[2] + r * Math.sin(th); o[3] = (back < 0 ? 1.3 : .9) * k; }, t.toFixed(3) + k); }
        }
        // the balloon for the narrowing underneath
        const on = u > 4.95 && u < 6.02; B.away('post', !on);
        if (on) { const home2 = SX(-55), bt = home2 + (NAR + 25 - home2) * leg(u, 4.98, 5.25) - (NAR + 25 - home2) * leg(u, 5.95, 6.02), w = 1.3 + 3.7 * q.bal, bk = bt.toFixed(1) + '|' + w.toFixed(2); B.thread('post', way, bt, { key: bk, pre: (x, y, z, o) => { const r = Math.hypot(y, z) || 1e-6, e = smooth(x, -46, -40) * (1 - smooth(x, -12, -6)), big = x > -46 && x < -6 && r > .52, f = big ? (r + (w / 2 - .75) * e * (r - .5) / .26 * (r > .69 ? 1 : .9)) / r : 1; o[0] = x; o[1] = y * f; o[2] = z * f; } }); }
        B.thread('intro', way, SX(-62), { key: 'fixed' });
      },
      read(u, s) {
        const q = state(u, s), lim = { I: ['I: viable', 'good'], IIa: ['IIa: marginal', ''], IIb: ['IIb: immediate', 'warn'], III: ['III: irreversible', 'warn'] }[s.limb];
        const advice = { I: 'there is time to plan', IIa: 'drip is the usual choice', IIb: 'fast method: suction or surgery', III: 'do not reopen: amputation' }[s.limb];
        const out = [['Limb', lim[0], lim[1]], ['Guidance', advice, s.limb === 'III' || s.limb === 'IIb' && q.drip ? 'warn' : ''], ['Clot left', `${Math.round(q.left * 100)} %`, q.left < .2 ? 'good' : '']];
        if (q.drip) { out.push(['Infusion time', u < 3 ? 'not started' : `${Math.round(q.p * 16)} h (example)`]); out.push(['Flow per side hole', 'about 1 cm per s (30 mL per h)']); }
        else { out.push(['Force on the clot', `${force(q.m).toFixed(2)} N (${Math.round(force(q.m) * 102)} g)`]); out.push(['Blood in the jar', `${Math.round(q.p * (q.m === 's8' ? 150 : 90))} mL`, q.p > .6 ? 'warn' : '']); }
        out.push(['Foot', q.dil ? 'pulse back' : q.open ? 'warmer, flow weak' : 'cold, no flow', q.dil ? 'good' : q.open ? '' : 'warn']);
        return out;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-30, -6, 0], size: 90, plain: true, iodine: .5, text: 'the catheters on the table' },
      watch: u => u < .6 || u > 4.42 && u < 5.05 || u > 5.96 ? { kind: 'dsa', name: 'DSA', at: [30, -4, 0], size: 110, iodine: .9, gain: 1.15, text: 'contrast in the leg artery' } : { kind: 'xray', name: 'Fluoroscopy', at: [26, -2, 0], size: 90, plain: false, iodine: .5, text: 'markers, wire and catheter' },
    },
  };
})();
