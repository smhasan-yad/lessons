// The chart of nuclides: every known nucleus, how it decays, its levels and lines, and which one suits which job.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen, h, store } = App, { atom: A, NUC, SYM, V, clamp, lerp, TAU } = IL, INK = '#dce8f3', DIM = 'rgba(220,232,243,.66)', WAX = '#ffe14d', PINK = '#ff86b4';
  const COL = { s: '#f4f9fe', b: '#3e8fe0', p: '#e0567f', e: '#f08a9f', a: '#e9b23a', f: '#6fae3c', r: '#d8861c', n: '#9880ee', u: '#5d7086', i: '#1fa08f' }, KIND = { 'b-': 'Beta minus', 'b+': 'Beta plus', ec: 'Electron capture', it: 'Isomeric transition', a: 'Alpha', f: 'Spontaneous fission', p: 'Proton emission', n: 'Neutron emission' };
  const USE = { 'Tc-99m': 'Eight out of ten scans on a gamma camera', 'Mo-99': 'In the generator that gives Tc-99m', 'I-123': 'Thyroid and dopamine transporter scans', 'I-125': 'Laboratory tests; seeds for the prostate', 'I-131': 'Treats thyroid cancer and overactive thyroids', 'I-124': 'Slow PET tracers', 'In-111': 'White cells, spinal fluid: scans over days', 'Ga-67': 'Older scans for infection and lymphoma', 'Ga-68': 'PET of neuroendocrine tumours and prostate', 'Ge-68': 'In the generator that gives Ga-68', 'Tl-201': 'Heart muscle', 'F-18': 'FDG and most other PET tracers', 'C-11': 'PET research beside a cyclotron', 'N-13': 'Ammonia for blood flow in the heart', 'O-15': 'Water for blood flow in the brain', 'Rb-82': 'PET of the heart from a generator', 'Sr-82': 'In the generator that gives Rb-82', 'Rb-81': 'In the generator that gives Kr-81m', 'Kr-81m': 'A gas to breathe in', 'Xe-133': 'A gas to breathe in, now rare', 'Lu-177': 'Treats neuroendocrine tumours and prostate cancer', 'Y-90': 'Beads for liver tumours', 'Sm-153': 'Pain from bone metastases', 'Sr-89': 'Pain from bone metastases', 'Sr-90': 'Parent of Y-90; check sources', 'Ra-223': 'Bone metastases of prostate cancer', 'Ac-225': 'Alpha therapy in trials', 'Ra-226': 'The first source in medicine; in the ground', 'Rn-222': 'The gas behind half of the natural dose', 'K-40': 'In every banana, and in you', 'C-14': 'Breath test for Helicobacter; dating bones', 'H-3': 'Laboratory tracer', 'P-32': 'Once used for blood disease', 'Co-60': 'Gamma Knife; once the main radiotherapy source', 'Co-57': 'Flat sources to test gamma cameras', 'Cs-137': 'Test source for dose calibrators', 'Ir-192': 'Brachytherapy', 'Zr-89': 'PET with antibodies', 'Cu-64': 'PET, and therapy with Cu-67', 'Na-22': 'Test source for PET', 'Cr-51': 'Red cells, kidney function', 'Se-75': 'Loss of bile acids (SeHCAT)', 'Ba-133': 'Test source for dose calibrators', 'Ho-166': 'Beads for liver tumours that MR can see', 'At-211': 'Alpha therapy in trials', 'Tb-161': 'Like Lu-177, with extra Auger electrons', 'Re-188': 'Therapy from a generator', 'Am-241': 'Smoke detectors; test source' };
  const ISO = { 'Tc-99': ['Tc-99m', 142.684], 'Kr-81': ['Kr-81m', 190.6] };
  const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);
  const life = s => { if (s === Infinity) return 'stable'; if (!(s > 0)) return 'not measured'; const Y = 31557600, f = v => v >= 100 ? fmt(v) : sig(v, v < 10 ? 2 : 3); return s < 1e-12 ? 'under a picosecond' : s < 1e-9 ? f(s * 1e12) + ' ps' : s < 1e-6 ? f(s * 1e9) + ' ns' : s < 1e-3 ? f(s * 1e6) + ' µs' : s < 1 ? f(s * 1e3) + ' ms' : s < 150 ? f(s) + ' s' : s < 7200 ? f(s / 60) + ' min' : s < 172800 ? f(s / 3600) + ' h' : s < 2 * Y ? f(s / 86400) + ' days' : s < 1e6 * Y ? f(s / Y) + ' years' : s < 1e9 * Y ? f(s / Y / 1e6) + ' million years' : s < 1e12 * Y ? f(s / Y / 1e9) + ' billion years' : 'about 10' + sup(Math.round(Math.log10(s / Y))) + ' years'; };
  const tiny = s => { if (!(s > 0)) return '?'; const Y = 31557600; if (s > 1e12 * Y) return '10' + sup(Math.round(Math.log10(s / Y))) + ' y'; const U = [[1e9 * Y, 'Gy'], [1e6 * Y, 'My'], [1e3 * Y, 'ky'], [Y, 'y'], [86400, 'd'], [3600, 'h'], [60, 'min'], [1, 's'], [1e-3, 'ms'], [1e-6, 'µs'], [1e-9, 'ns'], [1e-12, 'ps']], u = U.find(q => s >= q[0]); return u ? (s / u[0] >= 100 ? fmt(s / u[0]) : sig(s / u[0], 3)) + ' ' + u[1] : '< 1 ps'; };
  const parse = n => { const m = /^([A-Z][a-z]?)-(\d+)(m?)$/.exec(n) || [0, 'Tc', '99', 'm'], Z = SYM.indexOf(m[1]); return { n, Z, A: +m[2], N: m[2] - Z, iso: !!m[3] }; };
  /** Everything known about a nuclide: { Z, N, A, T, main (its first mode), q (table entry) } */
  function look(n) { const o = parse(n), q = NUC[n], b = A.nuclide(o.Z, o.N) || { mode: 'u', T: NaN, be: 0, share: 0 }; o.q = q; o.b = b; o.T = q ? q.T : b.T; o.main = o.iso ? 'it' : q ? { 'B-': 'b-', IT: 'it', A: 'a', EC: 'ec' }[q.modes[0][0]] || ((q.bp || []).reduce((a, x) => a + x[2], 0) >= (q.ec || []).reduce((a, x) => a + x[0], 0) ? 'b+' : 'ec') : { b: 'b-', p: o.Z < 40 ? 'b+' : 'ec', e: 'ec', a: 'a', f: 'f', r: 'p', n: 'n' }[b.mode] || ''; return o; }
  const pick = (L, w, r) => { let s = L.reduce((a, x) => a + w(x), 0) * r(); for (const x of L) if ((s -= w(x)) <= 0) return x; return L[L.length - 1]; };
  /** One decay at random: { kind, E keV of the particle, gammas: [[keV, 'x'|'g'|'e']], to: name of the daughter } */
  function roll(n, r) {
    const o = look(n), q = o.q, step = { 'b-': [1, -1], 'b+': [-1, 1], ec: [-1, 1], a: [-2, -2], it: [0, 0], p: [-1, 0], n: [0, -1] }; let kind = o.main, E = 0, lev = 0; if (!kind) return null; const g = [];
    if (q) {
      if (kind === 'it') lev = q.g[0][2]; else { const all = [...(q.bm || []).map(x => ['b-', x[0], x[2], x[3]]), ...(q.bp || []).map(x => ['b+', x[0], x[2], x[3]]), ...(q.ec || []).map(x => ['ec', 0, x[0], x[1]]), ...(q.al || []).map(x => ['a', x[0], x[1], x[2]])]; if (all.length) [kind, E, , lev] = pick(all, x => x[2], r); }
      let d = parse(n), to = A.label(d.Z + step[kind][0], d.N + step[kind][1]); const iso = ISO[to]; for (let i = 0; i < 6 && lev > 1; i++) { if (iso && kind !== 'it' && Math.abs(lev - iso[1]) < 3) { to = iso[0]; break; } const C = (q.g || []).filter(x => Math.abs(x[2] - lev) < 1.2); if (!C.length) break; const x = pick(C, y => y[1] * (1 + y[4]), r); g.push(r() < 1 / (1 + x[4]) ? [x[0], 'g'] : [x[0], 'e']); lev = x[3]; }
      if (kind === 'ec' && r() < .7) { const K = IL.ELEM[d.Z - 1]; if (K && K[2]) g.push([K[2][0], 'x']); } return { kind, E, gammas: g.slice(0, 3), to };
    }
    if (kind === 'f') return { kind, E: 0, gammas: [], to: null }; return { kind, E: 0, gammas: [], to: A.label(o.Z + step[kind][0], o.N + step[kind][1]) };
  }
  /** Where a nuclide ends up: the names of the chain, most likely way. */
  function chain(n) { const out = [n]; let cur = n; for (let i = 0; i < 18; i++) { const o = look(cur), s = { 'b-': [1, -1], 'b+': [-1, 1], ec: [-1, 1], a: [-2, -2], it: [0, 0], p: [-1, 0], n: [0, -1] }[o.main]; if (!s || o.T === Infinity) break; let to = A.label(o.Z + s[0], o.N + s[1]); if (!to || !A.nuclide(o.Z + s[0], o.N + s[1])) break; if (ISO[to] && o.main !== 'it') to = ISO[to][0]; out.push(to); cur = to; } return out; }
  const sum = L => L.reduce((a, b) => a + b, 0), photons = q => (q && q.g || []).filter(x => x[1] > .005).sort((a, b) => b[1] - a[1]), beta = q => sum((q && q.bm || []).map(x => x[2])), plus = q => sum((q && q.bp || []).map(x => x[2]));
  const JOBS = [
    ['A routine bone scan on a gamma camera', 'Tc-99m', '140.5 keV, 6 hours, no beta particles, and it comes from a generator every morning.', o => !photons(o.q).some(x => x[0] > 95 && x[0] < 260) ? 'A gamma camera wants photons between about 100 and 250 keV.' : beta(o.q) > .2 ? 'The camera would see it, but its beta particles add dose and no picture.' : 'It would work, but it is dear and not at hand every morning.'],
    ['Destroy the rest of a thyroid after surgery', 'I-131', 'The thyroid takes up iodine by itself, and the beta particles do the work over days.', o => o.Z !== 53 ? 'The thyroid asks for iodine.' : 'The right element, but it sends no beta particles that could destroy something.'],
    ['PET of a tumour, the tracer comes from two hours away', 'F-18', 'With 110 minutes, about half survives the drive.', o => plus(o.q) < .1 ? 'PET needs positrons.' : o.T < 5000 ? `After two hours only ${sig(100 * .5 ** (7200 / o.T), 2)} % is left.` : o.T > 2e4 ? 'It would survive the drive, but it stays in the patient for days.' : 'Close. But look for one with more positrons.'],
    ['PET of the heart without a cyclotron, twice in ten minutes', 'Rb-82', 'It comes from a strontium-82 generator and is gone in minutes, so rest and stress fit into one visit.', o => plus(o.q) < .1 ? 'PET needs positrons.' : o.T > 900 ? 'The second scan would still see the first.' : 'Short enough, but it needs a cyclotron next door.'],
    ['Kill cells in bone metastases and spare the marrow beside them', 'Ra-223', 'Alpha particles stop within a tenth of a millimetre, and radium behaves like calcium.', o => o.main !== 'a' && !(o.q && o.q.al) ? 'Beta particles fly millimetres, into the marrow. Something with a shorter reach is needed.' : 'An alpha emitter, but it does not go to bone by itself.'],
    ['Picture of the dopamine transporters: needs hours, and must be iodine', 'I-123', '159 keV suits the camera, 13 hours allow the wait, and no beta particles.', o => o.Z !== 53 ? 'This drug only works with iodine.' : o.A === 125 ? 'Its 27 to 35 keV hardly leave the head.' : o.A === 131 ? 'Beta particles add dose, and 364 keV goes through the walls of the collimator.' : 'It lives for days and sends positrons. That is a job for PET.'],
    ['Treat a neuroendocrine tumour and see where the dose went', 'Lu-177', 'Beta particles with a short reach for the tumour, and gamma rays of 113 and 208 keV for the camera.', o => beta(o.q) < .2 && !(o.q && o.q.al) ? 'Nothing in it that would treat a tumour.' : !photons(o.q).some(x => x[0] > 95 && x[0] < 260 && x[1] > .03) ? 'It could treat, but the camera would see little of it.' : 'Think of the metal that is used with DOTA peptides.'],
  ];

  App.station({
    id: 'nucleus', title: 'The chart of nuclides', nav: 'Nuclides and their decay', find: 'nuclide chart isotope isotone isobar isomer radioactive decay beta minus beta plus positron electron capture alpha isomeric transition gamma metastable half-life binding energy stability decay scheme decay chain technetium iodine fluorine lutetium radium internal conversion',
    lede: 'Every square is one kind of nucleus. Its place on this map decides how it decays, and how it decays decides what you can use it for.',
    state: { n: 'Tc-99m', col: 'mode', zoom: 'all', low: 'scheme', follow: true },
    build(c) {
      const { S, ui } = c; c.layout('"b b" 1.22fr "a c" 1fr / minmax(0,1fr) minmax(0,1.12fr)'); const rnd = IL.rng(12);
      const map = c.graphic('b', { cap: 'All known nuclides', paint: paintMap, onPick: pickMap, cursor: 'grab' }), sc = c.scene('a', { eye: [20, -190, 46], at: [0, 0, 0], min: 60, max: 460, fov: 36, tick }), sch = c.graphic('c', { cap: 'Decay scheme', paint: paintScheme }), ch = c.chart('c', { cap: 'What comes out' }), panel = c.panel('c'); panel.classList.add('faultbox', 'mrs');
      let cur = look(S.n), way = chain(S.n), ev = null, clock = 0, auto = false, ready = false; const seen = new Set(), kinds = new Set(), done = new Set(store.get('nuc.jobs') || []);

      // ---------- the map ----------
      const cells = []; for (let Z = 0; Z <= 118; Z++) for (let N = 0; N <= 180; N++) { const q = A.nuclide(Z, N); if (q) cells.push(q); } const MED = Object.keys(NUC).map(parse), cam = { x: 88, y: 59, k: 0 }, goal = { x: 88, y: 59, k: 3 }; let hov = null, moved = false, down = null, free = false, was = '';
      const full = () => Math.min((map.w - 30) / 181, (map.h - 40) / 121), RAMP = [[26, 44, 92], [30, 110, 150], [60, 170, 130], [210, 200, 80], [250, 240, 200]], ramp = u => { const x = clamp(u, 0, 1) * 4, i = Math.min(3, x | 0), f = x - i; return `rgb(${RAMP[i].map((v, j) => Math.round(lerp(v, RAMP[i + 1][j], f))).join(',')})`; };
      const paintOf = q => S.col === 'mode' ? COL[q.mode] : S.col === 'life' ? q.mode === 's' ? '#ffffff' : q.T > 0 ? ramp((Math.log10(q.T) + 3) / 18) : '#34465c' : q.be ? ramp((q.be - 6900) / 1900) : '#34465c';
      function aimAt(now) { free = false; const wide = S.zoom === 'all', o = cur; if (wide) Object.assign(goal, { k: full(), x: 90 - (map.w / full() - 181) * .28, y: 59 }); else Object.assign(goal, { k: S.zoom === 'mid' ? 13 : 46, x: o.N + .5, y: o.Z + .5 }); if (now || App.still.matches) Object.assign(cam, goal); }
      const X = N => map.w / 2 + (N - cam.x) * cam.k, Y = Z => (map.h + 26) / 2 - (Z - cam.y) * cam.k;
      function paintMap(g, w, H) {
        if (was !== w + ',' + H) { was = w + ',' + H; if (!free) aimAt(true); } const k = cam.k, gap = k > 9 ? 1.2 : k > 5 ? .6 : 0, big = k > 24; g.save(); g.beginPath(); g.rect(0, 24, w, H - 24); g.clip();
        const n0 = cam.x - w / 2 / k - 1, n1 = cam.x + w / 2 / k + 1, z0 = cam.y - H / k, z1 = cam.y + H / k; for (const q of cells) { if (q.N < n0 || q.N > n1 || q.Z < z0 || q.Z > z1) continue; g.fillStyle = paintOf(q); g.fillRect(X(q.N) + gap, Y(q.Z + 1) + gap, k - 2 * gap + (gap ? 0 : .5), k - 2 * gap + (gap ? 0 : .5)); if (big) { const dark = S.col === 'mode' ? q.mode === 's' || q.mode === 'a' : S.col === 'life' ? q.mode === 's' || (Math.log10(q.T) + 3) / 18 > .56 : (q.be - 6900) / 1900 > .56, ink = dark ? '#0f1c2d' : '#ffffff', x = X(q.N + .5), y = Y(q.Z + .5); pen.text(g, `${SYM[q.Z]}-${q.A}`, x, y - 6, { size: Math.min(13, k * .28), bold: true, align: 'center', color: ink }); if (k > 38) pen.text(g, q.mode === 's' ? q.share ? sig(q.share, 3) + ' %' : 'stable' : tiny(q.T), x, y + 9, { size: Math.min(10.5, k * .23), align: 'center', color: ink }); } }
        // magic numbers and the line of equal numbers
        const line = (a, b, o) => pen.line(g, [[X(a[0]), Y(a[1])], [X(b[0]), Y(b[1])]], o); line([0, 0], [100, 100], { color: 'rgba(220,232,243,.5)', width: 1, dash: [5, 5] }); if (k < 24) { for (const m of [20, 28, 50, 82]) { line([m * .6, m + .5], [m * 2.1 + 6, m + .5], { color: 'rgba(255,225,77,.36)', width: 1 }); } for (const m of [20, 28, 50, 82, 126]) line([m + .5, m * .45 - 4], [m + .5, Math.min(112, m * .95 + 6)], { color: 'rgba(255,225,77,.36)', width: 1 }); }
        // nuclides used in medicine
        for (const m of MED) { const x = X(m.N), y = Y(m.Z + 1); if (x < -k || x > w || y < -k || y > H) continue; if (big) { g.strokeStyle = WAX; g.lineWidth = 2; g.strokeRect(x + 1.5, y + 1.5, k - 3, k - 3); } else { g.beginPath(); g.arc(x + k / 2, y + k / 2, Math.max(2.2, k * .34), 0, 7); g.fillStyle = WAX; g.fill(); g.strokeStyle = '#14253a'; g.lineWidth = 1; g.stroke(); } }
        // the way down
        const P = way.map(parse).map(o => [X(o.N + .5), Y(o.Z + .5)]); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1) continue; if (k > 24) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L * k, (b[1] - a[1]) / L * k]; pen.arrow(g, a[0] + u[0] * .5, a[1] + u[1] * .5, b[0] - u[0] * .42, b[1] - u[1] * .42, { color: '#ffffff', width: 3 }); } else if (k > 9) pen.arrow(g, ...a, ...b, { color: '#ffffff', width: 2 }); else pen.line(g, [a, b], { color: '#ffffff', width: 1.6 }); }
        const s = Math.max(k, 7), x = X(cur.N + .5), y = Y(cur.Z + .5); g.strokeStyle = '#ffffff'; g.lineWidth = 2.6; g.strokeRect(x - s / 2 - 1.5, y - s / 2 - 1.5, s + 3, s + 3); if (!big) pen.text(g, S.n, x + (x < w - 80 ? s / 2 + 6 : -s / 2 - 6), y - s / 2 - 5, { size: 14, bold: true, color: '#ffffff', halo: '#122138', align: x < w - 80 ? 'left' : 'right' }); g.restore();
        // axes and legend
        if (k > 9) { g.fillStyle = 'rgba(15,28,45,.86)'; g.fillRect(0, 24, 27, H - 24); g.fillRect(27, H - 17, w - 27, 17); }
        const step = [1, 2, 5, 10, 20, 50].find(v => v * k > 44) || 50; for (let n = Math.ceil(n0 / step) * step; n < n1; n += step) if (n >= 0 && X(n) > 30 && X(n) < w - 74) pen.text(g, String(n), X(n + .5), H - 8, { size: 11, align: 'center', color: DIM }); for (let z = Math.ceil(z0 / step) * step; z < z1; z += step) if (z >= 0 && Y(z) > 40 && Y(z) < H - 26) pen.text(g, String(z), 10, Y(z + .5), { size: 11, color: DIM }); pen.text(g, 'neutrons', w - 10, H - 8, { size: 11.5, align: 'right', color: INK }); pen.text(g, 'protons', 10, 40, { size: 11.5, color: INK });
        if (w > 520 && !big) { const L = S.col === 'mode' ? [['s', 'stable'], ['b', 'beta minus'], ['p', 'beta plus or capture'], ['a', 'alpha'], ['f', 'splits by itself']].map(([a, t]) => [COL[a], t]) : S.col === 'life' ? [['#ffffff', 'stable'], [ramp(1), 'billions of years'], [ramp(.62), 'days'], [ramp(.35), 'minutes'], [ramp(0), 'milliseconds']] : [[ramp(1), '8.8 MeV, tight'], [ramp(.75), '8.3 MeV'], [ramp(.5), '7.9 MeV'], [ramp(0), 'under 7 MeV, loose']]; const lx = w - 152, ly = S.zoom === 'all' ? H - 146 : 40; g.fillStyle = 'rgba(15,28,45,.82)'; g.fillRect(lx - 9, ly - 12, 154, 19 * (L.length + 1) + 7); [...L, [WAX, 'used in medicine']].forEach(([a, t], i) => { g.fillStyle = a; g.beginPath(); if (a === WAX) g.arc(lx + 5, ly + i * 19, 4, 0, 7); else g.rect(lx, ly + i * 19 - 5, 10, 10); g.fill(); pen.text(g, t, lx + 18, ly + i * 19, { size: 11.5, color: INK }); }); }
        if (hov && (hov.Z !== cur.Z || hov.N !== cur.N) && !big) { const q = hov, t = `${SYM[q.Z]}-${q.A}, ${q.mode === 's' ? 'stable' : life(q.T)}`, x = X(q.N + .5), y = Y(q.Z + .5); pen.text(g, t, clamp(x, 60, w - 70), y - 13, { size: 12.5, align: 'center', color: '#ffffff', halo: '#122138' }); }
      }
      function at(x, y) { const N = Math.floor((x - map.w / 2) / cam.k + cam.x), Z = Math.floor(((map.h + 26) / 2 - y) / cam.k + cam.y); if (cam.k < 9) { let b = null, d = 9; for (const m of MED) { const e = Math.hypot(X(m.N + .5) - x, Y(m.Z + .5) - y); if (e < d) { d = e; b = m; } } if (b) return A.nuclide(b.Z, b.N); } let q = A.nuclide(Z, N); if (!q && cam.k < 9) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) q = q || A.nuclide(Z + a, N + b); return q; }
      function pickMap(x, y, ph) {
        if (ph === 'down') { down = [x, y, cam.x, cam.y]; moved = false; } else if (ph === 'move' && down) { if (Math.hypot(x - down[0], y - down[1]) > 5) moved = true; if (moved) { free = true; cam.x = goal.x = down[2] - (x - down[0]) / cam.k; cam.y = goal.y = down[3] + (y - down[1]) / cam.k; map.redraw(); } } else if (ph === 'up') { if (!moved) { const q = at(x, y); if (q) { const n = A.label(q.Z, q.N), m = n + 'm'; auto = false; S.n = NUC[m] && S.n !== m && !NUC[n] ? m : NUC[m] && S.n === n ? m : n; } } down = null; } else if (ph === 'hover') { const q = at(x, y); if ((q && q.A) !== (hov && hov.A) || (q && q.Z) !== (hov && hov.Z)) { hov = q; map.redraw(); } }
      }
      map.el.addEventListener('wheel', e => { e.preventDefault(); const p = map.local(e), f = Math.exp(-Math.sign(e.deltaY) * .22), k = clamp(cam.k * f, full() * .9, 74), nx = (p[0] - map.w / 2) / cam.k + cam.x, ny = ((map.h + 26) / 2 - p[1]) / cam.k + cam.y; free = true; cam.k = goal.k = k; cam.x = goal.x = nx - (p[0] - map.w / 2) / k; cam.y = goal.y = ny - ((map.h + 26) / 2 - p[1]) / k; map.redraw(); }, { passive: false });

      // ---------- the nucleus ----------
      const SPOT = []; (() => { const n = 8; for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) for (let z = -n; z <= n; z++) if ((x + y + z) % 2 === 0) { const j = (a, b, d) => (Math.sin(x * a + y * b + z * d) * 43758.5453 % 1) * .26; SPOT.push([x + j(12.9, 78.2, 37.7), y + j(39.3, 11.1, 83.1), z + j(73.1, 52.2, 9.7)]); } SPOT.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); })();
      const ballG = new T3.SphereGeometry(1, 18, 12), CAP = 300, mesh = new T3.InstancedMesh(ballG, new T3.MeshStandardMaterial({ color: '#ffffff', roughness: .42 }), CAP), spin = new T3.Group(), M4 = new T3.Object3D(), RED = new T3.Color('#d8321c').convertSRGBToLinear(), GREY = new T3.Color('#8296ab').convertSRGBToLinear(), GLOW = new T3.Color('#fff09a'); mesh.setColorAt(0, RED); mesh.frustumCulled = false; spin.add(mesh); sc.add(spin); let kind = [], pos = [], U = 1;
      function fill() { const n = Math.min(CAP, cur.A), r = IL.rng(cur.A * 7 + 3); pos = SPOT.slice(0, n); kind = pos.map((_, i) => i < cur.Z ? 1 : 0); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [kind[i], kind[j]] = [kind[j], kind[i]]; } U = Math.max(13, 37 * Math.cbrt(cur.A / 238)) / Math.max(1, Math.hypot(...pos[n - 1]) + .8); place(); }
      function place(o = {}) { const col = new T3.Color(); for (let i = 0; i < pos.length; i++) { const p = pos[i], out = o.out && o.out.has(i), s = o.shake ? 1 + .05 * Math.sin(o.shake * 34 + i) : 1; M4.position.set(p[0] * U * s, p[1] * U * s, p[2] * U * s); M4.scale.setScalar(out ? 1e-4 : .98 * U); M4.updateMatrix(); mesh.setMatrixAt(i, M4.matrix); col.copy(kind[i] ? RED : GREY); if (o.hot === i) col.lerp(GLOW, o.heat); mesh.setColorAt(i, col); } mesh.count = pos.length; mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; sc.invalidate(); }
      const fly = Array.from({ length: 6 }, () => { const m = new T3.InstancedMesh(ballG, new T3.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, toneMapped: false }), 72); m.frustumCulled = false; m.visible = false; m.renderOrder = 10; sc.add(m); return m; }), alpha = new T3.Group(); [[1, 0, 0, 0], [1, 1, 1, 0], [0, 1, 0, 1], [0, 0, 1, 1]].forEach(([k, x, y, z]) => alpha.add(Sh.ball(1.05, new T3.MeshStandardMaterial({ color: k ? '#d8321c' : '#8296ab', roughness: .42 }), [(x - .5) * 1.4, (y - .5) * 1.4, (z - .5) * 1.4]))); alpha.visible = false; sc.add(alpha);
      const orbit = Sh.line(Array.from({ length: 73 }, (_, i) => [Math.cos(i / 72 * TAU), Math.sin(i / 72 * TAU) * .5, Math.sin(i / 72 * TAU) * .8]), 0xffcf3f, .5); orbit.visible = false; sc.add(orbit); const tags = Array.from({ length: 5 }, () => { const o = { at: null, said: '' }; o.t = sc.tag('', () => o.at, {}); return o; }), name = sc.tag('', () => [0, 0, -52]); name.tw = 0;
      function wave(m, a, d, s, col, lam = 6.2, len = 34, amp = 3.2) { const up = V.norm(V.cross(d, Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0])); m.material.color.set(col); for (let i = 0; i < 72; i++) { const x = s - i / 72 * len, f = Math.sin(Math.PI * i / 72); M4.position.set(...V.mad(V.mad(a, d, x), up, amp * f * Math.sin(x / lam * TAU))); M4.scale.setScalar(x < 0 ? 1e-4 : .4 + .55 * f); M4.updateMatrix(); m.setMatrixAt(i, M4.matrix); } m.instanceMatrix.needsUpdate = true; m.visible = true; }
      function dot(m, a, d, s, col, r = 2.1, tail = 24) { m.material.color.set(col); for (let i = 0; i < 72; i++) { const x = s - i / 72 * tail; M4.position.set(...V.mad(a, d, x)); M4.scale.setScalar(x < 0 && i ? 1e-4 : i ? r * .5 * (1 - i / 72) ** 1.4 : r); M4.updateMatrix(); m.setMatrixAt(i, M4.matrix); } m.instanceMatrix.needsUpdate = true; m.visible = true; }
      function decay() {
        if (!ready || ev) return; if (cur.T === Infinity) { App.toast(`${S.n} is stable. It never decays.`); auto = false; return; } const o = roll(S.n, rnd); if (!o || !o.to && o.kind !== 'f') { App.toast('How this one decays is not known.'); auto = false; return; } const R = U * (Math.hypot(...pos[pos.length - 1]) + 1), dir = V.norm([.8, -.45, .36]); spin.updateMatrixWorld(); const want = { 'b-': 0, 'b+': 1, ec: 1, p: 1, n: 0 }[o.kind], v = new T3.Vector3(); let best = -1, bd = -1e9; for (let i = 0; i < pos.length; i++) { if (want !== undefined && kind[i] !== want) continue; v.set(...pos[i]).multiplyScalar(U).applyMatrix4(spin.matrixWorld); const d = v.x * .5 - v.y * .9 + v.z * .4; if (d > bd) { bd = d; best = i; } } v.set(...(pos[best] || [0, 0, 0])).multiplyScalar(U).applyMatrix4(spin.matrixWorld);
        const out = new Set(); if (o.kind === 'a') { const rank = pos.map((p, i) => { const q = new T3.Vector3(...p).multiplyScalar(U).applyMatrix4(spin.matrixWorld); return [q.x * dir[0] + q.y * dir[1] + q.z * dir[2], i]; }).sort((a, b) => b[0] - a[0]); let a = 2, b = 2; for (const [, i] of rank) { if (kind[i] && a) { a--; out.add(i); } else if (!kind[i] && b) { b--; out.add(i); } if (!a && !b) break; } }
        ev = { ...o, t0: clock, i: best, from: v.toArray(), dir, R, out, turned: false, end: 2.1 + o.gammas.length * .75 + (o.kind === 'b+' ? 1 : 0) }; kinds.add(o.kind); c.touch();
      }
      const say = (k, at, t) => { const o = tags[k]; o.at = at; if (o.said !== t) { o.said = t; o.t.text = t; o.t.tw = 0; } }, kev = e => e >= 1000 ? sig(e / 1000, 3) + ' MeV' : sig(e, 3) + ' keV';
      function play() {
        fly.forEach(m => { m.visible = false; }); tags.forEach(o => { o.at = null; }); alpha.visible = false; orbit.visible = false; if (!ev) return; const T = clock - ev.t0, o = ev, D = o.dir; let f = 0; const hot = .55;
        if (T > o.end) { const to = o.to; ev = null; if (to && S.follow) { if (to !== S.n) S.n = to; if (auto) setTimeout(() => { if (c.alive && auto) decay(); }, 350); } else { auto = false; fill(); } return; }
        if (T < hot) { place(o.kind === 'it' || o.kind === 'f' ? { shake: T } : { hot: o.i, heat: T / hot }); if (o.kind === 'ec') { orbit.visible = true; orbit.scale.setScalar(o.R * 1.8); const a = 2.2 - T * 4, p = [Math.cos(a) * o.R * 1.8, Math.sin(a) * o.R * .9, Math.sin(a) * o.R * 1.44], u = Math.max(0, T / hot - .4) / .6, q = V.add(V.mul(p, 1 - u), V.mul(o.from, u)); dot(fly[f++], q, D, 0, '#ffcf3f', 2.2, 1); say(0, V.add(q, [0, 0, 6]), 'Electron from the K shell'); } return; }
        if (!o.turned) { o.turned = true; if (o.kind === 'b-') kind[o.i] = 1; if (o.kind === 'b+' || o.kind === 'ec') kind[o.i] = 0; } const heat = Math.max(0, 1 - (T - hot) * 1.6); place({ hot: o.i, heat, out: o.kind === 'a' ? o.out : undefined });
        const s = (T - hot) * 62; if (o.kind === 'b-') { if (s < 150) { dot(fly[f++], o.from, D, s, '#8fc8ff'); say(0, V.mad(o.from, D, s + 8), `Beta particle${o.E ? ', ' + kev(o.E) + ' on average' : ''}`); } const d2 = V.norm([-.7, -.5, .55]); if (s < 120) { dot(fly[f++], o.from, d2, s * 1.5, '#5f7f9f', 1, 16); say(1, V.mad(o.from, d2, s * 1.5 + 8), 'Antineutrino'); } }
        if (o.kind === 'b+') { const stop = 56; if (s < stop) { dot(fly[f++], o.from, D, s, PINK); say(0, V.mad(o.from, D, s + 8), `Positron${o.E ? ', ' + kev(o.E) + ' on average' : ''}`); } const E = V.mad(o.from, D, stop); if (s < stop) dot(fly[f++], E, D, 0, '#8fc8ff', 2, 1); else { const q = (s - stop) * 1.5, w = V.norm([.35, -.5, .8]); wave(fly[f++], E, w, q, WAX); wave(fly[f++], E, V.mul(w, -1), q, WAX); say(1, V.mad(E, w, Math.min(q, 60) + 8), '511 keV'); say(2, V.mad(E, V.mul(w, -1), Math.min(q, 60) + 8), '511 keV'); } }
        if (o.kind === 'ec' && s < 120) { const d2 = V.norm([-.7, -.5, .55]); dot(fly[f++], o.from, d2, s * 1.5, '#5f7f9f', 1, 16); say(1, V.mad(o.from, d2, s * 1.5 + 8), 'Neutrino'); }
        if (o.kind === 'a') { alpha.visible = s < 150; alpha.scale.setScalar(U); alpha.position.set(...V.mul(D, o.R * .7 + s)); alpha.rotation.set(s * .03, s * .05, 0); say(0, V.mul(D, o.R * .7 + s + U * 4), `Alpha particle${o.E ? ', ' + kev(o.E) : ''}`); }
        if (o.kind === 'f') { const q = s * .7; for (let i = 0; i < pos.length; i++) { const p = pos[i], side = p[0] > .7 ? 1 : -1; M4.position.set(p[0] * U + side * q, p[1] * U, p[2] * U); M4.scale.setScalar(.98 * U); M4.updateMatrix(); mesh.setMatrixAt(i, M4.matrix); } mesh.instanceMatrix.needsUpdate = true; dot(fly[f++], [0, 0, 0], [0, -.4, .9], s * 1.3, '#b7c7d8'); dot(fly[f++], [0, 0, 0], [.2, -.6, -.7], s * 1.2, '#b7c7d8'); say(0, [0, 0, 44], 'Two fragments and a few neutrons'); }
        o.gammas.forEach(([E, k], i) => { const t = T - hot - .35 - i * .75; if (t < 0 || t > 1.7 || f >= fly.length) return; const d = V.norm([[-.55, -.5, .62], [.72, -.3, -.55], [-.72, -.4, -.5]][i % 3]), q = t * 78; if (k === 'e') dot(fly[f++], [0, 0, 0], d, o.R * .6 + q, PINK); else wave(fly[f++], [0, 0, 0], d, o.R * .6 + q, WAX, k === 'x' ? 9 : clamp(1100 / E, 4.2, 9)); say(3 + i % 2, V.mad([0, 0, 0], d, o.R * .6 + q + 8), (k === 'e' ? 'Conversion electron' : k === 'x' ? 'X-ray' : 'Gamma ray') + ', ' + kev(E)); });
      }
      function tick(t, dt) { if (!ready) return false; const still = App.still.matches; if (!still) { clock += dt * (auto ? 2.4 : 1) * .9; if (!ev) spin.rotation.z += dt * .12; } else if (ev) { const to = ev.to; ev = null; if (to && S.follow && to !== S.n) S.n = to; } play(); return !still; }

      // ---------- decay scheme ----------
      const PART = { 'b-': 'β⁻', 'b+': 'β⁺', ec: 'EC', a: 'α' }; function paintScheme(g, w, H) {
        const q = cur.q, mid = w / 2; if (!q) { const to = way[1]; pen.text(g, S.n, mid, H * .3, { size: 17, bold: true, align: 'center', color: '#ffffff' }); pen.text(g, cur.T === Infinity ? 'stable' + (cur.b.share ? `, ${sig(cur.b.share, 3)} % of the element` : '') : 'half-life ' + life(cur.T), mid, H * .3 + 21, { size: 13, align: 'center', color: INK }); if (to) { pen.arrow(g, mid, H * .3 + 36, mid, H * .62, { color: COL[cur.b.mode] || INK, width: 2.6 }); pen.text(g, KIND[cur.main].toLowerCase(), mid + 10, H * .47, { size: 12.5, color: INK }); pen.text(g, to, mid, H * .62 + 16, { size: 15, bold: true, align: 'center', color: '#ffffff' }); } pen.text(g, 'Click a yellow dot for the full scheme', mid, H - 14, { size: 12, align: 'center', color: DIM }); return; }
        const fed = [...(q.bm || []).map(x => ['b-', x[0], x[2], x[3]]), ...(q.bp || []).map(x => ['b+', x[0], x[2], x[3]]), ...(q.ec || []).map(x => ['ec', 0, x[0], x[1]]), ...(q.al || []).map(x => ['a', x[0], x[1], x[2]])].filter(x => x[2] > .012).sort((a, b) => b[2] - a[2]).slice(0, 6), it = cur.iso, sides = it ? [[1, fed]] : [[1, fed.filter(x => x[0] === 'b-')], [-1, fed.filter(x => x[0] !== 'b-')]].filter(s => s[1].length), two = sides.length > 1, top = 62, bot = H - 26;
        const hw = two ? 28 : 36, px = it ? mid - 20 : two ? mid : sides[0] && sides[0][0] > 0 ? 48 : w - 48; if (!it) { pen.line(g, [[px - hw, top], [px + hw, top]], { color: '#ffffff', width: 2.6 }); pen.text(g, S.n, px, top - 11, { size: 14, bold: true, align: 'center', color: '#ffffff' }); pen.text(g, life(cur.T), px, top + 12, { size: 11.5, align: 'center', color: INK }); }
        for (const [dir, F] of sides) {
          const G0 = photons(q).filter(x => x[1] > .008 && (!two || F.some(y => Math.abs(y[3] - x[2]) < 1.5) || dir < 0 && !(q.bm || []).length)).slice(0, 6), lev = [0]; const put = e => { if (!lev.some(v => Math.abs(v - e) < 1.2)) lev.push(e); }; F.forEach(x => put(x[3])); G0.forEach(x => { put(x[2]); put(x[3]); }); lev.sort((a, b) => a - b); const mx = lev[lev.length - 1] || 1, y0 = it ? top + 6 : top + 40, ys = lev.map(e => bot - e / mx * (bot - y0)); for (let i = 1; i < ys.length; i++) ys[i] = Math.min(ys[i], ys[i - 1] - 17); const over = y0 - ys[ys.length - 1]; if (over > 0) for (let i = 0; i < ys.length; i++) ys[i] += over * i / Math.max(1, ys.length - 1); const Yl = e => ys[lev.findIndex(v => Math.abs(v - e) < 1.2)];
          const x0 = it ? 96 : two ? (dir > 0 ? mid + 50 : 38) : dir > 0 ? 122 : 38, x1 = it ? w - 70 : two ? (dir > 0 ? w - 38 : mid - 50) : dir > 0 ? w - 38 : w - 122, room = it ? 34 : 56, st = { 'b-': [1, -1], a: [-2, -2] }[F[0] ? F[0][0] : 'it'] || (it ? [0, 0] : [-1, 1]), to = it ? 'Tc-99m' === S.n ? 'Tc-99' : A.label(cur.Z, cur.N) : A.label(cur.Z + st[0], cur.N + st[1]); lev.forEach((e, i) => { const hi = it && i === lev.length - 1; pen.line(g, [[x0, ys[i]], [x1, ys[i]]], { color: i ? hi ? '#ffffff' : '#9fc0e0' : '#ffffff', width: i ? 1.6 : 2.6 }); pen.text(g, e ? fmt(e) : '0', dir > 0 || it ? x1 + 6 : x0 - 6, ys[i], { size: 11, color: DIM, align: dir > 0 || it ? 'left' : 'right' }); }); pen.text(g, to + (it ? '' : ISO[to] ? ' / ' + ISO[to][0] : ''), (x0 + x1) / 2, bot + 14, { size: 13, bold: true, align: 'center', color: '#ffffff' }); if (it) { pen.text(g, S.n, x0 - 8, ys[ys.length - 1], { size: 14, bold: true, align: 'right', color: '#ffffff' }); pen.text(g, life(cur.T), x0 - 8, ys[ys.length - 1] + 16, { size: 11.5, align: 'right', color: INK }); }
          F.forEach((x, i) => { const y = Yl(x[3]), a = px + dir * hw, b = dir > 0 ? x0 : x1, col = { 'b-': '#5fa8f0', 'b+': PINK, ec: '#f0a0b0', a: '#e9b23a' }[x[0]]; pen.arrow(g, a, top + i * 1.5, b - dir * 2, y, { color: col, width: 1 + 2.6 * Math.sqrt(x[2]) }); if (!F.slice(0, i).some(v => Math.abs(v[3] - x[3]) < 1.5)) pen.text(g, F.filter(v => Math.abs(v[3] - x[3]) < 1.5).map(v => `${PART[v[0]]} ${sig(100 * v[2], 2)} %`).join(', '), b + dir * 3, y - 7, { size: 11.5, align: dir > 0 ? 'left' : 'right', color: col, halo: '#122138' }); });
          G0.forEach((x, i) => { const span = x1 - x0 - room - 8, a = (dir > 0 || it ? x0 + room : x0 + 8) + span * (i + .75) / (G0.length + .25), y1 = Yl(x[2]), y2 = Yl(x[3]); if (y1 === undefined || y2 === undefined) return; pen.arrow(g, a, y1, a, y2 - 2, { color: WAX, width: 1 + 3 * Math.sqrt(x[1]) }); const len = Math.abs(y1 - y2), t = len > 84 ? `${sig(x[0], 3)} keV, ${sig(100 * x[1], 2)} %` : sig(x[0], 3) + ''; if (len < 26) return; g.save(); g.translate(a - 8, (y1 + y2) / 2); g.rotate(-Math.PI / 2); pen.text(g, t, 0, 0, { size: 11.5, align: 'center', color: '#fff3b0', halo: '#122138' }); g.restore(); });
        }
      }

      // ---------- lines, binding, jobs ----------
      function shapeOf(q) { const L = [...(q.bm || []).map(x => [x[1], x[2], 1]), ...(q.bp || []).map(x => [x[1], x[2], -1])]; if (!L.length) return null; const Q = Math.max(...L.map(x => x[0])), P = [], me = 511, Zd = cur.Z; for (let i = 0; i <= 90; i++) { const E = Q * i / 90; let y = 0; for (const [m, s, sg] of L) { if (E >= m || E <= 0) continue; const W = E + me, p = Math.sqrt(W * W - me * me), eta = sg * Zd / 137 * W / p, F = TAU * eta / (1 - Math.exp(-TAU * eta)); let n = 0; const f = e => { const w = e + me, k = Math.sqrt(w * w - me * me), t = sg * Zd / 137 * w / k; return k * w * (m - e) ** 2 * TAU * t / (1 - Math.exp(-TAU * t)); }; for (let j = .5; j < 40; j++) n += f(m * j / 40) * m / 40; y += s * p * W * (m - E) ** 2 * F / n; } P.push([E, y]); } return { P, Q }; }
      const VALLEY = (() => { const b = []; for (const q of cells) if (q.be > 500 && (!b[q.A] || b[q.A].be < q.be)) b[q.A] = q; return b.filter(Boolean).map(q => [q.A, q.be / 1000]); })(), MODEL = VALLEY.map(([a]) => { let m = 0; for (let Z = Math.floor(a * .36); Z <= a * .55; Z++) m = Math.max(m, A.drop(Z, a - Z).sum); return [a, m]; });
      function lower() {
        const v = S.low, q = cur.q; sch.el.style.display = v === 'scheme' ? '' : 'none'; ch.el.style.display = v === 'lines' || v === 'bind' ? '' : 'none'; panel.style.display = v === 'jobs' ? '' : 'none'; if (v === 'scheme') { sch.redraw(); return; } if (v === 'jobs') { jobs(); return; }
        if (v === 'bind') { ch.caption('How tightly a nucleus is held', 'energy per proton or neutron'); ch.set({ x: { label: 'Mass number', min: 0, max: 260, name: 'Mass' }, y: { label: 'MeV', min: 0, max: 9.6 }, series: [{ name: 'Measured', color: 'var(--c0)', width: 2.2, pts: VALLEY }, { name: 'Liquid drop', color: 'var(--c1)', dash: true, pts: MODEL.slice(8) }], points: [{ x: cur.A, y: cur.b.be / 1000, text: S.n, color: 'var(--wax)' }, { x: 56, y: 8.79, text: 'Fe-56', color: 'var(--c0)' }] }); return; }
        ch.caption('What comes out of ' + S.n, 'per 100 decays'); if (!q) { ch.set({ x: { min: 0, max: 1, label: 'Energy (keV)' }, y: { min: 0, max: 100, label: 'per 100 decays' }, series: [], marks: [], points: [], hover: false }); ch.caption(cur.T === Infinity ? 'Stable: nothing comes out' : 'Click a yellow dot', 'lines are stored for 49 nuclides'); return; }
        const ph = [...(q.g || []).map(x => [x[0], 100 * x[1]]), ...(q.x || []).filter(x => x[0] !== 'L').map(x => [x[1], 100 * x[2]])].filter(x => x[1] > .3), pos2 = plus(q); if (pos2 > .005) ph.push([511, 200 * pos2]); const ce = [...(q.ce || []).map(x => [x[0], 100 * x[1]])].filter(x => x[0] > 10 && x[1] > .3), al = (q.al || []).map(x => [x[0], 100 * x[1]]).filter(x => x[1] > 1), sp = shapeOf(q), top = Math.max(60, ...ph.map(x => x[1]), ...al.map(x => x[1])) * 1.14, far = Math.max(200, ...ph.map(x => x[0]), ...al.map(x => x[0]), sp ? sp.Q : 0) * 1.05, big = sp ? Math.max(...sp.P.map(p => p[1])) : 1;
        ch.set({ x: { label: 'Energy (keV)', min: 0, max: far, unit: 'keV', name: 'Energy' }, y: { label: 'per 100 decays', min: 0, max: top }, series: [...(sp ? [{ name: beta(q) > pos2 ? 'Beta particles (shape)' : 'Positrons (shape)', color: beta(q) > pos2 ? 'var(--c0)' : 'var(--c4)', area: .25, pts: sp.P.map(p => [p[0], p[1] / big * top * .55]) }] : []), { name: 'Photons', color: 'var(--wax)', bars: true, barWidth: 4, pts: ph }, ...(ce.length ? [{ name: 'Conversion electrons', color: 'var(--c4)', bars: true, barWidth: 3, pts: ce }] : []), ...(al.length ? [{ name: 'Alpha particles', color: 'var(--c1)', bars: true, barWidth: 4, pts: al }] : [])], points: ph.slice().sort((a, b) => b[1] - a[1]).slice(0, 3).filter(x => x[1] > 4).map(x => ({ x: x[0], y: x[1], text: fmt(x[0]), color: 'var(--wax)', bare: true })), hover: false });
      }
      let msg = null; function jobs() { panel.replaceChildren(h('p.verdict', null, `Selected: ${S.n}. Find the right nuclide on the chart, then give it the job. ${done.size} of 7 filled.`), ...JOBS.map(([t, a, why, no], i) => h('div.q', null, h('button.opt', { type: 'button', disabled: done.has(i), onclick() { if (S.n === a) { done.add(i); store.set('nuc.jobs', [...done]); msg = null; } else msg = [i, no(cur)]; jobs(); c.touch(); } }, h('span', null, t), done.has(i) ? h('b.ok', null, ' ' + a) : null), done.has(i) ? h('p', null, why) : msg && msg[0] === i ? h('small', null, `${S.n}: ${msg[1]}`) : null))); }

      c.console(ui.group('Nuclide', ui.seg('n', null, ['Tc-99m', 'I-131', 'F-18', 'I-123', 'Lu-177', 'Ra-223', 'Mo-99', 'U-238', 'C-14'].map(n => [n, n]), { any: true })), ui.group('Do it', ui.row(ui.button('Let it decay', () => { auto = false; decay(); }, { go: true }), ui.button('All the way down', () => { S.follow = true; auto = true; decay(); })), ui.toggle('follow', 'Go on to the daughter')), ui.group('Chart', ui.seg('col', 'Colour by', [['mode', 'Decay'], ['life', 'Half-life'], ['bind', 'Binding']]), ui.seg('zoom', 'Zoom', [['all', 'All'], ['mid', 'Nearer'], ['near', 'Close']])), ui.group('Below', ui.seg('low', null, [['scheme', 'Levels'], ['lines', 'Energies'], ['bind', 'Binding'], ['jobs', 'Seven jobs']])),
        ui.group('Nucleus', ui.read(() => { const p = photons(cur.q)[0]; return [['Protons, neutrons', `${cur.Z}, ${cur.N}`], ['Half-life', life(cur.T)], ['Decays by', cur.T === Infinity ? 'nothing' : (KIND[cur.main] || 'not known').toLowerCase()], ...(plus(cur.q) > .1 ? [['Photons', `511 keV, ${fmt(200 * plus(cur.q))} %`]] : p ? [['Main gamma ray', `${sig(p[0], 4)} keV, ${sig(100 * p[1], 3)} %`]] : []), ...(way.length > 1 ? [['Ends as', way[way.length - 1]]] : []), ...(USE[S.n] ? [['Use', USE[S.n]]] : [])]; })));
      return {
        update(d) { if (d.first || d.has('n')) { cur = look(S.n); if (cur.Z < 0 || !A.nuclide(cur.Z, cur.N)) { S.n = 'Tc-99m'; return; } way = chain(S.n); seen.add(S.n); if (cur.main) kinds.add('see' + cur.main); if (!ev || d.first) { ev = null; } fill(); name.text = S.n; name.tw = 0; msg = null; if (!d.first && S.zoom !== 'all') aimAt(); } if (d.first || d.has('zoom')) aimAt(d.first); lower(); map.redraw(); ready = true; },
        frame(t, dt) { const q = 1 - Math.exp(-dt * 7), e = Math.abs(goal.k / (cam.k || 1) - 1) + Math.abs(goal.x - cam.x) * .02 + Math.abs(goal.y - cam.y) * .02; if (e > .002 && !down) { cam.k *= (goal.k / cam.k) ** q; cam.x += (goal.x - cam.x) * q; cam.y += (goal.y - cam.y) * q; map.redraw(); } },
        actions: { decay() { auto = false; decay(); }, down() { S.follow = true; auto = true; decay(); } },
        values: () => ({ kinds: ['b-', 'b+', 'ec', 'it', 'a'].filter(k => kinds.has('see' + k) || kinds.has(k)).length, pos: kinds.has('b+'), chain: seen.has('U-238') && seen.has('Pb-206'), jobs: done.size, be: cur.b.be ? fmt(cur.b.be / 1000, 2) + ' MeV' : 'not measured', tot: cur.b.be ? fmt(cur.b.be * cur.A / 1000) + ' MeV' : '…', miss: cur.b.be ? fmt(cur.b.be * cur.A / 1000 / 931.494, 3) + ' u' : '…', T: life(cur.T), lam: cur.T > 0 && isFinite(cur.T) ? sig(Math.LN2 / cur.T, 3) + ' per second' : '0', steps: way.length - 1, end: way[way.length - 1], drop: fmt(A.drop(cur.Z, cur.N).sum, 2) + ' MeV' }),
      };
    },
  });
  const R = String.raw;
  App.text.nucleus = {
    read: R`
## Where it stands decides how it decays
Upwards: the number of protons. To the right: the number of neutrons. The white squares are stable. Light ones have as many neutrons as protons. Heavy ones need more neutrons, because protons push each other apart.
| Decay | What happens | Where on the chart | Used for |
| [[Beta minus\|n=I-131;zoom=mid;low=scheme]] | A neutron turns into a proton. An electron leaves. | Below the white line: too many neutrons | Therapy |
| [[Beta plus\|n=F-18;zoom=mid;low=scheme]] | A proton turns into a neutron. A {{positron}} leaves. | Above the line: too many protons, and at least 1.022 MeV to spare | PET |
| [[Electron capture\|n=I-123;zoom=mid;low=scheme]] | A proton swallows an inner electron. X-rays and gamma rays follow. | Above the line, mostly heavier ones | Gamma camera |
| [[Isomeric transition\|n=Tc-99m;zoom=mid;low=scheme]] | Only energy leaves, as a gamma ray. | Anywhere. The nucleus stays the same. | Gamma camera |
| [[Alpha\|n=Ra-223;zoom=mid;low=scheme]] | Two protons and two neutrons leave together. | At the heavy end | Therapy |
[[Let one decay|!decay]] and watch the nucleus change its place on the map.

## Four words that sound alike
- **Isotopes:** same number of **p**rotons. Same element, one row. I-123, I-125, I-131.
- **Isotones:** same number of **n**eutrons. One column.
- **Isobars:** same m**a**ss number A. On a diagonal. Beta decay moves along it.
- **Isomers:** same everything, other **e**nergy. Tc-99m and Tc-99. The m stands for metastable.

## Why technetium
A gamma camera likes photons of 100 to 250 keV. Softer ones stay in the patient, harder ones go through the walls of the collimator. Particles only add dose. The half-life should fit the examination.
[[Tc-99m|n=Tc-99m;low=lines]] has 140.5 keV, 6 hours, and no beta particles. It binds to many drugs and [[comes from a generator|@isotopes:mode=gen;kind=Tc]] every morning.

## For treatment you want the opposite
The energy should stay where the drug is. Beta particles reach millimetres, alpha particles less than a tenth of a millimetre. A few gamma rays help to see where the drug went. [[Lu-177|n=Lu-177;low=lines]] has both.

! Try the [[seven jobs|low=jobs]]: find the nuclide for each.`,
    physics: R`
## What holds it together
A nucleus weighs less than its parts. The missing mass is the energy that holds it:
$$ B = \left( Z m_p + N m_n - M \right) c^2 $$
= Held by, in total | tot
= Missing mass | miss
= Per proton or neutron | be
[[The curve|low=bind;n=Fe-56]] is highest near iron. Light nuclei gain energy when they melt together, heavy ones when they split.

## The liquid drop
Five terms explain nearly the whole curve ($A$ = mass number):
$$ \frac{B}{A} = a_V - \frac{a_S}{A^{1/3}} - a_C \frac{Z(Z-1)}{A^{4/3}} - a_A \frac{(N-Z)^2}{A^2} + \delta $$
Neighbours attract, those at the surface have fewer of them, protons repel each other, equal numbers are best, and pairs are better than singles.
= The formula gives | drop
The yellow lines mark 20, 28, 50, 82 and 126. With so many protons or neutrons a shell is full, and there are more stable nuclides than the drop predicts.

## The decays as reactions
$$ \beta^-: \; n \to p + e^- + \bar{\nu} \qquad \beta^+: \; p \to n + e^+ + \nu \qquad EC: \; p + e^- \to n + \nu $$
- The neutrino takes part of the energy. So beta particles have [[every energy|n=Y-90;low=lines]] from zero to a maximum, on average about a third of it.
- A positron costs 1.022 MeV: twice the mass of an electron. With less energy to spare only capture is possible.
- Alpha particles and gamma rays have fixed energies: lines, not bands.

## Gamma ray or electron
An excited nucleus can hand its energy to an inner electron: {{internal conversion}}. Of 100 decays of Tc-99m, 89 give a photon of 140.5 keV. Most of the others give an electron. This is why even a "pure gamma emitter" gives dose near the cell that holds it.

## Half-life
$$ \lambda = \frac{\ln 2}{T_{1/2}} $$
= Half-life | T
= Chance to decay, each second | lam
More: [[random, yet on time|@decay:]].

## Chains
[[Uranium-238|n=U-238;zoom=mid]] needs 14 steps to become lead. One of them is radon, a gas. It leaves the ground and gives you about half of your natural dose.`,
    build: R`
## Choose a nuclide with rules
${'```'}python
# half-life (h), strongest photon (keV), photons per 100 decays, particles (b beta, a alpha, p positron)
DATA = {
    "Tc-99m": (6.007, 140.5, 89.0, ""),   "I-123": (13.22, 159.0, 83.3, ""),
    "In-111": (67.3, 245.4, 94.1, ""),    "I-131": (192.6, 364.5, 81.5, "b"),
    "Lu-177": (159.5, 208.4, 10.4, "b"),  "F-18":  (1.829, 511.0, 193.5, "p"),
    "Ra-223": (274.3, 269.5, 13.3, "a"),  "Y-90":  (64.05, 0.0, 0.0, "b"),
}

def camera(name, wait_h=3):
    """0 to 1: how well a nuclide suits a gamma camera."""
    T, kev, per100, part = DATA[name]
    energy = max(0, 1 - abs(kev - 140) / 130)           # best near 140 keV
    clean = 1.0 if not part else 0.3                     # particles are dose without a picture
    time = min(1, T / wait_h) * min(1, 24 / T)           # survives the wait, gone soon after
    return energy * clean * time * min(1, per100 / 80)

for name in sorted(DATA, key=camera, reverse=True):
    print(f"{name:7} {camera(name):.2f}")
assert max(DATA, key=camera) == "Tc-99m"
${'```'}

## Where to get real numbers
The IAEA has a free web service with all measured decay data. It answers with a table in CSV:
${'```'}text
https://nds.iaea.org/relnsd/v1/data?fields=decay_rads&nuclides=99tc&rad_types=g
${'```'}
In Python, the package **radioactivedecay** solves whole chains. Do not type half-lives from a slide: a digit lost here is a wrong dose later.

## In DICOM
Under ${'`Radiopharmaceutical Information Sequence (0054,0016)`'} you find:
| Element | Meaning |
| (0018,1075) | Half-life in seconds |
| (0018,1076) | Share of decays that give a positron |
| (0018,1074) | Injected activity in Bq |
| (0018,1078) | Time of injection |
SUV software needs all four. Files with an activity in MBq instead of Bq exist. Check the size of the number before you use it.

## A graph problem
A decay chain is a graph: nuclides are nodes, decays are edges with a probability. The activities at any time follow from one matrix exponential:
$$ \mathbf{N}(t) = e^{\mathbf{\Lambda} t}\,\mathbf{N}(0) $$
The same mathematics runs a tracer model with compartments, and a queue in a department.`,
    try: [['See a positron and its two photons', (S, v) => v.pos], ['Look at a nuclide from each of the five decays', (S, v) => v.kinds >= 5], ['Follow uranium-238 down to lead', (S, v) => v.chain], ['Fill all seven jobs', (S, v) => v.jobs === 7]],
  };
})();
