// Four guidewires, their insides, a torque device and the packing hoop; used to get into a side branch, cross a narrowing and change to a stiff wire. Millimetres.
// Facts the shapes follow (sources in wires.words.js; no maker's drawing was used):
//   0.035 in = 0.89 mm, 0.014 in = 0.36 mm      stiff wire: PTFE-coated stainless steel, tapered core mandrel with a coil over all of it, J radius 3 mm, soft tip 3 or 7 cm (Cook Amplatz instructions)
//   micro wire: stainless steel shaft, soft distal coil with a platinum tip, not to be pulled back through a needle (Cook micro wire instructions)
//   hydrophilic coating takes up water and is slippery only when wet; it should not run through a metal cannula (same instructions)
//   Young's modulus: 304 stainless steel 183 to 200 GPa, nitinol in its springy (austenite) state 75 to 83 GPa (Wikipedia)
// Core widths, the taper lengths, the coil pitch and the stiffness given to the artery are round teaching values, not measurements of a product.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, smooth, hill } = IR, TAU = Math.PI * 2;
  const LW = 260, JR = 3, AX = 3, AR = 8;                                       // wire length as drawn (shortened); J radius; the enlarged tips: 3 times along, 8 times across
  // core widths (mm) in the shaft, stiffness numbers in N mm2 = modulus x pi d^4 / 64
  const EI = (E, d) => E * Math.PI * d ** 4 / 64;
  const WIRE = {
    j: { name: 'PTFE J wire', y: 22, r: .445, core: .48, E: 190000, tipd: .12 },
    h: { name: 'angled hydrophilic', y: 16, r: .445, core: .55, E: 75000, tipd: .15, angle: 8 },
    s: { name: 'extra stiff', y: 10, r: .445, core: .66, E: 190000, tipd: .15 },
    m: { name: '0.014 in micro wire', y: 5, r: .178, core: .25, E: 190000, tipd: .07, angle: 5 },
  };
  for (const k in WIRE) { const w = WIRE[k]; w.EI = EI(w.E, w.core); w.EItip = EI(w.E, w.tipd); }
  const VESSEL = 1500;                                                         // what the artery holds against a wire with, in the same unit (teaching value)

  // ---------- the shaped tips: length s from the start of the shape to a point and a tangent ----------
  const span = k => k === 'j' || k === 's' ? Math.PI * JR : WIRE[k].angle || 0;
  /** A point o to the side of the wire at x (tip at 0, x negative behind): where it is when the tip has its shape, k = how much of it (0 straight). */
  const shape = (kind, x, o, k = 1) => {
    const n = span(kind), a = x + n; if (a <= 0 || k <= .001) return [x, o];
    if (kind === 'j' || kind === 's') { const R = JR / k, t = a / R; return [-n + Math.sin(t) * (R - o), R - (R - o) * Math.cos(t)]; }
    const B = 45 * D * k, ease = 2.2, t = B * Math.min(1, a / ease), rc = ease / B; let px, py; if (a < ease) { px = Math.sin(t) * rc; py = (1 - Math.cos(t)) * rc; } else { px = Math.sin(B) * rc + Math.cos(B) * (a - ease); py = (1 - Math.cos(B)) * rc + Math.sin(B) * (a - ease); }
    return [-n + px - Math.sin(t) * o, py + Math.cos(t) * o];
  };
  /** The way back: from a point of the shaped tip to (x along the wire, o to the side). */
  const flat = (kind, px, py) => {
    const n = span(kind), X = px + n; if (X <= 0 && (kind === 'm' || kind === 'h' || py < JR)) return [px, py];
    if (kind === 'j' || kind === 's') { const a = Math.atan2(Math.max(0, X), JR - py); return [-n + JR * a, JR - Math.hypot(X, JR - py)]; }
    const B = 45 * D, ease = 2.2, rc = ease / B, ex = Math.sin(B) * rc, ey = (1 - Math.cos(B)) * rc, along = (X - ex) * Math.cos(B) + (py - ey) * Math.sin(B);
    if (along > 0) return [-n + ease + along, -(X - ex) * Math.sin(B) + (py - ey) * Math.cos(B)];
    const t = Math.min(B, Math.max(0, Math.atan2(X, rc - py))); return [-n + t * rc, rc - Math.hypot(X, rc - py)];
  };
  /** One stretch of a real-size wire, shaped, at its place on the table. */
  const length = (p, kind, mat, a, b, r, n, more) => { const w = WIRE[kind], g = Kit.G.rod(IR.line(a, b), r, { n, seg: 12 }); for (let i = 0; i < g.p.length; i += 3) { const [x, y] = shape(kind, g.p[i], g.p[i + 1]); g.p[i] = x; g.p[i + 1] = y + w.y; } p.put(mat, remake(g)); };
  const remake = g => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); q.setIndex(g.i); q.computeVertexNormals(); g.n = [...q.attributes.normal.array]; return g; };

  // ---------- the enlarged tips ----------
  const BIG = { j: -6, h: -22, s: -38, m: -51 }, FROM = -132;
  /** A wound coil along x: ring radius R, wire radius r, one turn every p. Between wa and wb the near half of every turn is left out. */
  const coil = (p, mat, y, a, b, R, r, pitch, wa, wb) => {
    const turn = (x0, t0, t1, n) => { const pts = []; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; pts.push([x0 + pitch * t / TAU, y + R * Math.cos(t), R * Math.sin(t)]); } p.pipe(mat, pts, r, { n, seg: 8 }); };
    for (let x = a; x < b - pitch * .5; x += pitch) { if (x > wa && x < wb) turn(x, 150 * D, 390 * D, 16); else turn(x, 0, TAU, 22); }
  };
  const cored = (p, mat, y, a, b, r, n = 80, seg = 22) => p.put(mat, Kit.G.rod(Kit.track([[a, y, 0], [b, y, 0]]), s => r(a + s * (b - a)), { n, seg }));
  const shell = (p, mat, y, a, b, ri, ro, from = 150, arc = 240, n = 30) => p.in([0, y, 0], null, () => tube(p, mat, a, b, ri, ro, { n, seg: 44, from, arc }));
  const taper = (x, pts) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, r0] = pts[i - 1], [x1, r1] = pts[i]; return r0 + (r1 - r0) * smooth(x, x0, x1); } return pts[pts.length - 1][1]; };

  // ---------- the artery: a trunk with a sharp, narrowed branch ----------
  const TRUNK = [[-70, 0, 0], [-35, 0, 0], [0, 0, 0], [30, 0, 0], [62, 0, 0]], BRANCH = [[-8, 0, 0], [-2, .9, 0], [3.6, 4.2, 0], [7.8, 9.6, 0], [10, 17, 0], [10.8, 25, 0], [11.8, 33, 0], [15.6, 41, 0], [23, 47, 0], [33, 49.6, 0], [46, 50, 0], [66, 50, 0]];
  const RB = 3.2, RN = .9, XC = -8;                                             // branch radius, radius left at the narrowing, where the catheter waits
  const LEAD = []; for (let x = -340; x < -8; x += 20) LEAD.push([x, 0, 0]);
  const MAIN = [...LEAD, [-8, 0, 0], [8, 0, 0], [26, 0, 0], [44, 0, 0], [62, 0, 0]], SIDE = [...LEAD, ...BRANCH];
  let KIT_;
  const made = () => {
    if (KIT_) return KIT_;
    const t = Kit.tree([{ way: TRUNK, r: 4.5, wall: .9 }, { way: BRANCH, r: RB, wall: .7, from: 1 }], { wall: .9, blend: 2.5 }), br = Kit.track(BRANCH, { n: 240 }), q = new Array(12);
    // the narrowing: where along the branch, as a length
    let sN = 0; for (let s = 0; s < br.len; s += .25) { br.at(s, q); if (q[1] >= 23) { sN = s; break; } }
    // how far every place of the branch moves when a stiff wire straightens it
    const N = 90, C = [], P0 = [-8, 0], P1 = [15, 33], P2_ = [66, 50];
    for (let i = 0; i <= N; i++) { const f = i / N; br.at(f * br.len, q); const x = (1 - f) * (1 - f) * P0[0] + 2 * f * (1 - f) * P1[0] + f * f * P2_[0], y = (1 - f) * (1 - f) * P0[1] + 2 * f * (1 - f) * P1[1] + f * f * P2_[1], w = smooth(q[1], 1, 9) * (1 - smooth(f, .86, 1)); C.push([q[0], q[1], (x - q[0]) * w, (y - q[1]) * w]); }
    const X0 = -16, Y0 = -8, W = 100, H = 70, G = new Float32Array(W * H * 2);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = X0 + i, y = Y0 + j; let dx = 0, dy = 0, sum = 0; for (const c of C) { const d2 = (x - c[0]) ** 2 + (y - c[1]) ** 2, k = Math.exp(-d2 / 30) + 1e-9 / (1 + d2 * d2); dx += c[2] * k; dy += c[3] * k; sum += k; } const fade = smooth(y, 3.5, 11); G[(j * W + i) * 2] = dx / sum * fade; G[(j * W + i) * 2 + 1] = dy / sum * fade; }
    const move = (x, y, k, o) => { const fx = Math.min(W - 1.001, Math.max(0, x - X0)), fy = Math.min(H - 1.001, Math.max(0, y - Y0)), i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j, at = (ii, jj, c) => G[(jj * W + ii) * 2 + c]; for (let c = 0; c < 2; c++) o[c] = (c ? y : x) + k * ((at(i, j, c) * (1 - a) + at(i + 1, j, c) * a) * (1 - b) + (at(i, j + 1, c) * (1 - a) + at(i + 1, j + 1, c) * a) * b); return o; };
    const ways = {}, way = (which, k) => { const key = which + k.toFixed(2); if (ways[key]) return ways[key]; const o = [0, 0]; const T = Kit.track((which === 'side' ? SIDE : MAIN).map(p => { move(p[0], p[1], p[0] > -9 ? k : 0, o); return [o[0], o[1], 0]; }), { n: 700, up: [0, 1, 0] }); let sc = 0; for (let s = 0; s < T.len; s += .25) { T.at(s, q); if (q[0] >= XC) { sc = s; break; } } T.sc = sc; return ways[key] = T; };
    const S = way('side', 0); let n0 = 0; for (let s = S.sc; s < S.len; s += .25) { S.at(s, q); if (q[1] >= 23) { n0 = s; break; } }
    return KIT_ = { t, br, sN, move, way, wall: Kit.G.field(t.wall, .62), lumen: Kit.G.field(t.lumen, .95), dn: n0 - S.sc };
  };

  // ---------- the moment u with the settings s ----------
  const state = (u, s) => {
    const k = Bench.leg, first = s.wire, goes = first === 'h' || first === 'm', changed = !goes && u > 2.75, use = goes || changed ? (goes ? first : 'h') : first, b = made(), S = b.way('side', 0), sc = S.sc, far = S.len - 5, dn = b.dn;
    // the tip of the crossing wire, as a length beyond the catheter tip
    let t, side = false;
    if (u <= 1) t = -5 + 45 * k(u, .15, 1);
    else if (u <= 1.35) t = 40 - 41 * k(u, 1, 1.35);
    else if (goes) { side = true; t = u <= 2 ? -1 + (dn - 8) * k(u, 1.65, 2) : u <= 3 ? dn - 9 + 20 * k(u, 2.1, 3) : dn + 11 + (far - sc - dn - 11) * k(u, 3, 4); }
    else if (u <= 2.75) t = -1 + 41 * k(u, 1.65, 2.2) - 41 * k(u, 2.45, 2.75);
    else { side = true; t = u <= 3.2 ? -1 + (dn + 12) * k(u, 2.85, 3.2) : dn + 11 + (far - sc - dn - 11) * k(u, 3.2, 4); }
    const out = k(u, 4.55, 4.95), cath = (far - sc - 22) * (k(u, 4, 4.5) - k(u, 5.55, 5.95)), stiffIn = k(u, 5, 5.55);
    const share = w => WIRE[w].EI / (WIRE[w].EI + VESSEL);
    const bend = share(use) * k(u, 3.35, 4) * (side || u > 4 ? 1 : 0) * (1 - out) + share('s') * k(u, 5.3, 5.8);
    const twist = goes ? 180 * (1 - k(u, 1.35, 1.65)) : changed ? 0 : 180 * (1 - k(u, 1.35, 1.65));
    return { u, first, goes, changed, use: u >= 4.97 ? 's' : use, side: u >= 4 ? true : side, sc, dn, far, t: u < 4 ? t : far - sc, out, cath, stiffIn, bend: Math.round(bend * 100) / 100, twist };
  };

  const ENL = ['jcore', 'jribbon', 'jcoil', 'jptfe', 'jweld', 'hcore', 'hjacket', 'hcoat', 'score', 'scoil', 'sweld', 'mcore', 'mcoil', 'mplat', 'mweld'];
  const REAL = { j: 'wj', h: 'wh', s: 'ws', m: 'wm' }, TQ = ['tqbody', 'tqnut', 'tqcollet'], TX = -205, TY = 16, BACK = 232;

  MACHINES.wires = {
    id: 'wires', unit: 1, floor: -68, ao: .016, dot: .3,
    view: { dir: [.14, .3, 1], open: [.18, .34, 1], laid: [.02, 1, .55], cut: [.1, .25, 1], fill: .86, list: ['jcoil', 'jcore', 'hjacket', 'scoil', 'mplat', 'jptfe'], list2: ['jcoil', 'jcore', 'hjacket', 'scoil', 'mplat', 'jptfe', 'tqbody'] },
    cut: { a: [0, 0, 1], b: [0, 1, 0], at: [-60, 0, 0], range: 4 },
    systems: [['j', 'PTFE J wire'], ['h', 'Hydrophilic wire'], ['s', 'Stiff wire'], ['m', 'Micro wire'], ['tool', 'Torque device and hoop'], ['body', 'Artery and catheter']],
    build(K) {
      const E = (id, sys, t, to, pin, fn) => K.part(id, { sys, t, to, pin, look: [.2, .35, 1] }, fn), A = [.05, .6], B = [.18, .75], C = [.32, .88];
      // ---------- enlarged tips: PTFE J wire ----------
      let y = BIG.j;
      const jr = x => taper(x, [[FROM, 1.92], [-86, 1.92], [-42, .62], [-26, .5]]);
      E('jcore', 'j', C, [0, 3, 14], [-92, y + 2, 0], p => cored(p, 'steel#aab3bb', y, FROM, -26, jr, 90));
      E('jcoil', 'j', B, [0, 4, 0], [-50, y + 3.6, 0], p => coil(p, 'wirex#cdd5da', y, FROM, -3.4, 3.1, .46, 1.04, -104, -6));
      E('jribbon', 'j', C, [6, 14, 6], [-18, y, .5], p => p.box('steel#d7dde2', [27, 1.8, .9], [-16.5, y, 0], { r: .12 }));
      E('jptfe', 'j', A, [-14, 6, 0], [-124, y + 4, 0], p => shell(p, 'ptfe#59a37a', y, FROM, -106, 3.58, 3.9));
      E('jweld', 'j', B, [14, 0, 0], [-1, y + 1.5, 0], p => p.ball('steel#e3e8ec', 3.5, [-3, y, 0], { n: 24 }));
      // ---------- hydrophilic ----------
      y = BIG.h;
      E('hcore', 'h', C, [0, 3, 18], [-70, y + 1.6, 1], p => cored(p, 'steel#8f9aa6', y, FROM, -5, x => taper(x, [[FROM, 2.2], [-78, 2.2], [-34, .72], [-5, .6]]), 100));
      E('hjacket', 'h', B, [0, 5, 0], [-55, y + 3.2, 0], p => { shell(p, 'pebax#23282f', y, FROM, -3.5, x => Math.max(taper(x, [[FROM, 2.22], [-78, 2.22], [-34, .74], [-5, .62]]), .62), 3.45, 150, 240, 90); p.ball('pebax#23282f', 3.45, [-3.5, y, 0], { n: 26 }); });
      E('hcoat', 'h', A, [0, 9, -6], [-100, y + 3.8, 0], p => shell(p, 'nylon#bfe4ff', y, FROM, -3.5, 3.47, 3.72, 160, 220, 50));
      // ---------- extra stiff ----------
      y = BIG.s;
      E('score', 's', C, [0, -3, 16], [-84, y + 2.2, 1], p => cored(p, 'steel#8b949d', y, FROM, -6, x => taper(x, [[FROM, 2.62], [-44, 2.62], [-20, .66], [-6, .55]]), 100));
      E('scoil', 's', B, [0, -5, 0], [-60, y - 3.2, 0], p => coil(p, 'wirex#bcc6cd', y, FROM, -3.4, 3.14, .49, .99, -108, -6));
      E('sweld', 's', B, [14, -2, 0], [-1, y - 1.5, 0], p => p.ball('steel#e3e8ec', 3.5, [-3, y, 0], { n: 24 }));
      // ---------- micro ----------
      y = BIG.m;
      E('mcore', 'm', C, [0, -5, 16], [-80, y + .6, .6], p => cored(p, 'steel#aab3bb', y, FROM, -4, x => taper(x, [[FROM, 1], [-82, 1], [-40, .34], [-4, .28]]), 90, 16));
      E('mcoil', 'm', B, [0, -7, 0], [-74, y - 1.4, 0], p => coil(p, 'wirex#9fabb4', y, FROM, -46, 1.2, .23, .52, -108, -46));
      E('mplat', 'm', B, [6, -8, 0], [-24, y - 1.4, 0], p => coil(p, 'platinum', y, -46, -1.6, 1.2, .23, .54, -46, -4));
      E('mweld', 'm', B, [14, -6, 0], [-.5, y, 0], p => p.ball('platinum', 1.42, [-1.3, y, 0], { n: 18 }));
      // ---------- the wires at their true width ----------
      const real = (id, kind, fn) => K.part(id, { sys: kind, cut: false, t: A, to: [0, kind === 'j' ? 14 : kind === 'h' ? 9 : kind === 's' ? 4 : -1, 0], pin: [-30, WIRE[kind].y + .6, 0], look: [.2, .3, 1] }, fn);
      real('wj', 'j', p => { length(p, 'j', 'steel#59a37a', -LW, -46, .445, 40); length(p, 'j', 'wirex#d6dde2', -46, 0, .445, 90); });
      real('wh', 'h', p => length(p, 'h', 'tungsten#2b3139', -LW, 0, s => .445, 180));
      real('ws', 's', p => { length(p, 's', 'steel#3b4a63', -LW, -70, .445, 40); length(p, 's', 'wirex#b9c4cc', -70, 0, .445, 120); });
      real('wm', 'm', p => { length(p, 'm', 'steel#6c7f94', -LW, -30, .178, 40); length(p, 'm', 'platinum', -30, 0, .19, 90); });
      // ---------- torque device ----------
      const tq = (id, t, to, pin, fn) => K.part(id, { sys: 'tool', cut: id === 'tqcollet', t, to, pin, look: [.2, .35, 1] }, p => p.in([TX, TY, 0], null, () => fn(p)));
      tq('tqbody', B, [0, 8, 0], [TX - 4, TY + 4, 0], p => { tube(p, 'plastic#e8b53c', -14, 6, .62, x => x > 1 ? 3 : 4, { n: 24, seg: 36 }); p.around(14, 4, q => q.box('plastic#e8b53c', [12, .6, .8], [-7, 0, 0], { r: .25 }), { ax: 'x' }); });
      tq('tqcollet', C, [18, 10, 0], [TX + 6, TY + 2, 0], p => tube(p, 'brass', 4, 12, .5, x => x > 8 ? 2.2 - (x - 8) * .3 : 2.2, { n: 16, seg: 24, from: 8, arc: 344 }));
      tq('tqnut', B, [30, 8, 0], [TX + 12, TY + 3.6, 0], p => { tube(p, 'plastic#2f6fb0', 6.2, 15, x => x > 12 ? .7 : 2.5, x => x > 12.5 ? 3.6 - (x - 12.5) * .5 : 3.6, { n: 20, seg: 36 }); });
      // ---------- hoop ----------
      const HC = [-315, 6, 0], pts = []; for (let i = 0; i <= 150; i++) { const a = -Math.PI / 2 + i / 150 * TAU * 3; pts.push([HC[0] + 44 * Math.cos(a), HC[1] + 44 * Math.sin(a), -4 + i / 150 * 8]); }
      pts.push([HC[0] + 18, HC[1] - 44, 4], [HC[0] + 40, HC[1] - 44, 4]);
      K.part('hoop', { sys: 'tool', cut: false, t: A, to: [-20, 8, 0], pin: [HC[0], HC[1] + 45, 0], look: [.1, .2, 1] }, p => { p.put('nylon#d9ecf7', Kit.G.vessel(Kit.track(pts, { n: 600 }), 1.5, .55, { n: 600, seg: 14 })); for (const a of [50, 130, 250]) p.box('plastic#3f8fd0', [9, 6, 13], [HC[0] + 44 * Math.cos(a * D), HC[1] + 44 * Math.sin(a * D), 0], { r: 1.5 }); });
      K.part('port', { sys: 'tool', cut: false, t: B, to: [-20, -12, 0], pin: [HC[0] - 6, HC[1] - 46, 0], look: [.1, .2, 1] }, p => IR.luerF(p, [HC[0], HC[1] - 44, -4], [0, 180, 0], { mat: 'plastic#3f8fd0' }));

      // ---------- only while it is used ----------
      const b = made();
      K.part('vessel', { sys: 'body', pin: [44, 54, 0] }, p => p.put('artery', b.wall));
      K.part('dye', { sys: 'body', cut: false, tag: false }, p => p.put('contrast', b.lumen));
      const q = new Array(12), pl = []; for (let i = 0; i <= 24; i++) { b.br.at(b.sN - 7 + 14 * i / 24, q); pl.push([q[0], q[1], q[2]]); }
      const PT = Kit.track(pl, { n: 80 }), inner = s => RB - .02 - (RB - RN) * hill(s, .5, .5, .9);
      K.part('plaque', { sys: 'body', pin: [6.6, 23, 0] }, p => p.put('plaque', Kit.G.vessel(PT, inner, s => RB + .12 - inner(s), { n: 50, seg: 40 })));
      K.part('cath', { sys: 'body', cut: false, pin: [-60, 1, 0], frame: undefined }, p => { tube(p, 'pebax#c8553d', -122, -4, .56, .83, { n: 200, seg: 20 }); tube(p, 'pebax#e0e0e0', -4, 0, .56, x => .83 - .16 * smooth(x, -4, 0), { n: 8, seg: 20 }); tube(p, 'plastic#c8553d', -133, -121, .56, x => 2.6 - 1.7 * smooth(x, -128, -121), { n: 16, seg: 24 }); });
    },
    monitor: { kind: 'xray', at: [-95, 8, 0], size: 250, dir: [0, 0, 1], up: [0, 1, 0], plain: true, iodine: .6, text: 'the wires on the table' },
    use: {
      legs: 6, cut: 'half', floor: null, only: ['vessel', 'dye', 'plaque', 'cath'], without: [...ENL, 'hoop', 'port'], secs: [2.4, 3, 3, 3, 3.4, 3.4],
      set: [{ k: 'wire', t: 'Wire you start with', v: 'h', list: [['j', 'J wire'], ['h', 'Angled hydrophilic'], ['s', 'Extra stiff'], ['m', 'Micro 0.014']] }],
      view: { box: [[20, 24, 0], [92, 62, 10]], dir: [.06, .12, 1] }, look: [null, null, null, { box: [[14, 24, 0], [56, 40, 10]], dir: [.05, .1, 1] }, null, null, null],
      flow: () => '',
      at(B_, u, s) {
        const q = state(u, s), b = made(), S = b.way(q.side ? 'side' : 'main', q.bend), Sd = b.way('side', q.bend), o = [0, 0];
        const bk = q.bend.toFixed(2);
        B_.morph('vessel', (x, y, z, out) => { b.move(x, y, q.bend, o); out[0] = o[0]; out[1] = o[1]; out[2] = z; }, bk);
        B_.morph('plaque', (x, y, z, out) => { b.move(x, y, q.bend, o); out[0] = o[0]; out[1] = o[1]; out[2] = z; }, bk);
        const dye = u < .12; B_.away('dye', !dye);
        // the catheter
        B_.thread('cath', Sd, Sd.sc + q.cath, { key: bk + '|' + q.cath.toFixed(2) });
        // the wires: the one in use, and the stiff one that takes its place
        const lay = (kind, path, tip, twist) => {
          const w = WIRE[kind], rel = tip - path.sc, dn = b.dn;
          const room = (rel < 1.5 ? .12 : q.side ? .42 : .75) * (q.side ? 1 - .6 * hill(rel, dn, 10, .5) : 1);
          B_.thread(REAL[kind], path, tip, { key: [bk, tip.toFixed(2), twist.toFixed(0), room.toFixed(2), q.side].join(), twist, pre: (x, y, z, out) => { const [a, c] = flat(kind, x, y - w.y), [px, py] = shape(kind, a, c, room); out[0] = px; out[1] = py; out[2] = z; } });
        };
        for (const k in REAL) B_.away(REAL[k], k !== q.use && !(k === 's' && u >= 4.97));
        let tip, path;
        if (u < 4.97) {
          path = q.side ? S : b.way('main', q.bend); tip = q.side ? Sd.sc + q.t : path.sc + q.t; if (u >= 4) tip = Sd.sc + (q.far - q.sc) - (q.far - q.sc + 30) * q.out;
          lay(q.use, path, tip, q.twist);
        } else { path = Sd; tip = Sd.sc - 30 + (q.far - q.sc + 30) * q.stiffIn; lay('s', path, tip, 0); }
        // the torque device sits on the wire behind the catheter
        for (const id of TQ) B_.thread(id, path, tip - BACK, { key: [bk, tip.toFixed(2), q.twist.toFixed(0), q.side].join(), rigid: TX, twist: q.twist, pre: (x, y, z, out) => { out[0] = x; out[1] = y - TY; out[2] = z; } });
      },
      read(u, s) {
        const q = state(u, s), w = WIRE[q.use], n = v => v >= 100 ? Math.round(v / 10) * 10 : v >= 10 ? Math.round(v) : v.toFixed(1), across = q.side && (u >= 4 || q.t > q.dn + 3);
        const rows = [['Wire in the artery', w.name, q.changed && u < 4.97 ? 'warn' : ''], ['Core in the shaft', `${w.core.toFixed(2)} mm`], ['Shaft stiffness E·I', `${n(w.EI)} N·mm²`], ['Tip stiffness E·I', `${n(w.EItip)} N·mm²`], ['Bend pulled straight', `${Math.round(q.bend * 100)} %`, q.bend > .4 ? 'warn' : '']];
        rows.push(['Narrowing', across ? 'crossed' : !q.goes && u > 1.6 && u <= 2.75 ? 'branch missed' : 'not crossed', across ? 'good' : !q.goes && u > 1.6 && u <= 2.75 ? 'warn' : '']);
        return rows;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-95, 8, 0], size: 250, dir: [0, 0, 1], up: [0, 1, 0], plain: true, iodine: .6, text: 'the wires on the table' },
      watch: u => u < .12 ? { kind: 'dsa', name: 'Roadmap', at: [18, 25, 0], size: 78, dir: [0, 0, 1], up: [0, 1, 0], iodine: .8, text: 'contrast shows the branch and the narrowing' } : { kind: 'xray', name: 'Fluoroscopy', at: [18, 25, 0], size: 78, dir: [0, 0, 1], up: [0, 1, 0], plain: false, gain: .7, iodine: .9, text: 'from the front' },
    },
  };
})();
