// Shared by the port, the dialysis catheter, the gastrostomy tube and the injector: layers of tissue, needles with ground tips, syringes, flow in tubes. Millimetres everywhere.
(function () {
  'use strict';
  const LN = window.LN = {};
  const clamp = LN.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  LN.smooth = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  LN.lerp = (a, b, k) => a + (b - a) * k;

  /** One quad p, q, r, s (in order round it) with its normals, turned so that it faces along its normals. */
  const quad = (g, P, N) => {
    const b = g.p.length / 3; for (let i = 0; i < 4; i++) { g.p.push(...P[i]); g.n.push(...N[i]); g.u.push(0, 0); }
    const tri = (i, j, k) => { const u = [P[j][0] - P[i][0], P[j][1] - P[i][1], P[j][2] - P[i][2]], v = [P[k][0] - P[i][0], P[k][1] - P[i][1], P[k][2] - P[i][2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], d = n[0] * (N[i][0] + N[j][0] + N[k][0]) + n[1] * (N[i][1] + N[j][1] + N[k][1]) + n[2] * (N[i][2] + N[j][2] + N[k][2]); if (d >= 0) g.i.push(b + i, b + j, b + k); else g.i.push(b + i, b + k, b + j); };
    tri(0, 1, 2); tri(0, 2, 3);
  };

  /** A layer between two surfaces over a rectangle of the x-z plane: top(x, z) and bot(x, z) give its height (y). Closed, so it cuts and shows on the monitor. */
  LN.slab = (x0, x1, z0, z1, top, bot, o = {}) => {
    const c = o.cell || 1.5, nx = Math.max(2, Math.ceil((x1 - x0) / c)), nz = Math.max(2, Math.ceil((z1 - z0) / c)), g = { p: [], n: [], u: [], i: [] }, X = i => x0 + (x1 - x0) * i / nx, Z = j => z0 + (z1 - z0) * j / nz, T = (x, z) => Math.max(top(x, z), bot(x, z) + .02);
    const face = (f, s) => {
      const b = g.p.length / 3, e = .15; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = X(i), z = Z(j), dx = (f(x + e, z) - f(x - e, z)) / (2 * e), dz = (f(x, z + e) - f(x, z - e)) / (2 * e), l = Math.hypot(dx, 1, dz); g.p.push(x, f(x, z), z); g.n.push(-dx / l * s, s / l, -dz / l * s); g.u.push(i / nx, j / nz); }
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = b + i * (nz + 1) + j, B = a + nz + 1; if (s > 0) g.i.push(a, a + 1, B, a + 1, B + 1, B); else g.i.push(a, B, a + 1, a + 1, B, B + 1); }
    };
    face(T, 1); face(bot, -1);
    const wall = (n, P, N) => { for (let i = 0; i < n; i++) { const [x, z] = P(i), [u, w] = P(i + 1); quad(g, [[x, bot(x, z), z], [u, bot(u, w), w], [u, T(u, w), w], [x, T(x, z), z]], [N, N, N, N]); } };
    wall(nx, i => [X(i), z0], [0, 0, -1]); wall(nx, i => [X(i), z1], [0, 0, 1]); wall(nz, j => [x0, Z(j)], [-1, 0, 0]); wall(nz, j => [x1, Z(j)], [1, 0, 0]);
    return g;
  };

  /** A hollow needle or tube along a track whose far end is ground off along a plane (through p0, normal n, pointing past the cut). ri, ro: radii. */
  LN.ground = (T, ri, ro, p0, n, o = {}) => {
    const m = o.seg || 24, N = o.n || 60, q = new Array(12), g = { p: [], n: [], u: [], i: [] };
    const at = (s, r, a) => { T.at(s, q); const C = Math.cos(a) * r, S = Math.sin(a) * r; return [q[0] + q[3] * C + q[6] * S, q[1] + q[4] * C + q[7] * S, q[2] + q[5] * C + q[8] * S]; };
    const nor = (s, a) => { T.at(s, q); const C = Math.cos(a), S = Math.sin(a); return [q[3] * C + q[6] * S, q[4] * C + q[7] * S, q[5] * C + q[8] * S]; };
    const past = P => (P[0] - p0[0]) * n[0] + (P[1] - p0[1]) * n[1] + (P[2] - p0[2]) * n[2];
    const end = (r, a) => { const step = T.len / 160; let s = T.len * .5; while (s < T.len + 8 && past(at(s + step, r, a)) < 0) s += step; let lo = s, hi = s + step; for (let k = 0; k < 14; k++) { const mid = (lo + hi) / 2; if (past(at(mid, r, a)) < 0) lo = mid; else hi = mid; } return lo; };
    const E = [ri, ro].map(r => Array.from({ length: m + 1 }, (_, j) => end(r, j / m * Math.PI * 2)));
    for (let j = 0; j < m; j++) {
      const a = j / m * Math.PI * 2, b = (j + 1) / m * Math.PI * 2;
      for (const [k, r, sg] of [[1, ro, 1], [0, ri, -1]]) for (let i = 0; i < N; i++) {
        const f = i / N, h = (i + 1) / N, s0 = E[k][j] * f, s1 = E[k][j] * h, t0 = E[k][j + 1] * f, t1 = E[k][j + 1] * h, V = (s, x) => nor(s, x).map(v => v * sg);
        quad(g, [at(s0, r, a), at(t0, r, b), at(t1, r, b), at(s1, r, a)], [V(s0, a), V(t0, b), V(t1, b), V(s1, a)]);
      }
      T.at(0, q); const back = [-q[9], -q[10], -q[11]]; quad(g, [at(0, ri, a), at(0, ri, b), at(0, ro, b), at(0, ro, a)], [back, back, back, back]);
      quad(g, [at(E[0][j], ri, a), at(E[0][j + 1], ri, b), at(E[1][j + 1], ro, b), at(E[1][j], ro, a)], [n, n, n, n]);
    }
    return g;
  };

  /** Pressure lost in a straight tube (Pa). Q in mL/s, d and L in mm, mu in mPa s, rho in kg/m3. K: extra losses at the ends, in velocity heads. */
  LN.drop = (Q, d, L, mu, rho = 1000, K = 0) => {
    if (Q <= 0) return 0; const D = d / 1000, v = Q * 1e-6 / (Math.PI * D * D / 4), Re = rho * v * D / (mu / 1000), lam = 64 / Re, tur = .316 * Math.pow(Re, -.25), f = Re < 2000 ? lam : Re > 3500 ? tur : lam + (tur - lam) * (Re - 2000) / 1500;
    return (f * L / d + K) * rho * v * v / 2;
  };
  /** Flow (mL/s) that loses just P pascals in all. loss(Q) must grow with Q. */
  LN.flowAt = (P, loss) => { let a = 0, b = 60; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (loss(m) > P) b = m; else a = m; } return a; };
  LN.PSI = 6894.76;
  LN.pres = Pa => { const psi = Pa / LN.PSI; return `${psi < 10 ? psi.toFixed(1) : Math.round(psi)} psi`; };
})();
