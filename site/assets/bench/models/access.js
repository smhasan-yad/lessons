// Arterial access set (18 G needle, 0.035 in J-wire, dilator, 6 F sheath) and the Seldinger puncture of a left common femoral artery.
// Facts the shapes follow, and where they come from:
//   needle 18 G thin wall: outside 1.20 to 1.30 mm, inside at least 0.91 mm (BD needle data sheet, ISO 9626 tubing), length 7 cm (MSD Manual)
//   wire 0.035 in = 0.89 mm (Merit Micro ACE instructions), J tip of about 3 mm radius (maker's catalogue value, "about")
//   6 F sheath: inside 2.22 mm, outside about 2.63 mm (EuroIntervention sheath trial); 5 F about 2.29 mm outside; 8 F about 3.5 mm outside is an estimate
//   sheath length 11 cm (usual catalogue length). Common femoral artery 4 to 5 cm long, 62 to 73 mm² in section = 8.9 to 9.6 mm across; vein medial, more often overlapping distally (CT study of 584 patients, Medicina 2022)
//   needle at about 45 degrees, ultrasound 5 to 10 MHz, wire 8 to 10 cm into the vessel (MSD Manual)
// Depths, the place of the ligament, of the femoral head and of the division are round values for one slim adult. Nobody's drawing was traced.
// The patient lies on the back. +x head, +y front, +z the patient's left: the left groin is seen from the outer side, the vein lies behind the artery.
(function () {
  'use strict';
  const { P2, D, label: L } = Kit, { tube, rod, smooth } = IR, A = [.05, .6], B = [.18, .75], C = [.32, .88];
  // ---------- the set ----------
  const NL = 70, WR = .4445, JR = 3, WLEN = 240, DT = 22, SL = 110, YN = 20, YW = 36;
  const SIZE = { 5: { od: 2.29, id: 1.85, c: '#8d959c', t: '5 F, grey' }, 6: { od: 2.63, id: 2.22, c: '#2f9e56', t: '6 F, green' }, 8: { od: 3.5, id: 2.95, c: '#2f6fd0', t: '8 F, blue' } };
  const fresh = g => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); q.setIndex(g.i); q.computeVertexNormals(); g.n = [...q.attributes.normal.array]; return g; };
  /** The J as built: s along the wire from where the bend starts, o towards the inside of the bend. */
  const curl = (s, o, k) => { if (s <= 0 || k <= .001) return [s, o]; const R = JR / k, a = Math.min(s, Math.PI * JR) / R, rest = s - Math.min(s, Math.PI * JR); return [Math.sin(a) * (R - o) + Math.cos(a) * rest, R - (R - o) * Math.cos(a) + Math.sin(a) * rest]; };
  const uncurl = (x, y) => { if (x <= 0 && y < JR) return [x, y]; const a = Math.atan2(Math.max(0, x), JR - y); return [JR * a, JR - Math.hypot(x, JR - y)]; };
  /** A wire piece of radius r between s0 and s1 (measured from the start of the J, negative backwards), built curled. */
  const bent = (p, mat, y0, s0, s1, ri, ro, n) => { const g = ri ? Kit.G.vessel(IR.line(s0, s1), ri, ro - ri, { n, seg: 14 }) : Kit.G.rod(IR.line(s0, s1), ro, { n, seg: 10 }); for (let i = 0; i < g.p.length; i += 3) { const [x, y] = curl(g.p[i], g.p[i + 1], 1); g.p[i] = x; g.p[i + 1] = y + y0; } p.put(mat, fresh(g)); };

  // ---------- the patient ----------
  const ART = [[115, -52, 0], [80, -37, 0], [52, -26, 0], [34, -22.3, 0], [4, -22, 0], [-28, -22, 0], [-52, -21.6, 0], [-82, -22.5, 0]];
  const artY = Kit.track(ART.slice().reverse()), q12 = new Array(12);
  const yAt = x => { let lo = 0, hi = artY.len; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; artY.at(m, q12); q12[0] < x ? lo = m : hi = m; } artY.at(lo, q12); return q12[1]; };
  const HIP = [6, -53.5, 0], HR = 22, LIG = 31, SPLIT = -28, EPI = 38;
  let BODY;
  const body = () => {
    if (BODY) return BODY; const F = Kit.sdf, G = Kit.G;
    const art = Kit.tree([{ way: ART, r: s => s < .65 ? 4.35 : s < .72 ? 4.35 - (s - .65) / .07 * 1.05 : 3.3, wall: 1 }, { way: [[SPLIT + 4, -22, 0], [-40, -27.5, 1], [-55, -35.5, 3], [-82, -42, 5]], r: 2.7, wall: .9 }, { way: [[EPI, -22.6, 0], [40, -16.5, -2], [48, -9.5, -6], [62, -7, -10]], r: 1.25, wall: .9 }], { wall: 1, blend: 3 });
    /* one vein: written with two ways by hand, because Kit.tree with a single branch loops for ever */
    const vt = Kit.track([[115, -55, -11], [70, -35, -12], [30, -23.5, -11.5], [0, -23, -10.5], [-30, -28, -6.5], [-55, -31.5, -4], [-82, -33, -3]]), vein = { all: F.way(vt, 5.9, { flat: true }), lumen: F.way(vt, 4.94, { flat: true }) }; vein.wall = F.cut(0, vein.all, F.way(vt, 5, { flat: true, more: [3, 3] }));
    const neck = F.way([[HIP[0], HIP[1], 0], [-12, -63, 12], [-32, -74, 24]], s => 12.5 - s), bone = F.or(5, F.ball(HIP, HR - 2), neck);
    const cart = F.cut(0, F.and(0, F.ball(HIP, HR), F.half([HIP[0] - 9, HIP[1] - 8, 0], [-.7, -1, 0])), bone);
    const cup = F.and(1.5, F.cut(0, F.ball(HIP, 28.5), F.ball(HIP, 23)), F.half([HIP[0] + 9, 0, 0], [-1, 0, 0]), F.half([0, -70, 0], [0, -1, 0]));
    const ramus = F.egg([44, -57, -6], [15, 9, 26]), brim = F.or(5, cup, ramus);
    const lig = F.way([[35, -14, 40], [32, -12.4, 12], [31, -12.6, -10], [27, -16, -40]], 2.1);
    const holes = F.or(0, F.grow(art.all, .06), F.grow(vein.all, .06), F.ball(HIP, HR + .05), F.grow(neck, .05), F.grow(brim, .05), F.grow(lig, .05));
    const slab = (y0, y1) => F.box([5, (y0 + y1) / 2, 0], [86, (y0 - y1) / 2, 44], .2);
    return BODY = {
      art: G.field(art.wall, .6), blood: G.field(art.lumen, .9), vein: G.field(vein.wall, .68), vblood: G.field(vein.lumen, 1),
      cart: G.field(cart, .8), cortex: G.field(F.shell(bone, 1.7), .85), spongy: G.field(F.grow(bone, -1.75), 1.5), brim: G.field(brim, 1.1), lig: G.field(lig, .8),
      skin: G.field(F.cut(0, slab(0, -2.2), holes), 1.25), fat: G.field(F.cut(0, slab(-2.25, -14.4), holes), 1.3), fascia: G.field(F.cut(0, slab(-14.45, -15.3), holes), .75), muscle: G.field(F.cut(0, slab(-15.35, -84), holes), 1.55),
    };
  };

  // ---------- the moment ----------
  const AT = { high: 41, right: 3, low: -40 };
  const state = (u, s) => {
    const leg = Bench.leg, xp = AT[s.height], ang = s.angle * D, y = yAt(xp), depth = -y, path = depth / Math.sin(ang), size = SIZE[s.size], ex = xp - depth / Math.tan(ang);
    const L0 = 180, sArt = L0 + path;
    const sn = sArt - (path + 16) * (1 - leg(u, .25, .95)) - 120 * leg(u, 2.2, 2.85);
    const sw = sArt - 76 + 76 * leg(u, 1.12, 1.45) + (L0 + 150 - sArt) * leg(u, 1.45, 1.95) - 250 * leg(u, 4.45, 4.95);
    const sh = L0 - 24 + 132 * leg(u, 3.1, 3.95) - 128 * leg(u, 5.02, 5.45);
    const sd = sh - 165 * leg(u, 4.05, 4.45);
    return { u, xp, ang, y, depth, path, size, ex, L0, sArt, sn, sw, sh, sd, key: s.height + s.angle, j: smooth(sw + 9 - sArt, 0, 9), flash: u > .93 && u < 1.14 ? 1 : u >= 2.85 && u < 3.1 ? .0 : 0, wrong: s.height !== 'right', bleed: leg(u, 5.4, 6), press: Math.max(leg(u, 2.55, 2.85) * (1 - leg(u, 3.05, 3.2)), leg(u, 5.2, 5.45)) };
  };
  const tracks = {};
  const way = q => {
    if (tracks[q.key]) return tracks[q.key]; const c = Math.cos(q.ang), n = Math.sin(q.ang), back = d => [q.ex - c * d, n * d, 0], on = d => [q.ex + c * d, -n * d, 0], needle = Kit.track([back(q.L0), on(q.path)], { up: [n, c, 0] });
    const pts = [back(180), back(135), back(90), back(45), back(0), on(q.path - 9), on(q.path - 4.5), [q.xp + 4, q.y - .4, 0], [q.xp + 14, yAt(q.xp + 14), 0]];
    for (const x of [q.xp + 30, q.xp + 46, q.xp + 66, q.xp + 90, q.xp + 115]) pts.push([x, x > 115 ? -52 - (x - 115) * .4 : yAt(x), 0]);
    return tracks[q.key] = { T: Kit.track(pts, { n: 520, up: [n, c, 0] }), needle, c, n };
  };

  MACHINES.access = {
    id: 'access', unit: 1, floor: -46, ao: .016, dot: .5,
    view: { dir: [.18, .3, 1], open: [.2, .42, 1], laid: [.03, 1, .6], cut: [.12, .22, 1], fill: .82, list: ['needle', 'nhub', 'sheath', 'housing', 'tap', 'dhub', 'straightener', 'jtip'], list2: ['needle', 'nhub', 'sheath', 'housing', 'tap', 'dhub', 'straightener', 'cap', 'dilator', 'sidearm'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [-70, 0, 0], range: 4 },
    systems: [['needle', 'Puncture needle'], ['wire', 'Guidewire'], ['dil', 'Dilator'], ['sheath', 'Sheath'], ['body', 'Left groin'], ['help', 'At the table']],
    build(K) {
      // ---------- needle, built along x with the tip at 0 ----------
      K.part('needle', { sys: 'needle', t: C, to: [8, 14, 0], pin: [-22, YN + .8, 0], look: [.3, .4, 1] }, p => {
        const g = Kit.G.vessel(IR.line(-NL, 0), .47, .165, { n: 140, seg: 30 }); for (let i = 0; i < g.p.length; i += 3) { const x = g.p[i]; if (x > -6) g.p[i] = x - 3.4 * (.5 + g.p[i + 1] / 1.27) * smooth(x, -6, 0); g.p[i + 1] += YN; } p.put('steel', fresh(g));
      });
      K.part('nhub', { sys: 'needle', t: B, to: [-18, 14, 0], pin: [-NL - 8, YN + 4, 0], look: [.2, .35, 1] }, p => {
        IR.luerF(p, [-NL, YN, 0], [0, 180, 0], { mat: 'acrylic#e6eef4', wings: false }); p.in([-NL - 1.6, YN, 0], null, () => { p.cyl('plastic#e9a6c0', 3.7, 3.2, [0, 0, 0], { ax: 'x', b: .5 }); for (const s of [-1, 1]) p.ext('plastic#e9a6c0', P2.round([[-3, 0], [1.6, 0], [.6, 7], [-2, 7]], 1.2), 1.3, [0, s * 3.2, 0], { b: .4, rot: s > 0 ? [0, 0, 0] : [180, 0, 0] }); });
        p.box('plastic#20303f', [2.4, .7, 1.6], [-NL - 1.6, YN + 9.9, 0], { r: .2 });
      });
      // ---------- wire ----------
      K.part('coil', { sys: 'wire', t: A, to: [0, 22, 0], pin: [-60, YW + .5, 0], look: [.2, .3, 1] }, p => bent(p, 'wirex#cdd5da', YW, -WLEN, Math.PI * JR - .4, .25, WR, 420));
      K.part('core', { sys: 'wire', t: B, to: [0, 13, 0], pin: [-110, YW, .2], look: [.2, .3, 1] }, p => bent(p, 'steel#9aa3ab', YW, -WLEN, Math.PI * JR - .5, 0, s => { const x = -WLEN + s * (WLEN + Math.PI * JR - .5); return x < -90 ? .24 : x < 2 ? .24 - .15 * (x + 90) / 92 : .07; }, 420));
      K.part('jtip', { sys: 'wire', t: C, to: [8, 22, 0], pin: [2, YW + 6, 0], look: [.2, .3, 1] }, p => bent(p, 'platinum', YW, Math.PI * JR - .42, Math.PI * JR + .05, 0, WR, 4));
      K.part('straightener', { sys: 'wire', t: A, to: [34, 22, 0], pin: [-30, YW + 2, 0], look: [.3, .3, 1] }, p => { tube(p, 'plastic#3f8fd0', -40, -22, .6, x => x > -27 ? 1.05 + (-22 - x) * .1 : 1.55, { n: 20, seg: 24 }); p.in([0, YW, 0], null, () => {}); });
      // ---------- dilator ----------
      K.part('dilator', { sys: 'dil', t: C, to: [0, -17, 0], pin: [12, .9, 0], look: [.3, .3, 1] }, p => tube(p, 'pebax#e7eaee', -133, DT, x => .5 + (x < -126 ? .25 * smooth(-x, 126, 133) : 0), x => x > 4 ? 1.0 - .46 * smooth(x, 4, DT) : 1.0, { n: 120, seg: 28 }));
      K.part('dhub', { sys: 'dil', t: C, to: [-34, -17, 0], pin: [-142, 4, 0], look: [.1, .3, 1] }, p => {
        tube(p, 'plastic#2f9e56', -150, -133, x => x < -141 ? 2.1 : .99, x => x > -137 ? 2.6 : 4, { n: 24, seg: 30 }); tube(p, 'plastic#2f9e56', -137, -133.2, 4.15, 4.9, { n: 6, seg: 30 });
        p.in([-141.5, 0, 0], null, () => p.around(16, 4.05, qq => qq.box('plastic#2f9e56', [6, .5, .8], null, { r: .2 }), { ax: 'x' })); p.decal(L.text('6 F', { px: 46, c: '#ffffff' }), 6, [-144, 0, 4.45]);
      });
      // ---------- sheath ----------
      K.part('sheath', { sys: 'sheath', t: [0, 1], to: [0, 0, 0], pin: [-50, 1.4, 0], look: [.2, .3, 1] }, p => tube(p, 'pebax#cfd6dd', -SL, 0, x => x > -4 ? 1.11 - .11 * smooth(x, -4, 0) : 1.11, x => x > -8 ? 1.315 - .27 * smooth(x, -8, 0) : 1.315, { n: 110, seg: 34 }));
      K.part('marker', { sys: 'sheath', t: [0, 1], to: [16, 0, 0], pin: [-9, 1.6, 0], look: [.3, .3, 1] }, p => tube(p, 'platinum', -10.2, -8.8, 1.32, 1.42, { n: 3, seg: 34 }));
      K.part('relief', { sys: 'sheath', t: B, to: [-6, 0, 0], pin: [-106, 2.4, 0], look: [.2, .3, 1] }, p => tube(p, 'rubber#2f9e56', -112, -100, 1.32, x => 1.55 + 1.5 * smooth(-x, 100, 112), { n: 30, seg: 30 }));
      K.part('housing', { sys: 'sheath', t: B, to: [-16, 0, 0], pin: [-117, 6.4, 0], look: [.2, .35, 1] }, p => {
        p.lathe('acrylic#d8e8f2', [[1.35, 0], [3.2, 0], [5.4, 3], [5.6, 6], [6.2, 7], [6.2, 16.6], [5, 16.6], [5, 14], [4.1, 14], [4.1, 6], [1.35, 3.4]], [-112, 0, 0], { ax: '-x', seg: 40 });
        p.ring('acrylic#d8e8f2', 1.2, 2.4, 3.4, [-117, -7.4, 0], { ax: 'y', b: .3 });
      });
      K.part('ring', { sys: 'sheath', t: B, to: [-16, 12, 0], pin: [-117, 10, 0], look: [.2, .3, 1] }, p => { p.torus('plastic#2f9e56', 2.4, .75, [-118, 8.9, 0], { ax: 'z' }); p.box('plastic#2f9e56', [4.4, 1.2, 2], [-118, 6.4, 0], { r: .4 }); });
      const disc = (id, x, turn, pin, to, extra) => K.part(id, Object.assign({ sys: 'sheath', t: C, to, pin, look: [-.5, .3, 1] }, extra), p => { for (const h of [0, 180]) p.ring('silicone' + (turn ? '#e08a4c' : '#d9643c'), 1.0, 4.08, 1.2, [x, 0, 0], { ax: 'x', from: h + turn + 1.2, arc: 177.6, seg: 36, b: .12 }); });
      disc('valve1', -123, 0, [-123, 3.6, 0], [-30, 13, 0]); disc('valve2', -124.4, 90, [-124.4, -3.6, 0], [-44, -13, 0], { twin: 'valve1' });
      K.part('cap', { sys: 'sheath', t: B, to: [-58, 0, 0], pin: [-129, 6.8, 0], look: [-.4, .3, 1] }, p => {
        tube(p, 'plastic#2f9e56', -133, -128.7, 2.2, x => x < -131.8 ? 5.2 : 7, { n: 14, seg: 40 }); tube(p, 'plastic#2f9e56', -128.7, -126, 6.3, 7, { n: 4, seg: 40 }); tube(p, 'plastic#2f9e56', -128.7, -125.2, 1.6, 4.9, { n: 4, seg: 40 });
        p.decal(L.text('Radyssey 6 F', { px: 40, c: '#ffffff' }), 9, [-129.6, -1.6, 7.05]);
      });
      const SIDE = [[-117, -8.6, 0], [-118, -16, 0], [-124, -23, 0], [-134, -25.4, 0], [-146.6, -25.6, 0]];
      K.part('sidearm', { sys: 'sheath', t: A, to: [-18, -18, 6], pin: [-122, -21, 1], look: [.2, .3, 1] }, p => { const g = Kit.G.vessel(Kit.track(SIDE), 1.15, .75, { n: 50, seg: 24 }); p.put('nylon#d9ecf7', g); });
      K.part('tap', { sys: 'sheath', t: A, to: [-40, -26, 6], pin: [-156, -19, 4], look: [-.2, .35, 1] }, p => IR.tap(p, [-156.6, -25.6, 0], null, { c: '#2f9e56', turn: 180 }));
      K.part('backflow', { sys: 'help', cut: false, tag: false, pin: [-124, -23, 0] }, p => p.put('blood', Kit.G.rod(Kit.track(SIDE), 1.05, { n: 40, seg: 18 })));

      // ---------- the patient ----------
      const b = body(), at = (id, o, mat, g) => K.part(id, Object.assign({ sys: 'body' }, o), p => p.put(mat, g));
      at('skin', { pin: [-62, -.3, -2], film: true }, 'skin', b.skin); at('fat', { pin: [-60, -8, -1] }, 'fat', b.fat); at('fascia', { pin: [-55, -14.8, -.5] }, 'fascia', b.fascia); at('muscle', { pin: [-60, -62, -1] }, 'muscle', b.muscle);
      at('ligament', { pin: [31, -11, 6], cut: false }, 'fascia#f3ecd2', b.lig);
      K.part('artery', { sys: 'body', pin: [-14, -16.8, 0] }, p => p.put('artery', b.art));
      K.part('ablood', { sys: 'body', tag: false, cut: false, twin: 'artery' }, p => p.put('blood', b.blood));
      at('vein', { pin: [20, -28.5, -10] }, 'vein', b.vein);
      K.part('vblood', { sys: 'body', tag: false, cut: false, twin: 'vein' }, p => p.put('veined', b.vblood));
      K.part('nerve', { sys: 'body', pin: [-12, -34, 14], cut: false }, p => { p.pipe('nerve', [[95, -50, 14], [40, -30, 15], [0, -32, 14], [-30, -33, 15], [-78, -34, 18]], 2.3, { n: 80, seg: 14 }); p.pipe('nerve', [[-20, -32.6, 14.5], [-40, -30, 19], [-60, -26, 25]], 1.2, { n: 30, seg: 10 }); });
      K.part('head', { sys: 'body', pin: [HIP[0] - 14, HIP[1] - 6, 0] }, p => { p.put('cartilage', b.cart); p.put('bone', b.cortex); p.put('spongy', b.spongy); });
      K.part('brim', { sys: 'body', pin: [45, -57, 0] }, p => p.put('bone', b.brim));
      // ---------- things at the table ----------
      K.part('probe', { sys: 'help', cut: false, pin: [-12, 26, 5] }, p => {
        p.loft('rubber#3a4148', [[.15, 19.5, 4.2, 4], [3.2, 20.4, 5.4, 4]], {}); p.loft('plastic#e7eaed', [[3.3, 21.4, 6.4, 4], [12, 21, 7, 3.4], [24, 13, 6.6, 2.6], [40, 9.5, 5.6, 2.4], [52, 9, 6, 2.6], [58, 5, 4, 2]], {}); p.cyl('rubber', 2.4, 16, [0, 65, 0]); p.decal(L.text('5 to 10 MHz', { px: 34, c: '#38566f' }), 15, [0, 15, 7.2]); p.ball('plastic#2f9e56', 1.1, [15, 14, 6.6]);
      });
      K.part('pad', { sys: 'help', cut: false, film: false, pin: [0, 16, 4] }, p => { p.loft('silicone#9fb6c9', [[0, 6, 6, 2], [2, 8.4, 8.4, 2], [10, 7.4, 7.4, 2], [26, 7, 7, 2.2], [30, 4, 4, 2]], {}); });
      K.part('syringe', { sys: 'help', cut: false, pin: [-205, -20, 4] }, p => p.in([-167.2, -25.6, 0], [0, 180, 0], () => {
        tube(p, 'acrylic#e9f1f6', 5, 55, 6.3, 7.2, { n: 4, seg: 36 }); tube(p, 'acrylic#e9f1f6', 0, 5, 1, x => x < 3.5 ? 2 : 7.2, { n: 6, seg: 30 }); p.ring('acrylic#e9f1f6', 7.2, 11, 1.6, [56, 0, 0], { ax: 'x', b: .4 });
        rod(p, 'rubber', 30, 34, 6.25, { n: 3, seg: 36 }); rod(p, 'plastic#dfe5ea', 34, 72, 2.6, { n: 3, seg: 20 }); p.cyl('plastic#dfe5ea', 8, 2.4, [73, 0, 0], { ax: 'x', b: .6 }); rod(p, 'saline', 5.2, 29.8, 6.15, { n: 3, seg: 36 });
      }));
      K.part('drops', { sys: 'help', cut: false, tag: false, pin: [-40, 24, 0] }, p => p.put('blooded', Kit.G.swarm(70, .7, { rough: .3 })));
      K.part('bleed', { sys: 'help', cut: false, film: 'blood', pin: [0, 0, 0] }, p => p.put('clot', Kit.G.blob((t, f) => 10 * (1 + .16 * Math.sin(t * D * 4) * Math.sin(f * D * 3) + .1 * Math.sin(f * D * 5 + t * D * 7)), { n: 40, seg: 60 })));

      const flowPts = (pts, off) => ({ path: pts.map(([x, y, z]) => [x, y + off[0], z + off[1]]) });
      K.flow({ id: 'blood', name: 'Blood', color: '#ff6a55', until: 0, r: .5, speed: 45, parts: [], paths: [[0, .4], [2, .5], [-2, .5], [0, 2.4]].map(o => flowPts(ART, o)) });
    },
    monitor: { kind: 'xray', at: [-70, 8, 0], size: 185, plain: true, dir: [0, 0, 1], up: [0, 1, 0], text: 'the set on the table' },
    use: {
      legs: 6, cut: 'half', floor: null, secs: [3, 3.4, 3.6, 3, 4, 4, 3.6],
      only: ['skin', 'fat', 'fascia', 'muscle', 'ligament', 'artery', 'ablood', 'vein', 'vblood', 'nerve', 'head', 'brim', 'probe', 'pad', 'syringe', 'drops', 'bleed', 'backflow'], without: [],
      set: [{ k: 'height', t: 'The puncture is', v: 'right', list: [['high', 'Too high'], ['right', 'On the femoral head'], ['low', 'Too low']] }, { k: 'angle', t: 'Angle of the needle', v: 45, list: [[30, '30°'], [45, '45°'], [60, '60°']] }, { k: 'size', t: 'Sheath', v: 6, list: [[5, '5 F'], [6, '6 F'], [8, '8 F']] }],
      view: { box: [[0, -18, 0], [120, 72, 20]], dir: [.05, .2, 1] },
      look: [{ box: [[2, -34, 0], [110, 74, 50]], dir: [-.25, .72, 1] }, { box: [[-12, -6, 0], [100, 66, 20]], dir: [.05, .12, 1] }, { box: [[-4, -6, 0], [120, 70, 20]], dir: [.03, .1, 1] }, null, { box: [[-6, -2, 0], [130, 82, 20]], dir: [.03, .1, 1] }, { box: [[-38, 0, 0], [160, 84, 20]], dir: [.02, .1, 1] }, { box: [[4, -20, 0], [126, 80, 30]], dir: [-.06, .24, 1] }],
      flow: u => u < .2 ? 'blood' : '',
      at(B_, u, s) {
        const q = state(u, s), W = way(q), T = W.T, leg = Bench.leg, size = q.size;
        // step 1: the tissue turns to glass so that the ligament, the bone, the vein and the nerve can be seen
        B_.mist(['skin', 'fat', 'fascia', 'muscle'], u < .22);
        // on the fluoroscopy screen only bone and metal are meant to stand out: soft tissue is left out of its count while it shows
        const xr = u >= 1.55 && u <= 5.55; for (const id of ['skin', 'fat', 'fascia', 'muscle', 'artery', 'ablood', 'vein', 'vblood', 'nerve', 'ligament']) B_.by.get(id).o.film = !xr;
        // needle
        const off = (dy) => (x, y, z, o) => { o[0] = x; o[1] = y - dy; o[2] = z; };
        B_.away(['needle', 'nhub'], u < .2 || u > 2.86);
        B_.thread(['needle', 'nhub'], W.needle, q.sn, { key: q.key + q.sn.toFixed(2), pre: off(YN), rigid: -NL });
        // wire: unroll the J as built, bend it again by as much as the needle lets it
        const wkey = q.key + [q.sw.toFixed(2), q.j.toFixed(3)].join(), pre = (x, y, z, o) => { const [a, b] = uncurl(x, y - YW), stretched = a < -30 ? -30 + (a + 30) * 1.45 : a, [cx, cy] = curl(stretched, b, q.j); o[0] = cx; o[1] = cy; o[2] = z; };
        B_.away(['coil', 'core', 'jtip'], u < 1.1 || u > 4.96); if (u >= 1.1 && u <= 4.96) B_.thread(['coil', 'core', 'jtip'], T, q.sw, { key: wkey, pre });
        B_.away('straightener', u < 1.08 || u > 1.5); if (u >= 1.08 && u <= 1.5) B_.thread('straightener', W.needle, q.sArt - NL - 9 - 30 * leg(u, 1.38, 1.5), { key: q.key + u.toFixed(3), pre: (x, y, z, o) => { o[0] = x + 22; o[1] = y - YW; o[2] = z; }, rigid: 0 });
        // sheath and dilator
        const scale = (x, y, z, o) => { const r = Math.hypot(y, z) || 1e-6, grow = r > 1.16 ? (size.od - 2.63) / 2 : (size.id - 2.22) / 2, k = Math.max(.01, r + grow * (x > -8 ? 1 - .8 * smooth(x, -8, 0) : 1)) / r; o[0] = x; o[1] = y * k; o[2] = z * k; };
        const inS = u >= 3.02 && u <= 5.46, inD = u >= 3.02 && u <= 4.46, hubIds = ['housing', 'ring', 'valve1', 'valve2', 'cap', 'sidearm', 'tap'];
        B_.away(['sheath', 'marker', 'relief', ...hubIds], !inS); B_.away(['dilator', 'dhub'], !inD);
        if (inS) { const k = q.key + q.sh.toFixed(2) + s.size; B_.thread('sheath', T, q.sh, { key: k, pre: scale }); B_.thread('marker', T, q.sh, { key: k, pre: (x, y, z, o) => { const r = Math.hypot(y, z) || 1e-6, m = (r + (size.od - 2.63) / 2) / r; o[0] = x; o[1] = y * m; o[2] = z * m; } }); B_.thread('relief', T, q.sh, { key: k }); B_.thread(['housing', 'ring', 'cap', 'sidearm', 'tap', 'backflow'], T, q.sh, { key: k, rigid: -112 }); }
        // the valve closes on nothing once the dilator is out
        const shut = leg(u, 4.3, 4.55), open = 1 - shut;
        if (inS) B_.thread(['valve1', 'valve2'], T, q.sh, { key: q.key + q.sh.toFixed(2) + open.toFixed(3), rigid: -112, pre: (x, y, z, o) => { const r = Math.hypot(y, z) || 1e-6, t = (r - 1) / 3.08, r1 = (.05 + .95 * open) * (1 - t) + 4.08 * t; o[0] = x + (x > -123.7 ? .5 : -.5) * 0; o[1] = y * r1 / r; o[2] = z * r1 / r; } });
        if (inD) { B_.thread('dilator', T, q.sd, { key: q.key + q.sd.toFixed(2) }); B_.thread('dhub', T, q.sd, { key: q.key + q.sd.toFixed(2), rigid: -133 }); }
        B_.tint(['dhub', 'ring', 'cap', 'relief', 'tap'], s.size === 6 ? null : size.c, .92);
        B_.away('backflow', !(u > 4.55 && u < 4.95));
        // syringe on the tap
        const flush = u > 4.7 && u < 5.02; B_.away('syringe', !flush); if (flush) B_.thread('syringe', T, q.sh, { key: q.key + q.sh.toFixed(2) + u.toFixed(2), rigid: -112, pre: (x, y, z, o) => { o[0] = x - 14 * (1 - leg(u, 4.7, 4.82)) - (x < -205 ? -17 * leg(u, 4.84, 5) : 0); o[1] = y; o[2] = z; } });
        // probe: across the vessel to find the spot, then along it
        const turn = (1 - leg(u, .1, .35)) * 90, ct = Math.cos(turn * D), st = Math.sin(turn * D), away = leg(u, 1.55, 1.9) * (1 - leg(u, 5.45, 5.75)), hide = u > 1.9 && u < 5.45;
        B_.away('probe', hide); if (!hide) B_.morph('probe', (x, y, z, o) => { o[0] = q.xp + x * ct + z * st + (u > 5 ? 16 : 0) * (q.wrong ? 0 : 1); o[1] = y + 60 * away; o[2] = -x * st + z * ct; }, [q.xp, turn.toFixed(1), away.toFixed(3), u > 5].join());
        // finger pressure above the hole in the artery
        const pon = q.press > .01 && !(u > 5.75); B_.away('pad', !(q.press > .01)); if (q.press > .01) { const px = u < 4 ? q.ex + 9 : q.ex + 12; B_.morph('pad', (x, y, z, o) => { o[0] = px + x; o[1] = y + .2 - 2.6 * smooth(q.press, .6, 1) + 45 * (1 - q.press) + 14 * (u < 4 ? 1 - smooth(q.press, .6, 1) : 0); o[2] = z; }, px.toFixed(1) + q.press.toFixed(3) + (u < 4)); }
        // blood out of the needle hub in beats
        const jet = u > .92 && u < 1.16; B_.away('drops', !jet); if (jet) { const hx = q.ex - W.c * (NL + 10 - q.path), hy = W.n * (NL + 10 - q.path), amp = leg(u, .92, 1); B_.scatter('drops', 70, (i, o) => { const t = i / 70, beat = .75 + .25 * Math.sin(t * 26), v = 44 * amp * beat; o[0] = hx - t * v * W.c - t * 6; o[1] = hy + t * v * W.n * .9 - t * t * 46 * amp; o[2] = Math.sin(i * 7.3) * 2.6 * t; o[3] = (1.3 - t) * (i % 3 ? 1 : .6) * amp; }, q.key + u.toFixed(3)); }
        // bleeding once the sheath is out
        const bl = q.bleed; B_.away('bleed', bl < .02 || s.height === 'right'); if (bl >= .02 && s.height !== 'right') { const high = s.height === 'high', big = (s.size === 8 ? 1.2 : s.size === 5 ? .85 : 1) * (.25 + .75 * bl), c = high ? [q.xp + 16 * bl + 4, -31 - 4 * bl, -1] : [q.xp + 4, q.y + 10.5, 0], r = high ? [2.6, .9, 1.7] : [1.25, .62, 1.1]; B_.morph('bleed', (x, y, z, o) => { o[0] = c[0] + x * r[0] * big; o[1] = c[1] + y * r[1] * big; o[2] = c[2] + z * r[2] * big; }, s.height + bl.toFixed(3) + s.size); }
      },
      read(u, s) {
        const q = state(u, s), lig = LIG - q.xp, div = q.xp - SPLIT, od = q.size.od;
        const rows = [['Angle to the skin', `${s.angle}°`, s.angle === 45 ? 'good' : ''], ['Depth of the artery', `${Math.round(q.depth)} mm`], ['Needle in the tissue', `${Math.round(q.path)} mm`], ['Below the ligament', lig > 0 ? `${lig} mm` : `${-lig} mm above it`, lig > 0 ? '' : 'warn'], ['Above the division', div > 0 ? `${div} mm` : `${-div} mm below it`, div > 0 ? '' : 'warn']];
        if (u > 3) rows.push(['Hole in the wall', `${od.toFixed(1)} mm wide, ${(od / Math.sin(q.ang)).toFixed(1)} mm long`]); else rows.push(['Bone behind the hole', s.height === 'right' ? 'femoral head' : s.height === 'high' ? 'none, pelvis deep' : 'none', s.height === 'right' ? 'good' : 'warn']);
        return rows;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-70, 8, 0], size: 185, plain: true, dir: [0, 0, 1], up: [0, 1, 0], iodine: 1, text: 'the set on the table' },
      watch: (u, s) => {
        // the engine reads an ultrasound section from its far edge: so 'at' is the deep edge and v points back to the skin (see the report)
        const xp = AT[s.height], us = { kind: 'us', name: 'Ultrasound', wide: 40, depth: 44, mhz: 8, v: [0, 1, 0], focus: .5, gain: -7 };
        if (u < .22) return Object.assign(us, { at: [xp, -44, 0], u: [0, 0, 1], text: 'across the vessels: artery, vein, nerve, bone' });
        if (u < 1.55) return Object.assign(us, { at: [xp - 3, -44, 0], u: [1, 0, 0], text: 'along the artery, the needle in the plane (head to the right)' });
        if (u > 5.55) return Object.assign(us, { at: [xp + 6, -44, 0], u: [1, 0, 0], text: s.height === 'right' ? 'along the artery after pressure' : 'along the artery: blood outside the wall' });
        return { kind: 'xray', name: 'Fluoroscopy', at: [u < 3.5 ? xp + 14 : xp + 40, -36, 0], size: u < 3.5 ? 82 : 108, dir: [0, 1, 0], up: [1, 0, 0], plain: false, iodine: 1, gain: .75, text: 'from the front, head at the top' };
      },
    },
  };
})();
