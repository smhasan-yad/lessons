// The way into blocked bile ducts: liver, duct tree with a narrowing, fine needle, wire, introducer, internal-external drain or metal stent.
// Facts the shapes follow (teaching anatomy, not a measured specimen):
//   common bile duct normally up to about 6 to 7 mm wide; right and left hepatic ducts join at the hilum
//   ultrasound-guided puncture with a 22 G Chiba needle, 0.018 inch wire, exchange through a coaxial introducer, then a working wire across the narrowing into the duodenum (open article, 2026)
//   biliary drain 8 to 10 F with side holes above and below the narrowing and a locking loop in the duodenum; self-expanding metal stents about 8 to 10 mm (general practice)
// Frontal view: patient's right is -x, +y head. Everything that the section shows lies at z = 0.
(function () {
  'use strict';
  const { D, label: L } = Kit, { rod, tube } = IR, O = ORGAN, A = [.05, .6], B = [.18, .75], C_ = [.32, .88];
  const C = [-20, -5, 0];
  // [from, to, radius] of the lumen
  const SEG = [
    [C, [-38, 3, 0], 5], [[-38, 3, 0], [-56, 4, 0], 4.4], [[-56, 4, 0], [-80, 0, 0], 3.4], [[-80, 0, 0], [-104, -12, 0], 2.2], [[-56, 4, 0], [-76, 28, 0], 3], [[-76, 28, 0], [-96, 42, 0], 1.9], [[-56, 4, 0], [-72, -22, 0], 2.8], [[-72, -22, 0], [-90, -36, 0], 1.7], [[-76, 28, 0], [-72, 46, 0], 1.6], [[-80, 0, 0], [-102, 10, 0], 1.7],
    [C, [-4, 8, 0], 4.8], [[-4, 8, 0], [14, 19, 0], 4.2], [[14, 19, 0], [30, 36, 0], 3], [[30, 36, 0], [46, 46, 0], 1.9], [[14, 19, 0], [36, 14, 0], 2.8], [[36, 14, 0], [58, 12, 0], 1.7], [[30, 36, 0], [30, 50, 0], 1.6],
    [C, [-18, -22, 0], 5.8],
  ];
  const LOW = [[[-18, -22, 0], [-18, -31, 0], 2.6], [[-18, -31, 0], [-19, -42, 0], .9], [[-19, -42, 0], [-20, -56, 0], 2.6], [[-20, -56, 0], [-25, -73, 0], 2.8], [[-25, -73, 0], [-37, -90, 0], 2.4]];
  const DUO = [[-62, -56, 0], [-55, -74, 0], [-46, -92, 0], [-30, -104, 0], [-6, -108, 0], [20, -102, 0]];
  const LOOP = []; for (let i = 0; i <= 10; i++) { const a = (i * 29) * D; LOOP.push([-42 + 7.5 * Math.sin(a) * -1, -97 - 7.5 * (1 - Math.cos(a)) * -.2 - 7.5 * Math.sin(a) * .2 + 7.5 * (Math.cos(a) - 1), 0]); }
  const DOWN = [C, [-18, -22, 0], [-18.5, -36, 0], [-20, -56, 0], [-25, -73, 0], [-37, -90, 0], [-42, -97, 0]];
  const SIDES = {
    right: { entry: [-148, -20, 0], aim: [-80, 0, 0], on: [[-56, 4, 0], [-38, 3, 0]] },
    left: { entry: [33, 107, 0], aim: [30, 36, 0], on: [[14, 19, 0], [-4, 8, 0]] },
  };
  let TR = null;
  const ways = () => TR || (TR = Object.fromEntries(Object.entries(SIDES).map(([k, s]) => {
    const pts = [s.entry, s.entry.map((v, i) => (v + s.aim[i]) / 2), s.aim, ...s.on, ...DOWN];
    const T = Kit.track(pts.concat(LOOP.slice(1))), f = new Array(12), near = p => { let best = 1e9, at = 0; for (let t = 0; t <= T.len; t += 1) { T.at(t, f); const d = Math.hypot(f[0] - p[0], f[1] - p[1]); if (d < best) { best = d; at = t; } } return at; };
    return [k, { T, aim: near(s.aim), above: near([-18, -24, 0]), stric: near([-18.5, -36, 0]), bowel: near([-42, -97, 0]), end: T.len }];
  })));
  let W = null;
  const anatomy = () => {
    if (W) return W; const S = Kit.sdf, G = Kit.G;
    const way = ([a, b, r], k = 0) => S.way(Kit.track([a, b]), r + k);
    const tree = k => S.or(1.6, ...SEG.map(q => way(q, k))), low = k => S.or(.6, ...LOW.map(q => way(q, k)));
    const lumen = S.or(1, tree(0), low(0)), outer = S.or(1, tree(1.2), low(1.6));
    const bowel = k => S.way(Kit.track(DUO), 10 + k);
    const liver0 = S.and(5, S.or(14, S.egg([-66, 6, 0], [68, 58, 40]), S.egg([8, 26, 0], [62, 32, 26])), S.box([-32, 8, 0], [104, 60, 34], 8));
    const gall = S.egg([-52, -46, 6], [14, 24, 13]);
    W = {
      liver: G.field(S.cut(0, liver0, S.grow(tree(1.2), .1), S.grow(gall, .3)), 1.9),
      wall: G.field(S.cut(0, outer, lumen, S.grow(bowel(-1.4), 0)), 1.15),
      bile: G.field(S.grow(lumen, -.12), 1.3), fill: G.field(S.cut(0, S.grow(lumen, -.1), bowel(-1)), 1.3),
      gw: G.field(S.shell(gall, 1.6), .8), cystic: [[-46, -26, 4], [-30, -30, 2], [-19, -24, 0]],
      duo: G.field(S.cut(0, bowel(0), bowel(-2)), 1.2),
      panc: G.field(S.cut(0, S.egg([-12, -70, -6], [30, 22, 14]), S.grow(outer, .2), bowel(.2)), 1.4),
      tumour: G.field(S.cut(0, S.egg([-18, -37, 0], [11, 9, 10]), outer), .8),
    };
    return W;
  };
  // ducts above the narrowing shrink when they are drained: pull the points towards the nearest middle line
  const shrink = k => (x, y, z, out) => {
    if (k > .999 || y < -32) { out[0] = x; out[1] = y; out[2] = z; return; }
    let best = 1e9, px = x, py = y;
    for (const [a, b] of SEG) { const vx = b[0] - a[0], vy = b[1] - a[1], w = Math.min(1, Math.max(0, ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy))), qx = a[0] + w * vx, qy = a[1] + w * vy, ex = x - qx, ey = y - qy, d = ex * ex + ey * ey; if (d < best) { best = d; px = qx; py = qy; } }
    best = Math.sqrt(best + z * z);
    const up = Math.min(1, Math.max(0, (y + 32) / 8)), r0 = 7.4, r1 = 14, kk = 1 - (1 - k) * up, m = best <= r0 ? best * kk : best < r1 ? r0 * kk + (best - r0) * (r1 - r0 * kk) / (r1 - r0) : best, f = best > 1e-6 ? m / best : 1;
    out[0] = px + (x - px) * f; out[1] = py + (y - py) * f; out[2] = z * f;
  };
  /** Point s mm along a way (before the skin it runs on straight), with y and z across it. */
  const onto = (T, s, y, z, out) => { const f = onto.f || (onto.f = new Array(12)); T.at(Math.max(0, Math.min(T.len, s)), f); const b = s < 0 ? s : 0; out[0] = f[0] + f[9] * b + f[3] * y + f[6] * z; out[1] = f[1] + f[10] * b + f[4] * y + f[7] * z; out[2] = f[2] + f[11] * b + f[5] * y + f[8] * z; };
  // ---------- the drain: curled loop from x = 0, shaft towards -x ----------
  const RL = 7, LC = 33;
  const curl = (t, y, z, out) => { if (t <= 0) { out[0] = t; out[1] = y; out[2] = z; return out; } const a = t / RL; out[0] = (RL - y) * Math.sin(a); out[1] = RL - (RL - y) * Math.cos(a); out[2] = z; return out; };
  const flat = (X, Y) => { if (X <= 0 && (Y < 3 || X < -12)) return [X, Y]; let a = Math.atan2(X, RL - Y); if (a < 0) a += Math.PI * 2; return [a * RL, RL - Math.hypot(X, RL - Y)]; };
  const way = (a, b, y = 0, n = 100) => { const P = [], o = []; for (let i = 0; i <= n; i++) { curl(a + (b - a) * i / n, y, 0, o); P.push([o[0], o[1], o[2]]); } return P; };
  const HOLES = [6, 12, 18, 24, -8, -17, -26, -35, -74, -84, -94, -104];
  const NEEDLE = [90, -140, 0], WIRE = [110, -154, 0], SHEATH = [80, -168, 0], DRAIN = [60, -196, 0], STENT = [-70, -224, 0], SL = 62;

  const state = (u, s) => {
    const leg = Bench.leg, w = ways()[s.side], ext = s.drain === 'ext', stent = s.drain === 'stent';
    const needle = -40 + (w.aim + 42) * leg(u, .15, .75) - (w.aim + 40) * leg(u, 1.45, 1.6);
    const wire = -60 + (w.aim + 90) * leg(u, 1.15, 1.45) + (w.end - w.aim - 30) * leg(u, 2.15, 2.85) - (w.end + 90) * leg(u, 3.86, 3.98);
    const sheath = -60 + (w.aim + 72) * leg(u, 1.62, 1.9) - (w.aim + 90) * leg(u, 3.05, 3.2);
    const to = ext ? w.above - 2 : w.end;                                   // where the tip of the drain ends
    const fed = -60 + (to + 60) * leg(u, 3.2, 3.8);
    const sp = -20 + (w.stric + SL / 2 + 20) * leg(u, 3.2, 3.55), open_ = leg(u, 3.55, 3.85);   // tip of the stent, and how far it has opened
    const contrast = leg(u, .78, .92), drained = leg(u, 4.1, 4.9);
    return { u, w, ext, stent, needle, wire, sheath, fed, sp, open: open_, contrast, drained, locked: leg(u, 3.82, 3.95) };
  };

  MACHINES.bile = {
    id: 'bile', unit: 1, floor: -255, ao: .012, dot: .5,
    view: { dir: [.08, .1, 1], open: [.24, .26, 1], laid: [.02, .5, 1], cut: [.05, .08, 1], list: ['liver', 'ducts', 'duodenum', 'portal', 'needle', 'drain', 'stent'], list2: ['liver', 'ducts', 'gallbladder', 'duodenum', 'pancreas', 'portal', 'drain', 'stent'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 30 },
    systems: [['organ', 'Liver and bowel'], ['duct', 'Bile ducts'], ['vasc', 'Vessels'], ['tools', 'Instruments'], ['body', 'Body wall']],
    build(K) {
      const w = anatomy(), G = Kit.G;
      K.part('liver', { sys: 'organ', t: A, to: [-10, 40, -60], shell: true, pin: [-96, 24, 34], look: [-.3, .3, 1] }, p => p.put('liver', w.liver));
      K.part('ducts', { sys: 'duct', cut: true, t: A, to: [0, 0, 30], pin: [-56, 10, 3], look: [0, .2, 1] }, p => p.put('bowel#7fa36a', w.wall));
      K.part('bile', { sys: 'duct', cut: true, t: A, to: [0, 0, 30], pin: [-18, -14, 4], tag: false }, p => p.put('bile#c79a2a', w.bile));
      K.part('contrast', { sys: 'duct', cut: true, pin: [-40, 4, 6], tag: false }, p => p.put('contrast#8fd0ff', w.fill));
      K.part('tumour', { sys: 'duct', cut: true, t: B, to: [46, -6, 20], pin: [-9, -37, 8], film: 'tumour', look: [.2, .1, 1] }, p => p.put('tumour', w.tumour));
      K.part('gallbladder', { sys: 'organ', cut: true, t: B, to: [-46, -24, 24], pin: [-60, -52, 16], look: [-.2, 0, 1] }, p => { p.put('bile#6f8f3f', w.gw); p.pipe('bowel#7fa36a', w.cystic, 2.6, { n: 24, seg: 10 }); });
      K.part('duodenum', { sys: 'organ', cut: true, t: B, to: [6, -36, 16], pin: [0, -112, 8], look: [.1, -.1, 1] }, p => p.put('mucosa#d98f82', w.duo));
      K.part('pancreas', { sys: 'organ', cut: true, t: B, to: [52, -30, -10], pin: [10, -72, 4], look: [.2, 0, 1] }, p => p.put('fat#e2b97a', w.panc));
      K.part('portal', { sys: 'vasc', t: B, to: [26, -10, -44], pin: [-8, -30, -10], look: [.1, .1, 1] }, p => { for (const [pts, r] of [[[[-2, -62, -12], [-9, -30, -12], [-18, -6, -11]], 6], [[[-18, -6, -11], [-52, 2, -10], [-80, -6, -9], [-108, -20, -8]], 3.6], [[[-52, 2, -10], [-78, 24, -9], [-96, 36, -8]], 2.6], [[[-18, -6, -11], [12, 12, -10], [32, 30, -9], [50, 40, -8]], 3.2]]) p.pipe('portal#5a4a9a', pts, r, { n: 36, seg: 12 }); });
      K.part('artery', { sys: 'vasc', t: B, to: [40, 4, -30], pin: [-4, -30, -4], look: [.2, .1, 1] }, p => { for (const [pts, r] of [[[[6, -52, -8], [-6, -30, -7], [-17, -9, -8]], 2.2], [[[-17, -9, -8], [-44, -2, -6], [-74, -10, -6], [-100, -26, -5]], 1.4], [[[-17, -9, -8], [6, 6, -6], [28, 24, -6], [46, 34, -5]], 1.3]]) p.pipe('artery#b5272d', pts, r, { n: 36, seg: 10 }); });
      // ---------- instruments, straight on the table ----------
      K.part('needle', { sys: 'tools', cut: false, t: C_, to: [0, -6, 16], pin: [NEEDLE[0] - 60, NEEDLE[1], 1] }, p => p.in(NEEDLE, null, () => { tube(p, 'steel#c9d0d6', -170, -2, .2, .36, { n: 60, seg: 12 }); rod(p, 'steel#c9d0d6', -2, 0, x => Math.max(.03, .36 * -x / 2), { n: 8, seg: 12 }); p.lathe('plastic#2b2b30', [[.3, -186], [3.6, -186], [3.6, -177], [1.8, -170], [.36, -170]], null, { ax: 'x', seg: 28 }); }));
      K.part('wire', { sys: 'tools', cut: false, t: C_, to: [0, -12, 16], pin: [WIRE[0] - 100, WIRE[1], 1] }, p => p.in(WIRE, null, () => IR.wire(p, 210, .9, { floppy: 60 })));
      K.part('sheath', { sys: 'tools', cut: false, t: C_, to: [0, -18, 16], pin: [SHEATH[0] - 50, SHEATH[1] + 2.4, 0] }, p => p.in(SHEATH, null, () => { p.put('plastic#3f8fd0', G.vessel(IR.line(-140, 0), .55, s => Math.min(.85, .2 + (1 - s) * 12), { n: 80, seg: 20 })); p.ring('ptfe#3a4148', .9, 1.35, 3, [-12, 0, 0], { ax: 'x', b: .1 }); p.lathe('plastic#3f8fd0', [[.6, -156], [3.6, -156], [3.6, -146], [1.5, -140], [.9, -140]], null, { ax: 'x', seg: 28 }); }));
      K.part('drain', { sys: 'tools', cut: false, t: C_, to: [0, -26, 16], pin: [DRAIN[0] - 70, DRAIN[1] + 1.6, 0] }, p => p.in(DRAIN, null, () => { p.put('pebax#d9c58f', G.vessel(way(-230, LC, 0, 320), .95, .55, { n: 320, seg: 20 })); const o = []; for (const t of HOLES) { curl(t, 1.1, 1, o); p.ball('dark#20262c', .85, [o[0], o[1], o[2]], { n: 10 }); } p.ring('ptfe#3a4148', 1.5, 1.72, 3.4, [-112, 0, 0], { ax: 'x', b: .1 }); p.lathe('plastic#2f7fc0', [[.95, -254], [4.4, -254], [4.8, -250], [4.8, -240], [2.6, -234], [1.5, -228], [.95, -230]], null, { ax: 'x', seg: 36 }); }));
      K.part('stent', { sys: 'tools', cut: false, t: C_, to: [0, -34, 16], pin: [STENT[0] + 30, STENT[1] + 4.6, 0] }, p => p.in(STENT, null, () => {
        for (const way_ of [1, -1]) for (let j = 0; j < 8; j++) { const P = []; for (let i = 0; i <= 50; i++) { const x = SL * i / 50, a = j / 8 * Math.PI * 2 + way_ * x / SL * Math.PI * 2.2; P.push([x, 4.2 * Math.cos(a), 4.2 * Math.sin(a)]); } p.pipe('titanium#c7ccd4', P, .22, { n: 60, seg: 6 }); }
        for (const x of [.5, SL - .5]) p.torus('titanium#c7ccd4', 4.2, .3, [x, 0, 0], { ax: 'x' });
      }));
      // ---------- only while it is used ----------
      const O1 = [-20, -10, 0];
      K.part('wall', { sys: 'body', pin: [-146, -58, 0] }, p => { for (const [from, to] of [[158, 208], [56, 80]]) { O.layer(p, 'skin', O1, 127, 129.6, from, to, 30, 40); O.layer(p, 'fat', O1, 119, 127, from, to, 30, 40); O.layer(p, 'muscle', O1, 111, 119, from, to, 30, 40); } });
      K.part('ribs', { sys: 'body', pin: [-134, 8, 14] }, p => { for (const y of [32, 6, -38]) { const x = -20 - Math.sqrt(115 * 115 - (y + 10) * (y + 10)); p.cyl('bone', 4.6, 30, [x, y, 0], { ax: 'z', b: 2 }); } });
      K.part('pleura', { sys: 'body', film: 'air', pin: [-112, 62, 8] }, p => p.put('lung#c99aa0', Kit.G.field(Kit.sdf.cut(0, Kit.sdf.and(2, Kit.sdf.egg([-84, 82, 0], [46, 42, 26]), Kit.sdf.box([-84, 82, 0], [50, 44, 15], 4)), Kit.sdf.egg([-66, 6, 0], [72, 63, 46])), 1.8)));
    },
    monitor: { kind: 'xray', name: 'Radiograph', at: [-20, -110, 0], size: 320, plain: true, text: 'liver model and instruments on the table' },
    use: {
      legs: 5, cut: 'half', floor: null, secs: [2.6, 3.6, 3.4, 3.4, 4, 4],
      only: ['wall', 'ribs', 'pleura', 'contrast'], without: [],
      set: [{ k: 'side', t: 'Side', v: 'right', list: [['right', 'From the right flank'], ['left', 'Left, from the front']] }, { k: 'drain', t: 'What is left in', v: 'ie', list: [['ext', 'External drain'], ['ie', 'Internal-external drain'], ['stent', 'Metal stent']] }],
      view: { box: [[-52, -30, 0], [200, 180, 40]], dir: [.02, .05, 1] },
      look: [{ box: [[-56, -20, 0], [200, 180, 40]], dir: [.02, .05, 1] }, null, null, { box: [[-36, -58, 0], [110, 116, 24]], dir: [.02, .05, 1] }, { box: [[-36, -52, 0], [116, 126, 24]], dir: [.02, .05, 1] }, { box: [[-50, -34, 0], [170, 160, 30]], dir: [.02, .05, 1] }],
      at(Bn, u, s) {
        const q = state(u, s), w = q.w, T = w.T, o = [0, 0, 0];
        Bn.mist(['liver'], true);
        const k = 1 - .38 * Math.round(q.drained * 8) / 8; for (const id of ['ducts', 'bile', 'contrast']) Bn.morph(id, shrink(k), k.toFixed(3));
        Bn.away('contrast', q.contrast < .5 || u > 4.97); Bn.away('bile', q.contrast >= .5 && u <= 4.97);
        const put = (built, tip) => (x, y, z, out) => onto(T, tip + (x - built[0]), y - built[1], z - built[2], out);
        Bn.morph('needle', put(NEEDLE, q.needle), q.needle.toFixed(1) + s.side); Bn.away('needle', u < .15 || u > 1.59);
        Bn.morph('wire', put(WIRE, q.wire), q.wire.toFixed(1) + s.side); Bn.away('wire', u < 1.15 || u > 3.97);
        Bn.morph('sheath', put(SHEATH, q.sheath), q.sheath.toFixed(1) + s.side); Bn.away('sheath', u < 1.62 || u > 3.19);
        // the drain: curled only once it lies in the bowel
        const loop = q.ext || q.stent ? 0 : 1;
        Bn.morph('drain', (x, y, z, out) => { const [t, yl] = flat(x - DRAIN[0], y - DRAIN[1]); onto(T, q.fed + t - LC, yl, z - DRAIN[2], out); }, q.fed.toFixed(1) + s.side + loop);
        Bn.away('drain', q.stent || u < 3.2);
        Bn.morph('stent', (x, y, z, out) => { const along = q.sp - SL + (x - STENT[0]), waist = 1 - .45 * Math.exp(-Math.pow((along - w.stric) / 7, 2)) * (1 - .5 * leg2(q.u)), r = .36 + .64 * q.open * waist; onto(T, along, (y - STENT[1]) * r, (z - STENT[2]) * r, out); }, q.sp.toFixed(1) + q.open.toFixed(3) + q.drained.toFixed(2) + s.side);
        Bn.away('stent', !q.stent || u < 3.2);
      },
      read(u, s) {
        const q = state(u, s), t = s.drain;
        const L_ = [['Ducts above', q.drained > .5 ? 'emptying' : 'wide, under pressure', q.drained > .5 ? 'good' : 'warn'], ['Pleura', s.side === 'right' ? 'keep the needle low' : 'not crossed', s.side === 'right' ? 'warn' : 'good']];
        if (u >= 4) L_.push(['Bile goes', t === 'ext' ? 'all into a bag' : t === 'ie' ? 'into bowel, or a bag' : 'into bowel, no tube'], ['Tube through the skin', t === 'stent' ? 'none' : 'yes']);
        return L_;
      },
      rest: { kind: 'xray', name: 'Radiograph', at: [-20, -110, 0], size: 320, plain: true, text: 'liver model and instruments on the table' },
      watch: (u, s) => ({ kind: 'xray', name: 'Fluoroscopy', at: [-44, -30, 0], size: 190, dir: [0, 0, 1], text: u < .8 ? 'the needle, placed with ultrasound' : u < 2 ? 'contrast shows the wide ducts and the block' : u < 4.5 ? 'wire and tubes through the narrowing' : 'ducts draining' }),
    },
  };
  function leg2(u) { return Bench.leg(u, 4.1, 4.9); }
})();
