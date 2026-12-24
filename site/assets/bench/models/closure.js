// Closing the hole in the femoral artery: a plug device with an absorbable anchor inside, collagen outside and a suture between, and pressure by hand. Millimetres.
// Facts the shapes follow (sources in closure.words.js; no maker's drawing was used):
//   steps of this family of device: arteriotomy locator in its own insertion sheath over a wire, blood from the drip hole marks the depth, anchor released and pulled back,
//   collagen pushed down with a tamper tube on a held suture, suture cut below the skin (Terumo deployment sheet)      all three implants resorbed within 90 days (Terumo)
//   anchor of a lactide and glycolide copolymer (Endovascular Today 2003)      pressure by hand: about 3 minutes per French size, clotting time below 170 s first (SCAI)
// Sizes of anchor, collagen, tubes and the anatomy are round teaching values.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, rod, smooth, hill } = IR, C45 = Math.SQRT1_2;
  const AY = -22, AR = 4.5, AW = .9, R = AR + AW, HOLE = 1.3, E = [0, AY + AR - .4];         // artery axis height, lumen radius, wall, half width of the hole of a 6 F sheath
  // the way in: straight at 45 degrees from outside to the hole, then round into the artery and on towards the head
  let WAY_;
  const way = () => {
    if (WAY_) return WAY_;
    const P = []; for (let s = 230; s >= 10; s -= 11) P.push([E[0] - C45 * s, E[1] + C45 * s, 0]);
    P.push([E[0] - C45 * 4, E[1] + C45 * 4, 0], [E[0], E[1], 0], [3.6, AY + .9, 0], [8, AY + .15, 0]); for (let x = 16; x <= 76; x += 10) P.push([x, AY, 0]);
    const T = Kit.track(P, { n: 900, up: [0, 0, 1] }), q = new Array(12); for (let s = 0; s < T.len; s += .2) { T.at(s, q); if (q[1] <= E[1]) { T.sE = s; break; } } return WAY_ = T;
  };

  // ---------- the moment u with the settings s ----------
  const state = (u, s) => {
    const k = Bench.leg, T = way(), e = T.sE, dev = s.how === 'device', calc = s.wall === 'calc';
    // all lengths along the way, from the hole (positive: inside the artery)
    const ps = dev ? (u < 1.3 ? 26 : 26 - 250 * k(u, 1.3, 1.6)) : 26 - 40 * k(u, .7, 1) - 240 * k(u, 1, 1.6);   // procedural sheath
    const wire = u < 2.05 ? -200 + 245 * k(u, .7, 1.1) : 45 - 260 * k(u, 2.05, 2.35);
    const inS = u < 1.55 ? -240 : u < 4 ? -200 + 215 * k(u, 1.55, 1.95) - 3 * k(u, 3.45, 3.7) : 12 - 120 * k(u, 4, 4.6) - 130 * k(u, 4.95, 5.3);
    const loc = u < 2.3 ? inS + 9 : inS + 9 - 260 * k(u, 2.3, 2.6);
    // the anchor: first inside the carrier, pushed out past the sheath, drawn back to the sheath, then to the wall
    const aPush = u < 2.6 ? -240 : u < 2.95 ? -200 + 222 * k(u, 2.6, 2.95) : 22;
    const aS = u < 3.1 ? aPush : 22 - 7 * k(u, 3.1, 3.4) - 12 * k(u, 4, 4.45);
    const set = k(u, 3.15, 3.45), tilt = calc ? 34 : 0;
    const pullCol = k(u, 4, 4.6), tamp = k(u, 4.6, 5), cut = k(u, 5.05, 5.35), gone = k(u, 5.55, 6);
    // pressure by hand
    const press = dev ? 0 : k(u, .5, 1) * (1 - .45 * k(u, 2.1, 2.9)) * (1 - k(u, 4.6, 5.2));
    const clot = dev ? 0 : k(u, 2.3, 4.6);
    // a little blood always gets into the tract; more where lime keeps the hole from shutting
    const ooze = (calc ? .25 * k(u, 1.3, 2) + .25 * k(u, 5.1, 5.5) : .22 * k(u, 1.3, 2)) * (1 - gone);
    return { u, dev, calc, e, ps, wire, inS, loc, aS, set, tilt, pullCol, tamp, cut, gone, press, clot, ooze };
  };

  const DEV = ['isheath', 'ihub', 'locator', 'carrier', 'dcap', 'anchor', 'suture', 'collagen', 'tamper', 'stop', 'mark'];
  MACHINES.closure = {
    id: 'closure', unit: 1, floor: -40, ao: .016, dot: .3,
    view: { dir: [.14, .3, 1], open: [.2, .34, 1], laid: [.02, 1, .55], cut: [.1, .25, 1], fill: .88, list: ['locator', 'ihub', 'dcap', 'anchor', 'collagen', 'tamper', 'psheath'], list2: ['locator', 'ihub', 'dcap', 'anchor', 'collagen', 'tamper', 'psheath'] },
    cut: { a: [0, 0, 1], b: [0, 1, 0], at: [-70, 0, 0], range: 4 },
    systems: [['imp', 'What stays in'], ['del', 'Delivery'], ['sh', 'Sheaths and wire'], ['hand', 'By hand'], ['body', 'The groin']],
    build(K) {
      const P = (id, sys, t, to, pin, fn, o = {}) => K.part(id, Object.assign({ sys, t, to, pin, look: [.15, .35, 1], cut: false }, o), fn), A = [.05, .6], B = [.18, .75], Cc = [.32, .88];
      // ---------- the parts on the table. Long things along x with the tip at 0, each at its own height (y) ----------
      const at = (y, fn) => p => p.in([0, y, 0], null, () => fn(p));
      P('wire', 'sh', A, [0, 6, 0], [-80, 50.5, 0], at(50, p => { IR.rod(p, 'steel#b9c2c9', -190, -28, .44, { n: 260, seg: 10 }); IR.rod(p, 'wirex#d6dde2', -28, 0, .445, { n: 60, seg: 10 }); p.ball('steel', .445, [0, 0, 0], { n: 8 }); }));
      P('psheath', 'sh', A, [0, 8, 0], [-60, 63, 0], at(62, p => { tube(p, 'pebax#cfd6dd', -110, 0, 1.11, x => 1.315 - .25 * smooth(x, -6, 0), { n: 320, seg: 20 }); tube(p, 'plastic#2f9e56', -126, -109, 1.11, x => 4.6 - 2.9 * smooth(x, -118, -109), { n: 24, seg: 30 }); }));
      P('isheath', 'sh', B, [0, 5, 0], [-50, 39.5, 0], at(38, p => { tube(p, 'pebax#8fb8e0', -112, 0, 1.11, x => 1.315 - .25 * smooth(x, -6, 0), { n: 320, seg: 20 }); }));
      P('ihub', 'sh', B, [-14, 8, 0], [-120, 43, 0], at(38, p => { tube(p, 'plastic#2f6fb0', -130, -111, x => x < -126 ? 3.4 : 1.11, x => 4.4 - 2.6 * smooth(x, -118, -111), { n: 30, seg: 36 }); tube(p, 'plastic#2f6fb0', -134, -130, 3.4, 4.4, { n: 4, seg: 36 }); p.decal(L.text('▼', { px: 60, c: '#ffffff' }), 4, [-124, 0, 4.45]); }));
      P('locator', 'sh', Cc, [6, -2, 10], [2, 27.5, 0], at(26, p => { tube(p, 'pebax#e9e4d6', -150, 0, .5, x => x > -9 ? 1.08 - .6 * smooth(x, -9, 0) : 1.08, { n: 420, seg: 18 }); tube(p, 'plastic#e9e4d6', -162, -148, .5, 2.6, { n: 6, seg: 24 }); p.ball('black', .42, [-13, 0, .9], { n: 10 }); p.ball('black', .42, [-142, 0, .9], { n: 10 }); }));
      P('carrier', 'del', B, [0, 5, 0], [-70, 13.5, 0], at(12, p => { tube(p, 'ptfe#f1f2f4', -136, -8, .42, .98, { n: 400, seg: 18 }); tube(p, 'plastic#f2c14e', -20, -6, 1.0, 1.1, { n: 30, seg: 22 }); }));
      P('dcap', 'del', B, [-14, 9, 0], [-150, 20, 0], at(12, p => { tube(p, 'plastic#e9edf2', -164, -134, .3, x => x > -139 ? 4.2 - (x + 139) * .6 : x < -159 ? 4.6 : 5.4, { n: 40, seg: 40 }); tube(p, 'plastic#f2c14e', -159, -153, 5.4, 5.8, { n: 4, seg: 40 }); p.decal(L.text('Radyssey 6 F', { px: 44, c: '#16324d' }), 17, [-145, 0, 5.55]); }));
      // the three things that stay
      P('anchor', 'imp', Cc, [16, 10, 8], [-2, 1.5, 0], at(0, p => { p.ext('nylon#cfa9e8', Kit.P2.rrect(10, 2, .9), 1, [-4, 0, 0], { b: .25 }); p.torus('nylon#cfa9e8', .45, .16, [-4, .9, 0], { ax: 'x' }); }));
      P('suture', 'imp', A, [0, -6, 0], [-60, 0.3, 0], at(0, p => { for (const z of [.17, -.17]) p.in([0, 0, z], null, () => IR.rod(p, 'nylon#8e5ab8', -170, -5, .13, { n: 420, seg: 6 })); }));
      P('collagen', 'imp', Cc, [4, -10, 8], [-22, 2.4, 0], at(0, p => { rod(p, 'ptfe#f3e2b8', -30, -14, (x, a) => (1.35 + .14 * Math.sin(x * 3.1 + a * .09) + .1 * Math.sin(x * 7.3 - a * .14)) * (1 - .25 * smooth(Math.abs(x + 22), 6, 8)), { n: 90, seg: 40 }); }));
      P('tamper', 'del', B, [-18, -13, 0], [-70, -.5, 0], at(-10, p => { tube(p, 'nylon#dfe8ef', -96, -34, .55, .95, { n: 260, seg: 18 }); tube(p, 'plastic#e9edf2', -100, -96, .55, 1.3, { n: 4, seg: 18 }); }));
      P('stop', 'del', B, [-30, -6, 0], [-118, 2.5, 0], at(0, p => { tube(p, 'acrylic#d9ecf7', -122, -116, .34, 1.4, { n: 8, seg: 24 }); }));
      P('mark', 'del', B, [-24, -9, 0], [-108, 1, 0], at(0, p => { tube(p, 'black', -109, -106, .3, .62, { n: 4, seg: 16 }); }));
      // ---------- by hand ----------
      P('hand', 'hand', A, [0, 14, 0], [-20, -20, 10], p => p.in([36, 2, 0], null, () => { for (const [x, z] of [[-9, 0], [9, 0]]) { p.pipe('pvc#7fa7d9', [[x, 3.6, z], [x - 3, 10, z], [x - 8, 20, z + 2], [x - 12, 30, z + 5]], 4.2, { n: 40, seg: 24 }); p.ball('pvc#7fa7d9', 3.7, [x, 3.6, z], { n: 20 }); } p.pipe('pvc#7fa7d9', [[-21, 33.6, 5], [-12, 35, 6], [-3, 33.6, 5]], 5, { n: 24, seg: 24 }); }));
      // ---------- the groin ----------
      // extruded outlines with many points, so that the fingers can dent them
      const edge = (y0, y1) => { const P = []; for (let i = 0; i <= 80; i++) P.push([-56 + 118 * i / 80, y0]); for (let i = 80; i >= 0; i--) P.push([-56 + 118 * i / 80, y1]); return P; };
      const slab = (id, mat, y0, y1, pin) => K.part(id, { sys: 'body', pin }, p => p.ext(mat, edge(y0, y1), 34, [0, 0, 0], { b: .2 }));
      slab('skin', 'skin', -2.2, 0, [44, 0, 6]); slab('fat', 'fat', -13.4, -2.25, [44, -8, 12]); slab('fascia', 'fascia', -14.5, -13.45, [40, -14, 14]);
      slab('under', 'muscle', -36.5, -29.2, [44, -34, 14]);
      const track = Kit.track([[-56, AY, 0], [-20, AY, 0], [20, AY, 0], [62, AY, 0]], { n: 200, up: [0, 1, 0] });
      const wall = (p, a, b, from, arc, n) => p.in([0, AY, 0], null, () => tube(p, 'artery', a, b, AR, R, { n, seg: 56, from, arc }));
      K.part('artery', { sys: 'body', pin: [30, AY + 6, 0] }, p => { wall(p, -56, -HOLE, 0, 360, 110); wall(p, -HOLE, HOLE, 17, 326, 8); wall(p, HOLE, 62, 0, 360, 120); p.put('artery', Kit.G.vessel(Kit.track([[-31, AY - 4, 0], [-38, AY - 7.6, 1], [-48, AY - 9, 2], [-56, AY - 9.4, 3]]), () => 2.4, () => .7, { n: 30, seg: 30 })); });
      K.part('lumen', { sys: 'body', cut: false, tag: false }, p => p.in([0, AY, 0], null, () => rod(p, 'contrast', -56, 62, AR - .12, { n: 160, seg: 36 })));
      K.part('lime', { sys: 'body', pin: [10, AY - 5, 0] }, p => p.in([0, AY, 0], null, () => { for (const [a, b, from, arc] of [[-14, -5, 150, 90], [3, 17, 140, 100], [4, 13, 325, 70]]) tube(p, 'calcium', a, b, x => AR - .9 * hill(x, (a + b) / 2, (b - a) / 2 + .5, .6), AR + .15, { n: 30, seg: 30, from, arc }); }));
      K.part('head', { sys: 'body', pin: [-10, -46, 0] }, p => { p.ball('cartilage', 22, [2, -59.4, 0], { n: 56 }); });
      K.part('clot', { sys: 'body', cut: false, pin: [0, AY + 7, 0] }, p => p.put('blooded', Kit.G.blob((t, f) => 1 + .18 * Math.sin(f * .09) * Math.sin(t * .11), { x: 3.4, y: 1.5, z: 3 }), [0, AY + R - .3, 0]));
      K.part('bleed', { sys: 'body', cut: false, pin: [-6, -12, 0] }, p => p.put('blooded', Kit.G.blob((t, f) => 1 + .1 * Math.sin(f * .035 + 1) * Math.sin(t * .05), { x: 8, y: 2.2, z: 6 }), [-6, -13, 0]));
      K.flow({ id: 'blood', name: 'Blood', color: '#ff5a4d', until: .1, r: .4, speed: 30, parts: [], paths: [[0, 0], [2.4, 0], [-2.4, 1], [1, -2.4], [-1, 2.4]].map(([y, z]) => ({ path: Array.from({ length: 31 }, (_, i) => [-54 + i * 3.8, AY + y, z]) })) });
    },
    monitor: { kind: 'xray', at: [-80, 22, 0], size: 200, dir: [0, 0, 1], up: [0, 1, 0], plain: true, iodine: .6, text: 'the set on the table' },
    use: {
      legs: 6, cut: 'half', floor: null, only: ['skin', 'fat', 'fascia', 'under', 'artery', 'lumen', 'lime', 'head', 'clot', 'bleed'], without: [], secs: [2.6, 4, 3.4, 3, 4, 3.4],
      set: [{ k: 'how', t: 'Close it with', v: 'device', list: [['device', 'Plug device'], ['hand', 'Pressure by hand']] }, { k: 'wall', t: 'The artery wall is', v: 'soft', list: [['soft', 'Healthy'], ['calc', 'Calcified']] }],
      view: { box: [[0, -14, 0], [72, 48, 10]], dir: [.06, .14, 1] }, look: [{ box: [[0, -18, 0], [86, 42, 10]], dir: [.08, .16, 1] }, null, null, { box: [[2, -18, 0], [44, 30, 8]], dir: [.05, .1, 1] }, null, { box: [[-4, -14, 0], [50, 36, 8]], dir: [.06, .14, 1] }, { box: [[0, -18, 0], [52, 32, 8]], dir: [.06, .14, 1] }],
      flow: (u, s) => u < .5 || u > 5.5 ? 'blood' : '',
      at(B_, u, s) {
        const q = state(u, s), T = way(), e = q.e, dev = q.dev, key = [u.toFixed(2), s.how, s.wall].join();
        const put = (id, y, tip, o = {}) => B_.thread(id, T, e + tip, Object.assign({ key, pre: (x, yy, z, out) => { out[0] = x; out[1] = yy - y; out[2] = z; } }, o));
        B_.away('lime', !q.calc);
        // sheaths and wire
        B_.away('psheath', q.ps < -200); if (q.ps >= -200) put('psheath', 62, q.ps);
        B_.away('wire', !dev || q.wire < -180); if (dev && q.wire >= -180) put('wire', 50, q.wire);
        const sheathOn = dev && u > 1.5 && q.inS > -110; B_.away(['isheath', 'ihub'], !sheathOn); if (sheathOn) { put('isheath', 38, q.inS); put('ihub', 38, q.inS, { rigid: -122 }); }
        const locOn = dev && u > 1.5 && u < 2.55; B_.away('locator', !locOn); if (locOn) put('locator', 26, q.loc);
        // the device
        const inDev = dev && u > 2.6 && u < 5.3; B_.away(['carrier', 'dcap'], !(inDev && u < 4.55)); if (inDev && u < 4.55) { const c = Math.min(q.aS, q.inS) + (u < 3.1 ? 0 : -30 * Bench.leg(u, 4, 4.5)) - 2; put('carrier', 12, c); put('dcap', 12, c, { rigid: -148 }); }
        // anchor: rides inside, then lies flat against the inside of the wall (tilted if it catches on lime)
        const an = dev && u > 2.6; B_.away('anchor', !an);
        if (an) {
          if (q.set < .001) put('anchor', 0, q.aS + 1);
          else {
            T.at(e + q.aS + 1, B_.tmp_ || (B_.tmp_ = new Array(12))); const f = B_.tmp_, k = q.set, x0 = f[0], y0 = f[1], a0 = Math.atan2(f[10], f[9]), home = [calcX(q), AY + AR - .55 - (q.calc ? 1.6 : 0)], a1 = -q.tilt * D, a = a0 + (a1 - a0) * k, cx = x0 + (home[0] - x0) * k, cy = y0 + (home[1] - y0) * k, sh = 1 - .72 * q.gone;
            B_.morph('anchor', (x, y, z, o) => { const lx = (x + 4) * (1 - .25 * q.gone), ly = y * sh; o[0] = cx + Math.cos(a) * lx - Math.sin(a) * ly; o[1] = cy + Math.sin(a) * lx + Math.cos(a) * ly; o[2] = z * sh; }, key);
          }
        }
        // collagen: inside the sheath, then left outside on the wall and pushed down
        const col = dev && u > 3.9; B_.away('collagen', !col);
        if (col) {
          const down = q.pullCol, t = q.tamp, sh = 1 - .7 * q.gone, len = 1 - .45 * t, thick = 1 + .75 * t, s0 = -(9 - 4.6 * t) - 4 * (1 - down);
          B_.morph('collagen', (x, y, z, o) => { const f = B_.tmp2_ || (B_.tmp2_ = new Array(12)); T.at(e + s0 + (x + 22) * len * (1 - .4 * q.gone), f); const v = y * thick * sh, w = z * thick * sh; o[0] = f[0] + f[3] * v + f[6] * w; o[1] = f[1] + f[4] * v + f[7] * w; o[2] = f[2] + f[5] * v + f[8] * w; }, key);
        }
        // suture: from the anchor back out of the groin, until it is cut below the skin
        const sut = dev && u > 2.6; B_.away('suture', !sut);
        if (sut) { const tip = q.aS - 3, far = q.cut > .5 ? 20 : 170; B_.morph('suture', (x, y, z, o) => { const f = B_.tmp3_ || (B_.tmp3_ = new Array(12)); T.at(e + tip + (x + 5) * far / 165, f); const k = 1 - .9 * q.gone, v = y * k, w = z * k; o[0] = f[0] + f[3] * v + f[6] * w; o[1] = f[1] + f[4] * v + f[7] * w; o[2] = f[2] + f[5] * v + f[8] * w; }, key); }
        const tp = dev && u > 4.45 && u < 5.3; B_.away(['tamper', 'stop', 'mark'], !tp);
        if (tp) { put('tamper', -10, -80 + 68 * Bench.leg(u, 4.5, 5) - 60 * Bench.leg(u, 5.12, 5.3)); put('stop', 0, -96 + 119 + 0, { rigid: -119 }); put('mark', 0, 34, { rigid: -108 }); }
        // pressure by hand
        const hd = !dev && u > .3 && u < 5.3; B_.away('hand', !hd);
        if (hd) { const lift = (1 - Bench.leg(u, .35, .8)) * 16 + Bench.leg(u, 4.9, 5.3) * 18, sink = 9 * q.press; B_.morph('hand', (x, y, z, o) => { o[0] = x - 36 + 2; o[1] = y - 2 - sink + lift; o[2] = z; }, key); }
        const squash = (x, y, z, o) => { const h = q.press * hill(x, 2, 22, .7), top = y - (AY - R); o[0] = x; o[1] = y > AY - R ? AY - R + top * (1 - .84 * h * (q.calc ? .55 : 1)) : y; o[2] = z; };
        B_.morph('artery', dev ? null : squash, q.press.toFixed(3) + s.wall); B_.morph('lime', dev ? null : squash, q.press.toFixed(3) + s.wall);
        for (const id of ['skin', 'fat', 'fascia']) B_.morph(id, dev ? null : (x, y, z, o) => { o[0] = x; o[1] = y - 8.5 * q.press * hill(x, 2, 24, .7) * (1 + y / 40); o[2] = z; }, q.press.toFixed(3));
        B_.away('clot', !(q.clot > .02)); if (q.clot > .02) B_.morph('clot', (x, y, z, o) => { const k = q.clot, cy = AY + R - .3; o[0] = x * (.3 + .7 * k); o[1] = cy + (y - cy) * k - 8.5 * 0 * q.press; o[2] = z * (.3 + .7 * k); }, q.clot.toFixed(3));
        B_.away('bleed', q.ooze < .02); if (q.ooze >= .02) B_.morph('bleed', (x, y, z, o) => { o[0] = -6 + (x + 6) * q.ooze * 2; o[1] = -13 + (y + 13) * q.ooze * 2; o[2] = z * q.ooze * 2; }, q.ooze.toFixed(3));
        B_.away('lumen', !(u < .35));
      },
      read(u, s) {
        const q = state(u, s), dev = q.dev, rows = [['Hole in the wall', '2.6 mm (6 F)'], ['Loss if left open', 'up to about 1.5 L/min', u < 1 ? 'warn' : '']];
        if (dev) {
          rows.push(['Stage', u < .5 ? 'check the artery' : u < 1.9 ? 'finding the depth' : u < 3.1 ? 'anchor out' : u < 4 ? 'anchor on the wall' : u < 5.05 ? 'collagen down' : u < 5.6 ? 'suture cut' : 'about 90 days later']);
          rows.push(['Anchor', u < 3.2 ? 'not yet set' : q.calc ? 'caught on lime, tilted' : 'flat against the wall', u < 3.2 ? '' : q.calc ? 'warn' : 'good']);
          rows.push(['Time to stop bleeding', 'about 1 minute']); rows.push(['Left in the body', u > 5.6 ? 'nearly all gone' : 'anchor, collagen, suture']);
        } else {
          rows.push(['Push on the artery', q.press > .7 ? 'closes the artery' : q.press > .2 ? 'flow under the fingers' : 'none']);
          rows.push(['Force needed at the artery', 'about 4 N, more at the skin']);
          rows.push(['Time by the rule', q.calc ? 'at least 18 min, often more' : '3 min × 6 F = 18 min']);
          rows.push(['Result', u < 4.8 ? 'keep pressing' : q.calc ? 'still oozing: press again' : 'dry, soft groin', u < 4.8 ? '' : q.calc ? 'warn' : 'good']);
        }
        return rows;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-80, 22, 0], size: 200, dir: [0, 0, 1], up: [0, 1, 0], plain: true, iodine: .6, text: 'the set on the table' },
      // the engine reads an ultrasound section from its far edge: so 'at' is the deep edge and v points back to the skin
      watch: u => u < .35 ? { kind: 'dsa', name: 'DSA', at: [-6, -22, 0], size: 70, dir: [0, 0, 1], up: [0, 1, 0], iodine: .8, text: 'contrast through the sheath: where is the hole?' } : { kind: 'us', name: 'Ultrasound', at: [0, -38, 0], u: [1, 0, 0], v: [0, 1, 0], wide: 42, depth: 38, mhz: 8, gain: -7, focus: .6, text: 'along the artery at the hole' },
    },
  };
  /** Where along the artery the anchor comes to rest. */
  function calcX(q) { return 1.2; }
})();
