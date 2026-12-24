// Ablation needles: a cooled radiofrequency electrode, a cooled microwave antenna and a cryoprobe, each opened, and a liver tumour treated with them.
// Facts the shapes and numbers follow (open articles, see the words file):
//   radiofrequency about 450 to 500 kHz with a ground pad; microwave 915 MHz or 2.45 GHz, no pad; cooled shafts; argon-type cryoprobes cool by the Joule-Thomson effect
//   cell death quickly above about 60 degrees C; a safety margin of at least 5 mm round the tumour; large vessels carry heat away
// The zone sizes come from ORGAN.heat, a simple bio-heat calculation on a 2 mm grid (see _organ.js). They are teaching numbers, not any device's chart.
// Coordinates: probes along x, tips toward +x; the tumour (20 mm) is centred at the origin; the section lies at z = 0.
(function () {
  'use strict';
  const { D, label: L } = Kit, { rod, tube } = IR, O = ORGAN, A = [.05, .6], B = [.18, .75], C_ = [.32, .88];
  const TIP = 14, RT = 10, RP = 34, V = [0, -17, 4], AT = { rf: [60, -66, 0], mw: [60, -96, 0], cryo: [60, -126, 0] }, TC = 24, OC = 48;
  const col = h => new THREE.Color(h);
  const state = (u, s) => {
    const leg = Bench.leg, m = s.method, full = +s.min;
    const travel = -(TIP + 130) * (1 - leg(u, .15, .9)) - 150 * leg(u, 4.25, 4.85);       // 0 = the probe tip where it works
    const min = full * (.25 * leg(u, 1.15, 1.95) + .75 * leg(u, 2.1, 2.95));
    return { u, m, vessel: s.vessel === 'yes', min: Math.round(min * 10) / 10, full, travel, track: leg(u, 4.3, 4.85), off: leg(u, 4.02, 4.2) };
  };
  const seen = {};
  /** Field, the radius of the zone by angle in the section, and the numbers round the tumour. */
  const zone = q => {
    const key = [q.m, q.vessel, q.min].join(); if (seen[key]) return seen[key];
    const F = O.heat.field(q.m, q.vessel, q.min, V), cold = q.m === 'cryo', dead = (x, y, z) => cold ? F.W(x, y, z) <= -20 : F.W(x, y, z) >= 60;
    const radii = test => { const R = new Float32Array(97); for (let a = 0; a <= 96; a++) { const c = Math.cos(a / 96 * Math.PI * 2), s = Math.sin(a / 96 * Math.PI * 2); let r = 0; while (r < RP - 1 && test(c * (r + .5), s * (r + .5), 0)) r += .5; R[a] = r; } for (let n = 0; n < 2; n++) for (let a = 0; a <= 96; a++) R[a] = (R[(a + 95) % 96] + 2 * R[a] + R[(a + 1) % 96]) / 4; return R; };
    let margin = 99, worst = cold ? -999 : 999;
    for (let a = 0; a < 24; a++) for (let b = 0; b <= 6; b++) {
      const th = a / 24 * Math.PI * 2, ph = b / 6 * Math.PI / 2, d = [Math.cos(th) * Math.cos(ph), Math.sin(th) * Math.cos(ph), Math.sin(ph)];
      const w = F.W(d[0] * RT, d[1] * RT, d[2] * RT); worst = cold ? Math.max(worst, w) : Math.min(worst, w);
      let r = 0; while (r < RP - 1 && dead(d[0] * (r + .5), d[1] * (r + .5), d[2] * (r + .5))) r += .5;
      margin = Math.min(margin, r - RT);
    }
    let across = 0, other = 0; while (across < RP - 1 && dead(0, across + .5, 0)) across += .5; while (other < RP - 1 && dead(0, 0, other + .5)) other += .5;
    return seen[key] = { F, cold, R: radii(dead), ice: cold ? radii((x, y, z) => F.T(x, y, z) <= 0) : null, margin, worst, across: 2 * across, other: 2 * other };
  };
  const rad = (R, x, y) => { let a = Math.atan2(y, x) / (Math.PI * 2) * 96; if (a < 0) a += 96; const i = a | 0, w = a - i; return R[i] * (1 - w) + R[(i + 1) % 97] * w; };
  const BASE = { liver: col('#702a22'), tumour: col('#c8a277'), dead: col('#d9c3a6'), deadT: col('#ece0c4') };
  const HOT = [[37, col('#702a22')], [45, col('#b8452a')], [52, col('#e06a1c')], [60, col('#f2a51e')], [80, col('#ffd84a')], [120, col('#fff6c8')]];
  const COLD = [[-140, col('#f4fbff')], [-60, col('#a9d6ff')], [-20, col('#4f97e8')], [0, col('#3f62b8')], [15, col('#6d466a')], [37, col('#702a22')]];
  const ramp = (K, t, out) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const [a, ca] = K[i], [b, cb] = K[i + 1], w = Math.max(0, Math.min(1, (t - a) / (b - a))); out[0] = ca.r + (cb.r - ca.r) * w; out[1] = ca.g + (cb.g - ca.g) * w; out[2] = ca.b + (cb.b - ca.b) * w; };
  const heatColour = (Z, q, x, y, tumour, out) => {
    const T = Z.F.T(x, y, 0), W = Z.F.W(x, y, 0), c = tumour ? BASE.tumour : BASE.liver;
    if (!q.min) { out[0] = c.r; out[1] = c.g; out[2] = c.b; return; }
    const now = q.off > .5 ? 37 : T, k = Z.cold ? Math.min(1, (37 - now) / 25) : Math.min(1, (now - 37) / 12), dead = Z.cold ? W <= -20 : W >= 60, base = dead ? (tumour ? BASE.deadT : BASE.dead) : c, hot = [0, 0, 0];
    ramp(Z.cold ? COLD : HOT, now, hot); const m = Math.max(0, k) * (dead ? .7 : .85);
    out[0] = base.r + (hot[0] - base.r) * m; out[1] = base.g + (hot[1] - base.g) * m; out[2] = base.b + (hot[2] - base.b) * m;
  };

  MACHINES.ablation = {
    id: 'ablation', unit: 1, floor: -170, ao: .012, dot: .5,
    view: { dir: [.08, .12, 1], open: [.24, .3, 1], laid: [.02, .5, 1], cut: [.05, .1, 1], list: ['liver', 'tumour', 'rftip', 'mwantenna', 'cryogas', 'pad'], list2: ['liver', 'tumour', 'vessel', 'rfshaft', 'mwjacket', 'cryoshaft', 'pad'] },
    cut: { a: [0, 0, 1], b: [0, 1, 0], at: [0, 0, 0], range: 20 },
    systems: [['organ', 'Tumour and liver'], ['rf', 'Radiofrequency'], ['mw', 'Microwave'], ['cryo', 'Cryoablation'], ['body', 'Body']],
    build(K) {
      const S = Kit.sdf, G = Kit.G;
      const vway = S.way(Kit.track([[V[0], V[1], -34], [V[0], V[1], 2]]), V[2] + .2);
      const liver = S.cut(0, S.egg([6, 0, 0], [54, 46, 34]), S.or(0, S.box([0, 0, 40], [80, 80, 40.6], 0), S.ball([0, 0, 0], RT + .1), vway));
      K.part('liver', { sys: 'organ', t: A, to: [0, 0, -40], pin: [40, 22, -1], look: [.2, .3, 1] }, p => p.put('liver', G.field(liver, 1.6)));
      const prof = (r0, r1, n, z0 = -.6, z1 = 0) => { const P = [[r0, z0], [r1, z0]]; for (let i = 0; i <= n; i++) P.push([r1 + (r0 - r1) * i / n, z1]); P.push([r0, z0]); return P; };
      K.part('tumour', { sys: 'organ', cut: false, t: B, to: [0, 0, 30], pin: [0, 4, .4], film: 'tumour', look: [0, .2, 1] }, p => { const P = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; P.push([Math.max(.001, RT * Math.sin(a)), -RT * Math.cos(a)]); } for (let i = 15; i >= 0; i--) P.push([Math.max(.001, RT * i / 16), 0]); p.lathe('tumour#c8a277', P, null, { ax: 'z', seg: 96 }); });
      K.part('zone', { sys: 'organ', cut: false, t: B, to: [0, 0, 22], pin: [-12, 6, .4], film: 'medulla', tag: false }, p => p.lathe('liver', prof(1, 2, 20), null, { ax: 'z', seg: 96 }));
      K.part('tissue', { sys: 'organ', cut: false, t: B, to: [0, 0, 14], pin: [-26, 14, .2], look: [0, .2, 1] }, p => p.lathe('liver', prof(RT, RP, 30), null, { ax: 'z', seg: 96 }));
      K.part('vessel', { sys: 'organ', cut: false, t: B, to: [0, -30, 16], pin: [V[0], V[1], 1], look: [.1, -.1, 1] }, p => { p.put('portal#4a5fa8', G.field(S.cut(0, S.way(Kit.track([[V[0], V[1], -32], [V[0], V[1], .1]]), V[2]), S.way(Kit.track([[V[0], V[1], -36], [V[0], V[1], 6]]), V[2] - .9)), .6)); p.cyl('blood', V[2] - .95, .5, [V[0], V[1], -.2], { ax: 'z' }); });
      K.part('margin', { sys: 'organ', cut: false, film: false, t: B, to: [0, 0, 44], pin: [10.6, 10.6, .6], look: [0, 0, 1] }, p => { for (let a = 0; a < 360; a += 15) { const P = [0, 4.5, 9].map(k => [15 * Math.cos((a + k) * D), 15 * Math.sin((a + k) * D), .7]); p.pipe('plastic#39d98a', P, .35, { n: 6, seg: 8 }); } });
      K.part('edge', { sys: 'organ', cut: false, film: false, t: B, to: [0, 0, 52], pin: [-15, -4, 1], tag: false }, p => p.torus('plastic#ffffff', 10.3, .28, [0, 0, .5], { ax: 'z', seg: 192 }));
      // ---------- radiofrequency electrode, cooled, tip at x = 0 ----------
      const probe = (id, sys, at, to, pin, fn, o = {}) => K.part(id, { sys, cut: true, t: C_, to, pin: [at[0] + pin[0], at[1] + pin[1], pin[2]], look: [.1, .3, 1], ...o }, p => p.in(at, null, () => fn(p)));
      const R = AT.rf;
      probe('rftip', 'rf', R, [22, 0, 20], [-14, .9, 0], p => { tube(p, 'steel#d3d9de', -30, -2.4, .62, .92, { n: 40, seg: 28 }); rod(p, 'steel#d3d9de', -2.4, 0, x => Math.max(.03, .92 * -x / 2.4), { n: 10, seg: 28 }); });
      probe('rfshaft', 'rf', R, [0, 0, 20], [-70, 1.1, 0], p => { tube(p, 'steel#8d949b', -150, -30, .66, .86, { n: 40, seg: 24 }); tube(p, 'plastic#31363d', -150, -30, .87, 1.02, { n: 40, seg: 24 }); for (let x = -140; x < -35; x += 10) p.torus('plastic#e9e9e9', 1.03, .05, [x, 0, 0], { ax: 'x' }); });
      probe('rfcool', 'rf', R, [0, 7, 20], [-90, 0, 0], p => tube(p, 'plastic#3fa0e0', -156, -5, .22, .32, { n: 60, seg: 14 }));
      probe('rftc', 'rf', R, [0, -7, 20], [-50, -.4, 0], p => { p.pipe('copper', [[-156, -.45, 0], [-6, -.45, 0], [-2.6, 0, 0]], .09, { n: 90, seg: 8 }); p.ball('solder', .2, [-2.6, 0, 0], { n: 10 }); });
      probe('rfhandle', 'rf', R, [-26, 0, 20], [-164, 6, 0], p => { p.lathe('plastic#d7dbe0', [[1.05, -184], [6.5, -183], [7, -170], [6, -156], [2.4, -150], [1.05, -148]], null, { ax: 'x', seg: 40 }); for (const [y, m] of [[4, 'plastic#3fa0e0'], [-4, 'plastic#e05a4f'], [0, 'plastic#2b2f35']]) p.pipe(m, [[-183, y * .7, 0], [-192, y, 0], [-204, y * 1.6, 0]], y ? 1.4 : 1.7, { n: 30, seg: 14 }); });
      // ---------- microwave antenna ----------
      const M = AT.mw;
      probe('mwtip', 'mw', M, [24, 0, 20], [-5, 1, 0], p => { tube(p, 'ptfe#efeee6', -12, -3.5, .55, 1.02, { n: 16, seg: 28 }); rod(p, 'ptfe#efeee6', -3.5, 0, x => Math.max(.04, 1.02 * Math.min(1, -x / 3.5)), { n: 12, seg: 28 }); });
      probe('mwantenna', 'mw', M, [6, 8, 20], [-9, .4, 0], p => { rod(p, 'copper', -30, -4, () => .2, { n: 20, seg: 12 }); tube(p, 'ptfe#dfe6ea', -154, -9, .22, .46, { n: 60, seg: 16 }); rod(p, 'copper', -154, -30, () => .2, { n: 30, seg: 10 }); tube(p, 'copper', -154, -18, .47, .55, { n: 60, seg: 20 }); });
      probe('mwchoke', 'mw', M, [6, -8, 20], [-20, -.8, 0], p => { tube(p, 'brass', -27, -16, .72, .82, { n: 12, seg: 28 }); p.ring('brass', .55, .82, .8, [-27, 0, 0], { ax: 'x' }); });
      probe('mwjacket', 'mw', M, [-4, 16, 20], [-80, 1.15, 0], p => { tube(p, 'steel#c3cad1', -150, -12, .98, 1.12, { n: 50, seg: 28 }); tube(p, 'plastic#3fa0e0', -150, -15, .88, .93, { n: 50, seg: 24 }); for (let x = -140; x < -20; x += 10) p.torus('dark#2b3036', 1.13, .05, [x, 0, 0], { ax: 'x' }); });
      probe('mwhandle', 'mw', M, [-26, 0, 20], [-164, 7, 0], p => { p.lathe('plastic#e7e3d8', [[1.15, -186], [6, -185], [7.5, -170], [6, -154], [1.15, -148]], null, { ax: 'x', seg: 40 }); p.pipe('plastic#2b2f35', [[-185, 0, 0], [-196, -1, 0], [-208, -5, 0]], 2.6, { n: 30, seg: 16 }); p.ring('brass', 2.6, 3.3, 4, [-187, 0, 0], { ax: 'x' }); for (const y of [4.4, -4.4]) p.pipe('plastic#3fa0e0', [[-183, y * .8, 0], [-192, y, 0], [-204, y * 1.7, 0]], 1, { n: 24, seg: 10 }); });
      // ---------- cryoprobe ----------
      const C = AT.cryo;
      probe('cryoshaft', 'cryo', C, [20, 0, 20], [-22, 1, 0], p => { tube(p, 'steel#cdd4da', -150, -3, .62, .85, { n: 60, seg: 28 }); rod(p, 'steel#cdd4da', -3, 0, x => Math.max(.03, .85 * -x / 3), { n: 10, seg: 28 }); for (let x = -40; x < -28; x += 3) p.torus('dark#2b3036', .86, .05, [x, 0, 0], { ax: 'x' }); });
      probe('cryogas', 'cryo', C, [0, 8, 20], [-12, .2, 0], p => { tube(p, 'copper', -156, -9, .12, .2, { n: 60, seg: 12 }); const P = []; for (let i = 0; i <= 160; i++) { const x = -44 + 30 * i / 160, a = i / 160 * Math.PI * 24; P.push([x, .34 * Math.cos(a), .34 * Math.sin(a)]); } p.pipe('copper', P, .08, { n: 320, seg: 6 }); p.lathe('brass', [[.05, -9], [.3, -9], [.3, -8], [.1, -7], [.05, -7], [.05, -9]], null, { ax: 'x', seg: 20 }); });
      probe('cryovac', 'cryo', C, [0, -8, 20], [-70, -.6, 0], p => tube(p, 'titanium#aeb6c0', -150, -30, .48, .58, { n: 50, seg: 24 }));
      probe('cryotc', 'cryo', C, [0, -14, 20], [-20, -.45, 0], p => { p.pipe('solder', [[-156, -.45, .1], [-30, -.45, .1], [-5, -.4, 0]], .07, { n: 80, seg: 8 }); p.ball('solder', .16, [-5, -.4, 0], { n: 10 }); });
      probe('cryohandle', 'cryo', C, [-26, 0, 20], [-164, 6, 0], p => { p.lathe('plastic#6c7cc4', [[.9, -184], [5.5, -183], [6.2, -166], [5, -154], [.9, -148]], null, { ax: 'x', seg: 40 }); p.pipe('steel#9aa1a8', [[-183, 1, 0], [-196, 2, 0], [-206, 5, 0]], 1.8, { n: 30, seg: 14 }); p.pipe('plastic#2b2f35', [[-183, -2, 0], [-194, -4, 0], [-204, -8, 0]], 1.2, { n: 30, seg: 10 }); });
      probe('cryo2', 'cryo', [AT.cryo[0], AT.cryo[1] - 16, 0], [0, -10, 20], [-60, .9, 0], p => { tube(p, 'steel#cdd4da', -150, -3, .5, .85, { n: 60, seg: 28 }); rod(p, 'steel#cdd4da', -3, 0, x => Math.max(.03, .85 * -x / 3), { n: 10, seg: 28 }); p.lathe('plastic#6c7cc4', [[.5, -184], [5.5, -183], [6.2, -166], [5, -154], [.85, -148]], null, { ax: 'x', seg: 36 }); });
      K.part('pad', { sys: 'body', cut: false, t: C_, to: [-30, 0, 20], pin: [-148, -96, 2] }, p => { p.box('steel#b9c0c6', [52, 74, .6], [-148, -96, 0], { r: .2 }); p.box('gel#8fd0ff', [58, 82, 1.2], [-148, -96, -1], { r: .5 }); p.box('plastic#2b2f35', [10, 8, 3], [-148, -55, 1], { r: 1 }); p.pipe('plastic#2b2f35', [[-148, -52, 1], [-144, -34, 1], [-130, -26, 1]], 1.4, { n: 30, seg: 12 }); });
      // ---------- only while it is used ----------
      K.part('wall', { sys: 'body', pin: [-60, 20, 0] }, p => { const c = [4, 0, 0]; O.layer(p, 'skin', c, 67, 69.5, 148, 212, 24, 40); O.layer(p, 'fat', c, 60, 67, 148, 212, 24, 40); O.layer(p, 'muscle', c, 55, 60, 148, 212, 24, 40); });
      K.part('track', { sys: 'body', cut: false, film: false, pin: [-30, 1.6, .5], tag: false }, p => rod(p, 'dark#4a2a22', -63, -14, () => 1, { n: 30, seg: 12 }));
    },
    monitor: { kind: 'xray', name: 'Radiograph', at: [-40, -80, 0], size: 320, plain: true, text: 'the three probes and the ground pad on the table' },
    use: {
      legs: 5, cut: '', floor: null, secs: [2.6, 3.4, 4, 5, 3, 4],
      only: ['wall', 'track'], without: [],
      set: [{ k: 'method', t: 'Energy', v: 'mw', list: [['rf', 'Radiofrequency'], ['mw', 'Microwave'], ['cryo', 'Cryoablation, two probes']] }, { k: 'min', t: 'Minutes at full power', v: '8', list: [['4', '4'], ['8', '8'], ['12', '12']] }, { k: 'vessel', t: 'A large vein beside the tumour', v: 'no', list: [['no', 'No'], ['yes', 'Yes']] }],
      view: { box: [[-8, 0, 0], [118, 80, 30]], dir: [.02, .05, 1] },
      look: [{ box: [[-10, 0, 0], [122, 82, 30]], dir: [.02, .05, 1] }, { box: [[-10, 0, 0], [110, 70, 24]], dir: [.02, .05, 1] }, { box: [[-4, 0, 0], [76, 54, 16]], dir: [.02, .05, 1] }, { box: [[0, 0, 0], [70, 52, 16]], dir: [.02, .05, 1] }, { box: [[0, 0, 0], [66, 48, 14]], dir: [0, 0, 1] }, { box: [[-16, 0, 0], [110, 70, 24]], dir: [.02, .05, 1] }],
      at(Bn, u, s) {
        const q = state(u, s), Z = zone(q), key = [q.m, q.vessel, q.min, q.off > .5].join();
        const shift = (m, dy) => (x, y, z, out) => { const at = AT[m]; out[0] = x - at[0] + TIP + q.travel; out[1] = y - at[1] + dy; out[2] = z + .6; };
        for (const [ids, m, dy] of [[['rftip', 'rfshaft', 'rfcool', 'rftc', 'rfhandle'], 'rf', 0], [['mwtip', 'mwantenna', 'mwchoke', 'mwjacket', 'mwhandle'], 'mw', 0], [['cryoshaft', 'cryogas', 'cryovac', 'cryotc', 'cryohandle'], 'cryo', 6]]) for (const id of ids) { if (q.m === m) Bn.morph(id, shift(m, dy), q.travel.toFixed(1)); Bn.away(id, q.m !== m || u < .15 || u > 4.84); }
        Bn.morph('cryo2', (x, y, z, out) => { out[0] = x - AT.cryo[0] + TIP + q.travel; out[1] = y - (AT.cryo[1] - 16) - 6; out[2] = z + .6; }, q.travel.toFixed(1));
        Bn.away('cryo2', q.m !== 'cryo' || u < .15 || u > 4.84);
        Bn.away('pad', true); Bn.away('vessel', !q.vessel); Bn.tint('liver', '#702a22', 1);
        const zr = (x, y) => Math.max(RT, Math.min(RP - .5, rad(Z.R, x, y)));
        const zmap = (x, y) => { const r0 = Math.hypot(x, y) || 1e-6, f = RT + (r0 - 1) * (zr(x, y) - RT); return [x / r0 * f, y / r0 * f]; };
        const tmap = (x, y) => { const r0 = Math.hypot(x, y) || 1e-6, a = zr(x, y), f = a + (r0 - RT) / (RP - RT) * (RP - a); return [x / r0 * f, y / r0 * f]; };
        const bend = f => (x, y, z, out) => { const p = f(x, y); out[0] = p[0]; out[1] = p[1]; out[2] = z; };
        Bn.morph('zone', bend(zmap), key); Bn.morph('tissue', bend(tmap), key);
        Bn.tint('zone', (x, y, z, rgb) => { const p = zmap(x, y); heatColour(Z, q, p[0], p[1], false, rgb); });
        Bn.tint('tissue', (x, y, z, rgb) => { const p = tmap(x, y); heatColour(Z, q, p[0], p[1], false, rgb); });
        Bn.tint('tumour', (x, y, z, rgb) => heatColour(Z, q, x, y, true, rgb));
        const big = Z.R.reduce((a, b) => Math.max(a, b), 0);
        Bn.away('zone', big <= RT);
        Bn.morph('edge', (x, y, z, out) => { const r0 = Math.hypot(x, y) || 1e-6, f = Math.max(.5, rad(Z.R, x, y)) + (r0 - 10.3); out[0] = x / r0 * f; out[1] = y / r0 * f; out[2] = z + .3; }, key);
        Bn.away('edge', big < 3); Bn.away('margin', u > 4.1 && u < 0);
        const len = 49 * q.track;
        Bn.morph('track', (x, y, z, out) => { out[0] = x < -14 - len ? -14 - len : x; out[1] = y + (q.m === 'cryo' ? 6 : 0); out[2] = z; }, len.toFixed(1) + q.m);
        Bn.away('track', len < 1 || q.m === 'cryo');
      },
      read(u, s) {
        const q = state(u, s), Z = zone(q), L_ = [['Time at full power', `${q.min.toFixed(q.min % 1 ? 1 : 0)} min`]];
        if (q.min) L_.push([Z.cold ? 'Warmest point of the tumour edge' : 'Coolest point of the tumour edge', `${Math.round(Z.worst)} °C`, (Z.cold ? Z.worst <= -20 : Z.worst >= 60) ? 'good' : 'warn']);
        if (q.min) L_.push(['Killed zone across', !Z.across ? 'none yet' : Z.cold ? `about ${Math.round(Z.across)} by ${Math.round(Z.other)} mm` : `about ${Math.round(Z.across)} mm`]);
        if (q.min) L_.push(['Smallest margin', Z.margin >= 0 ? `${Math.round(Z.margin)} mm` : 'tumour left alive', Z.margin >= 5 ? 'good' : 'warn']);
        if (q.vessel) L_.push(['The vein', 'carries heat away', 'warn']);
        return L_;
      },
      rest: { kind: 'xray', name: 'Radiograph', at: [-40, -80, 0], size: 320, plain: true, text: 'the three probes and the ground pad on the table' },
      watch: (u, s) => ({ kind: 'ct', name: 'CT', at: [0, 45, -.3], u: [1, 0, 0], v: [0, -1, 0], size: 100, level: 60, width: 320, text: u < 1 ? 'planning: the tumour and the way in' : u < 4 ? 'the probe in the tumour' : 'the treated zone, darker than liver' }),
    },
  };
})();
