// The TIPS set and the making of a shunt from a hepatic vein to the portal vein.
// Facts the shapes follow:
//   transjugular set: 10 F sheath, stiffening cannula curved forwards (arrow on the handle), PTFE catheter, catheter with 0.038 in trocar stylet      [Cook instructions for use]
//   stent: 8 to 10 mm, lined 4 to 8 cm, bare 2 cm in the portal vein, gold ring between them, 10 F sheath 3 cm into the portal vein                    [Gore implantation guide]
//   gradient: portal pressure minus right atrial pressure; target under 12 mmHg
// Estimates: all lengths of the liver and veins, the pressures of the example patient, the resistance model (calibrated, not derived), shortened shafts.
(function () {
  'use strict';
  const { D } = Kit, { tube, rod, smooth } = IR, A = [.05, .6], B = [.18, .75], C = [.32, .88], TAU = Math.PI * 2;
  // ---------- ways (millimetres; x negative is the patient's right) ----------
  const TOP = [[6, 190, 0], [2, 140, 0], [0, 110, 0], [0, 90, -2], [-2, 74, -4], [-12, 61, -5]], P0 = [-17, 57, -5];
  const HVW = [...TOP, P0, [-28, 50, -5], [-45, 43, -5], [-66, 33, -6]];
  const TRW = [...TOP, P0, [-23, 42, -1], [-28, 20, 3], [-29, 2, 5], [-21, -5, 6.5], [-9, -15, 7.5], [3, -30, 8], [17, -54, 8], [30, -63, 6], [56, -64, 0]];
  const MISW = [...TOP, P0, [-27, 43, -11], [-37, 22, -17], [-42, -2, -19], [-44, -18, -19]];
  const HV = Kit.track(HVW), TR = Kit.track(TRW), MIS = Kit.track(MISW);
  const sAt = (T, p) => { const q = []; let best = 0, m = 1e9; for (let s = 0; s <= T.len; s += .5) { T.at(s, q); const d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (d < m) { m = d; best = s; } } return best; };
  const S0 = sAt(TR, P0), SC = sAt(TR, [-2, 74, -4]), SE = sAt(TR, [-29, 4, 4.8]), SHW = S0 + 4, HVEND = HV.len - 4;
  const CAVA = [[[0, -66, -9], [0, 0, -9], [0, 45, -7], [0, 75, -3], [1, 100, 0], [3, 132, 0], [4, 152, 0]]];
  const RHV = [[0, 70, -4], [-12, 61, -5], [-28, 50, -5], [-45, 43, -5], [-70, 31, -6], [-90, 22, -6]];
  const MHV = [[0, 72, -2], [-6, 50, 9], [-12, 26, 16]], LHV = [[0, 72, -3], [24, 60, -1], [54, 52, 0]];
  const PV = [[20, -58, 8], [6, -34, 8], [-4, -18, 8]], RPV = [[-4, -18, 8], [-18, -6, 6.5], [-31, 1, 5], [-50, 2, 2], [-68, 9, 0]], LPV = [[-4, -18, 8], [16, -9, 10], [42, -1, 8]];
  const SPL = [[20, -58, 8], [32, -64, 6], [56, -64, 0], [84, -52, -4]], SMV = [[20, -58, 8], [17, -76, 8], [18, -98, 8]];
  const RBR = [[[-31, 1, 5], [-40, -14, 4], [-48, -30, 2]], [[-50, 2, 2], [-60, -8, 0], [-72, -12, -2]], [[-42, 1, 3], [-48, 16, 6], [-62, 24, 8]]];
  const VAR = [[26, -63, 7], [28, -46, 12], [37, -38, 9], [29, -27, 14], [39, -18, 9], [30, -7, 13], [40, 4, 8], [33, 15, 12], [38, 30, 7]];

  const Y = { sheath: 40, dil: 29, can: 18, cath: 9, needle: 1, wire: -8, balloon: -20, stent: -34 };
  const bend = x => x > -42 ? -.0062 * (x + 42) * (x + 42) : 0;                                  // the cannula's curve, shown in the flat
  // ---------- the pressure model ----------
  const PPG0 = 20, RA0 = 8, K8 = 1.1;
  const press = d => { const k = K8 * Math.pow(d / 8, 4), ppg = PPG0 / (1 + k), ra = RA0 + (d === 10 ? 4 : 3); return { ppg, ra, pv: ra + ppg, fall: 1 - ppg / PPG0 }; };

  const state = (u, s) => {
    const l = (a, b) => Bench.leg(u, a, b), miss = s.dir === 'behind', d = +s.d;
    if (miss && u > 2) u = 2;
    const q = { u, d, miss, p: press(d) };
    // sheath
    q.sheath = S0 - 5 + (SE + 32 - S0 + 5) * l(5.24, 5.42) - (SE + 32 - SC + 4) * l(5.6, 5.82);
    // cannula
    q.can = u > 1.15 && u < 3.8 ? S0 - 40 + 38 * l(1.15, 1.6) - 70 * l(3.45, 3.8) : null;
    // needle
    q.needle = u > 1.25 && u < 2.7 ? (u < 1.65 ? S0 - 30 + 28 * l(1.25, 1.65) : S0 - 2 + (SE + 9 - S0 + 2) * l(1.65, 1.95)) - 110 * l(2.42, 2.68) : null;
    // catheter
    if (u < 1.15) q.cath = { T: HV, s: S0 - 10 + (HVEND - S0 + 10) * l(.25, .85) - 60 * l(1.02, 1.15) };
    else if (u < 4.2) q.cath = { T: TR, s: (u < 1.65 ? S0 - 34 + 28 * l(1.25, 1.65) : S0 - 6 + (SE + 5 - S0 + 6) * l(1.68, 1.99)) * (1) + 26 * l(3.05, 3.4) - 150 * l(4, 4.2) };
    else if (u > 6.75) q.cath = { T: TR, s: SC - 40 + (SE + 30 - SC + 40) * l(6.75, 7) };
    else q.cath = null;
    // wire
    if (u < .3) q.wire = { T: HV, s: HVEND - 12 - 80 * l(.1, .3) };
    else if (u >= 2.6) q.wire = { T: TR, s: SE + 4 + (TR.len - 8 - SE - 4) * l(2.65, 3) };
    else q.wire = null;
    // balloon: two goes
    const g1 = u > 4.15 && u < 5.22, g2 = u > 6.2 && u < 6.8;
    q.bal = g1 || g2 ? { s: SE + 18 - (g1 ? 130 * (1 - l(4.15, 4.45)) + 130 * l(5.14, 5.22) : 130 * (1 - l(6.2, 6.38)) + 130 * l(6.62, 6.8)), inf: g1 ? l(4.5, 4.8) - l(5.06, 5.14) : l(6.38, 6.48) - l(6.54, 6.62), waist: g1 ? 1 - .5 * l(4.72, 4.95) - .5 * l(5.01, 5.06) : 0 } : null;
    // stent
    q.stent = u > 5.42 ? SE + 20 - 120 * (1 - l(5.42, 5.56)) : null;
    q.dep = l(5.82, 5.98); q.deliv = u > 5.42 && u < 6.2 ? (q.stent || 0) - 130 * l(6.02, 6.2) : null;
    q.post = l(6.42, 6.5);
    q.open = u > 5.98;
    return q;
  };

  // ---------- shapes that change ----------
  const flat = (y0, extra) => (x, y, z, o) => { o[0] = x; o[1] = y - y0 - (extra ? extra(x) : 0); o[2] = z; };
  const balShape = q => (x, y, z, o) => {
    const inb = x > -92 && x < -3, yy = y - Y.balloon, r = Math.hypot(yy, z); let k = 1;
    if (inb && r > .85) { const full = q.d / 8, waist = q.waist * (IR.hill(x, SHW - (q.s), 8) * .65 + IR.hill(x, SE - (q.s), 8) * .65); k = Math.max(.3, .3 + (full - .3) * q.inf - waist * q.inf); }
    o[0] = x; o[1] = yy * k; o[2] = z * k;
  };
  const stentShape = (d, bare, dep) => (x, y, z, o) => {
    // bare: how far out of the sheath (function of x); the lined part opens from the portal end when the knob is pulled
    const yy = y - Y.stent, open = x > -20 ? bare(x) : smooth(dep * 100 - (-20 - x), -4, 8), k = .4 + (d / 8 - .4) * open;
    o[0] = x; o[1] = yy * k; o[2] = z * k;
  };

  MACHINES.tips = {
    id: 'tips', unit: 1, floor: -50, ao: .012, dot: .5, light: [-.5, .8, 1],
    view: { dir: [.08, .3, 1], open: [.2, .5, 1], laid: [.03, 1, .6], cut: [.1, .25, 1] },
    cut: { a: [0, 0, 1], b: [0, 1, 0], at: [0, 0, 0], range: 8 },
    systems: [['access', 'Access sheath'], ['punct', 'Puncture set'], ['wire', 'Wire'], ['balloon', 'Balloon'], ['stent', 'Stent graft'], ['body', 'Liver and veins'], ['inuse', 'Contrast']],
    build(K) {
      const put = (Y0, fn) => p => p.in([0, Y0, 0], null, () => fn(p));
      const part = (id, sys, Y0, t, to, pin, fn, o = {}) => K.part(id, { sys, t, to, pin: [pin[0], Y0 + pin[1], pin[2]], look: [.15, .3, 1], ...o }, put(Y0, fn));
      // ---------- sheath and dilator ----------
      part('sheath', 'access', Y.sheath, B, [0, 4, 0], [-60, 2.2, 0], p => tube(p, 'nylon#9fc3e0', -150, 0, 1.75, 2.1, { n: 150, seg: 26 }));
      part('shhub', 'access', Y.sheath, A, [-12, 6, 0], [-156, 6, 0], p => { tube(p, 'plastic#7ea6d8', -160, -150, 1.8, 5.5, { n: 10, seg: 30 }); tube(p, 'rubber#3a4148', -163, -160, .9, 5.2, { n: 3, seg: 30 }); p.pipe('acrylic#dfeaf2', [[-155, 4.5, 0], [-156, 12, 0], [-164, 17, 0], [-176, 17, 0]], 1.3, { n: 30, seg: 10 }); IR.luerF(p, [-176, 17, 0], [0, 0, 180], { ring: 'plastic#35507a' }); });
      part('shmark', 'access', Y.sheath, C, [10, 12, 0], [-4, 2.7, 0], p => tube(p, 'platinum', -7, -2.5, 2.1, 2.65, { n: 4, seg: 26 }));
      part('dilator', 'access', Y.dil, B, [10, 3, 0], [-40, 2, 0], p => { tube(p, 'pebax#c9ced6', -178, 20, .5, x => x < -5 ? 1.68 : 1.68 - 1.1 * (x + 5) / 25, { n: 160, seg: 20 }); tube(p, 'plastic#59636e', -188, -178, .5, 4, { n: 8, seg: 26 }); });
      // ---------- puncture set ----------
      part('cannula', 'punct', Y.can, B, [0, 2, 3], [-50, 1.3, 0], p => p.put('steel#c5ccd3', Kit.G.vessel(Kit.track(Array.from({ length: 40 }, (_, i) => { const x = -190 + i * 190 / 39; return [x, bend(x), 0]; })), () => .85, () => .22, { n: 190, seg: 20 })));
      part('canhandle', 'punct', Y.can, A, [-14, 2, 3], [-196, 5, 0], p => { tube(p, 'plastic#3c4650', -197, -189, 1, 4, { n: 6, seg: 24 }); p.ext('plastic#e4b03f', [[-3, -1.6], [3, -1.6], [3, -3.2], [8, 0], [3, 3.2], [3, 1.6], [-3, 1.6]], 1.2, [-194, -7, 0], { b: .2 }); p.box('plastic#3c4650', [3, 4, 1.2], [-194, -4.5, 0], { r: .3 }); });
      part('tcath', 'punct', Y.cath, C, [16, 1, 2], [-30, 1, 0], p => { tube(p, 'ptfe', -212, -4, .55, .83, { n: 200, seg: 16 }); tube(p, 'plastic#4f8fe0', -222, -212, .55, 3.4, { n: 8, seg: 24 }); });
      part('stylet', 'punct', Y.needle, C, [28, 0, 2], [0, .8, 0], p => { rod(p, 'steel#dfe4e8', -232, 0, x => x > -3 ? .49 * Math.max(.04, -x / 3) : .49, { n: 240, seg: 12 }); tube(p, 'plastic#c8485f', -242, -232, .45, 3, { n: 8, seg: 22 }); });
      part('wire', 'wire', Y.wire, B, [0, -1, 5], [-20, .7, 0], p => IR.wire(p, 250, .89, { floppy: 34, n: 220 }));
      // ---------- balloon ----------
      const balR = x => x < -88 || x > -6 ? .82 : x < -82 ? .82 + (3.95 - .82) * smooth(x, -88, -82) : x > -12 ? 3.95 - (3.95 - .82) * smooth(x, -12, -6) : 3.95;
      part('balshaft', 'balloon', Y.balloon, B, [0, -4, 0], [-130, .9, 0], p => tube(p, 'pebax#4f86cf', -215, 6, .46, .78, { n: 220, seg: 16 }));
      part('balloon', 'balloon', Y.balloon, C, [10, -10, 4], [-45, 4.2, 0], p => tube(p, 'nylon', -88, -6, x => balR(x) - .12, x => balR(x) + .02, { n: 140, seg: 32 }));
      part('balmarks', 'balloon', Y.balloon, C, [4, -6, -4], [-82, 1.1, 0], p => { for (const x of [-82, -13]) tube(p, 'platinum', x, x + 1.6, .78, 1.02, { n: 3, seg: 18 }); });
      part('balhub', 'balloon', Y.balloon, A, [-14, -4, 0], [-222, 4, 0], p => { tube(p, 'plastic#eef2f5', -228, -215, .5, 3.2, { n: 10, seg: 24 }); IR.luerF(p, [-228, 0, 0], [0, 0, 180]); IR.luerF(p, [-221, 2.4, 0], [0, 0, 145], { ring: 'plastic#c8485f' }); });
      K.part('dbal', { sys: 'inuse', tag: false, pin: [-40, Y.balloon, 0], cut: false }, put(Y.balloon, p => rod(p, 'contrast', -87, -7, x => Math.max(.2, balR(x) - .2), { n: 140, seg: 24 })));
      // ---------- stent graft, lined 8 cm and bare 2 cm, shown open ----------
      const zig = (p, x0, x1, n, mat, r, w) => { const pts = []; for (let i = 0; i <= n * 2; i++) { const a = TAU * i / (n * 2), x = i % 2 ? x1 : x0; pts.push([x, r * Math.cos(a), r * Math.sin(a)]); } p.pipe(mat, pts, w, { raw: true, seg: 6 }); };
      part('lined', 'stent', Y.stent, B, [-4, -8, 0], [-60, 4.3, 0], p => tube(p, 'eptfe', -100, -20, 3.78, 3.95, { n: 100, seg: 36 }));
      part('rings', 'stent', Y.stent, C, [-4, -16, 0], [-80, 4.3, 0], p => { for (let x = -99; x < -22; x += 5.5) zig(p, x, x + 4, 8, 'nitinol', 4.05, .13); });
      part('bare', 'stent', Y.stent, C, [12, -12, 0], [-8, 4.3, 0], p => { for (let k = 0; k < 8; k++) for (const sg of [1, -1]) { const pts = []; for (let i = 0; i <= 30; i++) { const x = -20 + 20 * i / 30, a = TAU * k / 8 + sg * 1.25 * i / 30; pts.push([x, 4 * Math.cos(a), 4 * Math.sin(a)]); } p.pipe('nitinol', pts, .13, { raw: true, seg: 6 }); } });
      part('gold', 'stent', Y.stent, C, [2, -20, 0], [-20, 4.4, 0], p => tube(p, 'gold', -20.7, -19.3, 3.95, 4.3, { n: 3, seg: 36 }));
      part('delivery', 'stent', Y.stent, A, [0, -3, 0], [-130, 1, 0], p => { tube(p, 'pebax#d7dde4', -225, 0, .5, .9, { n: 220, seg: 14 }); rod(p, 'pebax#3b6fa3', 0, 7, x => .9 - .6 * x / 7, { n: 10, seg: 14 }); tube(p, 'platinum', -1.5, 0, .9, 1.15, { n: 3, seg: 14 }); });
      part('knob', 'stent', Y.stent, A, [-18, -3, 0], [-232, 4, 0], p => { tube(p, 'plastic#eef2f5', -232, -225, .5, 2.6, { n: 8, seg: 24 }); tube(p, 'plastic#e4b03f', -240, -233, .5, 3.6, { n: 8, seg: 10 }); });

      // ---------- the liver and its veins ----------
      const F = Kit.sdf;
      K.part('liver', { sys: 'body', pin: [-70, 40, 20], cut: false, film: false }, p => p.put('air#d99a80', Kit.G.field(F.rough(F.or(16, F.egg([-48, 24, -2], [62, 54, 30]), F.egg([10, 40, -2], [56, 30, 20]), F.egg([-40, -6, 0], [46, 30, 24])), .25, 30), 2.6)));
      const veins = (id, list, mat, pin, wall) => K.part(id, { sys: 'body', pin, cut: false, film: false }, p => { const T = Kit.tree(list, { wall, blend: 3 }); p.put(mat, Kit.G.field(T.wall, .66)); });
      veins('cava', [{ way: CAVA[0], r: 10, shut: false }, { way: [[0, -40, -9], [-18, -52, -11]], r: 4 }], 'acrylic#6f94d8', [-11, 100, 0], 1.2);
      veins('hveins', [{ way: RHV, r: s => 6.2 - 3 * s }, { way: MHV, r: s => 5 - 2.6 * s }, { way: LHV, r: s => 4.4 - 2.2 * s }], 'acrylic#6f94d8', [-60, 37, 0], 1.15);
      veins('portal', [{ way: PV, r: 6.5 }, { way: RPV, r: s => 5.8 - 3 * s }, { way: LPV, r: s => 4.8 - 2.4 * s }, { way: SPL, r: s => 5 - 1.6 * s, from: true }, { way: SMV, r: s => 5.5 - 1.5 * s, from: true }, ...RBR.map(way => ({ way, r: s => 2.8 - 1.2 * s }))], 'acrylic#b77bd0', [12, -36, 14], 1.15);
      K.part('varices', { sys: 'body', pin: [42, -18, 10], cut: false, film: false }, p => p.put('acrylic#c96aa6', Kit.G.vessel(Kit.track(VAR), s => 2.9 + .5 * Math.sin(s * 38), () => .7, { n: 150, seg: 18 })));

      // ---------- contrast ----------
      const dye = (id, pin, fn) => K.part(id, { sys: 'inuse', tag: false, pin, cut: false }, fn);
      const along = (p, way, r, n = 30) => p.put('contrast', Kit.G.rod(Kit.track(way), typeof r === 'function' ? r : () => r, { n, seg: 14 }));
      dye('dwedge', [-70, 33, -4], p => { p.put('contrast', Kit.G.swarm(700, .42, { seed: 9 })); });
      dye('dportal', [0, -26, 9], p => { along(p, PV, 5.4); along(p, RPV, s => 4.6 - 2.8 * s, 40); along(p, LPV, s => 3.6 - 1.8 * s); for (const w of RBR) along(p, w, s => 2 - .9 * s, 16); });
      dye('dvar', [30, -30, 13], p => { along(p, VAR, 2.1, 90); });
      dye('dshunt', [-24, 30, 3], p => { along(p, Kit.stretch(TR, SC, SE + 4, 50), 3, 60); along(p, [[-2, 74, -5], [1, 100, 0], [3, 125, 0]], 6); });
      const before = [[[56, -64, 0], [20, -58, 8], [-4, -18, 8], [-31, 1, 5], [-68, 9, 0]], [[20, -58, 8], [-4, -18, 8], [16, -9, 10], [42, -1, 8]], [[56, -64, 0], ...VAR]];
      const after = [[[56, -64, 0], [20, -58, 8], [3, -30, 8], [-21, -5, 6.5], [-29, 4, 5], [-28, 22, 3], [-22, 44, -1], [-14, 60, -5], [-2, 76, -4], [1, 100, 0], [3, 140, 0]]];
      K.flow({ id: 'before', name: 'Portal blood', color: '#d58ae8', until: -1, r: .9, speed: 14, parts: [], paths: before.map(p => ({ path: p })) });
      K.flow({ id: 'after', name: 'Blood through the shunt', color: '#ff8ad0', until: -1, r: .9, speed: 34, parts: [], paths: after.map(p => ({ path: p })) });
    },
    monitor: { kind: 'xray', at: [-100, 0, 0], size: 330, plain: true, text: 'the set on the table' },
    use: {
      legs: 7, cut: 'half', floor: null, only: ['liver', 'cava', 'hveins', 'portal', 'varices', 'dwedge', 'dportal', 'dvar', 'dshunt', 'dbal'], without: ['dilator', 'canhandle', 'shhub', 'balhub', 'knob'], secs: [2.5, 4, 4.5, 4, 3.5, 6, 6, 5],
      set: [{ k: 'd', t: 'Width of the shunt', v: '8', list: [['8', '8 mm'], ['10', '10 mm']] }, { k: 'dir', t: 'The cannula is turned', v: 'forward', list: [['forward', 'forwards'], ['behind', 'not far enough']] }],
      view: { box: [[-10, 24, 0], [150, 185, 30]], dir: [.05, .08, 1] },
      look: [null, { box: [[-52, 42, 0], [70, 50, 20]], dir: [.05, .06, 1] }, { box: [[-22, 30, 0], [70, 90, 24]], dir: [.35, .1, 1] }, { box: [[6, -18, 4], [120, 100, 24]], dir: [.05, .08, 1] }, { box: [[0, 20, 0], [120, 150, 30]], dir: [.05, .08, 1] }, { box: [[-20, 26, 2], [70, 80, 22]], dir: [.06, .08, 1] }, { box: [[-16, 34, 2], [80, 110, 22]], dir: [.06, .08, 1] }, null],
      flow: (u, s) => { const q = state(u, s); return q.open ? 'after' : (u < 1.7 || (u > 2.95 && u < 4.4)) ? 'before' : ''; },
      at(Bn, u, s) {
        const q = state(u, s), route = q.miss && q.u > 1.6 ? MIS : TR;
        const th = (ids, T, at, y0, key, pre) => { const on = at !== null && at !== undefined; Bn.away(ids, !on); if (on) Bn.thread(ids, T, at, { key: key + T.len.toFixed(0) + ':' + at.toFixed(2), pre: pre || flat(y0) }); };
        th(['sheath', 'shmark'], TR, q.sheath, Y.sheath, 'sh');
        th('cannula', TR, q.can, Y.can, 'ca', flat(Y.can, bend));
        th('tcath', q.cath && q.miss && q.u > 1.6 ? MIS : q.cath && q.cath.T, q.cath && q.cath.s, Y.cath, 'tc') ;
        th('stylet', route, q.needle, Y.needle, 'st');
        if (q.wire) th('wire', q.wire.T, q.wire.s, Y.wire, 'wi'); else Bn.away('wire', true);
        const bal = ['balshaft', 'balloon', 'balmarks'];
        if (q.bal) { Bn.away(bal, false); Bn.away('dbal', q.bal.inf < .05); Bn.thread([...bal, 'dbal'], TR, q.bal.s, { key: [q.bal.s.toFixed(2), q.bal.inf.toFixed(3), q.bal.waist.toFixed(3), q.d].join(), pre: balShape({ ...q.bal, d: q.d }) }); } else Bn.away([...bal, 'dbal'], true);
        const stent = ['lined', 'rings', 'bare', 'gold'];
        if (q.stent !== null) {
          Bn.away(stent, false);
          const free = x => smooth(q.stent + x - q.sheath, -2, 5), kx = [q.stent.toFixed(2), q.sheath.toFixed(2), q.dep.toFixed(3), q.d].join();
          // the second balloon presses the lining fully against the tract
          Bn.thread(stent, TR, q.stent, { key: kx, pre: stentShape(q.d, free, q.dep) });
        } else Bn.away(stent, true);
        th('delivery', TR, q.deliv, Y.stent, 'de');
        // contrast
        const wedge = !q.miss && u > .8 && u < 1.25, run = u > 6.93, port = wedge || run || (u > 3.3 && u < 3.55);
        Bn.away('dwedge', !(u > .8 && u < 1.25)); if (u > .8 && u < 1.25) { const k = smooth(u, .8, 1); Bn.scatter('dwedge', 700, (i, o) => { const a = i * 2.39996, r = Math.sqrt((i + .5) / 700) * 17 * k, h = ((i * .618) % 1 - .5) * 16 * k; o[0] = -67 + r * Math.cos(a); o[1] = 32 + r * Math.sin(a) * .7; o[2] = -6 + h; o[3] = .5 + ((i * .755) % 1) * .7; }, k.toFixed(2)); }
        Bn.away('dportal', !port); Bn.away('dvar', !(port && !run)); Bn.away('dshunt', !run);
      },
      read(u, s) {
        const q = state(u, s), p = q.p, L = [];
        if (q.miss && u > 1.9) return [['The needle', 'passed behind the portal vein', 'warn'], ['Aspiration', 'no portal blood', 'warn'], ['Next', 'turn the cannula further forwards']];
        if (u < 3.6) L.push(['Gradient, portal vein minus right atrium', 'not yet measured']);
        else if (u < 6.9) L.push(['Portal vein', `${RA0 + PPG0} mmHg`], ['Right atrium', `${RA0} mmHg`], ['Gradient', `${PPG0} mmHg`, 'warn']);
        else L.push(['Portal vein', `${p.pv.toFixed(0)} mmHg`], ['Right atrium', `${p.ra} mmHg`], ['Gradient', `${p.ppg.toFixed(1)} mmHg`, p.ppg < 12 ? 'good' : 'warn'], ['Fall', `${Math.round(p.fall * 100)} %`], ['Target under 12 mmHg', p.ppg < 12 ? 'reached' : 'not reached']);
        L.push(['Shunt', `${q.d} mm`]);
        if (q.bal && q.bal.inf > .4) L.push(['Balloon', q.bal.waist > .3 ? 'two waists' : 'waists gone']);
        return L;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-100, 0, 0], size: 330, plain: true, text: 'the set on the table' },
      watch: u => (u > .85 && u < 1.25) ? { kind: 'dsa', name: 'DSA', at: [-22, 14, 0], size: 170, iodine: 1.1, text: 'wedged hepatic venogram' } : u > 6.93 ? { kind: 'dsa', name: 'DSA', at: [-2, 20, 0], size: 210, iodine: .9, text: 'portogram through the new shunt' } : { kind: 'xray', name: 'Fluoroscopy', at: [-8, 24, 0], size: 190, plain: false, gain: .9, text: 'instruments and stent' },
    },
  };
})();
