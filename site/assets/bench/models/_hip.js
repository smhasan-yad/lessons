// An infant hip written as distances, and an ultrasound scanner that looks at it. Used by models/hip.js (the 3D parts) and by the lesson graf-hip-ultrasound (the scanner).
// One set of shapes serves both, so what the picture shows is what stands in the model. No library is needed: it also runs in Node.
//   const h = HIP.make('IIc'), s = HIP.scan(h, HIP.plane({ slide: 0, up: 0, turn: 0, tilt: 0 }), 256, 320)      s.px grey values, s.id what lies where, s.see landmarks found in this plane
// Units of .93 mm (HIP.MM), so that the femoral head measures 16.7 mm. Right hip seen from the front: +x towards the midline, +y towards the head, +z to the front. The femoral head of a normal hip is centred at 0, 0, 0; the outer wall of the ilium runs up at x = 0.
// Sizes: femoral head 18 units = 16.7 mm across. Measured by ultrasound: 16.2 mm in type IIa at two months, 17.2 mm in mature hips of the same age and sex as type IIa- (Yan 2023, PMC9816717). The angles of each type follow Table 1 in Omeroglu 2014, the shapes between them are our own.
(function () {
const core = function (root) {
  'use strict';
  /** Largest of all, edges rounded over k: keeps thin borders from fraying when the shape becomes a net. */
  const blunt = (k, a, ...r) => { for (const b of r) a = smax(a, b, k); return a; };
  /** The same as a field that knows which of its terms matter near a point (for the net builder). A term may be a list: largest of these, sharp. */
  const all = (k, ...T) => { const val = t => typeof t === 'function' ? t : (x, y, z) => { let m = -1e9; for (const g of t) { const v = g(x, y, z); if (v > m) m = v; } return m; }, F = T.map(val), f = (x, y, z) => { let a = F[0](x, y, z); for (let i = 1; i < F.length; i++) a = smax(a, F[i](x, y, z), k); return a; };
    f.near = (x, y, z, r) => { const V = T.map((t, i) => typeof t === 'function' ? t(x, y, z) : t.map(g => g(x, y, z))), top = Math.max(...V.flat()), low = top - 3 * r - k, by = g => g.near ? g.near(x, y, z, r) : g, U = T.map((t, i) => typeof t === 'function' ? V[i] > low ? by(t) : null : t.filter((g, j) => V[i][j] > low).map(by)).filter(t => t && (typeof t === 'function' || t.length)); return all(k, ...U); }; return f; };
  /** v minus a field: keeps v away from it. */
  const less = (v, g) => { const f = (x, y, z) => v - g(x, y, z); if (g.near) f.near = (x, y, z, r) => less(v, g.near(x, y, z, r)); return f; };
  const D = Math.PI / 180, hyp = Math.hypot, cl = (v, a, b) => v < a ? a : v > b ? b : v, smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k), soft = (v, a, b) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const R = 9, SKIN = -26;
  const lerp = (P, v) => { for (let i = 1; i < P.length; i++) if (v >= P[i][0] || i === P.length - 1) { const [a, x] = P[i - 1], [b, y] = P[i], t = cl((v - a) / (b - a), 0, 1); return x + (y - x) * t; } };
  /** A hip from its two angles as Graf measures them. Alpha sets the bone: lower limb, rounding of the rim. Beta sets how far the head has moved out and where it holds the labrum. */
  const from = (a, b, o = {}) => ({ a, b, ll: [lerp([[65, 8.6], [57, 8], [52, 7.7], [45, 6.7], [36, 5.3]], a), lerp([[65, 8.4], [57, 8], [45, 7.6], [36, 7.1]], a)], rr: lerp([[64, .8], [60, 1.6], [57, 2.5], [50, 3.2], [36, 4.5]], a), cx: -lerp([[130, 10], [115, 8.6], [90, 4.4], [76, 2.2], [66, 1], [50, 0]], b), d: lerp([[115, 10.6], [90, 8.2], [76, 7.3], [50, 7.5]], b), cz: b > 100 ? -2.4 : 0, up: b > 100 ? 1 : 0, age: 6, ...o });
  const TYPES = {
    Ia: from(65, 50, { t: 'Mature hip' }), Ib: from(62, 63, { t: 'Mature hip with a wide cartilage roof' }), 'IIa+': from(57, 66, { age: 6, t: 'Immature, on track for its age' }), 'IIa-': from(52, 70, { age: 6, t: 'Immature, behind for its age' }), IIb: from(54, 69, { age: 18, nuc: 1.7, t: 'Late ossification' }), IIc: from(46, 74, { t: 'Critical: shallow, head still centred' }), D: from(45, 88, { t: 'The head begins to leave' }), III: from(38, 115, { t: 'Dislocated, cartilage roof pushed up' }), IV: from(35, 100, { cx: -11.4, cy: 11.6, cz: -4.4, down: 1, up: 0, t: 'Dislocated, cartilage roof pushed down' }),
  };
  /** Distance to a polygon, negative inside. */
  const poly = P => { const n = P.length; return (x, y) => { let d = 1e9, s = 1; for (let i = 0, j = n - 1; i < n; j = i++) { const a = P[i], b = P[j], ex = b[0] - a[0], ey = b[1] - a[1], wx = x - a[0], wy = y - a[1], t = cl((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1), dx = wx - ex * t, dy = wy - ey * t; d = Math.min(d, dx * dx + dy * dy); const c1 = y >= a[1], c2 = y < b[1], c3 = ex * wy > ey * wx; if (c1 && c2 && c3 || !c1 && !c2 && !c3) s = -s; } return s * Math.sqrt(d); }; };
  const seg = (a, b, r0, r1 = r0) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = 1 / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]); return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = cl((px * d[0] + py * d[1] + pz * d[2]) * l, 0, 1), qx = px - d[0] * t, qy = py - d[1] * t, qz = pz - d[2] * t; return Math.sqrt(qx * qx + qy * qy + qz * qz) - r0 - (r1 - r0) * t; }; };
  const egg = (c, r) => (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = hyp(a, b, d), k1 = hyp(a / r[0], b / r[1], d / r[2]); return k1 < 1e-9 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
  /** Curve through points [y, x], constant beyond its ends. */
  const line = P => y => { if (y >= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (y >= P[i][0]) { const [a, xa] = P[i - 1], [b, xb] = P[i], t = (y - a) / (b - a), s0 = i > 1 ? (P[i][1] - P[i - 2][1]) / (P[i][0] - P[i - 2][0]) : (xb - xa) / (b - a), s1 = i < P.length - 1 ? (P[i + 1][1] - P[i - 1][1]) / (P[i + 1][0] - P[i - 1][0]) : (xb - xa) / (b - a), h = b - a, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * xa + (t3 - 2 * t2 + t) * h * s0 + (-2 * t3 + 3 * t2) * xb + (t3 - t2) * h * s1; } return P[P.length - 1][1]; };
  const F1 = line([[36, -.9], [31, -1.6], [27, -3], [20, -6.6], [13, -10.6], [7, -13.2], [1, -15.2], [-4, -16.6], [-10, -17.4], [-22, -16.6], [-40, -15.6]]), F2 = line([[38, -13.6], [31, -15.8], [23, -18.4], [14, -20.4], [5, -21], [-6, -20.6], [-20, -20], [-40, -19.6]]);

  function build(P) {
    const [lx, ly] = P.ll, e = (90 - P.a) * D, rim = [0, ly + lx * Math.tan(e)], c = hyp(lx, rim[1] - ly), s = .95 - .35 * soft(60 - P.a, 0, 18), rho = c * c / (8 * s) + s / 2, Q = [lx / 2 - Math.sin(e) * (rho - s), (ly + rim[1]) / 2 - Math.cos(e) * (rho - s)], RY = rim[1], cx = P.cx, cz = P.cz;
    // the labrum lies on the line that leaves the rim at the angle beta; the head is pushed up against it
    const r0 = P.touch || rim, L = P.down ? [-3.1, 8.6] : [r0[0] - P.d * Math.sin(P.b * D), r0[1] - P.d * Math.cos(P.b * D)], cy = P.down ? P.cy : L[1] - Math.sqrt(Math.max(1, (R + .75) * (R + .75) - (L[0] - cx) * (L[0] - cx)));
    const n = [(L[0] - cx) / hyp(L[0] - cx, L[1] - cy), (L[1] - cy) / hyp(L[0] - cx, L[1] - cy)], u = [n[1], -n[0]], pt = (a, b) => [L[0] + u[0] * a + n[0] * b, L[1] + u[1] * a + n[1] * b], ray = (q, r) => { const l = hyp(q[0] - cx, q[1] - cy); return [cx + (q[0] - cx) / l * r, cy + (q[1] - cy) / l * r]; };
    // ---------- pelvis ----------
    /** Outer wall of the ilium above the rim: flares to the side in front, hollows behind (gluteal fossa), straight only in the middle. */
    const wing = (y, z) => { const t = y - RY; return t <= 0 ? 0 : z > 0 ? -.013 * z * t : -.019 * z * t * (1 - t / 46); };
    const ball = (x, y, z) => { const a = x - Q[0], b = y - Q[1]; return Math.sqrt(a * a + b * b + z * z) - rho; };        // the bony socket: negative inside
    const low = z => ly + .5 * Math.abs(z);                                                                                  // the ilium ends in a wedge whose tip is the lower limb
    const ilium = (x, y, z) => { const t = y - RY, inn = 2.6 + 10.6 / (1 + Math.exp((t - 1.5) / 2.6)); return Math.max(smax(wing(y, z) - x, -ball(x, y, z), P.rr), (x - inn) * .78, (low(z) - y) * .9, smax(Math.abs(z + 1) - 11.5 - .3 * Math.max(t, 0) + .0032 * Math.max(t, 0) * Math.max(t, 0), y - 37.4 + (z + 1) * (z + 1) * .016, 5)); };
    const mouth = (x, y) => ((RY - y) * .294 - x) * .96, notch = (x, y, z) => hyp(x - Q[0] - 5.4, y - Q[1] + rho, z) - 5.6;
    const wall = (x, y, z) => { const g = ball(x, y, z); return blunt(.7, -g, g - 3.6, mouth(x, y), -notch(x, y, z)); };
    const q0 = [Q[0] + rho + 1.4, Q[1] - 2, 7], pub = seg(q0, [q0[0] + 13, q0[1] - 5, 12], 4, 3.2), pub2 = seg([q0[0] + 13, q0[1] - 5, 12], [q0[0] + 22, q0[1] - 13, 13], 3.2, 3), i0 = [Q[0] + rho + .6, Q[1] - 4, -7.6], isc = seg(i0, [i0[0] - 2, i0[1] - 18, -11], 4.6, 5), isc2 = seg([i0[0] - 2, i0[1] - 18, -11], [i0[0] + 12, i0[1] - 24, 2], 4.2, 2.6);
    const under = (y, z) => y - low(z) + 2.1;
    const pubis = (x, y, z) => smin(blunt(.7, wall(x, y, z), under(y, z), 1.05 - z), blunt(.7, Math.min(pub(x, y, z), pub2(x, y, z)), -ball(x, y, z), 1.05 - z, under(y, z)), 2), ischium = (x, y, z) => smin(blunt(.7, wall(x, y, z), under(y, z), 1.05 + z), blunt(.7, Math.min(isc(x, y, z), isc2(x, y, z)), -ball(x, y, z), 1.05 + z - 2 * Math.max(0, ball(x, y, z) - 4), under(y, z)), 2);
    const tri = (x, y, z) => { const g = ball(x, y, z); return blunt(.7, -g, g - 3.3, mouth(x, y) + .4, -notch(x, y, z) + .3, y - low(z) + .1, .12 - pubis(x, y, z), .12 - ischium(x, y, z)); };
    const crest = (x, y, z) => { const t = 37 - RY, w = wing(37, z); return Math.max(smax(hyp(x - w - 1.3, 0) - 2.3, y - 40.2 + (z + 1) * (z + 1) * .016, 2.6), .12 - ilium(x, y, z), 30 - y, Math.abs(z + 1) - 14.6); };
    // ---------- femur: everything moves with the head ----------
    const fx = cx * .5 - 8.8, f0 = seg([cx - 1.2, cy - 13, cz], [fx, cy - 27, cz + 1], 4, 4), f1 = seg([fx, cy - 27, cz + 1], [fx - .4, cy - 46, cz + 1], 4, 4.2), shaft = (x, y, z) => smin(f0(x, y, z), f1(x, y, z), 3);
    const tro = egg([cx - 11.6, cy - 11, cz - 2], [4.6, 7.4, 5.4]), nk = seg([cx - 2, cy - 5, cz], [cx - 8.4, cy - 11.4, cz], 6.4, 5.4), ball2 = (x, y, z) => Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy) + (z - cz) * (z - cz)), nucR = P.nuc || 0;
    const nuc = nucR ? egg([cx + .2, cy + .8, cz], [nucR * 1.15, nucR, nucR]) : () => 99;
    const head = (x, y, z) => { const k = smin(smin(ball2(x, y, z) - R, nk(x, y, z), 3), tro(x, y, z), 4); return Math.max(k, .08 - shaft(x, y, z), nucR ? .05 - nuc(x, y, z) : -99); };
    // ---------- soft rim of the socket: turned round the axis of the head, so that it is a ring ----------
    const A = P.down ? [0, RY + 1.2] : P.up ? [0, L[1] - 1.2] : [0, RY + 2.4];
    const roofP = P.down ? [A, [-2.3, RY + .5], [-3, RY - 1.6], [-3.6, 10.2], [-1.4, 9.2], [1.5, RY - 3.4], [1.7, RY - 1.6], [1.4, RY + .8]] : [A, pt(1.7, 1.5), pt(1.7, -1.5), ray(L, 6.4), ray([lx, ly], 6.4), [lx + .9, ly - .2], [lx * .6, RY], [1.8, RY + 1.2]], roof2 = poly(roofP), lab2 = P.down ? poly([[-3.6, 10.5], [-4.7, 7.6], [-4.4, 6.4], [-2.7, 7.6], [-1.3, 9.3]]) : poly([pt(1.9, -1.2), pt(1.9, 1.6), pt(-.2, 1.5), pt(-2.9, -.2), pt(-2.6, -1.1)]);
    /** Cosine of the angle round the axis of the socket: 1 at the top, 0 in front and behind, -1 at the lower edge. */
    const axis = (x, y, z) => { const b = (x - Q[0]) * NY - (y - Q[1]) * NX, r = Math.sqrt(b * b + z * z); return r < 1e-6 ? 1 : b / r; };
    // turned round the axis of the socket, whose mouth looks outwards and a little down
    const NX = -.96, NY = -.28, turn = (x, y, z, f, out) => { const dx = x - Q[0], dy = y - Q[1], a = dx * NX + dy * NY, b = dx * NY - dy * NX, r = Math.sqrt(b * b + z * z), c1 = r < 1e-6 ? 1 : b / r; return Math.max(f(Q[0] + a * NX + r * NY, Q[1] + a * NY - r * NX), (out - c1) * r); };
    const fade = (x, y, z, f) => { const dx = x - Q[0], dy = y - Q[1], a = dx * NX + dy * NY, b = dx * NY - dy * NX, r = Math.sqrt(b * b + z * z), c1 = r < 1e-6 ? 1 : b / r; return f(Q[0] + a * NX + r * NY, Q[1] + a * NY - r * NX) + 5 * soft(-.3 - c1, 0, .7); };
    const inHead = (x, y, z) => R + .32 - ball2(x, y, z), op = (x, y, z) => Math.max(ball(x, y, z), inHead(x, y, z));
    const ax = [.8, -.6], fossa = (x, y, z) => { const a = x - Q[0], b = y - Q[1]; return .73 * Math.sqrt(a * a + b * b + z * z) - a * ax[0] - b * ax[1]; };
    const lab = (x, y, z) => blunt(.5, turn(x, y, z, lab2, -9) - .35 + 3 * soft(-.05 - axis(x, y, z), 0, .5), Math.max(inHead(x, y, z), .1 - ilium(x, y, z)));
    const cart = all(.7, (x, y, z) => { const g = ball(x, y, z), lining = Math.max(g + .04, -g - 2.1, mouth(x, y) - 1.4, -fossa(x, y, z), -notch(x, y, z) - 1), rf = turn(x, y, z, roof2, -.3); return Math.min(lining, rf); }, [inHead, less(.06, ilium), less(.06, pubis), less(.06, ischium), less(.1, lab)]);
    const lig = seg([cx + 6.6, cy - 5, cz], [Q[0] + rho * .82, Q[1] - rho * .66, 0], 1, 1.3), ligt = (x, y, z) => Math.max(lig(x, y, z), inHead(x, y, z) - .1);
    const out = P.up || P.down, pulv = (x, y, z) => { const g = Math.max(ball(x, y, z) + .05, .1 - ligt(x, y, z), .1 - lab(x, y, z), .1 - cart(x, y, z), .05 - ilium(x, y, z)), hd = R + .5 - ball2(x, y, z); return out ? Math.max(g, smax(hd, mouth(x, y) + .4 - .02 * z * z, 3)) : Math.max(g, hd, fossa(x, y, z)); };
    // ---------- capsule and its fold ----------
    const slv = seg([cx, cy, cz], [Q[0] + rho * .45, Q[1] - rho * .3, 0], R + .2, 6.8);
    const cr = seg([L[0] + u[0], L[1] + u[1], 0], [P.down ? -2.2 : -.4, A[1], 0], 1.9, 1), hull = (x, y, z) => { const b = y - cy, r = Math.sqrt(b * b + (z - cz) * (z - cz)), h = smin(ball2(x, y, z) - R - .3, nk(x, y, z) - .4, 5); if (out) return smin(h, slv(x, y, z), 3); return P.down ? h : smin(h, fade(x, y, z, (p, q) => hyp(p - L[0], q - L[1]) - 2.1), 2.4); };
    const cr3 = (x, y, z) => fade(x, y, z, (p, q) => cr(p, q, 0)), h0 = (x, y, z) => P.down ? hull(x, y, z) - .36 : smin(hull(x, y, z), cr3(x, y, z), 2) - .36;
    const capD = [-.55, -.835], cap = all(.4, (x, y, z) => { const h = hull(x, y, z), up = P.down ? 99 : cr3(x, y, z); return Math.abs(smin(h, up, 2) - .75) - .36; }, out ? (x, y, z) => .4 - Math.max(ball(x, y, z), mouth(x, y)) : () => -9, (x, y, z) => (x - cx + 8.4) * capD[0] + (y - cy + 10.6) * capD[1], less(.12, ilium), less(.1, lab), less(.1, cart), less(.12, pubis), less(.12, ischium), out ? (x, y, z) => x - 3 - Math.max(0, cy - y) * .3 : (x, y, z) => -mouth(x, y) - 1.5, (x, y, z) => turn(x, y, z, (p, q) => q, -9) - A[1] - 3.4);
    const space = (x, y, z) => Math.min(Math.max(ball(x, y, z), mouth(x, y) - .6), h0(x, y, z));
    const fold = (x, y, z) => { const a = x - cx + 5.2, b = y - cy + 8.2, w = z - cz, l = -(a + b) * .7071, e = (b - a) * .7071, r = Math.sqrt(e * e + w * w), c1 = r < 1e-6 ? 1 : e / r; return hyp(r - 6.79, l) - .95 * soft(c1, -.45, .45) + .02; };
    // ---------- layers at the side: a head that has slipped out pushes them ----------
    const push = y => .8 * Math.max(0, -cx - .5) * Math.exp(-Math.pow((y - cy + 2) / 15, 2)), round = z => z * z / 92;
    const x1 = (y, z) => F1(y) - push(y) + round(z) * .5, x2 = (y, z) => F2(y) - push(y) * .5 + round(z) * .8, xs = (y, z) => SKIN + round(z) + .004 * (y - 4) * (y - 4) * .35;
    return { P, rim, ll: [lx, ly], Q, rho, L, C: [cx, cy, cz], A, wing, ball, x1, x2, xs, ilium, pubis, ischium, tri, crest, shaft, nuc, head, lab, cart, ligt, pulv, cap, fold, hull, space, ball2 };
  }
  /** Leaves out the underside of the tip, which the last beams graze. i: the coordinate along the probe, j: the depth. */
  const trim = (C, i, j) => { while (C.length > 9 && Math.abs(C[C.length - 1][j] - C[C.length - 2][j]) > 2.4 * Math.abs(C[C.length - 1][i] - C[C.length - 2][i])) C.pop(); return C; };
  /** Contour of the ilium as beams from the side meet it, in the plane z = 0 of a hip. */
  const contour = h => { const C = []; for (let y = 30; y > 0; y -= .1) { let x = -6, d = 9, k = 0; while (x < 16 && (d = h.ilium(x, y, 0)) > .004 && k++ < 80) x += Math.max(.01, d * .8); if (d <= .02) C.push([x, y]); else if (C.length > 40) break; } return trim(C, 1, 0); };
  const roofAngle = C => { const ll = C[C.length - 1]; let m = 99, at = null; for (const p of C) { const dx = ll[0] - p[0], dy = p[1] - ll[1]; if (dx < 2.4 || dy > 24) continue; const g = Math.atan2(dy, dx); if (g < m) { m = g; at = p; } } return { a: 90 - m / D, rim: at, ll }; };
  const middle = h => { let n = 0, a = 0, b = 0; for (let y = h.L[1] - 5; y < h.L[1] + 5; y += .2) for (let x = h.L[0] - 5; x < h.L[0] + 5; x += .2) if (h.lab(x, y, 0) < 0) { n++; a += x; b += y; } return [a / n, b / n]; };
  const done = {};
  HIP.make = function (t) {
    const own = typeof t === 'object', key = own ? JSON.stringify(t) : t; if (done[key]) return done[key]; const P = { ...(own ? t : TYPES[t]) }, want = P.a; let h;
    for (let i = 0; i < 7; i++) { h = build(P); const g = roofAngle(contour(h)); if (Math.abs(g.a - want) < .15 && P.touch) break; P.touch = g.rim; P.a += (want - g.a) * .9; }
    if (!P.down) for (let i = 0, b0 = P.b; i < 3; i++) { const m = middle(h), g = h.rim2 = roofAngle(contour(h)).rim, now = Math.atan2(g[0] - m[0], g[1] - m[1]) / D; P.b += b0 - now; h = build(P); }      // the rounded rim makes the roof steeper than the corner points say: correct for it
    h.type = own ? t.type : t; h.want = want; return done[key] = h;
  };

  // ---------- the solids of the 3D model ----------
  /** Every part of a hip as [field, distance of the points, box], for Kit.G.field. */
  HIP.parts = function (t) {
    const h = HIP.make(t), [cx, cy, cz] = h.C, far = .22, X0 = SKIN - .4, neg = g => less(far, g), fan = (a, b, y0, y1) => (x, y, z) => Math.abs(z + 1) - (a + (b - a) * cl((y - y0) / (y1 - y0), 0, 1)), room = [h.space, h.head, h.cap, h.lab, h.cart, h.shaft, h.ilium].map(neg);
    const med = all(1.6, [(x, y, z) => x - h.x1(y, z) + far, ...room], (x, y, z) => h.x2(y, z) + far - x, fan(5.5, 15.5, -8, 30), (x, y, z) => y - 34.5 + .012 * z * z, (x, y) => -12 - y), min = all(1.8, [(x, y, z) => h.x1(y, z) + far - x, ...room], (x, y, z) => x - h.wing(y, z) - .1, fan(5, 11.5, -4, 26), (x, y, z) => y - 30.5 + .014 * z * z, (x, y) => cy - 6.5 - y);
    const slab = (f, g, k) => all(k, [f, g], (x, y, z) => Math.hypot(Math.max(0, Math.abs(y - 4) - 24), Math.max(0, Math.abs(z) - 13)) - 6);
    return {
      ilium: [h.ilium, .48, [-8, 4, -18, 13, 39, 17]], crest: [h.crest, .6, [-9, 28, -17, 9, 42, 16]], pubis: [h.pubis, .55, [-4, -18, .6, 34, 11, 22]], ischium: [h.ischium, .55, [-4, -36, -18, 26, 11, 6]], tri: [h.tri, .36, [-6, -14, -15, 20, 12, 15]],
      shaft: [h.shaft, .6, [cx - 14.5, cy - 52, cz - 5, cx + 5, cy - 7, cz + 7]], head: [h.head, .62, [cx - 18, cy - 21, cz - 10, cx + 10, cy + 10, cz + 10]], nuc: h.P.nuc ? [h.nuc, .3, [cx - 4, cy - 4, cz - 4, cx + 4, cy + 4, cz + 4]] : null,
      labrum: [h.lab, .32, [-14, -12, -18, 6, 24, 18]], roof: [h.cart, .34, [-14, -12, -16.5, 18, 24, 16.5]], lig: [h.ligt, .36, [cx, cy - 10, cz - 4, 18, 8, 4]], fat: [h.pulv, .38, [-12, -14, -13, 18, 16, 13]],
      capsule: [h.cap, .33, [cx - 15, cy - 22, cz - 17, cx + 20, cy + 20, cz + 20]], fold: [h.fold, .34, [cx - 14, cy - 16, cz - 9, cx, cy, cz + 9]],
      min: [min, .55, [-24, -16, -18, 5, 33, 16]], med: [med, .66, [-26, -15, -21, 2, 37, 19]],
      sub: [slab((x, y, z) => x - h.x2(y, z) + far, (x, y, z) => h.xs(y, z) + 1.12 - x, 1.8), .9, [-30, -28, -22, -10, 36, 22]], skin: [slab((x, y, z) => x - h.xs(y, z) - 1.1, (x, y, z) => h.xs(y, z) - x, .8), .5, [-31, -28, -22, -20, 36, 22]],
      gel: [(x, y, z) => blunt(.5, Math.max(X0 + .02 - x, x - h.xs(y, z) + .02), Math.hypot((y - 5) / 23, z / 5.6) * 5.6 - 5.6), .3, [-28, -22, -8, -22, 32, 8]],
    };
  };

  // ---------- where the probe stands ----------
  /** slide: mm to the front, up: mm towards the head, turn: degrees round the beam (head end of the probe to the front), tilt: degrees round the long axis of the probe (looks to the front). The face lies on the skin. */
  HIP.plane = (q = {}, o = {}) => {
    const wide = o.wide || 42, depth = o.depth || 42, t = (q.turn || 0) * D, i = (q.tilt || 0) * D, z0 = q.slide || 0, y0 = 5 + (q.up || 0), u = [0, -Math.cos(t), -Math.sin(t)], v0 = [Math.cos(i), 0, Math.sin(i)], k = u[0] * v0[0] + u[1] * v0[1] + u[2] * v0[2], v = [v0[0] - k * u[0], v0[1] - k * u[1], v0[2] - k * u[2]], l = hyp(...v);
    return { q: { ...q }, wide, depth, at: [SKIN + z0 * z0 / 92 - .4, y0, z0], u, v: v.map(c => c / l) };
  };

  // ---------- the scanner ----------
  const NAMES = HIP.names = ['', 'ilium', 'pelvis', 'shaft', 'nuc', 'lab', 'head', 'cart', 'tri', 'cap', 'fold', 'ligt', 'pulv', 'min', 'med', 'fat', 'skin', 'gel', 'joint'];
  const N1 = 1 << 16, GA = new Float32Array(N1), rnd = (s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(7); for (let i = 0; i < N1; i++) GA[i] = Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.28318 * rnd());
  const hash = (a, b, c) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1103515245); return (h ^ h >>> 16) & N1 - 1; }, vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), g = (m, n) => GA[hash(m, n, s)]; return (g(i, j) * (1 - p) + g(i + 1, j) * p) * (1 - q) + (g(i, j + 1) * (1 - p) + g(i + 1, j + 1) * p) * q; };
  const dB = v => Math.pow(10, v / 20);
  const AMP = { ilium: dB(-30), pelvis: dB(-34), shaft: dB(-30), nuc: dB(-16), lab: dB(-13), head: dB(-47), cart: dB(-43), tri: dB(-48), cap: dB(-15), fold: dB(-12), ligt: dB(-24), pulv: dB(-23), min: dB(-39), med: dB(-37), fat: dB(-31), skin: dB(-13), gel: dB(-60), joint: dB(-56) };
  const ST = ['ilium', 'pelvis', 'shaft', 'nuc', 'lab', 'head', 'cart', 'tri', 'cap', 'fold', 'ligt', 'pulv', 'space'], NS = ST.length, buf = {}; const mem = (k, n, T = Float32Array) => buf[k] && buf[k].length === n ? buf[k] : buf[k] = new T(n);
  /** Smear along one axis with weights k (odd number of them). */
  const blurY = (A, B, W, H, k) => { const r = k.length >> 1; for (let j = 0; j < H; j++) { const o = j * W; for (let i = 0; i < W; i++) { let v = 0; for (let q = -r; q <= r; q++) { const m = j + q; if (m >= 0 && m < H) v += A[m * W + i] * k[q + r]; } B[o + i] = v; } } };
  const bell = (w, r) => { const k = []; let t = 0; for (let q = -r; q <= r; q++) { const e = Math.exp(-.5 * (q / w) * (q / w)); k.push(e); t += e; } return k.map(v => v / t); };
  /** The picture: W beams, H depths, beams from the head end (0) to the foot end. o.gain in dB, o.seed for the noise. */
  HIP.scan = function (h, pl, W = 256, H = 320, o = {}) {
    const { at, u, v, wide, depth } = pl, dx = wide / W, dy = depth / H, S = Math.max(3, Math.round(.52 / dx)), gw = Math.ceil(W / S) + 2, gh = Math.ceil(H / S) + 2, M = NS + 3, G = mem('G', gw * gh * M), f = [h.ilium, (x, y, z) => Math.min(h.pubis(x, y, z), h.ischium(x, y, z)), h.shaft, h.nuc, h.lab, h.head, h.cart, h.tri, h.cap, h.fold, h.ligt, h.pulv, h.space];
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const a = (i * S + .5 - W / 2) * dx, d = j * S * dy, x = at[0] + u[0] * a + v[0] * d, y = at[1] + u[1] * a + v[1] * d, z = at[2] + u[2] * a + v[2] * d, k = (j * gw + i) * M; for (let q = 0; q < NS; q++) G[k + q] = x < -24.5 ? 9 : f[q](x, y, z); G[k + NS] = x - h.x1(y, z); G[k + NS + 1] = x - h.x2(y, z); G[k + NS + 2] = x - h.xs(y, z); }
    const N = W * H, re = mem('re', N), im = mem('im', N), t1 = mem('t1', N), t2 = mem('t2', N), id = new Uint8Array(N), px = new Uint8ClampedArray(N), g = new Float32Array(M), top = new Float32Array(W).fill(-1), cell = 1 / .17;
    const ridge = (q, w) => { const e = q / w; return e > 3 || e < -3 ? 0 : Math.exp(-.5 * e * e); }, bone = q => q > 0 ? ridge(q, .2) : q > -.24 ? 1 : ridge(q + .24, .5);      // an echo from bone starts sharply and dies away behind the surface
    for (let i = 0; i < W; i++) {
      let T = 1; const gi = i / S | 0, wx = i / S - gi;
      for (let j = 0; j < H; j++) {
        const gj = j / S | 0, wy = j / S - gj, k = (gj * gw + gi) * M, k2 = k + gw * M, A = (1 - wx) * (1 - wy), B = wx * (1 - wy), C = (1 - wx) * wy, E = wx * wy, n = j * W + i; for (let q = 0; q < M; q++) g[q] = A * G[k + q] + B * G[k + M + q] + C * G[k2 + q] + E * G[k2 + M + q];
        const a = (i + .5 - W / 2) * dx, d = j * dy, x = at[0] + u[0] * a + v[0] * d, y = at[1] + u[1] * a + v[1] * d, z = at[2] + u[2] * a + v[2] * d;
        // the slope of a structure along the beam and across it gives the angle at which the beam meets it
        const cosOf = q => { const gy = (G[k2 + q] + G[k2 + M + q] - G[k + q] - G[k + M + q]) / (2 * S * dy), gx = (G[k + M + q] + G[k2 + M + q] - G[k + q] - G[k2 + q]) / (2 * S * dx); return Math.min(1, Math.abs(gy) / (Math.sqrt(gx * gx + gy * gy) + 1e-6)); };
        let c; if (g[0] < 0) c = 1; else if (g[1] < 0) c = 2; else if (g[2] < 0) c = 3; else if (g[3] < 0) c = 4; else if (g[4] < 0) c = 5; else if (g[9] < 0 && g[5] > -.2) c = 10; else if (g[5] < 0) c = 6; else if (g[6] < 0) c = 7; else if (g[7] < 0) c = 8; else if (g[10] < 0) c = 11; else if (g[11] < 0) c = 12; else if (g[8] < 0) c = 9; else if (g[12] < 0) c = 18; else c = g[NS + 2] < 0 ? 17 : g[NS + 2] < 1.1 ? 16 : g[NS + 1] < 0 ? 15 : g[NS] < 0 ? 14 : 13;
        id[n] = c; const h1 = hash(Math.floor(x * cell), Math.floor(y * cell), Math.floor(z * cell * .6)), n1 = GA[h1], n2 = GA[h1 * 7 + 13 & N1 - 1]; let am = AMP[NAMES[c]], sp = 0;
        if (c >= 13 && c <= 15) {
          // bundles of fibres with bright sheaths between them: long along the layer, thin across it, broken here and there
          const w = c === 13 ? g[NS] : c === 14 ? g[NS + 1] : g[NS + 2];
          if (c === 15) { const l = vn(y * .055 + z * .05, w * .8 + z * .1, 5), m = vn(y * .16, w * 1.3 + 9, 6); am *= Math.pow(10, (3.5 * m + 15 * ridge(l, .3) * soft(vn(y * .09 + 3, w * .5, 8), -.9, .8)) / 20); }
          else { const lean = c === 14 ? .1 : .16, l = vn(y * .07 + w * lean, w * 1.3 + z * .16, c), l2 = vn(y * .1 + w * lean + 5, w * 2.3 + z * .2, c + 60), m = vn(y * .17 + w * .1, w * 2.4 + z * .2, c + 30); am *= Math.pow(10, (4.5 * m + (c === 14 ? 17 : 9) * ridge(l, .2) * soft(vn(y * .11 + 7, w * .5, c + 9), -1, .7) + (c === 14 ? 10 : 5) * ridge(l2, .24)) / 20); if (c === 13) am *= .35 + .65 * soft(g[NS], 0, 6); }
          if (x > 1.5) am *= .35;
        }
        // interfaces: bone, the sheets between the muscles, the coat of the cartilage, the surface of the head. No real one is equally bright everywhere
        const patch = .74 + .3 * vn(x * .55 + 5, y * .55 + z * .4, 21) + .16 * vn(x * 1.6, y * 1.6, 22), amp = cl(patch, .25, 1.4);
        for (let q = 0; q < 4; q++) if (g[q] < .7 && g[q] > -2) { const co = cosOf(q); sp += bone(g[q]) * (q === 0 ? .1 + .62 * co * co : q === 1 ? .06 + .26 * co * co : .12 + .6 * co * co) * (q === 3 ? .7 : 1) * amp * amp * 1.15; }
        if (c >= 13 && c < 17) { const th = .26 + .12 * vn(y * .4, z * .3 + 2, 31), p = ridge(g[NS], th * 1.25) * .22 * (.25 + .75 * cosOf(NS)) + ridge(g[NS + 1], th * 1.2) * .24 * (.25 + .75 * cosOf(NS + 1)); if (x < 1 && y < 34) sp += p * amp; if (g[6] < 1.2 && g[0] > .1 && g[12] > 0) sp += ridge(g[6] - .25, .3) * .3 * (.35 + .65 * cosOf(6)) * amp; }
        if (c === 9) am *= (.35 + .9 * cosOf(8)) * amp * 1.2; if (c === 5) am *= (.8 + .3 * cosOf(4)) * (.5 + .55 * amp);
        if ((c === 6 || c === 7 || c === 18) && Math.abs(g[5]) < .7) { const co = cosOf(5); sp += ridge(g[5], .13) * .1 * Math.pow(co, 14) * amp; }
        if (c === 6) { const l = vn(x * .9 + y * .3, y * .9 - x * .3 + z * .5, 40); if (l > 1.15) am *= 5; }                                 // vessels in the cartilage of the head
        re[n] = T * (am * n1 + sp * (.72 + .8 * n1)); im[n] = T * (am * n2 + sp * .8 * n2);
        const ha = Math.min(g[0], g[1], g[2], g[3] + (h.P.nuc > 3 ? 0 : .6)); if (ha < .1 && top[i] < 0) top[i] = d;
        if (ha < -.1) T *= Math.exp(-dy * 2.5); else T *= Math.exp(-dy * (c === 5 || c === 9 ? .045 : c === 14 || c === 15 ? .006 : .003));
      }
    }
    // the pulse is short along the beam and wide across it, narrowest at the focus; the scanner then averages neighbouring looks, which takes the worst of the grain away
    const ka = bell(.13 / dy, Math.max(1, Math.round(.36 / dy))), smear = (A, B) => { blurY(A, B, W, H, ka); for (let j = 0; j < H; j++) { const w = (.22 + .34 * Math.abs(j / H - .52)) / dx, r = Math.min(12, Math.ceil(2.3 * w)), kk = bell(w, r), o = j * W; for (let i = 0; i < W; i++) { let q = 0; for (let m = -r; m <= r; m++) { const e = i + m; if (e >= 0 && e < W) q += B[o + e] * kk[m + r]; } A[o + i] = q; } } };
    smear(re, t1); smear(im, t2); for (let n = 0; n < N; n++) t1[n] = Math.sqrt(re[n] * re[n] + im[n] * im[n]) * 1.9;
    const kb = bell(.1 / dy, Math.max(1, Math.round(.2 / dy))); blurY(t1, t2, W, H, kb); const kc = bell(.16 / dx, Math.max(1, Math.round(.34 / dx))), rc = kc.length >> 1, gain = o.gain || 0, sd = o.seed || 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let e = 0; for (let m = -rc; m <= rc; m++) { const q = i + m; e += t2[j * W + (q < 0 ? 0 : q >= W ? W - 1 : q)] * kc[m + rc]; } const n = j * W + i, db = 20 * Math.log10(e + .0012) + gain, v0 = Math.max(0, (db + 50) / 50), q = v0 < .74 ? v0 : 1 - .26 * Math.exp((.74 - v0) / .26); px[n] = 250 * Math.pow(q, 1.2) + 6 + GA[n * 31 + sd * 977 & N1 - 1] * 2.6; }
    return { px, id, W, H, pl, top, see: look(h, pl) };
  };
  /** Which landmarks lie in this plane, and where: in millimetres of the picture, [along the probe from its head end, depth]. */
  function look(h, pl) {
    const { at, u, v, wide, depth } = pl, P3 = (a, d) => [at[0] + u[0] * a + v[0] * d, at[1] + u[1] * a + v[1] * d, at[2] + u[2] * a + v[2] * d], first = a => { let d = 14, k = 0, e = 9; while (d < depth && k++ < 120) { const p = P3(a, d); e = h.ilium(p[0], p[1], p[2]); if (e < .01) return d; d += Math.max(.02, e * .8); } return -1; };
    const C = []; for (let a = -wide / 2; a < wide / 2; a += .15) { const d = first(a); if (d > 0) C.push([a + wide / 2, d]); else if (C.length > 30) break; } trim(C, 0, 1); const s = { wing: null, ll: null, rim: null, lab: null };
    if (C.length > 30) {
      const ll = C[C.length - 1]; let m = 99, rim = null; const G = [];                                   // the roof: from the last point backwards, the line that touches the bone
      const W0 = C.filter(p => P3(p[0] - wide / 2, p[1])[1] > h.rim[1] + 3); const n = W0.length; if (n > 24) { let sx = 0, sy = 0, sxx = 0, sxy = 0; for (const [a, d] of W0) { sx += a; sy += d; sxx += a * a; sxy += a * d; } const k = (n * sxy - sx * sy) / (n * sxx - sx * sx), b = (sy - k * sx) / n; let r = 0; for (const [a, d] of W0) r = Math.max(r, Math.abs(d - k * a - b)); s.wing = { k, b, slope: Math.atan(k) / D, bend: r, from: W0[0][0], to: W0[n - 1][0] }; }
      for (const p of C) { const da = ll[0] - p[0], dd = ll[1] - p[1]; if (dd < 2.2 || da > 24) continue; const t = Math.atan2(da, dd); if (t < m) { m = t; rim = p; } } const q = P3(ll[0] - wide / 2, ll[1]); s.off = q[2]; s.ll = ll; s.rim = rim; s.contour = C;
      s.llSeen = Math.abs(q[2]) < 1.5 && ll[1] < depth - 1 && ll[0] < wide - 1;
    }
    { const p = [h.L[0] - at[0], h.L[1] - at[1], h.L[2] === undefined ? -at[2] : h.L[2] - at[2]], a0 = p[0] * u[0] + p[1] * u[1] + p[2] * u[2], d0 = p[0] * v[0] + p[1] * v[1] + p[2] * v[2]; let n = 0, A = 0, B = 0; for (let a = a0 - 7; a < a0 + 7; a += .3) for (let d = d0 - 7; d < d0 + 7; d += .3) { const q = P3(a, d); if (a > -wide / 2 && a < wide / 2 && h.lab(q[0], q[1], q[2]) < 0) { n++; A += a; B += d; } } if (n > 27) s.lab = [A / n + wide / 2, B / n]; }
    if (s.wing && s.rim) { const b = [1, s.wing.k], r = [s.ll[0] - s.rim[0], s.ll[1] - s.rim[1]], ang = (p, q) => Math.acos(cl((p[0] * q[0] + p[1] * q[1]) / hyp(...p) / hyp(...q), -1, 1)) / D; s.a = ang(b, r); if (s.lab) s.b = ang(b, [s.lab[0] - s.rim[0], s.lab[1] - s.rim[1]]); }
    s.ok = { limb: !!s.llSeen, wing: !!(s.wing && Math.abs(s.wing.slope) < 3 && s.wing.bend < .45), lab: !!s.lab }; s.good = s.ok.limb && s.ok.wing && s.ok.lab; return s;
  }
  /** Graf's types from the angles and the age in weeks (Omeroglu 2014, Table 1). */
  HIP.look = look;
  HIP.classify = (a, b, age = 6) => a >= 60 ? b <= 55 ? 'Ia' : 'Ib' : a >= 50 ? age > 12 ? 'IIb' : age < 6 ? 'IIa' : Math.round(a) >= Math.round(55 + (age - 6) * 5 / 6) ? 'IIa+' : 'IIa-' : a >= 43 ? b < 77 ? 'IIc' : 'D' : 'III/IV';
  Object.assign(HIP, { TYPES, from, R, SKIN, MM: .93, smax, smin, contour, roofAngle, build });
  function HIP() {} root.HIP = HIP; if (typeof module === 'object' && module.exports) module.exports = HIP;
};
  const root = typeof window === 'object' ? window : globalThis; core(root); const HIP = root.HIP;
  /** Pictures computed beside the page, so that sliders stay smooth: const c = HIP.camera(done); c.snap({ hip, q, W, H, gain, seed, ...anything }). hip: a type or the numbers of a hip, q: see HIP.plane.
      Only the newest job waits. done(job with px, id, see, ms) comes when it is ready. Where a second thread is not to be had, the page computes by itself. */
  HIP.camera = function (done) {
    const shoot = j => { const t = performance.now(), s = HIP.scan(HIP.make(j.hip), HIP.plane(j.q, j), j.W, j.H, j); return { ...j, px: s.px, id: s.id, see: s.see, ms: performance.now() - t }; }; let w = null, busy = null, next = null, shut = false;
    const go = j => { busy = j; if (w) w.postMessage(j); else setTimeout(() => back(shoot(j)), 0); }, back = r => { busy = null; if (shut) return; const n = next; next = null; if (n) go(n); done(r); };
    try { const u = URL.createObjectURL(new Blob(['(' + core + ')(self);const HIP=self.HIP,shoot=' + shoot + ';onmessage=e=>{const r=shoot(e.data);postMessage(r,[r.px.buffer,r.id.buffer]);};'], { type: 'text/javascript' })); w = new Worker(u); w.onmessage = e => back(e.data); w.onerror = e => { e.preventDefault(); w = null; const j = busy; if (j) go(j); }; } catch (e) { w = null; }
    return { snap(j) { if (busy) next = j; else go(j); }, close() { shut = true; if (w) w.terminate(); w = null; }, get busy() { return !!busy; } };
  };
  /** All solids of a hip as nets, made beside the page: await HIP.nets(type, Kit.G.field). */
  HIP.nets = function (t, field) {
    const every = (P, out = {}) => { for (const k in P) out[k] = P[k] ? field(P[k][0], P[k][1], { box: P[k][2] }) : null; return out; }, one = HIP.nets.share = HIP.nets.share || ['capsule fold shaft crest', 'ilium pubis ischium tri head nuc labrum roof lig fat min med sub skin gel'];      // two threads, about the same work for each
    return Promise.all(one.map(names => new Promise(ok => {
      const some = P => Object.fromEntries(names.split(' ').map(k => [k, P[k]])); let w = null; const alone = () => { if (w) w.terminate(); w = null; setTimeout(() => ok(every(some(HIP.parts(t)))), 0); };
      try {
        const u = URL.createObjectURL(new Blob(['(' + core + ')(self);const HIP=self.HIP,field=' + field + ';onmessage=e=>{const P=HIP.parts(e.data[0]),send=[],out={};for(const k of e.data[1].split(" ")){if(!P[k]){out[k]=null;continue;}const g=field(P[k][0],P[k][1],{box:P[k][2]}),o=out[k]={p:new Float32Array(g.p),n:new Float32Array(g.n),u:new Float32Array(g.u),i:new Uint32Array(g.i)};send.push(o.p.buffer,o.n.buffer,o.u.buffer,o.i.buffer);}postMessage(out,send);};'], { type: 'text/javascript' }));
        w = new Worker(u); URL.revokeObjectURL(u); w.onmessage = e => { ok(e.data); w.terminate(); }; w.onerror = e => { e.preventDefault(); alone(); }; w.postMessage([t, names]);
      } catch (e) { alone(); }
    }))).then(L => Object.assign({}, ...L));
  };
})();
