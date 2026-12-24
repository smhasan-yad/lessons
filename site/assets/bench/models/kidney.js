// The way into a blocked kidney: kidney, collecting system, vessels, and the needle, wire, nephrostomy drain and double-J stent.
// Facts the shapes follow (teaching anatomy, not a measured specimen):
//   adult kidney about 11 cm long, 6 cm wide and 4 cm thick; cortex about 1 cm
//   avascular plane of Broedel between the front and back arterial territories, toward the back of the outer border; posterolateral entry below the 12th rib into the end of a posterior calyx (open articles, see the words file)
//   puncture through the papilla bleeds less than through the infundibulum or pelvis (Manzo and others, 2018)
//   18 G needle, 0.035 inch wire; 8 F nephrostomy; double-J stent 6 F, about 26 cm (drawn shorter: the ureter here is cut off below the stone)
// Coordinates: seen from behind, +x lateral, +y head, +z back. The section lies at z = 0.
(function () {
  'use strict';
  const { D, label: L } = Kit, { rod, tube } = IR, O = ORGAN, A = [.05, .6], B = [.18, .75], C_ = [.32, .88];
  const PC = [-10, 0, 0], CAL = [[4, 34, 0], [17, 13, 0], [16, -18, 0], [3, -37, 0]], T1 = CAL[2];
  const axis = t => O.unit([t[0] - PC[0], t[1] - PC[1], 0]);
  const URETER = [[-13, -8, 0], [-24, -30, 0], [-25, -55, 0], [-21, -80, 0], [-23, -100, 0], [-20, -120, 0]], STONE = [-21.5, -79, 0];
  // ---------- the patient: the back and flank round the kidney ----------
  const W0 = [-52, -8, 0], RS = 124;
  const skinAt = (P, d) => { const x = P[0] - W0[0], y = P[1] - W0[1], b = x * -d[0] + y * -d[1], L_ = -b + Math.sqrt(b * b - (x * x + y * y - RS * RS)); return L_; };
  const path = (aim, d) => { const L_ = skinAt(aim, d); return { d, aim, entry: O.go(aim, d, -L_), len: L_ }; };
  const WAYS = {                                                       // d points into the body; aim is where the urine is first met
    papilla: path(T1, axis(T1).map(c => -c)),
    neck: path([3.5, -9.5, 0], O.unit([-.52, .85, 0])),
    pelvis: path([-5, -1, 0], O.unit([-.98, .2, 0])),
  };
  let W = null;
  const anatomy = () => {
    if (W) return W; const S = Kit.sdf, G = Kit.G;
    const bean = S.cut(5, S.egg([0, 0, 0], [31, 56, 22]), S.egg([-34, 0, 0], [16, 19, 30]));
    const seg = (a, b, r) => S.way(Kit.track([a, b]), r);
    const tips = CAL.map(t => { const u = axis(t); return { t, u, pap: O.go(t, u, 5.2) }; });
    const lumen0 = S.or(3, S.egg(PC, [9, 15, 7.5]), ...tips.map(q => seg(PC, q.t, 3.6)), ...tips.map(q => S.ball(q.t, 5.6)), S.way(Kit.track([PC, URETER[0], URETER[1]]), 4));
    const paps = S.or(0, ...tips.map(q => S.ball(q.pap, 4.6)));
    const lumen = S.cut(.6, lumen0, paps);
    const pyr = S.or(0, ...tips.map(q => S.or(1.5, ...[0, 1, 2, 3].map(i => S.ball(O.go(q.pap, q.u, i * 4.2 - .4), 4 + i * 2.1)))));
    const extraPyr = S.or(0, ...[[[-6, 33, 0], [0, 1, 0]], [[-6, -34, 0], [-.1, -1, 0]]].map(([p, u]) => S.or(1.5, ...[0, 1, 2].map(i => S.ball(O.go(p, O.unit(u), i * 4), 3.5 + i * 2)))));
    const sinus = S.or(4, S.egg([-12, 0, 0], [19, 31, 13]), S.grow(lumen0, 2.6));
    const core = S.grow(bean, -8);
    const med = S.cut(.5, S.and(1, S.or(0, pyr, extraPyr), core), S.grow(sinus, -.4), paps);
    const cortex = S.cut(.6, bean, S.grow(S.and(1, S.or(0, pyr, extraPyr), core), .15), sinus);
    const inSinus = S.and(1, sinus, bean);
    const stone = S.or(1.2, S.ball(STONE, 3.4), S.ball([STONE[0] + 2, STONE[1] + 1.6, .8], 2.2), S.ball([STONE[0] - 1.4, STONE[1] - 2.4, -.6], 2));
    const ureter = S.way(Kit.track(URETER), 2.9), ur = S.way(Kit.track(URETER.slice(1, 4)), 4.6);
    W = {
      cortex: G.field(cortex, 1.3), med: G.field(med, 1.1), pap: G.field(S.cut(.3, S.and(.5, paps, S.grow(lumen0, 2.4)), S.grow(lumen, -.05)), .7),
      fat: G.field(S.cut(.4, inSinus, S.grow(lumen0, 1.3), S.grow(ureter, .6)), 1.2),
      wall: G.field(S.cut(0, S.grow(lumen, 1.3), lumen, S.ball(URETER[1], 4.4), paps), .75),
      urine: G.field(S.grow(lumen, -.15), .9), tips,
      uw: G.field(S.cut(0, S.or(1, ureter, ur), S.or(1, S.way(Kit.track(URETER), 1.7), S.way(Kit.track(URETER.slice(1, 4)), 3.4)), S.grow(stone, .1), S.grow(lumen, -.2)), .7),
      stone: G.field(stone, .5),
    };
    return W;
  };
  // nearest point of the middle lines of the collecting system, for the narrow setting
  const AXES = [...CAL.map(t => [PC, t]), [[-10, -13, 0], [-10, 13, 0]], [PC, URETER[1]]];
  const narrow = (k, ureter) => (x, y, z, out) => {
    let best = 1e9, px = x, py = y;
    for (const [a, b] of AXES) { const vx = b[0] - a[0], vy = b[1] - a[1], w = Math.min(1, Math.max(0, ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy))), qx = a[0] + w * vx, qy = a[1] + w * vy, d = Math.hypot(x - qx, y - qy, z); if (d < best) { best = d; px = qx; py = qy; } }
    const r0 = 7.4, r1 = 17, m = best <= r0 ? best * k : best < r1 ? r0 * k + (best - r0) * (r1 - r0 * k) / (r1 - r0) : best, f = best > 1e-6 ? m / best : 1;
    out[0] = px + (x - px) * f; out[1] = py + (y - py) * f; out[2] = z * f;
  };
  // ---------- the drain: the same curled tube as the abscess drain, loop radius RL, starting at x = 0 ----------
  const RL = 7.5, LC = 38;
  const curl = (t, y, z, out) => { if (t <= 0) { out[0] = t; out[1] = y; out[2] = z; return out; } const a = t / RL; out[0] = (RL - y) * Math.sin(a); out[1] = RL - (RL - y) * Math.cos(a); out[2] = z; return out; };
  const flat = (X, Y) => { if (X <= 0 && (Y < 3 || X < -12)) return [X, Y]; let a = Math.atan2(X, RL - Y); if (a < 0) a += Math.PI * 2; return [a * RL, RL - Math.hypot(X, RL - Y)]; };
  const way = (a, b, y = 0, n = 100) => { const P = [], o = []; for (let i = 0; i <= n; i++) { curl(a + (b - a) * i / n, y, 0, o); P.push([o[0], o[1], o[2]]); } return P; };
  // where things are built for the table
  const NEEDLE = [70, -138, 0], WIRE = [80, -152, 0], DIL = [70, -166, 0], DRAIN = [34, -196, 0], STENT = [-70, -218, 0];

  const state = (u, s) => {
    const leg = Bench.leg, w = WAYS[s.target], k = s.sys === 'wide' ? 1 : .42;
    const needle = -(w.len + 40) + (w.len + 42) * leg(u, .15, .9) - (w.len + 80) * leg(u, 3.55, 3.75);   // how far its tip is past the aim point
    const contrast = leg(u, 2.2, 2.8);
    const wire = -(w.len + 60) + (w.len + 60) * leg(u, 3.05, 3.2) + 1 * leg(u, 3.2, 3.55), down = leg(u, 3.2, 3.55);
    const dil = -(w.len + 80) + (w.len + 62) * leg(u, 4.05, 4.35) - (w.len + 80) * leg(u, 4.38, 4.52);
    const fed = -(w.len + 60) + (w.len + 60 + LC) * leg(u, 4.52, 4.92) - (w.len + 140) * leg(u, 5.55, 5.85);
    const stent = leg(u, 5.15, 5.55);
    return { u, w, k, needle, contrast, wire, down, dil, fed, stent, in_: u >= .9 };
  };

  MACHINES.kidney = {
    id: 'kidney', unit: 1, floor: -250, ao: .012, dot: .5,
    view: { dir: [.14, .1, 1], open: [.3, .24, 1], laid: [.02, .2, 1], cut: [.05, .08, 1], list: ['cortex', 'medulla', 'pelvis', 'arteries', 'ureter', 'needle', 'drain', 'stent'], list2: ['cortex', 'medulla', 'papillae', 'sinus', 'pelvis', 'arteries', 'ureter', 'drain'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 18 },
    systems: [['kid', 'Kidney'], ['coll', 'Collecting system'], ['vasc', 'Vessels'], ['tools', 'Instruments'], ['body', 'Body and ultrasound']],
    build(K) {
      const w = anatomy(), G = Kit.G;
      K.part('cortex', { sys: 'kid', cut: true, t: A, to: [34, 0, 0], pin: [24, 30, 0], look: [.3, .2, 1] }, p => p.put('kidney', w.cortex));
      K.part('medulla', { sys: 'kid', cut: true, t: B, to: [20, 0, 26], pin: [27.5 - 7, -26, 0], look: [.3, .1, 1] }, p => p.put('medulla#7c2f2a', w.med));
      K.part('papillae', { sys: 'kid', cut: true, t: B, to: [10, 0, 46], pin: [w.tips[1].pap[0], w.tips[1].pap[1], 1], look: [.2, .2, 1] }, p => p.put('mucosa#d79a86', w.pap));
      K.part('sinus', { sys: 'kid', cut: true, t: B, to: [-40, 0, -6], pin: [-19, 24, 0], look: [-.2, .2, 1] }, p => p.put('fat#dcb65e', w.fat));
      K.part('pelvis', { sys: 'coll', cut: true, t: A, to: [-8, 0, 58], pin: [-12, 12, 4], look: [-.1, .2, 1] }, p => p.put('mucosa#e3b9a0', w.wall));
      K.part('urine', { sys: 'coll', cut: true, film: 'urine', t: A, to: [-8, 0, 58], pin: [-10, 2, 3], tag: false }, p => p.put('pus#d8b84a', w.urine));
      K.part('contrast', { sys: 'coll', cut: true, pin: [PC[0], PC[1], 8], tag: false }, p => p.put('contrast#8fd0ff', w.urine));
      K.part('ureter', { sys: 'coll', cut: true, t: A, to: [-34, -8, 0], pin: [-25, -50, 3], look: [-.2, .1, 1] }, p => p.put('mucosa#d8a68e', w.uw));
      K.part('stone', { sys: 'coll', cut: true, t: B, to: [-56, -8, 6], pin: [STONE[0], STONE[1], 3], film: 'stone', look: [.1, .1, 1] }, p => p.put('stone#d9c9a0', w.stone));
      // ---------- vessels: one artery that divides into front and back branches, interlobar arteries beside the calyces, veins alongside ----------
      const art = [
        [[[-70, 6, 2], [-44, 5, 2], [-30, 4, 0]], 3.2], [[[-30, 4, 0], [-20, 10, -10], [-8, 14, -13], [3, 8, -13]], 2], [[[-30, 4, 0], [-19, 3, 11], [-8, 8, 13], [-2, 21, 12]], 1.9],
        [[[-19, 3, 11], [-7, -4, 10], [-1, -1, 4], [-1, -10, 8], [-2, -20, 9]], 1.5],                                             // back branch crossing behind the pelvis
        [[[-2, 21, 12], [8, 25, 8], [15, 27, 2], [20, 30, 0]], 1.1], [[[3, 8, -13], [10, 2, -6], [21, -3, 0], [24, -3, 0]], 1.1],
        [[[-20, -4, 8], [-9, -18, 6], [4, -22, 2], [11, -28, 0], [16, -33, 0]], 1.3],                                             // interlobar artery beside the lower calyx neck
        [[[-20, 10, -10], [-10, 26, -6], [-6, 40, -2]], 1.1], [[[-8, -16, -8], [-9, -30, -5], [-8, -44, 0]], 1],
      ];
      const tubes = (p, m, list, off = [0, 0, 0], k = 1) => { for (const [pts, r] of list) p.pipe(m, pts.map(q => [q[0] + off[0], q[1] + off[1], q[2] + off[2]]), r * k, { n: 36, seg: 10 }); };
      K.part('arteries', { sys: 'vasc', t: A, to: [-30, 34, 34], pin: [-44, 6, 4], look: [-.2, .3, 1] }, p => { tubes(p, 'artery#b5272d', art); for (const [c, a0] of [[[0, 0, 0], 1]]) for (const [y0, y1] of [[24, 46], [-6, 18], [-30, -8], [-48, -32]]) p.pipe('artery#b5272d', [[c[0] + 16, y0, 3], [c[0] + 22, (y0 + y1) / 2, 6], [c[0] + 17, y1, 3]], .6, { n: 20, seg: 8 }); });
      K.part('veins', { sys: 'vasc', t: A, to: [-30, -34, 34], pin: [-48, -6, 0], look: [-.2, -.1, 1] }, p => tubes(p, 'vein#35508f', [[[[-70, -7, 0], [-42, -6, 0], [-30, -5, 0]], 4], [[[-30, -5, 0], [-22, 12, -6], [-10, 24, -8], [2, 27, -6]], 1.8], [[[-30, -5, 0], [-22, -12, -6], [-10, -24, -9], [6, -28, -8], [15, -36, -4]], 1.6], [[[-30, -5, 0], [-18, -2, -12], [-4, 4, -15], [12, 4, -10], [22, 6, -4]], 1.5]]));
      K.part('broedel', { sys: 'vasc', cut: false, film: false, t: A, to: [44, 0, 16], pin: [27, 10, 13], look: [1, .2, .6] }, p => { const P = []; for (let y = -46; y <= 46; y += 4) { const k = Math.sqrt(1 - (y / 56) ** 2); P.push([31 * k * Math.cos(28 * D), y, 22 * k * Math.sin(28 * D) + .4]); } p.pipe('plastic#39d98a', P, 1.1, { n: 50, seg: 8 }); });
      // ---------- instruments, laid below the kidney ----------
      K.part('needle', { sys: 'tools', cut: false, t: C_, to: [0, -8, 14], pin: [NEEDLE[0] - 60, NEEDLE[1], 1], look: [.1, .3, 1] }, p => p.in(NEEDLE, null, () => { tube(p, 'steel#c9d0d6', -150, -2.6, .42, .64, { n: 40, seg: 16 }); rod(p, 'steel#c9d0d6', -2.6, 0, x => Math.max(.03, .64 * -x / 2.6), { n: 8, seg: 16 }); p.lathe('plastic#e59ab0', [[.5, -166], [3.8, -166], [3.8, -157], [2, -150], [.64, -150]], null, { ax: 'x', seg: 28 }); for (const x of [-20, -40, -60, -80]) p.torus('dark#3a4148', .66, .08, [x, 0, 0], { ax: 'x' }); }));
      K.part('wire', { sys: 'tools', cut: false, t: C_, to: [0, -14, 14], pin: [WIRE[0] - 90, WIRE[1], 1], look: [.1, .3, 1] }, p => p.in(WIRE, null, () => IR.wire(p, 190, .89, { floppy: 60 })));
      K.part('dilator', { sys: 'tools', cut: false, t: C_, to: [0, -20, 14], pin: [DIL[0] - 50, DIL[1] + 2, 0], look: [.1, .3, 1] }, p => p.in(DIL, null, () => { p.put('plastic#6c5aa8', G.vessel(IR.line(-140, 0), .5, s => Math.min(1.0, .25 + (1 - s) * 14), { n: 80, seg: 24 })); p.ring('plastic#6c5aa8', .5, 4.2, 10, [-144, 0, 0], { ax: 'x', b: .8 }); }));
      K.part('drain', { sys: 'tools', cut: false, t: C_, to: [0, -26, 14], pin: [DRAIN[0] - 60, DRAIN[1] + 1.4, 0], look: [.1, .3, 1] }, p => p.in(DRAIN, null, () => { p.put('pebax#d9c58f', G.vessel(way(-160, LC, 0, 220), .9, .45, { n: 220, seg: 20 })); const o = []; for (const t of [7, 13, 19, 25]) { curl(t, 1.0, .9, o); p.ball('dark#20262c', .75, [o[0], o[1], o[2]], { n: 10 }); } p.ring('ptfe#3a4148', 1.33, 1.5, 3, [-2, 0, 0], { ax: 'x', b: .1 }); p.lathe('plastic#2f7fc0', [[.9, -182], [4.2, -182], [4.6, -178], [4.6, -170], [2.6, -164], [1.35, -158], [.9, -160]], null, { ax: 'x', seg: 36 }); }));
      K.part('stent', { sys: 'tools', cut: false, t: C_, to: [0, -34, 14], pin: [STENT[0] + 60, STENT[1] + 1, 0], look: [.1, .3, 1] }, p => p.in(STENT, null, () => {
        const P = []; for (let a = 320; a > 0; a -= 16) P.push([7 * Math.sin(a * D) * -1, 7 - 7 * Math.cos(a * D), 0]); for (let x = 0; x <= 150; x += 6) P.push([x, 0, 0]); for (let a = 16; a <= 320; a += 16) P.push([150 + 7 * Math.sin(a * D), -7 + 7 * Math.cos(a * D), 0]);
        p.pipe('pebax#6fb7c9', P, 1, { n: 220, seg: 14 }); for (let x = 14; x <= 136; x += 12) p.ball('dark#20262c', .5, [x, 0, .8], { n: 8 });
      }));
      // ---------- only while it is used ----------
      const wall = (p, m, a, b) => O.layer(p, m, W0, a, b, -56, 40, 44, 70);
      K.part('skin', { sys: 'body', pin: [68, -30, 0] }, p => wall(p, 'skin', 121.4, 124));
      K.part('fat', { sys: 'body', pin: [60, -14, 0] }, p => wall(p, 'fat', 104, 121.4));
      K.part('muscle', { sys: 'body', pin: [42, -46, 0] }, p => { wall(p, 'muscle', 90, 104); wall(p, 'fascia', 88, 90); });
      K.part('rib', { sys: 'body', pin: [46, 31, 0] }, p => { p.cyl('bone', 5.2, 44, [45.5, 33, 0], { ax: 'z', b: 2.4 }); });
      K.part('probe', { sys: 'body', cut: false, film: false, pin: [86, -4, 6] }, p => { const d = O.unit([T1[0] - 67, T1[1] + 26, 0]); O.probe(p, [66.5, -25.5, -5], [0, 0, Math.atan2(d[1], d[0]) / D + 90]); });
      K.part('plan', { sys: 'body', cut: false, film: false, tag: false }, p => { for (let s = 0; s < 62; s += 7) { const q = WAYS.papilla, a = O.go(q.entry, q.d, s), b = O.go(q.entry, q.d, s + 4); p.pipe('plastic#39d0ff', [[a[0], a[1], 4], [b[0], b[1], 4]], .6, { n: 2, seg: 8 }); } });
    },
    monitor: { kind: 'xray', name: 'Radiograph', at: [-4, -100, 0], size: 300, plain: true, text: 'kidney and instruments on the table' },
    use: {
      legs: 6, cut: 'half', floor: null, secs: [2.6, 4, 2.6, 3.4, 4, 4, 4],
      only: ['skin', 'fat', 'muscle', 'rib', 'probe', 'plan', 'contrast'], without: [],
      set: [{ k: 'target', t: 'Where the needle enters', v: 'papilla', list: [['papilla', 'Calyx, through the papilla'], ['neck', 'Neck of a calyx'], ['pelvis', 'Straight into the pelvis']] }, { k: 'sys', t: 'The system is', v: 'wide', list: [['wide', 'Wide (dilated)'], ['narrow', 'Narrow']] }],
      view: { box: [[10, -20, 0], [130, 124, 30]], dir: [.02, .05, 1] },
      look: [{ box: [[-2, -12, 0], [140, 128, 30]], dir: [.02, .05, 1] }, { box: [[8, -22, 0], [104, 84, 20]], dir: [.02, .05, 1] }, { box: [[-14, -12, 0], [84, 72, 18]], dir: [.02, .05, 1] }, { box: [[-20, -26, 0], [100, 110, 18]], dir: [.02, .05, 1] }, { box: [[-22, -38, 0], [112, 124, 18]], dir: [.02, .05, 1] }, { box: [[2, -16, 0], [110, 90, 20]], dir: [.02, .05, 1] }, { box: [[-18, -44, 0], [110, 140, 18]], dir: [.02, .05, 1] }],
      at(Bn, u, s) {
        const q = state(u, s), w = q.w, d = w.d, o = [0, 0, 0];
        Bn.mist(['arteries', 'veins'], false);
        const k = q.k;
        for (const id of ['urine', 'contrast', 'pelvis', 'sinus']) Bn.morph(id, narrow(k), 'n' + k);
        Bn.away('contrast', q.contrast < .5); Bn.away('urine', q.contrast >= .5);
        Bn.away('broedel', u > .5);
        // needle, wire, dilator: built tip at x = 0, each moved on the chosen way; positive is past the point where urine is met
        const put = (built, adv, dy = 0) => (x, y, z, out) => O.place(w.aim, d, 0, 0)(x - built[0] + adv, y - built[1] + dy, z - built[2], out);
        Bn.morph('needle', put(NEEDLE, q.needle), q.needle.toFixed(1) + s.target); Bn.away('needle', u < .15 || u > 3.74);
        // the wire: past the aim point it turns down the pelvis into the ureter as far as the stone
        const onward = [w.aim, PC, URETER[0], URETER[1], URETER[2], [-23, -68, 0]], T = Kit.track(onward), f = new Array(12);
        Bn.morph('wire', (x, y, z, out) => { const t = x - WIRE[0] + q.wire + q.down * (T.len - 1), yy = y - WIRE[1]; if (t <= 0) O.place(w.aim, d)(t, yy, z, out); else { T.at(Math.min(t, T.len), f); out[0] = f[0] + f[3] * yy + f[6] * z; out[1] = f[1] + f[4] * yy + f[7] * z; out[2] = f[2] + f[5] * yy + f[8] * z; } }, q.wire.toFixed(1) + q.down.toFixed(3) + s.target);
        Bn.away('wire', u < 3.02 || u > 4.95);
        Bn.morph('dilator', put(DIL, q.dil), q.dil.toFixed(1) + s.target); Bn.away('dilator', u < 4.05 || u > 4.51);
        // the drain: its loop starts where the middle of the pelvis is reached
        const N = [-d[1], d[0], 0], P0 = [PC[0] - N[0] * RL, PC[1] - N[1] * RL, 0];
        Bn.morph('drain', (x, y, z, out) => { const [t, yl] = flat(x - DRAIN[0], y - DRAIN[1]); curl(t - LC + q.fed, yl, z - DRAIN[2], o); O.place(P0, d)(o[0], o[1], o[2], out); }, q.fed.toFixed(1) + s.target);
        Bn.away('drain', u < 4.52 || u > 5.84);
        // the double-J stent, pushed in over the wire from the flank: one curl in the pelvis, the other below
        const SP = [[PC[0], 9, 0], [PC[0] - 1, -2, 0], URETER[0], URETER[1], URETER[2], STONE, URETER[4], URETER[5]], S2 = Kit.track(SP), lift = (1 - q.stent) * (S2.len + 40);
        Bn.morph('stent', (x, y, z, out) => {
          const X = x - STENT[0], yy = y - STENT[1], a = X < 0 || X > 150, along = Math.min(1, Math.max(0, X / 150)) * S2.len - lift;
          if (along < 0 || X < 0 && lift > 0) { O.place(PC, d)(along + Math.min(0, X), yy, z, out); return; }
          S2.at(Math.min(S2.len, along), f); const ex = X < 0 ? X : X > 150 ? X - 150 : 0;
          out[0] = f[0] + (a ? ex : f[3] * yy + f[6] * z); out[1] = f[1] + (a ? yy : f[4] * yy + f[7] * z); out[2] = f[2] + (a ? z : f[5] * yy + f[8] * z);
        }, q.stent.toFixed(3) + s.target);
        Bn.away('stent', u < 5.15);
        Bn.away('probe', u > 2.15); Bn.away('plan', u > .5);
      },
      read(u, s) {
        const q = state(u, s), t = s.target;
        const L_ = [['Way from the skin', `${(q.w.len / 10).toFixed(1)} cm`], ['In the way', t === 'papilla' ? 'small vessels only' : t === 'neck' ? 'interlobar artery' : 'back branch of the artery', t === 'papilla' ? 'good' : 'warn'], ['Collecting system', s.sys === 'wide' ? 'wide, easy to hit' : 'narrow, harder', s.sys === 'wide' ? '' : 'warn']];
        if (u >= 1 && u < 3.7) L_.push(['Needle', 'urine comes back', 'good']);
        if (u >= 5) L_.push(['Urine leaves by', u >= 5.6 ? 'the stent, inside' : 'the drain, into a bag']);
        return L_;
      },
      rest: { kind: 'xray', name: 'Radiograph', at: [-4, -100, 0], size: 300, plain: true, text: 'kidney and instruments on the table' },
      watch: (u, s) => { if (u < 1.9) { const d = O.unit([T1[0] - 67, T1[1] + 26, 0]); return { kind: 'us', name: 'Ultrasound', at: [66, -25.5, 0], u: [-d[1], d[0], 0], v: d, radius: 56, angle: 58, depth: 108, mhz: 3.5, gain: -9, text: u < .5 ? 'the dilated system in the flank' : 'the needle aimed at the lower calyx' }; } return { kind: 'xray', name: 'Fluoroscopy', at: [0, -34, 0], size: 170, dir: [0, 0, 1], text: u < 2.5 ? 'a little contrast outlines the system' : 'contrast in the collecting system' }; },
    },
  };
})();
