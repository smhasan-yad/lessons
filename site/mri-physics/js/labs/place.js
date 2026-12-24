// Where the MR signal comes from: one gradient cuts the slice, one gives every column its own note, one gives every row a head start.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen } = App, { clamp, place, TAU } = IL, MID = [0, -4, 1640], W = 256, H = 128, FOV = 240, MM = FOV / W, TR = 500, D = Math.PI / 180;
  /** The cuts: which gradient, the direction it works in, right and down in the picture, letter at the left edge. */
  const CUT = {
    z: { n: 'Axial', g: 'Gz', way: 'from the feet to the head', dir: () => [[0, 0, 1], [1, 0, 0], [0, 1, 0]], l: 'R', ends: ['to the feet', 'to the head'] },
    x: { n: 'Sagittal', g: 'Gx', way: 'from right to left', dir: () => [[1, 0, 0], [0, 1, 0], [0, 0, -1]], l: 'A', ends: ['to the right', 'to the left'] },
    y: { n: 'Coronal', g: 'Gy', way: 'from front to back', dir: () => [[0, 1, 0], [1, 0, 0], [0, 0, -1]], l: 'R', ends: ['to the front', 'to the back'] },
    o: { n: 'Tilted', g: 'Gy and Gz', way: 'along both at once', dir: t => [[0, Math.sin(t * D), Math.cos(t * D)], [1, 0, 0], [0, Math.cos(t * D), -Math.sin(t * D)]], l: 'R', ends: ['down', 'up'] },
  };
  /** Colour of a note: low blue, middle white, high orange. t from -1 to 1. */
  const LOW = [62, 151, 234], NONE = [226, 233, 240], HIGH = [255, 138, 76], note = t => { const e = t < 0 ? LOW : HIGH, k = Math.min(1, Math.abs(t)); return NONE.map((v, i) => Math.round(v + (e[i] - v) * k)); }, hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  const TUBES = [[-62, -26, 15, 1], [6, 34, 11, .6], [66, -4, 19, .8]], tubes = () => Float32Array.from({ length: W * W }, (_, p) => { const x = (p % W + .5 - W / 2) * MM, y = ((p / W | 0) + .5 - W / 2) * MM; for (const [a, b, r, v] of TUBES) { const d = r - Math.hypot(x - a, y - b); if (d > -.5) return v * clamp(d + .5, 0, 1); } return 0; });

  App.station({
    id: 'place', title: 'Where the signal comes from', nav: 'Slice, columns, rows', find: 'spatial encoding slice selection slice thickness transmit bandwidth centre frequency frequency encoding phase encoding readout gradient receiver bandwidth field of view aliasing wrap oblique plane localisation localization phase steps gradient axis Gx Gy Gz',
    lede: 'One coil hears the whole head at once. Three gradients write an address into the signal: first the slice, then the columns, then the rows.',
    state: { mode: 'slice', pl: 'z', tilt: 20, Gs: 10, bw: 2, f0: 13, what: 'head', Gx: 5, rb: 51.2, turn: 0, filt: true, at: 40, k: 3, m: 128, ord: 'centre', run: false },
    build(c) {
      const { S, ui } = c, is = (...m) => m.includes(S.mode), when = (...m) => s => m.includes(s.mode); c.layout('"a b" 1fr "a d" 1fr / minmax(0,1.2fr) minmax(0,1fr)');
      const sc = c.scene('a', { eye: [-430, -640, 210], at: [0, 6, 0], up: [0, 0, 1], min: 200, max: 1800, fov: 28, plate: false, hint: 'Drag the slab. Drag beside it to turn.' }), big = c.film('a', { cap: 'Slice', window: false, onPick: pick, fmt: (v, x, y) => is('freq') ? heard(along(x, y)) : '' }), gr = c.graphic('b', { cap: 'Frequency', sub: ' ', paint: (g, w, hh, t, view) => (is('phase') ? rows : line)(g, w, hh, view), onPick: grab, cursor: 'crosshair' }), ce = c.chart('b', { cap: 'The echo' }), small = c.film('d', { cap: 'Slice', window: false }), cp = c.chart('d', { cap: 'After the Fourier transform' });
      let A = null, clean = null, half = null, tub = null, tubHalf = null, P = null, L = null, R = null, wc = .3, ww = .6, clock = 0;
      const cutOf = () => CUT[S.pl], basis = () => cutOf().dir(S.tilt), pos = () => place.mm(S.Gs, S.f0), thick = () => place.mm(S.Gs, S.bw), pic = () => S.what === 'tubes' ? tub : clean, pic2 = () => S.what === 'tubes' ? tubHalf : half, fov = () => place.fov(S.Gx, S.rb), shrink = a => { const o = new Float32Array(H * H); for (let j = 0; j < H; j++) for (let i = 0; i < H; i++) { const p = 2 * j * W + 2 * i; o[j * H + i] = (a[p] + a[p + 1] + a[p + W] + a[p + W + 1]) / 4; } return o; };
      const level = () => S.what === 'tubes' ? [.5, 1] : [wc, ww];

      // ---------- step 1: the slice. 3D head, slab, and what the gradient adds to the field ----------
      const hd = new T3.Group(); hd.position.set(0, 0, -MID[2]); sc.add(hd); App.patient3d({ add: o => hd.add(o), get gone() { return sc.gone; }, set dirty(v) { sc.dirty = true; } }, { pose: 'down', organs: ['brain', 'bone'], region: 'head', s: 2.6, skinS: 6, clip: null });
      const slab = Sh.box(1, 1, 1, App.beam('#ffe14d', .2)), rim = Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, .95), scr = Sh.screen(W, W), arr = [...Array(9)].map((_, i) => { const q = hex(note((i - 4) / 4)), a = Sh.arrow(App.mat('wax', { color: q, emissive: q, emissiveIntensity: .35 }), 2.4); sc.add(a); return a; }), m4 = new T3.Matrix4(), v3 = a => new T3.Vector3(...a); scr.renderOrder = 4; slab.renderOrder = 6; rim.renderOrder = 10; slab.matrixAutoUpdate = false; sc.add(scr, slab, rim);
      const ends = [0, 1].map(i => sc.tag('', () => endAt[i])), endAt = [[0, 0, 0], [0, 0, 0]], at3 = (n, s, u, a, v, b) => [0, 1, 2].map(i => (i === 1 ? MID[1] : 0) + n[i] * s + u[i] * a + v[i] * b);
      sc.grab = e => { const hit = sc.hit(e, [scr, slab]); if (!hit) return null; const n = basis()[0], p = hit.point.toArray(), t0 = sc.along(e, p, n), s0 = pos(); return { move(ev) { const t = sc.along(ev, p, n); if (t !== null && t0 !== null) S.f0 = clamp(Math.round(place.khz(S.Gs, clamp(s0 + t - t0, -110, 110)) * 10) / 10, -50, 50); }, up() {} }; };
      function show3d() {
        const [n, u, v] = basis(), s = pos(), t = Math.max(1, thick()), a = FOV / 2; m4.makeBasis(v3(u), v3(v), v3(n)); const z = new T3.Matrix4().makeScale(FOV, FOV, t); slab.matrix.copy(m4).multiply(z); slab.matrix.setPosition(...at3(n, s, u, 0, v, 0)); slab.matrixWorldNeedsUpdate = true; Sh.setLine(rim, [[-a, -a], [a, -a], [a, a], [-a, a], [-a, -a]].map(q => at3(n, s, u, q[0], v, q[1]))); scr.place(at3(n, s, u, -a, v, -a), u.map(q => q * FOV), v.map(q => q * FOV));
        // the field always points along the tube, only its strength changes with the place
        const k = S.Gs / 25, side = S.pl === 'x' ? [0, -150, -20] : S.pl === 'y' ? [-128, 0, -20] : [-128, -40, 0]; arr.forEach((r, i) => { const q = (i - 4) / 4, b = at3(n, q * 104, u, 0, v, 0).map((x, j) => x + side[j]), len = S.pl === 'x' || S.pl === 'y' ? 40 + 34 * q * k : 13 + 9 * q * k; r.to(b, [b[0], b[1], b[2] + len]); });
        const E = cutOf().ends; [-1, 1].forEach((q, i) => { endAt[i] = at3(n, q * 122, u, 0, v, 0).map((x, j) => x + side[j] * 1.02); ends[i].text = `10 cm ${E[i]}: ${q < 0 ? '−' : '+'}${fmt(place.khz(S.Gs, 100), 1)} kHz`; ends[i].tw = 0; }); sc.invalidate();
      }
      const cut = c.live(async (draft, stale) => {
        const [n, u, v] = basis(), s = pos(), t = thick(), N = draft ? 1 : clamp(Math.round(t / 1.5), 1, 9), d = MM, jobs = []; for (let i = 0; i < N; i++) { const q = s + ((i + .5) / N - .5) * t, o = MID.map((x, j) => x + n[j] * q - (u[j] + v[j]) * (FOV / 2 - d / 2)); jobs.push(c.run('jobs.quick', { g: { o, u: u.map(x => x * d), v: v.map(x => x * d), w: n, nx: W, ny: W, nz: 1 }, opts: { findings: [], region: 'head' }, kinds: ['mr'], mr: { ...App.MRP.t1, B0: 1.5, flow: 'void' } }, { pri: 3 })); }
        const r = await Promise.all(jobs); if (!c.alive || stale() && draft) return; const a = new Float32Array(W * W); for (const q of r) for (let i = 0; i < a.length; i++) a[i] += q.mr[i] / N; const sd = Math.sqrt(Math.max(0, (.018 * 5 / Math.max(.4, t)) ** 2 - .018 ** 2 / N)); if (sd > .002) { const G = IL.gaussian(IL.rng(7)); for (let i = 0; i < a.length; i++) a[i] = Math.abs(a[i] + G() * sd); }
        A = a; clean = a.map(q => q < .055 ? 0 : q); half = shrink(clean); fresh(); draw();
      });
      function fresh() { P = L = R = null; }
      function line(g, w, hh, view) {
        const b = [46, 66, w - 62, hh - 106], X = p => b[0] + (p + 110) / 220 * b[2], Y = f => b[1] + (50 - f) / 100 * b[3], k = place.khz(S.Gs, 1), p = pos(), t = thick(); view.map = { b, Y };
        for (const f of [-40, -20, 0, 20, 40]) { pen.line(g, [[b[0], Y(f)], [b[0] + b[2], Y(f)]], { color: f ? '#2c4865' : '#486789', width: 1 }); pen.text(g, f > 0 ? '+' + f : fmt(f), b[0] - 6, Y(f), { align: 'right', color: '#93a9c0', size: 11 }); } for (const x of [-100, -50, 0, 50, 100]) pen.text(g, fmt(x), X(x), b[1] + b[3] + 13, { align: 'center', color: '#93a9c0', size: 11 });
        g.save(); g.beginPath(); g.rect(b[0], b[1], b[2], b[3]); g.clip(); g.fillStyle = 'rgba(221,92,134,.32)'; g.fillRect(b[0], Y(S.f0 + S.bw / 2), b[2], Math.max(1.5, Y(-S.bw) - Y(0))); g.fillStyle = 'rgba(255,225,77,.34)'; g.fillRect(X(p - t / 2), b[1], Math.max(1.5, X(t) - X(0)), b[3]); for (let i = 0; i < 44; i++) { const x0 = -110 + i * 5, q = (i - 21.5) / 22; pen.line(g, [[X(x0), Y(x0 * k)], [X(x0 + 5.2), Y((x0 + 5.2) * k)]], { color: hex(note(q)), width: 2.6 }); } g.restore();
        pen.text(g, 'kHz', b[0] - 6, b[1] - 9, { align: 'right', color: '#93a9c0', size: 11 }); pen.text(g, `mm, ${cutOf().way}`, b[0] + b[2] / 2, b[1] + b[3] + 29, { align: 'center', color: '#93a9c0', size: 11 }); const up = Y(S.f0) > b[1] + 26, yt = clamp(up ? Y(S.f0 + S.bw / 2) - 9 : Y(S.f0 - S.bw / 2) + 11, b[1] + 8, b[1] + b[3] - 8); pen.text(g, 'the pulse', p > 20 ? b[0] + 6 : b[0] + b[2] - 6, yt, { align: p > 20 ? 'left' : 'right', color: '#f0b7c9', size: 12 });
      }

      // ---------- step 2: columns by frequency ----------
      const ct = () => Math.cos(S.turn * D), st = () => Math.sin(S.turn * D), along = (x, y) => (x + .5 - W / 2) * MM * ct() + (y + .5 - W / 2) * MM * st(), heard = s => { const f = place.khz(S.Gx, s), o = Math.abs(f) > S.rb / 2; return `${fmt(s)} mm: ${f < 0 ? '−' : '+'}${fmt(Math.abs(f), 1)} kHz${o ? S.filt ? ', filtered out' : ', lands on the wrong side' : ''}`; };
      /** A line across the picture where the note is the same, cut at the edges. */
      function same(s) { const x0 = W / 2 - .5 + s * ct() / MM, y0 = W / 2 - .5 + s * st() / MM, dx = -st(), dy = ct(); let a = -400, b = 400; for (const [p, q] of [[x0, dx], [y0, dy]]) { if (Math.abs(q) < 1e-6) { if (p < 0 || p > W - 1) return null; continue; } const l = (0 - p) / q, r = (W - 1 - p) / q; a = Math.max(a, Math.min(l, r)); b = Math.min(b, Math.max(l, r)); } return a < b ? [[x0 + dx * a, y0 + dy * a], [x0 + dx * b, y0 + dy * b]] : null; }
      function columns() {
        const a = pic(); if (!a) return; if (!P) P = place.project(a, W, W, MM, S.turn); const F = fov(), o = new Uint8ClampedArray(W * W * 4); for (let j = 0, p = 0; j < W; j++) for (let i = 0; i < W; i++, p += 4) { const s = along(i, j); let q = s / F; const out = Math.abs(q) > .5; if (out && !S.filt) q -= Math.round(q); const col = note(q * 2); o[p] = out && S.filt ? 9 : col[0]; o[p + 1] = out && S.filt ? 18 : col[1]; o[p + 2] = out && S.filt ? 30 : col[2]; o[p + 3] = out && S.filt ? 205 : 18 + 100 * Math.min(1, Math.abs(q * 2)); }
        const [c0, c1] = level(), M = [-F / 2, F / 2].map(same).filter(Boolean).map(l => ({ line: l, width: 1.4, dash: [5, 4], color: '#dce8f3', exact: true })), my = same(S.at); if (my) M.push({ line: my, width: 2, exact: true, text: `${fmt(Math.abs(place.khz(S.Gx, S.at)), 1)} kHz ${S.at < 0 ? 'lower' : 'higher'}`, at: [clamp((my[0][0] + my[1][0]) / 2 + 4, 6, W - 74), clamp(Math.min(my[0][1], my[1][1]) + 14, 14, W - 20)] });
        big.caption(S.what === 'tubes' ? 'Three tubes of water' : 'Your slice', 'same colour, same note'); big.set({ a, w: W, h: W, mm: MM, wc: c0, ww: c1, over: { a: o }, win: false, key: 'f' + S.what }); big.marks(M); big.corner('tl', S.what === 'tubes' ? '' : cutOf().l);
        const ts = Float64Array.from({ length: 401 }, (_, i) => (i - 200) / 400), E = place.echo(P, S.Gx, ts, S.filt ? S.rb : 0); let mx = 1e-9; for (const [, v] of P) mx += v; const step = 1 / S.rb, dots = []; for (let i = Math.ceil(-.5 / step); i <= .5 / step; i++) dots.push(i * step); const Q = place.echo(P, S.Gx, Float64Array.from(dots), S.filt ? S.rb : 0), f1 = place.khz(S.Gx, S.at), mute = S.filt && Math.abs(f1) > S.rb / 2;
        ce.caption('The echo', 'its middle millisecond'); ce.set({ x: { label: 'Time from the middle of the echo (ms)', min: -.5, max: .5, ticks: [-.5, -.25, 0, .25, .5], name: 'Time', unit: 'ms' }, y: { label: 'signal', min: -1.05, max: 1.05, ticks: [-1, 0, 1] }, series: [{ name: 'your line alone, enlarged', color: 'var(--c3)', pts: Array.from(ts, t => [t, mute ? 0 : .45 * Math.cos(TAU * f1 * t)]), width: 1.2, fade: .9 }, { name: 'everything together', color: 'var(--wax)', pts: Array.from(ts, (t, i) => [t, E.re[i] / mx]), width: 1.8 }, { name: 'what is stored', color: 'var(--ink)', pts: dots.map((t, i) => [t, Q.re[i] / mx]), dots: true, r: 1.8, width: 0 }] });
        const r = place.readout(P, { G: S.Gx, bw: S.rb, n: H, filter: S.filt }), pm = P.reduce((q, [, v]) => Math.max(q, v), 1e-9) / MM, k = 1 / r.px / pm; cp.caption('After the Fourier transform', 'notes sorted by pitch = places'); cp.set({ x: { label: 'mm from the middle', min: -130, max: 130, ticks: [-100, -50, 0, 50, 100], name: 'Place', unit: 'mm' }, y: { label: 'signal', min: 0, max: Math.max(1.12, ...r.pts.map(q => q[1] * k * 1.05)) }, series: [{ name: 'what the scanner finds', color: 'var(--c3)', bars: true, barWidth: r.px, pts: r.pts.filter(q => Math.abs(q[0]) < 130).map(q => [q[0], q[1] * k]) }, { name: 'what is there', color: 'var(--ink)', pts: P.filter(q => Math.abs(q[0]) < 130).map(([x, v]) => [x, v / MM / pm]), width: 1.2 }], marks: [{ x: -F / 2, dash: true }, { x: F / 2, dash: true, text: Math.abs(F / 2) < 122 ? 'edge' : '' }] });
      }
      function hear(all) {
        const ac = App.audio(); if (!ac) { App.toast('This browser plays no sound here.'); return; } if (!P) return; const Rt = 22050, n = Rt * 1.5 | 0, b = ac.createBuffer(1, n, Rt), d = b.getChannelData(0), F = fov(), L1 = all ? P.filter((q, i) => i % 3 === 1 && Math.abs(q[0]) < (S.filt ? F / 2 : 1e9) && q[1] > 0) : [[S.at, 1]]; if (!L1.length || !all && S.filt && Math.abs(S.at) > F / 2) { App.toast('The filter lets nothing through from there.'); return; }
        for (const [x, m] of L1) { let q = x / F; q -= Math.round(q); const w = TAU * (760 + 1000 * q) / Rt, co = 2 * Math.cos(w); let y1 = Math.cos(-w * (n / 2 + 1)), y0 = Math.cos(-w * (n / 2)); for (let i = 0; i < n; i++) { d[i] += m * y0; const y2 = co * y0 - y1; y1 = y0; y0 = y2; } } let mx = 1e-9; for (const v of d) mx = Math.max(mx, Math.abs(v)); for (let i = 0; i < n; i++) d[i] *= .32 / mx * Math.min(1, i / 600, (n - i) / 600) * (all ? 1 : .5); const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start();
      }

      // ---------- step 3: rows by phase ----------
      function twist() {
        const a = pic(); if (!a) return; const [c0, c1] = level(), o = new Float32Array(W * W); for (let j = 0; j < W; j++) { const y = (j + .5 - W / 2) * MM, q = .5 + .5 * Math.cos(TAU * S.k * y / FOV); for (let i = 0; i < W; i++) o[j * W + i] = a[j * W + i] * q; } big.caption(S.what === 'tubes' ? 'Three tubes of water' : 'Your slice', S.k ? `step ${S.k > 0 ? '+' : '−'}${Math.abs(S.k)}: twisted ${Math.abs(S.k) === 1 ? 'once' : Math.abs(S.k) + ' times'}` : 'step 0: all rows in step'); big.set({ a: o, w: W, h: W, mm: MM, wc: c0, ww: c1, win: false, key: 't' + S.what }); big.marks([]); big.corner('tl', S.what === 'tubes' ? '' : cutOf().l);
        if (!L) L = place.lines(pic2(), H); R = place.upto(L, place.order(H, S.ord), S.m); const mid = S.ord === 'centre' || S.m > H / 2, gain = mid ? 1 : clamp(c1 / Math.max(1e-6, IL.quantile(R, .995) * 1.1), 1, 60); small.caption('Picture so far', `${S.m} of ${H} steps${gain > 1.4 ? `, brightened × ${fmt(gain)}` : ''}`); small.set({ a: R, w: H, h: H, mm: FOV / H, wc: c0 / gain, ww: c1 / gain, win: false, key: 'r' + S.what }); small.corner('tl', S.what === 'tubes' ? '' : cutOf().l); gr.caption('Head start', '13 rows side by side'); gr.redraw();
      }
      function rows(g, w, hh, view) {
        if (!L) return; const top = 52, bot = hh - 14, N = 13, cx = 34, hR = (bot - top) / N, r = Math.max(1, Math.min(13, hR / 2 - 1)); for (let i = 0; i < N; i++) { const q = TAU * S.k * (i - (N - 1) / 2) / H, cy = top + (i + .5) * hR; g.strokeStyle = '#3a5877'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); pen.arrow(g, cx, cy, cx + r * Math.sin(q), cy - r * Math.cos(q), { color: '#1fa08f', width: 1.8, head: 5 }); }
        const x0 = 104, x1 = w - 14, ph = (bot - top) / H, max = Math.max(...L.size, 1e-9), on = new Set(place.order(H, S.ord).slice(0, S.m)); view.map = { top, ph }; for (let q = 0; q < H; q++) { const k = H / 2 - 1 - q, v = L.size[k + H / 2] / max, len = Math.max(0, 1 + Math.log10(v + 1e-9) / 3.2); g.fillStyle = k === S.k ? '#ffe14d' : on.has(k) ? '#1fa08f' : '#33506f'; g.fillRect(x0, top + q * ph, Math.max(1, len * (x1 - x0)), Math.max(1, ph - .35)); }
        for (const k of [60, 30, 0, -30, -60]) pen.text(g, k > 0 ? '+' + k : fmt(k), x0 - 6, top + (H / 2 - 1 - k + .5) * ph, { align: 'right', color: '#93a9c0', size: 11 }); const yk = clamp(top + (H / 2 - 1 - S.k + .5) * ph, top + 8, bot - 8); pen.text(g, `step ${S.k > 0 ? '+' : S.k < 0 ? '−' : ''}${Math.abs(S.k)}`, x1, yk, { align: 'right', color: '#ffe14d', size: 12, halo: true }); pen.text(g, 'signal of each step', x1, top - 8, { align: 'right', color: '#93a9c0', size: 11 });
      }

      function pick(x, y, ph) { if (ph === 'hover') return; if (is('freq')) S.at = clamp(Math.round(along(x, y)), -165, 165); if (is('phase') && ph === 'move') S.k = clamp(Math.round((W / 2 - y) / 4), -64, 63); }
      function grab(x, y, ph, view) { const m = view.map; if (ph === 'hover' || !m) return; if (is('slice') && m.b) S.f0 = clamp(Math.round((50 - (y - m.b[1]) / m.b[3] * 100) * 2) / 2, -50, 50); if (is('phase') && m.top) { S.run = false; S.k = clamp(Math.round(H / 2 - 1.5 - (y - m.top) / m.ph + .5), -64, 63); } }
      function draw() {
        if (is('slice')) { gr.caption('Frequency', 'drag up or down'); gr.redraw(); show3d(); if (A) { small.caption('What the pulse excites', `${fmt(thick(), 1)} mm at ${pos() < 0 ? '−' : '+'}${fmt(Math.abs(pos()))} mm`); small.set({ a: A, w: W, h: W, mm: MM, wc, ww, win: false, key: 's' + S.pl }); small.marks([]); small.corner('tl', cutOf().l); scr.g.clearRect(0, 0, W, W); const d = small.og.getImageData(0, 0, W, W), s = document.createElement('canvas'); s.width = s.height = W; for (let i = 0; i < A.length; i++) if (A[i] < .05) d.data[i * 4 + 3] = 0; s.getContext('2d').putImageData(d, 0, 0); scr.g.drawImage(s, 0, 0); scr.flush(); sc.invalidate(); } }
        else if (is('freq')) columns(); else twist(); c.touch();
      }
      function arrange() { const show = (v, on) => { v.el.style.display = on ? '' : 'none'; }; show(sc, is('slice')); show(big, !is('slice')); show(gr, !is('freq')); show(ce, is('freq')); show(cp, is('freq')); show(small, !is('freq')); gr.map = null; requestAnimationFrame(() => { for (const v of [sc, big, gr, ce, small, cp]) if (v.resized && v.el.style.display !== 'none') v.resized(); }); }
      const say = s => (s > 90 ? fmt(s / 60, 1) + ' min' : fmt(s, 1) + ' s'), fat = 3.5 * 1.5 * IL.mr.GAMMA / 1000;

      c.console(ui.group('What writes the address?', ui.seg('mode', null, [['slice', '1. The slice'], ['freq', '2. The columns'], ['phase', '3. The rows']])),
        ui.group('Cut', ui.seg('pl', null, Object.entries(CUT).map(([k, v]) => [k, v.n]), { when: when('slice') }), ui.slider('tilt', 'Tilt', -40, 40, 1, { unit: '°', when: s => s.mode === 'slice' && s.pl === 'o' })), ui.group('Slice gradient', ui.slider('Gs', 'Strength', 3, 25, .5, { unit: 'mT/m', when: when('slice') })), ui.group('Radio pulse', ui.slider('bw', 'Bandwidth', .5, 10, .1, { unit: 'kHz', when: when('slice') }), ui.slider('f0', 'Tuned to', -50, 50, .5, { unit: 'kHz', when: when('slice') })),
        ui.group('Reading', ui.slider('Gx', 'Gradient', 1, 12, .1, { unit: 'mT/m', when: when('freq') }), ui.slider('rb', 'Bandwidth', 12.8, 128, 6.4, { unit: 'kHz', when: when('freq') }), ui.slider('turn', 'Direction', 0, 90, 5, { unit: '°', when: when('freq') })), ui.group('Receiver', ui.toggle('filt', 'Filter first', { when: when('freq') }), ui.row(ui.button('Hear the line', () => hear(false), { when: when('freq') }), ui.button('Hear all', () => hear(true), { when: when('freq') }))),
        ui.group('Phase steps', ui.slider('k', 'Step', -64, 63, 1, { when: when('phase') }), ui.slider('m', 'Measured so far', 1, H, 1, { when: when('phase') }), ui.seg('ord', null, [['centre', 'Middle first'], ['linear', 'From one edge']], { when: when('phase') }), ui.button('Measure all', () => { S.m = 1; S.run = true; }, { go: true, when: when('phase') })), ui.group('Object', ui.seg('what', null, [['head', 'Your slice'], ['tubes', 'Three tubes']], { when: when('freq', 'phase') })),
        ui.group('Now', ui.read(() => is('slice') ? [['Thickness', fmt(thick(), 1) + ' mm'], ['Place', (pos() < 0 ? '−' : '+') + fmt(Math.abs(pos())) + ' mm'], ['Per millimetre', fmt(place.khz(S.Gs, 1) * 1000) + ' Hz'], ['Length of the pulse', '≈ ' + fmt(4 / S.bw, 1) + ' ms', 4 / S.bw > 5 ? 'warn' : ''], ['Slice of the fat', fmt(place.mm(S.Gs, fat), 1) + ' mm off', place.mm(S.Gs, fat) > thick() * .3 ? 'warn' : '']] : is('freq') ? [['Field of view', fmt(fov()) + ' mm', fov() < 200 && S.what === 'head' ? 'warn' : ''], ['Pixel', fmt(fov() / H, 2) + ' mm'], ['Reading takes', fmt(H / S.rb, 1) + ' ms'], ['Per pixel', fmt(S.rb / H * 1000) + ' Hz'], ['Fat lands', fmt(fat / S.rb * H, 1) + ' pixels off']] : [['Twists', fmt(Math.abs(S.k))], ['Stripe every', S.k ? fmt(FOV / Math.abs(S.k), 1) + ' mm' : 'none'], ['Time at TR 500 ms', say(S.m * TR / 1000)], ['Finest stripe so far', S.ord === 'centre' ? fmt(FOV / Math.max(1, S.m / 2), 1) + ' mm' : S.m > 64 ? '3.8 mm' : '3.8 mm, no middle yet', S.ord === 'linear' && S.m <= 64 ? 'warn' : '']])));
      tub = tubes(); tubHalf = shrink(tub);
      return {
        update(d) { if (d.first || d.has('mode')) arrange(); if (d.has('what') || d.has('turn')) fresh(); if (d.first || ['pl', 'tilt', 'Gs', 'bw', 'f0'].some(k => d.has(k))) cut(); if (d.has('mode') && !is('phase') && S.run) S.run = false; draw(); },
        frame(t, dt) { if (!S.run || !is('phase') || !L) return; if (App.still.matches) { S.m = H; S.run = false; return; } clock += Math.min(dt, .1) * (S.m < 24 ? 9 : 34); if (clock < 1) return; const n = Math.floor(clock); clock -= n; const m = Math.min(H, S.m + n); S.k = place.order(H, S.ord)[m - 1]; S.m = m; if (m === H) S.run = false; },
        values: () => ({ thick: fmt(thick(), 1) + ' mm', pos: (pos() < 0 ? '−' : '+') + fmt(Math.abs(pos())) + ' mm', per: fmt(place.khz(S.Gs, 1) * 1000) + ' Hz per mm', fov: fmt(fov()) + ' mm', pix: fmt(fov() / H, 2) + ' mm', read: fmt(H / S.rb, 1) + ' ms', hz: fmt(S.rb / H * 1000) + ' Hz per pixel', time: say(S.m * TR / 1000), twist: fmt(Math.abs(S.k)), T: thick(), Q: pos(), F: fov(), Z: S.rb / H * 1000 }),
      };
    },
  });
  const R = String.raw;
  App.text.place = {
    read: R`
## One coil, three addresses
The coil hears the whole head at the same moment. It cannot point anywhere. The place has to be written into the signal itself, and all three gradients do it with one trick: **they make the field, and so the note of the protons, depend on the place**.
| Step | When the gradient is on | What it writes | What it costs |
| [[1. Slice\|mode=slice;pl=z;f0=13]] | during the radio pulse | only one slab answers | a thin slice needs a strong gradient or a long pulse |
| [[2. Columns\|mode=freq;what=head;turn=0]] | during the echo | every column has its own note | a few milliseconds |
| [[3. Rows\|mode=phase;k=5;what=head]] | shortly, in between | every row gets a head start | **one repetition for every line** |

! Columns are free, rows cost time. That is why scan time counts the phase steps, and why phase runs along the shorter side of the body.

## Which gradient for which cut?
| Cut | Slice gradient | Other names |
| [[Axial\|mode=slice;pl=z]] | z, along the tube | transverse |
| [[Sagittal\|mode=slice;pl=x;f0=0]] | x, right to left | |
| [[Coronal\|mode=slice;pl=y;f0=0]] | y, front to back | |
| [[Tilted\|mode=slice;pl=o;tilt=20;f0=8]] | two or three together | oblique, for the heart, the knee, the temporal lobe |
Nobody has to turn the patient or a detector. The two directions that are left over become columns and rows, in the order you choose.

## At the console
- **Slice thickness and position** set the slice gradient and the tuning of the pulse. The table does not move for the next slice.
- **Field of view** sets the reading gradient. [[A small field needs a strong gradient|mode=freq;what=head;turn=0;Gx=10;filt=true]].
- **Bandwidth** sets how fast the echo is read. [[Low bandwidth|mode=freq;what=head;Gx=2.5;rb=25.6]] is quiet, but fat lands further from its place.
- **Phase direction** decides where wrap-around and movement ghosts go: always from row to row. [[See both|@mrartifacts:a=wrap;dir=ap]].

## Wrap-around
Two places can have the same note after sampling. [[Switch the filter off and shrink the field|mode=freq;what=head;turn=0;Gx=10;filt=false]]: each side of the head lands on the opposite side of the picture. From column to column, along frequency, the scanner stops this with a filter and by reading more samples than you ask for, which costs no time. From row to row, along phase, it would have to measure more steps. That takes longer, so there you see it.

## Three-dimensional scans
A thick slab is excited, and a second phase gradient divides it into thin slices. Every extra slice costs another set of repetitions, so this needs a [[short TR|@steady:mode=fam;kind=spoiled;view=head]] or a very long train of echoes. The gain is thin slices without gaps and signal from the whole slab at every pulse.`,
    physics: R`
## What a gradient is
The field always points along the tube. A gradient only makes it a little **stronger on one side and weaker on the other**. That is what the arrows beside the head show.
$$ f(x) = \frac{\gamma}{2\pi} \, (B_0 + G_x \, x) $$
= Change of the note now | per

## The slice
A pulse contains a band of frequencies. Only protons whose note lies in that band are tipped:
$$ \Delta z = \frac{BW_{pulse}}{\frac{\gamma}{2\pi} \, G_z} \qquad z_0 = \frac{f_0}{\frac{\gamma}{2\pi} \, G_z} $$
= Thickness | thick
= Place | pos
Two ways lead to a thin slice. [[A stronger gradient|mode=slice;Gs=20;bw=2]] is the usual one. [[A narrower band|mode=slice;Gs=10;bw=1]] works too, but a narrow band needs a long pulse, and TE grows.

Fat sings 3.5 millionths lower than water. So the slice of the fat lies beside the slice of the water. With a [[weak gradient and a narrow band|mode=slice;Gs=3;bw=0.5]] they hardly overlap.

## The columns
During the echo the reading gradient is on, and the signal is the sum of all notes:
$$ S(t) = \int P(x) \, e^{-2\pi i \, \frac{\gamma}{2\pi} G_x x \, t} \, dx $$
P(x) is the profile: everything that lies on one line, added up. The Fourier transform turns S(t) back into P(x). [[Three tubes|mode=freq;what=tubes;turn=0]] make it easy to see.
$$ FOV = \frac{BW}{\frac{\gamma}{2\pi} \, G_x} \qquad T_{read} = \frac{N}{BW} $$
= Field of view | fov
= Pixel | pix
= Reading time | read
= Bandwidth per pixel | hz

## Turn the gradient
[[Turn the reading direction|mode=freq;what=tubes;turn=45]] and you get the profile from another side. Enough of these make a picture, exactly as in CT. [[Radial sequences|@kspace:mode=path;kind=radial;shots=64]] still work this way, and the first MR pictures did too.

## The rows
Why not a second gradient during the echo? Because both together are only one gradient in a slanted direction: one note cannot carry two numbers. So the row is written into the **phase**, before the echo:
$$ \varphi(y) = 2\pi \, k \, \frac{y}{FOV} \qquad k = -\frac{N}{2} \dots \frac{N}{2} - 1 $$
Step k twists the picture k times. The signal of that step says how much of the picture has **this stripe pattern**. One step alone tells you nothing about a row. All steps together can be sorted by a second Fourier transform.
- [[Step 0|mode=phase;k=0]]: all rows in step, the loudest signal. It carries brightness and contrast.
- [[Step 60|mode=phase;k=60]]: neighbouring rows are nearly opposite. The signal is weak and carries the edges.
- [[Middle first, 20 steps|mode=phase;ord=centre;m=20]]: a blurred picture with the right contrast. [[From the edge, 40 steps|mode=phase;ord=linear;m=40]]: only edges.
= Time for the steps measured so far | time

This is the same thing as moving through [[k-space|@kspace:mode=sample;keep=centre;size=20]], one line per step.`,
    build: R`
## All three steps in 30 lines
${'```'}python
import numpy as np

gamma = 42.577                      # kHz per mT, the same number as MHz per tesla
n, fov = 128, 0.24                  # samples and field of view in metres
x = (np.arange(n) - n / 2) * fov / n
X, Y = np.meshgrid(x, x)
picture = 1.0 * (np.hypot(X, Y / 1.2) < 0.08)      # a head
picture[np.hypot(X - 0.03, Y + 0.02) < 0.012] = 2  # a lesion, left and in front

# 1. slice: gradient and tuning from thickness and place
thickness, place, bandwidth = 5.0, 30.0, 2.0       # mm, mm, kHz
g_slice = bandwidth / (gamma * thickness) * 1000   # mT/m
f0 = gamma * g_slice * place / 1000                # kHz
print(f"slice gradient {g_slice:.1f} mT/m, pulse {f0:+.1f} kHz")

# 2. and 3.: one echo for every phase step
bw = 51.2                                          # kHz over the whole field of view
g_read = bw / (gamma * fov)                        # mT/m
t = (np.arange(n) - n / 2) / bw                    # ms
lines = []
for k in range(-n // 2, n // 2):
    twisted = picture * np.exp(-2j * np.pi * k * Y / fov)          # head start of the rows
    columns = twisted.sum(axis=0)                                  # the coil adds up everything
    notes = gamma * g_read * x                                     # kHz of every column
    lines.append(np.exp(-2j * np.pi * np.outer(t, notes)) @ columns)
kspace = np.array(lines)

image = np.abs(np.fft.fftshift(np.fft.ifft2(np.fft.ifftshift(kspace))))
row, col = np.unravel_index(image.argmax(), image.shape)
print(f"brightest at x {x[col]*1000:+.0f} mm, y {x[row]*1000:+.0f} mm")
${'```'}
The coil never sees a position. The two lines with ${'`'}exp${'`'} write it into the signal, the inverse Fourier transform reads it again.

## What the file tells you
| Tag | Name | Use |
| (0018,1312) | In-plane Phase Encoding Direction | ROW or COL: where to expect ghosts and wrap-around |
| (0018,0095) | Pixel Bandwidth | Hz per pixel. Fat is shifted by 224 Hz (1.5 T) or 447 Hz (3 T) divided by this value |
| (0018,0089) | Number of Phase Encoding Steps | what was really measured |
| (0018,1310) | Acquisition Matrix | measured matrix. Rows and columns of the file may be larger, filled up with zeros |
| (0018,0094) | Percent Phase Field of View | a rectangular field saves steps |
| (0018,0050), (0018,0088) | Slice Thickness, Spacing Between Slices | the gap is the difference |
| (0020,0037) | Image Orientation (Patient) | the two directions left over by the slice gradient |

## Why software cares
- **Gradients are not perfectly straight.** Far from the centre places are slightly wrong. Scanners correct it. Siemens writes DIS2D or DIS3D in Image Type, other makers mark it elsewhere or not at all. Radiotherapy planning and volume measurements need the corrected pictures.
- **AI on resampled data.** Interpolated pixels look like detail but are not. Compare the acquisition matrix with rows and columns before you train on "high resolution".
- **Flipping a picture to train a network** can make pictures that no scanner makes. A mirror image along the frequency direction puts the fat on the other side of the water, and a quarter turn sends the ghosts along the wrong axis. For tasks that depend on artefacts, mirror only along phase.`,
    try: [
      ['Make the slice 3 mm or thinner without making the pulse longer than 2 ms', (S, v) => S.mode === 'slice' && v.T <= 3.05 && S.bw >= 2],
      ['Cut a sagittal slice through the middle of the head', (S, v) => S.mode === 'slice' && S.pl === 'x' && Math.abs(v.Q) <= 3],
      ['Columns: switch the filter off and make the head wrap around', (S, v) => S.mode === 'freq' && !S.filt && S.what === 'head' && v.F < 135 && S.turn < 20],
      ['Columns: keep a field of about 240 mm, but read with less than 250 Hz per pixel', (S, v) => S.mode === 'freq' && Math.abs(v.F - 240) <= 12 && v.Z < 250],
      ['Rows: get a recognisable head from 24 steps or fewer', (S) => S.mode === 'phase' && S.ord === 'centre' && S.m <= 24 && S.m >= 6],
    ],
  };
})();
