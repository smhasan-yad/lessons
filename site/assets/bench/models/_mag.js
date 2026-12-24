// Shared maths and the magnet of the atlas (src/core/01_math.js, 11_mag.js) through lessons-src/site-tools/from-atlas.mjs. Change it there.
(function () {
if (window.IL && window.IL.mag) return;
// Shared maths for the physics core. No DOM here: this runs in the page, in workers and in Node.
var IL = (typeof globalThis !== 'undefined' ? globalThis : self).IL = {};

(function (IL) {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /** Seeded uniform generator (mulberry32): same seed, same noise, so figures are repeatable. */
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  /** Normal deviates from a uniform generator (Box-Muller, both values used). */
  function gaussian(r) {
    let spare = null;
    return () => {
      if (spare !== null) { const s = spare; spare = null; return s; }
      let u = 0; while (u < 1e-12) u = r();
      const m = Math.sqrt(-2 * Math.log(u)), a = TAU * r();
      spare = m * Math.sin(a); return m * Math.cos(a);
    };
  }
  /** Poisson deviate: exact for small means, normal approximation above 40. */
  function poisson(mean, r, g) {
    if (mean <= 0) return 0;
    if (mean > 40) return Math.max(0, Math.round(mean + Math.sqrt(mean) * g()));
    const L = Math.exp(-mean); let k = 0, p = 1;
    do { k++; p *= r(); } while (p > L);
    return k - 1;
  }

  // ---- lattice noise: smooth, repeatable, used for tissue texture ----
  const PERM = new Uint8Array(512), GRAD = new Float32Array(256);
  { const r = rng(20261223), p = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
    for (let i = 0; i < 256; i++) GRAD[i] = r() * 2 - 1; }
  /** Value noise in -1..1 with a smooth interpolant. */
  function noise3(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    let u = x - xi, v = y - yi, w = z - zi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    const X = xi & 255, Y = yi & 255, Z = zi & 255;
    const A = PERM[X] + Y, B = PERM[X + 1] + Y;
    const AA = PERM[A & 511] + Z, AB = PERM[(A + 1) & 511] + Z, BA = PERM[B & 511] + Z, BB = PERM[(B + 1) & 511] + Z;
    const g = (i) => GRAD[PERM[i & 511]];
    const x00 = g(AA) + (g(BA) - g(AA)) * u, x10 = g(AB) + (g(BB) - g(AB)) * u;
    const x01 = g(AA + 1) + (g(BA + 1) - g(AA + 1)) * u, x11 = g(AB + 1) + (g(BB + 1) - g(AB + 1)) * u;
    const y0 = x00 + (x10 - x00) * v, y1 = x01 + (x11 - x01) * v;
    return y0 + (y1 - y0) * w;
  }
  const fbm3 = (x, y, z, oct = 3) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += a * noise3(x * f, y * f, z * f); a *= 0.5; f *= 2.03; } return s; };

  // ---- interpolation ----
  /** Piecewise linear lookup in ascending xs. */
  function interp(xs, ys, x) {
    const n = xs.length; if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = lo + hi >> 1; if (xs[m] <= x) lo = m; else hi = m; }
    return ys[lo] + (ys[hi] - ys[lo]) * (x - xs[lo]) / (xs[hi] - xs[lo]);
  }
  /** Monotone cubic (Fritsch-Carlson) through [x, y] points: smooth, and never overshoots the control points. */
  function curve(pts) {
    const n = pts.length, x = pts.map(p => p[0]), y = pts.map(p => p[1]), d = [], m = new Array(n);
    for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
    let at = NaN, was = 0;                                      // the last answer: raster rows ask for the same height many times
    return v => {
      if (v === at) return was;
      if (v <= x[0]) return y[0]; if (v >= x[n - 1]) return y[n - 1];
      let i = 0; while (v > x[i + 1]) i++;
      const h = x[i + 1] - x[i], t = (v - x[i]) / h, t2 = t * t, t3 = t2 * t;
      at = v; return was = y[i] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + y[i + 1] * (3 * t2 - 2 * t3) + m[i + 1] * h * (t3 - t2);
    };
  }
  /** Catmull-Rom path through 3D points, returned as n+1 samples. */
  function path3(pts, n) {
    const out = [], L = pts.length - 1;
    for (let s = 0; s <= n; s++) {
      const t = s / n * L, i = Math.min(L - 1, Math.floor(t)), f = t - i;
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(L, i + 2)], q = [];
      for (let k = 0; k < p1.length; k++) q.push(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * f + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f * f + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f * f * f));
      out.push(q);
    }
    return out;
  }

  // ---- vectors ----
  const V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], mad: (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: a => Math.hypot(a[0], a[1], a[2]),
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
    /** Rotate v about unit axis k by angle a (Rodrigues). */
    rot: (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - c); return [v[0] * c + (k[1] * v[2] - k[2] * v[1]) * s + k[0] * d, v[1] * c + (k[2] * v[0] - k[0] * v[2]) * s + k[1] * d, v[2] * c + (k[0] * v[1] - k[1] * v[0]) * s + k[2] * d]; },
  };

  // ---- FFT (iterative radix-2, tables cached per length) ----
  const plans = new Map();
  function plan(n) {
    let p = plans.get(n); if (p) return p;
    const bits = Math.round(Math.log2(n)); if (1 << bits !== n) throw new Error('FFT length must be a power of two, got ' + n);
    const cos = new Float64Array(n / 2), sin = new Float64Array(n / 2), rev = new Uint32Array(n);
    for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(TAU * i / n); sin[i] = Math.sin(TAU * i / n); }
    for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); rev[i] = r; }
    p = { n, cos, sin, rev }; plans.set(n, p); return p;
  }
  /** In-place complex FFT of re/im starting at offset. inverse=true divides by n. */
  function fft(re, im, inverse = false, n = re.length, off = 0) {
    const { cos, sin, rev } = plan(n);
    for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[off + i]; re[off + i] = re[off + j]; re[off + j] = t; t = im[off + i]; im[off + i] = im[off + j]; im[off + j] = t; } }
    const sg = inverse ? 1 : -1;
    for (let len = 2; len <= n; len <<= 1) {
      const half = len >> 1, step = n / len;
      for (let i = 0; i < n; i += len) for (let j = 0, k = 0; j < half; j++, k += step) {
        const a = off + i + j, b = a + half, wr = cos[k], wi = sg * sin[k];
        const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
    if (inverse) for (let i = 0; i < n; i++) { re[off + i] /= n; im[off + i] /= n; }
  }
  /** 2D FFT of an nx*ny array (row-major), in place. */
  function fft2(re, im, nx, ny, inverse = false) {
    for (let j = 0; j < ny; j++) fft(re, im, inverse, nx, j * nx);
    const cr = new Float64Array(ny), ci = new Float64Array(ny);
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < ny; j++) { cr[j] = re[j * nx + i]; ci[j] = im[j * nx + i]; }
      fft(cr, ci, inverse, ny);
      for (let j = 0; j < ny; j++) { re[j * nx + i] = cr[j]; im[j * nx + i] = ci[j]; }
    }
  }
  /** Swap halves so that zero frequency moves between the corner and the centre (even sizes). */
  function shift2(a, nx, ny) {
    const hx = nx >> 1, hy = ny >> 1;
    for (let j = 0; j < hy; j++) for (let i = 0; i < nx; i++) { const p = j * nx + i, q = (j + hy) * nx + (i + hx) % nx, t = a[p]; a[p] = a[q]; a[q] = t; }
    return a;
  }

  // ---- images ----
  /** Separable Gaussian blur of an nx*ny float image; sigma in pixels. */
  function blur2(img, nx, ny, sigma, sigmaY = sigma) {
    const pass = (src, s, w, h, stride, other) => {
      if (s <= 0.05) return src;
      const r = Math.max(1, Math.ceil(3 * s)), k = new Float32Array(2 * r + 1); let sum = 0;
      for (let i = -r; i <= r; i++) sum += k[i + r] = Math.exp(-i * i / (2 * s * s));
      for (let i = 0; i < k.length; i++) k[i] /= sum;
      const out = new Float32Array(src.length);
      for (let o = 0; o < h; o++) for (let i = 0; i < w; i++) {
        let v = 0; for (let t = -r; t <= r; t++) { const q = i + t < 0 ? 0 : i + t >= w ? w - 1 : i + t; v += src[o * other + q * stride] * k[t + r]; }
        out[o * other + i * stride] = v;
      }
      return out;
    };
    return pass(pass(img, sigma, nx, ny, 1, nx), sigmaY, ny, nx, nx, 1);
  }
  function stats(a, from = 0, to = a.length) { let s = 0, q = 0; const n = to - from; for (let i = from; i < to; i++) s += a[i]; const mean = s / n; for (let i = from; i < to; i++) q += (a[i] - mean) ** 2; return { mean, sd: Math.sqrt(q / Math.max(1, n - 1)), n }; }
  /** Mean and SD inside a circular region of an image. */
  function roi(img, nx, ny, cx, cy, r) {
    const v = []; for (let j = Math.max(0, Math.ceil(cy - r)); j <= Math.min(ny - 1, cy + r); j++) for (let i = Math.max(0, Math.ceil(cx - r)); i <= Math.min(nx - 1, cx + r); i++) if ((i - cx) ** 2 + (j - cy) ** 2 <= r * r) v.push(img[j * nx + i]);
    return v.length ? stats(v) : { mean: NaN, sd: NaN, n: 0 };
  }
  function bilinear(img, nx, ny, x, y) {
    if (x < 0 || y < 0 || x > nx - 1 || y > ny - 1) return 0;
    const i = Math.min(nx - 2, x | 0), j = Math.min(ny - 2, y | 0), u = x - i, v = y - j, p = j * nx + i;
    return (img[p] * (1 - u) + img[p + 1] * u) * (1 - v) + (img[p + nx] * (1 - u) + img[p + nx + 1] * u) * v;
  }
  /** Value below which fraction q of the samples lie (subsampled for speed). */
  function quantile(a, q, step = 1) { const s = []; for (let i = 0; i < a.length; i += step) s.push(a[i]); s.sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; }

  /** Complete elliptic integrals K(m), E(m) by the arithmetic-geometric mean; m = k squared. */
  function ellipKE(m) {
    let a = 1, b = Math.sqrt(1 - m), c = Math.sqrt(m), p = 1, s = c * c / 2;
    for (let i = 0; i < 30 && Math.abs(c) > 1e-15; i++) { const an = (a + b) / 2; c = (a - b) / 2; b = Math.sqrt(a * b); a = an; s += p * c * c; p *= 2; }
    const K = Math.PI / (2 * a); return [K, K * (1 - s)];
  }
  /** Mark the arrays of a result that is kept for later: a worker then sends a copy and does not give them away. */
  const held = new WeakSet(), hold = (v, d = 0) => { if (v && typeof v === 'object' && d < 5) { if (ArrayBuffer.isView(v)) held.add(v.buffer); else for (const k in v) hold(v[k], d + 1); } return v; };
  /** Solve a small dense linear system with partial pivoting. A is an array of rows. */
  function solve(A, b) {
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; if (Math.abs(d) < 1e-300) return null;
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / d; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map((r, i) => r[n] / r[i]);
  }

  Object.assign(IL, { TAU, clamp, lerp, smoothstep, rng, gaussian, poisson, noise3, fbm3, interp, curve, path3, V, fft, fft2, shift2, blur2, stats, roi, bilinear, quantile, ellipKE, solve, hold, held });
})(IL);

// The magnet: Biot-Savart for coil pairs (complete elliptic integrals), active shielding, pull on steel, gradient coils.
(function (IL) {
  'use strict';
  const { ellipKE, solve } = IL, MU0 = 4e-7 * Math.PI;
  /** Field [Br, Bz] in tesla of a loop of radius a at height h carrying I ampere, at (r, z). Metres. */
  function loop(a, h, I, r, z) {
    const d = z - h; if (r < 1e-9) return [0, MU0 * I * a * a / (2 * Math.pow(a * a + d * d, 1.5))];
    const p = (a + r) ** 2 + d * d, q = (a - r) ** 2 + d * d, [K, E] = ellipKE(Math.min(.999999, 4 * a * r / p)), k = MU0 * I / (2 * Math.PI * Math.sqrt(p));
    return [k * d / r * (-K + (a * a + r * r + d * d) / q * E), k * (K + (a * a - r * r - d * d) / q * E)];
  }
  // Coil pairs [mean radius, centre, width, thickness] in metres with their turns: three main pairs and one shield pair of a 1.5 T magnet with a
  // 70 cm bore. It is the magnet of the 3D model. The places of the main pairs were solved so that the z2, z4 and z6 terms vanish at 499.1 A.
  const COILS = [[.55685, .044841, .0419, .0497], [.55685, .226244, .1004, .0497], [.5725, .578305, .1925, .081], [.80835, .53, .1841, .0607]], TURNS = [405, 972, 3036, -2178], AMP = 499.1, FULL = 1.499951;
  const G2 = [[-.5773503, 1], [.5773503, 1]], G3 = [[-.7745967, .5555556], [0, .8888889], [.7745967, .5555556]], G4 = [[-.8611363, .3478548], [-.339981, .6521452], [.339981, .6521452], [.8611363, .3478548]];
  /** Field of coil pair c for 1 ampere-turn, spread evenly over its cross-section (Gauss points: more of them inside the bore, where parts per million count). */
  function pair(c, r, z) { const [a, h, w, th] = c, near = r * r + z * z < .16; let br = 0, bz = 0; for (const [u, p] of near ? G3 : G2) for (const [v, q] of near ? G4 : G2) for (const y of [h + v * w / 2, -h - v * w / 2]) { const f = loop(a + u * th / 2, y, p * q / 4, r, z); br += f[0]; bz += f[1]; } return [br, bz]; }
  /**
   * A magnet of B0 tesla. With shield the currents are those of the model, scaled. Without it the three main pairs get the ampere-turns that
   * come closest to a flat field over the imaging sphere. Returns { I, field(r,z), mag(r,z), ppm(r) }
   */
  const made = new Map();
  function design(B0 = 1.5, shield = 1) {
    const key = B0 + '|' + shield; if (made.has(key)) return made.get(key);
    const C = shield ? COILS : COILS.slice(0, 3), n = C.length, M = Array.from({ length: n }, () => new Array(n).fill(0)), v = new Array(n).fill(0);
    if (!shield) { const want = (row, val, w) => { for (let j = 0; j < n; j++) { v[j] += row[j] * val * w * w; for (let k = 0; k < n; k++) M[j][k] += row[j] * row[k] * w * w; } };
    for (const R of [.225, .16]) for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; want(C.map(c => pair(c, R * Math.sin(a), R * Math.cos(a))[1]), B0, 1); } want(C.map(c => pair(c, 0, 0)[1]), B0, 2); }
    const s = M.map((r, i) => 1 / Math.sqrt(r[i])), x = shield ? TURNS.map(t => t * AMP * B0 / FULL) : solve(M.map((r, i) => r.map((q, j) => q * s[i] * s[j])), v.map((q, i) => q * s[i])).map((q, i) => q * s[i]), field = (r, z) => { let br = 0, bz = 0; C.forEach((c, i) => { const f = pair(c, r, z); br += f[0] * x[i]; bz += f[1] * x[i]; }); return [br, bz]; };
    const out = { I: x, C, B0, field, mag: (r, z) => { const f = field(r, z); return Math.hypot(f[0], f[1]); }, ppm: R => { let hi = -9, lo = 99; for (let i = 0; i <= 12; i++) for (const q of [R, R * .7]) { const a = i / 12 * Math.PI / 2, f = field(q * Math.sin(a), q * Math.cos(a))[1]; hi = Math.max(hi, f); lo = Math.min(lo, f); } return (hi - lo) / B0 * 1e6; } };
    made.set(key, out); return out;
  }
  /** Energy in the field (J): current times flux, summed over all windings on two grids of points that never meet. Right to about 1 %. */
  function energy(m) {
    const grid = n => Array.from({ length: n }, (_, i) => (2 * i + 1) / n - 1), flux = (a, h, r, z) => { const k = 4 * a * r / ((a + r) ** 2 + (z - h) ** 2), [K, E] = ellipKE(k); return 2 * MU0 * Math.sqrt(a * r / k) * ((1 - k / 2) * K - E); };
    let U = 0; m.C.forEach(([a, h, w, t], i) => { let s = 0; for (const u of grid(4)) for (const v of grid(8)) m.C.forEach(([A, H, W, T], j) => { for (const p of grid(5)) for (const q of grid(9)) for (const g of [1, -1]) s += m.I[j] * flux(A + p * T / 2, g * (H + q * W / 2), a + u * t / 2, h + v * w / 2); }); U += m.I[i] * s / (32 * 45); }); return U;
  }
  /** Worker job: |B| on a grid (rows of z, columns of r), metres. pow above 1 puts the points closer together near the centre. */
  function map({ B0, shield, R, Z, nr, nz, pow = 1 }) { const m = design(B0, shield), out = new Float32Array(nr * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nr; i++) out[j * nr + i] = m.mag(Math.pow(i / (nr - 1), pow) * R, Math.pow(j / (nz - 1), pow) * Z); return out; }
  /** Distance (m) at which |B| falls to b tesla, along the bore axis or straight out from the side. */
  function reach(m, b, axis) { let lo = axis ? .9 : .9, hi = 25; for (let i = 0; i < 40; i++) { const x = (lo + hi) / 2, v = axis ? m.mag(0, x) : m.mag(x, 0); if (v > b) lo = x; else hi = x; } return lo; }
  /** Follow a field line from (r, z); returns [[r, z], ...]. */
  function line(m, r, z, len = 14, ds = .04) { const out = [[r, z]]; for (let s = 0; s < len; s += ds) { const a = m.field(Math.abs(r), z), n = Math.hypot(a[0], a[1]) || 1, rm = r + a[0] / n * ds / 2, zm = z + a[1] / n * ds / 2, b = m.field(Math.abs(rm), zm), q = Math.hypot(b[0], b[1]) || 1; r += b[0] / q * ds; z += b[1] / q * ds; if (r < 0) r = 0; out.push([r, z]); if (Math.abs(z) > 7 || r > 6) break; if (s > 1 && Math.abs(z) < ds * .6 && r > 0 && b[1] < 0) { break; } } return out; }
  const SAT = 1.7e6;                                                 // A/m, iron
  /** Pull on a compact steel object at distance z on the axis: acceleration in units of g. */
  function pull(m, z, r = 0) { const h = .01, B = m.mag(r, z), g = (m.mag(r, z - h) - m.mag(r, z + h)) / (2 * h), M = Math.min(3 * B / MU0, SAT); return { B, grad: g, a: M * g / (7850 * 9.81) }; }
  /** Let go of a steel object at rest on the axis at distance z0 (m): speed (m/s) and time (s) as it reaches the bore mouth. */
  function fly(m, z0, mouth = .85) { let z = z0, v = 0, t = 0; const path = [[0, z, 0]]; for (let i = 0; i < 200000 && z > mouth && t < 20; i++) { const a = pull(m, z).a * 9.81, dt = .001; if (a < .3 * 9.81 && v === 0) return { v: 0, t: Infinity, path }; v += a * dt; z -= v * dt; t += dt; if (i % 10 === 0) path.push([t, z, v]); } return { v, t, path }; }

  IL.mag = { loop, COILS, TURNS, AMP, pair, design, map, reach, line, pull, fly, energy, MU0 };
})(IL);

})();
