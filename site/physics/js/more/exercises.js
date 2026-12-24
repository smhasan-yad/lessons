// Exercises of the code lab. "lab" runs inside the sandbox worker: it makes the data, checks the answer and says what to draw.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const R = String.raw, E = App.exercises = [];
  E.push({
    id: 'window', name: 'Window and level', lv: 1, mach: 'CT', args: 'hu, wc, ww',
    task: 'Turn Hounsfield units into grey values. Everything below the window is 0 (black), everything above is 255 (white), linear in between.',
    hint: 'First subtract the lower end of the window, then divide by its width, multiply by 255 and clip to 0 … 255.',
    start: R`// hu: one number per pixel.  wc, ww: centre and width of the window
function solve({ hu, wc, ww }) {
  const out = new Float32Array(hu.length);
  const low = wc - ww / 2;
  for (let i = 0; i < hu.length; i++) {
    out[i] = 0;   // TODO: scale hu[i] so that low gives 0 and low + ww gives 255
  }
  return out;
}`,
    sol: R`function solve({ hu, wc, ww }) {
  const out = new Float32Array(hu.length);
  const low = wc - ww / 2;
  for (let i = 0; i < hu.length; i++) {
    const g = (hu[i] - low) / ww * 255;
    out[i] = Math.min(255, Math.max(0, g));
  }
  return out;
}`,
    py: R`import numpy as np

def solve(hu, wc, ww):
    low = wc - ww / 2
    return np.clip((hu - low) / ww * 255, 0, 255)`,
    lab: function (IL, H) {
      return {
        input: () => ({ hu: H.hu(H.labels({ z: 1120, findings: ['cyst'] }), 9), wc: 40, ww: 350 }), dims: { hu: [256, 256] }, out: [256, 256],
        tests: (o, i, r) => [['Values stay between 0 and 255', o.every(v => v >= 0 && v <= 255)], H.same('Every pixel is right', o, r, 1.01)],
        view: (o, i, r) => ({ show: [{ a: o, w: 256, h: 256, cap: 'Yours', lo: 0, hi: 255 }, { a: r, w: 256, h: 256, cap: 'Goal', lo: 0, hi: 255 }] }),
      };
    },
  }, {
    id: 'mip', name: 'Maximum projection', lv: 1, mach: 'CT', args: 'vol, nx, ny, nz, y0, y1', prep: 'volume',
    task: 'Look at a CT angiogram from the front. For every ray from front to back keep only the brightest voxel. Use only the rows from y0 to y1 (without y1), so that the spine stays out.',
    hint: 'Three loops: z, x, y. The voxel is vol[(z * ny + y) * nx + x]. The picture starts at the top, but z = 0 is at the bottom: row = nz - 1 - z.',
    start: R`// vol: Hounsfield units, index (z * ny + y) * nx + x.  z grows towards the head
function solve({ vol, nx, ny, nz, y0, y1 }) {
  const out = new Float32Array(nx * nz);
  for (let z = 0; z < nz; z++) {
    for (let x = 0; x < nx; x++) {
      let best = -1000;
      // TODO: walk through y and keep the largest value
      out[(nz - 1 - z) * nx + x] = best;
    }
  }
  return out;
}`,
    sol: R`function solve({ vol, nx, ny, nz, y0, y1 }) {
  const out = new Float32Array(nx * nz);
  for (let z = 0; z < nz; z++) {
    for (let x = 0; x < nx; x++) {
      let best = -1000;
      for (let y = y0; y < y1; y++) {
        const v = vol[(z * ny + y) * nx + x];
        if (v > best) best = v;
      }
      out[(nz - 1 - z) * nx + x] = best;
    }
  }
  return out;
}`,
    py: R`import numpy as np

def solve(vol, nx, ny, nz, y0, y1):
    # vol has the shape (z, y, x)
    slab = vol[:, y0:y1, :]
    return np.maximum(slab.max(axis=1), -1000)[::-1]`,
    lab: function (IL, H) {
      return {
        input: x => x, dims: { vol: ['nz', 'ny', 'nx'] }, out: ['nz', 'nx'],
        tests: (o, i, r) => [['The aorta is bright', Math.max(...Array.from({ length: i.nx / 3 | 0 }, (_, k) => o[(i.nz >> 1) * i.nx + (i.nx / 3 | 0) + k])) > 300], H.same('Every pixel is right', o, r, .5)],
        view: (o, i, r) => ({ show: [{ a: o, w: i.nx, h: i.nz, cap: 'Yours', lo: -50, hi: 520 }, { a: r, w: i.nx, h: i.nz, cap: 'Goal', lo: -50, hi: 520 }] }),
      };
    },
  }, {
    id: 'beer', name: 'What reaches the detector', lv: 1, mach: 'X-ray', args: 'mu, n, dx, N0',
    task: 'Photons fly from top to bottom through a slice. mu holds the attenuation per centimetre in every pixel, dx is the pixel size in cm. How many of N0 photons arrive under each column? Use the law of Beer and Lambert.',
    hint: 'Add up mu[y * n + x] * dx over all y first. Take the exponential once, at the end.',
    start: R`// N = N0 * exp(-sum of mu * dx)
function solve({ mu, n, dx, N0 }) {
  const out = new Float32Array(n);
  for (let x = 0; x < n; x++) {
    let path = 0;
    // TODO: add mu * dx down this column
    out[x] = N0;   // TODO: photons that are left
  }
  return out;
}`,
    sol: R`function solve({ mu, n, dx, N0 }) {
  const out = new Float32Array(n);
  for (let x = 0; x < n; x++) {
    let path = 0;
    for (let y = 0; y < n; y++) path += mu[y * n + x] * dx;
    out[x] = N0 * Math.exp(-path);
  }
  return out;
}`,
    py: R`import numpy as np

def solve(mu, n, dx, N0):
    return N0 * np.exp(-mu.sum(axis=0) * dx)`,
    lab: function (IL, H) {
      return {
        input: () => { const l = H.labels({ z: 1250 }), mu = Float32Array.from(l, v => IL.muTissue(IL.T[v], 60)); return { mu, n: 256, dx: .15, N0: 10000 }; }, dims: { mu: [256, 256] }, out: [256],
        tests: (o, i, r) => [['Beside the body all photons arrive', Math.abs(o[2] - 10000) < 150], H.same('Every column is right', o, r, 1, true)],
        view: (o, i, r) => ({ show: [{ a: i.mu, w: 256, h: 256, cap: 'mu (per cm)', lo: 0, hi: .45 }], plot: [{ cap: 'Photons under each column (logarithm)', log: true, series: [{ name: 'Goal', y: r }, { name: 'Yours', y: o }] }] }),
      };
    },
  }, {
    id: 'backproject', name: 'Back-projection', lv: 2, mach: 'CT', args: 'sino, nv, nd, ds, theta, n, px',
    task: 'Build a CT slice. Every pixel asks every view: "What did you measure on the line through me?" and adds up the answers. Your function runs twice, with raw and with filtered views.',
    hint: 'For pixel (i, j): x = (i - (n - 1) / 2) * px, y = (j - (n - 1) / 2) * px. The line hits the detector at s = x * cos + y * sin, that is channel s / ds + (nd - 1) / 2. Interpolate between two channels.',
    start: R`// sino: nv views with nd channels each.  theta: angle of each view.  ds, px in mm
function solve({ sino, nv, nd, ds, theta, n, px }) {
  const out = new Float32Array(n * n);
  for (let v = 0; v < nv; v++) {
    const c = Math.cos(theta[v]), s = Math.sin(theta[v]);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        // TODO: where on the detector does the line through this pixel land?
        // TODO: add the interpolated value to out[j * n + i]
      }
    }
  }
  for (let k = 0; k < out.length; k++) out[k] *= Math.PI / nv;
  return out;
}`,
    sol: R`function solve({ sino, nv, nd, ds, theta, n, px }) {
  const out = new Float32Array(n * n);
  for (let v = 0; v < nv; v++) {
    const c = Math.cos(theta[v]), s = Math.sin(theta[v]);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * px, y = (j - (n - 1) / 2) * px;
        const ch = (x * c + y * s) / ds + (nd - 1) / 2;
        const a = Math.floor(ch), w = ch - a;
        if (a < 0 || a >= nd - 1) continue;
        out[j * n + i] += sino[v * nd + a] * (1 - w) + sino[v * nd + a + 1] * w;
      }
    }
  }
  for (let k = 0; k < out.length; k++) out[k] *= Math.PI / nv;
  return out;
}`,
    py: R`import numpy as np

def solve(sino, nv, nd, ds, theta, n, px):
    # sino has the shape (view, channel)
    r = (np.arange(n) - (n - 1) / 2) * px
    x, y = np.meshgrid(r, r)
    channels = np.arange(nd)
    out = np.zeros((n, n))
    for view, t in zip(sino, theta):
        ch = (x * np.cos(t) + y * np.sin(t)) / ds + (nd - 1) / 2
        out += np.interp(ch, channels, view, left=0, right=0)
    return out * np.pi / nv`,
    lab: function (IL, H) {
      return {
        input: () => H.sino(), dims: { sino: ['nv', 'nd'], filt: ['nv', 'nd'], theta: ['nv'] }, out: ['n', 'n'], hide: ['filt'],
        run: (f, i) => ({ raw: f(i), sharp: f(Object.assign({}, i, { sino: i.filt })) }), main: 'raw',
        tests: (o, i, r) => [H.alike('Raw views give the blurred picture', o.raw, r.raw), H.alike('Filtered views give the sharp one', o.sharp, r.sharp)],
        view: (o, i, r) => ({ show: [{ a: i.sino, w: i.nd, h: i.nv, cap: 'Raw views' }, { a: o.raw, w: i.n, h: i.n, cap: 'Yours, raw' }, { a: o.sharp, w: i.n, h: i.n, cap: 'Yours, filtered', lo: .012, hi: .026 }, { a: r.sharp, w: i.n, h: i.n, cap: 'Goal, filtered', lo: .012, hi: .026 }] }),
      };
    },
  }, {
    id: 'ramp', name: 'The ramp filter', lv: 2, mach: 'CT', args: 'sino, nv, nd, ds',
    task: 'Sharpen each view before back-projection: go to frequency space, multiply every frequency by its own size |f|, come back. Zero-pad each view to 512 samples first, or the two ends disturb each other.',
    hint: 'After fft(re, im) sample k has the frequency k / (512 * ds) for k ≤ 256 and (512 - k) / (512 * ds) above.',
    start: R`// fft(re, im) and ifft(re, im) work in place on arrays whose length is a power of two
function solve({ sino, nv, nd, ds }) {
  const N = 512, out = new Float32Array(nv * nd);
  for (let v = 0; v < nv; v++) {
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < nd; i++) re[i] = sino[v * nd + i];
    fft(re, im);
    // TODO: multiply re[k] and im[k] by |f|
    ifft(re, im);
    for (let i = 0; i < nd; i++) out[v * nd + i] = re[i];
  }
  return out;
}`,
    sol: R`function solve({ sino, nv, nd, ds }) {
  const N = 512, out = new Float32Array(nv * nd);
  for (let v = 0; v < nv; v++) {
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < nd; i++) re[i] = sino[v * nd + i];
    fft(re, im);
    for (let k = 0; k < N; k++) {
      const f = Math.min(k, N - k) / (N * ds);
      re[k] *= f; im[k] *= f;
    }
    ifft(re, im);
    for (let i = 0; i < nd; i++) out[v * nd + i] = re[i];
  }
  return out;
}`,
    py: R`import numpy as np

def solve(sino, nv, nd, ds):
    N = 512
    f = np.abs(np.fft.fftfreq(N, d=ds))
    spectrum = np.fft.fft(sino, n=N, axis=1)      # n=N pads with zeros
    return np.fft.ifft(spectrum * f, axis=1).real[:, :nd]`,
    lab: function (IL, H) {
      return {
        input: () => { const s = H.sino(); return { sino: s.sino, nv: s.nv, nd: s.nd, ds: s.ds, n_: s.n, px_: s.px, theta_: s.theta }; }, dims: { sino: ['nv', 'nd'] }, out: ['nv', 'nd'], hide: ['n_', 'px_', 'theta_'],
        tests: (o, i, r) => [H.alike('The filtered views are right', o, r), H.same('Also in size', o, r, 3e-4)],
        view: (o, i, r) => { const q = { nv: i.nv, nd: i.nd, ds: i.ds, theta: i.theta_, n: i.n_, px: i.px_ }; return { show: [{ a: H.back({ ...q, sino: o }), w: i.n_, h: i.n_, cap: 'Slice from your views', lo: .012, hi: .026 }, { a: H.back({ ...q, sino: r }), w: i.n_, h: i.n_, cap: 'Goal', lo: .012, hi: .026 }], plot: [{ cap: 'One view', series: [{ name: 'Goal', y: r.slice(0, i.nd) }, { name: 'Yours', y: o.slice(0, i.nd) }] }] }; },
      };
    },
  }, {
    id: 'kspace', name: 'From k-space to picture', lv: 2, mach: 'MRI', args: 're, im, n, radius',
    task: 'Keep only the samples closer to the centre of k-space than radius, set the others to zero, transform back and take the magnitude. You get a blurred picture with ringing at the edges.',
    hint: 'The centre is at (n / 2, n / 2). Magnitude: Math.hypot(re, im).',
    start: R`// re, im: raw data, centre of k-space at (n / 2, n / 2)
// ifft2(re, im, n) turns them into the picture, in place
function solve({ re, im, n, radius }) {
  // TODO: set samples with a distance of radius or more from the centre to zero
  ifft2(re, im, n);
  const out = new Float32Array(n * n);
  // TODO: magnitude of every pixel
  return out;
}`,
    sol: R`function solve({ re, im, n, radius }) {
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (Math.hypot(x - n / 2, y - n / 2) >= radius) re[y * n + x] = im[y * n + x] = 0;
    }
  }
  ifft2(re, im, n);
  const out = new Float32Array(n * n);
  for (let i = 0; i < out.length; i++) out[i] = Math.hypot(re[i], im[i]);
  return out;
}`,
    py: R`import numpy as np

def solve(re, im, n, radius):
    k = re + 1j * im
    y, x = np.mgrid[:n, :n]
    k[np.hypot(x - n / 2, y - n / 2) >= radius] = 0
    return np.abs(np.fft.fftshift(np.fft.ifft2(np.fft.ifftshift(k))))`,
    lab: function (IL, H) {
      return {
        input: () => { const n = 128, l = H.labels({ z: 1672, region: 'head', n, fov: 230, findings: ['tumour'] }), t = IL.mr.table({ seq: 'SE', TR: 4000, TE: 90, B0: 1.5 }), re = Float64Array.from(l, v => Math.abs(t.W[v] + t.F[v])), im = new Float64Array(n * n); H.fft2(re, im, n); const g = IL.gaussian(IL.rng(3)); let m = 0; for (const v of re) m = Math.max(m, Math.abs(v)); for (let i = 0; i < re.length; i++) { re[i] += m * 4e-4 * g(); im[i] += m * 4e-4 * g(); } return { re, im, n, radius: 26 }; }, dims: { re: ['n', 'n'], im: ['n', 'n'] }, out: ['n', 'n'],
        tests: (o, i, r) => [['There is a picture', o.some(v => v > 0)], H.alike('The right picture', o, r), H.same('Also in size', o, r, .004)],
        view: (o, i, r) => ({ show: [{ a: Float32Array.from(i.re, (v, k) => Math.log(1e-3 + Math.hypot(v, i.im[k]))), w: i.n, h: i.n, cap: 'k-space' }, { a: o, w: i.n, h: i.n, cap: 'Yours' }, { a: r, w: i.n, h: i.n, cap: 'Goal' }] }),
      };
    },
  }, {
    id: 'adc', name: 'ADC map', lv: 1, mach: 'MRI', args: 'S0, Sb, b, n',
    task: 'Two pictures of an acute stroke: without diffusion weighting (S0) and with b = 1000 s/mm² (Sb). Compute the diffusion coefficient in 10⁻³ mm²/s. Where S0 is below 5 % of its maximum there is only noise: return 0 there.',
    hint: 'Sb = S0 * exp(-b * ADC), so ADC = ln(S0 / Sb) / b. Multiply by 1000 for the unit. Sb can be zero: protect the logarithm.',
    start: R`function solve({ S0, Sb, b, n }) {
  const out = new Float32Array(n * n);
  let top = 0;
  for (const v of S0) top = Math.max(top, v);
  for (let i = 0; i < out.length; i++) {
    if (S0[i] < 0.05 * top) continue;
    out[i] = 1;   // TODO
  }
  return out;
}`,
    sol: R`function solve({ S0, Sb, b, n }) {
  const out = new Float32Array(n * n);
  let top = 0;
  for (const v of S0) top = Math.max(top, v);
  for (let i = 0; i < out.length; i++) {
    if (S0[i] < 0.05 * top) continue;
    const s = Math.max(Sb[i], 1e-6 * top);
    out[i] = Math.log(S0[i] / s) / b * 1000;
  }
  return out;
}`,
    py: R`import numpy as np

def solve(S0, Sb, b, n):
    top = S0.max()
    s = np.maximum(Sb, 1e-6 * top)
    adc = np.log(np.maximum(S0, 1e-6 * top) / s) / b * 1000
    return np.where(S0 < 0.05 * top, 0, adc)`,
    lab: function (IL, H) {
      return {
        input: () => { const n = 192, l = H.labels({ z: 1672, region: 'head', n, fov: 230, findings: ['infarct'] }), g = IL.gaussian(IL.rng(8)), t = IL.mr.table({ seq: 'SE', TR: 6000, TE: 80, B0: 1.5 }), base = Float32Array.from(l, v => Math.abs(t.W[v])), a = Float32Array.from(l, v => IL.T[v].adc || 0), S0 = IL.blur2(base, n, n, .5).map(v => Math.hypot(v + .004 * g(), .004 * g())), Sb = IL.blur2(base.map((v, i) => v * Math.exp(-1000 * a[i] * 1e-3)), n, n, .5).map(v => Math.hypot(v + .004 * g(), .004 * g())); return { S0, Sb, b: 1000, n, lab_: l }; }, dims: { S0: ['n', 'n'], Sb: ['n', 'n'] }, out: ['n', 'n'], hide: ['lab_'],
        tests: (o, i, r) => { let s = 0, k = 0; const f = IL.id.infarct; i.lab_.forEach((l, p) => { if (l === f) { s += o[p]; k++; } }); return [['No NaN and no infinity', o.every(isFinite)], [`The infarct reads about ${(IL.T[f].adc).toFixed(2)}`, Math.abs(s / k - IL.T[f].adc) < .12, `yours ${(s / k).toFixed(2)}`], ['Air is zero', o[0] === 0], H.same('Every pixel is right', o, r, .02)]; },
        view: (o, i, r) => ({ show: [{ a: i.Sb, w: i.n, h: i.n, cap: 'b = 1000' }, { a: o, w: i.n, h: i.n, cap: 'Yours', lo: 0, hi: 2.5 }, { a: r, w: i.n, h: i.n, cap: 'Goal', lo: 0, hi: 2.5 }] }),
      };
    },
  }, {
    id: 't2map', name: 'T2 map', lv: 2, mach: 'MRI', args: 'S, te, n',
    task: 'Eight echoes of the same brain. The signal falls as exp(-TE / T2). Fit a straight line through ln(S) against TE in every pixel and return T2 in ms. Return 0 where the first echo is below 5 % of its maximum.',
    hint: 'Slope of the best line: sum((t - tm) * (y - ym)) / sum((t - tm)²) with y = ln(S). T2 = -1 / slope.',
    start: R`// S: 8 pictures, one after the other: S[e * n * n + i].  te: echo times in ms
function solve({ S, te, n }) {
  const out = new Float32Array(n * n), E = te.length;
  let top = 0;
  for (let i = 0; i < n * n; i++) top = Math.max(top, S[i]);
  for (let i = 0; i < n * n; i++) {
    if (S[i] < 0.05 * top) continue;
    // TODO: fit a line through Math.log(S[e * n * n + i]) for e = 0 … E - 1
    out[i] = 50;
  }
  return out;
}`,
    sol: R`function solve({ S, te, n }) {
  const out = new Float32Array(n * n), E = te.length;
  let top = 0;
  for (let i = 0; i < n * n; i++) top = Math.max(top, S[i]);
  let tm = 0;
  for (const t of te) tm += t / E;
  for (let i = 0; i < n * n; i++) {
    if (S[i] < 0.05 * top) continue;
    let ym = 0, a = 0, b = 0;
    for (let e = 0; e < E; e++) ym += Math.log(S[e * n * n + i]) / E;
    for (let e = 0; e < E; e++) {
      a += (te[e] - tm) * (Math.log(S[e * n * n + i]) - ym);
      b += (te[e] - tm) ** 2;
    }
    out[i] = Math.min(2500, Math.max(0, -b / a));
  }
  return out;
}`,
    py: R`import numpy as np

def solve(S, te, n):
    # S has the shape (echo, y, x)
    y = np.log(np.maximum(S, 1e-12))
    t = te - te.mean()
    slope = np.tensordot(t, y - y.mean(axis=0), axes=1) / (t ** 2).sum()
    with np.errstate(divide="ignore"):
        T2 = np.clip(-1 / slope, 0, 2500)
    return np.where(S[0] < 0.05 * S[0].max(), 0, T2)`,
    lab: function (IL, H) {
      return {
        input: () => { const n = 160, l = H.labels({ z: 1672, region: 'head', n, fov: 230, findings: ['tumour'] }), g = IL.gaussian(IL.rng(5)), te = Float32Array.from({ length: 8 }, (_, e) => 15 * (e + 1)), S = new Float32Array(8 * n * n), pd = IL.T.map(t => t.gas ? 0 : t.pd * (1 - (t.ff || 0))), T2 = IL.T.map(t => IL.mr.relax(t, 1.5).T2 || 1); for (let e = 0; e < 8; e++) for (let i = 0; i < n * n; i++) S[e * n * n + i] = Math.hypot((pd[l[i]] || 0) * Math.exp(-te[e] / T2[l[i]]) + .0025 * g(), .0025 * g()); return { S, te, n, lab_: l }; }, dims: { S: [8, 'n', 'n'], te: [8] }, out: ['n', 'n'], hide: ['lab_'],
        tests: (o, i, r) => [['wm', 'White matter'], ['gm', 'Grey matter']].map(([k, t]) => { const v = []; i.lab_.forEach((l, p) => { if (l === IL.id[k]) v.push(o[p]); }); v.sort((a, b) => a - b); const m = v[v.length >> 1], w = IL.mr.relax(IL.T[IL.id[k]], 1.5).T2; return [`${t}: about ${Math.round(w)} ms`, Math.abs(m - w) < w * .06, `yours ${m.toFixed(0)}`]; }).concat([H.alike('The whole map', o, r)]),
        view: (o, i, r) => ({ show: [{ a: i.S.slice(5 * i.n * i.n, 6 * i.n * i.n), w: i.n, h: i.n, cap: 'Echo 6' }, { a: o, w: i.n, h: i.n, cap: 'Yours', lo: 0, hi: 220, map: 'hot' }, { a: r, w: i.n, h: i.n, cap: 'Goal, 0 to 220 ms', lo: 0, hi: 220, map: 'hot' }] }),
      };
    },
  }, {
    id: 'das', name: 'Delay and sum', lv: 3, mach: 'Ultrasound', args: 'rf, nel, nt, fs, c, ex, xs, zs',
    task: 'Make an ultrasound picture from raw channels. A flat wave starts at t = 0 from the whole probe. For each point (x, z) compute when its echo reaches every element, read the channel at that moment and add up.',
    hint: 'Way there: z. Way back to element e: Math.hypot(x - ex[e], z). Time = (there + back) / c. Sample number = time * fs. Interpolate between two samples.',
    start: R`// rf: nel channels with nt samples each: rf[e * nt + s].  fs in MHz, c in mm/µs
// ex: position of each element (mm).  xs, zs: points of the picture (mm)
function solve({ rf, nel, nt, fs, c, ex, xs, zs }) {
  const out = new Float32Array(xs.length * zs.length);
  for (let j = 0; j < zs.length; j++) {
    for (let i = 0; i < xs.length; i++) {
      let sum = 0;
      for (let e = 0; e < nel; e++) {
        // TODO: time of flight, sample number, interpolated value
      }
      out[j * xs.length + i] = sum;
    }
  }
  return out;
}`,
    sol: R`function solve({ rf, nel, nt, fs, c, ex, xs, zs }) {
  const out = new Float32Array(xs.length * zs.length);
  for (let j = 0; j < zs.length; j++) {
    for (let i = 0; i < xs.length; i++) {
      let sum = 0;
      for (let e = 0; e < nel; e++) {
        const t = (zs[j] + Math.hypot(xs[i] - ex[e], zs[j])) / c * fs;
        const a = Math.floor(t), w = t - a;
        if (a < nt - 1) sum += rf[e * nt + a] * (1 - w) + rf[e * nt + a + 1] * w;
      }
      out[j * xs.length + i] = sum;
    }
  }
  return out;
}`,
    py: R`import numpy as np

def solve(rf, nel, nt, fs, c, ex, xs, zs):
    # rf has the shape (element, sample)
    z, x = np.meshgrid(zs, xs, indexing="ij")
    out = np.zeros_like(z)
    for channel, e in zip(rf, ex):
        t = (z + np.hypot(x - e, z)) / c * fs
        out += np.interp(t, np.arange(nt), channel, right=0)
    return out`,
    lab: function (IL, H) {
      return {
        input: () => { const nel = 48, fs = 20, c = 1.54, f0 = 5, nt = 1100, pitch = .3, ex = Float32Array.from({ length: nel }, (_, e) => (e - (nel - 1) / 2) * pitch), rf = new Float32Array(nel * nt), g = IL.gaussian(IL.rng(2)), P = [[0, 8, 1], [0, 16, 1], [0, 24, 1], [0, 32, 1], [-4, 20, 1], [4, 20, 1], [5, 28, 1]], r = IL.rng(9); for (let k = 0; k < 420; k++) { const x = (r() - .5) * 15, z = 3 + r() * 34; if (Math.hypot(x + 3, z - 29) < 3) continue; P.push([x, z, .13 * g()]); } for (const [x, z, a] of P) for (let e = 0; e < nel; e++) { const t = (z + Math.hypot(x - ex[e], z)) / c, s0 = Math.round(t * fs); for (let s = Math.max(0, s0 - 12); s <= Math.min(nt - 1, s0 + 12); s++) { const u = s / fs - t; rf[e * nt + s] += a * Math.exp(-((u / .16) ** 2)) * Math.cos(2 * Math.PI * f0 * u); } } for (let i = 0; i < rf.length; i++) rf[i] += .01 * g(); return { rf, nel, nt, fs, c, ex, xs: Float32Array.from({ length: 90 }, (_, i) => -7.6 + i * .17), zs: Float32Array.from({ length: 700 }, (_, j) => 3 + j * .05) }; }, dims: { rf: ['nel', 'nt'], ex: ['nel'] }, out: [700, 90],
        tests: (o, i, r) => [['There is an echo at x = 0, z = 16 mm', Math.max(...Array.from({ length: 13 }, (_, k) => Math.abs(o[(254 + k) * 90 + 45]))) > 12], H.alike('The whole picture', o, r)],
        view: (o, i, r) => { const env = a => { const w = 90, h = 700, q = new Float32Array(w * 140); let m = 1e-9; for (let y = 0; y < 140; y++) for (let x = 0; x < w; x++) { let v = 0; for (let k = 0; k < 5; k++) v = Math.max(v, Math.abs(a[(y * 5 + k) * w + x])); q[y * w + x] = v; if (v > m) m = v; } return q.map(v => 20 * Math.log10(v / m + 1e-5)); }; return { show: [{ a: i.rf, w: i.nt, h: i.nel, cap: 'Channels', lo: -.6, hi: .6, stretch: true }, { a: env(o), w: 90, h: 140, cap: 'Yours', lo: -45, hi: 0, ar: 15.3 / 35 }, { a: env(r), w: 90, h: 140, cap: 'Goal', lo: -45, hi: 0, ar: 15.3 / 35 }] }; },
      };
    },
  }, {
    id: 'kasai', name: 'Colour Doppler', lv: 3, mach: 'Ultrasound', args: 'I, Q, ns, np, prf, f0, c',
    task: 'For every point ns echoes were recorded, one after the other, as I and Q. Measure how far the phase turns from one echo to the next and return the speed in cm/s, positive towards the probe. This is the autocorrelation method of Kasai.',
    hint: 'Sum up a = I₁I₀ + Q₁Q₀ and b = Q₁I₀ - I₁Q₀ over all neighbouring pairs. Phase = Math.atan2(b, a). Speed = phase * c * prf / (4π f0), in m/s.',
    start: R`// I[k * np + i]: echo k of point i.  prf in Hz, f0 in Hz, c in m/s
function solve({ I, Q, ns, np, prf, f0, c }) {
  const out = new Float32Array(np);
  for (let i = 0; i < np; i++) {
    let a = 0, b = 0;
    // TODO: add up over the pairs k, k + 1
    const phase = Math.atan2(b, a);
    out[i] = 0;   // TODO: speed in cm/s
  }
  return out;
}`,
    sol: R`function solve({ I, Q, ns, np, prf, f0, c }) {
  const out = new Float32Array(np);
  for (let i = 0; i < np; i++) {
    let a = 0, b = 0;
    for (let k = 0; k < ns - 1; k++) {
      const i0 = I[k * np + i], q0 = Q[k * np + i];
      const i1 = I[(k + 1) * np + i], q1 = Q[(k + 1) * np + i];
      a += i1 * i0 + q1 * q0;
      b += q1 * i0 - i1 * q0;
    }
    const phase = Math.atan2(b, a);
    out[i] = phase * c * prf / (4 * Math.PI * f0) * 100;
  }
  return out;
}`,
    py: R`import numpy as np

def solve(I, Q, ns, np_, prf, f0, c):
    z = I + 1j * Q                                 # shape (echo, point)
    r = (z[1:] * np.conj(z[:-1])).sum(axis=0)
    return np.angle(r) * c * prf / (4 * np.pi * f0) * 100`,
    lab: function (IL, H) {
      return {
        input: () => { const w = 120, h = 90, np = w * h, ns = 10, prf = 4000, f0 = 5e6, c = 1540, I = new Float32Array(ns * np), Q = new Float32Array(ns * np), v = new Float32Array(np), g = IL.gaussian(IL.rng(4)), r = IL.rng(6); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.abs(y - 45 - 14 * Math.sin(x / 34)) / 13, p = y * w + x; v[p] = d < 1 ? 26 * (1 - d * d) * Math.cos(x / 34) : 0; const a0 = r() * 6.283, A = d < 1 ? 1 : .9, dp = 4 * Math.PI * f0 * v[p] / 100 / c / prf; for (let k = 0; k < ns; k++) { I[k * np + p] = A * Math.cos(a0 + dp * k) + .22 * g(); Q[k * np + p] = A * Math.sin(a0 + dp * k) + .22 * g(); } } return { I, Q, ns, np, prf, f0, c, v_: v, w_: w, h_: h }; }, dims: { I: ['ns', 'np'], Q: ['ns', 'np'] }, out: ['np'], hide: ['v_', 'w_', 'h_'], rename: { np: 'np_' },
        tests: (o, i, r) => { let e = 0; o.forEach((q, k) => { e += (q - i.v_[k]) ** 2; }); e = Math.sqrt(e / o.length); return [['Average error below 1.5 cm/s', e < 1.5, `yours ${e.toFixed(2)}`], H.same('Every point is right', o, r, .02)]; },
        view: (o, i, r) => ({ show: [{ a: o, w: i.w_, h: i.h_, cap: 'Yours', lo: -30, hi: 30, map: 'flow' }, { a: r, w: i.w_, h: i.h_, cap: 'Goal, -30 to 30 cm/s', lo: -30, hi: 30, map: 'flow' }] }),
      };
    },
  }, {
    id: 'dice', name: 'How good is a segmentation?', lv: 2, mach: 'AI', args: 'a, b, nx, ny, mm', multi: ['dice', 'hd'],
    task: 'Two outlines of the same tumour: a by an expert, b by an algorithm. Return the Dice overlap and the Hausdorff distance in mm: the largest distance from a border pixel of one mask to the nearest border pixel of the other.',
    hint: 'Dice = 2 * |a and b| / (|a| + |b|). A border pixel is set and has at least one empty neighbour above, below, left or right. Two loops over the borders are fast enough.',
    start: R`// a, b: 1 inside the mask, 0 outside, index y * nx + x.  mm: size of a pixel
function solve({ a, b, nx, ny, mm }) {
  let both = 0, na = 0, nb = 0;
  // TODO: count
  const dice = 0;
  const border = m => {
    const list = [];
    // TODO: collect [x, y] of every border pixel
    return list;
  };
  const hd = 0;   // TODO
  return { dice, hd };
}`,
    sol: R`function solve({ a, b, nx, ny, mm }) {
  let both = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    na += a[i]; nb += b[i]; both += a[i] * b[i];
  }
  const dice = 2 * both / (na + nb);
  const border = m => {
    const list = [];
    for (let y = 1; y < ny - 1; y++) {
      for (let x = 1; x < nx - 1; x++) {
        const p = y * nx + x;
        if (m[p] && !(m[p - 1] && m[p + 1] && m[p - nx] && m[p + nx])) list.push([x, y]);
      }
    }
    return list;
  };
  const far = (A, B) => Math.max(...A.map(p =>
    Math.min(...B.map(q => Math.hypot(p[0] - q[0], p[1] - q[1])))));
  const A = border(a), B = border(b);
  const hd = Math.max(far(A, B), far(B, A)) * mm;
  return { dice, hd };
}`,
    py: R`import numpy as np
from scipy.ndimage import binary_erosion
from scipy.spatial import cKDTree

def solve(a, b, nx, ny, mm):
    a, b = a.astype(bool), b.astype(bool)
    dice = 2 * (a & b).sum() / (a.sum() + b.sum())
    A = np.argwhere(a & ~binary_erosion(a))
    B = np.argwhere(b & ~binary_erosion(b))
    hd = max(cKDTree(A).query(B)[0].max(), cKDTree(B).query(A)[0].max()) * mm
    return {"dice": dice, "hd": hd}`,
    lab: function (IL, H) {
      return {
        input: () => { const nx = 128, ny = 128, a = new Uint8Array(nx * ny), b = new Uint8Array(nx * ny); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const t = Math.atan2(y - 64, x - 60), d = Math.hypot(x - 60, y - 64), q = Math.hypot(x - 63, y - 62); a[y * nx + x] = d < 27 + 4 * Math.sin(3 * t) + 2 * Math.sin(5 * t + 1) ? 1 : 0; b[y * nx + x] = q < 26 + 3 * Math.sin(3 * t + .3) || Math.hypot(x - 96, y - 74) < 4 ? 1 : 0; } return { a, b, nx, ny, mm: .7 }; }, dims: { a: ['ny', 'nx'], b: ['ny', 'nx'] }, out: null,
        tests: (o, i, r) => [[`Dice is ${r.dice.toFixed(3)}`, Math.abs(o.dice - r.dice) < .002, `yours ${(+o.dice).toFixed(3)}`], [`Hausdorff distance is ${r.hd.toFixed(1)} mm`, Math.abs(o.hd - r.hd) < .75, `yours ${(+o.hd).toFixed(1)}`]],
        view: (o, i) => ({ show: [{ a: i.a, w: i.nx, h: i.ny, cap: 'Expert (a)', lo: 0, hi: 1 }, { a: i.b, w: i.nx, h: i.ny, cap: 'Algorithm (b)', lo: 0, hi: 1 }, { a: Float32Array.from(i.a, (v, k) => v - i.b[k]), w: i.nx, h: i.ny, cap: 'Difference', lo: -1, hi: 1 }] }),
      };
    },
  }, {
    id: 'blob', name: 'Measure the largest lesion', lv: 2, mach: 'AI', args: 'mask, nx, ny, mm', multi: ['area', 'count'],
    task: 'A network marked pixels. Group those that touch (above, below, left, right). Return how many groups there are and the area of the largest one in mm².',
    hint: 'Walk over all pixels. When you find a marked one that nobody has visited, start a new group: put it on a stack, take one off, add its unvisited neighbours, until the stack is empty.',
    start: R`// mask: 1 or 0, index y * nx + x.  mm: size of a pixel
function solve({ mask, nx, ny, mm }) {
  const seen = new Uint8Array(mask.length);
  let count = 0, largest = 0;
  for (let p = 0; p < mask.length; p++) {
    if (!mask[p] || seen[p]) continue;
    count++;
    let size = 1;
    seen[p] = 1;
    // TODO: visit all pixels connected to p and count them in size
    largest = Math.max(largest, size);
  }
  return { area: largest * mm * mm, count };
}`,
    sol: R`function solve({ mask, nx, ny, mm }) {
  const seen = new Uint8Array(mask.length);
  let count = 0, largest = 0;
  for (let p = 0; p < mask.length; p++) {
    if (!mask[p] || seen[p]) continue;
    count++;
    let size = 0;
    const stack = [p];
    seen[p] = 1;
    while (stack.length) {
      const q = stack.pop(), x = q % nx, y = (q - x) / nx;
      size++;
      const near = [x > 0 ? q - 1 : -1, x < nx - 1 ? q + 1 : -1, y > 0 ? q - nx : -1, y < ny - 1 ? q + nx : -1];
      for (const r of near) {
        if (r >= 0 && mask[r] && !seen[r]) { seen[r] = 1; stack.push(r); }
      }
    }
    largest = Math.max(largest, size);
  }
  return { area: largest * mm * mm, count };
}`,
    py: R`import numpy as np
from scipy.ndimage import label

def solve(mask, nx, ny, mm):
    groups, count = label(mask)                   # neighbours: up, down, left, right
    sizes = np.bincount(groups.ravel())[1:]       # drop the background
    return {"area": sizes.max() * mm * mm, "count": count}`,
    lab: function (IL, H) {
      return {
        input: () => { const nx = 128, ny = 128, r = IL.rng(12), m = new Uint8Array(nx * ny), B = [[40, 50, 15], [90, 36, 9], [86, 92, 12], [30, 100, 6]]; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let v = 0; for (const [a, b, q] of B) if (Math.hypot(x - a, y - b) < q + 2.5 * Math.sin(4 * Math.atan2(y - b, x - a) + a)) v = 1; m[y * nx + x] = v ? (r() < .985 ? 1 : 0) : r() < .012 ? 1 : 0; } return { mask: m, nx, ny, mm: .8 }; }, dims: { mask: ['ny', 'nx'] }, out: null,
        tests: (o, i, r) => [[`${r.count} groups`, o.count === r.count, `yours ${o.count}`], [`Largest: ${r.area.toFixed(1)} mm²`, Math.abs(o.area - r.area) < .01, `yours ${(+o.area).toFixed(1)}`]],
        view: (o, i) => ({ show: [{ a: i.mask, w: i.nx, h: i.ny, cap: 'Mask', lo: 0, hi: 1 }] }),
      };
    },
  }, {
    id: 'tags', name: 'Read a DICOM element', lv: 2, mach: 'Software', args: 'bytes, group, element',
    task: 'Find one element in a DICOM file and return its value as text. The file is written with explicit types, little endian. Start at byte 132. Every element has: group (2 bytes), element (2), type (2 letters), length, value.',
    hint: 'For the types OB OW OF SQ UT UN UC UR the length is a 4-byte number at offset 8 and the value starts at 12. For all others it is a 2-byte number at offset 6 and the value starts at 8. Type US is a 2-byte number, everything else here is text.',
    start: R`// bytes: Uint8Array of the whole file.  group, element: for example 0x0028, 0x0010
function solve({ bytes, group, element }) {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const long = ['OB', 'OW', 'OF', 'SQ', 'UT', 'UN', 'UC', 'UR'];
  let p = 132;                       // 128 empty bytes and the letters DICM
  while (p < bytes.length) {
    const g = d.getUint16(p, true), e = d.getUint16(p + 2, true);
    const vr = String.fromCharCode(bytes[p + 4], bytes[p + 5]);
    // TODO: read the length, find the start of the value
    // TODO: if this is the element, return its value as text
    // TODO: otherwise jump to the next one
    break;
  }
  return '';
}`,
    sol: R`function solve({ bytes, group, element }) {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const long = ['OB', 'OW', 'OF', 'SQ', 'UT', 'UN', 'UC', 'UR'];
  let p = 132;
  while (p < bytes.length) {
    const g = d.getUint16(p, true), e = d.getUint16(p + 2, true);
    const vr = String.fromCharCode(bytes[p + 4], bytes[p + 5]);
    const is = long.includes(vr);
    const len = is ? d.getUint32(p + 8, true) : d.getUint16(p + 6, true);
    const v = p + (is ? 12 : 8);
    if (g === group && e === element) {
      if (vr === 'US') return String(d.getUint16(v, true));
      return new TextDecoder().decode(bytes.subarray(v, v + len)).replace(/[\0 ]+$/, '');
    }
    p = v + len;
  }
  return '';
}`,
    py: R`import struct

def solve(bytes, group, element):
    raw = bytes.tobytes()
    p = 132
    while p < len(raw):
        g, e = struct.unpack_from("<HH", raw, p)
        vr = raw[p + 4:p + 6].decode()
        if vr in ("OB", "OW", "OF", "SQ", "UT", "UN", "UC", "UR"):
            n, v = struct.unpack_from("<I", raw, p + 8)[0], p + 12
        else:
            n, v = struct.unpack_from("<H", raw, p + 6)[0], p + 8
        if (g, e) == (group, element):
            if vr == "US":
                return str(struct.unpack_from("<H", raw, v)[0])
            return raw[v:v + n].decode().rstrip("\0 ")
        p = v + n
    return ""
# In real life: pydicom.dcmread(path).Rows`,
    lab: function (IL, H) {
      const Q = [[0x28, 0x10, 'Rows'], [0x28, 0x11, 'Columns'], [0x28, 0x1052, 'Rescale intercept'], [0x10, 0x10, 'Patient name'], [0x20, 0x32, 'Position']];
      return {
        input: () => { const D = IL.dicom; return { bytes: D.image({ mod: 'CT', img: new Float32Array(96 * 128), rows: 96, cols: 128, spacing: [1.5, 1.5], pos: [-96, -72, 1120.5], row: [1, 0, 0], col: [0, 1, 0], slope: 1, inter: -1024, wc: 40, ww: 400, series: '2.25.11', study: '2.25.12', frame: '2.25.13', inst: '2.25.14', date: new Date(2026, 11, 23) }), group: 0x28, element: 0x10 }; }, dims: {}, out: null, text: true,
        run: (f, i) => Q.map(q => f({ bytes: i.bytes, group: q[0], element: q[1] })),
        tests: (o, i, r) => Q.map((q, k) => [`${q[2]}: ${r[k]}`, String(o[k]) === r[k], `yours "${o[k]}"`]), view: () => ({}),
      };
    },
  }, {
    id: 'render', name: 'Volume rendering', lv: 3, mach: 'CT', args: 'vol, nx, ny, nz', prep: 'volume',
    task: 'Send a ray from front to back through every column and collect light: each voxel adds its shade, weighted by its opacity and by what still shines through. Opacity: 0 below 150 HU, rising to 0.3 at 550 HU. Shade: how strongly the surface faces the viewer.',
    hint: 'Keep T, the light that still gets through, starting at 1. Per voxel: a = opacity, sum += T * a * shade, T *= 1 - a. Stop when T < 0.01. Shade = 0.25 + 0.75 * |gy| / length of the gradient, with gy = v(y + 1) - v(y - 1) and the same for x and z.',
    start: R`// vol[(z * ny + y) * nx + x], front is y = 0, head is z = nz - 1
function solve({ vol, nx, ny, nz }) {
  const out = new Float32Array(nx * nz), sy = nx, sz = nx * ny;
  for (let z = 1; z < nz - 1; z++) {
    for (let x = 1; x < nx - 1; x++) {
      let T = 1, sum = 0;
      for (let y = 1; y < ny - 1 && T > 0.01; y++) {
        const p = z * sz + y * sy + x, v = vol[p];
        if (v < 150) continue;
        // TODO: opacity a, gradient, shade
        // TODO: add to sum, reduce T
      }
      out[(nz - 1 - z) * nx + x] = sum;
    }
  }
  return out;
}`,
    sol: R`function solve({ vol, nx, ny, nz }) {
  const out = new Float32Array(nx * nz), sy = nx, sz = nx * ny;
  for (let z = 1; z < nz - 1; z++) {
    for (let x = 1; x < nx - 1; x++) {
      let T = 1, sum = 0;
      for (let y = 1; y < ny - 1 && T > 0.01; y++) {
        const p = z * sz + y * sy + x, v = vol[p];
        if (v < 150) continue;
        const a = Math.min(0.3, (v - 150) / 400 * 0.3);
        const gx = vol[p + 1] - vol[p - 1];
        const gy = vol[p + sy] - vol[p - sy];
        const gz = vol[p + sz] - vol[p - sz];
        const shade = 0.25 + 0.75 * Math.abs(gy) / (Math.hypot(gx, gy, gz) + 1e-6);
        sum += T * a * shade;
        T *= 1 - a;
      }
      out[(nz - 1 - z) * nx + x] = sum;
    }
  }
  return out;
}`,
    py: R`import numpy as np

def solve(vol, nx, ny, nz):
    v = vol.astype(np.float32)                    # shape (z, y, x)
    a = np.clip((v - 150) / 400 * 0.3, 0, 0.3)
    g = np.zeros((3,) + v.shape, np.float32)
    c = slice(1, -1)
    g[0][c] = v[2:] - v[:-2]
    g[1][:, c] = v[:, 2:] - v[:, :-2]
    g[2][:, :, c] = v[:, :, 2:] - v[:, :, :-2]
    shade = 0.25 + 0.75 * np.abs(g[1]) / (np.sqrt((g ** 2).sum(axis=0)) + 1e-6)
    a[:, [0, -1]] = 0
    T = np.cumprod(1 - a, axis=1)
    before = np.concatenate([np.ones_like(T[:, :1]), T[:, :-1]], axis=1)
    out = (before * (before > 0.01) * a * shade).sum(axis=1)
    out[[0, -1]] = 0
    out[:, [0, -1]] = 0
    return out[::-1]`,
    lab: function (IL, H) {
      return {
        input: x => ({ vol: x.vol, nx: x.nx, ny: x.ny, nz: x.nz }), dims: { vol: ['nz', 'ny', 'nx'] }, out: ['nz', 'nx'],
        tests: (o, i, r) => [['Something is visible', o.some(v => v > .3)], H.alike('The right picture', o, r)],
        view: (o, i, r) => ({ show: [{ a: o, w: i.nx, h: i.nz, cap: 'Yours', lo: 0, hi: .95 }, { a: r, w: i.nx, h: i.nz, cap: 'Goal', lo: 0, hi: .95 }] }),
      };
    },
  }, {
    id: 'wilson', name: 'Sensitivity with its uncertainty', lv: 1, mach: 'AI', args: 'tp, fn', list: true,
    task: 'An algorithm finds 46 of 50 bleeds: sensitivity 92 %. How sure is that? Return the lower and the upper end of the 95 % interval after Wilson. Regulators look at the lower end.',
    hint: 'n = tp + fn, p = tp / n, z = 1.96. Centre = (p + z² / 2n) / (1 + z² / n). Half width = z / (1 + z² / n) * sqrt(p (1 - p) / n + z² / 4n²).',
    start: R`function solve({ tp, fn }) {
  const n = tp + fn, p = tp / n, z = 1.96;
  // TODO: Wilson interval
  return [p, p];
}`,
    sol: R`function solve({ tp, fn }) {
  const n = tp + fn, p = tp / n, z = 1.96;
  const k = 1 + z * z / n;
  const centre = (p + z * z / (2 * n)) / k;
  const half = z / k * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
  return [centre - half, centre + half];
}`,
    py: R`from math import sqrt

def solve(tp, fn):
    n, z = tp + fn, 1.96
    p, k = tp / n, 1 + z * z / n
    centre = (p + z * z / (2 * n)) / k
    half = z / k * sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return [centre - half, centre + half]`,
    lab: function (IL, H) {
      const Q = [[46, 4], [92, 8], [460, 40], [50, 0]];
      return {
        input: () => ({ tp: 46, fn: 4 }), dims: {}, out: null, run: (f, i) => Q.map(([tp, fn]) => f({ tp, fn })),
        tests: (o, i, r) => Q.map((q, k) => [`${q[0]} of ${q[0] + q[1]}: ${(100 * r[k][0]).toFixed(1)} to ${(100 * r[k][1]).toFixed(1)} %`, Math.abs(o[k][0] - r[k][0]) < 1e-3 && Math.abs(o[k][1] - r[k][1]) < 1e-3, `yours ${(100 * o[k][0]).toFixed(1)} to ${(100 * o[k][1]).toFixed(1)}`]),
        view: (o, i, r) => ({ plot: [{ cap: 'Lower end of the interval for 92 % found, against the number of cases', series: [{ name: 'Goal', y: Float32Array.from({ length: 96 }, (_, k) => { const n = 20 + k * 10, z = 1.96, p = .92, q = 1 + z * z / n; return 100 * ((p + z * z / (2 * n)) / q - z / q * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))); }), x0: 20, dx: 10 }] }] }),
      };
    },
  }, {
    id: 'logistic', name: 'Teach a classifier', lv: 3, mach: 'AI', args: 'x1, x2, y, steps, rate', list: true,
    task: 'Two numbers per nodule: density and size, both scaled. y is 1 for malignant. Learn three weights so that p = 1 / (1 + exp(-(w1 x1 + w2 x2 + b))) fits. Start at zero and go downhill for the given number of steps.',
    hint: 'The gradient of the mean cross-entropy is mean((p - y) * x1) for w1, mean((p - y) * x2) for w2 and mean(p - y) for b. Subtract rate times the gradient.',
    start: R`function solve({ x1, x2, y, steps, rate }) {
  let w1 = 0, w2 = 0, b = 0;
  const n = y.length;
  for (let s = 0; s < steps; s++) {
    let g1 = 0, g2 = 0, gb = 0;
    for (let i = 0; i < n; i++) {
      const p = 1 / (1 + Math.exp(-(w1 * x1[i] + w2 * x2[i] + b)));
      // TODO: add this nodule to the three gradients
    }
    // TODO: one step downhill
  }
  return [w1, w2, b];
}`,
    sol: R`function solve({ x1, x2, y, steps, rate }) {
  let w1 = 0, w2 = 0, b = 0;
  const n = y.length;
  for (let s = 0; s < steps; s++) {
    let g1 = 0, g2 = 0, gb = 0;
    for (let i = 0; i < n; i++) {
      const p = 1 / (1 + Math.exp(-(w1 * x1[i] + w2 * x2[i] + b)));
      g1 += (p - y[i]) * x1[i] / n;
      g2 += (p - y[i]) * x2[i] / n;
      gb += (p - y[i]) / n;
    }
    w1 -= rate * g1; w2 -= rate * g2; b -= rate * gb;
  }
  return [w1, w2, b];
}`,
    py: R`import numpy as np

def solve(x1, x2, y, steps, rate):
    X = np.column_stack([x1, x2, np.ones_like(x1)])
    w = np.zeros(3)
    for _ in range(steps):
        p = 1 / (1 + np.exp(-X @ w))
        w -= rate * X.T @ (p - y) / len(y)
    return list(w)`,
    lab: function (IL, H) {
      return {
        input: () => { const n = 240, g = IL.gaussian(IL.rng(21)), x1 = new Float32Array(n), x2 = new Float32Array(n), y = new Float32Array(n); for (let i = 0; i < n; i++) { y[i] = i % 2; x1[i] = (y[i] ? .75 : -.75) + .9 * g(); x2[i] = (y[i] ? .55 : -.55) + .8 * g(); } return { x1, x2, y, steps: 400, rate: .5 }; }, dims: { x1: [240], x2: [240], y: [240] }, out: null,
        tests: (o, i, r) => { const acc = w => { let k = 0; i.y.forEach((v, q) => { if ((w[0] * i.x1[q] + w[1] * i.x2[q] + w[2] > 0) === !!v) k++; }); return k / i.y.length; }; return [[`Right in at least ${(100 * acc(r) - 2).toFixed(0)} % of nodules`, acc(o) >= acc(r) - .02 && Math.hypot(o[0], o[1]) > 0, `yours ${(100 * acc(o)).toFixed(0)} %`], ['The weights are right', o.every((v, k) => Math.abs(v - r[k]) < .02), o.map(v => (+v).toFixed(2)).join(', ')]]; },
        view: (o, i, r) => { const n = 150, m = w => { const a = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) a[y * n + x] = .15 + .5 / (1 + Math.exp(-(w[0] * (x / n * 6 - 3) + w[1] * (3 - y / n * 6) + w[2]))); i.y.forEach((v, k) => { const X = Math.round((i.x1[k] + 3) / 6 * n), Y = Math.round((3 - i.x2[k]) / 6 * n); for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) if (X + c >= 0 && X + c < n && Y + b >= 0 && Y + b < n) a[(Y + b) * n + X + c] = v ? 1 : 0; }); return a; }; return { show: [{ a: m(o), w: n, h: n, cap: 'Yours', lo: 0, hi: 1 }, { a: m(r), w: n, h: n, cap: 'Goal: white dots malignant', lo: 0, hi: 1 }] }; },
      };
    },
  }, {
    id: 'free', name: 'Free play', lv: 0, mach: 'All', args: '',
    task: 'No task, no tests. All physics of this app can be called from here. Try print(), show(picture, width, height, title, low, high) and plot(numbers, title).',
    hint: 'print(Object.keys(IL)) lists all parts. print(Object.keys(IL.mr)) lists the functions of the MR part.',
    start: R`// The beam of an X-ray tube
const beam = IL.xray.beam({ kVp: 80, filter: { Al: 2.5 } });
print('Mean energy', beam.mean.toFixed(1), 'keV');
print('Half-value layer', beam.hvl.toFixed(2), 'mm aluminium');
plot(beam.N, 'Spectrum at 80 kVp');

// A slice of the patient: one tissue number per pixel, 256 x 256
const lab = slice(1120);
const hu = Float32Array.from(lab, l => IL.huAt(IL.T[l], 70));
show(hu, 256, 256, 'CT numbers', -160, 240);

// The same slice in MRI
const t = IL.mr.table({ seq: 'SE', TR: 500, TE: 12, B0: 1.5 });
show(Float32Array.from(lab, l => Math.abs(t.W[l] + t.F[l])), 256, 256, 'T1-weighted');

function solve() {}`,
    lab: function () { return { input: () => ({}), dims: {}, out: null, tests: () => [], view: () => ({}) }; },
  });
})();
