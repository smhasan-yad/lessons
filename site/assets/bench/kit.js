// Modelling kit for machines. Closed solids are made as plain arrays and merged into one mesh per material and part, so a part
// with two hundred screws still costs one draw call. Surfaces (grain, brushing, windings, foil) and the section cut live in the shader.
// Stands alone: needs only three.js r128 as the global THREE. Lengths are whatever the assembly says (millimetres for most).
(function () {
  'use strict';
  const T3 = window.THREE, PI = Math.PI, TAU = PI * 2, D = PI / 180, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rand = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const Kit = { D, TAU, rand };

  // ---------- outlines in a plane, counter-clockwise ----------
  const area = c => { let a = 0; for (let i = 0, n = c.length; i < n; i++) { const p = c[i], q = c[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  const P2 = Kit.P2 = {
    area, ccw: c => area(c) < 0 ? c.slice().reverse() : c,
    circle: (r, n = 40, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * TAU), y + r * Math.sin(i / n * TAU)]),
    ngon: (r, n, rot = 0, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * TAU + rot * D), y + r * Math.sin(i / n * TAU + rot * D)]),
    rect: (w, h, x = 0, y = 0) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]],
    /** Round the corners of any outline. r: one radius or one per corner. */
    round(c, r, n = 5) { const out = [], N = c.length; for (let i = 0; i < N; i++) { const p = c[i], a = c[(i - 1 + N) % N], b = c[(i + 1) % N], R = Array.isArray(r) ? r[i] || 0 : r, la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), t = Math.min(R, la * .499, lb * .499); if (t < 1e-6) { out.push(p); continue; } const A = [p[0] + (a[0] - p[0]) / la * t, p[1] + (a[1] - p[1]) / la * t], B = [p[0] + (b[0] - p[0]) / lb * t, p[1] + (b[1] - p[1]) / lb * t]; for (let k = 0; k <= n; k++) { const u = k / n, v = 1 - u, w = .83; /* weight that keeps the corner close to a circle */ const den = v * v + 2 * u * v * w * .85 + u * u; out.push([(v * v * A[0] + 2 * u * v * w * .85 * p[0] + u * u * B[0]) / den, (v * v * A[1] + 2 * u * v * w * .85 * p[1] + u * u * B[1]) / den]); } } return out; },
    rrect: (w, h, r, x = 0, y = 0, n = 5) => P2.round(P2.rect(w, h, x, y), r, n),
    arc: (r, a0, a1, n = 24, x = 0, y = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * D; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }),
    /** Part of a ring between two radii, angles in degrees. */
    band: (r0, r1, a0, a1, n = 24, x = 0, y = 0) => [...P2.arc(r1, a0, a1, n, x, y), ...P2.arc(r0, a1, a0, n, x, y)],
    move: (c, x, y, rot = 0, s = 1) => { const C = Math.cos(rot * D) * s, S = Math.sin(rot * D) * s; return c.map(p => [x + p[0] * C - p[1] * S, y + p[0] * S + p[1] * C]); },
    slot: (w, h, n = 6) => P2.round(P2.rect(w, h), Math.min(w, h) / 2, n),
  };

  // ---------- solids ----------
  const geo = () => ({ p: [], n: [], u: [], i: [] });
  const vert = (g, x, y, z, a, b, c, u, v) => { g.p.push(x, y, z); g.n.push(a, b, c); g.u.push(u || 0, v || 0); return g.p.length / 3 - 1; };
  const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const tri = (c, holes) => T3.ShapeUtils.triangulateShape(c.map(q => new T3.Vector2(q[0], q[1])), (holes || []).map(k => k.map(q => new T3.Vector2(q[0], q[1]))));
  // edge directions and mitres of a closed outline
  const mitre = c => { const n = c.length, en = c.map((p, i) => { const q = c[(i + 1) % n]; return unit(q[1] - p[1], p[0] - q[0]); }), mi = c.map((p, i) => { const a = en[(i - 1 + n) % n], e = en[i], m = unit(a[0] + e[0], a[1] + e[1]), k = Math.max(.35, m[0] * e[0] + m[1] * e[1]); return [m[0] / k, m[1] / k]; }); return { en, inset: d => d ? c.map((p, i) => [p[0] - mi[i][0] * d, p[1] - mi[i][1] * d]) : c }; };
  P2.inset = (c, d) => mitre(P2.ccw(c)).inset(d);
  /** Walls around an outline that follow the steps [inset, z] of a profile. Returns the inset function. */
  function strips(g, c0, prof, o) {
    const c = c0.filter((q, i) => { const a = c0[(i - 1 + c0.length) % c0.length]; return Math.hypot(q[0] - a[0], q[1] - a[1]) > 1e-6; }), n = c.length, cr = Math.cos((o.crease || 38) * D), T = o.uv || 100, { en, inset } = mitre(c), m = prof.length - 1, sn = []; for (let k = 0; k < m; k++) sn.push(unit(prof[k + 1][1] - prof[k][1], prof[k + 1][0] - prof[k][0])); const nm = (k, q) => { const a = sn[k], b = sn[k + q]; return b && a[0] * b[0] + a[1] * b[1] > cr ? unit(a[0] + b[0], a[1] + b[1]) : a; };
    for (let k = 0; k < m; k++) { const A = inset(prof[k][0]), B = inset(prof[k + 1][0]), z0 = prof[k][1], z1 = prof[k + 1][1], u0 = nm(k, -1), u1 = nm(k, 1); for (let i = 0; i < n; i++) { const j = (i + 1) % n, pe = en[(i - 1 + n) % n], e = en[i], ne = en[j], n0 = pe[0] * e[0] + pe[1] * e[1] > cr ? unit(pe[0] + e[0], pe[1] + e[1]) : e, n1 = ne[0] * e[0] + ne[1] * e[1] > cr ? unit(ne[0] + e[0], ne[1] + e[1]) : e, q = vert(g, A[i][0], A[i][1], z0, n0[0] * u0[0], n0[1] * u0[0], u0[1], A[i][0] / T, A[i][1] / T); vert(g, A[j][0], A[j][1], z0, n1[0] * u0[0], n1[1] * u0[0], u0[1], A[j][0] / T, A[j][1] / T); vert(g, B[j][0], B[j][1], z1, n1[0] * u1[0], n1[1] * u1[0], u1[1], B[j][0] / T, B[j][1] / T); vert(g, B[i][0], B[i][1], z1, n0[0] * u1[0], n0[1] * u1[0], u1[1], B[i][0] / T, B[i][1] / T); g.i.push(q, q + 1, q + 2, q, q + 2, q + 3); } }
    return inset;
  }
  /** Flat lid over an outline with holes, facing up (s = 1) or down (s = -1). */
  function lid(g, rings, z, s, o) { const T = o.uv || 100, q = g.p.length / 3; rings.flat().forEach(p => vert(g, p[0], p[1], z, 0, 0, s, p[0] / T, p[1] / T)); tri(rings[0], rings.slice(1)).forEach(t => s > 0 ? g.i.push(q + t[0], q + t[1], q + t[2]) : g.i.push(q + t[0], q + t[2], q + t[1])); }
  const G = Kit.G = {
    /** Turned about y. pts [[r, y], ...]: starts and ends on the axis, or closes on itself. o: seg, from, arc (degrees), crease */
    lathe(pts, o = {}) {
      const g = geo(), arc = (o.arc === undefined ? 360 : o.arc) * D, a0 = (o.from || 0) * D, full = arc > TAU - 1e-4, cr = Math.cos((o.crease || 38) * D);
      let c = pts.filter((q, i) => !i || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > 1e-7); if (area(c) < 0) c = c.slice().reverse(); let big = 0; c.forEach(q => { big = Math.max(big, q[0]); });
      const seg = Math.max(3, Math.round((o.seg || 64) * arc / TAU)), n = c.length, open = c[0][0] < 1e-7 && c[n - 1][0] < 1e-7, E = [];
      for (let i = 0; i < (open ? n - 1 : n); i++) { const a = c[i], b = c[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); E.push(L < 1e-7 || (a[0] < 1e-7 && b[0] < 1e-7) ? null : { a, b, n: [(b[1] - a[1]) / L, -(b[0] - a[0]) / L] }); }
      const mix = (e, f) => !e || !f || e.n[0] * f.n[0] + e.n[1] * f.n[1] < cr ? null : unit(e.n[0] + f.n[0], e.n[1] + f.n[1]), m = E.length;
      E.forEach((e, k) => { if (!e) return; const na = mix(open ? E[k - 1] : E[(k - 1 + m) % m], e) || e.n, nb = mix(e, open ? E[k + 1] : E[(k + 1) % m]) || e.n, q0 = g.p.length / 3; for (let j = 0; j <= seg; j++) { const w = a0 + arc * j / seg, C = Math.cos(w), S = Math.sin(w); vert(g, e.a[0] * C, e.a[1], -e.a[0] * S, na[0] * C, na[1], -na[0] * S, j / seg, 0); vert(g, e.b[0] * C, e.b[1], -e.b[0] * S, nb[0] * C, nb[1], -nb[0] * S, j / seg, 1); } for (let j = 0; j < seg; j++) { const q = q0 + j * 2; if (e.a[0] > 1e-7) g.i.push(q, q + 2, q + 3); if (e.b[0] > 1e-7) g.i.push(q, q + 3, q + 1); } });
      if (!full) { const T = tri(c); [a0, a0 + arc].forEach((w, side) => { const C = Math.cos(w), S = Math.sin(w), s = side ? -1 : 1, q = g.p.length / 3; c.forEach(p => vert(g, p[0] * C, p[1], -p[0] * S, S * s, 0, C * s)); T.forEach(t => side ? g.i.push(q + t[0], q + t[2], q + t[1]) : g.i.push(q + t[0], q + t[1], q + t[2])); }); }
      return g;
    },
    cyl(r, h, o = {}) { const b = Math.min(o.b === undefined ? Math.min(r, h) * .06 : o.b, r * .9, h * .45), R = o.r2 === undefined ? r : o.r2; return G.lathe(b > 0 ? [[0, -h / 2], [r - b, -h / 2], [r, -h / 2 + b], [R, h / 2 - b], [R - b, h / 2], [0, h / 2]] : [[0, -h / 2], [r, -h / 2], [R, h / 2], [0, h / 2]], o); },
    ring(r0, r1, h, o = {}) { const b = Math.min(o.b === undefined ? Math.min(r1 - r0, h) * .1 : o.b, (r1 - r0) * .45, h * .45); return G.lathe(b > 0 ? [[r0 + b, -h / 2], [r1 - b, -h / 2], [r1, -h / 2 + b], [r1, h / 2 - b], [r1 - b, h / 2], [r0 + b, h / 2], [r0, h / 2 - b], [r0, -h / 2 + b]] : [[r0, -h / 2], [r1, -h / 2], [r1, h / 2], [r0, h / 2]], o); },
    torus(R, r, o = {}) { const n = o.n || 12; return G.lathe(P2.circle(r, n, R, 0), Object.assign({ crease: 80 }, o)); },
    ball(r, o = {}) { const n = o.n || 14, q = []; for (let i = 0; i <= n; i++) { const a = -PI / 2 + PI * i / n; q.push([i === 0 || i === n ? 0 : r * Math.cos(a), r * Math.sin(a) * (o.flat || 1)]); } return G.lathe(q, Object.assign({ seg: n * 2, crease: 80 }, o)); },
    /** Hand-shaped body through cross-sections along y. st: [[y, a, b, n], ...]: half widths in x and z, n = squareness (2 is an ellipse).
        o: t wall (0 = solid), from, arc (degrees, from +x towards +z), seg, steps */
    loft(st, o = {}) {
      const g = geo(), S = o.steps || 44, a0 = (o.from || 0) * D, arc = (o.arc === undefined ? 360 : o.arc) * D, full = arc > TAU - 1e-4, seg = Math.max(8, Math.round((o.seg || 72) * arc / TAU)), t = o.t || 0, N = st.length - 1;
      const at = u => { const k = u * N, i = Math.min(N - 1, Math.floor(k)), f = k - i, P = j => st[Math.max(0, Math.min(N, j))]; return [0, 1, 2, 3].map(c => { const a = P(i - 1)[c], b = P(i)[c], d = P(i + 1)[c], e = P(i + 2)[c]; return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }); }, R = Array.from({ length: S + 1 }, (_, i) => at(i / S));
      const pt = (q, w, d) => { const c = Math.cos(w), s = Math.sin(w), L = Math.pow(Math.pow(Math.abs(c), q[3]) + Math.pow(Math.abs(s), q[3]), -1 / q[3]); return [(q[1] - d) * c * L, q[0], (q[2] - d) * s * L, c * L, s * L]; };
      const face = (a, b, c) => { const p = g.p, n = g.n, v = k => [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]], A = v(a), B = v(b), C = v(c), e = B.map((x, i) => x - A[i]), f = C.map((x, i) => x - A[i]), m = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], s = [0, 1, 2].reduce((q, i) => q + m[i] * (n[a * 3 + i] + n[b * 3 + i] + n[c * 3 + i]), 0); s >= 0 ? g.i.push(a, b, c) : g.i.push(a, c, b); };
      const skin = (d, sg) => { const q = g.p.length / 3; for (let i = 0; i <= S; i++) for (let j = 0; j <= seg; j++) { const w = a0 + arc * j / seg, r = R[i], P = pt(r, w, d), lo = pt(R[Math.max(0, i - 1)], w, d), hi = pt(R[Math.min(S, i + 1)], w, d), dy = hi[1] - lo[1] || 1e-6; let nx = Math.sign(P[3]) * Math.pow(Math.abs(P[3]), r[3] - 1) / (r[1] - d), nz = Math.sign(P[4]) * Math.pow(Math.abs(P[4]), r[3] - 1) / (r[2] - d); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const ny = -(nx * (hi[0] - lo[0]) + nz * (hi[2] - lo[2])) / dy, m = sg / Math.hypot(1, ny); vert(g, P[0], P[1], P[2], nx * m, ny * m, nz * m, j / seg, i / S); } for (let i = 0; i < S; i++) for (let j = 0; j < seg; j++) { const k = q + i * (seg + 1) + j; face(k, k + 1, k + seg + 2); face(k, k + seg + 2, k + seg + 1); } };
      const strip = (A, B, n) => { const q = g.p.length / 3; A.forEach((a, i) => { vert(g, a[0], a[1], a[2], ...n, 0, 0); vert(g, B[i][0], B[i][1], B[i][2], ...n, 0, 0); }); for (let i = 0; i < A.length - 1; i++) { face(q + i * 2, q + i * 2 + 1, q + i * 2 + 3); face(q + i * 2, q + i * 2 + 3, q + i * 2 + 2); } };
      const ringAt = (i, d) => Array.from({ length: seg + 1 }, (_, j) => pt(R[i], a0 + arc * j / seg, d)), up = Math.sign(R[S][0] - R[0][0]) || 1; skin(0, 1);
      if (t) { skin(t, -1); strip(ringAt(0, 0), ringAt(0, t), [0, -up, 0]); strip(ringAt(S, 0), ringAt(S, t), [0, up, 0]); if (!full) [[a0, 1], [a0 + arc, -1]].forEach(([w, s]) => strip(R.map(r => pt(r, w, 0)), R.map(r => pt(r, w, t)), [Math.sin(w) * s, 0, -Math.cos(w) * s])); } else for (const [i, s] of [[0, -up], [S, up]]) strip(ringAt(i, 0), Array.from({ length: seg + 1 }, () => [0, R[i][0], 0]), [0, s, 0]);
      return g;
    },
    /** Box with rounded edges; s: steps in the rounding (1 is a chamfer that still shades softly). */
    box(w, h, d, r, s = 1) {
      const g = geo(), m = Math.min(w, h, d); r = Math.min(r === undefined ? m * .06 : r, m * .499); if (r <= 0) { const c = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], H = [w / 2, h / 2, d / 2]; c.forEach(n => { const k = n.findIndex(v => v), a = (k + 1) % 3, b = (k + 2) % 3, q = g.p.length / 3; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v]) => { const p = [0, 0, 0]; p[k] = n[k] * H[k]; p[a] = u * H[a] * n[k]; p[b] = v * H[b]; vert(g, p[0], p[1], p[2], n[0], n[1], n[2], (u + 1) / 2, (v + 1) / 2); }); g.i.push(q, q + 1, q + 2, q, q + 2, q + 3); }); return g; }
      const S = s * 2 + 1, B = [w / 2 - r, h / 2 - r, d / 2 - r], hs = .5 / S; for (let k = 0; k < 3; k++) for (const sg of [1, -1]) { const a = (k + 1) % 3, b = (k + 2) % 3, q = g.p.length / 3; for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) { const u = (i / S - .5) * sg, v = j / S - .5, c = [0, 0, 0]; c[k] = .5 * sg; c[a] = u; c[b] = v; const n = c.map(x => x - Math.sign(x) * hs); const l = Math.hypot(n[0], n[1], n[2]); n[0] /= l; n[1] /= l; n[2] /= l; vert(g, B[0] * Math.sign(c[0]) + n[0] * r, B[1] * Math.sign(c[1]) + n[1] * r, B[2] * Math.sign(c[2]) + n[2] * r, n[0], n[1], n[2], i / S, j / S); } for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const t = q + j * (S + 1) + i; g.i.push(t, t + 1, t + S + 2, t, t + S + 2, t + S + 1); } } return g;
    },
    /** Outline pushed along z, centred, with chamfered or rounded rims. o: b (size), round (steps, 0 = chamfer), holes [outlines], crease, uv (outline units per texture tile) */
    ext(out, h, o = {}) {
      const g = geo(), b = Math.min(o.b === undefined ? h * .06 : o.b, h * .45), k = o.round || 1, prof = []; if (b > 0) { for (let i = 0; i <= k; i++) { const a = i / k * PI / 2; prof.push(k > 1 ? [b * (1 - Math.sin(a)), -h / 2 + b * (1 - Math.cos(a))] : [b * (1 - i), -h / 2 + b * i]); } for (let i = k; i >= 0; i--) prof.push([prof[i][0], -prof[i][1]]); } else prof.push([0, -h / 2], [0, h / 2]);
      const face = [P2.ccw(out), ...(o.holes || []).map(q => P2.ccw(q).slice().reverse())].map(c => strips(g, c, prof, o)(b)); lid(g, face, -h / 2, -1, o); lid(g, face, h / 2, 1, o); return g;
    },
    /** Moulded cover: a tray with wall thickness t, depth d and rounded front edge r. Open rim at z = 0, front face at z = d. o: holes in the face */
    dish(out, o) {
      const g = geo(), c = P2.ccw(out), { d, t } = o, r = Math.max(o.r === undefined ? t * 2 : o.r, .001), n = o.n || 6, A = [[0, 0]], ri = Math.max(r - t, 0), B = []; for (let i = 0; i <= n; i++) { const a = i / n * PI / 2; A.push([r * (1 - Math.cos(a)), d - r + r * Math.sin(a)]); } for (let i = n; i >= 0; i--) { const a = i / n * PI / 2; B.push(ri > 0 ? [t + ri * (1 - Math.cos(a)), d - r + ri * Math.sin(a)] : [t, d - t]); if (ri <= 0) break; } B.push([t, 0], [0, 0]);
      const f1 = strips(g, c, A, o)(r), f2 = strips(g, c, B, Object.assign({}, o, { crease: 30 }))(Math.max(r, t)), H = (o.holes || []).map(q => P2.ccw(q).slice().reverse()); H.forEach(q => strips(g, q, [[0, d - t], [0, d]], o)); lid(g, [f1, ...H], d, 1, o); lid(g, [f2, ...H], d - t, -1, o); return g;
    },
    /** Closed section [[a, b], ...] carried along a path of points. o: closed, nor (surface normal per point), flat (keep section corners), taper */
    sweep(path, sec, o = {}) {
      const g = geo(), n = path.length, m = sec.length, sc = P2.ccw(sec), cr = Math.cos((o.crease || 50) * D), V = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], N = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
      const t = path.map((p, i) => N(V(o.closed ? path[(i + 1) % n] : path[Math.min(i + 1, n - 1)], o.closed ? path[(i - 1 + n) % n] : path[Math.max(i - 1, 0)]))), nn = []; let u = o.nor ? null : Math.abs(t[0][2]) < .9 ? [0, 0, 1] : [1, 0, 0]; for (let i = 0; i < n; i++) { let q = o.nor ? o.nor[i] : u; const k = dot(q, t[i]); q = N([q[0] - t[i][0] * k, q[1] - t[i][1] * k, q[2] - t[i][2] * k]); nn.push(q); u = q; }
      if (o.closed && !o.nor) { const e = nn[n - 1], k = dot(e, t[0]), f = N([e[0] - t[0][0] * k, e[1] - t[0][1] * k, e[2] - t[0][2] * k]), b0 = X(t[0], nn[0]), w = Math.atan2(dot(f, b0), dot(f, nn[0])); for (let i = 0; i < n; i++) { const a = -w * i / n, b = X(t[i], nn[i]), C = Math.cos(a), S = Math.sin(a); nn[i] = [nn[i][0] * C + b[0] * S, nn[i][1] * C + b[1] * S, nn[i][2] * C + b[2] * S]; } }
      const en = sc.map((p, i) => { const q = sc[(i + 1) % m]; return unit(q[1] - p[1], p[0] - q[0]); }), rows = o.closed ? n + 1 : n;
      for (let j = 0; j < m; j++) { const k = (j + 1) % m, pe = en[(j - 1 + m) % m], e = en[j], ne = en[k], n0 = pe[0] * e[0] + pe[1] * e[1] > cr ? unit(pe[0] + e[0], pe[1] + e[1]) : e, n1 = ne[0] * e[0] + ne[1] * e[1] > cr ? unit(ne[0] + e[0], ne[1] + e[1]) : e, q0 = g.p.length / 3; for (let r = 0; r < rows; r++) { const i = r % n, P = path[i], A = nn[i], B = X(t[i], A), f = o.taper ? o.taper(i / (n - 1)) : 1; for (const [s, q] of [[sc[j], n0], [sc[k], n1]]) vert(g, P[0] + (A[0] * s[0] + B[0] * s[1]) * f, P[1] + (A[1] * s[0] + B[1] * s[1]) * f, P[2] + (A[2] * s[0] + B[2] * s[1]) * f, A[0] * q[0] + B[0] * q[1], A[1] * q[0] + B[1] * q[1], A[2] * q[0] + B[2] * q[1], r / 8, j / m); } for (let r = 0; r < rows - 1; r++) { const q = q0 + r * 2; g.i.push(q, q + 1, q + 3, q, q + 3, q + 2); } }
      if (!o.closed) { const F = tri(sc); [0, n - 1].forEach(i => { const s = i ? 1 : -1, A = nn[i], B = X(t[i], A), f = o.taper ? o.taper(i ? 1 : 0) : 1, q = g.p.length / 3; sc.forEach(p => vert(g, path[i][0] + (A[0] * p[0] + B[0] * p[1]) * f, path[i][1] + (A[1] * p[0] + B[1] * p[1]) * f, path[i][2] + (A[2] * p[0] + B[2] * p[1]) * f, t[i][0] * s, t[i][1] * s, t[i][2] * s)); F.forEach(k => s > 0 ? g.i.push(q + k[0], q + k[1], q + k[2]) : g.i.push(q + k[0], q + k[2], q + k[1])); }); }
      return g;
    },
    /** Flat rectangle facing +z with full texture coordinates. */
    plane(w, h, uv) { const g = geo(), [a, b, c, d] = uv || [0, 0, 1, 1]; vert(g, -w / 2, -h / 2, 0, 0, 0, 1, a, b); vert(g, w / 2, -h / 2, 0, 0, 0, 1, c, b); vert(g, w / 2, h / 2, 0, 0, 0, 1, c, d); vert(g, -w / 2, h / 2, 0, 0, 0, 1, a, d); g.i.push(0, 1, 2, 0, 2, 3); return g; },
    /** Any three.js geometry as plain arrays. */
    from(b) { const x = b.index ? b : b.clone(), g = geo(), P = x.attributes.position, N = x.attributes.normal, U = x.attributes.uv; for (let i = 0; i < P.count; i++) vert(g, P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), U ? U.getX(i) : 0, U ? U.getY(i) : 0); g.i = x.index ? Array.from(x.index.array) : g.p.slice(0, P.count).map((_, i) => i); return g; },
  };
  // ---------- paths ----------
  const path = Kit.path = {
    /** Smooth curve through points. */
    curve: (pts, n, closed = false) => { const c = new T3.CatmullRomCurve3(pts.map(p => new T3.Vector3(p[0], p[1], p[2])), closed, 'centripetal'), L = c.getLength(), k = n || Math.max(8, pts.length * 7), q = c.getSpacedPoints(k); if (closed) q.pop(); return q.map(v => [v.x, v.y, v.z]); },
    /** Straight runs with bends of radius r, as in rigid pipework. */
    bend: (pts, r, n = 6) => { const out = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const p = pts[i], a = pts[i - 1], b = pts[i + 1], la = Math.hypot(a[0] - p[0], a[1] - p[1], a[2] - p[2]), lb = Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2]), t = Math.min(r, la * .49, lb * .49), A = p.map((v, k) => v + (a[k] - v) / la * t), B = p.map((v, k) => v + (b[k] - v) / lb * t); for (let k = 0; k <= n; k++) { const u = k / n, v = 1 - u, w = .72, den = v * v + 2 * u * v * w + u * u; out.push(p.map((q, m) => (v * v * A[m] + 2 * u * v * w * q + u * u * B[m]) / den)); } } out.push(pts[pts.length - 1]); return out; },
    helix: (r, h, turns, per = 20, ph = 0) => { const n = Math.round(turns * per), q = []; for (let i = 0; i <= n; i++) { const a = i / per * TAU + ph; q.push([r * Math.cos(a), -h / 2 + h * i / n, -r * Math.sin(a)]); } return q; },
    circle: (r, n = 64, y = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos(i / n * TAU), y, -r * Math.sin(i / n * TAU)]),
  };

  // ---------- surfaces ----------
  // name: [colour, roughness, metalness, surface, scale (1/mm), roughness swing, bump (mm), axis, extra]
  const S = {
    cover: ['#dcdfde', .42, 0, 'grain', 1.1, .035, .01, 0, { coat: .3 }], plastic: ['#d9dee2', .46, 0, 'grain', 1.6, .12, .012], panel: ['#39424b', .5, 0, 'grain', 1.8, .12, .014], black: ['#17191c', .48, 0, 'grain', 1.6, .15, .012], paint: ['#8d98a3', .5, .1, 'grain', .9, .14, .03], rubber: ['#1c1e21', .82, 0, 'grain', .8, .1, .03], pvc: ['#22252a', .5, 0, 'none'], pad: ['#46637c', .9, 0, 'weave', .8, .05, .05], foam: ['#3b3f45', 1, 0, 'grain', .7, .1, .25],
    cast: ['#a9aeb2', .56, .85, 'grain', .55, .22, .14], alu: ['#cfd4d8', .36, .95, 'brush', 1.5, .2, .006, 0], alux: ['#cfd4d8', .36, .95, 'brush', 1.5, .2, .006, 1], aluz: ['#cfd4d8', .36, .95, 'brush', 1.5, .2, .006, 2], steel: ['#a0a7ad', .36, .95, 'grain', .5, .16, .01], dark: ['#4d545b', .46, .8, 'grain', .7, .18, .02], stain: ['#c9ced2', .22, 1, 'brush', 1.1, .14, .004, 0], stainz: ['#c9ced2', .24, 1, 'brush', 1.1, .14, .004, 2], chrome: ['#e4e8eb', .08, 1, 'none'], anod: ['#23272c', .42, .6, 'grain', 1.2, .12, .006], zinc: ['#aeb7bf', .34, .85, 'grain', .5, .2, .01],
    turned: ['#b9bfc4', .3, 1, 'turn', 1.4, .2, .004, 1], turnedx: ['#b9bfc4', .3, 1, 'turn', 1.4, .2, .004, 0], turnedz: ['#b9bfc4', .3, 1, 'turn', 1.4, .2, .004, 2], tungsten: ['#83878d', .38, 1, 'turn', 1.1, .24, .012, 1], tungstenx: ['#83878d', .38, 1, 'turn', 1.1, .24, .012, 0], tzm: ['#9b9fa5', .42, .95, 'turn', .9, .2, .01, 1], tzmx: ['#9b9fa5', .42, .95, 'turn', .9, .2, .01, 0], graphite: ['#2b2d31', .78, .15, 'grain', 1.1, .15, .03], lead: ['#747c84', .62, .7, 'grain', .4, .2, .08],
    copper: ['#e09468', .26, 1, 'grain', .6, .18, .006], copperb: ['#e09468', .3, 1, 'brush', 1.2, .2, .004, 0], brass: ['#dcb862', .28, 1, 'grain', .6, .16, .006], gold: ['#f3c971', .2, 1, 'grain', .8, .1, .003], silver: ['#eceeef', .2, 1, 'grain', .8, .12, .003], solder: ['#c3c8cc', .3, .9, 'grain', 1, .2, .02],
    wirex: ['#a8482a', .3, .55, 'wire', .5, .1, .5, 0], wirey: ['#a8482a', .3, .55, 'wire', .5, .1, .5, 1], wirez: ['#a8482a', .3, .55, 'wire', .5, .1, .5, 2], scz: ['#b9793f', .32, .8, 'wire', .32, .1, .5, 2],
    ceramic: ['#f2eee3', .32, 0, 'none'], grp: ['#c8b886', .5, 0, 'weave', .5, .12, .02], epoxy: ['#6c7f5a', .38, 0, 'grain', .25, .12, .06], g10: ['#c4c39a', .45, 0, 'weave', .6, .1, .01], foil: ['#dfe3e6', .2, 1, 'foil', .045, .16, 1.5], carbon: ['#24272b', .3, .1, 'weave', .22, .16, .03, 0, { coat: .5 }], phosphor: ['#efe7b4', .5, 0, 'grain', 2, .1, .01], crystal: ['#cfe9dd', .18, 0, 'none'], pzt: ['#b7a98c', .5, 0, 'grain', 2, .1, .004], silicone: ['#8d9ea9', .5, 0, 'grain', 1, .08, .01], chip: ['#1b1d21', .5, 0, 'grain', 2, .1, .006], fr4: ['#6f7d4e', .55, 0, 'none'],
    pcb: ['#ffffff', .42, 0, 'none', 1, 0, 0, 0, { map: 'pcb' }], decal: ['#ffffff', .5, 0, 'none', 1, 0, 0, 0, { map: 'decal', lift: 1 }], screen: ['#ffffff', .72, 0, 'none', 1, 0, 0, 0, { map: 'decal', glow: 1, lift: 1 }],
    glass: ['#d8ecf5', .04, 0, 'none', 1, 0, 0, 0, { clear: .1 }], leadglass: ['#e6d9a8', .05, 0, 'none', 1, 0, 0, 0, { clear: .22 }], oil: ['#e0a02c', .06, 0, 'none', 1, 0, 0, 0, { clear: .2 }], helium: ['#7fd3ff', .08, 0, 'none', 1, 0, 0, 0, { clear: .3 }], tint: ['#20262d', .06, 0, 'none', 1, 0, 0, 0, { clear: .72 }], gel: ['#8fd0ff', .08, 0, 'none', 1, 0, 0, 0, { clear: .35 }], acrylic: ['#eef7fb', .06, 0, 'none', 1, 0, 0, 0, { clear: .16 }], pane: ['#a9bccb', .06, 0, 'none', 1, 0, 0, 0, { clear: .06 }],
    glow: ['#ffffff', .5, 0, 'none', 1, 0, 0, 0, { emit: 1 }],
  };
  Kit.surfaces = S;
  const CODE = { none: 0, grain: 1, brush: 2, turn: 3, wire: 4, weave: 5, foil: 6 };
  // A point is removed when it lies beyond both planes: one plane alone gives a half cut, two take out a wedge.
  const U = Kit.uniforms = { cutA: { value: new T3.Vector4(0, 0, 0, 1e9) }, cutB: { value: new T3.Vector4(0, 0, 0, -1e9) }, cutVP: { value: new T3.Matrix4() }, hatch: { value: .02 } };
  const NOISE = `float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const VS = ['varying vec3 vObj,vWld,vNob;\nvoid main() {', `#include <project_vertex>
vObj=position;vNob=normal;{vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vWld=(modelMatrix*wq).xyz;}`];
  const CUTFN = 'uniform vec4 cutA,cutB;bool gone(vec3 w){return dot(cutA.xyz,w)>cutA.w&&dot(cutB.xyz,w)>cutB.w;}';
  function patch(m, def) {
    const [, , , surf, sc, ra, bu, ax, ex = {}] = def; m.userData.surf = { value: new T3.Vector4(sc || 1, ra || 0, bu || 0, ax || 0) }; m.defines = Object.assign(m.defines || {}, { SURF: CODE[surf || 'none'] });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { surf: m.userData.surf, cutA: U.cutA, cutB: U.cutB });
      s.vertexShader = s.vertexShader.replace('void main() {', VS[0]).replace('#include <project_vertex>', VS[1]);
      s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vObj,vWld,vNob;uniform vec4 surf;${CUTFN}${NOISE}
vec3 bumpy(vec3 N,vec3 P,float h){vec3 sx=dFdx(P),sy=dFdy(P),ka=cross(sy,N),kb=cross(N,sx);float det=dot(sx,ka);vec3 g=sign(det)*(dFdx(h)*ka+dFdy(h)*kb);return normalize(abs(det)*N-g);}
void main() {
#ifdef CUT
if(gone(vWld))discard;
#endif
float sH=0.,sR=0.,sC=1.;
#if SURF>0
{vec3 q=vObj*surf.x;float ax=surf.w;vec3 A=ax<.5?vec3(1,0,0):ax<1.5?vec3(0,1,0):vec3(0,0,1);
#if SURF==1
float fd=1.-smoothstep(.3,1.1,max(length(dFdx(q)),length(dFdy(q))));float n=vns(q)*.6+vns(q*2.7+5.)*.4-.5;sR=n*2.*fd;sH=n*fd;float lo=vns(vObj*surf.x*.09+9.)-.5;sR+=lo*.7;sC=1.+lo*surf.y*.4;
#elif SURF==2
vec3 st=mix(vec3(1.),vec3(.02),A);q*=st;float fd=1.-smoothstep(.4,1.4,max(length(dFdx(q)),length(dFdy(q))));float n=vns(q)*.55+vns(q*3.1+4.)*.45-.5;sR=n*2.*fd;sH=n*fd;sC=1.+n*.1*fd;float lo=vns(vObj*surf.x*.05)-.5;sR+=lo*.6;
#elif SURF==3
float al=dot(vObj,A),rr=length(vObj-A*al);float u=(abs(dot(normalize(vNob),A))>.55?rr:al)*surf.x;float fd=1.-smoothstep(.4,1.4,fwidth(u));float n=vns(vec3(u,3.,1.))*.6+vns(vec3(u*2.9,7.,2.))*.4-.5;sR=n*2.*fd;sH=n*fd;sC=1.+n*.12*fd;
#elif SURF==4
float al=dot(vObj,A),rr=length(vObj-A*al);float u=(abs(dot(normalize(vNob),A))>.55?rr:al)*surf.x;float fw=fwidth(u),fd=1.-smoothstep(.35,.9,fw);float f=fract(u)-.5;sH=sqrt(max(0.,.25-f*f))*fd;sC=mix(.8,1.12-smoothstep(.22,.5,abs(f))*.75,fd)*(1.+(h13(vec3(floor(u),1.,2.))-.5)*.16);
#elif SURF==5
vec3 w=abs(normalize(vNob));vec2 p=w.x>w.y&&w.x>w.z?q.yz:w.y>w.z?q.xz:q.xy;float fd=1.-smoothstep(.3,.9,max(length(dFdx(p)),length(dFdy(p))));vec2 c=floor(p),f=fract(p)-.5;float od=mod(c.x+c.y,2.);float r=od>.5?f.x:f.y;sH=(.25-r*r)*fd;sC=1.+(od-.5)*.24*fd;sR=(od-.5)*.5*fd;
#elif SURF==6
float a=vns(q),b=vns(q*2.3+11.),c=vns(q*5.1+3.);float n=abs(a-.5)*1.+abs(b-.5)*.55+abs(c-.5)*.25;sH=n;sR=(b-.5)*.5;
#endif
}
#endif`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=sC;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+sR*surf.y,.04,1.);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n#if SURF>0\nnormal=bumpy(normal,-vViewPosition,sH*surf.z);\n#endif');
      if (ex.clear !== undefined) s.fragmentShader = s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `float mir=opacity<.08?.12:1.;vec3 spc=reflectedLight.directSpecular+reflectedLight.indirectSpecular,dif=outgoingLight-spc;spc*=mir;float fz=mir*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.6);float ba=clamp(opacity+(1.-opacity)*fz*.55,0.,1.),pk=max(spc.r,max(spc.g,spc.b)),fa=clamp(ba+pk,0.,1.);gl_FragColor=vec4((dif*ba+spc)/max(fa,.001),fa);`);
          };
    m.customProgramCacheKey = () => 'kit' + (ex.clear !== undefined ? 'c' : '');
  }
  const mats = new Map(), live = new Set(); let env = null, cutting = false;
  /** Material for a surface. Parts that the section may cut use their own copy. */
  Kit.mat = (name, cut) => {
    const key = name + (cut ? '|cut' : ''); if (mats.has(key)) return mats.get(key); const d = S[name]; if (!d) throw new Error('No surface called ' + name); const ex = d[8] || {}, o = { color: 0xffffff, roughness: d[1], metalness: d[2], vertexColors: true };
    const m = ex.coat ? new T3.MeshPhysicalMaterial(Object.assign(o, { clearcoat: ex.coat, clearcoatRoughness: .22 })) : new T3.MeshStandardMaterial(o); m.name = name;
    if (ex.map) { m.map = ex.map === 'pcb' ? Kit.pcbTexture() : Kit.atlas().tex; if (ex.lift) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; m.transparent = true; } } if (ex.glow) { m.emissive = new T3.Color(.9, .9, .9); m.emissiveMap = m.map; m.color.setScalar(.12); }
    if (ex.emit) { m.emissive = new T3.Color(1, 1, 1); m.onBeforeCompile = null; } if (ex.clear !== undefined) { m.transparent = true; m.opacity = ex.clear; m.depthWrite = false; m.side = T3.DoubleSide; }
    patch(m, d); if (ex.emit) { const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=diffuseColor.rgb*2.4;diffuseColor.rgb*=.1;'); }; m.customProgramCacheKey = () => 'kitglow'; }
    m.envMap = env; m.envMapIntensity = ex.glow ? .16 : ex.clear !== undefined ? 1.1 : d[2] > .5 ? 1 : .62; if (cut) { m.userData.cut = true; if (cutting) slice(m, true); } mats.set(key, m); live.add(m); return m;
  };
  const slice = (m, on) => { if (on) m.defines.CUT = 1; else delete m.defines.CUT; m.needsUpdate = true; };
  /** Switch the section on or off for every material that belongs to a cut part. */
  Kit.cutting = on => { if (on === cutting) return; cutting = on; for (const m of live) if (m.userData.cut) slice(m, on); };
  // Cut faces. For each solid the walls beyond the cut are counted in the stencil buffer (back wall +1, front wall -1). Where the count is not zero
  // the cut goes through material, and the solid is painted there, flat and hatched, at the depth of the cutting plane.
  Kit.countMat = back => { const k = back ? '_cb' : '_cf'; if (Kit[k]) return Kit[k]; const m = Kit[k] = new T3.ShaderMaterial({ uniforms: { cutA: U.cutA, cutB: U.cutB }, vertexShader: 'varying vec3 vWld;void main(){vec4 q=modelMatrix*vec4(position,1.);vWld=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying vec3 vWld;${CUTFN}void main(){if(gone(vWld))discard;gl_FragColor=vec4(1.);}`, side: back ? T3.BackSide : T3.FrontSide, depthTest: false, depthWrite: false }); m.colorWrite = false; m.stencilWrite = true; m.stencilFunc = T3.AlwaysStencilFunc; m.stencilFail = m.stencilZFail = m.stencilZPass = back ? T3.IncrementWrapStencilOp : T3.DecrementWrapStencilOp; return m; };
  Kit.capMat = () => { if (Kit._cap) return Kit._cap; const m = Kit._cap = new T3.ShaderMaterial({ uniforms: { cutA: U.cutA, cutB: U.cutB, cutVP: U.cutVP, hatch: U.hatch }, vertexColors: true, vertexShader: 'varying vec3 vWld,vCol;void main(){vCol=color;vec4 q=modelMatrix*vec4(position,1.);vWld=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying vec3 vWld,vCol;uniform mat4 cutVP;uniform float hatch;${CUTFN}
void main(){if(gone(vWld))discard;vec3 rd=normalize(vWld-cameraPosition);float da=dot(cutA.xyz,rd),db=dot(cutB.xyz,rd),qa=da<-1e-5?(cutA.w-dot(cutA.xyz,cameraPosition))/da:1e9,qb=db<-1e-5?(cutB.w-dot(cutB.xyz,cameraPosition))/db:1e9;bool ua=qa<qb;float t=min(qa,qb);if(t>1e8||t<0.)discard;vec3 c=cameraPosition+rd*t;vec4 e=cutVP*vec4(c,1.);gl_FragDepth=clamp(e.z/e.w*.5+.5,0.,1.);vec3 n=ua?cutA.xyz:cutB.xyz;float s=dot(c,vec3(1.,.8,1.3))*hatch,l=abs(fract(s)-.5),a=fwidth(s)*1.3;float line=(1.-smoothstep(.05,.05+a,l))*(1.-smoothstep(.25,.6,a));float lit=.5+.28*abs(n.z)+.16*max(n.y,0.)+.12*max(-n.x,0.);gl_FragColor=vec4((vCol*.92+.02)*lit*(1.-.3*line),1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`, side: T3.BackSide }); m.stencilWrite = true; m.stencilRef = 0; m.stencilFunc = T3.NotEqualStencilFunc; return m; };
  // depth for shadows, with the same piece missing
  Kit.depthMat = () => { if (Kit._dm) return Kit._dm; const m = Kit._dm = new T3.MeshDepthMaterial({ depthPacking: T3.RGBADepthPacking, side: T3.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { cutA: U.cutA, cutB: U.cutB }); s.vertexShader = s.vertexShader.replace('void main() {', VS[0].replace('vObj,vWld,vNob', 'vWld')).replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWld=(modelMatrix*wq).xyz;}'); s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vWld;${CUTFN}\nvoid main() {\nif(gone(vWld))discard;`); }; return m; };
  // faint outline of a part that has been switched to see-through
  Kit.ghost = () => { if (Kit._gm) return Kit._gm; const vs = `varying vec3 vN,vP;void main(){vec3 q=position,n=normal;
#ifdef USE_INSTANCING
q=(instanceMatrix*vec4(q,1.)).xyz;n=mat3(instanceMatrix)*n;
#endif
vec4 mv=modelViewMatrix*vec4(q,1.);vN=normalMatrix*n;vP=-mv.xyz;gl_Position=projectionMatrix*mv;}`; return Kit._gm = new T3.ShaderMaterial({ uniforms: { tint: { value: new T3.Color('#9fc4e6') }, base: { value: .012 }, rim: { value: .3 } }, vertexShader: vs, fragmentShader: `uniform vec3 tint;uniform float base,rim;varying vec3 vN,vP;void main(){float f=1.-abs(dot(normalize(vN),normalize(vP)));gl_FragColor=vec4(tint*(.5+.6*f),base+rim*pow(f,2.6));
#include <tonemapping_fragment>
#include <encodings_fragment>
}`, transparent: true, depthWrite: false, side: T3.DoubleSide }); };
  // one flat colour, for picking and for outlines
  Kit.flat = () => { if (Kit._fm) return Kit._fm; return Kit._fm = new T3.ShaderMaterial({ uniforms: { id: { value: new T3.Vector4() }, on: { value: 0 }, cutA: U.cutA, cutB: U.cutB }, vertexShader: `varying vec3 vWld;void main(){vec4 q=vec4(position,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
q=modelMatrix*q;vWld=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`, fragmentShader: `uniform vec4 id;uniform float on;varying vec3 vWld;${CUTFN}void main(){if(on>.5&&gone(vWld))discard;gl_FragColor=id;}`, side: T3.DoubleSide }); };
  Kit.setEnv = t => { env = t; for (const m of live) { m.envMap = t; m.needsUpdate = true; } };

  // ---------- drawn textures ----------
  /** One big sheet that holds every label, name plate and screen of the machines. */
  Kit.atlas = () => { if (Kit._at) return Kit._at; const N = 2048, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), tex = new T3.CanvasTexture(cv); tex.encoding = T3.sRGBEncoding; tex.anisotropy = 8; return Kit._at = { cv, g, tex, x: 2, y: 2, row: 0, map: new Map(), W: N, H: N, k: 1 }; };
  /** Empty the sheet before the next machine is built; a scene with several machines draws them smaller (k). */
  Kit.clean = (W = 2048, H = W, k = 1) => { const A = Kit.atlas(); A.k = k; if (A.W !== W || A.H !== H) { A.cv.width = A.W = W; A.cv.height = A.H = H; A.tex.dispose(); } A.g.clearRect(0, 0, W, H); A.map.clear(); A.x = A.y = 2; A.row = 0; A.tex.needsUpdate = true; };
  /** Reserve w x h pixels under a name and paint them once. Returns [u0, v0, u1, v1]. */
  Kit.decal = (key, w, h, draw) => { const A = Kit.atlas(); if (A.map.has(key)) return A.map.get(key); const k = A.k, w0 = w, h0 = h; w = Math.ceil(w * k); h = Math.ceil(h * k); if (A.x + w + 2 > A.W) { A.x = 2; A.y += A.row + 3; A.row = 0; } if (A.y + h > A.H) { console.warn('Label sheet is full', key); A.y = 2; } const g = A.g; g.save(); g.beginPath(); g.rect(A.x, A.y, w, h); g.clip(); g.translate(A.x, A.y); g.scale(w / w0, h / h0); draw(g, w0, h0); g.restore(); const uv = [(A.x + .5) / A.W, 1 - (A.y + h - .5) / A.H, (A.x + w - .5) / A.W, 1 - (A.y + .5) / A.H]; A.map.set(key, uv); A.x += w + 3; A.row = Math.max(A.row, h); A.tex.needsUpdate = true; return uv; };
  const font = (g, px, w = 600) => { g.font = `${w} ${px}px "Bahnschrift","Segoe UI",Arial,sans-serif`; };
  const label = Kit.label = {
    /** Printed text only, no background. */
    text: (t, o = {}) => { const px = o.px || 40, w = Math.ceil((o.w || .56) * px * t.length + px * .5), hgt = Math.ceil(px * 1.35); return { key: 't:' + t + px + (o.c || ''), w, h: hgt, draw: g => { font(g, px, o.weight || 600); g.fillStyle = o.c || '#2b3239'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, hgt / 2 + 1, w - 4); } }; },
    /** Maker's plate: a title and lines of data. */
    plate: (title, lines, o = {}) => { const w = o.w || 300, hgt = 58 + lines.length * 27; return { key: 'p:' + title + lines.join(), w, h: hgt, draw: g => { g.fillStyle = o.bg || '#dfe3e6'; g.fillRect(0, 0, w, hgt); g.strokeStyle = '#59626b'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, hgt - 8); g.fillStyle = o.c || '#1d242b'; font(g, 27, 700); g.textBaseline = 'middle'; g.fillText(title, 16, 32, w - 32); font(g, 20, 400); lines.forEach((t, i) => g.fillText(t, 16, 64 + i * 26, w - 32)); } }; },
    /** Yellow warning triangle with a sign: hv, xray, mag, hot, laser, spin, cold, esd */
    warn: (kind, words) => { const w = words ? 330 : 128, hgt = 128; return { key: 'w:' + kind + (words || ''), w, h: hgt, draw: g => { if (words) { g.fillStyle = '#f7c81e'; g.fillRect(0, 0, w, hgt); g.strokeStyle = '#17191c'; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, hgt - 6); } g.save(); g.translate(64, 68); g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -50); g.lineTo(52, 40); g.lineTo(-52, 40); g.closePath(); g.fillStyle = '#17191c'; g.strokeStyle = '#17191c'; g.lineWidth = 12; g.stroke(); g.fill(); g.beginPath(); g.moveTo(0, -36); g.lineTo(40, 32); g.lineTo(-40, 32); g.closePath(); g.fillStyle = '#f7c81e'; g.fill(); g.fillStyle = g.strokeStyle = '#17191c'; g.lineWidth = 5; g.beginPath(); if (kind === 'hv') { g.moveTo(6, -24); g.lineTo(-9, 6); g.lineTo(1, 5); g.lineTo(-5, 28); g.lineTo(12, -2); g.lineTo(2, -1); g.closePath(); g.fill(); } else if (kind === 'xray') { g.arc(0, 11, 4.5, 0, TAU); g.fill(); for (let i = 0; i < 3; i++) { const a = -PI / 2 + PI / 3 + i * TAU / 3; g.beginPath(); g.arc(0, 11, 19, a - .52, a + .52); g.arc(0, 11, 7.5, a + .52, a - .52, true); g.closePath(); g.fill(); } } else if (kind === 'mag') { g.arc(0, 6, 13, PI, 0); g.moveTo(-13, 6); g.lineTo(-13, 24); g.moveTo(13, 6); g.lineTo(13, 24); g.lineWidth = 9; g.stroke(); } else if (kind === 'hot') { for (const x of [-14, 0, 14]) { g.moveTo(x, 24); g.bezierCurveTo(x - 9, 12, x + 9, 4, x, -8); } g.stroke(); } else if (kind === 'laser') { for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.moveTo(5 * Math.cos(a), 10 + 5 * Math.sin(a)); g.lineTo((i ? 16 : 34) * Math.cos(a), 10 + (i ? 16 : 34) * Math.sin(a)); } g.lineWidth = 3; g.stroke(); } else if (kind === 'cold') { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.moveTo(0, 9); g.lineTo(18 * Math.cos(a), 9 + 18 * Math.sin(a)); } g.lineWidth = 4; g.stroke(); } else { g.arc(0, 9, 14, .4, TAU - .5); g.stroke(); g.beginPath(); g.moveTo(20, -4); g.lineTo(16, 10); g.lineTo(6, 1); g.fill(); } g.restore(); if (words) { g.fillStyle = '#17191c'; g.textBaseline = 'middle'; words.split('\n').forEach((t, i, L) => { font(g, i ? 20 : 27, i ? 500 : 700); g.fillText(t, 128, 66 + (i - (L.length - 1) / 2) * 30, w - 138); }); } } }; },
    /** Any drawing. */
    art: (key, w, h, draw) => ({ key: 'a:' + key, w, h, draw }),
  };
  Kit.pcbTexture = () => { if (Kit._pcb) return Kit._pcb; const N = 1024, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), r = rand(7); g.fillStyle = '#1b6142'; g.fillRect(0, 0, N, N); g.lineCap = 'round'; const wrap = f => { for (const x of [-N, 0, N]) for (const y of [-N, 0, N]) { g.save(); g.translate(x, y); f(); g.restore(); } };
    for (let i = 0; i < 26; i++) { const x = r() * N, y = r() * N, w = 40 + r() * 200, h = 30 + r() * 160; g.fillStyle = r() < .5 ? '#1f6d4b' : '#19593c'; wrap(() => g.fillRect(x, y, w, h)); }
    for (let i = 0; i < 95; i++) { let x = Math.round(r() * 64) * 16, y = Math.round(r() * 64) * 16; const n = 1 + Math.floor(r() * 5), pts = [[x, y]]; for (let k = 0; k < 4; k++) { const L = (2 + Math.floor(r() * 9)) * 16, a = Math.floor(r() * 8) * PI / 4; x += Math.round(Math.cos(a)) * L; y += Math.round(Math.sin(a)) * L; pts.push([x, y]); } g.strokeStyle = r() < .6 ? '#2c8a60' : '#267a55'; g.lineWidth = 2.6; for (let j = 0; j < n; j++) wrap(() => { g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(p[0] + j * 7, p[1] + j * 7) : g.moveTo(p[0] + j * 7, p[1] + j * 7)); g.stroke(); }); wrap(() => { g.fillStyle = '#c9a24e'; for (const p of [pts[0], pts[4]]) { g.beginPath(); g.arc(p[0], p[1], 5, 0, TAU); g.fill(); } g.fillStyle = '#123d2a'; for (const p of [pts[0], pts[4]]) { g.beginPath(); g.arc(p[0], p[1], 2, 0, TAU); g.fill(); } }); }
    for (let i = 0; i < 46; i++) { const x = r() * N, y = r() * N, n = 3 + Math.floor(r() * 10), v = r() < .5; wrap(() => { g.fillStyle = '#d8b765'; for (let k = 0; k < n; k++) { g.fillRect(x + (v ? 0 : k * 11), y + (v ? k * 11 : 0), v ? 14 : 6, v ? 6 : 14); g.fillRect(x + (v ? 34 : k * 11), y + (v ? k * 11 : 34), v ? 14 : 6, v ? 6 : 14); } }); }
    g.fillStyle = '#dfe9e2'; g.strokeStyle = '#dfe9e2'; g.lineWidth = 1.6; font(g, 13, 500); for (let i = 0; i < 90; i++) { const x = r() * N, y = r() * N, t = 'RCULQDJT'[Math.floor(r() * 8)] + Math.floor(r() * 400), w = 14 + r() * 40, h = 10 + r() * 24; wrap(() => { g.fillText(t, x, y); if (r() < .6) g.strokeRect(x, y + 5, w, h); }); } const t = Kit._pcb = new T3.CanvasTexture(cv); t.encoding = T3.sRGBEncoding; t.wrapS = t.wrapT = T3.RepeatWrapping; t.anisotropy = 8; return t; };

  /** Plain arrays as a three.js geometry. */
  Kit.geometry = g => { const b = new T3.BufferGeometry(); b.setAttribute('position', new T3.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new T3.Float32BufferAttribute(g.n, 3)); b.setIndex(g.i); return b; };

  // ---------- building a part ----------
  const tmpC = new T3.Color(), lin = new Map(), linear = hex => { if (!lin.has(hex)) { tmpC.set(hex).convertSRGBToLinear(); lin.set(hex, [tmpC.r, tmpC.g, tmpC.b]); } return lin.get(hex); };
  class Bin { constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.I = []; }
    add(g, m, c) { const e = m.elements, b = this.P.length / 3, { P, N, U: UV, C, I } = this, k = 1 / (Math.hypot(e[0], e[1], e[2]) || 1), flip = m.determinant() < 0; for (let i = 0; i < g.p.length; i += 3) { const x = g.p[i], y = g.p[i + 1], z = g.p[i + 2], a = g.n[i], d = g.n[i + 1], f = g.n[i + 2]; P.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); N.push((e[0] * a + e[4] * d + e[8] * f) * k, (e[1] * a + e[5] * d + e[9] * f) * k, (e[2] * a + e[6] * d + e[10] * f) * k); C.push(c[0], c[1], c[2]); } for (let i = 0; i < g.u.length; i++) UV.push(g.u[i]); for (let i = 0; i < g.i.length; i += 3) flip ? I.push(b + g.i[i], b + g.i[i + 2], b + g.i[i + 1]) : I.push(b + g.i[i], b + g.i[i + 1], b + g.i[i + 2]); }
    geometry(uv) { const g = new T3.BufferGeometry(), n = this.P.length / 3; g.setAttribute('position', new T3.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new T3.BufferAttribute(new Float32Array(this.N), 3)); g.setAttribute('color', new T3.BufferAttribute(new Float32Array(this.C), 3)); if (uv) g.setAttribute('uv', new T3.BufferAttribute(new Float32Array(this.U), 2)); g.setIndex(new T3.BufferAttribute(n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g; } }
  const Q = new T3.Quaternion(), Eu = new T3.Euler(), V1 = new T3.Vector3(), V2 = new T3.Vector3();
  const AX = { y: { x: [0, 0, -90], y: null, z: [90, 0, 0], '-x': [0, 0, 90], '-y': [180, 0, 0], '-z': [-90, 0, 0] }, z: { x: [0, 90, 0], y: [-90, 0, 0], z: null, '-x': [0, -90, 0], '-y': [90, 0, 0], '-z': [0, 180, 0] } };
  /** Placement matrix. at: position; rot: degrees; s: scale. */
  const xf = Kit.xf = (at, rot, s = 1) => { const m = new T3.Matrix4(); if (rot) Q.setFromEuler(Eu.set(rot[0] * D, rot[1] * D, rot[2] * D)); else Q.identity(); return m.compose(V1.set(...(at || [0, 0, 0])), Q, typeof s === 'number' ? V2.setScalar(s) : V2.set(...s)); };
  const cache = new Map(), once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

  class Part {
    constructor(id, o) { this.id = id; this.o = o || {}; this.bins = new Map(); this.ms = [new T3.Matrix4()]; this.subs = []; this.extra = []; }
    get m() { return this.ms[this.ms.length - 1]; }
    /** Work inside a moved and turned frame. */
    in(at, rot, fn, s) { this.ms.push(this.m.clone().multiply(xf(at, rot, s))); fn(this); this.ms.pop(); return this; }
    /** The same thing at several places: list of [x, y, z] or [x, y, z, rx, ry, rz]. */
    each(list, fn) { list.forEach((q, i) => this.in(q.slice(0, 3), q.length > 3 ? q.slice(3, 6) : null, () => fn(this, i))); return this; }
    /** n copies around an axis at radius r. */
    around(n, r, fn, o = {}) { const ax = o.ax || 'y', from = o.from || 0, step = o.arc === undefined ? 360 / n : n > 1 ? o.arc / (n - 1) : 0; for (let i = 0; i < n; i++) { const a = from + i * step, w = a * D, C = r * Math.cos(w), N = r * Math.sin(w); if (o.skip && o.skip(i, a)) continue; if (ax === 'z') this.in([C, N, o.at || 0], [0, 0, a], () => fn(this, i, a)); else if (ax === 'x') this.in([o.at || 0, C, N], [a, 0, 0], () => fn(this, i, a)); else this.in([C, o.at || 0, -N], [0, a, 0], () => fn(this, i, a)); } return this; }
    /** Add plain geometry. mat: surface name, optionally with a colour: 'pvc#c0392b'. */
    put(mat, g, at, o = {}, base = 'y') { const [name, hex] = mat.split('#'), key = name; if (!S[name]) throw new Error(`No surface called ${name} (part ${this.id})`); let b = this.bins.get(key); if (!b) this.bins.set(key, b = new Bin()); let m = xf(at, o.rot, o.s); const r = o.ax && AX[base][o.ax]; if (r) m.multiply(xf(null, r)); b.add(g, this.m.clone().multiply(m), linear(hex ? '#' + hex : S[name][0])); return this; }
    box(mat, d, at, o = {}) { return this.put(mat, once(`b${d}|${o.r}|${o.sm}`, () => G.box(d[0], d[1], d[2], o.r, o.sm || 1)), at, o); }
    cyl(mat, r, h, at, o = {}) { return this.put(mat, once(`c${r}|${h}|${o.b}|${o.r2}|${o.seg}|${o.from}|${o.arc}`, () => G.cyl(r, h, Object.assign({ seg: clamp(Math.round(14 + Math.sqrt(r) * 4), 14, 72) }, o))), at, o); }
    ring(mat, r0, r1, h, at, o = {}) { return this.put(mat, once(`r${r0}|${r1}|${h}|${o.b}|${o.seg}|${o.from}|${o.arc}`, () => G.ring(r0, r1, h, Object.assign({ seg: clamp(Math.round(16 + Math.sqrt(r1) * 4), 16, 128) }, o))), at, o); }
    lathe(mat, pts, at, o = {}) { return this.put(mat, G.lathe(pts, o), at, o); }
    ball(mat, r, at, o = {}) { return this.put(mat, once(`s${r}|${o.n}|${o.flat}`, () => G.ball(r, o)), at, o); }
    torus(mat, R, r, at, o = {}) { return this.put(mat, once(`t${R}|${r}|${o.n}|${o.seg}|${o.from}|${o.arc}`, () => G.torus(R, r, Object.assign({ seg: clamp(Math.round(16 + Math.sqrt(R) * 4), 16, 128) }, o))), at, o); }
    ext(mat, outline, h, at, o = {}) { return this.put(mat, G.ext(outline, h, o), at, o, 'z'); }
    /** Moulded cover (see G.dish). */
    dish(mat, outline, d, at, o = {}) { return this.put(mat, G.dish(outline, d), at, o, 'z'); }
    sweep(mat, pts, sec, o = {}) { return this.put(mat, G.sweep(pts, sec, o), o.at, o); }
    /** Hand-shaped body (see G.loft). */
    loft(mat, st, o = {}) { return this.put(mat, G.loft(st, o), o.at, { rot: o.rot }); }
    /** Round tube or cable through points. o: n samples, bend (rigid pipe with this bend radius), seg around, closed */
    pipe(mat, pts, r, o = {}) { const q = o.raw ? pts : o.bend ? path.bend(pts, o.bend) : path.curve(pts, o.n, o.closed); return this.put(mat, G.sweep(q, P2.circle(r, o.seg || (r < 2 ? 6 : r < 8 ? 8 : 12)), { closed: o.closed, crease: 80 }), o.at, o); }
    /** Socket-head screws of thread d at places, heads along ax. */
    bolts(d, list, o = {}) { const g = once('bolt' + d + (o.low ? 'l' : ''), () => { const a = geo(), add = (g2, y) => { const b = a.p.length / 3; for (let i = 0; i < g2.p.length; i += 3) a.p.push(g2.p[i], g2.p[i + 1] + y, g2.p[i + 2]); a.n.push(...g2.n); a.u.push(...g2.u); g2.i.forEach(k => a.i.push(b + k)); }, z = q => { const c = geo(); for (let i = 0; i < q.p.length; i += 3) { c.p.push(q.p[i], q.p[i + 2], -q.p[i + 1]); c.n.push(q.n[i], q.n[i + 2], -q.n[i + 1]); } c.u = q.u; c.i = q.i; return c; }; add(G.cyl(d * 1.05, d * .18, { seg: 14, b: d * .04 }), d * .09); if (o.low) add(G.cyl(d * .78, d * .8, { seg: 8, b: d * .1 }), d * .58); else { add(z(G.ext(P2.circle(d * .78, 14), d * .9, { b: d * .1, holes: [P2.ngon(d * .42, 6)] })), d * .63); add(G.cyl(d * .5, d * .3, { seg: 8, b: 0 }), d * .4); } return a; }); list.forEach(q => this.put(o.mat || 'zinc#c9cdd0', g, q, { ax: o.ax || 'y', rot: o.rot })); return this; }
    /** Hexagon nut or bolt head. */
    hex(d, list, o = {}) { list.forEach(q => { this.put(o.mat || 'steel', once('hex' + d, () => G.ext(P2.ngon(d * .95, 6), d * .75, { b: d * .08 })), q, { ax: o.ax || 'z' }, 'z'); }); return this; }
    /** Plate standing for a printed label. l: from Kit.label */
    decal(l, w, at, o = {}) { const uv = Kit.decal(l.key, l.w, l.h, l.draw); return this.put(o.glow ? 'screen' : 'decal', G.plane(w, w * l.h / l.w, uv), at, o, 'z'); }
    /** Base plate with n fins. d: [width across fins, fin height, length] */
    fins(mat, d, n, at, o = {}) { return this.in(at, o.rot, () => { const [w, h, L] = d, b = o.base || h * .2, t = o.t || w / n * .32; this.box(mat, [w, b, L], [0, b / 2, 0], { r: b * .1 }); for (let i = 0; i < n; i++) this.box(mat, [t, h - b, L], [-w / 2 + t / 2 + (w - t) * i / (n - 1), b + (h - b) / 2, 0], { r: t * .2 }); }); }
    /** Fan of radius r facing +z. The blades are a child that turns when the machine runs. */
    fan(r, at, o = {}) { return this.in(at, o.rot, () => { const t = o.t || r * .5, m = o.mat || 'black'; if (o.square !== false) this.ext(m, P2.rrect(r * 2.24, r * 2.24, r * .22), t, null, { b: r * .03, holes: [P2.circle(r * 1.02, 36)] }); else this.ring(m, r * 1.02, r * 1.14, t, null, { ax: 'z', b: r * .02 }); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; this.box(m, [r * .95, r * .09, t * .12], [Math.cos(a) * r * .62, Math.sin(a) * r * .62, -t * .4], { rot: [0, 0, a / D], r: r * .01 }); } this.cyl(m, r * .33, t * .2, [0, 0, -t * .38], { ax: 'z' }); if (o.guard !== false) { for (const k of [.32, .52, .72, .92]) this.torus('chrome', r * k, r * .018, [0, 0, t * .56], { ax: 'z', n: 6, seg: 36 }); for (let i = 0; i < 4; i++) this.box('chrome', [r * 1.94, r * .03, r * .03], [0, 0, t * .56], { rot: [0, 0, i * 45 + 22], r: 0 }); } if (o.bolts !== false && o.square !== false) this.bolts(r * .09, [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(q => [q[0] * r * .95, q[1] * r * .95, t / 2]), { ax: 'z', low: 1 }); this.sub({ spin: 'z', rate: o.rate || 700 }, p => { p.cyl(m + (o.hub || ''), r * .31, t * .7, [0, 0, 0], { ax: 'z', b: r * .03 }); const n = o.blades || 7; for (let i = 0; i < n; i++) p.in(null, [0, 0, i * 360 / n], () => p.box(m, [r * .66, r * .34, t * .07], [r * .63, 0, 0], { rot: [34, 0, 6], r: t * .02 })); }); }); }
    /** Circuit board in the xy plane, parts on +z. o: seed, n chips, tall (capacitors), conn (edge connectors), sink, colour */
    board(w, h, at, o = {}) { return this.in(at, o.rot, () => { const R = rand(o.seed || Math.round(w * 7 + h * 13)), t = o.t || 1.6, u = o.u || Math.min(w, h) / 90; this.ext('pcb' + (o.colour || ''), P2.rrect(w, h, Math.min(w, h) * .02), t, null, { b: 0, uv: o.uv || 130 * u }); const used = [], free = (x, y, a, b) => { if (Math.abs(x) + a / 2 > w / 2 - 3 * u || Math.abs(y) + b / 2 > h / 2 - 3 * u) return false; if (used.some(q => Math.abs(q[0] - x) < (q[2] + a) / 2 + 1.2 * u && Math.abs(q[1] - y) < (q[3] + b) / 2 + 1.2 * u)) return false; used.push([x, y, a, b]); return true; }, z = t / 2, hole = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(q => [q[0] * (w / 2 - 5 * u), q[1] * (h / 2 - 5 * u)]); hole.forEach(q => used.push([q[0], q[1], 9 * u, 9 * u])); if (o.bolts !== false) this.bolts(2.6 * u, hole.map(q => [q[0], q[1], z]), { ax: 'z', low: 1 });
      (o.keep || []).forEach(q => used.push(q)); const conn = o.conn === undefined ? 2 : o.conn; for (let i = 0; i < conn; i++) { const L = Math.min(w * .7 / conn, 46 * u), x = -w / 2 + (i + .5) * w / conn; used.push([x, h / 2 - 5 * u, L + 4 * u, 12 * u]); this.box(i % 2 ? 'plastic#e8e4d6' : 'black', [L, 8 * u, 8 * u], [x, h / 2 - 5 * u, z + 4 * u], { r: .5 * u }); for (let k = 0; k < 10; k++) this.box('gold', [1.1 * u, 1.4 * u, .4 * u], [x - L * .42 + k * L * .84 / 9, h / 2 - 9.6 * u, z + .2 * u], { r: 0 }); }
      (o.big || []).forEach(q => { used.push([q[0], q[1], q[2] * 1.15, q[3] * 1.15]); this.chip(q[2], q[3], [q[0], q[1], z], { h: q[4] || 2.4 * u, bga: q[5], u }); }); const nc = o.n === undefined ? Math.round(w * h / (900 * u * u)) : o.n; for (let i = 0, k = 0; i < nc && k < nc * 14; k++) { const a = (6 + R() * 15) * u, b = R() < .5 ? a : a * (.5 + R() * .5), x = (R() - .5) * w, y = (R() - .5) * h; if (free(x, y, a * 1.25, b * 1.25)) { this.chip(a, b, [x, y, z], { h: (1 + R() * 1.2) * u, u }); i++; } }
      const tall = o.tall === undefined ? Math.round(nc / 3) : o.tall; for (let i = 0, k = 0; i < tall && k < tall * 14; k++) { const r = (2.4 + R() * 3) * u, x = (R() - .5) * w, y = (R() - .5) * h; if (free(x, y, r * 2.2, r * 2.2)) { const H = (7 + R() * 9) * u; if (R() < .7) { this.cyl(R() < .5 ? 'pvc#1d2733' : 'pvc#4a2f7a', r, H, [x, y, z + H / 2], { ax: 'z', seg: 14, b: .4 * u }); this.cyl('alu', r * .84, .4 * u, [x, y, z + H], { ax: 'z', seg: 12, b: 0 }); } else { this.box('pvc#2a2c30', [r * 2, r * 2, r * 1.5], [x, y, z + r * .75], { r: r * .15 }); this.cyl('copper', r * .7, r * .3, [x, y, z + r * 1.5], { ax: 'z', seg: 12, b: 0 }); } i++; } }
      const sm = o.small === undefined ? Math.min(160, Math.round(w * h / (150 * u * u))) : o.small; for (let i = 0; i < sm; i++) { const x = (R() - .5) * w, y = (R() - .5) * h, v = R() < .5, c = R(); if (!free(x, y, 2.6 * u, 2.6 * u)) continue; const L = 2 * u, W = 1.1 * u; this.box(c < .5 ? 'pvc#b9996b' : c < .8 ? 'chip' : 'pvc#c8b04a', v ? [W, L * .62, .7 * u] : [L * .62, W, .7 * u], [x, y, z + .35 * u], { r: 0 }); for (const s of [-1, 1]) this.box('solder', v ? [W, L * .22, .7 * u] : [L * .22, W, .7 * u], [x + (v ? 0 : s * L * .4), y + (v ? s * L * .4 : 0), z + .35 * u], { r: 0 }); }
      if (o.sink) this.fins('anod', [o.sink[2], o.sink[4] || 18 * u, o.sink[3]], Math.max(6, Math.round(o.sink[2] / (3.4 * u))), [o.sink[0], o.sink[1], z + 2.4 * u], { rot: [90, 0, 0] }); }); }
    /** Packaged chip with legs (or a ball-grid array). */
    chip(w, h, at, o = {}) { const u = o.u || 1, H = o.h || 1.6; this.in(at, o.rot, () => { this.box('chip', [w, h, H], [0, 0, H / 2 + .25 * u], { r: .25 * u }); if (o.bga) { this.box('pcb', [w * 1.12, h * 1.12, .5 * u], [0, 0, .25 * u], { r: 0 }); this.box('dark', [w * .8, h * .8, .4 * u], [0, 0, H + .4 * u], { r: .1 * u }); return; } this.cyl('chip#3a3e44', Math.min(w, h) * .05, .1 * u, [-w * .4, h * .4, H + .28 * u], { ax: 'z', seg: 8, b: 0 }); const n = Math.max(3, Math.min(14, Math.round(w / (1.5 * u)))); for (let i = 0; i < n; i++) for (const s of [-1, 1]) this.box('solder', [.55 * u, 1.3 * u, .35 * u], [-w * .44 + w * .88 * i / (n - 1), s * (h / 2 + .5 * u), .2 * u], { r: 0 }); }); return this; }
    /** Bundle of wires along a path. o: n, R (bundle radius), r (wire), colours, ties, sleeve (part of the length in a sleeve) */
    loom(pts, o = {}) { const P = path.curve(pts, o.samples || Math.max(14, pts.length * 7)), n = o.n || 9, R = o.R || 9, r = o.r || R / 3.4, col = o.colours || ['#1d1f22', '#1d1f22', '#2b2e33', '#8f2f27', '#2d4f86', '#c9b23a', '#e6e6e2', '#33663d'], q = rand(o.seed || Math.round(P[0][0] * 3 + P[0][1] * 5 + n)); const T = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...v) || 1; return v.map(x => x / l); }); let u = Math.abs(T[0][2]) < .9 ? [0, 0, 1] : [1, 0, 0]; const F = T.map(t => { const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = [u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k]; const l = Math.hypot(...u) || 1; u = u.map(x => x / l); return [u, [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]]]; });
      for (let i = 0; i < n; i++) { const ring = i === 0 && n > 5 ? 0 : 1, a0 = i * TAU / Math.max(1, n - (n > 5 ? 1 : 0)), rr = ring * (R - r) * (.78 + .22 * q()), tw = (q() - .5) * 1.6; const w = P.map((p, k) => { const a = a0 + tw * k / P.length, C = Math.cos(a) * rr, S2 = Math.sin(a) * rr, [A, B] = F[k]; return [p[0] + A[0] * C + B[0] * S2, p[1] + A[1] * C + B[1] * S2, p[2] + A[2] * C + B[2] * S2]; }); this.put('pvc' + col[Math.floor(q() * col.length)], G.sweep(w, P2.circle(r, 6), { crease: 80 })); }
      const ties = o.ties === undefined ? Math.floor(P.length / 9) : o.ties; for (let i = 1; i <= ties; i++) { const k = Math.round(i * (P.length - 1) / (ties + 1)), a = P[k], t = T[k]; this.put('pvc#e9e9e4', G.sweep([[a[0] - t[0] * r * .7, a[1] - t[1] * r * .7, a[2] - t[2] * r * .7], [a[0] + t[0] * r * .7, a[1] + t[1] * r * .7, a[2] + t[2] * r * .7]], P2.circle(R * 1.06, 14), { crease: 80 })); } return this; }
    /** Corrugated or smooth hose with metal ends. */
    hose(mat, pts, r, o = {}) { const q = path.curve(pts, o.n || Math.max(16, pts.length * 9)); this.put(mat, G.sweep(q, P2.circle(r, o.seg || 12), { crease: 80 })); if (o.ribs) for (let i = 1; i < q.length - 1; i++) { const a = q[i], b = q[i + 1], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t) || 1, k = r * .16 / l; this.put(mat, G.sweep([[a[0] - t[0] * k, a[1] - t[1] * k, a[2] - t[2] * k], [a[0] + t[0] * k, a[1] + t[1] * k, a[2] + t[2] * k]], P2.circle(r * 1.12, o.seg || 12), { crease: 80 })); } if (o.ends !== false) for (const [a, b] of [[q[0], q[1]], [q[q.length - 1], q[q.length - 2]]]) { const t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t) || 1, at = k => a.map((v, i) => v + t[i] / l * r * k); this.put(o.fit || 'brass', G.sweep([at(-.5), at(1.3)], P2.ngon(r * 1.32, 6), { crease: 20 })); this.put('steel', G.sweep([at(1.3), at(2.4)], P2.circle(r * 1.16, 12), { crease: 80 })); } return this; }
    /** Plug or socket. kind: round, dsub, block, rj, lemo; faces +z */
    plug(kind, s, at, o = {}) { return this.in(at, o.rot, () => { if (kind === 'round') { this.cyl('dark', s, s * .5, [0, 0, s * .25], { ax: 'z', b: s * .06 }); this.ring('alu', s * .82, s * 1.08, s * .5, [0, 0, s * .7], { ax: 'z', b: s * .05 }); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; this.box('alu', [s * .1, s * .06, s * .4], [Math.cos(a) * s * 1.09, Math.sin(a) * s * 1.09, s * .7], { rot: [0, 0, a / D], r: 0 }); } for (let i = 0; i < 7; i++) this.cyl('gold', s * .07, s * .4, i ? [Math.cos(i) * s * .5, Math.sin(i) * s * .5, s * .7] : [0, 0, s * .7], { ax: 'z', seg: 6, b: 0 }); } else if (kind === 'dsub') { this.ext('stain', P2.round([[-s * 1.5, -s * .4], [s * 1.5, -s * .4], [s * 1.62, s * .4], [-s * 1.62, s * .4]], s * .16), s * .5, [0, 0, s * .25], { b: s * .03 }); this.box('black', [s * 2.6, s * .5, s * .1], [0, 0, s * .52], { r: 0 }); this.hex(s * .2, [[-s * 2, 0, s * .1], [s * 2, 0, s * .1]], { mat: 'brass' }); } else if (kind === 'rj') { this.box('stain', [s * 1.6, s * 1.35, s * 1.6], [0, 0, 0], { r: s * .05 }); this.box('black', [s * 1.2, s * .9, s * .06], [0, 0, s * .8], { r: 0 }); } else if (kind === 'lemo') { this.cyl('chrome', s, s * 2.6, [0, 0, s * 1.3], { ax: 'z', b: s * .12 }); for (let i = 0; i < 3; i++) this.ring('chrome', s * .9, s * 1.1, s * .16, [0, 0, s * (1 + i * .4)], { ax: 'z' }); this.cyl('rubber', s * .8, s * 1.6, [0, 0, s * 3.2], { ax: 'z', r2: s * .5 }); } else { this.box(o.mat || 'black', [s * 2.6, s, s], [0, 0, s * .5], { r: s * .08 }); for (let i = 0; i < 5; i++) this.box('gold', [s * .2, s * .5, s * .06], [(i - 2) * s * .46, 0, s * 1.02], { r: 0 }); } }); }
    /** Rows of slots cut into a panel, drawn as dark insets facing +z. */
    grille(w, h, nx, ny, at, o = {}) { return this.in(at, o.rot, () => { const cw = w / nx, ch = h / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) this.ext(o.mat || 'black#0c0d0f', P2.slot(cw * .82, ch * .5, 3), o.t || 1.2, [-w / 2 + (i + .5) * cw, -h / 2 + (j + .5) * ch, 0], { b: 0 }); }); }
    /** Child that moves by itself while the machine runs. o: spin axis, rate (degrees a second), at, rot */
    sub(o, fn) { const p = new Part(this.id, Object.assign({}, o)); fn(p); this.subs.push({ p, m: this.m.clone(), o }); return this; }
    /** Hand-made three.js object. */
    obj(o3) { o3.applyMatrix4(this.m); this.extra.push(o3); return this; }
    /** Turn the collected solids into meshes. */
    group(cut) { const g = new T3.Group(); g.name = this.id; for (const [name, b] of this.bins) { const d = S[name][8] || {}, me = new T3.Mesh(b.geometry(!!d.map), Kit.mat(name, cut)); me.castShadow = d.clear === undefined && !d.lift && !d.emit; me.receiveShadow = d.clear === undefined && !d.emit; me.userData.clear = d.clear !== undefined; me.userData.soft = !!(d.clear !== undefined || d.lift); me.userData.print = !!d.lift; if (d.clear !== undefined) me.renderOrder = 4; if (d.lift) me.renderOrder = 2; g.add(me); } for (const s of this.subs) { const k = s.p.group(cut), hold = new T3.Group(); hold.applyMatrix4(s.m); hold.add(k); k.userData.spin = s.o; g.add(hold); } for (const e of this.extra) g.add(e); this.bins = null; return g; }
  }
  Kit.Part = Part;

  // ---------- light ----------
  /** Reflections of a photo studio: a ceiling of soft light, two tall strips and a dim room. */
  Kit.studio = ren => { const s = new T3.Scene(), add = (g, c, i, p, r, side) => { const m = new T3.Mesh(g, new T3.MeshBasicMaterial({ color: new T3.Color(c).convertSRGBToLinear().multiplyScalar(i), side: side || T3.FrontSide })); m.position.set(...p); if (r) m.rotation.set(...r); s.add(m); return m; };
    const dome = new T3.SphereGeometry(20, 32, 20), col = [], P = dome.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 20, k = y > 0 ? .18 + .34 * y : .18 * (1 + y) + .05; col.push(k * .86, k * .95, k * 1.1); } dome.setAttribute('color', new T3.Float32BufferAttribute(col, 3)); s.add(new T3.Mesh(dome, new T3.MeshBasicMaterial({ vertexColors: true, side: T3.BackSide })));
    const box = (w, h) => new T3.PlaneGeometry(w, h), L = (w, h, c, i, x, y, z) => { const m = add(box(w, h), c, i, [x, y, z], null, T3.DoubleSide); m.lookAt(0, 0, 0); }; L(11, 9, '#ffffff', 5.2, 1, 12, 2); L(3.2, 11, '#eef5ff', 6.5, -13, 3.5, 5); L(2.4, 10, '#fff9f0', 4.6, 12, 4, 7); L(12, 2, '#dcebff', 3.2, 2, 5, -14); L(7, 1.6, '#ffffff', 1.5, -3, 1, 14);
    const g = new T3.PMREMGenerator(ren), t = g.fromScene(s, 0, .1, 60).texture; g.dispose(); return t; };
  window.Kit = Kit;
})();
