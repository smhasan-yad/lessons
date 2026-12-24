// Embolisation particles: calibrated spheres, PVA flakes and radioactive spheres in a tree of arteries that narrows from 3 mm to 0.1 mm, and the closing of a tumour's supply.
// Facts the shapes follow:
//   PVA flakes clump and stop further back than their size says; calibrated spheres do not clump and go further out        [animal and review papers on PMC]
//   yttrium-90 spheres: resin 20 to 60 um, glass 20 to 30 um; about 50 Bq (resin) and 2500 Bq (glass) on each              [review on PMC]
//   flow that nearly stands is the end point; pushing on makes particles run back                                             [CIRSE style, course]
// Estimates: the drawn tree (two branches at every fork, each 0.615 as wide), packing of 60 %, the colours of the vials (one maker's code as remembered, not confirmed).
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, rod, smooth } = IR, A = [.05, .6], B = [.18, .75], C = [.32, .88], TAU = Math.PI * 2;
  const DIA = [3, 1.85, 1.13, .7, .43, .27, .165, .1], RR = [0, 0, 8, 14, 18.5, 22, 24.6, 26.6], G = DIA.length, FAN = 66 * D;
  // ---------- the tree: segment (g, j) ----------
  const rnd = Kit.rand(11), ENDS = [], MIDS = [], ROOT = [-16, 0, 0];
  const R_END = [0, 8, 14, 18.5, 22, 24.6, 26.6, 28.2];
  for (let g = 0; g < G; g++) { ENDS.push([]); MIDS.push([]); const n = 1 << g; for (let j = 0; j < n; j++) {
    let e; if (!g) e = [0, 0, 0]; else { const a = -FAN + 2 * FAN * (j + .5) / n + (rnd() - .5) * FAN * .5 / n, r = R_END[g] * (1 + (rnd() - .5) * .06); e = [r * Math.cos(a), r * Math.sin(a), 0]; }
    const s = g ? ENDS[g - 1][j >> 1] : ROOT, bow = (rnd() - .5) * .22, m = [(s[0] + e[0]) / 2 - (e[1] - s[1]) * bow, (s[1] + e[1]) / 2 + (e[0] - s[0]) * bow, 0]; ENDS[g].push(e); MIDS[g].push(m); } }
  const startOf = (g, j) => g ? ENDS[g - 1][j >> 1] : ROOT;
  const segPts = (g, j) => [startOf(g, j), MIDS[g][j], ENDS[g][j]];
  const segLen = (g, j) => { const [a, m, b] = segPts(g, j); return Math.hypot(m[0] - a[0], m[1] - a[1]) + Math.hypot(b[0] - m[0], b[1] - m[1]); };
  const TIP = [-5, 0, 0], SIDE = [[-10.5, 0, 0], [-9, -5, 0], [-5, -10, 0]];
  /** Point on a polyline, d along it. */
  const along = (P, d) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || i === P.length - 1) { const k = Math.min(1, d / (l || 1)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 0, (b[0] - a[0]) / (l || 1), (b[1] - a[1]) / (l || 1)]; } d -= l; } };
  const lenOf = P => P.reduce((s, p, i) => i ? s + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0);

  // ---------- particles ----------
  const KIND = { p200: { d: .2, mean: '100 to 300 µm' }, p400: { d: .4, mean: '300 to 500 µm' }, p600: { d: .6, mean: '500 to 700 µm' }, pva: { d: .4, mean: '355 to 500 µm' }, y90: { d: .032, mean: '20 to 60 µm' } };
  /** First generation that a particle of width d cannot enter. Flakes clump and stop one fork earlier. */
  const gate = id => { if (id === 'y90') return G; let k = 0; while (k < G && DIA[k] >= KIND[id].d) k++; return id === 'pva' ? k - 1 : k; };
  const N = 640, EXTRA = 70;
  const plans = {};
  const plan = id => {
    if (plans[id]) return plans[id];
    const k = gate(id), g = k - 1, nseg = 1 << g, d = KIND[id].d, draw = Math.max(d, .075), rr = Kit.rand(5), used = new Array(nseg).fill(0), out = [];
    const order = Array.from({ length: nseg }, (_, j) => j).sort(() => rr() - .5);
    for (let i = 0; i < N; i++) {
      const j = order[i % nseg], n = used[j]++, across = Math.max(1, Math.floor(.7 * Math.pow(DIA[g] / Math.max(d, .09), 2))), row = Math.floor(n / across);
      // the way from the catheter tip to the far end of the segment it is stopped in
      const path = [TIP, [0, 0, 0]]; for (let h = 1; h <= g; h++) { const jj = j >> (g - h); path.push(MIDS[h][jj], ENDS[h][jj]); }
      const total = lenOf(path), back = id === 'y90' ? rr() * .8 : row * draw * .92 + draw * .5, off = across > 1 ? (rr() - .5) * Math.max(0, DIA[g] - draw) * .8 : (rr() - .5) * Math.max(0, DIA[g] - draw) * .5, off2 = (rr() - .5) * Math.max(0, DIA[g] - draw) * .7;
      out.push({ path, to: Math.max(.3, total - back), total, off, off2, t: i / N, wob: rr() * TAU });
    }
    // those that run back past the tip
    for (let i = 0; i < EXTRA; i++) { const path = [TIP, SIDE[0], SIDE[1], SIDE[2]]; out.push({ path, to: lenOf(path) - i * draw * .5 - rr() * 1.5, total: lenOf(path), off: (rr() - .5) * .7, off2: (rr() - .5) * .6, t: 1.02 + .3 * i / EXTRA, wob: rr() * TAU }); }
    return plans[id] = { out, k, g, draw };
  };
  // ---------- numbers worked out from the drawn tree ----------
  const volume = (from, to) => { let v = 0; for (let g = from; g <= to; g++) for (let j = 0; j < (1 << g); j++) v += Math.PI * DIA[g] * DIA[g] / 4 * segLen(g, j) * (g ? 1 : .35); return v; };
  const ball = d => Math.PI / 6 * d * d * d;
  const numbers = id => { const k = gate(id), d = KIND[id].d, block = 1 << (k - 1), vol = id === 'y90' ? 0 : volume(k - 1, k - 1) + volume(Math.max(0, k - 3), k - 2) * .5, n = id === 'y90' ? 0 : Math.round(vol * .6 / ball(d) / 100) * 100; return { k, block, n, ml: Math.round(600 / ball(d) / 1000) * 1000, at: DIA[k - 1] }; };

  const state = (u, s) => {
    const leg = Bench.leg, id = s.kind === 'sphere' ? 'p' + s.size : s.kind === 'flake' ? 'pva' : 'y90';
    const on = s.stop === 'on';
    let P = .34 * leg(u, 1.6, 2.4) + .36 * leg(u, 2.6, 3.4) + .30 * leg(u, 3.5, 4); if (on) P += .34 * leg(u, 4.2, 5);
    const n = numbers(id), y = id === 'y90';
    const stasis = y ? .12 * P : Math.min(1, P), flow = 1 - .95 * Math.pow(Math.min(1, stasis), 1.6);
    return { u, id, P, n, y, on, flow, blush: y ? 1 - .1 * P : 1 - smooth(P, .05, .85), back: !y && P > 1.02 };
  };

  // ---------- the model ----------
  const T = { vial: [-34, -4, 0], syr: [6, -30, 0], samples: [-10, 24, 0] };
  MACHINES.beads = {
    id: 'beads', unit: 1, floor: -52, ao: .014, dot: .3, light: [-.5, .8, 1],
    view: { dir: [.08, .22, 1], open: [.2, .45, 1], laid: [.03, 1, .6], cut: [.05, .12, 1] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 6 },
    systems: [['part', 'Particles'], ['vial', 'Vial'], ['mix', 'Mixing and injecting'], ['body', 'Arteries and tumour'], ['cath', 'Microcatheter'], ['inuse', 'In the arteries']],
    build(K) {
      // ---------- samples, ten times life size ----------
      const R = Kit.rand(21);
      const heap = (id, at, r, n, mat, flake) => K.part(id, { sys: 'part', t: C, to: [(at[0] + 10) * .35, 9, 3], pin: [at[0], at[1] + 7.5, 0], look: [.15, .3, 1] }, p => {
        const pts = []; for (let i = 0, tries = 0; i < n && tries < 4000; tries++) { const a = [at[0] + (R() - .5) * 11, at[1] + (R() - .5) * 11, (R() - .5) * 4], rr = r[0] + (r[1] - r[0]) * R(); if (pts.some(q => Math.hypot(q[0] - a[0], q[1] - a[1], q[2] - a[2]) < (q[3] + rr) * (flake ? .7 : .98))) continue; pts.push([a[0], a[1], a[2], rr]); i++; }
        if (flake) for (const q of pts) p.put(mat, Kit.G.field(Kit.sdf.rough(Kit.sdf.egg([q[0], q[1], q[2]], [q[3] * (.7 + .7 * R()), q[3] * (.55 + .5 * R()), q[3] * (.4 + .4 * R())]), q[3] * .45, q[3] * 1.3), q[3] * .2));
        else for (const q of pts) p.ball(mat, q[3], [q[0], q[1], q[2]], { n: 14 }); });
      heap('s200', [-30, T.samples[1], 0], [.5, 1.5], 46, 'silicone#e8cf4a');
      heap('s400', [-14, T.samples[1], 0], [1.5, 2.5], 18, 'silicone#4f8fe0');
      heap('s600', [2, T.samples[1], 0], [2.5, 3.5], 9, 'silicone#d9534a');
      heap('flakes', [18, T.samples[1], 0], [1.5, 2.6], 16, 'plastic#eadfc4', true);
      heap('ysample', [32, T.samples[1], 0], [.1, .3], 140, 'gold');
      // ---------- vial of spheres in saline ----------
      const V = T.vial, va = (fn) => p => p.in(V, null, () => fn(p));
      K.part('glass', { sys: 'vial', t: B, to: [-6, 0, 4], pin: [V[0] - 7, V[1] + 6, 2], look: [-.3, .3, 1] }, va(p => p.lathe('acrylic#dff0f4', [[0, -17], [7, -17], [7.6, -16], [7.6, 5], [7, 7], [4.3, 9.5], [4.3, 11.5], [4.9, 12], [4.9, 14], [3.3, 14], [3.3, 9], [6.2, 6.3], [6.6, 4.8], [6.6, -15.2], [6, -16], [0, -16]], null, { ax: 'y', seg: 44 })));
      K.part('saline', { sys: 'vial', t: C, to: [-18, 0, 4], pin: [V[0], V[1] + 2, 0], look: [.1, .3, 1] }, va(p => p.lathe('saline', [[0, -15.9], [6, -15.9], [6.5, -15.1], [6.5, 3], [0, 3]], null, { ax: 'y', seg: 40 })));
      K.part('settled', { sys: 'vial', t: B, to: [-6, -10, 4], pin: [V[0], V[1] - 12, 6], look: [.1, .3, 1] }, va(p => { const r2 = Kit.rand(3); for (let i = 0; i < 620; i++) { const a = r2() * TAU, q = Math.sqrt(r2()) * 6, y = -15.4 + Math.pow(r2(), 1.5) * 7; p.ball('silicone#4f8fe0', .38 + .1 * r2(), [q * Math.cos(a), y, q * Math.sin(a)], { n: 6 }); } }));
      K.part('stopper', { sys: 'vial', t: A, to: [-6, 10, 4], pin: [V[0] + 3, V[1] + 13, 1], look: [.2, .35, 1] }, va(p => p.lathe('rubber#4b5258', [[0, 9], [3.25, 9], [3.25, 14], [4.8, 14], [4.8, 15.2], [0, 15.2]], null, { ax: 'y', seg: 32 })));
      K.part('crimp', { sys: 'vial', t: A, to: [-6, 17, 4], pin: [V[0] + 5, V[1] + 15, 1], look: [.2, .35, 1] }, va(p => p.lathe('alu#c9ced4', [[5, 11.4], [5.4, 11.6], [5.4, 15.8], [5, 16.2], [1.8, 16.2], [1.8, 15.3], [4.85, 15.3], [4.85, 12.1]], null, { ax: 'y', seg: 40 })));
      K.part('vlabel', { sys: 'vial', t: A, to: [-6, -1, 14], pin: [V[0], V[1] - 2, 8], look: [0, .2, 1] }, va(p => p.put('plastic#f4f4ee', Kit.G.vessel(Kit.track([[0, -6.5, 0], [0, 3.5, 0]]), () => 7.66, () => .08, { n: 4, seg: 40, from: 200, arc: 140 }))));
      // ---------- two syringes and a three-way tap ----------
      const S = T.syr, sa = fn => p => p.in(S, null, () => fn(p));
      const barrel = (p, dir, ri, len) => { const X = x => dir * x, t = (a, b, i, o) => tube(p, 'acrylic#e6f1f8', Math.min(X(a), X(b)), Math.max(X(a), X(b)), i, o, { n: 20, seg: 40 }); t(12, 17, 1, 2.1); t(17, 20, x => 1 + (ri - 1) * smooth(Math.abs(x), 17, 20), x => 2.1 + (ri + .9 - 2.1) * smooth(Math.abs(x), 17, 20)); t(20, 20 + len, ri, ri + .9); p.box('acrylic#e6f1f8', [1.6, 2 * ri + 9, 1.6 * ri], [X(20 + len + .8), 0, 0], { r: .6 }); };
      const piston = (p, dir, ri, len, at, col) => { const X = x => dir * x, a = 20 + at, b = 20 + len + 8; rod(p, 'rubber#2b2f34', Math.min(X(a), X(a + 4)), Math.max(X(a), X(a + 4)), ri - .03, { n: 6, seg: 36 }); for (const rot of [0, 90]) p.box('plastic#eef2f5', [b - a - 4, (ri - .5) * 2, .8], [X((a + 4 + b) / 2), 0, 0], { r: .25, rot: [rot, 0, 0] }); p.cyl('plastic' + col, ri + 2, 1.8, [X(b + .9), 0, 0], { ax: 'x', b: .6 }); };
      K.part('reservoir', { sys: 'mix', t: B, to: [-12, -2, 2], pin: [S[0] - 34, S[1] + 8, 0], look: [-.2, .3, 1] }, sa(p => barrel(p, -1, 7, 34)));
      K.part('rplunger', { sys: 'mix', t: A, to: [-22, -2, 2], pin: [S[0] - 56, S[1] + 4, 0], look: [-.3, .3, 1] }, sa(p => piston(p, -1, 7, 34, 20, '#d8dee4')));
      K.part('injector', { sys: 'mix', t: B, to: [12, -2, 2], pin: [S[0] + 30, S[1] + 5, 0], look: [.2, .3, 1] }, sa(p => barrel(p, 1, 3.6, 30)));
      K.part('iplunger', { sys: 'mix', t: A, to: [22, -2, 2], pin: [S[0] + 52, S[1] + 3, 0], look: [.3, .3, 1] }, sa(p => piston(p, 1, 3.6, 30, 16, '#4f8fe0')));
      K.part('mixture', { sys: 'mix', t: C, to: [0, -10, 4], pin: [S[0] - 30, S[1], 5], look: [.1, .25, 1] }, sa(p => { const r2 = Kit.rand(8); for (let i = 0; i < 460; i++) { const left = i < 330, ri = left ? 6.6 : 3.3, x = left ? -20 - r2() * 19.5 : 20 + r2() * 15.5, a = r2() * TAU, q = Math.sqrt(r2()) * ri; p.ball('silicone#4f8fe0', .3 + .1 * r2(), [x, q * Math.cos(a), q * Math.sin(a)], { n: 6 }); } }));
      K.part('tap', { sys: 'mix', t: C, to: [0, 8, 6], pin: [S[0], S[1] + 12, 3], look: [.1, .3, 1] }, sa(p => { IR.tap(p, [0, 0, 0], [0, 0, 0], { turn: 0 }); tube(p, 'acrylic#e4edf3', -12.4, -11, .9, 2.6); tube(p, 'acrylic#e4edf3', 11, 12.4, .9, 2.6); }));

      // ---------- the arteries ----------
      const vessels = (id, from, to, pin) => K.part(id, { sys: 'body', pin, t: [0, 1], to: [0, 0, 0] }, p => { for (let g = from; g <= to; g++) for (let j = 0; j < (1 << g); j++) p.put('artery', Kit.G.vessel(Kit.track(segPts(g, j)), () => DIA[g] / 2, () => .06 + .14 * DIA[g] / 3, { n: g < 2 ? 14 : g < 5 ? 8 : 5, seg: g < 2 ? 28 : g < 5 ? 14 : 8 })); });
      vessels('feeder', 0, 1, [-13, 1.8, 0]); vessels('branches', 2, 4, [15, 7, 0]); vessels('arterioles', 5, 7, [24, -13, 0]);
      K.part('side', { sys: 'body', pin: [-5, -10, 0] }, p => { p.put('artery', Kit.G.vessel(Kit.track(SIDE), () => .65, () => .14, { n: 16, seg: 20 })); });
      K.part('tumour', { sys: 'body', pin: [27, 22, -2] }, p => p.put('mucosa#b98a78', Kit.G.field(Kit.sdf.rough(Kit.sdf.egg([19.5, 0, -3.6], [12.5, 26, 2]), .7, 6), .55)));
      // microcatheter, tip at TIP
      K.part('mcath', { sys: 'cath', pin: [-14, .6, 0], cut: false }, p => { p.put('pebax#4f86cf', Kit.G.vessel(IR.line(-34, TIP[0] - .9), () => .325, () => .125, { n: 40, seg: 22 })); });
      K.part('mmark', { sys: 'cath', pin: [TIP[0], .7, 0], cut: false }, p => { tube(p, 'platinum', TIP[0] - .9, TIP[0] - .2, .33, .47, { n: 4, seg: 22 }); tube(p, 'pebax#dfe8f0', TIP[0] - .2, TIP[0], .33, .44, { n: 3, seg: 22 }); });

      // ---------- only while it is used ----------
      for (const id in KIND) K.part(id, { sys: 'inuse', pin: [4, 3, 0], cut: false }, p => { const P = plan(id); p.put(id === 'pva' ? 'plastic#eadfc4' : id === 'y90' ? 'gold' : 'silicone' + { p200: '#e8cf4a', p400: '#4f8fe0', p600: '#d9534a' }[id], Kit.G.swarm(P.out.length, Math.max(KIND[id].d / 2 * .98, .05), id === 'pva' ? { rough: .5 } : { fine: id === 'p600' ? 1 : 0 })); });
      const dye = (id, gs, pin) => K.part(id, { sys: 'inuse', tag: false, pin, cut: false }, p => { for (const g of gs) for (let j = 0; j < (1 << g); j++) p.put('contrast', Kit.G.rod(Kit.track(segPts(g, j)), () => DIA[g] / 2 * .93, { n: g < 2 ? 14 : 6, seg: g < 5 ? 10 : 6 })); });
      dye('dyeA', [0, 1, 2], [-10, 0, 0]); dye('dyeB', [3], [14, 0, 0]); dye('dyeC', [4], [18, 0, 0]); dye('dyeD', [5, 6, 7], [25, 0, 0]);
      K.part('blush', { sys: 'inuse', tag: false, pin: [26, 8, 0], cut: false }, p => p.put('contrast', Kit.G.swarm(420, .65, { seed: 4 })));
      K.part('dyeSide', { sys: 'inuse', tag: false, pin: [-6, -8, 0], cut: false }, p => p.put('contrast', Kit.G.rod(Kit.track(SIDE), () => .6, { n: 16, seg: 12 })));

      const paths = []; for (let j = 0; j < 128; j += 5) { const P = [ROOT, [0, 0, 0]]; for (let h = 1; h < G; h++) P.push(ENDS[h][j >> (G - 1 - h)]); paths.push(P); }
      K.flow({ id: 'all', name: 'Blood', color: '#ff7a63', until: -1, r: .09, speed: 12, parts: [], paths: paths.concat([SIDE]).map(p => ({ path: p })) });
    },
    monitor: { kind: 'xray', at: [-6, -4, 0], size: 100, plain: true, text: 'vial, syringes and particles on the table' },
    use: {
      legs: 5, cut: 'half', floor: null, only: ['feeder', 'branches', 'arterioles', 'side', 'tumour', 'mcath', 'mmark', 'p200', 'p400', 'p600', 'pva', 'y90', 'dyeA', 'dyeB', 'dyeC', 'dyeD', 'blush', 'dyeSide'],
      without: ['s200', 's400', 's600', 'flakes', 'ysample', 'glass', 'saline', 'settled', 'stopper', 'crimp', 'vlabel', 'reservoir', 'rplunger', 'injector', 'iplunger', 'mixture', 'tap'], secs: [2.4, 4, 4, 4, 4],
      set: [{ k: 'kind', t: 'The particles are', v: 'sphere', list: [['sphere', 'calibrated spheres'], ['flake', 'PVA flakes'], ['y90', 'yttrium-90 spheres']] }, { k: 'size', t: 'Size of the calibrated spheres', v: '400', list: [['200', '100–300 µm'], ['400', '300–500 µm'], ['600', '500–700 µm']] }, { k: 'stop', t: 'When the flow nearly stands', v: 'stop', list: [['stop', 'stop'], ['on', 'keep pushing']] }],
      view: { box: [[7, 0, 0], [52, 56, 8]], dir: [.02, .03, 1] },
      look: [null, { box: [[2, 0, 0], [30, 24, 4]], dir: [.03, .05, 1] }, { box: [[15, 5, 0], [28, 24, 4]], dir: [.03, .05, 1] }, { box: [[21, 8, 0], [13, 11, 3]], dir: [.02, .03, 1] }, null, { box: [[-2, -3, 0], [30, 22, 4]], dir: [.02, .04, 1] }],
      flow: (u, s) => state(u, s).flow > .25 ? 'all' : '',
      at(Bn, u, s) {
        const q = state(u, s), run = u < .25 || (u > 3.85 && u < 4.15) || u > 4.9;
        for (const id in KIND) Bn.away(id, id !== q.id || q.P < .002);
        const Pl = plan(q.id);
        if (q.P >= .002) Bn.scatter(q.id, Pl.out.length, (i, o) => {
          const a = Pl.out[i], lead = (q.P - a.t * (i < N ? .96 : 1)) * 9;
          if (lead <= 0) { o[0] = o[1] = o[2] = 0; o[3] = 0; return; }
          const d = Math.min(a.to, lead * a.total), p = along(a.path, Math.max(0, d)), sway = d < a.to ? Math.sin(a.wob + d) * .5 : 1;
          o[0] = p[0] - p[4] * a.off * sway; o[1] = p[1] + p[3] * a.off * sway; o[2] = a.off2 * sway; o[3] = 1;
        }, q.id + q.P.toFixed(3));
        // where contrast still goes
        const g = q.n.k - 1, shut = q.y ? 0 : q.P, gone = [shut > .97 && g <= 2, shut > .85 && g <= 3, shut > .7 && g <= 4, shut > .45];
        ['dyeA', 'dyeB', 'dyeC', 'dyeD'].forEach((id, i) => Bn.away(id, !run || gone[i]));
        Bn.away('dyeSide', !run); Bn.away('blush', !run || q.blush < .03);
        if (run && q.blush >= .03) Bn.scatter('blush', 420, (i, o) => { const r = ((i * .61803) % 1), a = -FAN + 2 * FAN * ((i * .7548) % 1), rr = 24.5 + 6.5 * r; o[0] = rr * Math.cos(a); o[1] = rr * Math.sin(a); o[2] = ((i * .5698) % 1 - .5) * 1.4; o[3] = r < q.blush ? .5 + .5 * ((i * .2887) % 1) : 0; }, q.blush.toFixed(2));
      },
      read(u, s) {
        const q = state(u, s), n = q.n, L_ = [['Particle width', KIND[q.id].mean]];
        L_.push(['They stop where the artery is', q.y ? 'under 0.1 mm' : `about ${n.at >= 1 ? n.at.toFixed(1) : n.at.toFixed(2)} mm`]);
        L_.push(['Flow into the tumour', `${Math.round(q.flow * 100)} %`, q.flow > .25 ? '' : 'good']);
        L_.push(q.y ? ['Aim', 'radiation, not stasis'] : ['Gates to close in this tree', `${n.block}`]);
        if (!q.y) L_.push(['Spheres to fill this tree', n.n.toLocaleString('en-GB')]);
        L_.push(['In 1 ml of settled spheres', q.y ? 'millions' : n.ml.toLocaleString('en-GB')]);
        if (q.back) L_.push(['Running back', 'into the healthy branch', 'warn']);
        return L_;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-6, -4, 0], size: 100, plain: true, text: 'vial, syringes and particles on the table' },
      watch: u => (u < .25 || (u > 3.85 && u < 4.15) || u > 4.9) ? { kind: 'dsa', name: 'DSA', at: [11, 0, 0], size: 62, iodine: 1.4, text: u < 1 ? 'the tumour takes up contrast' : 'control run' } : { kind: 'xray', name: 'Fluoroscopy', at: [11, 0, 0], size: 62, plain: false, gain: .9, text: 'the spheres themselves cannot be seen' },
    },
  };
})();
