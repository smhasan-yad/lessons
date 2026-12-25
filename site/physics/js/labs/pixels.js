// The digital picture: matrix and grey levels, compression, matching and overlay, filters and their frequencies, sending and encryption.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig, h } = App, { clamp, pic, patient } = IL, N = 512, max = a => { let m = 0; for (const v of a) if (v > m) m = v; return m; };
  let dye = null; const portal = () => dye || (dye = IL.kin.labels(App.sim.kinetics({ ml: 100, conc: 350, rate: 4, weight: 75, co: 6.2, end: 120 }), 72)), grid = (z, fov, cx, cy, n) => { const d = fov / n; return { o: [cx - fov / 2 + d / 2, cy - fov / 2 + d / 2, z], u: [d, 0, 0], v: [0, d, 0], w: [0, 0, 1], nx: n, ny: n, nz: 1 }; };
  // the three pictures of the modes grid, press and filter: a: whole numbers as in the file
  const SRC = {
    ct: { n: 'CT slice', what: 'Metastasis in the liver, portal phase', u: 'HU', lo: -1024, hi: 3071, at: [-100, -12], fov: 360, cx: 0, cy: 0, raw: 'CT, abdomen', by: [0, 48], async get(c) { const r = await c.run('jobs.quick', { g: grid(1150, 360, 0, 0, N), opts: { findings: ['metastases'], region: 'all' }, kinds: ['ct'], conc: portal(), sd: 34 }); return { a: r.ct.map(v => clamp(Math.round(v), -1024, 3071)), wc: 90, ww: 300 }; } },
    mr: { n: 'MR slice', what: 'White matter spots, FLAIR', u: '', lo: 0, hi: 4095, at: [-15, 18], fov: 240, cx: 0, cy: 4, raw: 'MRI', by: [-19, 0], async get(c) { const r = await c.run('jobs.quick', { g: grid(1692, 240, 0, 4, N), opts: { findings: ['plaques'], region: 'head' }, kinds: ['mr'], mr: { ...App.MRP.flair, B0: 1.5, flow: 'void' } }), k = 3900 / max(r.mr); return { a: r.mr.map(v => Math.round(v * k)), ...(w => ({ wc: w.wc, ww: w.ww }))(App.sim.mrWindow(r.mr.map(v => v * k), .985)) }; } },
    cxr: { n: 'Chest film', what: 'Small nodule in the right lung', u: '', lo: 0, hi: 4095, fov: 430, raw: 'Radiograph', by: [2, 30], async get(c) { const r = await App.sim.film(c, { exam: 'chestpa', find: ['nodule'], w: N }), f = patient.FINDINGS.find(q => q.key === 'nodule'), [u, v] = r.P.project(f.at); return { a: Float32Array.from(r.img, q => clamp(Math.round(q * 4095), 0, 4095)), wc: 2048, ww: 4096, spot: [u * N, v * N] }; } },
  };
  const HOW = { none: 'As it is', free: 'Without loss', jpeg: 'JPEG', wave: 'JPEG 2000' }, FK = { none: 'None', smooth: 'Smooth', sharp: 'Sharpen', edge: 'Edges', median: 'Median', gamma: 'Grey curve' };
  // pairs for matching, all 256 x 256
  const PAIR = {
    ctmr: { n: 'CT and MRI', fov: 250, a: 'CT', b: 'MRI, T2', ra: [-60, 160], wc: 35, ww: 90, map: 'hot', lead: 'mi', say: 'Bone is white on CT and black on MRI. Only the joint histogram sees that both belong together.' },
    ctpet: { n: 'CT and PET', fov: 430, a: 'CT', b: 'FDG', ra: [-1000, 300], wc: -200, ww: 1300, map: 'hot', lead: 'mi', say: 'PET shows few borders. Skin and lungs help, the hot spot itself does not.' },
    t1t2: { n: 'T1 and T2', fov: 250, a: 'T1', b: 'T2', map: 'hot', lead: 'mi', say: 'The same water is dark on one picture and white on the other.' },
    old: { n: 'New CT and old CT', fov: 330, a: 'New CT', b: 'CT of last year', ra: [-1000, 300], wc: -500, ww: 1500, map: 'hot', lead: 'ssd', say: 'Same machine, same greys: here a plain difference works, and it shows what is new.' },
  };
  const EX = { cxr: ['Chest film, two views', 30, 2], cth: ['CT of the head', 105, 200], ctb: ['CT, neck to pelvis, thin', 790, 1500], mrb: ['MRI of the brain', 260, 900], dbt: ['Mammography with tomosynthesis', 2900, 210], us: ['Ultrasound with clips', 300, 600] };
  const LINE = [['Hospital network', 1000], ['Between hospitals', 200], ['Fibre at home', 50], ['Phone mast nearby', 20], ['Weak signal', 3]];
  const ADV = Object.fromEntries(pic.ADVICE.map(r => [r[0], r.slice(1)])), size = b => b >= 1e9 ? fmt(b / 1e9, 2) + ' GB' : b >= 1e6 ? fmt(b / 1e6, b < 1e7 ? 1 : 0) + ' MB' : fmt(b / 1e3) + ' KB', time = s => s < 1 ? fmt(s * 1000) + ' ms' : s < 100 ? fmt(s, s < 10 ? 1 : 0) + ' s' : s < 5400 ? fmt(s / 60, s < 600 ? 1 : 0) + ' min' : fmt(s / 3600, 1) + ' h';

  App.station({
    id: 'pixels', title: 'The digital picture', nav: 'Pixels, files, overlays', find: 'pixel voxel matrix bit depth grey levels dynamic range compression lossless lossy JPEG JPEG 2000 wavelet registration fusion overlay colour map mutual information filter smoothing sharpening edge enhancement Nyquist sampling frequency Fourier teleradiology encryption TLS AES VPN file size bandwidth gamma lookup table median',
    lede: 'A picture is a table of numbers. Make it coarse, squeeze it, lay it over another one, filter it, and send it through a line that somebody listens to.',
    state: { mode: 'grid', src: 'ct', n: 512, bits: 12, fit: false, how: 'jpeg', ratio: 10, gain: 10, close: true, pair: 'ctmr', dx: 0, dy: 0, rot: 0, seed: 1, view: 'blend', mix: .5, by: 'mi', fk: 'smooth', s: 1.5, k: 1.5, gam: 1.6, exam: 'cth', line: 2, sq: 'free', lock: 'none', go: 1 },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1fr "a c" 1fr / minmax(0,1.35fr) minmax(0,1fr)'); const is = (...m) => m.includes(S.mode), when = (...m) => s => m.includes(s.mode);
      const fa = c.film('a', { cap: 'Picture', onPick: drag, fmt: v => tell(v) }), fb = c.film('b', { cap: 'Detail', window: false, fmt: v => tellB(v) }), ch = c.chart('c', { cap: 'Numbers', onPick: (x, y) => { if (is('send')) S.line = clamp(Math.round(x), 0, 4); if (is('press') && S.how in { jpeg: 1, wave: 1 }) S.ratio = clamp(Math.round(x), 3, 60); } });
      let P = null, from = '', R = null, crv = {}, two = null, L = null, hold = null, play = null, clock = 0, two0 = null, now0 = null; const raw = {}, box = () => { const k = P.spot, q = 22 * 8, x = clamp(Math.round((k[0] - q / 2) / 8) * 8, 0, N - q), y = clamp(Math.round((k[1] - q / 2) / 8) * 8, 0, N - q); return [x, y, q]; };
      const cut = (a, [x, y, q]) => { const o = new Float32Array(q * q); for (let j = 0; j < q; j++) o.set(a.subarray((y + j) * N + x, (y + j) * N + x + q), j * q); return o; };
      const tell = v => is('press', 'grid', 'filter') && P ? fmt(v) + (P.u ? ' ' + P.u : ' of 4,095') : is('match') ? fmt(v, two && two.dec || 0) : '', tellB = v => is('press') ? sig(v / S.gain, 2) + (P && P.u ? ' ' + P.u : '') + ' wrong' : is('grid') && P ? fmt(v) + (P.u ? ' ' + P.u : '') : '';
      async function load() { const k = S.src, q = SRC[k]; if (!raw[k]) { fa.busy(.2); const r = await q.get(c); if (!c.alive) return; const mm = q.fov / N; raw[k] = { ...q, ...r, mm, spot: r.spot || [(q.at[0] - q.cx + q.fov / 2) / mm, (q.at[1] - q.cy + q.fov / 2) / mm] }; fa.busy(null); } P = raw[k]; from = k; }

      // ---------- matrix and bits ----------
      function showGrid() {
        const lo = S.fit ? P.wc - P.ww / 2 : P.lo, hi = S.fit ? P.wc + P.ww / 2 : P.hi, a = S.bits >= 12 && !S.fit && S.n === N ? P.a : pic.steps(pic.coarse(P.a, N, N, S.n), lo, hi, S.bits), b = box(), row = Math.round(P.spot[1]); fa.set({ a, w: N, h: N, mm: P.mm, wc: P.wc, ww: P.ww, unit: P.u, key: 'g' + S.src, sharp: S.n < N }); fa.caption(P.n, `${S.n} × ${S.n} pixels, ${fmt(2 ** S.bits)} grey levels`); fa.marks([{ line: [[b[0], b[1]], [b[0] + b[2], b[1]], [b[0] + b[2], b[1] + b[2]], [b[0], b[1] + b[2]]], closed: true, width: 1.3, exact: true }]);
        fb.set({ a: cut(a, b), w: b[2], h: b[2], mm: P.mm, wc: P.wc, ww: P.ww, win: false, map: 'grey', sharp: true, key: 'gb' + S.src }); fb.caption('Close-up', P.what); fb.marks([{ line: [[0, row - b[1]], [b[2], row - b[1]]], width: 1.2, exact: true }]);
        const A = [], B = []; for (let i = b[0]; i < b[0] + b[2]; i++) { const x = (i - b[0]) * P.mm; A.push([x, P.a[row * N + i]]); B.push([x, a[row * N + i]], [x + P.mm * .98, a[row * N + i]]); } const y0 = P.wc - P.ww / 2, y1 = P.wc + P.ww / 2; ch.caption('Along the yellow line', 'measured, and as stored'); ch.set({ x: { label: 'mm', min: 0, max: b[2] * P.mm, name: 'Place', unit: 'mm' }, y: { label: P.u || 'grey value', min: y0, max: y1 }, series: [{ name: 'Measured', color: 'var(--mute)', pts: A.map(p => [p[0], clamp(p[1], y0, y1)]), width: 1 }, { name: 'Stored', color: 'var(--wax)', pts: B.map(p => [p[0], clamp(p[1], y0, y1)]), width: 1.8 }] });
      }

      // ---------- compression ----------
      const press = c.live(async (draft, stale) => { const k = S.src; await load(); if (!c.alive || stale() && draft || !is('press')) return; const q = P, lossy = S.how === 'jpeg' || S.how === 'wave'; const r = S.how === 'none' ? { img: q.a, bytes: N * N * 2, ratio: 1, rms: 0, max: 0 } : await c.run('pic.press', { a: q.a, w: N, h: N, how: S.how, ratio: S.ratio, lo: q.lo, hi: q.hi, stored: 16 }, { pri: 3 }); if (!c.alive || stale() && draft || k !== S.src) return; R = { ...r, lossy }; if (!crv[k] && !draft) { crv[k] = 1; c.run('pic.curve', { a: q.a, w: N, h: N, lo: q.lo, hi: q.hi, stored: 16, at: [3, 4, 5, 7, 10, 15, 22, 32, 45, 60] }).then(v => { if (!c.alive) return; crv[k] = v; if (is('press')) showPress(); }); } showPress(); });
      function showPress() {
        if (!R) return; const b = box(), z = S.close, w = z ? b[2] : N, f = a => z ? cut(a, b) : a, d = new Float32Array(N * N); for (let i = 0; i < d.length; i++) d[i] = (R.img[i] - P.a[i]) * S.gain; fa.set({ a: f(R.img), w, h: w, mm: P.mm, wc: P.wc, ww: P.ww, unit: P.u, key: 'p' + S.src, sharp: false }); fa.caption(HOW[S.how] + (R.lossy ? `, ${sig(R.ratio, 2)} : 1` : R.ratio > 1 ? `, ${fmt(R.ratio, 1)} : 1` : ''), z ? P.what : P.n); fa.marks([]);
        fb.set({ a: f(d), w, h: w, mm: P.mm, wc: 0, ww: P.ww, win: false, map: 'diff', key: 'pb' + S.src }); fb.caption('What was lost', `difference × ${S.gain}`); fb.marks([]);
        const C = crv[S.src], adv = ADV[P.raw] || [], top = Array.isArray(C) ? Math.max(C[0][9][1], C[1][9][1]) * 1.08 : Math.max(1, R.rms * 1.6); ch.caption('Price of squeezing', 'mean error against ratio. Click to choose'); ch.set({ x: { label: 'ratio', min: 3, max: 60, log: true, ticks: [3, 5, 10, 20, 40, 60], name: 'Ratio', fmt: v => sig(v, 2) + ' : 1' }, y: { label: P.u ? 'mean error, HU' : 'mean error', min: 0, max: top, name: 'Mean error', fmt: v => sig(v, 2) }, series: Array.isArray(C) ? [{ name: 'JPEG', color: 'var(--c1)', pts: C[0] }, { name: 'JPEG 2000', color: 'var(--c2)', pts: C[1] }] : [], marks: [[adv[0], 'UK'], [adv[2], 'Germany'], [adv[1], 'Canada']].filter(q => q[0]).map(([x, text], i, all) => ({ x, text: all.filter(q => q[0] === x).length > 1 ? all.filter(q => q[0] === x).map(q => q[1]).join(', ') : text, dash: true })).filter((m, i, A) => A.findIndex(q => q.x === m.x) === i).map((m, row) => ({ ...m, row })), points: R.lossy ? [{ x: R.ratio, y: R.rms, color: 'var(--wax)', bare: true }] : [], legend: true }); c.touch();
      }

      // ---------- matching ----------
      const hid = () => { const r = IL.rng(S.seed * 71 + 13); for (let i = 0; i < 5; i++) r(); const s = v => (r() < .5 ? -1 : 1) * v; return [s(9 + 13 * r()), s(7 + 12 * r()), s(4 + 9 * r())]; }, now = () => [S.dx, S.dy, S.rot], pp = () => { const q = PAIR[S.pair], mm = q.fov / 256; return { mm, p: pic.join([S.dx / mm, S.dy / mm, S.rot], hid()) }; };
      const PB = {}; async function pair() {
        const k = S.pair; if (PB[k]) { two = PB[k]; return true; } fa.busy(.2); const q = PAIR[k], n = 256, head = o => c.run('jobs.quick', { g: grid(1688, 250, 0, 4, n), opts: { findings: ['tumour'], region: 'head' }, ...o }), hi = a => { const s = Float32Array.from(a).sort(); return s[s.length * .995 | 0]; }; let a, b;
        if (k === 'ctmr') { const r = await head({ kinds: ['ct', 'mr'], mr: { ...App.MRP.t2, B0: 1.5, flow: 'void' }, sd: 9 }); a = r.ct; b = r.mr; } else if (k === 't1t2') { const [r, s] = await Promise.all([head({ kinds: ['mr'], mr: { ...App.MRP.t1, B0: 1.5, flow: 'void' } }), head({ kinds: ['mr'], mr: { ...App.MRP.t2, B0: 1.5, flow: 'void' } })]); a = r.mr; b = s.mr; }
        else if (k === 'old') { const g = grid(1352, 330, 0, 0, n), [r, s] = await Promise.all([c.run('jobs.quick', { g, opts: { findings: ['nodule'], region: 'all' }, kinds: ['ct'], sd: 40 }), c.run('jobs.quick', { g: grid(1352.4, 330, 0, 0, n), opts: { findings: [], region: 'all' }, kinds: ['ct'], sd: 40 })]); a = r.ct; b = s.ct; }
        else { const z = 1352, [r, s] = await Promise.all([c.run('jobs.quick', { g: grid(z, 430, 0, 0, n), opts: { findings: ['nodule'], region: 'all' }, kinds: ['ct'], sd: 40 }), c.run('tracer.slice', { agent: 'fdg', t: 1, z, n, px: 430 / n, sub: 1, E: 511, findings: ['nodule'], extra: [[-82, 12, 1352, 9, 9]] })]); a = r.ct; const u = s.act.map(v => v / s.unit), e = IL.gaussian(IL.rng(4)), w = IL.blur2(Float32Array.from({ length: n * n }, () => e()), n, n, 1.7), m = IL.blur2(u, n, n, 1.6); b = m.map((v, i) => Math.max(0, v + w[i] * 5 * .05 * Math.sqrt(v + .05))); }
        if (!c.alive) return false; fa.busy(null); two = PB[k] = { a, b, ra: q.ra || [0, hi(a)], rb: k === 'old' ? [-1000, 300] : [0, k === 'ctpet' ? 5 : hi(b)], fill: k === 'old' ? -1000 : 0, w: n, h: n, dec: k === 'ctpet' ? 1 : k === 'ctmr' || k === 'old' ? 0 : 2 }; two.wc = q.wc === undefined ? two.ra[1] / 2 : q.wc; two.ww = q.ww || two.ra[1]; return k === S.pair;
      }
      const match = c.live(async (draft, stale) => { if (!is('match') || !(await pair()) || !c.alive) return; showMatch(); const q = two, r = await c.run('pic.slide', { a: q.a, b: q.b, w: 256, h: 256, ra: q.ra, rb: q.rb, p: [S.dx / pp().mm, S.dy / pp().mm, S.rot], hid: hid(), every: draft ? 3 : 1.5 }, { pri: 2 }); if (!c.alive || two !== q || !is('match')) return; L = r; slide(); });
      function showMatch() {
        const q = PAIR[S.pair], { mm, p } = pp(), n = 256, M = pic.moved(two.b, n, n, p, two.fill), rb = two.rb, m = App.MAPS[q.map], o = new Uint8Array(n * n * 4), chk = 32; let r = null;
        if (S.view === 'edges') { const g = pic.filter({ a: M, w: n, h: n, kind: 'edge', s: 1.3 }), s = Float32Array.from(g).sort(), t = s[s.length * .9 | 0]; for (let i = 0; i < n * n; i++) if (g[i] > t && g[i] > 0) { o[i * 4] = 255; o[i * 4 + 1] = 225; o[i * 4 + 2] = 77; o[i * 4 + 3] = clamp((g[i] / t - 1) * 400, 0, 235); } }
        else for (let j = 0, i = 0; j < n; j++) for (let x = 0; x < n; x++, i++) { const v = clamp((M[i] - rb[0]) / (rb[1] - rb[0]), 0, 1), k = (v * 255 | 0) * 3, g = S.pair === 'old' && S.view === 'checks'; o[i * 4] = g ? v * 255 : m[k]; o[i * 4 + 1] = g ? v * 255 : m[k + 1]; o[i * 4 + 2] = g ? v * 255 : m[k + 2]; o[i * 4 + 3] = S.view === 'checks' ? ((x / chk | 0) + (j / chk | 0)) % 2 ? 255 : 0 : S.pair === 'ctpet' ? clamp(v * 3.2, 0, 1) * 255 : 255; }
        fa.set({ a: two.a, w: n, h: n, mm, wc: two.wc, ww: two.ww, key: 'm' + S.pair, over: { a: o, k: S.view === 'blend' ? S.mix : 1 } }); fa.caption(`${q.a} with ${q.b}`, 'drag to shift the coloured picture'); fa.marks([]);
        r = pic.like({ a: two.a, b: two.b, w: n, h: n, p, ra: two.ra, rb: two.rb, bins: 64 }); two.r = r; two.off = off(p);
        if (S.pair === 'old') { const d = Float32Array.from(two.a, (v, i) => v - M[i]); fb.set({ a: d, w: n, h: n, mm, wc: 0, ww: 700, win: false, map: 'diff', key: 'md' }); fb.caption('New minus old', 'grey-blue: no change'); fb.marks([]); }
        else { const H = r.hist, t = max(H), g = new Float32Array(64 * 64); for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) g[(63 - j) * 64 + i] = Math.log(1 + 400 * H[j * 64 + i] / t); fb.set({ a: g, w: 64, h: 64, mm: 1, wc: 3, ww: 6, win: false, map: 'hot', sharp: true, key: 'mh' }); fb.caption('Joint histogram', `${q.a} to the right, ${q.b} upwards`); fb.marks([]); } c.touch();
      }
      /** How far the four corners of the body lie from their true place, in mm (mean over a ring of 60 mm). */
      const off = p => { const f = pic.place(p, 256, 256), mm = PAIR[S.pair].fov / 256, r = 60 / mm; let s = 0; for (let k = 0; k < 8; k++) { const x = 127.5 + r * Math.cos(k * Math.PI / 4), y = 127.5 + r * Math.sin(k * Math.PI / 4), [u, v] = f(x, y); s += Math.hypot(u - x, v - y); } return s / 8 * mm; };
      function slide() { if (!L) return; const mm = PAIR[S.pair].fov / 256, nm = { mi: 'Mutual information', cc: 'Correlation', ssd: 'Difference, upside down' }, COL = { mi: 'var(--wax)', cc: 'var(--c2)', ssd: 'var(--c1)' }; ch.caption('Likeness, if it slides sideways', 'each curve from its worst to its best'); ch.set({ x: { label: 'mm from here', min: -30 * mm, max: 30 * mm, name: 'Shift', unit: 'mm' }, y: { label: '', min: -.04, max: 1.1, ticks: [[0, 'worst'], [1, 'best']], fmt: v => fmt(v * 100) + ' %' }, series: ['ssd', 'cc', 'mi'].map(k => { const V = L[k].map(q => k === 'ssd' ? -q[1] : q[1]), lo = Math.min(...V), hi = Math.max(...V); return { name: nm[k], color: COL[k], width: S.by === k ? 2.6 : 1.3, pts: L[k].map((q, i) => [q[0] * mm, (V[i] - lo) / (hi - lo || 1)]) }; }), marks: [{ x: 0, text: 'now', color: 'var(--ink)' }], legend: true }); }
      async function search() { if (!two) return; const q = two, mm = PAIR[S.pair].fov / 256, me = play = { wait: true }; const r = await c.run('pic.align', { a: q.a, b: q.b, w: 256, h: 256, ra: q.ra, rb: q.rb, p: [S.dx / mm, S.dy / mm, S.rot], hid: hid(), by: S.by }, { pri: 3 }); if (!c.alive || play !== me) return; play = { path: r.path.map(v => [v[0] * mm, v[1] * mm, v[2]]), i: 0, tries: r.tries }; if (App.still.matches) play.i = play.path.length - 2; }
      const nudge = d => { play = null; Object.assign(S, d); };
      function drag(x, y, ph, e) { if (!is('match') || !two) return; const mm = PAIR[S.pair].fov / 256; if (ph === 'down') { play = null; hold = [x, y, S.dx, S.dy]; } else if (ph === 'move' && hold) Object.assign(S, { dx: +(hold[2] + (x - hold[0]) * mm).toFixed(1), dy: +(hold[3] + (y - hold[1]) * mm).toFixed(1) }); else hold = null; }

      // ---------- filters ----------
      const filt = c.live(async (draft, stale) => { await load(); if (!c.alive || !is('filter')) return; const q = P, o = { w: N, h: N, kind: S.fk, s: S.s, k: S.k }; let a; if (S.fk === 'gamma') { const lo = q.wc - q.ww / 2; a = Float32Array.from(q.a, v => lo + q.ww * clamp((v - lo) / q.ww, 0, 1) ** (1 / S.gam)); } else a = S.fk === 'none' ? q.a : await c.run('pic.filter', { ...o, a: q.a }, { pri: 3 }); if (!c.alive || stale() && draft || !is('filter')) return; showFilt(a); });
      const patch = (a, x, y, r) => { let n = 0, s = 0, q = 0; x = Math.round(x); y = Math.round(y); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) { const v = a[clamp(y + j, 0, N - 1) * N + clamp(x + i, 0, N - 1)]; n++; s += v; q += v * v; } return [s / n, Math.sqrt(Math.max(0, q / n - (s / n) ** 2))]; };
      const meet = a => { const [x, y] = P.spot, near = patch(a, x + P.by[0], y + P.by[1], 9), spot = patch(a, x, y, 4); return { sd: near[1], dif: spot[0] - near[0], cnr: near[1] > 1e-6 ? Math.abs(spot[0] - near[0]) / near[1] : 0 }; };
      function showFilt(a) {
        two0 = meet(P.a); now0 = meet(a);
        const q = P, e = S.fk === 'edge', b = box(), z = S.close, w = z ? b[2] : N; fa.set({ a: z ? cut(a, b) : a, w, h: w, mm: q.mm, wc: e ? q.ww / 12 : q.wc, ww: e ? q.ww / 6 : q.ww, unit: q.u, key: 'f' + S.src + e }); fa.caption(FK[S.fk], z ? q.what : q.n); fa.marks([]);
        const F = pic.spectrum(a, N, N), top = Math.log10(1 + q.ww * 1200); fb.set({ a: F, w: N, h: N, mm: 1, wc: top * .62, ww: top * .72, win: false, map: 'grey', key: 'fs' }); fb.caption('Its frequencies', 'middle: coarse shapes, rim: fine detail'); const f50 = S.fk === 'smooth' ? Math.sqrt(Math.LN2 / 2) / Math.PI / S.s : 0; fb.marks(f50 && f50 < .5 ? [{ ring: [N / 2, N / 2, f50 * N, f50 * N], width: 1.4, text: 'half passes', at: [N / 2 + f50 * N * .72, N / 2 - f50 * N * .72 - 10] }] : []);
        const nyq = .5 / q.mm * 10; if (S.fk === 'gamma') { ch.caption('Grey curve', 'what the screen shows for each value in the window'); ch.set({ x: { label: 'value in the window (%)', min: 0, max: 100, name: 'Value' }, y: { label: 'brightness (%)', min: 0, max: 100 }, series: [{ name: 'Straight', color: 'var(--mute)', dash: true, pts: [[0, 0], [100, 100]] }, { name: 'Now', color: 'var(--wax)', pts: Array.from({ length: 51 }, (_, i) => [i * 2, 100 * (i / 50) ** (1 / S.gam)]) }], legend: false }); }
        else if (S.fk === 'median') { ch.caption('No curve exists', 'the median is not a sum: it has no frequency response'); ch.set({ x: { label: 'line pairs per cm', min: 0, max: nyq }, y: { label: '', min: 0, max: 1.2 }, series: [], legend: false }); }
        else { ch.caption('What passes', 'share of each frequency that is left'); const pts = Array.from({ length: 61 }, (_, i) => [i / 60 * nyq, pic.passes({ kind: S.fk, s: S.s, k: S.k }, i / 120)]); ch.set({ x: { label: 'line pairs per cm', min: 0, max: nyq, name: 'Detail', unit: 'lp/cm' }, y: { label: '', min: 0, max: Math.max(1.2, S.fk === 'sharp' ? 1 + S.k * 1.05 : 0), fmt: v => fmt(v * 100) + ' %' }, series: [{ name: FK[S.fk], color: 'var(--wax)', pts, area: true }], marks: [{ y: 1, text: 'unchanged', dash: true }], legend: false }); } c.touch();
      }

      // ---------- sending ----------
      const shrink = a => { const o = new Uint8Array(256 * 256), lo = P.wc - P.ww / 2; for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const p = 2 * j * N + 2 * i; o[j * 256 + i] = clamp(((a[p] + a[p + 1] + a[p + N] + a[p + N + 1]) / 4 - lo) / P.ww * 255, 0, 255); } const cv = h('canvas', { width: 256, height: 256 }), g = cv.getContext('2d'); g.fillStyle = '#fff'; g.font = '600 13px "Inter","Segoe UI",sans-serif'; g.fillText('DOE, JANE', 8, 18); g.fillText('born 1 Feb 1960', 8, 34); g.font = '10px sans-serif'; g.fillText('invented name', 8, 48); const d = g.getImageData(0, 0, 256, 256).data; for (let i = 0; i < 65536; i++) if (d[i * 4 + 3] > 90) o[i] = 255; return o; };
      const packs = () => ({ none: 1, free: 2.5, lossy: S.exam === 'cth' || S.exam === 'ctb' || S.exam === 'mrb' ? 5 : S.exam === 'dbt' ? 20 : 10 })[S.sq], secs = l => EX[S.exam][1] * 8 / (LINE[l][1] * .8) / packs();
      async function send() { await load(); if (!c.alive || !is('send')) return; if (!P.wire) P.wire = shrink(P.a); showSend(); }
      function showSend() {
        const w = P.wire; if (!w) return; const n = 256, k = Math.round(S.go * n), a = Float32Array.from(w, (v, i) => (i / n | 0) < k ? v : 26), E = EX[S.exam], T = secs(S.line), u = S.lock === 'none' ? w : (P.sealed = P.sealed || {})[S.lock] || (P.sealed[S.lock] = pic.seal(w, S.lock)); fa.set({ a, w: n, h: n, mm: 1, wc: 127.5, ww: 255, key: 'sa', win: false }); fa.caption('At your desk', S.go >= 1 ? `all ${fmt(E[2])} pictures after ${time(T)}` : `picture ${fmt(Math.max(1, Math.round(S.go * E[2])))} of ${fmt(E[2])}, after ${time(T * S.go)}`); fa.marks([]);
        fb.set({ a: Float32Array.from(u, (v, i) => (i / n | 0) < k ? v : 26), w: n, h: n, mm: 1, wc: 127.5, ww: 255, key: 'sb', win: false, map: 'grey', sharp: true }); fb.caption('What a listener sees', { none: 'no encryption', ecb: 'encrypted, block by block', ctr: 'encrypted, with a counter' }[S.lock]); fb.marks([]);
        ch.caption(E[0], `${size(E[1] * 1e6)}, packed ${fmt(packs(), 1)} : 1. Click a line`); ch.set({ x: { label: '', min: -.6, max: 4.6, ticks: LINE.map((q, i) => [i, fmt(q[1])]), name: 'Mbit/s', fmt: v => LINE[clamp(Math.round(v), 0, 4)][0] }, y: { label: '', min: .1, max: 3e4, log: true, ticks: [[.1, '0.1 s'], [1, '1 s'], [10, '10 s'], [60, '1 min'], [600, '10 min'], [3600, '1 h'], [18000, '5 h']], fmt: time }, series: [{ name: 'Time', color: 'var(--c0)', bars: true, barWidth: .62, pts: LINE.map((q, i) => [i, clamp(secs(i), .11, 3e4)]) }], marks: [{ x: S.line, color: 'var(--wax)' }], legend: false }); c.touch();
      }

      // ---------- controls ----------
      c.console(ui.group('What to do!', ui.seg('mode', null, [['grid', 'Pixels and bits'], ['press', 'Compress'], ['match', 'Match two pictures'], ['filter', 'Filter'], ['send', 'Send']])),
        ui.group('Picture', ui.seg('src', null, [['ct', 'CT'], ['mr', 'MRI'], ['cxr', 'Chest']], { when: when('grid', 'press', 'filter', 'send') }), ui.seg('pair', null, Object.entries(PAIR).map(([k, q]) => [k, q.n]), { when: when('match') }), ui.toggle('close', 'Close-up', { when: when('press', 'filter') })),
        ui.group('Stored as', ui.seg('n', 'Pixels across', [16, 32, 64, 128, 256, 512].map(v => [v, '' + v]), { when: when('grid') }), ui.slider('bits', 'Bits per pixel', 1, 12, 1, { when: when('grid') }), ui.toggle('fit', 'Levels only inside the window', { when: when('grid') })),
        ui.group('Packed', ui.seg('how', null, Object.entries(HOW), { when: when('press') }), ui.slider('ratio', 'Ratio', 3, 60, 1, { log: true, fmt: v => fmt(v) + ' : 1', when: s => s.mode === 'press' && (s.how === 'jpeg' || s.how === 'wave') }), ui.slider('gain', 'Show the loss', 1, 40, 1, { fmt: v => '× ' + v, when: when('press') })),
        ui.group('Move the coloured one', ui.slider('dx', 'Sideways', -50, 50, .5, { unit: 'mm', when: when('match') }), ui.slider('dy', 'Up and down', -50, 50, .5, { unit: 'mm', when: when('match') }), ui.slider('rot', 'Turn', -25, 25, .5, { unit: '°', when: when('match') })),
        ui.group('Filter', ui.seg('fk', null, Object.entries(FK), { when: when('filter') }), ui.slider('s', 'Width', .5, 6, .1, { unit: 'pixels', when: s => s.mode === 'filter' && !['none', 'gamma'].includes(s.fk) }), ui.slider('k', 'Strength', .2, 4, .1, { when: s => s.mode === 'filter' && s.fk === 'sharp' }), ui.slider('gam', 'Gamma', .4, 3, .05, { when: s => s.mode === 'filter' && s.fk === 'gamma' })),
        ui.group('On its way', ui.select('exam', 'Examination', Object.entries(EX).map(([k, q]) => [k, q[0]]), { when: when('send') }), ui.seg('sq', 'Packed', [['none', 'Not'], ['free', 'Without loss'], ['lossy', 'With loss']], { when: when('send') }), ui.seg('lock', 'Line', [['none', 'Open'], ['ecb', 'Block by block'], ['ctr', 'With counter']], { when: when('send') }), ui.row(ui.button('Send', () => { S.go = 0; play = { send: true }; }, { go: true, when: when('send') }))),
        ui.group('Look', ui.seg('view', null, [['blend', 'Blend'], ['checks', 'Chequered'], ['edges', 'Outline']], { when: when('match') }), ui.slider('mix', 'Colour', 0, 1, .05, { fmt: v => fmt(v * 100) + ' %', when: s => s.mode === 'match' && s.view === 'blend' }), ui.seg('by', 'The computer compares', [['mi', 'Information'], ['cc', 'Correlation'], ['ssd', 'Difference']], { when: when('match') }), ui.row(ui.button('Let the computer search', search, { go: true, when: when('match') }), ui.button('New position', () => { play = null; Object.assign(S, { seed: S.seed % 40 + 1, dx: 0, dy: 0, rot: 0 }); }, { when: when('match') }))),
        ui.group('Read-out', ui.read(() => is('grid') && P ? [['Pixel size', sig(P.fov / S.n, 2) + ' mm'], ['Finest pattern', sig(S.n / P.fov * 5, 2) + ' line pairs per cm'], ['One grey step', sig((S.fit ? P.ww : P.hi - P.lo) / 2 ** S.bits, 2) + (P.u ? ' ' + P.u : ' units')], ['File', size(S.n * S.n * (S.bits > 8 ? 2 : 1))]]
          : is('press') && R ? [['File', `${size(R.bytes)} of ${size(N * N * 2)}`], ['Mean error', sig(R.rms, 2) + (P.u ? ' ' + P.u : '')], ['Largest error', fmt(R.max) + (P.u ? ' ' + P.u : '')], ['Without loss', R.free ? fmt(R.free, 1) + ' : 1' : '']] : is('match') && two && two.r ? [['Shared information', fmt(two.r.mi, 2) + ' bits'], ['Correlation', fmt(two.r.cc, 2)], ['Still wrong by', fmt(two.off, 1) + ' mm', two.off < 3 ? 'ok' : 'warn'], ...(play && play.tries ? [['Positions tried', fmt(play.tries)]] : [])]
          : is('filter') && now0 && S.fk !== 'edge' ? [['Noise nearby', sig(now0.sd, 2) + (P.u ? ' ' + P.u : '')], ['before', sig(two0.sd, 2) + (P.u ? ' ' + P.u : '')], ['Contrast to noise', sig(now0.cnr, 2), now0.cnr > two0.cnr * 1.05 ? 'ok' : now0.cnr < two0.cnr * .95 ? 'warn' : ''], ['before', sig(two0.cnr, 2)]]
          : is('send') ? [['Size', size(EX[S.exam][1] * 1e6 / packs())], ['Line', `${LINE[S.line][0]}, ${fmt(LINE[S.line][1])} Mbit/s`], ['Time', time(secs(S.line))], ['Listener reads', S.lock === 'none' ? 'picture and name' : S.lock === 'ecb' ? 'the outline' : 'nothing', S.lock === 'ctr' ? 'ok' : 'warn']] : [])));
      const draw = () => { if (is('grid')) load().then(() => { if (c.alive && is('grid') && from === S.src) { showGrid(); c.touch(); } }); else if (is('press')) press(); else if (is('match')) match(); else if (is('filter')) filt(); else send(); };
      return {
        update(d) { if (d.has('mode') || d.first) { play = null; fa.cv.style.cursor = is('match') ? 'grab' : ''; if (is('send') && !d.first && !d.has('go')) S.go = 1; } if (!d.first && (d.has('pair') || d.has('seed')) && !d.has('dx') && !d.has('dy') && !d.has('rot') && (S.dx || S.dy || S.rot)) Object.assign(S, { dx: 0, dy: 0, rot: 0 }); if (d.has('pair') && !d.first && !d.has('by')) S.by = PAIR[S.pair].lead; if (is('send') && !d.first && d.size === 1 && d.has('go')) { if (P && P.wire) showSend(); return; } if (is('match') && !d.first && two && (d.has('view') || d.has('mix')) && d.size === 1) { showMatch(); return; } if (is('match') && !d.first && d.size === 1 && d.has('by')) { slide(); return; } draw(); },
        frame(t, dt) { if (!play) return; if (play.send) { const g = Math.min(1, S.go + dt / 3); S.go = g; if (g >= 1) play = null; return; } if (!play.path || play.i >= play.path.length - 1) return; clock += dt; if (clock < .045) return; clock = 0; const v = play.path[++play.i]; Object.assign(S, { dx: +v[0].toFixed(2), dy: +v[1].toFixed(2), rot: +v[2].toFixed(2) }); },
        values: () => ({ step: P ? sig((S.fit ? P.ww : P.hi - P.lo) / 2 ** S.bits, 3) + (P.u ? ' HU' : ' units') : '…', px: P ? sig(P.fov / S.n, 3) + ' mm' : '…', free: R && R.free ? fmt(R.free, 1) + ' : 1' : '…', off: is('match') && two && two.off !== undefined ? +two.off.toFixed(2) : 99, rms: R ? R.rms : 0, sent: time(secs(S.line)), quiet: is('filter') && now0 && S.fk !== 'none' ? now0.sd / two0.sd : 0 }), actions: { search, home: () => nudge({ dx: 0, dy: 0, rot: 0 }) },
      };
    },
  });

  const R = String.raw;
  App.text.pixels = {
    read: R`
## Pixels and grey levels
A slice is a table of numbers. Two choices decide what it can hold.
- **How many pixels.** [[512 across|mode=grid;src=ct;n=512;bits=12;fit=false]] show the metastasis. With [[64|mode=grid;src=ct;n=64;bits=12;fit=false]] you guess it, with [[16|mode=grid;src=ct;n=16;bits=12;fit=false]] it is gone. A pixel with depth is a voxel.
- **How many grey levels.** Twelve bits give 4,096 steps, one per Hounsfield unit. With [[4 bits|mode=grid;src=ct;n=512;bits=4;fit=false]] one step is 256 HU, and liver and metastasis fall into the same step.
- **Where the levels lie.** Eight bits are enough for the eye if all 256 lie [[inside the window|mode=grid;src=ct;n=512;bits=8;fit=true]]. That is what a screenshot does. Bone and lung are then lost for good, and nobody can open the window again.

| Picture | Usual matrix | Bits | One picture |
| CT | 512 × 512 | 12 | 0.5 MB |
| MRI | 256 to 512 | 12 to 16 | 0.1 to 0.5 MB |
| Chest film | 2,500 × 3,000 | 12 to 14 | 15 MB |
| Mammogram | 3,300 × 4,100 | 12 to 14 | 27 MB |
| Ultrasound | 600 × 800 | 8, colour 3 × 8 | 0.5 to 1.4 MB |
| Gamma camera, PET | 64 to 400 | 16 | 0.01 to 0.3 MB |

Computers store 12 bits in two bytes. Four of the 16 bits stay empty.

## Making files smaller
- **[[Without loss|mode=press;src=ct;how=free]].** Every number comes back exactly. Files shrink to a half or a quarter. Always allowed.
- **With loss.** Much smaller, but the numbers change. First the noise goes, then fine texture, then faint findings. [[JPEG at 60 : 1|mode=press;src=ct;how=jpeg;ratio=60;close=true]] shows its squares of 8 × 8 pixels. [[JPEG 2000 at 60 : 1|mode=press;src=ct;how=wave;ratio=60;close=true]] blurs instead.
- **How much is acceptable** depends on the picture. Three national recommendations differ widely:

| Largest ratio | UK 2008 | Germany 2009 | Canada 2011, JPEG |
| Radiograph | 10 | 10 | 30 |
| Mammogram | 20 | 15 | 25 |
| CT of the head | 5 | 5 | 12 |
| CT of the chest | 5 | 8 | 15 |
| MRI | 5 | 7 | 24 |
| Ultrasound | 10 | no value | 12 |
| CT for planning radiotherapy | none | no value | no value |

They were collected in a [[European paper of 2011|^https://pmc.ncbi.nlm.nih.gov/articles/PMC3259360]]. A radiograph bears more than a CT of the head, because its pixels are finer than its detail and it has little noise.
> Three rules: do not compress twice, do not use loss before the report, and leave alone what a program will measure later.

## Two pictures, one place
Laying pictures over each other is called registration. You need it for [[PET with CT|mode=match;pair=ctpet;view=blend]], for [[CT with MRI|mode=match;pair=ctmr;view=blend]] before radiotherapy or surgery, and to see [[what is new since last year|mode=match;pair=old;view=blend]].
- **Try it by hand.** Drag the coloured picture and turn it. Then [[let the computer search|!search]].
- **Three ways to look.** A coloured blend, a [[chequered picture|mode=match;view=checks]], where edges must run on from square to square, or an [[outline|mode=match;view=edges]].
- **Rigid or elastic.** Shift and turn are enough for the head. Chest and abdomen change their shape with every breath and need an elastic match. It can also bend a tumour until it fits. Check with a landmark you know.
- **Colour can deceive.** Rainbow scales draw borders where the numbers have none.

## Filters
| Filter | Gives | Costs |
| [[Smooth\|mode=filter;src=ct;fk=smooth;s=1.5]] | Less noise, faint findings stand out | Soft edges |
| [[Sharpen\|mode=filter;src=cxr;fk=sharp;s=1.5;k=1.5]] | Clear edges, fractures, lines | More noise, and a false dark rim around metal |
| [[Median\|mode=filter;src=mr;fk=median;s=2]] | Removes single wrong dots, keeps edges | Eats thin lines |
| [[Edges\|mode=filter;src=ct;fk=edge;s=1.5]] | Only borders, for programs that measure | Everything else |
| [[Grey curve\|mode=filter;src=cxr;fk=gamma;gam=1.8]] | Lifts dark regions | Flattens bright ones |

No filter brings back what was not measured. It only chooses what you see first.

## Sending pictures away
Teleradiology means that a picture is read somewhere else. The British college has [[four standards|^https://rcr.ac.uk/media/g02ahlp2/rcr-publications_standards-for-the-provision-of-teleradiology-within-the-united-kingdon-second-edition-standards_december-2016.pdf]] for it. In short:
1. Pictures and data travel fast and safely.
2. The report is as good as one made in the hospital. That needs earlier examinations, the clinical question and an equal screen.
3. The person who reads the pictures signs the report. It enters the records in time, and urgent findings are talked about.
4. The same quality control applies as at home.

Try a [[CT of the trunk|mode=send;src=ct;exam=ctb;line=3;sq=free;lock=ctr]] over a phone network. Then see what somebody else on the line reads if it is [[open|mode=send;src=ct;lock=none]], and if it is [[badly encrypted|mode=send;src=ct;lock=ecb]].`,
    physics: R`
## Pixel size and detail
$$ p = \frac{FOV}{N}, \qquad f_{max} = \frac{1}{2p} $$
A line pair needs two pixels. Finer patterns do not vanish, they come back as [[false coarse ones|@detector]].
= Pixel now | px
Halving the field of view at the same matrix doubles the detail, as long as the machine itself is that sharp.

## Grey steps
With $b$ bits over a range $W$ one step is $\Delta = W/2^b$. Rounding adds an error like noise:
$$ \sigma_{round} = \frac{\Delta}{\sqrt{12}} $$
= One step now | step
As long as this is well below the noise of the picture, nobody can see it. With [[7 bits|mode=grid;src=ct;n=512;bits=7;fit=false]] a step is 32 HU and rounding adds 9 HU, about as much as the noise of this slice.

## How small can a file get without loss?
Guess each pixel from its neighbours and store only the error of the guess. The shortest possible code has the length
$$ H = -\sum_k p_k \log_2 p_k $$
bits per pixel. Noise cannot be guessed. If its spread is $\sigma$ steps, it alone costs
$$ H \approx \log_2(4.13\,\sigma) $$
Every doubling of the noise costs one more bit in every pixel. That is why thin, noisy slices compress worse than thick ones, and why black air costs nearly nothing.
= Best ratio without loss for this picture | free

## With loss: waves instead of pixels
**JPEG** cuts the picture into squares of 8 × 8 pixels and writes each as a sum of 64 cosine patterns:
$$ F(u,v) = \tfrac14 C_u C_v \sum_{x=0}^{7}\sum_{y=0}^{7} f(x,y)\cos\frac{(2x+1)u\pi}{16}\cos\frac{(2y+1)v\pi}{16} $$
Then it divides by a table of steps, coarse for fine patterns, and rounds. Most of the numbers become zero. Rounding is the only step that loses anything.
**JPEG 2000** splits the whole picture into a small copy and its details, again and again. There are no squares, so its errors look like blur and faint ripples. At the same ratio [[its mean error is smaller|mode=press;src=ct;how=wave;ratio=20]].
> This lab does the transforms, the rounding and the count of bits itself. It does not write a real file, so the ratios are what an ideal coder would reach.

## How alike are two pictures?
Rigid in a plane means two shifts and one turn, in space three and three. Which position is the best?
| Measure | Works when |
| Mean squared difference | Both pictures have the same greys: old and new CT |
| Correlation | Greys differ by brightness and contrast only |
| Mutual information | Any fixed relation of the greys: CT and MRI |

$$ I(A;B) = \sum_{a,b} p(a,b)\,\log_2\frac{p(a,b)}{p(a)\,p(b)} $$
It asks how much the grey of one picture tells about the grey of the other. $p(a,b)$ is the joint histogram on the right. When the pictures fit, it falls into a few sharp spots. When they slip, the spots smear. See how the difference [[misleads the computer for T1 and T2|mode=match;pair=t1t2;by=ssd]]: let it search, and compare with [[information|mode=match;pair=t1t2;by=mi]].
= Mean distance from the true place, in mm | off

The search starts with blurred pictures and large steps, then takes finer ones. About a hundred positions are enough.

## Filters are multiplications
Sliding a small table of weights over a picture is the same as multiplying its frequencies. For a Gaussian of width $s$ pixels:
$$ G(f) = e^{-2\pi^2 s^2 f^2} $$
Sharpening adds what the blurred copy lacks, $1 + k\,(1 - G)$. The fine frequencies carry detail and most of the noise, so both grow together. White noise falls to $1/(2\sqrt{\pi}\,s)$ of its size. In CT it falls less, because the reconstruction has already smoothed it. The median is not a sum of weights, so it [[has no such curve|mode=filter;fk=median]].

## Time on the line
$$ t = \frac{8\,M}{r\,B\,\eta} $$
$M$ is the size in bytes, $r$ the compression, $B$ the speed in bits per second, $\eta$ the useful part, here 80 %. Mind the factor of eight between bytes and bits.
= Sending time now | sent`,
    build: R`
## Formats inside DICOM
The transfer syntax names the packing of the pixel data. The program that receives must know it, otherwise it gets [[nothing at all|@dicom:view=net]].
| Transfer syntax | Name | Loss |
| 1.2.840.10008.1.2.1 | Explicit little endian, not packed | no |
| 1.2.840.10008.1.2.5 | RLE | no |
| 1.2.840.10008.1.2.4.70 | JPEG lossless | no |
| 1.2.840.10008.1.2.4.80 | JPEG-LS | no |
| 1.2.840.10008.1.2.4.90 | JPEG 2000, reversible | no |
| 1.2.840.10008.1.2.4.91 | JPEG 2000 | possible |
| 1.2.840.10008.1.2.4.50 | JPEG baseline, 8 bits only | always |

A picture that ever lost something must say so for the rest of its life: *Lossy Image Compression* (0028,2110) is 01, and (0028,2112) holds the ratio. Read it before you measure or train.

## The limit without loss
${'```'}python
import numpy as np

def bits_per_pixel(img):
    """Guess each pixel from its left, upper and diagonal neighbour. How many bits does the error need?"""
    a = img.astype(np.int32)
    left, up, diag = a[1:, :-1], a[:-1, 1:], a[:-1, :-1]
    guess = np.clip(left + up - diag, np.minimum(left, up), np.maximum(left, up))
    _, n = np.unique(a[1:, 1:] - guess, return_counts=True)
    p = n / n.sum()
    return abs((p * np.log2(p)).sum())

rng = np.random.default_rng(0)
for sigma in (5, 10, 20, 40):
    noisy = (50 + rng.normal(0, sigma, (512, 512))).round()
    b = bits_per_pixel(noisy)
    print(f'noise {sigma} HU: {b:.1f} bits per pixel, ratio {16 / b:.1f} : 1')
${'```'}

## What JPEG does to one square
${'```'}python
import numpy as np

k = np.arange(8)
C = np.sqrt(2 / 8) * np.cos((2 * k[None, :] + 1) * k[:, None] * np.pi / 16)
C[0] /= np.sqrt(2)                                   # C @ C.T is the identity, so nothing is lost yet

def squeeze(square, step):
    f = np.round(C @ square @ C.T / step)            # the only step that loses anything
    return C.T @ (f * step) @ C, np.count_nonzero(f)

square = np.where(np.add.outer(k, k) < 7, 40., 100.) + np.random.default_rng(1).normal(0, 8, (8, 8))
for step in (1, 20, 80):
    back, kept = squeeze(square, step)
    print(f'step {step}: {kept} of 64 numbers left, error {np.abs(back - square).mean():.1f}')
${'```'}

## Find the shift between CT and MRI
${'```'}python
import numpy as np

def mutual_information(a, b, bins=32):
    h, _, _ = np.histogram2d(a.ravel(), b.ravel(), bins=bins)
    p = h / h.sum()
    q = p.sum(1, keepdims=True) * p.sum(0, keepdims=True)
    k = p > 0
    return (p[k] * np.log2(p[k] / q[k])).sum()

def best_shift(fixed, moving, reach=12):
    score = {(dy, dx): mutual_information(fixed, np.roll(moving, (dy, dx), (0, 1)))
             for dy in range(-reach, reach + 1) for dx in range(-reach, reach + 1)}
    return max(score, key=score.get)

rng = np.random.default_rng(2)
y, x = np.mgrid[-48:48, -48:48]
r = np.hypot(x, 1.2 * y)
water = np.hypot(x + 8, y) < 9
ct = np.select([water, r < 30, r < 36], [5, 35, 900], -1000) + rng.normal(0, 5, r.shape)
mr = np.select([water, r < 30, r < 36], [900, 500, 20], 0) + rng.normal(0, 25, r.shape)
print('shift needed:', best_shift(ct, np.roll(mr, (5, -7), (0, 1))))
${'```'}
For real work use SimpleITK or ANTs. They know the size of the voxels and the direction of the patient, search in space and can bend. Two habits save trouble: match in millimetres, never in pixels, and resample labels with the nearest neighbour.

## A line nobody can read
DICOM itself sends everything open, with the name of the patient. The standard describes how to put it into [[TLS|^https://dicom.nema.org/medical/dicom/current/output/chtml/part15/sect_B.12.html]], the same protection a web page has: version 1.2 or newer, usually port 2762.
${'```'}python
import ssl
from pynetdicom import AE

safe = ssl.create_default_context(cafile='hospital_ca.pem')      # trusts only certificates of the hospital
safe.minimum_version = ssl.TLSVersion.TLSv1_2
safe.load_cert_chain('workstation.pem', 'workstation.key')       # proves who we are
ae = AE(ae_title='HOME')
ae.add_requested_context('1.2.840.10008.1.1')
link = ae.associate('pacs.example.org', 2762, ae_title='PACS', tls_args=(safe, 'pacs.example.org'))
print('connected' if link.is_established else 'refused')
${'```'}
Never write your own encryption. The [[outline that shines through|mode=send;lock=ecb]] comes from AES, a perfectly good cipher, used in the wrong way: equal blocks give equal secrets. TLS chooses the right way for you.

## Notes for AI
- **Train and test on the same packing.** A network that learned from clean files can fail on JPEG squares, and one that learned from JPEG may use the squares.
- **Resampling is a filter.** Bringing all pictures to one voxel size smooths some of them and not the others.
- **A name can be in the pixels.** Removing tags does not remove [[burned-in text|mode=send;src=ct;lock=none]]. Ultrasound and secondary captures are the usual suspects.`,
    try: [['Lose the metastasis by taking too few pixels or too few bits', S => S.mode === 'grid' && S.src === 'ct' && (S.n <= 32 || (S.bits <= 4 && !S.fit))], ['Compress the CT with the largest ratio of the UK value for CT', S => S.mode === 'press' && S.src === 'ct' && (S.how === 'jpeg' || S.how === 'wave') && S.ratio >= 4 && S.ratio <= 5], ['Make the squares of JPEG visible in the close-up', S => S.mode === 'press' && S.how === 'jpeg' && S.ratio >= 35 && S.close], ['Bring CT and MRI together within 3 mm', (S, v) => S.mode === 'match' && S.pair === 'ctmr' && v.off < 3], ['Match T1 and T2 with a measure that works', (S, v) => S.mode === 'match' && S.pair === 't1t2' && S.by === 'mi' && v.off < 3], ['Halve the noise of the CT with a filter', (S, v) => S.mode === 'filter' && S.src === 'ct' && v.quiet && v.quiet <= .5], ['Send a picture so that a listener learns nothing', S => S.mode === 'send' && S.lock === 'ctr']],
  };
})();
