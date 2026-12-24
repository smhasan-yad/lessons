// Four shaped 5 F angiographic catheters, a piece of catheter wall taken apart, and their use: a flush picture of the aorta, then hooking one of its branches. Millimetres.
// Facts the shapes follow (sources in catheters.words.js; no maker's drawing was used):
//   5 F = 1.67 mm outside, takes a 0.035 in (0.89 mm) wire      pigtail with side holes, sent in and out over a wire, a peel-away straightener flattens the curl (Cook instructions)
//   one maker's 5 F pigtail: 19 mL/s at 1200 psi, Pebax/nylon with double wire braid (Medtronic)      do not heat or reshape the curve (Cook)
// The curve sizes, the inside width, the aorta and its branches and the injection rates for single branches are round teaching values.
// A curve is described as lengths and turns. A wire inside takes the turns away; where the wire is pulled back they return.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, smooth } = IR, TAU = Math.PI * 2, RO = .835, RI = .55;
  // ---------- the shapes: [length, degrees turned] from the straight shaft to the tip; a positive turn is to the left of the way ahead ----------
  const SHAPE = {
    pigtail: { name: 'Pigtail', seg: [[5, 18], [4, 0], [27, -345]], c: '#c8553d', looks: 'curled back on itself' },
    cobra: { name: 'Cobra', seg: [[11, 28], [9, 0], [19, -128], [7, 0]], c: '#3f7fc1', looks: 'out to the side' },
    simmons: { name: 'Simmons (reverse curve)', seg: [[7, 16], [8, 0], [27, -192], [13, 0], [5, 24]], c: '#3d9a63', looks: 'back and down' },
    vertebral: { name: 'Angled (vertebral)', seg: [[6, -45], [8, 0]], c: '#8a62b0', looks: 'up and to the side' },
  };
  for (const k in SHAPE) { const h = SHAPE[k]; h.len = h.seg.reduce((a, q) => a + q[0], 0); }
  /** Points of a curve, about 0.6 mm apart: from P, heading a (degrees), curve sh, gain(l) = how much of each turn is left at length l, side -1 mirrors. */
  const curve = (sh, P, a, gain, side = 1) => { const pts = [[P[0], P[1], P[2] || 0]]; let x = P[0], y = P[1], h = a * D, l = 0; for (const [len, deg] of sh.seg) { const n = Math.ceil(len / .6), dl = len / n; for (let i = 0; i < n; i++) { const t = side * deg * D / n * (gain ? gain(l + dl / 2) : 1); h += t / 2; x += Math.cos(h) * dl; y += Math.sin(h) * dl; h += t / 2; l += dl; pts.push([x, y, P[2] || 0]); } } return { pts, x, y, a: h / D }; };

  // ---------- the catheters on the table ----------
  const ROW = { pigtail: 62, cobra: 34, simmons: 4, vertebral: -26 }, X0 = -46, HUB = -150;
  const way = id => { const c = curve(SHAPE[id], [X0, ROW[id], 0], 0); return { T: Kit.track([[HUB, ROW[id], 0], [(HUB + X0) / 2, ROW[id], 0], ...c.pts.filter((_, i) => i % 3 === 0 || i === c.pts.length - 1)], { n: 320, up: [0, 1, 0] }), c }; };
  const along = (T, a, b) => { const q = new Array(12), pts = []; const n = Math.max(6, Math.ceil((b - a) / 1.2)); for (let i = 0; i <= n; i++) { T.at(a + (b - a) * i / n, q); pts.push([q[0], q[1], q[2]]); } return Kit.track(pts, { n: n * 2 }); };
  const hollow = (p, mat, T, ro, n = 260) => p.put(mat, Kit.G.vessel(T, () => RI, () => ro - RI, { n, seg: 20 }));

  // ---------- the aorta, head up (+y), the branches drawn flat in one plane ----------
  const AR = 10;
  const BR = {
    coeliac: { name: 'coeliac trunk', o: [9, 52], a: -12, r: 3.4, rate: '5 to 6 mL/s, 30 mL', pts: [[0, 55, 0], [9, 53.4, 0], [17, 51.4, 0], [27, 50, 0], [38, 50.5, 0]] },
    sma: { name: 'superior mesenteric artery', o: [9, 30], a: -42, r: 3.3, rate: '5 to 6 mL/s, 25 mL', pts: [[0, 36, 0], [9, 29, 0], [16, 22, 0], [20.5, 13, 0], [22, 2, 0]] },
    renal: { name: 'renal artery', o: [-9, 14], a: 190, r: 2.8, rate: '4 to 5 mL/s, 10 to 15 mL', pts: [[0, 15.6, 0], [-9, 14, 0], [-18, 12.4, 0], [-28, 10, 0], [-39, 9, 0]] },
  };
  const FIT = { cobra: { renal: 1, sma: .8, coeliac: .5 }, simmons: { coeliac: 1, sma: 1, renal: .35 }, vertebral: { renal: .6, sma: 0, coeliac: 0 }, pigtail: {} };
  let KIT_;
  const made = () => {
    if (KIT_) return KIT_;
    const t = Kit.tree([{ way: [[0, -96, 0], [0, -40, 0], [0, 20, 0], [0, 60, 0], [0, 112, 0]], r: AR, wall: 1.7 }, ...Object.values(BR).map(b => ({ way: b.pts, r: b.r, wall: 1.4, from: 1 }))], { wall: 1.6, blend: 3 });
    return KIT_ = { wall: Kit.G.field(t.wall, .75), lumen: Kit.G.field(t.lumen, 1.3) };
  };

  // ---------- the moment u with the settings s ----------
  /** The catheter in the body: its way, where its tip is on it, and the wire. */
  const state = (u, s) => {
    const k = Bench.leg, second = u >= 1.5, id = second ? s.shape : 'pigtail', sh = SHAPE[id], tg = BR[s.target], side = !second || tg.o[0] > 0 ? 1 : -1;
    const fit = second ? FIT[id][s.target] || 0 : 0;
    // how far down the distal part the wire reaches: 0 = no wire in the curve, 1 = the whole curve held straight
    const wireIn = u < 1.5 ? k(u, .7, 1.25) : u < 2.3 ? 1 : 1 - k(u, 2.45, 3);
    // where the straight shaft ends
    const HI = [second && id === 'simmons' ? -side * 4 : 0, 74];
    const full = curve(sh, [0, 0], 90, null, side), deep = fit ? 2 + 4.5 * fit : -3.5, end = [tg.o[0] + Math.cos(tg.a * D) * deep, tg.o[1] + Math.sin(tg.a * D) * deep];
    const Q1 = [Math.max(-8, Math.min(8, end[0] - full.x)), end[1] - full.y];
    let Q;
    if (u < 1.5) { const h = [0, 62 - sh.len * .3]; Q = [0, h[1] - 120 * k(u, 1.3, 1.5)]; }
    else if (u < 2.3) Q = [0, -46 + (HI[1] + 46) * k(u, 1.7, 2.3)];
    else { const p = k(u, 3.1, 4); Q = [HI[0] + (Q1[0] - HI[0]) * p, HI[1] + (Q1[1] - HI[1]) * p]; if (id === 'simmons' && u < 4) Q[1] = HI[1] + (Q1[1] - HI[1]) * p; }
    const gain = wireIn > .001 ? l => 1 - smooth(wireIn * (sh.len + 8) - l, 0, 8) : null;
    // the shaft: up the middle of the aorta from below, then leaning to where the curve begins
    const lead = [[0, -330, 0], [0, -270, 0], [0, -210, 0], [0, -150, 0], [0, Math.min(-90, Q[1] - 75), 0], [0, Q[1] - 46, 0], [Q[0] * .35, Q[1] - 26, 0], [Q[0] * .85, Q[1] - 10, 0]];
    const c = curve(sh, Q, 90, gain, side);
    const catheterPts = [...lead, ...c.pts.filter((_, i) => i % 3 === 0 || i === c.pts.length - 1)];
    const lenCath = Kit.track(catheterPts, { n: 500, up: [0, 0, 1] }).len;
    // beyond the tip the wire goes on: straight up the aorta, or into the branch
    const into = k(u, 5, 5.9), ext = [];
    if (u >= 4.9 && fit) { const b = tg.pts.slice(2); for (const p of b) ext.push(p); const z = tg.pts[tg.pts.length - 1]; ext.push([z[0] + (z[0] - tg.pts[3][0]), z[1] + (z[1] - tg.pts[3][1]), 0]); }
    else for (let i = 1; i <= 4; i++) ext.push([c.x + Math.cos(c.a * D) * 14 * i, c.y + Math.sin(c.a * D) * 14 * i, 0]);
    const T = Kit.track([...catheterPts, ...ext], { n: 700, up: [0, 0, 1] });
    // where the wire tip is, from the catheter tip
    let w;
    if (u < 1.5) w = -sh.len - 25 + (sh.len + 70) * k(u, .25, 1.25);
    else if (u < 3) w = 16 - (sh.len + 36) * k(u, 2.45, 3);
    else w = u < 5 ? -sh.len - 26 : -sh.len - 26 + (sh.len + 26 + (fit ? 30 : -10)) * into;
    const key = [u.toFixed(2), id, s.target].join();
    return { u, id, sh, tg, side, fit, T, lenCath, w: lenCath + w, wireIn, Q, c, key, second };
  };

  const BENCH = [], RUN = ['rcath', 'rtip', 'rhub', 'rwire'];
  MACHINES.catheters = {
    id: 'catheters', unit: 1, floor: -76, ao: .016, dot: .3,
   view: { dir: [.14, .28, 1], open: [.18, .3, 1], laid: [.02, 1, .55], cut: [.1, .25, 1], fill: .9, list: ['pighub', 'pigtip', 'cobhub', 'simtip', 'verhub', 'jacket', 'wallwire'], list2: ['pighub', 'pigtip', 'cobhub', 'simtip', 'verhub', 'jacket', 'wallwire'] },
    cut: { a: [0, 0, 1], b: [0, 1, 0], at: [-80, 0, 0], range: 8 },
    systems: [['pig', 'Pigtail'], ['cob', 'Cobra'], ['sim', 'Simmons'], ['ver', 'Angled'], ['wall', 'Catheter wall, enlarged'], ['body', 'Aorta'], ['run', 'Catheter in the aorta']],
    build(K) {
      const q = new Array(12);
      const NAMES = { pigtail: ['pig', 'pigtip', 'pighub'], cobra: ['cob', 'cobtip', 'cobhub'], simmons: ['sim', 'simtip', 'simhub'], vertebral: ['ver', 'vertip', 'verhub'] };
      for (const [id, [body, tip, hub]] of Object.entries(NAMES)) {
        const { T } = way(id), sh = SHAPE[id], y = ROW[id], sys = NAMES[id][0]; BENCH.push(body, tip, hub);
        K.part(body, { sys, cut: false, t: [.1, .6], to: [0, 0, 0], pin: [-100, y + 1.4, 0], look: [.15, .3, 1] }, p => hollow(p, 'pebax' + sh.c, along(T, 8, T.len - 7), RO));
        K.part(tip, { sys, cut: false, t: [.3, .85], to: [12, 0, 0], pin: [sh === SHAPE.simmons ? X0 + 8 : X0 + 14, y + 6, 0], look: [.15, .3, 1] }, p => { const S = along(T, T.len - 7, T.len); p.put('pebax#e8e4da', Kit.G.vessel(S, () => RI, s => RO - RI - .13 * smooth(s, .6, 1), { n: 40, seg: 20 })); });
        K.part(hub, { sys, cut: false, t: [.1, .7], to: [-16, 0, 0], pin: [HUB - 8, y + 5, 0], look: [-.2, .3, 1] }, p => p.in([HUB, y, 0], null, () => {
          tube(p, 'rubber' + sh.c, -2, 12, RI, x => 1.7 - .8 * smooth(x, -2, 12), { n: 24, seg: 24 }); IR.luerF(p, [-2, 0, 0], [0, 180, 0], { mat: 'plastic' + sh.c });
          p.decal(L.text('5 F', { px: 44, c: '#ffffff' }), 5, [-6, 0, 3.8]);
        }));
      }
      // side holes of the pigtail
      K.part('holes', { sys: 'pig', cut: false, t: [.4, .9], to: [6, 8, 6], pin: [X0 + 12, ROW.pigtail + 12, 1], look: [0, .2, 1] }, p => { const { T } = way('pigtail'); for (let i = 0; i < 6; i++) { T.at(T.len - 9 - i * 3.6, q); for (const z of [1, -1]) p.ball('black', .3, [q[0], q[1], q[2] + z * (RO - .14)], { n: 8 }); } });
      // peel-away straightener, resting on the shaft before the curl
      K.part('straight', { sys: 'pig', cut: false, t: [.2, .8], to: [0, 12, 0], pin: [-70, ROW.pigtail + 2.4, 0], look: [.15, .3, 1] }, p => p.in([0, ROW.pigtail, 0], null, () => { tube(p, 'nylon#f3d9a0', -82, -62, .95, x => 1.25 + (x < -76 ? .8 : 0), { n: 30, seg: 24 }); }));
      // ---------- a piece of wall, 8 times across ----------
      const W = -55, E = (id, t, to, pin, fn) => K.part(id, { sys: 'wall', t, to, pin, look: [-.2, .35, 1] }, p => p.in([0, W, 0], null, () => fn(p)));
      E('liner', [.05, .7], [34, 0, 0], [-32, W + 4.6, 1], p => tube(p, 'ptfe#f4f1e8', -125, -28, 4.4, 4.95, { n: 40, seg: 56 }));
      E('braid', [.15, .8], [0, -4, 0], [-62, W + 5.6, 2], p => { for (const dir of [1, -1]) for (let k = 0; k < 8; k++) { const pts = []; for (let i = 0; i <= 90; i++) { const x = -124 + i * .82, a = k / 8 * TAU + dir * x * .23, r = 5.24 + dir * .1; pts.push([x, r * Math.cos(a), r * Math.sin(a)]); } p.pipe('steel', pts, .22, { n: 180, seg: 8 }); } });
      E('jacket', [.25, .9], [-34, 0, 0], [-108, W + 6.6, 1], p => tube(p, 'pebax#c8553d', -125, -74, 5.6, 6.7, { n: 30, seg: 64 }));
      E('wallwire', [.35, 1], [66, 0, 0], [-20, W + 3.4, 1], p => IR.rod(p, 'steel#c5ccd3', -128, -14, 3.55, { n: 20, seg: 30 }));

      // ---------- only while it is used ----------
      const b = made();
      K.part('aorta', { sys: 'body', pin: [13, 70, 0] }, p => p.put('artery', b.wall));
      K.part('flush', { sys: 'body', cut: false, tag: false }, p => p.put('contrast', b.lumen));
      for (const [k, v] of Object.entries(BR)) K.part('dye_' + k, { sys: 'body', cut: false, tag: false }, p => p.put('contrast', Kit.G.rod(Kit.track(v.pts.slice(1)), v.r - .1, { n: 50, seg: 20 })));
      // the catheter is built straight, tip at x = 0, and threaded on its curve
      K.part('rcath', { sys: 'run', cut: false, pin: [-90, 1, 0] }, p => tube(p, 'pebax#3d9a63', -330, -7, RI, RO, { n: 420, seg: 18 }));
      K.part('rtip', { sys: 'run', cut: false, pin: [-3, 1, 0] }, p => tube(p, 'platinum#ddd8cc', -7, 0, RI, x => RO - .13 * smooth(x, -3, 0), { n: 30, seg: 18 }));
      K.part('rholes', { sys: 'run', cut: false, tag: false, twin: 'holes' }, p => { for (let i = 0; i < 6; i++) for (const z of [1, -1]) p.ball('black', .3, [-9 - i * 3.6, 0, z * (RO - .14)], { n: 8 }); });
      K.part('rhub', { sys: 'run', cut: false, pin: [-340, 4, 0] }, p => { tube(p, 'rubber#3d9a63', -332, -318, RI, x => 1.7 - .8 * smooth(x, -332, -318), { n: 16, seg: 20 }); IR.luerF(p, [-332, 0, 0], [0, 180, 0], { mat: 'plastic#3d9a63' }); });
      K.part('rwire', { sys: 'run', cut: false, pin: [-40, 0, 0] }, p => { IR.rod(p, 'steel#59a37a', -420, -30, .44, { n: 340, seg: 10 }); IR.rod(p, 'wirex#d6dde2', -30, 0, .445, { n: 60, seg: 10 }); p.ball('steel', .445, [0, 0, 0], { n: 8 }); });
    },
    monitor: { kind: 'xray', at: [-75, 10, 0], size: 200, dir: [0, 0, 1], up: [0, 1, 0], plain: true, iodine: .6, text: 'the catheters on the table' },
    use: {
      legs: 6, cut: 'half', floor: null, only: ['aorta', 'flush', 'dye_coeliac', 'dye_sma', 'dye_renal', ...RUN, 'rholes'], without: ['pig', 'pigtip', 'pighub', 'cob', 'cobtip', 'cobhub', 'sim', 'simtip', 'simhub', 'ver', 'vertip', 'verhub', 'holes', 'straight', 'liner', 'braid', 'jacket', 'wallwire'], secs: [3, 3.4, 3, 3, 3.4, 3],
      set: [{ k: 'shape', t: 'Second catheter', v: 'simmons', list: [['cobra', 'Cobra'], ['simmons', 'Simmons'], ['vertebral', 'Angled']] }, { k: 'target', t: 'Branch wanted', v: 'sma', list: [['coeliac', 'Coeliac'], ['sma', 'Mesenteric'], ['renal', 'Renal']] }],
      view: { box: [[10, 38, 0], [104, 102, 10]], dir: [.05, .08, 1] },
      flow: () => '',
      at(B_, u, s) {
        const q = state(u, s);
        const flushing = u < .22, puff = u > 4.35 && u < 4.95;
        B_.away('flush', !flushing); for (const k in BR) B_.away('dye_' + k, !(puff && k === s.target && q.fit));
        B_.tint(['rcath', 'rhub'], q.id === 'simmons' ? null : q.sh.c, .9);
        // the catheter and its parts share one way; the hub rides at the far end
        B_.thread(['rcath', 'rtip'], q.T, q.lenCath, { key: q.key }); B_.thread('rhub', q.T, q.lenCath, { key: q.key });
        B_.away('rholes', q.id !== 'pigtail'); if (q.id === 'pigtail') B_.thread('rholes', q.T, q.lenCath, { key: q.key });
        B_.thread('rwire', q.T, q.w, { key: q.key });
      },
      read(u, s) {
        const q = state(u, s), heading = q.wireIn > .7 ? 'straight, held by the wire' : q.wireIn > .1 ? 'coming back to shape' : q.sh.looks;
        const hooked = u >= 3.9 && q.fit >= .75 ? 'yes' : u >= 3.9 && q.fit > 0 ? 'only just' : u >= 3.9 ? 'no' : 'not yet';
        const rows = [['Catheter', q.sh.name], ['The tip looks', heading], ['Outside width', '1.67 mm (5 F)']];
        rows.push(q.second ? ['In the branch', hooked, u < 3.9 ? '' : q.fit >= .75 ? 'good' : 'warn'] : ['Side holes', '12 in this model']);
        rows.push(q.second ? ['Usual injection here', q.tg.rate] : ['Flush run', '15 to 20 mL/s']);
        rows.push(q.second ? ['Pushed by hand or pump', 'one end hole: it can jet'] : ['Rated, one maker', '19 mL/s at 1200 psi']);
        return rows;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-75, 10, 0], size: 200, dir: [0, 0, 1], up: [0, 1, 0], plain: true, iodine: .6, text: 'the catheters on the table' },
      watch: u => u < .22 || u > 4.35 && u < 4.95 ? { kind: 'dsa', name: 'DSA', at: [0, 36, 0], size: 112, dir: [0, 0, 1], up: [0, 1, 0], iodine: .8, text: u < 1 ? 'flush run through the pigtail' : 'a small puff of contrast' } : { kind: 'xray', name: 'Fluoroscopy', at: [0, 36, 0], size: 112, dir: [0, 0, 1], up: [0, 1, 0], plain: false, gain: .7, iodine: .9, text: 'drawn flat, head at the top' },
    },
  };
})();
