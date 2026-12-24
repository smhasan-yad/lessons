// Locking pigtail drainage catheter, 10 F, with its stiffening cannula, trocar stylet, fixing disc, tube and bag, and a liver-flank abscess being drained.
// Facts the shapes follow (no maker's drawing was used):
//   outer diameter 10 F = 3.47 mm, 12 F = 4.12 mm, 14 F = 4.78 mm; wire up to 0.038 inch from 8 F; suture wound round the hub and held by a clip; one thread is cut to free the loop (maker's instructions)
//   inner diameter, mean of eight makers, measured with pin gauges: 8 F 1.90 mm, 10 F 2.43 mm, 12 F 2.64 mm (Sci Rep 2025). 14 F was not in that study: 3.1 mm is assumed here.
//   viscosity of pus samples that could be measured: median 2.45 mPa·s (Sci Rep 2023). "Thick pus" 60 mPa·s is an assumed teaching value.
//   flow: Poiseuille's law, bag 40 cm below the patient, 30 cm of catheter, side holes and connectors ignored.
(function () {
  'use strict';
  const { D, label: L } = Kit, { rod, tube } = IR, O = ORGAN, A = [.05, .6], B = [.18, .75], C_ = [.32, .88];
  // ---------- the catheter: the loop starts at x = 0 and runs 50 mm along a circle of radius 10; the shaft lies towards -x ----------
  const R = 10, LC = 50, END = -290;
  /** Point t mm along the catheter (t > 0 is the loop), y towards the inside of the loop, z out of its plane; k: how tight the loop is. */
  const curl = (t, y, z, k, o) => { if (t <= 0 || k < .02) { o[0] = t; o[1] = y; o[2] = z; return o; } const r = R / k, a = t / r; o[0] = (r - y) * Math.sin(a); o[1] = r - (r - y) * Math.cos(a); o[2] = z; return o; };
  /** And back: from the built (curled) shape to (t, y, z). */
  const flat = (X, Y, z) => { if (X <= 0 && (Y < 3.6 || X < -14)) return [X, Y, z]; let a = Math.atan2(X, R - Y); if (a < 0) a += Math.PI * 2; return [a * R, R - Math.hypot(X, R - Y), z]; };
  const way = (a, b, y = 0, n = 120) => { const P = [], o = []; for (let i = 0; i <= n; i++) { curl(a + (b - a) * i / n, y, 0, 1, o); P.push([o[0], o[1], o[2]]); } return P; };
  const at = (t, y, z = 0) => curl(t, y, z, 1, [0, 0, 0]);
  const CA = at(3, 1.3), CB = at(46, .6);                                  // where the thread leaves the wall and where it is tied near the tip
  const RI = 1.2, RO = 1.7;
  const SIZE = { 8: [2.67, 1.90], 10: [3.47, 2.43], 12: [4.12, 2.64], 14: [4.78, 3.1] }, PUS = { thin: 2.45, thick: 60 };
  // ---------- the patient: transverse section of the right side of the abdomen, seen from the feet ----------
  const O0 = [0, -150, 0], RS = 150, CAV = [-48, -94, 0], RA = 28;
  const DIR = O.unit([44.3, -62.2, 0]), N = [-DIR[1], DIR[0], 0];
  const P0 = [CAV[0] - N[0] * R, CAV[1] - N[1] * R, 0], SKIN = 75.6, E = O.go(P0, DIR, -SKIN), NEAR = SKIN - 26;
  const V0 = 4 / 3 * Math.PI * Math.pow(RA / 10, 3);                       // mL
  let W = null;
  const anatomy = () => {
    if (W) return W; const S = Kit.sdf, G = Kit.G;
    const inside = S.and(3, S.ball(O0, 117.8), S.box([-28, -96, 0], [106, 74, 22], 3));
    const holes = S.or(0, S.ball(CAV, RA + 2.6), S.ball([-3, -60, 0], 13), S.ball([21, -100, 0], 14), S.ball([-22, -42, 0], 11), S.ball([-99, -104, 0], 15), S.ball([10, -148, 0], 22), S.ball([-28, -148, 0], 17), S.ball([14, -120, 0], 9), S.ball([-13, -119, 0], 10));
    W = { fill: G.field(S.cut(0, inside, holes), 1.8), wall: G.field(S.cut(0, S.ball(CAV, RA + 2.6), S.ball(CAV, RA)), 1.1), pus: G.field(S.ball(CAV, RA - .05), 1.4) };
    return W;
  };

  /** Everything that follows from the moment u and the choices s. */
  const state = (u, s) => {
    const leg = Bench.leg, tro = s.way === 'trocar', stuck = s.string === 'held', [od, id] = SIZE[s.fr], mu = PUS[s.pus];
    // how far the catheter tip has passed the place where the loop begins (negative: still on the way in)
    let fed = tro ? -110 + 85 * leg(u, .1, .9) + 25 * leg(u, 1.6, 1.9) : -250 + 250 * leg(u, 2.15, 2.5);
    fed += LC * leg(u, 2.54, 2.88);
    const out = leg(u, 5.4, 5.9); fed -= (stuck ? 16 : 190) * out;
    const free = stuck ? 0 : leg(u, 5.1, 5.35), lock = leg(u, 3.2, 3.5) * (1 - free);
    const loop = u > 2.5 || tro ? .82 + .18 * lock : 1;
    const cann = Math.min(fed, 0) - 320 * leg(u, 2.9, 3), styl = Math.min(fed, 0) - (tro ? 330 * leg(u, 1.1, 1.5) : 0);
    const needle = -130 + 130 * leg(u, .1, .6) - 220 * leg(u, 1.05, 1.2), wire = -240 + 310 * leg(u, .6, .95) - 380 * leg(u, 2.9, 2.99);
    const dil = -200 + 170 * leg(u, 1.3, 1.75) - 220 * leg(u, 2.02, 2.18);
    // the flow and the cavity
    const Q = Math.PI * Math.pow(id / 2000, 4) * (1000 * 9.81 * .4) / (8 * mu / 1000 * .3) * 1e6 * 60;   // mL per minute
    const drain = leg(u, 4.1, 4.95), left = 1 - .93 * drain, f = Math.max(.42, Math.cbrt(left));
    return { u, tro, stuck, od, id, mu, fed, free, lock, loop, cann, styl, needle, wire, dil, Q, left, f, drain, conn: u > 3.6 && u < 5.02 };
  };

  MACHINES.drain = {
    id: 'drain', unit: 1, floor: -150, ao: .012, dot: .5,
    view: { dir: [.14, .24, 1], open: [.24, .34, 1], laid: [.03, 1, .5], cut: [.05, .2, 1], list: ['shaft', 'string', 'hub', 'cannula', 'stylet', 'disc', 'bag'], list2: ['shaft', 'holes', 'string', 'hub', 'lock', 'cannula', 'stylet', 'bag', 'bulb'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [-150, 0, 0], range: 10 },
    systems: [['cath', 'Catheter'], ['lock', 'Loop lock'], ['tools', 'To get it in'], ['bag', 'Fixing and collecting'], ['body', 'Body']],
    build(K) {
      const w = anatomy(), G = Kit.G;
      // ---------- the catheter ----------
      K.part('shaft', { sys: 'cath', t: A, to: [0, 26, 0], pin: [-150, 1.8, .4], look: [.1, .3, 1] }, p => { p.put('pebax#d9c58f', G.vessel(way(END, LC - 2, 0, 420), RI, RO - RI, { n: 420, seg: 24 })); p.pipe('pebax#d9c58f', way(LC - 2.2, LC, 0, 8), 1.45, { raw: false, n: 8, seg: 14 }); });
      K.part('holes', { sys: 'cath', t: B, to: [0, 13, 12], pin: at(20, RO + .1), look: [0, .3, 1] }, p => { for (const t of [9, 16, 23, 30, 37]) { const o = at(t, RO * .72, RO * .7), a = t / R / D; p.in(o, [0, 0, a], () => p.in([0, 0, 0], [44, 0, 0], () => p.ball('dark#20262c', 1.05, [0, 0, 0], { flat: .34, n: 12 }))); } });
      K.part('marker', { sys: 'cath', t: B, to: [-6, 40, 0], pin: at(0, -RO), look: [0, .2, 1] }, p => p.in([-1, 0, 0], null, () => p.ring('ptfe#3a4148', RO - .02, RO + .12, 3.2, [0, 0, 0], { ax: 'x', b: .1 })));
      // ---------- the lock ----------
      K.part('string', { sys: 'lock', t: B, to: [0, -14, 10], pin: [-200, .9, 0], look: [.1, .2, 1] }, p => p.pipe('nylon#1f4fb0', way(END - 26, 3, .9, 300), .2, { n: 300, seg: 6 }));
      K.part('chord', { sys: 'lock', t: B, to: [20, -16, 10], pin: [(CA[0] + CB[0]) / 2, (CA[1] + CB[1]) / 2, 0], look: [0, .2, 1] }, p => p.pipe('nylon#1f4fb0', [CA, [(CA[0] + CB[0]) / 2, (CA[1] + CB[1]) / 2, 0], CB], .28, { raw: false, n: 24, seg: 8 }));
      K.part('hub', { sys: 'cath', t: A, to: [-18, 14, 0], pin: [-303, 4.4, 3], look: [.1, .4, 1] }, p => {
        p.lathe('plastic#2f7fc0', [[1.25, -316], [4.6, -316], [5.2, -313], [5.2, -300], [3.4, -294], [2.1, -284], [RO, -284], [1.25, -288]], null, { ax: 'x', seg: 40 });
        p.ring('plastic#245f92', 5.15, 5.5, 3, [-309, 0, 0], { ax: 'x', b: .4 });
        IR.luerF(p, [-315.6, 0, 0], [0, 180, 0], { mat: 'plastic#2f7fc0' });
        p.decal(L.text('Radyssey 10 F', { px: 46, c: '#ffffff' }), 13, [-304, -.4, 5.6]);
      });
      K.part('lock', { sys: 'lock', t: B, to: [-4, 46, 0], pin: [-298, 7.4, 0], look: [.2, .5, 1] }, p => { p.lathe('plastic#e8ecf0', [[5.25, -300.5], [6.6, -300.5], [6.6, -293.5], [5.25, -293.5]], null, { ax: 'x', from: -40, arc: 260, seg: 30 }); p.box('plastic#e8ecf0', [7, 2.4, 4], [-297, 7.4, 0], { r: .8 }); for (const x of [-299.4, -297, -294.6]) p.torus('nylon#1f4fb0', 6.75, .22, [x, 0, 0], { ax: 'x' }); });
      K.part('straightener', { sys: 'tools', t: B, to: [0, -22, 18], pin: [-60, 3, 0], look: [.2, .3, 1] }, p => p.lathe('acrylic#cfe6f5', [[1.9, -78], [2.5, -78], [2.5, -52], [3.4, -46], [3, -45.6], [1.9, -52]], null, { ax: 'x', seg: 28 }));
      // ---------- what gets it in ----------
      K.part('cannula', { sys: 'tools', cut: false, t: C_, to: [0, -30, 8], pin: [-200, -29, 1], look: [.2, .2, 1] }, p => p.in([0, -30, 0], null, () => { tube(p, 'steel#b9c2ca', -382, -50, .72, 1.1, { seg: 20, n: 80 }); p.lathe('plastic#c8443a', [[.75, -396], [4.4, -396], [4.4, -389], [2.6, -387], [1.9, -380], [1.1, -380], [.75, -384]], null, { ax: 'x', seg: 36 }); for (const q of [1, -1]) p.box('plastic#c8443a', [4, 5, 2.4], [-392, q * 6, 0], { r: .8 }); }));
      K.part('stylet', { sys: 'tools', cut: false, t: C_, to: [0, -48, 8], pin: [-220, -43, 1], look: [.2, .2, 1] }, p => p.in([0, -44, 0], null, () => { rod(p, 'steel#d4dade', -397, -46, x => x < -50 ? .66 : Math.max(.03, .66 * (-46 - x) / 4), { n: 160, seg: 3 }); p.lathe('plastic#2b3946', [[0, -408], [4, -408], [4, -403], [3, -396.2], [0, -396.2]], null, { ax: 'x', seg: 36 }); p.box('plastic#2b3946', [4, 3, 3], [-401, 4.6, 0], { r: .8 }); }));
      // ---------- fixing and collecting ----------
      K.part('disc', { sys: 'bag', t: A, to: [0, 0, 36], pin: [-214, 10, 3], look: [.3, .5, 1] }, p => p.in([-214, 0, 0], null, () => { p.ring('silicone#e9ddc6', RO + 1.2, 16, 1.4, [0, 0, 0], { ax: 'x', b: .3 }); p.ring('plastic#f2f4f6', RO + .05, RO + 1.4, 7, [3, 0, 0], { ax: 'x', b: .5 }); p.box('plastic#f2f4f6', [3, 4, 10], [5, RO + 2.6, 0], { r: .8 }); }));
      K.part('tap', { sys: 'bag', t: A, to: [-34, 22, 0], pin: [-338, 7, 4], look: [.2, .4, 1] }, p => IR.tap(p, [-337, 0, 0], [0, 180, 0]));
      K.part('tubing', { sys: 'bag', t: B, to: [-46, 0, 0], pin: [-400, 3, 0], look: [.1, .3, 1] }, p => { p.put('pvc#dfe9ee', G.vessel(IR.line(-470, -358), 2.6, .8, { n: 120, seg: 20 })); });
      K.part('bag', { sys: 'bag', cut: false, t: A, to: [-30, -30, 0], pin: [-500, -52, 8], look: [.1, .2, 1] }, p => p.in([-495, -62, 0], null, () => {
        p.ext('pvc#e6eef2', [[-30, 66], [30, 66], [36, 58], [36, -58], [28, -68], [-28, -68], [-36, -58], [-36, 58]], 5, [0, 0, -3.4], { b: 2 });
        p.ext('pvc#d5e2ea', [[-33, 63], [33, 63], [33, -64], [-33, -64]], 1, [0, 0, -.6], { b: .3 });
        for (let i = 0; i <= 10; i++) p.box('dark#33424e', [i % 5 ? 6 : 11, .7, .3], [-22, -54 + i * 9, .1], {});
        p.decal(L.text('100   200   300   400   500 mL', { px: 34, c: '#33424e' }), 46, [-8, -8, .2], { rot: [0, 0, 90] });
        p.cyl('plastic#eef2f5', 3.4, 14, [25, 71, -2], { b: .6 }); p.cyl('plastic#3f8fd0', 3, 10, [20, -73, -2], { b: .6 });
      }));
      K.part('bagpus', { sys: 'bag', cut: false, pin: [-480, -112, 4], tag: false }, p => p.put('pus#c4b45a', G.field(Kit.sdf.box([-495, -122, -.1], [32, 2.5, .6], .4), .9)));
      K.part('bulb', { sys: 'bag', t: A, to: [0, -50, 20], pin: [-430, -52, 14], look: [.2, .2, 1] }, p => p.in([-428, -66, 0], null, () => {
        const P = [], Q = []; for (let i = 0; i <= 24; i++) { const a = (-90 + 162 * i / 24) * D, r = 22 * Math.cos(a), y = -3 + 24 * Math.sin(a) + (i > 18 ? (i - 18) * .5 : 0); P.push([Math.max(0, r), y]); Q.unshift([Math.max(0, r - 1.8), y * .93 - .2]); } p.lathe('silicone#d9e4ea', P.concat([[4.2, 27], [4.2, 33], [3, 33], [3, 26]], Q), null, { seg: 64 });
        p.cyl('silicone#c3d3dd', 5, 5, [0, 34, 0], { b: 1 }); p.cyl('silicone#c3d3dd', 2.6, 7, [13, 22, 0], { b: .5, rot: [0, 0, -35] }); p.ball('silicone#c3d3dd', 3.4, [15.2, 26, 0]);
      }));

      // ---------- only while it is used ----------
      const wall = (p, m, a, b) => O.layer(p, m, O0, a, b, 56, 164, 44, 80);
      K.part('skin', { sys: 'body', pin: [-106, -44, 0] }, p => wall(p, 'skin', 147.4, 150));
      K.part('fat', { sys: 'body', pin: [-94, -46, 0] }, p => wall(p, 'fat', 134, 147.4));
      K.part('muscle', { sys: 'body', pin: [-84, -55, 0] }, p => { wall(p, 'muscle', 120.6, 134); wall(p, 'fascia', 118.6, 120.6); });
      K.part('mesentery', { sys: 'body', pin: [18, -74, 0] }, p => p.put('fat#d6ae62', w.fill));
      K.part('bowel', { sys: 'body', pin: [-3, -48, 0] }, p => { for (const [x, y, r, gas] of [[-3, -60, 13, 1], [21, -100, 14, 0], [-22, -42, 11, 1]]) { p.ring('bowel#c7766c', r - 2.2, r, 44, [x, y, 0], { ax: 'z', b: .5 }); if (!gas) p.cyl('saline#9c8a58', r - 2.3, 40, [x, y, 0], { ax: 'z', b: .5 }); } });
      K.part('colon', { sys: 'body', pin: [-99, -104, 0] }, p => { p.ring('bowel#b96a60', 12, 15, 44, [-99, -104, 0], { ax: 'z', b: .6 }); });
      K.part('spine', { sys: 'body', pin: [10, -148, 0] }, p => { p.cyl('bone', 21.5, 44, [10, -148, 0], { ax: 'z', b: 2 }); p.cyl('muscle#8e3a35', 16.5, 44, [-28, -148, 0], { ax: 'z', b: 3 }); });
      K.part('vessels', { sys: 'body', pin: [-13, -119, 0] }, p => { p.ring('artery', 6.6, 8.8, 44, [14, -120, 0], { ax: 'z', b: .4 }); p.cyl('blooded#8c1f22', 6.5, 40, [14, -120, 0], { ax: 'z' }); p.ring('vein', 8.6, 9.8, 44, [-13, -119, 0], { ax: 'z', b: .3 }); p.cyl('veined#4a2550', 8.5, 40, [-13, -119, 0], { ax: 'z' }); });
      K.part('gas', { sys: 'body', film: 'air', pin: [-99, -104, 0] }, p => { for (const [x, y, r] of [[-99, -104, 11.9], [-3, -60, 10.7], [-22, -42, 8.7]]) p.cyl('plastic#232a33', r, 40, [x, y, 0], { ax: 'z', b: .5 }); });
      K.part('capsule', { sys: 'body', pin: [CAV[0] + 24, CAV[1] + 19, 0] }, p => p.put('mucosa#b0574c', w.wall));
      K.part('pus', { sys: 'body', film: 'saline', pin: [CAV[0] + 12, CAV[1] - 14, 0] }, p => p.put('pus#ddd29a', w.pus));
      // needle, wire and dilator: built along x with the tip at x = 0
      K.part('needle', { sys: 'tools', cut: false, pin: [-60, 1.5, 0] }, p => { tube(p, 'steel#c9d0d6', -135, -2.4, .42, .64, { n: 40, seg: 16 }); rod(p, 'steel#c9d0d6', -2.4, 0, x => Math.max(.03, .64 * -x / 2.4), { n: 8, seg: 16 }); p.lathe('plastic#e59ab0', [[.5, -150], [3.8, -150], [3.8, -141], [2, -135], [.64, -135]], null, { ax: 'x', seg: 28 }); });
      K.part('wire', { sys: 'tools', cut: false, pin: [-160, .8, 0] }, p => IR.wire(p, 460, .89, { floppy: 90 }));
      K.part('dilator', { sys: 'tools', cut: false, pin: [-70, 2.4, 0] }, p => { p.put('plastic#6c5aa8', G.vessel(IR.line(-150, 0), .5, (s) => Math.min(1.35, .25 + (1 - s) * 16), { n: 80, seg: 24 })); p.ring('plastic#6c5aa8', .5, 4.2, 10, [-154, 0, 0], { ax: 'x', b: .8 }); });
    },
    monitor: { kind: 'xray', name: 'Radiograph', at: [-260, -40, 0], size: 560, plain: true, text: 'the drain set on the table' },
    use: {
      off: Bn => { Bn.by.get('string').o.film = undefined; },
      legs: 6, cut: 'half', floor: null, secs: [2.4, 4, 3.6, 3.6, 3, 4.4, 4.4],
      only: ['skin', 'fat', 'muscle', 'mesentery', 'bowel', 'colon', 'gas', 'spine', 'vessels', 'capsule', 'pus', 'needle', 'wire', 'dilator', 'bagpus'], without: [],
      set: [
        { k: 'way', t: 'Way in', v: 'wire', list: [['wire', 'Over a wire'], ['trocar', 'In one go (trocar)']] },
        { k: 'fr', t: 'Size', v: '10', list: [['8', '8 F'], ['10', '10 F'], ['12', '12 F'], ['14', '14 F']] },
        { k: 'pus', t: 'What is in it', v: 'thin', list: [['thin', 'Thin pus'], ['thick', 'Thick pus']] },
        { k: 'string', t: 'On removal the thread is', v: 'freed', list: [['freed', 'Cut and free'], ['held', 'Forgotten']] },
      ],
      view: { box: [[-70, -76, 0], [176, 130, 24]], dir: [.03, .08, 1] },
      look: [{ box: [[-52, -84, 0], [140, 100, 24]], dir: [.03, .08, 1] }, { box: [[-82, -62, 0], [130, 104, 16]], dir: [.03, .08, 1] }, { box: [[-82, -62, 0], [130, 104, 16]], dir: [.03, .08, 1] }, { box: [[-50, -92, 0], [70, 58, 10]], dir: [.02, .06, 1] }, { box: [[-158, -82, 0], [330, 200, 20]], dir: [.02, .06, 1] }, { box: [[-90, -90, 0], [200, 150, 20]], dir: [.02, .06, 1] }, { box: [[-84, -62, 0], [140, 112, 16]], dir: [.03, .08, 1] }],
      at(Bn, u, s) {
        const q = state(u, s), F = q.od / 3.47, o = [0, 0, 0], place = O.place(P0, DIR);
        const key = [q.fed.toFixed(2), q.loop.toFixed(3), s.fr].join('|');
        // the catheter: straight until it has passed the start of the loop
        const bend = (x, y, z, out, thick) => { const [t, yl, zl] = flat(x, y, z); curl(t - LC + q.fed, yl * thick, zl * thick, q.loop, o); place(o[0], o[1], o[2], out); };
        Bn.morph('shaft', (x, y, z, out) => bend(x, y, z, out, F), key); Bn.morph('marker', (x, y, z, out) => bend(x, y, z, out, F), key);
        Bn.morph('holes', (x, y, z, out) => bend(x, y, z, out, F), key); Bn.morph('string', (x, y, z, out) => bend(x, y, z, out, F), key);
        // the thread across the loop: a straight chord between its two ends, wherever they are
        const ends = P => { const [t, y] = flat(P[0], P[1], 0); return curl(t - LC + q.fed, y * F, 0, q.loop, [0, 0, 0]); }, a = ends(CA), b = ends(CB), V = [CB[0] - CA[0], CB[1] - CA[1]], VV = V[0] * V[0] + V[1] * V[1];
        Bn.morph('chord', (x, y, z, out) => { const w = ((x - CA[0]) * V[0] + (y - CA[1]) * V[1]) / VV, ex = x - CA[0] - w * V[0], ey = y - CA[1] - w * V[1]; place(a[0] + w * (b[0] - a[0]) + ex, a[1] + w * (b[1] - a[1]) + ey, z, out); }, key);
        // hub, lock and tap ride on the outer end of the shaft
        const back = q.fed - LC, rigid = (dx, dy = 0) => (x, y, z, out) => place(x + back + dx, y + dy, z, out);
        const hk = back.toFixed(2);
        Bn.morph('hub', rigid(0), hk); Bn.morph('lock', (x, y, z, out) => place(x + back + 4 * q.lock, y, z, out), hk + q.lock.toFixed(2));
        Bn.away(['straightener', 'bulb'], true);
        Bn.morph('cannula', (x, y, z, out) => place(x + 50 + q.cann, (y + 30) * F, z * F, out), q.cann.toFixed(2) + s.fr);
        Bn.morph('stylet', (x, y, z, out) => place(x + 50 + q.styl, (y + 44) * (x > -397 ? F : 1), z * (x > -397 ? F : 1), out), q.styl.toFixed(2) + s.fr);
        const start = q.tro ? u < .1 : u < 2.14;
        Bn.away(['shaft', 'marker', 'holes', 'string', 'chord', 'hub', 'lock'], start || (!q.stuck && u > 5.92));
        Bn.away('cannula', start || u > 2.99);
        Bn.away('stylet', !q.tro || u < .1 || u > 1.52);
        // Seldinger: needle, wire, dilator
        Bn.morph('needle', (x, y, z, out) => place(x + q.needle, y, z, out), q.needle.toFixed(2)); Bn.away('needle', q.tro || u < .1 || u > 1.22);
        Bn.morph('wire', (x, y, z, out) => { const sx = x + q.wire; curl(sx, y, z + Math.max(0, sx) * .035, 1, o); place(o[0], o[1], o[2], out); }, q.wire.toFixed(2)); Bn.away('wire', q.tro || u < .6 || u > 2.99);
        Bn.morph('dilator', (x, y, z, out) => place(x + q.dil, y, z, out), q.dil.toFixed(2)); Bn.away('dilator', q.tro || u < 1.3 || u > 2.19);
        // the disc sits on the skin
        Bn.morph('disc', (x, y, z, out) => place(x + 214 - SKIN - 1, y, z, out), 'skin'); Bn.away('disc', u < 3.55 || u > 5.08);
        // tap, tube and bag
        Bn.morph('tap', rigid(0), hk); Bn.away('tap', !q.conn);
        const H = [0, 0, 0]; place(back - 358, 0, 0, H); const BAG = [-258, -118, -2], M = [(H[0] + BAG[0]) / 2 - 22, H[1] + 34, 0];
        Bn.morph('tubing', (x, y, z, out) => { const w = (-358 - x) / 112, v = 1 - w, px = v * v * H[0] + 2 * v * w * M[0] + w * w * BAG[0], py = v * v * H[1] + 2 * v * w * M[1] + w * w * BAG[1], tx = v * (M[0] - H[0]) + w * (BAG[0] - M[0]), ty = v * (M[1] - H[1]) + w * (BAG[1] - M[1]), l = Math.hypot(tx, ty) || 1; out[0] = px + ty / l * y; out[1] = py - tx / l * y; out[2] = z; }, H[0].toFixed(1));
        Bn.away(['tubing', 'bag'], !q.conn);
        Bn.morph('bag', (x, y, z, out) => { out[0] = x + BAG[0] + 470; out[1] = y + BAG[1] - 9; out[2] = z; }, 'bag');
        const got = q.drain * .93 * V0, high = 1 + got * .9;
        Bn.morph('bagpus', (x, y, z, out) => { out[0] = x + BAG[0] + 470; out[1] = BAG[1] - 9 - 123 + (y + 124.5) / 5 * high * 1.4 + 2; out[2] = z + 1; }, high.toFixed(1)); Bn.away('bagpus', !q.conn || got < 1);
        // the cavity closes round the loop; the fat follows it at the wall of the cavity only, so that bowel and vessels keep their beds
        const f = q.f, inner = RA + 2.6;
        const shrink = (x, y, z, out) => { const dx = x - CAV[0], dy = y - CAV[1], dz = z, r = Math.hypot(dx, dy, dz) || 1e-6, k = r <= inner + 1.2 ? f : 1; out[0] = CAV[0] + dx * k; out[1] = CAV[1] + dy * k; out[2] = dz * k; };
        for (const id of ['capsule', 'pus', 'mesentery']) Bn.morph(id, shrink, f.toFixed(3));
      },
      read(u, s) {
        const q = state(u, s), mins = V0 / q.Q, T = mins < 1 ? `${Math.round(mins * 60)} s` : `${mins.toFixed(0)} min`;
        const L_ = [['Outer / inner width', `${q.od.toFixed(1)} / ${q.id.toFixed(1)} mm`], ['Viscosity', `${q.mu} mPa·s`], ['Flow by gravity', `${q.Q >= 10 ? q.Q.toFixed(0) : q.Q.toFixed(1)} mL/min`, q.Q < 20 ? 'warn' : 'good'], ['Time for 90 mL', T], ['Left in the cavity', `${(V0 * q.left).toFixed(0)} mL`]];
        if (u >= 3) L_.push(['Loop', q.lock > .5 ? 'locked' : 'free', q.lock > .5 ? 'good' : '']);
        if (u >= 5.5 && q.stuck) L_.push(['Pull', 'loop caught, tissue tearing', 'warn']);
        return L_;
      },
      rest: { kind: 'xray', name: 'Radiograph', at: [-260, -40, 0], size: 560, plain: true, text: 'the drain set on the table' },
      watch: (u, s) => ({ kind: 'ct', name: 'CT section', at: [-44, -18, 0], u: [1, 0, 0], v: [0, -1, 0], size: 160, level: 40, width: 400, text: u < .5 ? 'the collection and a free way to it' : u > 4.05 && u < 5.05 ? 'the cavity closing round the loop' : 'the same slice as the section' }),
    },
  };
})();
