// Microcatheter set: 2.7 F microcatheter, 0.018 in wire, rotating haemostatic valve, syringes; and the way to a bleeding branch of the liver.
// Facts the shapes follow (no maker's drawing was used):
//   2.7 F distal, 2.9 F proximal (0.90 / 0.97 mm), lumen 0.025 in (0.65 mm), 130 cm, dead space 0.53 ml, at most 750 psi, about 2.6 ml/s there, wire up to 0.021 in   [Terumo product tables, Progreat]
//   contrast of 300 mg I/ml at 37 degrees: 6.3 mPa s (11.8 at 20 degrees)                                                                                          [GE Healthcare, Omnipaque]
//   flow through a thin tube: Q = pi r^4 dP / (8 mu L)                                                                                                             (Poiseuille)
// Estimates: hand force on a plunger of 50 N, the insides of the syringes (4.7 and 19.1 mm), braid details, the anatomy.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, rod, smooth, hill } = IR, A = [.05, .6], B = [.18, .75], C = [.32, .88], TAU = Math.PI * 2;
  const helix = (p, mat, x0, x1, R, n, turns, r) => { for (const dir of [1, -1]) for (let k = 0; k < n; k++) { const pts = [], N = Math.ceil(Math.abs(x1 - x0) * 3); for (let i = 0; i <= N; i++) { const t = i / N, x = x0 + (x1 - x0) * t, a = k / n * TAU + dir * turns * TAU * t, e = R + dir * r * .4; pts.push([x, e * Math.cos(a), e * Math.sin(a)]); } p.pipe(mat, pts, r, { raw: true, seg: 5 }); } };
  const winding = (p, mat, x0, x1, R, pitch, r) => { const pts = [], n = Math.ceil((x1 - x0) / pitch * 9); for (let i = 0; i <= n; i++) { const a = i / 9 * TAU; pts.push([x0 + (x1 - x0) * i / n, R * Math.cos(a), R * Math.sin(a)]); } p.pipe(mat, pts, r, { raw: true, seg: 5 }); };

  // ---------- anatomy: +x patient left, +y head, z towards the front ----------
  const WAY = {
    aorta: [[6, -46, -13], [6, 0, -13], [6, 36, -13]],
    coel: [[6, -2, -13], [2, 0, -6], [-4, 2, 0]],
    spl: [[-4, 2, 0], [4, 6, 0], [14, 2, 0], [22, 7, 0], [33, 5, 0]],
    lga: [[-4, 2, 0], [-2, 11, 0], [3, 18, 0], [8, 27, 0]],
    cha: [[-4, 2, 0], [-12, -1.5, 0], [-21, 0, 0]],
    gda: [[-21, 0, 0], [-23.5, -8, 0], [-22, -17, 0], [-18, -25, 0]],
    pha: [[-21, 0, 0], [-26.5, 6, 0], [-30, 14, 0]],
    lha: [[-30, 14, 0], [-26, 22, 0], [-21, 27, 0], [-19, 35, 0]],
    rha: [[-30, 14, 0], [-37, 18.5, 0], [-46, 19.5, 0]],
    post: [[-46, 19.5, 0], [-54, 15, 0], [-58, 8, 0], [-66, 5, 0]],
    ant: [[-46, 19.5, 0], [-52, 25.5, 0], [-55, 33, 0], [-54, 40, 0]],
    seg: [[-52, 25.5, 0], [-58, 26.5, 0], [-63.5, 30, 0], [-66.5, 31, 0]],
  };
  const R = { aorta: 8, coel: 3.4, spl: 2.6, lga: 1.5, cha: 2.5, gda: 1.8, pha: 2.2, lha: 1.5, rha: 1.8, post: 1.2, ant: 1.25, seg: .95 };
  const ANEU = [-68, 31.2, 0];
  const join = (...parts) => parts.reduce((a, b) => a.concat(a.length ? b.slice(1) : b), []);
  // the two ways: the one that is wanted, and where a straight wire goes by itself
  const GOOD = join([[4, -62, -13], [5, -30, -13], [6, -10, -13], [5, -2, -12], [2, 0, -6], [-4, 2, 0]], WAY.cha, WAY.pha, WAY.rha, [[-46, 19.5, 0], [-52, 25.5, 0]], WAY.seg);
  const BAD = join([[4, -62, -13], [5, -30, -13], [6, -10, -13], [5, -2, -12], [2, 0, -6], [-4, 2, 0]], WAY.cha, WAY.gda);
  const good = Kit.track(GOOD, { n: 500 }), bad = Kit.track(BAD, { n: 260 });
  const near = (T, pt) => { const q = new Array(12); let best = 0, d = 1e9; for (let s = 0; s < T.len; s += .2) { T.at(s, q); const e = Math.hypot(q[0] - pt[0], q[1] - pt[1], q[2] - pt[2]); if (e < d) { d = e; best = s; } } return best; };
  const S_BASE = near(good, [-6, 1, 0]), S_FORK = near(good, [-21, 0, 0]), S_RHA = near(good, [-46, 19.5, 0]), S_SEG = near(good, [-52, 25.5, 0]), S_END = near(good, [-64, 30.2, 0]);

  // ---------- numbers ----------
  const MU = 6.3e-3, FORCE = 50, BORE = { small: 4.7, big: 19.1 }, CATH = { '27': { id: .65, dead: .53, od: 1, name: '2.7 F' }, '20': { id: .48, dead: .33, od: .74, name: '2.0 F' } };
  const flow = (syr, cath) => { const p = FORCE / (Math.PI * (BORE[syr] / 2) ** 2 * 1e-6), c = CATH[cath], Q = Math.PI * (c.id / 2 * 1e-3) ** 4 * p / (8 * MU * 1.3) * 1e6; return { p, psi: p / 6894.76, Q }; };
  const state = (u, s) => {
    const leg = Bench.leg, straight = s.tip === 'straight', f = flow(s.syr, s.cath);
    // where the catheter and the wire are (mm along the way)
    const in0 = leg(u, .25, 1), w1 = leg(u, 1.1, 1.9), c1 = leg(u, 2.1, 2.9), w2 = leg(u, 3.1, 3.55), c2 = leg(u, 3.55, 4), pull = leg(u, 4.15, 4.8), inj = leg(u, 4.85, 5.5);
    const atBase = S_BASE - .5, wrong = straight;
    let T = good, cath, wire;
    if (wrong && u > 1.05) { T = bad; const stop = near(bad, [-20, -20, 0]); wire = atBase + 2 + (stop - atBase - 2) * w1; cath = atBase - 3 + in0 * 3 - 3 + 0; cath = atBase; }
    else { cath = 8 + (atBase - 8) * in0 + (S_RHA - 5 - atBase) * c1 + (S_SEG - (S_RHA - 5)) * leg(u, 3.1, 3.4) + (S_END - 1 - S_SEG) * c2; wire = Math.max(cath + 2, atBase + 2 + (S_RHA - atBase - 2) * w1) + (S_SEG + 3 - S_RHA) * leg(u, 2.9, 3.1) + 0; if (u > 3.4) wire = Math.max(wire, S_SEG + 3 + (S_END + 2.5 - S_SEG - 3) * w2); wire = Math.max(wire, cath + 2); }
    const wireOn = u >= .25 && pull < .98, w = wire - pull * 80;
    return { u, f, straight, wrong: wrong && u > 1.3, T, cath, wire: w, wireOn, pull, inj, dead: CATH[s.cath].dead, syr: s.syr, cath_: s.cath, there: !wrong && c2 > .98 };
  };

  let W; const anatomy = () => {
    if (W) return W;
    const way = (k, from) => ({ way: WAY[k], r: R[k], from });
    const T = Kit.tree(Object.keys(WAY).map(k => way(k)), { wall: .75, blend: 1.3 });
    const only = Kit.tree(['seg'].map(k => way(k)).concat([{ way: [[-50, 23.5, 0], [-52, 25.5, 0], [-55, 26, 0]], r: 1 }]), { wall: .65, blend: 1 });
    const F = Kit.sdf, sac = F.rough(F.or(1, F.ball(ANEU, 2.6), F.ball([ANEU[0] - .8, ANEU[1] + 1.8, 0], 1.5)), .35, 2.5);
    return W = { wall: Kit.G.field(T.wall, .38), lumen: Kit.G.field(T.lumen, .55), target: Kit.G.field(only.lumen, .3), sac: Kit.G.field(sac, .35), sacwall: Kit.G.field(F.shell(F.grow(sac, .25), .25), .2) };
  };

  // ---------- the model ----------
  const Y = { base: 15, cath: 6, wire: -2, valve: -13, s1: -27, s2: -43 };
  MACHINES.micro = {
    id: 'micro', unit: 1, floor: -58, ao: .014, dot: .3, light: [-.5, 1, .9],
    view: { dir: [.1, .26, 1], open: [.2, .5, 1], laid: [.03, 1, .6], cut: [.06, .18, 1] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 10 },
    systems: [['cath', 'Microcatheter'], ['wire', 'Microwire'], ['valve', 'Haemostatic valve'], ['syr', 'Syringes'], ['base', 'Base catheter'], ['body', 'Body'], ['inuse', 'In the artery']],
    build(K) {
      const at = (y, fn) => p => p.in([0, y, 0], null, () => fn(p));
      // ---------- microcatheter: the last 40 mm and the hub ----------
      K.part('jacket', { sys: 'cath', t: A, to: [0, 6, 2], pin: [-12, Y.cath + .5, 0], look: [.15, .35, 1], cut: true }, at(Y.cath, p => tube(p, 'pebax#4f86cf', -40, -1.9, .39, x => .452 + .033 * smooth(-x, 14, 24), { n: 80, seg: 26 })));
      K.part('tipzone', { sys: 'cath', t: B, to: [6, 4, 2], pin: [-.3, Y.cath + .45, 0], look: [.3, .3, 1] }, at(Y.cath, p => tube(p, 'pebax#dfe8f0', -.6, 0, .355, x => .45 - .04 * smooth(x, -.3, 0), { n: 10, seg: 26 })));
      K.part('marker', { sys: 'cath', t: B, to: [3.5, 4, 2], pin: [-1.2, Y.cath + .5, 0], look: [.2, .3, 1] }, at(Y.cath, p => tube(p, 'platinum', -1.9, -.6, .39, .452, { n: 6, seg: 26 })));
      K.part('braid', { sys: 'cath', t: B, to: [0, 3, 1], pin: [-22, Y.cath + .4, 0], look: [.15, .3, 1] }, at(Y.cath, p => helix(p, 'steel#8d949c', -40, -5, .371, 8, 11, .011)));
      K.part('liner', { sys: 'cath', t: C, to: [0, -.2, 0], pin: [-30, Y.cath + .34, 0], look: [.15, .3, 1] }, at(Y.cath, p => tube(p, 'ptfe#eef1ea', -40, -.6, .325, .353, { n: 60, seg: 26 })));
      K.part('strain', { sys: 'cath', t: B, to: [-6, 3, 1], pin: [-43, Y.cath + 1.2, 0], look: [.2, .3, 1] }, at(Y.cath, p => tube(p, 'plastic#35507a', -46, -38, x => .49, x => .62 + 1.4 * smooth(-x, 39, 46), { n: 30, seg: 28 })));
      K.part('hub', { sys: 'cath', t: C, to: [-12, 3, 1], pin: [-50, Y.cath + 3.6, 0], look: [.25, .35, 1] }, at(Y.cath, p => IR.luerF(p, [-46, 0, 0], [0, 0, 180], { mat: 'acrylic#cfe0f4', ring: 'plastic#35507a' })));
      // ---------- microwire ----------
      K.part('core', { sys: 'wire', t: C, to: [0, 0, 3], pin: [-20, Y.wire + .25, 0], look: [.1, .3, 1] }, at(Y.wire, p => { rod(p, 'wirex#c9d0d6', -44, -18, .2286, { n: 40, seg: 14 }); rod(p, 'wirex#c9d0d6', -18, -.6, x => .2286 - .165 * smooth(x, -18, -3), { n: 60, seg: 14 }); }));
      K.part('wjacket', { sys: 'wire', t: A, to: [0, -3.5, 3], pin: [-30, Y.wire - .25, 0], look: [.1, .2, 1] }, at(Y.wire, p => tube(p, 'hydro#2f3b46', -44, -5, x => .2286 - .165 * smooth(x, -18, -3) + .002, x => .229 - .012 * smooth(x, -8, -5), { n: 70, seg: 18 })));
      K.part('wcoil', { sys: 'wire', t: B, to: [5, 1, 3], pin: [-2.5, Y.wire + .3, 0], look: [.2, .3, 1] }, at(Y.wire, p => { winding(p, 'platinum', -5, -.3, .175, .12, .045); p.ball('platinum', .23, [-.23, 0, 0], { n: 12 }); }));
      K.part('torquer', { sys: 'wire', t: B, to: [-10, 0, 3], pin: [-48, Y.wire + 2.4, 0], look: [.3, .35, 1] }, at(Y.wire, p => { tube(p, 'plastic#e0a12f', -52, -41, .24, x => 2 - 1.55 * smooth(x, -45, -41), { n: 40, seg: 30 }); for (let i = 0; i < 6; i++) tube(p, 'plastic#b97f1c', -51.4 + i * 1.1, -50.8 + i * 1.1, 1.9, 2.25, { n: 3, seg: 30 }); }));
      // ---------- rotating haemostatic valve (Tuohy-Borst with a side arm) ----------
      K.part('vbody', { sys: 'valve', t: C, to: [0, 0, 0], pin: [-6, Y.valve + 3.6, 0], look: [.2, .3, 1] }, at(Y.valve, p => { tube(p, 'acrylic#dcebf6', -14, 6, x => x < -8 ? 2.3 : 1.3, x => x < -8 ? 3.4 : 2.8, { n: 60, seg: 36 }); p.cyl('acrylic#dcebf6', 2.3, 8, [1, 4.4, 0], { ax: 'x', rot: [0, 0, -45], b: .2 }); for (let i = 0; i < 4; i++) tube(p, 'acrylic#c4d9ea', -13.4 + i * 1.2, -12.9 + i * 1.2, 3.3, 3.75, { n: 3, seg: 36 }); }));
      K.part('seal', { sys: 'valve', t: B, to: [-6, 9, 0], pin: [-13, Y.valve + 2.2, 0], look: [-.5, .3, 1] }, at(Y.valve, p => tube(p, 'silicone#d5533f', -14, -10.6, x => .5 + .9 * Math.pow(Math.abs(x + 12.3) / 1.7, 2), 2.28, { n: 36, seg: 36 })));
      K.part('washer', { sys: 'valve', t: B, to: [-12, 9, 0], pin: [-14.6, Y.valve + 2.2, 0], look: [-.5, .3, 1] }, at(Y.valve, p => tube(p, 'steel#b8c0c8', -14.8, -14, 1, 2.28, { n: 3, seg: 36 })));
      K.part('vcap', { sys: 'valve', t: A, to: [-19, 3, 0], pin: [-19, Y.valve + 4.9, 0], look: [-.3, .35, 1] }, at(Y.valve, p => { tube(p, 'plastic#eef2f5', -22, -15, 1.1, 4.4, { n: 6, seg: 36 }); tube(p, 'plastic#eef2f5', -15, -10.5, 3.45, 4.4, { n: 4, seg: 36 }); tube(p, 'plastic#eef2f5', -15.8, -14.8, 1.1, 3.45, { n: 3, seg: 36 }); p.in([-16.5, 0, 0], null, () => p.around(18, 4.4, q => q.box('plastic#cfd8e0', [8, .5, .9], null, { r: .2 }), { ax: 'x' })); }));
      K.part('collar', { sys: 'valve', t: B, to: [10, 0, 0], pin: [11, Y.valve + 5.2, 0], look: [.4, .35, 1] }, at(Y.valve, p => IR.luerM(p, [6, 0, 0], null, { mat: 'plastic#7ea6d8' })));
      K.part('tap', { sys: 'valve', t: C, to: [4, 10, 0], pin: [9, Y.valve + 14, 3], look: [.3, .3, 1] }, at(Y.valve, p => IR.tap(p, [10.2, 13.6, 0], [0, 0, 45], { turn: -45 })));
      K.part('flush', { sys: 'valve', t: B, to: [12, 17, 0], pin: [24, Y.valve + 22, 0], look: [.2, .3, 1] }, at(Y.valve, p => { p.pipe('acrylic#e8f2f8', [[18.6, 22, 0], [23, 24.5, 1], [29, 24, 3], [34, 19, 2], [36, 11, 0]], 1.15); }));
      // ---------- syringes ----------
      const syringe = (key, y, ri, len, ml, ticks, big) => {
        const x0 = -len - 8, plug = -8 - len * .62;
        K.part(key, { sys: 'syr', t: C, to: [6, -2, 4], pin: [-20, y + ri + 1, 0], look: [.15, .3, 1] }, at(y, p => { const ro = ri + (big ? 1 : .9); tube(p, 'acrylic#e6f1f8', x0, -7, ri, ro, { n: 30, seg: 44 }); tube(p, 'acrylic#e6f1f8', -7, -4, x => ri - (ri - 1) * smooth(x, -7, -4.2), x => ro - (ro - 2.2) * smooth(x, -7, -4), { n: 24, seg: 36 }); tube(p, 'acrylic#e6f1f8', -4, 0, 1, x => 2.2 - .25 * smooth(x, -4, 0), { n: 8, seg: 24 }); tube(p, 'plastic#eef2f5', -4.2, -2.4, 3, 3.8, { n: 3, seg: 30 }); p.box('acrylic#e6f1f8', [1.6, ro * 2 + (big ? 7 : 9), ro * 1.6], [x0 - .8, 0, 0], { r: .6 }); }));
        K.part(key + 'mark', { sys: 'syr', t: B, to: [6, 4, 4], pin: [-16, y + ri + 1.2, 1], look: [.1, .3, 1], tag: false }, at(y, p => { const ro = ri + (big ? 1 : .9); for (let i = 0; i <= ticks; i++) { const x = -8 - i * len / ticks, long = i % (big ? 5 : 2) === 0; p.put('plastic#27313b', Kit.G.vessel(IR.line(x - .15, x), () => ro + .02, () => .06, { n: 2, seg: 40, from: long ? 60 : 75, arc: long ? 90 : 60 })); } }));
        K.part(key + 'rub', { sys: 'syr', t: B, to: [-2, 7, 4], pin: [plug, y + ri, 0], look: [.2, .3, 1] }, at(y, p => { rod(p, 'rubber#2b2f34', plug - 3, plug + 1.6, x => x > plug ? (ri - .03) * (1 - .55 * smooth(x, plug + .2, plug + 1.6)) : ri - .03 - (ri > 3 ? .5 : .15) * hill(x, plug - 1.5, 1), { n: 30, seg: 36 }); }));
        K.part(key + 'rod', { sys: 'syr', t: A, to: [-18, -2, 4], pin: [x0 - 8, y + 2, 0], look: [.2, .35, 1] }, at(y, p => { const a = x0 - len * .42, b = plug - 3; for (const rot of [0, 90]) p.box('plastic#eef2f5', [b - a, (ri - .35) * 2, big ? 1.2 : .7], [(a + b) / 2, 0, 0], { r: .25, rot: [rot, 0, 0] }); p.cyl('plastic' + (big ? '#d8dee4' : '#c4447a'), ri + (big ? 2 : 2.2), 1.8, [a - .9, 0, 0], { ax: 'x', b: .6 }); }));
        if (ml) K.part(key + 'fill', { sys: 'syr', t: B, to: [6, -2, 4], pin: [plug + 8, y, 0], look: [.1, .2, 1], tag: false }, at(y, p => rod(p, 'contrast', plug + 1.8, -7.2, ri - .05, { n: 4, seg: 36 })));
      };
      syringe('syr1', Y.s1, 2.35, 58, true, 20, false); syringe('syr20', Y.s2, 9.55, 56, true, 20, true);
      // ---------- base catheter, shaped ----------
      const bt = Kit.track([[-64, Y.base, 0], [-40, Y.base, 0], [-18, Y.base, 0], [-6, Y.base + .5, 0], [1, Y.base + 3.5, 0], [6, Y.base + 3, 0], [8.5, Y.base - 1, 0], [13, Y.base - 2.5, 0]], { n: 200 });
      K.part('base', { sys: 'base', t: B, to: [0, 6, -2], pin: [1, Y.base + 4.6, 0], look: [.2, .3, 1] }, p => { p.put('pebax#c8485f', Kit.G.vessel(bt, () => .56, () => .275, { n: 150, seg: 26 })); });
      K.part('basehub', { sys: 'base', t: B, to: [-7, 6, -2], pin: [-69, Y.base + 3.6, 0], look: [.25, .35, 1] }, at(Y.base, p => IR.luerF(p, [-64, 0, 0], [0, 0, 180], { mat: 'acrylic#f0d9de', ring: 'plastic#c8485f' })));

      // ---------- only while it is used ----------
      const G = anatomy();
      K.part('artery', { sys: 'body', pin: [24, 9, 0] }, p => p.put('artery', G.wall));
      K.part('dye', { sys: 'body', tag: false }, p => p.put('contrast', G.lumen));
      K.part('dye2', { sys: 'body', tag: false }, p => p.put('contrast', G.target));
      K.part('pseudo', { sys: 'body', pin: [ANEU[0], ANEU[1] + 3.6, 0], cut: false }, p => p.put('contrast', G.sac));
      K.part('pseudowall', { sys: 'body', pin: [ANEU[0] - 2.8, ANEU[1], 1] }, p => p.put('veined', G.sacwall));
      K.part('ubase', { sys: 'inuse', pin: [6, -16, -12], cut: false }, p => tube(p, 'pebax#c8485f', -90, 0, .62, .83, { n: 120, seg: 16 }));
      K.part('ucath', { sys: 'inuse', pin: [-12, -1.5, 0], cut: false }, p => tube(p, 'pebax#4f86cf', -150, -1.9, .33, x => .45 + .04 * smooth(-x, 14, 24), { n: 260, seg: 14 }));
      K.part('umark', { sys: 'inuse', pin: [-20, 0, 0], cut: false, tag: false }, p => { tube(p, 'platinum', -1.9, -.6, .33, .47, { n: 5, seg: 16 }); tube(p, 'pebax#dfe8f0', -.6, 0, .33, .44, { n: 4, seg: 16 }); });
      K.part('uwire', { sys: 'inuse', pin: [-28, 9, 0], cut: false }, p => { rod(p, 'hydro#2f3b46', -170, -4, .22, { n: 300, seg: 10 }); rod(p, 'platinum', -4, -.2, .22, { n: 24, seg: 10 }); p.ball('platinum', .23, [-.2, 0, 0], { n: 10 }); });

      const st = k => ({ path: k });
      K.flow({ id: 'all', name: 'Blood', color: '#ff6a55', until: -1, r: .28, speed: 18, parts: [], paths: [
        st(join(WAY.coel, WAY.cha, WAY.pha, WAY.rha, WAY.ant)), st(join(WAY.cha, WAY.gda)), st(join(WAY.coel, WAY.spl)), st(join(WAY.coel, WAY.lga)),
        st(join(WAY.pha, WAY.lha)), st(join(WAY.rha, WAY.post)), st(join([[-48, 21.5, 0], [-52, 25.5, 0]], WAY.seg.slice(1), [ANEU]))] });
    },
    monitor: { kind: 'xray', at: [-16, -10, 0], size: 98, plain: true, text: 'the set on the table' },
    use: {
      legs: 6, cut: 'half', floor: null, only: ['artery', 'dye', 'dye2', 'pseudo', 'pseudowall', 'ubase', 'ucath', 'umark', 'uwire'],
      without: ['jacket', 'tipzone', 'marker', 'braid', 'liner', 'strain', 'hub', 'core', 'wjacket', 'wcoil', 'torquer', 'vbody', 'seal', 'washer', 'vcap', 'collar', 'tap', 'flush', 'syr1', 'syr1mark', 'syr1rub', 'syr1rod', 'syr1fill', 'syr20', 'syr20mark', 'syr20rub', 'syr20rod', 'syr20fill', 'base', 'basehub'],
      secs: [2.6, 3, 3.4, 3.4, 3.4, 3],
      set: [{ k: 'tip', t: 'The tip of the wire is', v: 'bent', list: [['bent', 'bent by hand'], ['straight', 'left straight']] }, { k: 'syr', t: 'Contrast is pushed by hand from a', v: 'small', list: [['small', '1 ml syringe'], ['big', '20 ml syringe']] }, { k: 'cath', t: 'The microcatheter is', v: '27', list: [['27', '2.7 F'], ['20', '2.0 F']] }],
      view: { box: [[-22, 4, 0], [104, 70, 16]], dir: [.05, .08, 1] },
      look: [null, { box: [[-16, 2, 0], [46, 30, 8]], dir: [.1, .1, 1] }, { box: [[-30, 8, 0], [52, 36, 8]], dir: [.08, .1, 1] }, { box: [[-44, 18, 0], [44, 30, 8]], dir: [.08, .1, 1] }, { box: [[-58, 27, 0], [26, 20, 6]], dir: [.1, .1, 1] }, { box: [[-52, 24, 0], [46, 30, 8]], dir: [.08, .1, 1] }, null],
      flow: () => 'all',
      at(Bn, u, s) {
        const q = state(u, s);
        const run = u < .22, micro = u > 4.82;
        Bn.away('dye', !run); Bn.away('dye2', !(micro && !q.wrong && q.inj > .02));
        // the sac fills with contrast only while it is injected; it keeps what it got
        const k = run ? 1 : micro && !q.wrong ? q.inj * Math.min(1, q.f.Q / .35) : 0; Bn.away('pseudo', k < .04);
        if (k >= .04) Bn.morph('pseudo', (x, y, z, o) => { const m = .3 + .7 * k; o[0] = ANEU[0] + (x - ANEU[0]) * m; o[1] = ANEU[1] + (y - ANEU[1]) * m; o[2] = z * m; }, k.toFixed(2));
        Bn.thread('ubase', good, S_BASE, { key: 'base' });
        const od = CATH[s.cath].od, slim = od === 1 ? undefined : (x, y, z, o) => { o[0] = x; o[1] = y * od; o[2] = z * od; };
        const on = u >= .22; Bn.away(['ucath', 'umark'], !on); if (on) Bn.thread(['ucath', 'umark'], q.T, q.cath, { key: [q.T === good, q.cath.toFixed(2), s.cath].join(), pre: slim });
        Bn.away('uwire', !(on && q.wireOn)); if (on && q.wireOn) {
          const bend = s.tip === 'bent' ? (x, y, z, o) => { const k = x > -3.5 ? (x + 3.5) / 3.5 : 0; o[0] = x - k * k * .5; o[1] = y + k * k * 1.25; o[2] = z; } : undefined;
          Bn.thread('uwire', q.T, q.wire, { key: [q.T === good, q.wire.toFixed(2), s.tip].join(), pre: bend });
        }
      },
      read(u, s) {
        const q = state(u, s), f = q.f, L_ = [];
        L_.push(['Pressure in the syringe', `${f.psi.toFixed(0)} psi`, f.psi > 600 ? 'warn' : '']);
        L_.push(['Flow out of the tip', `${f.Q >= 1 ? f.Q.toFixed(1) : f.Q.toFixed(2)} ml/s`, f.Q < .35 ? 'warn' : 'good']);
        L_.push(['Fluid already in the catheter', `${q.dead.toFixed(2)} ml`]);
        L_.push(['Wire tip is in', q.wrong ? 'the wrong branch' : u < 1 ? 'the catheter' : q.there ? 'the bleeding branch' : 'the right way', q.wrong ? 'warn' : q.there ? 'good' : '']);
        return L_;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-16, -10, 0], size: 98, plain: true, text: 'the set on the table' },
      watch: (u, s) => u < .22 ? { kind: 'dsa', name: 'DSA', at: [-24, 8, 0], size: 110, iodine: .42, text: 'run from the base catheter' } : u > 4.82 ? { kind: 'dsa', name: 'DSA', at: [-52, 25, 0], size: 54, iodine: .6, text: 'run through the microcatheter' } : { kind: 'xray', name: 'Fluoroscopy', at: s && s.tip === 'straight' ? [-18, -8, 0] : u > 2.9 ? [-48, 22, 0] : [-20, 6, 0], size: s && s.tip === 'straight' ? 70 : u > 2.9 ? 56 : 80, plain: false, gain: .9, text: 'wire and marker' },
    },
  };
})();
