// Over-the-wire angioplasty balloon, 6 x 40 mm, and what it does to a narrowed thigh artery.
// Facts the shapes follow (FDA instructions for use P140010/S037, IN.PACT Admiral, for sizes and pressures; no maker's drawing was used):
//   wire 0.035 in = 0.89 mm      crossing profile 6.3 F = 2.1 mm, goes through a 6 F sheath      lengths 80 and 130 cm      nominal pressure 8 atm, rated burst pressure 14 atm
//   shaft with two lumens: wire inside, contrast outside      two platinum-iridium bands at the ends of the working length      medium: contrast and saline 1 : 1, never air
//   balloon as wide as the healthy artery beyond the narrowing, 1 cm longer than the lesion at each end      hold 180 s      withdraw only when empty, under vacuum
// Compliance (0.6 % per atm), the pressure at which each kind of lesion gives way and the recoil are round teaching values, not measurements of a product.
(function () {
  'use strict';
  const { P2, D, label: L } = Kit, { tube, rod, smooth, hill, offset } = IR, A = [.05, .6], B = [.18, .75], C = [.32, .88];
  // ---------- the balloon catheter, tip at x = 0 ----------
  const TIP = 6, CONE = 5.5, WORK = 40, END = -(TIP + 2 * CONE + WORK), MID = -(TIP + CONE + WORK / 2), LEN = 205, R0 = 3, FILM = .07;
  /** Outer radius of the inflated balloon as it was built: necks, cones, working length. */
  const built = x => { const a = -TIP - x, b = x - END, n = Math.min(a, b) / CONE, neck = a < b ? .74 : .93; return neck + (R0 - neck) * smooth(n, 0, 1); };
  /** The film folded to three wings. W = 1 wound round the shaft as it leaves the packet, W = 0 the wings stand out. */
  const fold = (x, th, W, out) => {
    const full = built(x), neck = x > MID ? .74 : .93, part = (full - neck) / (R0 - neck), i = Math.floor(th / 120), f = th / 120 - i, mid = (i + .5) * 120, wing = Math.max(0, R0 * Math.PI / 3 - .84) * part; let r, a;
    if (f < .15) { a = i * 120 + f / .15 * 56; r = neck; } else if (f > .85) { a = i * 120 + 64 + (f - .85) / .15 * 56; r = neck; } else { const t = 1 - Math.abs((f - .15) / .35 - 1), l = wing * t, side = f < .5 ? -1 : 1; r = (neck + l) * (1 - W) + (neck + .05 + part * (.07 + side * .045 + t * .07)) * W; a = mid + side * 2.4 * (1 - .4 * t) / Math.max(1, r) + W * l / .96 / D; }
    r += out ? FILM * .5 : -FILM * .5; out ? 0 : 0; return [r * Math.cos(a * D), r * Math.sin(a * D)];
  };
  // ---------- the artery, 130 mm of it ----------
  const LONG = 130, MIDDLE = 65, REACH = 13, THICK = 190, D0 = 2.1;                                    // narrowing: 6 mm down to 2.1 mm, thick side below
  const way = Kit.track([[-65, -3.6, 0], [-32, .4, 0], [0, 1.4, 0], [32, -.2, 0], [65, -5, 0]], { n: 200 });
  const env = s => hill(s, MIDDLE, REACH, .8), wall0 = s => R0 + .4 * env(s), lum0 = s => R0 + (D0 / 2 - R0) * env(s), ecc0 = s => .9 * env(s);
  const LESION = { soft: { y: 3.5, back: .1 }, fibrous: { y: 7.5, back: .15 }, calcified: { y: 17, back: .25 } };
  /** Everything that follows from the moment u and the choices s. */
  const state = (u, s) => {
    const k = LESION[s.lesion], size = s.size, leg = Bench.leg, Dia = P => size * (1 + .006 * (P - 8)), open = P => P <= 0 ? 0 : P >= k.y ? 1 : .45 * Math.pow(P / k.y, 2), first = 4, top = s.p;
    const up = u < 3 ? first * leg(u, 2.15, 3) : first + (top - first) * leg(u, 3, 4), down = leg(u, 4.35, 4.8), P = u < 2.1 ? 0 : up * (1 - down) - down, peak = u < 3 ? up : Math.max(first, u < 4 ? up : top);
    const waist = P => D0 + (Dia(P) - D0) * open(P), dPeak = Math.max(D0, waist(peak)), after = D0 + (Math.min(dPeak, Dia(peak)) - D0) * (1 - k.back), full = smooth(P, 0, 1.6), dNow = u < 2.1 ? D0 : u < 4.35 ? Math.max(D0, waist(up)) : dPeak + (after - dPeak) * down;
    return { u, size, P, top, peak, full, Dia: Dia(Math.max(P, 0)), waist: waist(Math.max(P, 0)), dNow, after, dPeak, h: (dNow - D0) / (6 - D0), crack: open(peak) >= 1 ? 1 : 0, wrap: 1 - leg(u, 2.1, 2.3) + .3 * leg(u, 4.75, 5), tip: u < 2 ? -34 + (MIDDLE - MID + 34) * leg(u, 1, 2) : MIDDLE - MID - (MIDDLE - MID + 40) * leg(u, 5, 5.7), wire: 16 + 106 * leg(u, 0, 1), y: k.y, burst: P > 14 };
  };

  MACHINES.balloon = {
    id: 'balloon', unit: 1, floor: -26, view: { dir: [.22, .34, 1], open: [.3, .5, 1], laid: [.03, 1, .6], cut: [.16, .34, 1], list: ['balloon', 'hub', 'relief', 'tip', 'wport'], list2: ['balloon', 'hub', 'relief', 'tip', 'wport', 'cock', 'wire'] }, cut: { a: [0, 0, 1], b: [1, 0, 0], at: [-32, 0, 0], range: 3 }, ao: .014, dot: .34,
    systems: [['work', 'Balloon'], ['shaft', 'Shaft'], ['hub', 'Hub'], ['wire', 'Wire and packing'], ['body', 'Artery'], ['gun', 'Pressure gun']],
    build(K) {
      const ring = (p, m, x, w, a, b) => tube(p, m, x - w / 2, x + w / 2, a, b, { n: 4, seg: 26 });
      // ---------- balloon ----------
      K.part('balloon', { sys: 'work', t: C, to: [0, 13, 0], pin: [-24, 3, 0], look: [.2, .3, 1] }, p => tube(p, 'nylon', END, -TIP, x => built(x) - FILM, built, { n: 56, seg: 60 }));
      K.part('fill', { sys: 'work', t: C, to: [0, 5.6, 0], pin: [-40, 1.6, 2], look: [.2, .3, 1] }, p => tube(p, 'contrast', END + 1.2, -TIP - 1.2, .68, x => Math.max(.7, built(x) - FILM - .02), { n: 50, seg: 36 }));
      K.part('bands', { sys: 'work', t: C, to: [0, -4, 0], pin: [-TIP - CONE, .8, 0], look: [.2, .3, 1] }, p => { for (const x of [-TIP - CONE - .7, END + CONE + .7]) ring(p, 'platinum', x, 1.4, .655, .83); });
      K.part('tip', { sys: 'work', t: B, to: [13, 0, 0], pin: [-2, .6, 0], look: [.4, .3, 1] }, p => { tube(p, 'pebax#2f6fb0', -TIP, 0, .475, x => .52 + .2 * smooth(-x, 0, 5), { n: 20, seg: 28 }); ring(p, 'pebax#2f6fb0', -TIP - .2, 1.6, .74, .82); });
      // ---------- shaft ----------
      K.part('inner', { sys: 'shaft', t: C, to: [0, -8, 0], pin: [-30, -.6, .3], look: [.2, .3, 1] }, p => { tube(p, 'ptfe', -LEN + 48, -TIP + .5, .475, .53, { n: 90, seg: 18 }); tube(p, 'pebax#b9c8d6', -LEN + 48, -TIP + .5, .53, .65, { n: 90, seg: 18 }); });
      K.part('outer', { sys: 'shaft', t: [0, 1], to: [0, 0, 0], pin: [-86, .8, 0], look: [.2, .3, 1] }, p => { tube(p, 'pebax#2c5f98', -LEN + 48, END - .6, .73, .835, { n: 60, seg: 28 }); tube(p, 'pebax#2c5f98', END - 1.4, END + .4, .93, 1.02, { n: 4, seg: 28 }); });
      // ---------- hub ----------
      K.part('relief', { sys: 'hub', t: B, to: [-2, 10, 0], pin: [-134, 2, 0], look: [.2, .3, 1] }, p => { tube(p, 'rubber#1f4d7e', -150, -112, .85, x => 1.25 + 1.75 * smooth(-x, 112, 150) + (x < -124 && Math.sin((x + 124) * 2.4) > 0 ? .22 : 0), { n: 110, seg: 30 }); });
      K.part('hub', { sys: 'hub', t: B, to: [-16, 0, 0], pin: [-166, 5, 4], look: [.1, .3, 1] }, p => {
        p.loft('acrylic#cfe0ee', [[0, 3.4, 3.4, 2.2], [6, 4.4, 4.2, 2.6], [16, 8.2, 4.8, 3], [27, 11.4, 4.8, 3.2], [31, 10.8, 4.2, 3]], { at: [-150, -3.2, 0], rot: [0, 0, 90], t: .9 });
        tube(p, 'plastic#e7edf2', -181, -150, .55, 1.6, { n: 12, seg: 20 }); p.in([-164, -2.2, 0], [0, 0, 32], () => tube(p, 'plastic#e7edf2', -21, 0, .55, 1.4, { n: 12, seg: 18 }));
        p.decal(L.plate('Radyssey 35', ['6 × 40 mm    0.035 in', 'nominal 8 atm', 'rated burst 14 atm'], { w: 460, bg: '#ffffff', c: '#16324d' }), 15.5, [-166.6, -3.4, 5.1]);
      });
      K.part('wport', { sys: 'hub', t: B, to: [-34, 6, 0], pin: [-186, 3, 1], look: [-.3, .3, 1] }, p => { IR.luerF(p, [-181, 0, 0], [0, 180, 0], { mat: 'plastic#f2f5f7' }); p.decal(L.text('WIRE', { px: 40, c: '#24425f' }), 5.2, [-184.4, 0, 1.2]); });
      const PORT = [-181.8, -13.3, 0];
      K.part('bport', { sys: 'hub', t: B, to: [-30, -10, 0], pin: [-187, -16, 1], look: [-.3, .2, 1] }, p => { IR.luerF(p, PORT, [0, 180, 32 * -1], { mat: 'plastic#4c93cf' }); p.in(PORT, [0, 0, 32], () => p.decal(L.text('BALLOON', { px: 40, c: '#ffffff' }), 6.4, [-3.4, 0, 1.2])); });
      K.part('cock', { sys: 'hub', t: A, to: [-58, -26, 0], pin: [-205, -24, 6], look: [-.2, .3, 1] }, p => p.in(PORT, [0, 0, 32], () => IR.tap(p, [-20.2, 0, 0], [0, 180, 0], { three: false, turn: 90 })));
      // ---------- wire and packing ----------
      K.part('wire', { sys: 'wire', t: A, to: [0, 21, 0], pin: [14, .4, 0], look: [.3, .3, 1] }, p => p.in([28, 0, 0], null, () => IR.wire(p, 262, .889, { floppy: 32 })));
      K.part('packed', { sys: 'wire', aside: true, t: A, to: [0, -6, 6], pin: [-28, -17, 1], look: [.3, .3, 1] }, p => {
        const g = Kit.G.vessel(IR.line(END, -TIP), 1, .07, { n: 60, seg: 72 }); for (let i = 0; i < g.p.length; i += 3) { const th = ((Math.atan2(g.p[i + 2], g.p[i + 1]) / D) % 360 + 360) % 360, [y, z] = fold(g.p[i], th, 1, Math.hypot(g.p[i + 1], g.p[i + 2]) > 1.03); g.p[i + 1] = y; g.p[i + 2] = z; }
        { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); q.setIndex(g.i); q.computeVertexNormals(); g.n = [...q.attributes.normal.array]; }
        p.put('nylon#d8e6ef', g, [0, -17, 4]); p.in([0, -17, 4], null, () => { tube(p, 'pebax#2f6fb0', -TIP, 0, .475, x => .52 + .2 * smooth(-x, 0, 5), { n: 16, seg: 24 }); tube(p, 'pebax#2c5f98', -86, END - .4, .73, .835, { n: 8, seg: 24 }); });
      });
      K.part('sleeve', { sys: 'wire', aside: true, t: A, to: [4, -14, 10], pin: [-20, -22, 12], look: [.3, .3, 1] }, p => { p.in([0, -21.6, 10], null, () => { tube(p, 'nylon#f3d9a0', END - 6, 3, 1.15, 1.35, { n: 8, seg: 26 }); rod(p, 'steel', -62, 14, .4, { n: 6, seg: 10 }); p.torus('steel', 4, .4, [18, 0, 0], { ax: 'z' }); }); });

      // ---------- only while it is used: the artery ----------
      const layer = (p, m, a, b) => tube(p, m, 0, LONG, x => wall0(x) + a, x => wall0(x) + b, { n: 56, seg: 32 });
      K.part('artery', { sys: 'body', pin: [30, 4, 0] }, p => { layer(p, 'intima', 0, .16); layer(p, 'artery', .16, .72); layer(p, 'fascia#d9bfa6', .72, 1.2); });
      K.part('plaque', { sys: 'body', pin: [MIDDLE, -3, 0] }, p => tube(p, 'plaque', MIDDLE - REACH, MIDDLE + REACH, (x, a) => Math.min(wall0(x) - .03, offset(a, lum0(x), ecc0(x), THICK + 180)), x => wall0(x), { n: 48, seg: 56 }));
      K.part('lime', { sys: 'body', pin: [MIDDLE, -3.2, 0] }, p => { for (const [x, w, a, c] of [[-4.5, 6.5, 150, 95], [3.6, 5.6, 120, 130]]) tube(p, 'calcium', MIDDLE + x - w / 2, MIDDLE + x + w / 2, t => 2.62 + .1 * Math.sin(t * 3), t => 3.02 + .08 * Math.sin(t * 5), { n: 14, seg: 26, from: a, arc: c }); });
      K.part('lumen', { sys: 'body', cut: false, tag: false }, p => rod(p, 'contrast', 0, LONG, (x, a) => offset(a, lum0(x) - .06, ecc0(x), THICK + 180), { n: 90, seg: 36 }));
      // ---------- only while it is used: the pressure gun ----------
      const G0 = [-98, -84, 6], g = (x, y, z) => [G0[0] + x, G0[1] + y, G0[2] + z];
      K.part('gun', { sys: 'gun', cut: false, pin: g(60, 12, 8) }, p => p.in(G0, null, () => {
        tube(p, 'acrylic#e9f1f6', 8, 104, 10.2, 12.4, { n: 4, seg: 48 }); p.lathe('plastic#e9edf0', [[1, -10], [2.9, -10], [3.4, -2], [13.6, 5], [13.6, 14], [12.5, 14], [12.5, 8.2], [1, 8.2]], null, { ax: 'x', seg: 48 });
        p.lathe('plastic#e9edf0', [[6.6, 100], [15, 100], [15.6, 104], [15.6, 120], [13, 124], [6.6, 124]], null, { ax: 'x', seg: 48 }); p.box('plastic#3f8fd0', [20, 7, 11], [112, 16.4, 0], { r: 2.4 });
        p.cyl('plastic#e9edf0', 5.2, 16, [14, 19, 0]).cyl('plastic#2b3946', 25, 13, [14, 46, 2], { ax: 'z', b: 2 }).ring('chrome', 23, 25.4, 3, [14, 46, 8.4], { ax: 'z', b: .6 }).decal(IR.dial(26, 14), 45.6, [14, 46, 8.8]);
        p.decal(L.art('ml', 900, 120, (c, w) => { c.fillStyle = '#17324c'; c.font = '600 46px Inter, Segoe UI'; c.textAlign = 'center'; for (let i = 0; i <= 20; i++) { const x = 26 + i * (w - 52) / 20; c.fillRect(x - 2, 0, 4, i % 5 ? 30 : 52); if (i % 5 === 0) c.fillText(i, x, 102); } }), 61, [40, 0, 12.7]);
      }));
      K.part('needle', { sys: 'gun', cut: false, tag: false, frame: 'needle' }, p => { p.ext('plastic#d23a2f', [[-1.1, -6], [1.1, -6], [.35, 19], [-.35, 19]], .7, [0, 0, 0], { b: .1 }).cyl('black', 2.4, 1.6, null, { ax: 'z', b: .3 }); });
      K.part('screw', { sys: 'gun', cut: false, frame: 'screw', pin: [80, 10, 8] }, p => {
        const pr = [[0, 0]]; for (let i = 0; i < 44; i++) pr.push([4.9, i * 2], [6, i * 2 + 1]); pr.push([4.9, 88], [0, 88]); p.lathe('plastic#dfe5ea', pr, [14, 0, 0], { ax: 'x', seg: 28 }); p.cyl('rubber', 10.1, 5, [2.5, 0, 0], { ax: 'x', b: 1.2 }).cyl('rubber', 9.4, 5, [6, 0, 0], { ax: 'x', b: .4 }).cyl('rubber', 10.1, 5, [10.5, 0, 0], { ax: 'x', b: 1.2 });
        p.cyl('plastic#3f8fd0', 9, 22, [112, 0, 0], { ax: 'x', b: 3 }); for (const s of [-1, 1]) p.box('plastic#3f8fd0', [15, 26, 11], [113, s * 15, 0], { r: 5 });
      });
      K.part('dose', { sys: 'gun', cut: false, tag: false, twin: 'fill' }, p => p.in([0, G0[1], G0[2]], null, () => rod(p, 'contrast', G0[0] + 8.3, G0[0] + 26, 10.05, { n: 2, seg: 40 })));
      K.part('line', { sys: 'gun', cut: false, pin: [-150, -62, 0] }, p => { p.pipe('nylon#d9ecf7', HOSE, 1.7, { n: 60, seg: 10 }); IR.luerM(p, HOSE[0], [0, 0, 32]); });

      K.flow({ id: 'blood', name: 'Blood', color: '#ff5a4d', until: .1, r: .34, speed: 34, parts: [], paths: [[0, 0], [.9, 0], [-.9, .4], [.3, -.9], [-.4, .9]].map(([y, z]) => ({ path: Array.from({ length: 41 }, (_, i) => { const s = i / 40 * LONG, q = way.at(s, new Array(12)), k = lum0(s) / R0; return [q[0] + q[3] * (y * k + ecc0(s)), q[1] + q[4] * (y * k + ecc0(s)), q[2] + z * k]; }) })) });
    },
    frames: { needle: { at: [-84, -38, 17.4], axis: 'z', rate: 0 }, screw: { at: [-58, -84, 6], axis: 'x', rate: 0 } },
    monitor: { kind: 'xray', at: [-34, 0, 0], size: 90, plain: true, text: 'the catheter on the table' },
    use: {
      legs: 6, cut: 'half', floor: null, only: ['artery', 'plaque', 'lime', 'lumen', 'gun', 'needle', 'screw', 'dose', 'line'], without: ['packed', 'sleeve'], secs: [2.4, 3, 2.6, 3, 5, 3.4],
      set: [{ k: 'lesion', t: 'The narrowing is', v: 'fibrous', list: [['soft', 'Soft'], ['fibrous', 'Fibrous'], ['calcified', 'Calcified']] }, { k: 'size', t: 'Balloon', v: 6, list: [[5, '5 mm'], [6, '6 mm'], [7, '7 mm']] }, { k: 'p', t: 'Pressure at step 5', v: 10, min: 4, max: 20, step: 1, unit: 'atm' }],
      view: { box: [[0, -1, 0], [84, 24, 12]], dir: [.12, .22, 1] }, look: [null, null, null, { box: [[-40, -40, 0], [236, 118, 40]], dir: [.05, .12, 1] }, { box: [[0, 0, 0], [66, 18, 10]], dir: [.12, .2, 1] }, null, { box: [[0, -1, 0], [84, 24, 12]], dir: [.12, .24, 1] }],
      flow: u => u < 1.7 || u > 5.6 ? 'blood' : '',
      at(B_, u, s) {
        const q = state(u, s), R = q.Dia / 2, q12 = new Array(12);
        // wall and plaque: how wide the lumen is at every place now, and what the wall has to do for it
        const press = x => q.full <= 0 || x > q.tip - TIP || x < q.tip + END ? 0 : (built(x - q.tip) / R0) * (R + (q.waist / 2 - R) * env(x)) * q.full, free = x => R0 + (q.dNow / 2 - R0) * env(x), lum = x => Math.max(free(x), press(x) + .05), ecc = x => ecc0(x) * (1 - Math.min(1, q.h * 1.15));
        const wall = x => { const e = env(x), a0 = wall0(x) ** 2 - lum0(x) ** 2; return Math.sqrt(lum(x) ** 2 + a0 * (1 - .42 * Math.min(1, q.h) * (e > 0 ? 1 : 0))); }, tab = f => { const T = new Float64Array(261); for (let i = 0; i <= 260; i++) T[i] = f(i / 2); return x => { const k = Math.min(259.999, Math.max(0, x * 2)), i = Math.floor(k); return T[i] + (T[i + 1] - T[i]) * (k - i); }; }, Lu = tab(lum), Wa = tab(wall), Ec = tab(ecc), key = [q.dNow.toFixed(3), q.full.toFixed(3), q.full ? q.tip.toFixed(1) : 0, q.waist.toFixed(3), q.size, q.crack].join();
        const polar = (y, z) => ((Math.atan2(z, y) / D) % 360 + 360) % 360, cr = q.crack * smooth(q.h, .3, .7);
        B_.thread('artery', way, 0, { key, pre: (x, y, z, o) => { const r = Math.hypot(y, z) || 1e-6, w0 = wall0(x), w1 = Wa(x), k = (w1 + (r - w0) * w0 / w1) / r; o[0] = x; o[1] = y * k; o[2] = z * k; } });
        const plaque = (x, y, z, o) => { const r = Math.hypot(y, z) || 1e-6, a = polar(y, z), i0 = Math.min(wall0(x) - .03, offset(a, lum0(x), ecc0(x), THICK + 180)), f = Math.min(1, Math.max(0, (r - i0) / (wall0(x) - i0))), w1 = Wa(x); let i1 = Math.min(w1 - .03, offset(a, Lu(x), Ec(x), THICK + 180)); for (const [c, w, d] of [[118, 8, .92], [262, 6, .6]]) { const g = (a - c) / w; if (Math.abs(g) < 3) i1 += (w1 - .06 - i1) * d * cr * Math.exp(-g * g) * Math.min(1, env(x) * 1.6); } const k = (i1 + (w1 - i1) * f) / r; o[0] = x; o[1] = y * k; o[2] = z * k; };
        B_.thread('plaque', way, 0, { key, pre: plaque }); if (s.lesion === 'calcified') B_.thread('lime', way, 0, { key, pre: plaque });
        B_.away('lime', s.lesion !== 'calcified'); const dye = u < .55 || u > 5.75; B_.away('lumen', !dye);
        if (dye) B_.thread('lumen', way, 0, { key, pre: (x, y, z, o) => { const r = Math.hypot(y, z) || 1e-6, a = polar(y, z), i0 = offset(a, lum0(x) - .06, ecc0(x), THICK + 180), k = offset(a, Lu(x) - .06, Ec(x), THICK + 180) / i0; o[0] = x; o[1] = y * k; o[2] = z * k; } });
        // the devices follow the middle of the lumen
        const path = { at(x, o) { way.at(x, o); const e = x > 0 && x < LONG ? Ec(x) : 0; o[0] += o[3] * e; o[1] += o[4] * e; o[2] += o[5] * e; return o; } }, tk = q.tip.toFixed(2) + '|' + q.h.toFixed(3);
        B_.thread('wire', path, q.wire - 28, { key: q.wire.toFixed(2) + '|' + q.h.toFixed(3) });
        B_.thread(['tip', 'inner', 'outer', 'bands', 'relief'], path, q.tip, { key: tk }); B_.thread(['hub', 'wport', 'bport', 'cock'], path, q.tip, { key: tk, rigid: -150 });
        const skin = (x, y, z, o) => { const r = Math.hypot(y, z), b = built(x), th = polar(y, z), out = r > b - FILM / 2, f = q.full, [fy, fz] = f < 1 ? fold(x, th, Math.max(0, Math.min(1, q.wrap)), out) : [0, 0], e = env(q.tip + x), k = (b / R0) * (R + (q.waist / 2 - R) * e) - (out ? 0 : FILM), cy = Math.cos(th * D) * Math.max(k, .75), cz = Math.sin(th * D) * Math.max(k, .75); o[0] = x; o[1] = fy + (cy - fy) * f; o[2] = fz + (cz - fz) * f; };
        B_.thread('balloon', path, q.tip, { key: tk + '|' + [q.full.toFixed(3), q.wrap.toFixed(3), q.Dia.toFixed(3), q.waist.toFixed(3)], pre: skin }); B_.away('fill', q.full < .04);
        if (q.full >= .04) B_.thread('fill', path, q.tip, { key: tk + '|' + [q.full.toFixed(3), q.Dia.toFixed(3), q.waist.toFixed(3)], pre: (x, y, z, o) => { const r = Math.hypot(y, z) || 1e-6, b = Math.max(.7, built(x) - FILM - .02), f = Math.min(1, Math.max(0, (r - .68) / (b - .68))), e = env(q.tip + x), t = Math.max(.7, (built(x) / R0) * (R + (q.waist / 2 - R) * e) - FILM - .02), k = (.68 + (t - .68) * f * q.full) / r; o[0] = x; o[1] = y * k; o[2] = z * k; } });
        // the pressure gun is joined only when the balloon is in place
        const on = u >= 2 && u <= 5; B_.away(['gun', 'needle', 'screw', 'dose', 'line'], !on); if (on) { const v = 3.6 * q.full + .18 * Math.max(0, q.P) - (q.P < 0 ? 5 : 0) * (1 - q.full); B_.turn('needle', IR.needleTurn(q.P, 26)); B_.shift(['screw'], [-v, 0, 0]); B_.turn('screw', -q.P * 55); B_.morph('dose', (x, y, z, o) => { o[0] = x > -80 ? x - v : x; o[1] = y; o[2] = z; }, v.toFixed(3)); }
      },
      read(u, s) { const q = state(u, s), pc = d => Math.round((1 - Math.min(1, d / 6)) * 100), L_ = [['Pressure', q.P < -.05 ? 'suction' : `${q.P.toFixed(1)} atm`, q.P > 14 ? 'warn' : ''], ['Balloon', q.full < .04 ? 'folded' : `${q.Dia.toFixed(1)} mm`, s.size > 6.5 && q.full > .5 ? 'warn' : ''], [q.full > .04 ? 'Waist' : 'Narrowest place', `${(q.full > .04 ? q.waist : q.dNow).toFixed(1)} mm`], ['Narrowing', `${pc(q.dNow)} %`, u > 5.5 ? pc(q.dNow) <= 30 ? 'good' : 'warn' : ''], ['Open area', `${Math.round(Math.min(1, q.dNow / 6) ** 2 * 100)} %`]]; if (q.P > .2) L_.push(['Pull in the film (P × r)', `${(q.P * .101325 * q.Dia / 2).toFixed(1)} N/mm`]); return L_; },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-34, 0, 0], size: 90, plain: true, iodine: .53, text: 'the catheter on the table' },
      watch: u => u < .55 || u > 5.75 ? { kind: 'dsa', name: 'DSA', at: [0, 0, 0], size: 74, iodine: .8, text: 'contrast through the sheath' } : { kind: 'xray', name: 'Fluoroscopy', at: [0, 0, 0], size: 74, plain: false, iodine: .53, text: 'contrast and saline 1 : 1 in the balloon' },
    },
  };
  const HOSE = [[-209.6, -30.7, 0], [-222, -38.5, 2], [-226, -62, 4], [-200, -92, 6], [-150, -92, 6], [-124, -84, 6], [-108, -84, 6]];
})();
