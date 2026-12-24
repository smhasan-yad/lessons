// What the models of the room "Reach an organ" share: a rigid move in a slanted line, springs, an ultrasound probe, a specimen pot, curved layers of a body wall. Millimetres.
(function () {
  'use strict';
  const { D } = Kit, O = window.ORGAN = {};
  /** A move as one piece: the point (dx, dy) of the device lands on T, its x axis looks along d (a direction in the x-y plane). Use with B.morph. */
  O.place = (T, d, dx = 0, dy = 0) => (x, y, z, o) => { const X = x + dx, Y = y + dy; o[0] = T[0] + d[0] * X - d[1] * Y; o[1] = T[1] + d[1] * X + d[0] * Y; o[2] = T[2] + z; };
  /** Points along a path of given length from P in direction d. */
  O.go = (P, d, s) => [P[0] + d[0] * s, P[1] + d[1] * s, (P[2] || 0) + (d[2] || 0) * s];
  O.unit = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };
  /** A helix along x from x0 to x1, radius R, n turns, wire radius r. */
  O.spring = (p, mat, x0, x1, R, n, r, y = 0, z = 0) => { const P = []; const k = Math.round(n * 14); for (let i = 0; i <= k; i++) { const a = i / 14 * Math.PI * 2; P.push([x0 + (x1 - x0) * i / k, y + R * Math.cos(a), z + R * Math.sin(a)]); } p.pipe(mat, P, r, { n: k, seg: 8 }); };
  /** Sector of a ring about the z axis, angle 0 = +x, 90 = +y: a layer of the body wall seen in a transverse section. */
  O.layer = (p, mat, c, r0, r1, from, to, deep, n = 60) => { const pts = []; for (let i = 0; i <= n; i++) { const a = (from + (to - from) * i / n) * D; pts.push([c[0] + r1 * Math.cos(a), c[1] + r1 * Math.sin(a)]); } for (let i = n; i >= 0; i--) { const a = (from + (to - from) * i / n) * D; pts.push([c[0] + r0 * Math.cos(a), c[1] + r0 * Math.sin(a)]); } p.ext(mat, pts, deep, [0, 0, c[2] || 0]); };
  /** Curved ultrasound probe, its face at the origin, looking down -y. */
  O.probe = (p, at, rot) => p.in(at, rot, () => {
    p.loft('cover#e9edf0', [[2.5, 24, 8, 4], [9, 26, 11, 3.4], [24, 20, 12, 3], [46, 13, 10, 2.6], [78, 11, 9, 2.4], [92, 10, 8, 2.4]]);
    const f = []; for (let i = 0; i <= 24; i++) { const a = (-25 + 50 * i / 24) * D; f.push([56 * Math.sin(a), 55.6 - 56 * Math.cos(a)]); } f.push([23.6, 6], [-23.6, 6]); p.ext('rubber#2c3540', f, 14, [0, 0, 0], { b: .5 });
    p.cyl('rubber#1c2630', 5, 26, [0, 104, 0], { b: 1 }).pipe('pvc', [[0, 116, 0], [2, 130, 0], [-8, 146, 0]], 3.4, { n: 14, seg: 10 }); p.box('plastic#3f8fd0', [4, 10, 2], [-12, 40, 10.6], { r: .8 });
  });
  /** One hollow vessel along a way: { all, wall, lumen }. (Kit.tree with a single branch recurses for ever, hence this.) */
  O.vessel = (way, r, wall, shut = false) => { const F = Kit.sdf, T = Kit.track(way), flat = [true, !shut], all = F.way(T, r + wall, { flat }); return { all, wall: F.cut(0, all, F.way(T, r, { flat, more: [wall * 3, shut ? 0 : wall * 3] })), lumen: F.way(T, r - .06, { flat }) }; };
  /** Specimen pot, open, its bottom at the origin. */
  O.pot = (p, at, rot) => p.in(at, rot, () => { p.lathe('acrylic#dfeaf2', [[0, 0], [12, 0], [13, 2], [13, 30], [11.6, 30], [11.6, 2.4], [0, 2.4]], null, { seg: 36 }); p.ring('plastic#f2f4f6', 12.9, 13.8, 4, [0, 27, 0], { b: .4 }); });
})();

// Bio-heat (Pennes) on a 2 mm grid round one probe along x, tip toward +x, tumour centre at the origin. z >= 0 only: everything is mirror symmetric.
//   C dT/dt = div(k grad T) - (perfusion)(T - 37) + q.   SI in mm: k W/mmK, C J/mm3K, q W/mm3.
// Tissue water boils at 100 C: a cell stays there until it has taken up the heat that turns its water into steam (0.7 g of water per ml, 2.26 kJ per g: about 1.7 J/mm3). Only dry tissue gets hotter.
// The liver constants are ordinary handbook values; the power and source shapes are tuned so that the zones come near typical ex vivo and clinical sizes. Teaching numbers only.
ORGAN.heat = (function () {
  const H = 2, N = 35, NZ = 18, E = 34, cache = {};
  const PROBE = {
    rf: { seg: [-13, 13], q: d => 1 / Math.pow(d * d + 14, .9), P: 76, max: 100 },
    mw: { seg: [-8, 10], q: d => Math.exp(-d / 9) / (d + 2.5), P: 74, max: 140 },
    cryo: { seg: [-14, 12], hold: -140 },
  };
  const dist = (x, y, z, s) => Math.hypot(x - Math.max(s[0], Math.min(s[1], x)), y, z);
  const solve = (m, vessel, V) => {
    const p = PROBE[m], n = N * N * NZ, T = new Float32Array(n).fill(37), W = new Float32Array(n).fill(37), D = new Float32Array(n), K = new Float32Array(n), dT = new Float32Array(n), fix = new Int8Array(n), Q = new Float32Array(n), S = new Float32Array(n).fill(1.7), off = [1, N, N * N], ice = m === 'cryo';
    let sum = 0;
    for (let k = 0; k < NZ; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const c = i + N * (j + N * k), x = i * H - E, y = j * H - E, z = k * H, d = ice ? Math.min(dist(x, y - 6, z, p.seg), dist(x, y + 6, z, p.seg)) : dist(x, y, z, p.seg);   // cryoablation: two probes, 12 mm apart
      if (vessel && Math.hypot(x - V[0], y - V[1]) < V[2]) fix[c] = 1;
      else if (ice && d < 2.1) { fix[c] = 2; T[c] = p.hold; }
      if (!ice) { Q[c] = p.q(d); sum += Q[c] * H * H * H * (k ? 2 : 1); }
      if (i === 0 || j === 0 || i === N - 1 || j === N - 1 || k === NZ - 1) fix[c] = fix[c] || 3;
    }
    if (!ice) for (let c = 0; c < n; c++) Q[c] *= p.P / sum;
    W.set(T); const shots = [{ T: T.slice(), W: W.slice() }];
    const dt = ice ? .6 : 3, per = Math.round(30 / dt), h2 = H * H;
    for (let step = 1; step <= 30 * per; step++) {
      for (let c = 0; c < n; c++) K[c] = ice && T[c] < -2 ? 2e-3 : 5.2e-4;
      for (let k = 0; k < NZ - 1; k++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
        const c = i + N * (j + N * k); if (fix[c]) continue;
        const t = T[c], kc = K[c]; let flux = 0;
        for (let a = 0; a < 3; a++) { const o = off[a], lo = a === 2 && k === 0 ? c + o : c - o, hi = c + o; flux += (kc + K[hi]) * (T[hi] - t) + (kc + K[lo]) * (T[lo] - t); }
        const frozen = t < 0, C = frozen ? (t > -8 ? 3.4e-2 : 1.9e-3) : 3.6e-3, perf = frozen || W[c] >= 60 || (ice && W[c] <= -20) ? 0 : 5.7e-5;
        dT[c] = dt * (flux / (2 * h2) - perf * (t - 37) + (ice ? 0 : Q[c])) / C;
      }
      for (let c = 0; c < n; c++) if (!fix[c]) { T[c] += dT[c]; dT[c] = 0; if (!ice && T[c] > 100) { const e = (T[c] - 100) * 3.6e-3, u = Math.min(e, S[c]); S[c] -= u; T[c] = Math.min(p.max, 100 + (e - u) / 3.6e-3); } if (ice ? T[c] < W[c] : T[c] > W[c]) W[c] = T[c]; } else if (fix[c] === 2) W[c] = T[c];
      if (step % per === 0) shots.push({ T: T.slice(), W: W.slice() });
    }
    return shots;
  };
  const at = (A, x, y, z) => {
    const fx = Math.max(0, Math.min(N - 1.001, (x + E) / H)), fy = Math.max(0, Math.min(N - 1.001, (y + E) / H)), fz = Math.max(0, Math.min(NZ - 1.001, Math.abs(z) / H)), i = fx | 0, j = fy | 0, k = fz | 0, a = fx - i, b = fy - j, c = fz - k;
    let v = 0;
    for (let n = 0; n < 8; n++) v += A[(i + (n & 1)) + N * ((j + (n >> 1 & 1)) + N * (k + (n >> 2 & 1)))] * (n & 1 ? a : 1 - a) * (n & 2 ? b : 1 - b) * (n & 4 ? c : 1 - c);
    return v;
  };
  return {
    at,
    /** Temperatures after `min` minutes: T now, W the most extreme so far (hottest, or coldest for cryo). */
    field(m, vessel, min, V) {
      const key = m + (vessel ? 'v' : ''), shots = cache[key] || (cache[key] = solve(m, vessel, V)), s = Math.max(0, Math.min(30, min * 2)), i = Math.min(29, s | 0), w = s - i, mix = k => { const a = shots[i][k], b = shots[i + 1][k]; return (x, y, z) => at(a, x, y, z) * (1 - w) + at(b, x, y, z) * w; };
      return { T: mix('T'), W: mix('W') };
    },
  };
})();
