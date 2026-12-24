// Stent patterns and covers as closed solids on a cylinder that can be opened, crimped and bent again every moment. Millimetres.
// A stent is rings of zigzag struts joined by short links. The strut keeps its length, so a ring gets shorter as it gets wider; the links take up most of that,
// and the figure "short" says how much of the length is still lost between crimped and open. Rectangular struts keep their width and thickness at every diameter.
// A shape is { D: s => mid-wall diameter at s mm from the leading end, x: place of that end (or of the middle), mid: true if the middle stays put, place(x, angle, r, out) }.
(function () {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI, MESH = window.MESH = {};
  const straight = MESH.straight = (x, th, r, o) => { o[0] = x; o[1] = r * Math.cos(th); o[2] = r * Math.sin(th); return o; };
  /** place() that bends the cylinder along a track; the point with coordinate x lies at distance s0 + x along it. */
  MESH.along = (track, s0 = 0) => { const q = new Array(12); let last = NaN; return (x, th, r, o) => { if (x !== last) { track.at(s0 + x, q); last = x; } const c = r * Math.cos(th), s = r * Math.sin(th); o[0] = q[0] + q[3] * c + q[6] * s; o[1] = q[1] + q[4] * c + q[7] * s; o[2] = q[2] + q[5] * c + q[8] * s; return o; }; };

  const geo = () => ({ p: [], n: [], u: [], i: [] });
  const vert = (g, p, n) => { g.p.push(p[0], p[1], p[2]); g.n.push(n[0], n[1], n[2]); g.u.push(0, 0); return g.p.length / 3 - 1; };
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; a[0] /= l; a[1] /= l; a[2] /= l; return a; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  /** A bar of rectangular section w x t carried along pts; up[i]: the direction of its thickness. */
  MESH.bar = (g, pts, up, w, t, closed) => {
    const n = pts.length, C = [], S = [], U = [], T = [];
    for (let i = 0; i < n; i++) {
      const a = pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], p = pts[i];
      const tg = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), side = unit(cross(tg, up[i])), u = unit(cross(side, tg)), hw = w / 2, ht = t / 2;
      C.push([[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, v]) => [p[0] + side[0] * s * hw + u[0] * v * ht, p[1] + side[1] * s * hw + u[1] * v * ht, p[2] + side[2] * s * hw + u[2] * v * ht])); S.push(side); U.push(u); T.push(tg);
    }
    const neg = a => [-a[0], -a[1], -a[2]];
    for (let f = 0; f < 4; f++) {
      const base = g.p.length / 3;
      for (let i = 0; i < n; i++) { const m = f === 0 ? U[i] : f === 1 ? neg(S[i]) : f === 2 ? neg(U[i]) : S[i]; vert(g, C[i][f], m); vert(g, C[i][(f + 1) % 4], m); }
      for (let i = 0; i < (closed ? n : n - 1); i++) { const a = base + 2 * i, b = base + 2 * ((i + 1) % n); g.i.push(a, b, b + 1, a, b + 1, a + 1); }
    }
    if (!closed) for (const [i, end] of [[0, 0], [n - 1, 1]]) { const m = end ? T[i] : neg(T[i]), v = C[i].map(c => vert(g, c, m)); if (end) g.i.push(v[0], v[2], v[1], v[0], v[3], v[2]); else g.i.push(v[0], v[1], v[2], v[0], v[2], v[3]); }
    return g;
  };

  /** The pattern. o: rings, crowns (zigzags round), len and dia (open), crimp (diameter), short (share of length lost from crimped to open), w, t, link (every how many crowns: 1 closed cells, 3 open), fill (ring height / pitch) */
  MESH.stent = o => {
    const N = o.rings, m = o.crowns, a = o.fill || .76, hn = a * o.len / (N - 1 + a), c = D => PI * D / (2 * m), Ls = Math.hypot(hn, c(o.dia));
    const h = D => Math.sqrt(Math.max(Ls * Ls - c(D) ** 2, .12 * Ls * Ls)), hc = h(o.crimp);
    const len = D => o.len * (1 + (o.short || 0) * Math.max(-.6, Math.min(1.1, (h(D) - hn) / (hc - hn || 1))));
    const pitch = D => (len(D) - h(D)) / (N - 1), wave = x => Math.asin(.965 * Math.sin(x)) / Math.asin(.965);
    /** Where the rings stand for this shape. */
    const layout = S => { const z = [], H = []; let s = 0, prev = 0; for (let i = 0; i < N; i++) { const sn = i * o.len / N + o.len / N / 2, D = S.D(sn), p = pitch(D); H.push(h(D)); s = i ? s + (prev + p) / 2 : H[0] / 2; prev = p; z.push(s); } return { z, H, total: s + H[N - 1] / 2 }; };
    const api = {
      o, h, len, strut: Ls, layout,
      /** Metal (or strut) share of the cylinder wall at diameter D. */
      share(D) { const links = Math.ceil(m / (o.link || 1)) * (N - 1); return Math.min(1, o.w * (N * 2 * m * Ls + links * Math.max(.1, pitch(D) - h(D))) / (PI * D * len(D))); },
      /** The solid for a shape. seg: points per strut */
      geo(S, seg = 5) {
        const g = geo(), L = layout(S), q = [0, 0, 0], q2 = [0, 0, 0], place = S.place || straight, K = m * 2 * seg, x0 = S.mid ? S.x + L.total / 2 : S.x, t = S.t || o.t, w = S.w || o.w;
        const sn = z => z / L.total * o.len;
        const add = (P, U, z, th) => { const r = S.D(sn(z), th) / 2; place(x0 - z, th, r, q); place(x0 - z, th, r + 1, q2); P.push([q[0], q[1], q[2]]); U.push([q2[0] - q[0], q2[1] - q[1], q2[2] - q[2]]); };
        for (let i = 0; i < N; i++) {
          const P = [], U = [], sg = i % 2 ? -1 : 1;
          for (let k = 0; k < K; k++) { const th = (k + .5) / K * TAU; add(P, U, L.z[i] + sg * wave(m * th) * L.H[i] / 2, th); }
          MESH.bar(g, P, U, w, t, true);
        }
        // the links come after all rings, so that a design with fewer links is the beginning of one with more (see write)
        for (let i = 0; i < N - 1; i++) {
          for (let k = 0; k < m; k += o.link || 1) {
            const j = o.link > 1 ? (k + i % (o.link)) % m : k, th = (PI / 2 + (i % 2 ? PI : 0) + TAU * j) / m, z1 = L.z[i] + L.H[i] / 2 - .04, z2 = L.z[i + 1] - L.H[i + 1] / 2 + .04, P2 = [], U2 = [];
            for (let e = 0; e <= 4; e++) { const f = e / 4; add(P2, U2, z1 + (z2 - z1) * f, th + (o.link > 1 ? Math.sin(f * TAU) * .09 : 0)); }
            MESH.bar(g, P2, U2, w * .85, t * .96, false);
          }
        }
        return g;
      },
      /** Short tabs (markers) beyond an end: n round, at the leading end (0) or the trailing end (1). */
      tabs(S, end, n, l, w, t) {
        const g = geo(), L = layout(S), q = [0, 0, 0], q2 = [0, 0, 0], place = S.place || straight, x0 = S.mid ? S.x + L.total / 2 : S.x;
        for (let k = 0; k < n; k++) { const th = (PI / 2 + TAU * k) / m * 1 + TAU * Math.floor(k * m / n) / m, P = [], U = []; for (let e = 0; e <= 2; e++) { const z = end ? L.total - .15 + l * e / 2 : .15 - l * e / 2, r = S.D(end ? o.len : 0, th) / 2; place(x0 - z, th, r, q); place(x0 - z, th, r + 1, q2); P.push([q[0], q[1], q[2]]); U.push([q2[0] - q[0], q2[1] - q[1], q2[2] - q[2]]); } MESH.bar(g, P, U, w, t || o.t * 1.3, false); }
        return g;
      },
    };
    return api;
  };

  /** A thin closed tube (fabric, film) from a to b (mm from the leading end, x = S.x - s): inner diameter S.D(s) + off, wall wall. o: ns, nt, wall may be (s, th) => thickness */
  MESH.sleeve = (S, a, b, off, wall, o = {}) => {
    const g = geo(), ns = o.ns || 48, nt = o.nt || 40, place = S.place || straight, q = [0, 0, 0], q2 = [0, 0, 0], x0 = S.x;
    const ring = (side, i, n, flip) => { const s = a + (b - a) * i / ns, th = (n % nt) / nt * TAU, r = S.D(s, th) / 2 + off + (side ? typeof wall === 'function' ? wall(s, th) : wall : 0); place(x0 - s, th, r, q); place(x0 - s, th, r + 1, q2); return [[q[0], q[1], q[2]], [(q2[0] - q[0]) * flip, (q2[1] - q[1]) * flip, (q2[2] - q[2]) * flip]]; };
    for (const side of [0, 1]) {
      const base = g.p.length / 3;
      for (let i = 0; i <= ns; i++) for (let n = 0; n < nt; n++) { const [p, m] = ring(side, i, n, side ? 1 : -1); vert(g, p, m); }
      for (let i = 0; i < ns; i++) for (let n = 0; n < nt; n++) { const A = base + i * nt + n, B = base + i * nt + (n + 1) % nt, C = A + nt, D = B + nt; if (side) g.i.push(A, C, B, B, C, D); else g.i.push(A, B, C, B, D, C); }
    }
    for (const [i, end] of [[0, 0], [ns, 1]]) {
      const base = g.p.length / 3, along = end ? -1 : 1;
      for (let n = 0; n < nt; n++) for (const side of [0, 1]) { const [p] = ring(side, i, n, 1), th = n / nt * TAU, s = a + (b - a) * i / ns, r = S.D(s, th) / 2; place(x0 - s, th, r, q); place(x0 - s + along, th, r, q2); vert(g, p, [q2[0] - q[0], q2[1] - q[1], q2[2] - q[2]]); }
      for (let n = 0; n < nt; n++) { const A = base + 2 * n, B = base + 2 * ((n + 1) % nt), C = A + 1, D = B + 1; if (end) g.i.push(A, B, C, B, D, C); else g.i.push(A, C, B, B, C, D); }
    }
    return g;
  };

  /** Write new shapes into a part that was built from the same calls. by: { materialName: [geometry, ...] in the order they were put } */
  MESH.write = (B, id, by) => {
    const a = B.by.get(id); if (!a) return;
    if (!a.rest) a.rest = a.meshes.map(m => ({ p: m.geometry.attributes.position.array.slice(), n: m.geometry.attributes.normal.array.slice(), c: m.geometry.attributes.color ? m.geometry.attributes.color.array.slice() : null }));
    const box = new THREE.Box3().makeEmpty();
    for (const m of a.meshes) {
      const L = by[m.userData.mat ? m.userData.mat.name : '']; if (!L) continue; const g = m.geometry, X = g.attributes.position.array, N = g.attributes.normal.array; let at = 0;
      for (const s of L) { if (at + s.p.length > X.length) throw new Error(`${id}: the new shape has more points than the built one`); X.set(s.p, at); for (let k = 0; k < s.n.length; k += 3) { const l = Math.hypot(s.n[k], s.n[k + 1], s.n[k + 2]) || 1; N[at + k] = s.n[k] / l; N[at + k + 1] = s.n[k + 1] / l; N[at + k + 2] = s.n[k + 2] / l; } at += s.p.length; }
      // what the new shape does not need is folded away into a point
      for (let k = at; k < X.length; k += 3) { X[k] = X[0]; X[k + 1] = X[1]; X[k + 2] = X[2]; }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere(); box.union(g.boundingBox);
    }
    a.key_ = undefined; a.box = box; a.corners = [0, 1, 2, 3, 4, 5, 6, 7].map(k => new THREE.Vector3(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z)); if (!a.pin0) a.pin0 = a.pin.clone(); box.getCenter(a.pin); B.touch(true);
  };
})();
