// Aortic stent graft for an infrarenal abdominal aortic aneurysm: bifurcated main body with a short gate, bare top stent with barbs,
// two iliac limbs, delivery systems, moulding balloon; its use, and where endoleaks run.
// Facts the shapes and the use follow (no maker's drawing was used):
//   polyester fabric on nitinol stents, bare suprarenal stent with anchor pins, markers on fabric edge and gate                      (FDA IFU P100021, Endurant II)
//   neck at least 10 mm long, angle at most 60 degrees, distal fixation at least 15 mm, neck 19 to 32 mm, iliac 8 to 25 mm, sheaths 14 to 20 F   (same)
//   aortic parts oversized about 10 to 20 %, limbs about 10 to 25 %; order: main body, gate, limb, remaining limb                   (same)
//   endoleak types I to V; I and III are high pressure and treated at once, II comes from side branches                               (review PMC13257662)
// The aneurysm, all lengths of the graft, the sac pressures and the balloon are teaching values.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, rod, smooth, hill } = IR, TAU = 2 * Math.PI, PI = Math.PI;
  const CR = 5, T = pts => Kit.track(pts.map(p => [p[0], p[1], p[2] || 0]), { n: 160 });
  // ---------- ways through the body, from below upwards. +x the patient's left, +y the head ----------
  const side = k => T([[44 * k, -172], [30 * k, -132], [19 * k, -96], [12 * k, -76], [6.5 * k, -54], [6.5 * k, -28], [4.5 * k, -4], [.4 * k, 26], [0, 60], [0, 120]]);
  const WR = side(-1), WL = side(1);
  const sAt = (way, y) => { const q = new Array(12); let a = 0, b = way.len; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; way.at(m, q); if (q[1] < y) a = m; else b = m; } return a; };
  // ---------- the graft: diameter, length, rings; where it lies when open ----------
  const C = {
    top: { dia: 27, len: 13, rings: 1, crowns: 6, way: T([[0, 44.5], [0, 57.5]]), from: -13, side: WR },
    trunk: { dia: 25, len: 50, rings: 5, crowns: 8, way: T([[0, -5.5], [0, 44.5]]), from: 0, side: WR },
    ipsi: { dia: 14, len: 56, rings: 7, crowns: 6, way: T([[-10, -64], [-6.5, -52], [-6.5, -28], [-6.5, -4]]), from: 48, side: WR },
    gate: { dia: 14, len: 26, rings: 3, crowns: 6, way: T([[6.5, -30], [6.5, -4]]), from: 48, side: WR },
    limbc: { dia: 14.5, len: 84, rings: 10, crowns: 6, way: T([[19.5, -96], [12, -76], [6.5, -54], [6.5, -28], [6.5, -12]]), from: 0, side: WL },
    limbi: { dia: 14.5, len: 48, rings: 6, crowns: 6, way: T([[-19.5, -96], [-12, -76], [-8, -60], [-6.5, -48]]), from: 0, side: WR },
  };
  for (const c of Object.values(C)) c.M = MESH.stent({ rings: c.rings, crowns: c.crowns, len: c.len, dia: c.dia, crimp: CR, short: 0, w: .34, t: .3, link: 99, fill: .66 });
  C.top.M = MESH.stent({ rings: 1, crowns: 6, len: 13, dia: 27, crimp: CR, short: 0, w: .45, t: .4, fill: .95 });
  // where each lies on the table: x of its upper end, height y
  const TAB = { top: [-117, 34], trunk: [-130, 34], ipsi: [-178, 27.5], gate: [-178, 40.5], limbc: [-240, 46], limbi: [-240, 25] };
  const tablePlace = y => (x, th, r, o) => { o[0] = x; o[1] = y + r * Math.cos(th); o[2] = r * Math.sin(th); return o; };
  const tableShape = id => ({ D: () => C[id].dia, x: TAB[id][0], place: tablePlace(TAB[id][1]) });
  /** The shape of a part on its way into the body. rel: how far (mm from its upper end) it has been let out; tip: distance on its side way of the graft top. */
  const bodyShape = (id, rel, tip, o = {}) => {
    const c = C[id], qa = new Array(12), qb = new Array(12), top = c.way.len - (o.drop || 0);
    const k = d => rel >= c.len + 8 ? 1 : smooth((rel - d) / 8, 0, 1);
    return {
      D: d => { const full = o.D ? o.D(d) : c.dia; return CR + (full - CR) * k(d); }, x: top,
      place: (x, th, r, out) => {
        const d = top - x, f = k(d); c.way.at(x, qa); c.side.at(tip - c.from - d, qb);
        const cs = r * Math.cos(th), sn = r * Math.sin(th);
        for (let i = 0; i < 3; i++) out[i] = (qb[i] + (qa[i] - qb[i]) * f) + (qb[3 + i] + (qa[3 + i] - qb[3 + i]) * f) * cs + (qb[6 + i] + (qa[6 + i] - qb[6 + i]) * f) * sn;
        // while the balloon works, the front of the fabric is taken away so that it can be seen
        if (o.half) { const c2 = qb[2] + (qa[2] - qb[2]) * f; if (out[2] > c2) out[2] = c2 + (out[2] - c2) * .03; }
        return out;
      },
    };
  };
  const fabric = (id, S, ns) => MESH.sleeve(S, 0, C[id].len, -.55, .22, { ns: ns || Math.max(10, Math.round(C[id].len / 3)), nt: 26 });
  const stents = (id, S) => C[id].M.geo(S, 4);
  /** Barbs: small hooks on the lower crowns of the bare stent, pointing outwards and down. */
  const barbs = S => { const g = { p: [], n: [], u: [], i: [] }, c = C.top, a = [0, 0, 0], b = [0, 0, 0], e = [0, 0, 0]; for (let i = 0; i < 8; i++) { const th = i / 8 * TAU, d = c.len * .62, r = S.D(d) / 2; S.place(S.x - d, th, r, a); S.place(S.x - d - 1.3, th, r + 1.5, b); S.place(S.x - d + .1, th + .5 / Math.max(3, r), r, e); const u = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], l = Math.hypot(...u) || 1; MESH.bar(g, [a.slice(), b.slice()], [u.map(v => v / l), u.map(v => v / l)], .35, .35, false); } return g; };

  // ---------- the patient's vessels ----------
  const AO = T([[0, -55], [0, -20], [0, 20], [0, 60], [0, 96]]), AL = AO.len, yOf = v => 96 - v;
  const aoD = y => 22 + 33 * hill(y, -14, 34, .65) + 2.5 * hill(y, -55, 14, .3);
  const lumD = y => Math.min(aoD(y), 31 - 6 * hill(y, -48, 14, .2));
  const BR = {
    renl: { way: [[9, 50, 0], [22, 51, -3], [34, 46, -9], [46, 45, -13]], d: 6.2 }, renr: { way: [[-9, 47.5, 0], [-22, 48, -3], [-34, 42, -9], [-46, 41, -13]], d: 6.2 },
    sma: { way: [[-1, 63, 9], [-3, 61, 17], [-6, 50, 20], [-8, 38, 21]], d: 6.5 },
    ima: { way: [[9, -32, 22], [14, -37, 25], [21, -52, 20], [28, -68, 15]], d: 2.6 },
    lum1: { way: [[4, -4, -26], [14, -5, -29], [28, -2, -30], [42, -3, -26]], d: 2.4 }, lum2: { way: [[-4, -4, -26], [-14, -5, -29], [-28, -2, -30], [-42, -3, -26]], d: 2.4 },
    lum3: { way: [[4, -28, -23], [14, -29, -26], [28, -26, -28], [42, -27, -24]], d: 2.4 }, lum4: { way: [[-4, -28, -23], [-14, -29, -26], [-28, -26, -28], [-42, -27, -24]], d: 2.4 },
  };
  const ILI = k => T([[44 * k, -172], [30 * k, -132], [19 * k, -96], [12 * k, -76], [3.5 * k, -52]]);
  const ILS = [ILI(-1), ILI(1)];
  const iliD = way => v => { const s = way.len - v, q = way.at(s, new Array(12)); return 9 + 3.5 * smooth(q[1], -100, -82) + 1.5 * hill(q[1], -52, 8, .3); };
  const INT = k => T([[19 * k, -96, 0], [16 * k, -108, -6], [13 * k, -122, -10], [12 * k, -138, -11]]);
  const vessel = (way, dia, a, b, o) => MESH.sleeve({ D: typeof dia === 'function' ? dia : () => dia, x: way.len, place: MESH.along(way) }, 0, way.len, a, b, o);

  const state = (u, s) => {
    const leg = Bench.leg, leak = s.leak;
    // main body
    const sTop = sAt(WR, 44.5), up = leg(u, 1.05, 1.9), tip = sAt(WR, -150) + (sTop - sAt(WR, -150)) * up;
    const relMain = u < 2.1 ? 0 : 82 * leg(u, 2.15, 2.75), relTop = u < 2.1 ? 0 : 21 * leg(u, 2.8, 2.97), relIpsi = u < 5.05 ? Math.max(0, relMain - 48) * .15 : 4 + 70 * leg(u, 5.1, 5.45);
    // contralateral limb, then the ipsilateral extension
    const upC = leg(u, 4.05, 4.45), topC = sAt(WL, -12), tipC = sAt(WL, -150) + (topC - sAt(WL, -150)) * upC, relC = 100 * leg(u, 4.5, 4.93);
    const upI = leg(u, 5.45, 5.65), topI = sAt(WR, -48), tipI = sAt(WR, -150) + (topI - sAt(WR, -150)) * upI, relI = 64 * leg(u, 5.68, 5.95);
    const sealed = leak === 'no';
    const sacP = u < 2.9 ? 100 : u < 6 ? 100 - 45 * leg(u, 3, 5.9) : { no: 30, I: 95, II: 55, III: 95 }[leak];
    return { u, leak, tip, relMain, relTop, relIpsi, tipC, relC, tipI, relI, sacP, sealed, done: u >= 6 };
  };
  /** Wall tension of a thin tube: pressure x radius, in newton per metre. */
  const tension = (mmHg, r) => mmHg * 133.3 * r / 1000;
  const neckD = 22, trunkD = leak => u => leak === 'I' ? 25 - 5.2 * (1 - smooth(u, 8, 22)) : 25;

  MACHINES.evar = {
    id: 'evar', unit: 1, floor: -52, ao: .012, dot: .5,
    view: { dir: [.05, .28, 1], open: [.1, .35, 1], laid: [0, 1, .22], cut: [.05, .22, 1], list: ['handle', 'gsheath', 'nose'], list2: ['gcover', 'trunk', 'top', 'ipsi', 'gate', 'limbc', 'limbi', 'handle', 'wheel', 'slider', 'balloon', 'eptfe'] },
    cut: { a: [0, 0, 1], b: [0, 1, 0], at: [0, 0, 0], range: 24 },
    systems: [['graft', 'Stent graft'], ['dev', 'Delivery system'], ['tools', 'Catheters and balloon'], ['body', 'Aorta and branches']],
    build(K) {
      // ---------- the graft ----------
      const gp = (id, key, name, extra) => K.part(key, { sys: 'graft', t: [.25, .9], to: id === 'gate' ? [0, 90, 0] : id === 'ipsi' ? [0, 68, 0] : id === 'trunk' ? [0, 81, 0] : [-14, 86, 0], pin: [TAB[id][0] - C[id].len / 2, TAB[id][1] + C[id].dia / 2, 0], look: [.2, .35, 1] }, p => { const S = tableShape(id); p.put('dacron', fabric(id, S)); p.put('nitinol', stents(id, S)); if (extra) extra(p, S); });
      K.part('top', { sys: 'graft', t: [.3, .95], to: [16, 86, 0], pin: [TAB.top[0] - 4, TAB.top[1] + 13.5, 0], look: [.3, .35, 1] }, p => { const S = tableShape('top'); p.put('nitinol', stents('top', S)); p.put('nitinol', barbs(S)); });
      gp('trunk', 'trunk'); gp('ipsi', 'ipsi'); gp('gate', 'gate'); gp('limbc', 'limbc'); gp('limbi', 'limbi');
      const ring = (p, id, d, n) => { const S = tableShape(id); for (let i = 0; i < n; i++) { const th = i / n * TAU + .4, r = S.D(d) / 2 - .2, a = [0, 0, 0]; S.place(S.x - d, th, r, a); p.ball('platinum', .75, a.slice()); } };
      K.part('gmarks', { sys: 'graft', t: [.3, .95], to: [0, 98, 0], pin: [TAB.gate[0] - 25, TAB.gate[1] + 7, 1], look: [.2, .4, 1] }, p => { ring(p, 'trunk', 1, 4); ring(p, 'gate', C.gate.len - .8, 4); ring(p, 'limbc', 1, 2); ring(p, 'limbc', C.limbc.len - .8, 2); ring(p, 'limbi', C.limbi.len - .8, 2); });
      K.part('eptfe', { sys: 'graft', aside: true, t: [.3, .9], to: [8, 88, 0], pin: [-88, 52, 1], look: [.2, .3, 1] }, p => { const S = { D: () => 14, x: -76, place: tablePlace(45) }; p.put('eptfe', MESH.sleeve(S, 0, 26, -.55, .22, { ns: 14, nt: 30 })); p.put('nitinol', MESH.stent({ rings: 3, crowns: 6, len: 26, dia: 14, crimp: CR, short: 0, w: .34, t: .3, link: 99, fill: .66 }).geo(S, 4)); });
      // ---------- delivery system of the main body, 18 F ----------
      K.part('nose', { sys: 'dev', t: [.2, .75], to: [18, 0, 0], pin: [-6, 2, 0], look: [.4, .3, 1] }, p => tube(p, 'pebax#8b8f96', -24, 0, .55, x => 3 - 2.4 * smooth(x, -21, 1), { n: 30, seg: 28 }));
      K.part('spindle', { sys: 'dev', t: [.3, .85], to: [6, -9, 0], pin: [-26, -1.6, 1], look: [.3, .2, 1] }, p => { tube(p, 'steel', -29, -24, .7, 1.5, { n: 4, seg: 24 }); for (let i = 0; i < 6; i++) p.in([-26.5, 0, 0], [i * 60, 0, 0], () => p.box('steel', [3.6, .5, .5], [.6, 1.9, 0], { r: .12, rot: [0, 0, -14] })); });
      K.part('core', { sys: 'dev', t: [.3, .9], to: [0, -13, 0], pin: [-120, -.8, .5], look: [.2, .3, 1] }, p => { tube(p, 'pebax#d98a2b', -316, -29, .55, 1.15, { n: 70, seg: 12 }); tube(p, 'pebax#d98a2b', -118, -110, 1.15, 2.6, { n: 4, seg: 24 }); });
      K.part('gsheath', { sys: 'dev', t: [.2, .8], to: [0, 11, 0], pin: [-150, 3, 0], look: [.2, .35, 1] }, p => { tube(p, 'nylon#b9c9da', -262, -21, 2.72, 3, { n: 80, seg: 26 }); tube(p, 'platinum', -23, -21, 3.005, 3.1, { n: 3, seg: 30 }); });
      K.part('handle', { sys: 'dev', t: [.05, .55], to: [-6, -16, 16], pin: [-286, 9, 4], look: [.2, .35, 1] }, p => { tube(p, 'cover#dfe6ee', -296, -262, 3.05, x => 7.5 - 4 * smooth(x, -268, -262), { n: 30, seg: 40 }); for (let i = 0; i < 6; i++) p.torus('rubber#2e6da4', 7.6, .75, [-292 + i * 3.4, 0, 0], { ax: 'x' }); tube(p, 'cover#c3ccd6', -330, -310, 1.2, 4.6, { n: 6, seg: 36 }); p.decal(L.text('Radyssey Aorta 18 F', { px: 34, c: '#24425f' }), 24, [-279, 0, 7.6]); });
      K.part('slider', { sys: 'dev', t: [.1, .65], to: [0, 16, 0], pin: [-303, 8, 1], look: [.2, .4, 1] }, p => { tube(p, 'plastic#3f8fd0', -309, -297, 3.1, 7.8, { n: 6, seg: 40 }); for (let i = 0; i < 16; i++) p.in([-303, 0, 0], [i * 22.5, 0, 0], () => p.box('plastic#2d6fa8', [10, .8, 1], [0, 7.9, 0], { r: .25 })); p.box('plastic#e8a13a', [4, 3.4, 2.6], [-300, -9, 0], { r: .8 }); });
      K.part('wheel', { sys: 'dev', t: [.1, .65], to: [-22, 0, 0], pin: [-333, 6, 1], look: [-.2, .4, 1] }, p => { tube(p, 'plastic#c23b34', -340, -330, 1.2, 6.2, { n: 5, seg: 36 }); for (let i = 0; i < 18; i++) p.in([-335, 0, 0], [i * 20, 0, 0], () => p.box('plastic#a32f29', [8, .7, .9], [0, 6.3, 0], { r: .2 })); });
      // ---------- limb delivery, balloon, catheters, wires ----------
      const at2 = (id, y, o, f) => K.part(id, o, p => p.in([0, y, 0], null, () => f(p)));
      at2('lnose', -18, { sys: 'dev', t: [.2, .75], to: [18, -4, 0], pin: [-6, -16, 0], look: [.4, .3, 1] }, p => tube(p, 'pebax#8b8f96', -18, 0, .5, x => 2.35 - 1.8 * smooth(x, -15, 1), { n: 24, seg: 24 }));
      at2('lsheath', -18, { sys: 'dev', t: [.2, .8], to: [0, -7, 0], pin: [-100, -15.6, 0], look: [.2, .35, 1] }, p => { tube(p, 'nylon#c8d6e4', -240, -15, 2.1, 2.34, { n: 70, seg: 22 }); tube(p, 'platinum', -17, -15, 2.345, 2.44, { n: 3, seg: 26 }); tube(p, 'cover#dfe6ee', -266, -240, 1, 5.2, { n: 14, seg: 30 }); tube(p, 'pebax#d98a2b', -276, -18, .55, .9, { n: 60, seg: 8 }); });
      at2('balloon', -34, { sys: 'tools', t: [.15, .7], to: [0, -9, 0], pin: [-14, -25, 0], look: [.2, .35, 1] }, p => { p.put('nylon#e8d7b0', MESH.sleeve({ D: s => 1.6 + 19 * Math.pow(Math.max(0, Math.sin(PI * s / 26)), .7), x: -4 }, 0, 26, 0, .18, { ns: 30, nt: 34 })); p.put('contrast', MESH.sleeve({ D: () => 1.6, x: -4 }, 0, 26, 0, s => .05 + 8.9 * Math.pow(Math.max(0, Math.sin(PI * s / 26)), .7), { ns: 30, nt: 30 })); tube(p, 'pebax#c23b7a', -260, 0, .55, .8, { n: 80, seg: 10 }); tube(p, 'platinum', -10, -8.6, .82, 1.05, { n: 3, seg: 20 }); tube(p, 'platinum', -25, -23.6, .82, 1.05, { n: 3, seg: 20 }); IR.luerF(p, [-260, 0, 0], [0, 180, 0], { mat: 'plastic#f2f5f7' }); });
      const PT = [[-16, 0], [-6, 0], [-1, .8], [2, 3.4], [0, 6.6], [-3.6, 6.6], [-5.6, 4.2], [-4.4, 2], [-2.2, 2.2]];
      at2('pigtail', -48, { sys: 'tools', t: [.1, .65], to: [0, -10, 0], pin: [-2, -41, 0], look: [.2, .3, 1] }, p => { p.put('pebax#3f9b6a', Kit.G.rod([[-260, 0, 0], [-60, 0, 0]].concat(PT.map(q => [q[0], q[1], 0])), .72, { n: 130, seg: 8 })); IR.luerF(p, [-260, 0, 0], [0, 180, 0], { mat: 'plastic#3f9b6a' }); });
      at2('angled', -60, { sys: 'tools', t: [.1, .65], to: [0, -10, 0], pin: [-6, -57, 0], look: [.2, .3, 1] }, p => { p.put('pebax#7a5ac8', Kit.G.rod([[-260, 0, 0], [-80, 0, 0], [-10, 0, 0], [-4, .6, 0], [0, 3.6, 0]], .7, { n: 120, seg: 8 })); IR.luerF(p, [-260, 0, 0], [0, 180, 0], { mat: 'plastic#7a5ac8' }); });
      K.part('wirer', { sys: 'tools', t: [.05, .6], to: [0, 22, 0], pin: [14, .5, 0] }, p => p.in([36, 0, 0], null, () => IR.wire(p, 400, .889, { floppy: 34, n: 80 })));
      at2('wirel', -72, { sys: 'tools', t: [.05, .6], to: [0, -8, 0], pin: [14, -71.5, 0] }, p => p.in([36, 0, 0], null, () => IR.wire(p, 400, .889, { floppy: 40, n: 80 })));

      // ---------- the vessels ----------
      const aw = (a, b) => vessel(AO, v => aoD(yOf(v)), a, b, { ns: 60, nt: 36 });
      K.part('aorta', { sys: 'body', pin: [27, -14, 0] }, p => { p.put('intima', aw(0, .25)); p.put('artery', aw(.25, 1.25)); p.put('fascia#d9bfa6', aw(1.5, .5)); });
      K.part('thrombus', { sys: 'body', pin: [-20, -14, 0] }, p => p.put('clot', vessel(AO, v => lumD(yOf(v)), 0, v => Math.max(.02, (aoD(yOf(v)) - lumD(yOf(v))) / 2 - .02), { ns: 60, nt: 36 })));
      const branch = (id, key, o) => { const b = BR[key], w = T(b.way); return K.part(id, Object.assign({ sys: 'body', pin: b.way[2] }, o), p => { p.put('intima', vessel(w, b.d, -.05, .15, { ns: 30, nt: 20 })); p.put('artery', vessel(w, b.d, .1, .65, { ns: 30, nt: 20 })); }); };
      K.part('renals', { sys: 'body', pin: BR.renl.way[2] }, p => { for (const key of ['renl', 'renr']) { const b = BR[key], w = T(b.way); p.put('artery', vessel(w, b.d, .05, .7, { ns: 34, nt: 22 })); } });
      branch('sma', 'sma', { cut: false }); branch('ima', 'ima', { cut: false });
      K.part('lumbars', { sys: 'body', pin: BR.lum2.way[2] }, p => { for (const k of ['lum1', 'lum2', 'lum3', 'lum4']) p.put('artery', vessel(T(BR[k].way), BR[k].d, .05, .5, { ns: 30, nt: 14 })); });
      K.part('iliacs', { sys: 'body', pin: [-31, -132, 0] }, p => { for (const w of ILS) { p.put('intima', vessel(w, iliD(w), 0, .2, { ns: 60, nt: 30 })); p.put('artery', vessel(w, iliD(w), .2, .8, { ns: 60, nt: 30 })); } for (const k of [-1, 1]) p.put('artery', vessel(INT(k), 6, .1, .6, { ns: 24, nt: 18 })); });
      const rodW = (w, dia, o) => vessel(w, dia, 0, typeof dia === 'function' ? v => Math.max(.02, dia(v) / 2) : dia / 2, o);
      // contrast: everything that fills before the graft is in
      const thin = (w, dia, o) => MESH.sleeve({ D: () => .04, x: w.len, place: MESH.along(w) }, 0, w.len, 0, typeof dia === 'function' ? v => Math.max(.02, dia(v) / 2 - .15) : dia / 2 - .1, o);
      K.part('dye', { sys: 'body', cut: false, tag: false }, p => { p.put('contrast', thin(AO, v => lumD(yOf(v)), { ns: 56, nt: 24 })); for (const w of ILS) p.put('contrast', thin(w, iliD(w), { ns: 50, nt: 20 })); for (const k of ['renl', 'renr', 'sma']) p.put('contrast', thin(T(BR[k].way), BR[k].d, { ns: 20, nt: 12 })); for (const k of [-1, 1]) p.put('contrast', thin(INT(k), 6, { ns: 16, nt: 12 })); });
      K.part('dyeg', { sys: 'body', cut: false, tag: false }, p => { p.put('contrast', thin(T([[0, 45], [0, 96]]), 22, { ns: 16, nt: 24 })); for (const id of ['trunk', 'ipsi', 'gate', 'limbc', 'limbi']) p.put('contrast', thin(C[id].way, C[id].dia - 2, { ns: 34, nt: 22 })); });
      K.part('dyeb', { sys: 'body', cut: false, tag: false }, p => { for (const k of ['ima', 'lum1', 'lum2', 'lum3', 'lum4']) p.put('contrast', thin(T(BR[k].way), BR[k].d, { ns: 20, nt: 10 })); });
      K.part('leakdye', { sys: 'body', cut: false, tag: false }, p => p.put('contrast', Kit.G.swarm(70, 1.7, { rough: .4, seed: 4 })));

      // ---------- flow ----------
      const line = pts => ({ path: pts }), along = (w, n, off = 0, a = 0, b = 1) => Array.from({ length: n }, (_, i) => { const q = w.at((a + (b - a) * i / (n - 1)) * w.len, new Array(12)); return [q[0] + q[3] * off, q[1] + q[4] * off, q[2] + q[5] * off]; });
      const down = pts => pts.slice().reverse();
      const before = [-6, -2, 3, 7].map(x => line([[x * .4, 92, 0], [x * .5, 40, 0], [x, 8, -1], [x * 1.7, -18, -2], [x, -44, 0], [x < 0 ? -9 : 9, -68, 0], [x < 0 ? -20 : 20, -98, 0], [x < 0 ? -44 : 44, -170, 0]]));
      const after = [];
      for (const [k, x] of [[-1, -3], [-1, 2], [1, -2], [1, 3]]) after.push(line([[x * .8, 92, 0], [x, 40, 0], [6.5 * k + x * .5, -4, 0], [6.5 * k + x * .5, -52, 0], [12 * k + x * .2, -76, 0], [19 * k, -98, 0], [44 * k, -170, 0]]));
      const ren = [along(T(BR.renl.way), 10), along(T(BR.renr.way), 10)].map(line);
      const leaks = {
        I: [line([[10, 70, 0], [10.6, 45, 0], [11.4, 34, 0], [14, 20, -2], [20, 0, -5], [18, -20, -6], [8, -34, -8]]), line([[-10, 70, 0], [-10.6, 45, 0], [-11.5, 33, -1], [-16, 16, -5], [-21, -6, -8], [-12, -30, -10]])],
        II: ['lum1', 'lum2', 'lum3', 'lum4'].map(k => { const b = BR[k].way; return line(down(b).concat([[b[0][0] * 1.5, b[0][1] + (b[0][1] < -16 ? 8 : -8), -15], [b[0][0] * .5, -16, -16]])); }).concat([line(down(BR.ima.way).concat([[6, -30, 16], [-4, -22, 16]]))]),
        III: [line([[6.5, -6, 0], [6.5, -29, 0], [9, -32, 1], [16, -28, -4], [21, -12, -7], [14, 4, -10]]), line([[5, -6, -2], [6, -29, -4], [6, -33, -8], [0, -30, -14], [-14, -18, -12], [-18, 0, -8]])],
      };
      const flow = (id, paths) => K.flow({ id, name: { pre: 'Blood before', sealed: 'Blood after', leakI: 'Leak type I', leakII: 'Type II', leakIII: 'Type III' }[id], color: '#ff5a4d', until: .1, r: .75, speed: 60, parts: [], paths });
      flow('pre', before.concat(ren)); flow('sealed', after.concat(ren)); for (const k of ['I', 'II', 'III']) flow('leak' + k, after.concat(ren, leaks[k]));
    },
    monitor: { kind: 'xray', at: [-110, 20, 0], size: 190, plain: true, iodine: .5, text: 'the graft and its delivery system on the table' },
    use: {
      legs: 7, cut: 'half', floor: null, only: ['aorta', 'thrombus', 'renals', 'sma', 'ima', 'lumbars', 'iliacs', 'dye', 'dyeg', 'dyeb', 'leakdye'], without: ['eptfe'], secs: [3, 3.6, 6, 4, 5.5, 4.5, 6, 4],
      set: [{ k: 'leak', t: 'How it ends', v: 'no', list: [['no', 'Sealed'], ['I', 'Endoleak type I'], ['II', 'Type II'], ['III', 'Type III']] }],
      view: { box: [[0, -36, 0], [120, 210, 40]], dir: [0, .02, 1] },
      look: [{ box: [[0, -30, 0], [120, 200, 40]], dir: [0, .02, 1] }, { box: [[-8, -40, 0], [100, 190, 40]], dir: [.06, .03, 1] }, { box: [[0, 20, 0], [80, 96, 40]], dir: [.08, .04, 1] }, { box: [[6, -34, 0], [66, 90, 40]], dir: [-.06, .06, 1] }, { box: [[6, -42, 0], [90, 140, 40]], dir: [.06, .03, 1] }, { box: [[-8, -48, 0], [90, 140, 40]], dir: [-.06, .03, 1] }, { box: [[0, -30, 0], [100, 180, 40]], dir: [0, .04, 1] }, { box: [[0, -22, 0], [110, 170, 40]], dir: [.05, .03, 1] }],
      flow: (u, s) => u < 2.3 ? 'pre' : u < 5.9 ? '' : s.leak === 'no' ? 'sealed' : 'leak' + s.leak,
      at(B, u, s) {
        const q = state(u, s), leg = Bench.leg;
        const open = u >= 6 && u < 6.35;
        const put = (id, S, H) => { if (id === 'top') MESH.write(B, id, { nitinol: [stents(id, S), barbs(S)] }); else MESH.write(B, id, { dacron: [fabric(id, H || S)], nitinol: [stents(id, S)] }); };
        const once = (id, key, f) => { if (B['k_' + id] !== key || B.by.get(id).key_ !== 'u') { B['k_' + id] = key; f(); B.by.get(id).key_ = 'u'; } };
        const drop = q.leak === 'III' ? 21 : 0;
        const onM = u >= 1, onC = u >= 4.02, onI = u >= 5.45;
        for (const id of ['top', 'trunk', 'ipsi', 'gate']) {
          B.away(id, !onM); if (!onM) continue;
          const rel = id === 'top' ? q.relTop : id === 'trunk' ? q.relMain : id === 'gate' ? Math.max(0, q.relMain - 48) : q.relIpsi;
          const D = id === 'trunk' ? trunkD(q.leak) : null;
          once(id, [q.tip.toFixed(1), rel.toFixed(1), q.leak, open].join(), () => put(id, bodyShape(id, rel, q.tip, { D }), bodyShape(id, rel, q.tip, { D, half: open })));
        }
        B.away('limbc', !onC); if (onC) once('limbc', [q.tipC.toFixed(1), q.relC.toFixed(1), q.leak, open].join(), () => put('limbc', bodyShape('limbc', q.relC, q.tipC, { drop }), bodyShape('limbc', q.relC, q.tipC, { drop, half: open })));
        B.away('limbi', !onI); if (onI) once('limbi', [q.tipI.toFixed(1), q.relI.toFixed(1), open].join(), () => put('limbi', bodyShape('limbi', q.relI, q.tipI), bodyShape('limbi', q.relI, q.tipI, { half: open })));
        // the markers travel with what they are sewn to
        B.away('gmarks', !onM); if (onM) {
          once('gmarks', [q.tip.toFixed(1), q.relMain.toFixed(1), q.tipC.toFixed(1), q.relC.toFixed(1), q.tipI.toFixed(1), q.relI.toFixed(1), q.leak].join(), () => {
            const spots = [], add = (id, d, n, S, on) => { for (let i = 0; i < n; i++) { const a = [0, 0, 0]; if (on) S.place(S.x - d, i / n * TAU + .4, S.D(d) / 2 - .2, a); else a.splice(0, 3, 0, 400, 0); spots.push(a); } };
            add('trunk', 1, 4, bodyShape('trunk', q.relMain, q.tip, { D: trunkD(q.leak) }), true); add('gate', C.gate.len - .8, 4, bodyShape('gate', Math.max(0, q.relMain - 48), q.tip), true);
            const c = bodyShape('limbc', q.relC, q.tipC, { drop }), i = bodyShape('limbi', q.relI, q.tipI); add('limbc', 1, 2, c, onC); add('limbc', C.limbc.len - .8, 2, c, onC); add('limbi', C.limbi.len - .8, 2, i, onI);
            B.scatter('gmarks', spots.length, (k, o) => { const home = MACHINES.evar.homes[k]; o[0] = spots[k][0] - home[0]; o[1] = spots[k][1] - home[1]; o[2] = spots[k][2] - home[2]; });
          });
        }
        // ---------- contrast ----------
        const run = u < .8 || u > 6.35, after = u > 6.35;
        B.away('dye', !(run && !after)); B.away('dyeg', !after); B.away('dyeb', !(run && (!after || q.leak === 'II')));
        const leaky = after && q.leak !== 'no'; B.away('leakdye', !leaky);
        if (leaky) B.scatter('leakdye', 70, (i, o) => { const a = (i * .618) % 1, b = (i * .381) % 1; let x, y, z; if (q.leak === 'I') { const k = i % 2 ? 1 : -1; y = 30 - 42 * a; x = k * (11 + 8 * Math.sin(a * PI)) + 3 * (b - .5); z = -8 + 6 * b; } else if (q.leak === 'II') { const k = i % 2 ? 1 : -1, low = i % 4 < 2; x = k * (9 + 7 * b); y = (low ? -28 : -4) + 8 * (a - .5); z = -11 + 9 * a; } else { x = 14.5 + 5 * (b - .5) - (i % 4 === 0 ? 29 * a : 0); y = -32 + 26 * a; z = -3 + 6 * b; } o[0] = x; o[1] = y; o[2] = z; o[3] = .6 + .7 * b; }, q.leak);
        // ---------- delivery systems ----------
        const big = ['nose', 'spindle', 'core', 'gsheath', 'handle', 'slider', 'wheel'], mainOn = u >= 1 && u < 5.5;
        for (const id of big) B.away(id, !mainOn);
        if (mainOn) {
          // nose and spindle move up to let go of the top stent, the cover slides down
          const back = leg(u, 5.2, 5.5), tipNow = q.tip + 26 - back * (q.tip + 26 - sAt(WR, -150)), fwd = 9 * leg(u, 2.8, 2.97), pull = 4 + Math.min(84, q.relMain + (u > 5.05 ? q.relIpsi - 4 : 0)) + 6 * leg(u, 2.12, 2.2);
          const k = tipNow.toFixed(1) + '|' + fwd.toFixed(1) + '|' + pull.toFixed(1);
          B.thread(['nose', 'spindle'], WR, tipNow + fwd, { key: k });
          B.thread('core', WR, tipNow, { key: k });
          const moved = (x, y, z, o) => { o[0] = x - pull; o[1] = y; o[2] = z; };
          B.thread('gsheath', WR, tipNow, { key: k, pre: moved });
          B.thread('handle', WR, tipNow, { key: k, rigid: -279 });
          B.thread('slider', WR, tipNow, { key: k, rigid: -303, pre: (x, y, z, o) => { o[0] = x - Math.min(pull, 0); o[1] = y; o[2] = z; } });
          B.thread('wheel', WR, tipNow, { key: k, rigid: -335 });
        }
        const lc = u >= 4.02 && u < 5, li = u >= 5.45 && u < 6; B.away(['lnose', 'lsheath'], !(lc || li));
        if (lc || li) {
          const way = lc ? WL : WR, tip = lc ? q.tipC + 18 : q.tipI + 18, pull = lc ? Math.min(100, q.relC) : Math.min(60, q.relI), gone = lc ? leg(u, 4.93, 5) : leg(u, 5.95, 6), t = tip - gone * 220, k = t.toFixed(1) + '|' + pull.toFixed(1) + lc;
          B.thread('lnose', way, t, { key: k, pre: (x, y, z, o) => { o[0] = x; o[1] = y + 18; o[2] = z; } });
          B.thread('lsheath', way, t, { key: k, pre: (x, y, z, o) => { const outer = Math.hypot(y + 18, z) > 1.6 && x > -239.5; o[0] = outer ? Math.max(-240, x - pull) : x; o[1] = y + 18; o[2] = z; } });
        }
        // ---------- wires, catheters ----------
        const zero = dy => (x, y, z, o) => { o[0] = x; o[1] = y - dy; o[2] = z; };
        const wr = sAt(WR, -110) + (sAt(WR, 84) - sAt(WR, -110)) * leg(u, .9, 1.05);
        B.thread('wirer', WR, wr - 36, { key: wr.toFixed(1) });
        // from the left: first the pigtail for the run, then the angled catheter and wire into the gate
        const pg = u < 1.6 || u > 6.2; B.away('pigtail', !pg);
        if (pg) { const tp = sAt(WL, u > 6.2 ? 62 : 58); B.thread('pigtail', WL, tp, { key: tp.toFixed(1), pre: zero(-48) }); }
        const gate = u >= 3.02 && u < 4.5; B.away(['angled'], !(u >= 3.02 && u < 4.02));
        const g1 = sAt(WL, -80) + (sAt(WL, -36) - sAt(WL, -80)) * leg(u, 3.05, 3.4);
        if (u >= 3.02 && u < 4.02) B.thread('angled', WL, g1, { key: g1.toFixed(1), pre: zero(-60) });
        B.away('wirel', !(u >= 3.02 && u < 6.2));
        if (u >= 3.02 && u < 6.2) { const w = sAt(WL, -62) + (sAt(WL, 76) - sAt(WL, -62)) * leg(u, 3.4, 3.85); B.thread('wirel', WL, w - 36, { key: w.toFixed(1), pre: zero(-72) }); }
        // ---------- moulding balloon: neck, gate overlap, both ends ----------
        const on = u >= 6 && u < 6.35; B.away('balloon', !on);
        if (on) {
          const f = Math.min(3.999, (u - 6) / .35 * 4), i = Math.floor(f), ph = f - i, puff = Math.sin(PI * Math.min(1, ph * 1.15)), spots = [[WL, 30, 23], [WL, -18, 15], [WL, -86, 14.5], [WR, -86, 14.5]], [way, y, dia] = spots[i], s0 = sAt(way, y) + 17, k = [i, puff.toFixed(2)].join();
          B.thread('balloon', way, s0, { key: k, pre: (x, y0, z, o) => { const yy = y0 + 34, r = Math.hypot(yy, z), g = x > -30.5 && x < -3.5 && r > 1.15 ? (1.2 + (dia / 2 - 1.2) * puff * Math.min(1, (r - 1) / 8)) / Math.max(r, 1e-6) * Math.pow(Math.max(0, Math.sin(PI * Math.min(1, Math.max(0, (-4 - x) / 26)))), .3) : 1; o[0] = x; o[1] = yy * g; o[2] = z * g; } });
        }
      },
      read(u, s) {
        const q = state(u, s), over = q.leak === 'I' && u > 2.3 ? Math.round((19.8 / neckD - 1) * 100) : Math.round((25 / neckD - 1) * 100);
        const P = Math.round(q.sacP), out = [['Sac, 55 mm wide', `${P} mm Hg inside`, P > 60 ? 'warn' : 'good'], ['Tension in the sac wall', `${Math.round(tension(P, 27.5))} N per m`, P > 60 ? 'warn' : ''], ['Healthy neck, 22 mm', `${Math.round(tension(100, 11))} N per m at 100 mm Hg`], ['Graft against the neck', over < 0 ? `${-over} % too small` : `${over} % wider`, over < 10 ? 'warn' : 'good']];
        out.push(['Endoleak', u < 6 ? 'not yet judged' : { no: 'none seen', I: 'type I: top seal', II: 'type II: side branches', III: 'type III: between parts' }[q.leak], u >= 6 && q.leak !== 'no' ? 'warn' : u >= 6 ? 'good' : '']);
        return out;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-110, 20, 0], size: 190, plain: true, iodine: .5, text: 'the graft and its delivery system on the table' },
      watch: (u, s) => u < .8 || u > 6.35 ? { kind: 'dsa', name: 'DSA', at: [0, -22, 0], size: 190, iodine: .9, gain: 1.1, text: u > 6.35 ? 'contrast after the graft' : 'contrast in the aneurysm' } : { kind: 'xray', name: 'Fluoroscopy', at: u > 2 && u < 3.02 ? [0, 30, 0] : [0, -36, 0], size: u > 2 && u < 3.02 ? 90 : 150, plain: false, iodine: .5, text: 'graft, markers, wires' },
    },
  };
  // where each marker was built, so that it can be moved
  const build = MACHINES.evar.build;
  MACHINES.evar.build = function (K) {
    build.call(this, K);
    const homes = [], add = (id, d, n) => { const S = tableShape(id); for (let i = 0; i < n; i++) { const a = [0, 0, 0]; S.place(S.x - d, i / n * TAU + .4, S.D(d) / 2 - .2, a); homes.push(a); } };
    add('trunk', 1, 4); add('gate', C.gate.len - .8, 4); add('limbc', 1, 2); add('limbc', C.limbc.len - .8, 2); add('limbi', C.limbi.len - .8, 2);
    MACHINES.evar.homes = homes;
  };
})();
