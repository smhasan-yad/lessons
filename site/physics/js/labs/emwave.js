// Electromagnetic waves: the patient lit by any wave from radio to gamma, how deep each one gets, and the inverse square law.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen } = App, { em, clamp, lerp, TAU } = IL, INK = '#dce8f3', DIM = 'rgba(220,232,243,.66)', WAX = '#ffe14d';
  // places on the spectrum: log10 of the energy in eV
  const L10 = Math.log10, USE = [[L10(2.64e-7), '1.5 T', -6, -13], [L10(5.29e-7), '3 T MRI', 22, -13], [L10(1.013e-5), 'Microwave oven', 0, 15], [L10(.13), 'Body heat', -8, 15], [L10(1.88), 'Pulse oximeter', -46, -12], [L10(4.1), 'Sunburn', 34, -6], [L10(1.8e4), 'Breast', 24, 10], [L10(6e4), 'Chest', -8, -13], [L10(1.405e5), 'Tc-99m', 14, 15], [L10(5.11e5), 'PET', 2, -13], [L10(6e6), 'Linac', 0, 15]];
  const JUMP = [[-6.58, 'MRI'], [-4.99, 'Microwave'], [-.89, 'Heat'], [.27, 'Red light'], [.61, 'UV'], [4.26, '18 keV'], [4.78, '60 keV'], [5.15, '140 keV'], [5.71, '511 keV']];
  const pw = v => { const m = Math.abs(v), P = [[1e18, 'E'], [1e15, 'P'], [1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']], q = P.find(p => m >= p[0] * .9995) || P[P.length - 1]; return [sig(v / q[0], 3), q[1]]; }, unit = (v, u) => { const [a, b] = pw(v); return `${a} ${b}${u}`; };
  const ten = v => { const k = Math.floor(L10(v)); return `${sig(v / 10 ** k, 3)} × 10${String(k).replace(/./g, q => q === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+q])}`; };
  const energy = e => unit(e, 'eV'), wavelen = e => unit(em.wave(e), 'm'), freq = e => em.fOf(e) > 9.9e14 ? ten(em.fOf(e)) + ' Hz' : unit(em.fOf(e), 'Hz');
  const long = cm => cm >= 100 ? fmt(cm / 100, 1) + ' m' : cm >= 1 ? fmt(cm, 1) + ' cm' : cm >= .1 ? fmt(cm * 10, 1) + ' mm' : cm >= .01 ? fmt(cm * 10, 2) + ' mm' : cm >= 1e-4 ? sig(cm * 1e4, 2) + ' µm' : sig(cm * 1e7, 2) + ' nm';
  /** Colour of a wave: true colours for light, a code for the rest. */
  function hue(e) { const nm = em.wave(e) * 1e9; if (nm > 380 && nm < 750) { let r = 0, g = 0, b = 0; if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1; const k = .55; return [k * r + .3, k * g + .3, k * b + .3].map(v => Math.min(1, v * 1.15)); } return e < 1.24e-6 ? [.36, .84, .78] : e < 1.24e-3 ? [.42, .72, 1] : e < 1.65 ? [1, .42, .3] : e < 124 ? [.72, .5, 1] : [.88, .95, 1]; }
  const css = c => `rgb(${c.map(v => Math.round(255 * v)).join(',')})`;
  /** How many times shorter the wave is inside tissue. */
  const slowDown = e => { if (e < 4.1e-4) { const d = em.dielectric(em.fOf(e)); return Math.sqrt(d.eps / 2 * (Math.sqrt(1 + (d.loss / d.eps) ** 2) + 1)); } return e < 30 ? 1.38 : 1; };
  const W = 172, H = 260, PX = 2.5, VIEW = [430, 650], NOISE = 6000;
  App.station({
    id: 'emwave', title: 'One wave, twenty decades', nav: 'Waves and photons', find: 'electromagnetic spectrum photon energy wavelength frequency radio microwave infrared light ultraviolet X-ray gamma ray ionising non-ionising radiation inverse square law penetration depth skin depth speed of light electric magnetic field Planck',
    lede: 'Radio, light and X-rays are one thing at different energies. Slide along the spectrum and see which of them can look through a person.',
    state: { mode: 'wave', e: 4.78, as: 'wave', d: 1, src: 'point', play: true },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.5fr "c c" 1fr / minmax(0,1.62fr) minmax(0,1fr)'); const is = m => S.mode === m, eV = () => 10 ** S.e, rnd = IL.rng(7), G = IL.gaussian(IL.rng(3));
      const sc = c.scene('a', { eye: [1900, -1230, 1560], at: [0, -190, 1215], min: 300, max: 6000, fov: 32, hint: 'Drag to turn', tick }), film = c.film('b', { cap: 'What gets through', window: false }), band = c.graphic('c', { cap: 'Depth in tissue at which a third is left', paint: paintBand, onPick: pickBand, cursor: 'ew-resize' }), ch = c.chart('c', { cap: 'What the detector catches', onPick(x) { S.d = clamp(Math.round(x * 20) / 20, .5, 4); } });
      let P = null, ready = false;

      // ---------- patient, wave, detector ----------
      const Y0 = -1050, Y1 = 640, Z = 1255, N = 400, person = new T3.Group(), body = App.patient3d({ add: o => { person.add(o); return o; }, get gone() { return sc.gone; }, set dirty(v) { sc.invalidate(); } }, { pose: 'up', organs: ['bone', 'lung', 'heart'], region: 'trunk', s: 3.6 }); sc.add(person);
      const mk = (n, o, a) => { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(new Float32Array(n * 3), 3)); const m = new T3[o](g, new T3.LineBasicMaterial({ transparent: true, opacity: a, depthWrite: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 8; return m; }, eL = mk(N, 'Line', 1), bL = mk(N, 'Line', .95), eH = mk(N, 'LineSegments', .34), bH = mk(N, 'LineSegments', .3), axis = Sh.line([[0, Y0, Z], [0, Y1, Z]], 0xdce8f3, .3), waves = Sh.group(eL, eH, bL, bH, axis); sc.add(waves);
      const scr = Sh.screen(W, H), rim = Sh.line([[0, 0, 0], [0, 0, 1]], 0x8fb9dd, .8); sc.add(scr, rim); const st = App.streaks(260); sc.add(st.obj);
      const lamp = Sh.ball(26, new T3.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), [0, Y0, Z]); sc.add(lamp); const tE = sc.tag('Electric field', () => is('wave') && S.as === 'wave' ? [0, Y0 + 70, Z + 175] : null), tB = sc.tag('Magnetic field', () => is('wave') && S.as === 'wave' ? [190, Y0 + 330, Z - 30] : null), tS = sc.tag('Source', () => [0, Y0, Z - 74]), tD = sc.tag('Picture', () => is('wave') ? [0, Y1, Z + 300] : null);
      let E = null; function setWave() { const e = eV(), t = em.tissue(e); E = { e, t, lam: 60 * (1500 / 60) ** clamp((L10(em.wave(e)) + 12) / 14, 0, 1), n: Math.min(6, slowDown(e)), col: hue(e) }; const cc = new T3.Color(...E.col); eL.material.color.copy(cc); eH.material.color.copy(cc); lamp.material.color.copy(cc); const b = new T3.Color('#6f8fb0'); bL.material.color.copy(b); bH.material.color.copy(b); tS.text = e < 1.24e-3 ? 'Antenna' : e < 124 ? 'Lamp' : e < 1.3e5 ? 'X-ray tube' : e < 1e6 ? 'Radionuclide' : 'Linac'; tS.tw = 0; }
      let ph = 0; function drawWave() {
        const show = is('wave') && S.as === 'wave'; waves.visible = show; if (!show || !E) return; const p1 = eL.geometry.attributes.position, p2 = bL.geometry.attributes.position, h1 = eH.geometry.attributes.position, h2 = bH.geometry.attributes.position, dy = (Y1 - Y0) / (N - 1); let k = 0;
        for (let i = 0; i < N; i++) { const y = Y0 + i * dy, inside = y > -104 && y < 104, d = clamp(y + 104, 0, 208) / 10; k += TAU / E.lam * (inside ? E.n : 1) * dy; const amp = Math.exp(-d / 2 / E.t.depth), s = Math.cos(k - ph) * amp, a = Z + 150 * s, b = 135 * s; p1.setXYZ(i, 0, y, a); p2.setXYZ(i, b, y, Z); const j = i >> 1; h1.setXYZ(j * 2, 0, y, Z); h1.setXYZ(j * 2 + 1, 0, y, a); h2.setXYZ(j * 2, 0, y, Z); h2.setXYZ(j * 2 + 1, b, y, Z); } for (const p of [p1, p2, h1, h2]) p.needsUpdate = true;
      }
      // photons drawn one by one: each is stopped somewhere or reaches the detector
      let due = 0; const dots = []; function photon() {
        const x = (rnd() - .5) * VIEW[0] * .92, z = Z + 20 + (rnd() - .5) * VIEW[1] * .9; if (!P) return; const i = clamp(Math.floor((x / VIEW[0] + .5) * W), 0, W - 1), j = clamp(Math.floor((1490 - z) / PX), 0, H - 1), q = j * W + i, L = P.L ? P.L[q] : 0, thick = P.path[q], u = -Math.log(rnd() + 1e-12), col = E.col; if (thick < .3 || u > L) st.add([x, Y0 + 60, z], [x, Y1 - 4, z], col, { v: 1500, tail: 130 }); else { const y = -104 + clamp(u / L * thick, 0, thick) * 10; st.add([x, Y0 + 60, z], [x, y, z], col, { v: 1500, tail: 130, done: () => { const s = E.e > 2.8e4 && E.e < 1e7 && rnd() < .8; if (s) { const a = rnd() * TAU, b = rnd() * 1.6 - .5, r = 330 * (.4 + rnd()); st.add([x, y, z], [x + Math.cos(a) * r, y + b * r, z + Math.sin(a) * r], [1, .62, .24], { v: 1500, tail: 90 }); } } }); }
      }

      // ---------- the picture ----------
      const load = () => App.gpu.volume('trunk', { progress: p => film.busy(p) }).then(() => { if (!c.alive) return; const r = App.gpu.paths({ region: 'trunk', S: [0, 1, 0], parallel: true, D0: [-VIEW[0] / 2, 320, 1498], Du: [VIEW[0], 0, 0], Dv: [0, 0, -VIEW[1]], w: W, h: H }), n = W * H; P = { w: Float32Array.from(r.Lw), b: Float32Array.from(r.Lb), path: new Float32Array(n) }; for (let i = 0; i < n; i++) P.path[i] = P.w[i] + P.b[i] / 1.5; film.busy(null); picture(); });
      /** Minus the logarithm of the share that gets through, for each pixel. */
      function lossMap(e) { const n = W * H, L = new Float32Array(n), t = em.tissue(e), k = e / 1000; if (e >= 4000 && e <= 1.5e6) { const mw = IL.muRho('water', k), mb = IL.muRho('bone', k); for (let i = 0; i < n; i++) L[i] = mw * P.w[i] + mb * P.b[i]; } else { const m = t.mu; for (let i = 0; i < n; i++) L[i] = m * P.path[i]; } return L; }
      function picture() {
        if (!P) return; if (is('square') && S.src === 'patient') { around(); return; } const e = is('wave') ? eV() : 6e4, n = W * H, L = P.L = lossMap(e), n0 = is('wave') ? NOISE : 900 / S.d ** 2, T = new Float32Array(n); for (let i = 0; i < n; i++) T[i] = Math.exp(-L[i]); let A = T; const lam = em.wave(e) / slowDown(e) * 1000;       // mm in tissue
        const blur = lam / 2 / PX; if (e < 1e-3 && blur > .5) { const f = Math.max(1, Math.ceil(blur / 3)), w = Math.ceil(W / f), h = Math.ceil(H / f), a = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, m = 0; for (let v = 0; v < f; v++) for (let u = 0; u < f; u++) { const X = x * f + u, Y = y * f + v; if (X < W && Y < H) { s += T[Y * W + X]; m++; } } a[y * w + x] = s / m; } const b = IL.blur2(a, w, h, Math.min(blur / f, 14)); A = new Float32Array(n); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) A[y * W + x] = IL.bilinear(b, w, h, clamp((x + .5) / f - .5, 0, w - 1), clamp((y + .5) / f - .5, 0, h - 1)); }
        const I = new Float32Array(n), grain = e > 1.2; for (let i = 0; i < n; i++) { const m = A[i] * n0, v = grain ? Math.max(0, m + Math.sqrt(m + .3) * G()) : m; I[i] = -Math.log(Math.max(v, .45) / n0); } const top = 6.4; film.marks([]); film.set({ a: I, w: W, h: H, mm: PX, fmt: v => fmt(100 * Math.exp(-v), 2) + ' % gets through', wc: top / 2, ww: top, map: 'grey', key: 'em', win: false });
        film.caption(is('wave') ? 'What gets through' : 'The same shot at ' + fmt(S.d, 2) + ' m', is('wave') ? verdict(e) : `${fmt(n0)} photons for each pixel`); film.corner('tl', 'R').corner('bl', is('wave') ? energy(e) : '60 keV'); const id = scr.g.createImageData(W, H); for (let i = 0; i < n; i++) { const v = clamp(255 * I[i] / top, 0, 255); id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; } scr.g.putImageData(id, 0, 0); scr.flush(); sc.invalidate();
      }
      /** Dose rate in a plane through an injected patient, as a share of the value at 1 m. */
      function around() {
        const mm = 14, x0 = 34, top = 2.72, n = W * H, A = new Float32Array(n), at = (r, z) => (Math.atan((1.72 - z) / r) + Math.atan(z / r)) / r / (2 * Math.atan(.86)); for (let j = 0, p = 0; j < H; j++) { const z = top - j * mm / 1000; for (let i = 0; i < W; i++, p++) A[p] = L10(Math.max(1e-3, at(Math.max(.1, Math.abs(i - x0) * mm / 1000), z))); }
        film.set({ a: A, w: W, h: H, mm, wc: .25, ww: 3, map: 'hot', key: 'around', win: false, fmt: v => fmt(100 * 10 ** v) + ' % of the rate at 1 m' }); film.caption('Round the patient', 'share of the rate at 1 m'); film.corner('tl', '').corner('bl', '').corner('br', '');
        const L = []; for (const [lev, t, at0] of [[4, '400 %', .94], [1, '100 %', .1], [.25, '25 %', .7]]) { const pts = []; for (let j = 30; j < H - 6; j += 3) { const z = top - j * mm / 1000; let lo = .1, hi = 6; if (at(lo, z) < lev) continue; for (let k = 0; k < 26; k++) { const m = (lo + hi) / 2; if (at(m, z) > lev) lo = m; else hi = m; } const x = x0 + lo * 1000 / mm; if (x < W - 1) pts.push([x, j]); } if (pts.length > 2) { const m = pts[Math.floor((pts.length - 1) * at0)]; L.push({ line: pts, color: '#ffffff', thin: true }, { text: t, at: [Math.min(m[0] + 3, W - 26), m[1]], color: '#ffffff' }); } }
        const y = (top - Z / 1000) * 1000 / mm; L.push({ line: [[x0, (top - 1.72) * 1000 / mm], [x0, top * 1000 / mm - 1]], color: '#8fc8ff', width: 5 }, { ring: [x0 + S.d * 1000 / mm, y, 3.4, 3.4], color: WAX }); film.marks(L);
      }
      const verdict = e => e < 1.1e-6 ? 'it passes, but the wave is too long to draw' : e < 1.24e-3 ? 'stopped in the outer centimetres' : e < 1.2 ? 'stopped in the skin' : e < 2.1 ? 'a glow through a finger, not through a chest' : e < 124 ? 'stopped in the skin' : e < 9e3 ? 'stopped in the skin' : e < 2.4e4 ? 'nearly all stays in the patient' : e < 1.05e5 ? 'enough passes, and bone stands out' : e < 3e5 ? 'more passes, bone fades' : 'most of it passes, with little contrast';

      // ---------- the spectrum with the depth curve ----------
      const X0 = -9, X1 = 7.3, box = (w, h) => ({ l: 54, r: w - 12, t: 46, b: h - 52 }), xOf = (v, q) => q.l + (v - X0) / (X1 - X0) * (q.r - q.l), yOf = (cm, q) => q.t + 14 + (3 - clamp(L10(cm), -4, 3)) / 7 * (q.b - q.t - 14); let curve = null;
      function paintBand(g, w, h) {
        const q = box(w, h); if (!curve) { curve = []; for (let v = X0; v <= X1 + .001; v += .02) curve.push([v, em.tissue(10 ** v).depth]); }
        em.bands.forEach(([name, a, b], i) => { const x = Math.max(q.l, xOf(L10(Math.max(a, 1e-9)), q)), y = Math.min(q.r, xOf(L10(b), q)); g.fillStyle = i % 2 ? 'rgba(143,185,221,.05)' : 'rgba(143,185,221,.12)'; g.fillRect(x, q.t, y - x, q.b - q.t); const s = { 'Visible light': 'Light', 'X-rays and gamma rays': 'X-rays and gamma rays', Ultraviolet: 'UV' }[name] || name; if (y - x > 26 || s === 'Light') pen.text(g, s, (x + y) / 2, q.t - 8, { size: 11.5, align: 'center', color: DIM }); });
        const v0 = xOf(L10(1.65), q), v1 = xOf(L10(3.26), q); for (let x = v0; x < v1; x++) { g.fillStyle = css(hue(1.65 * (3.26 / 1.65) ** ((x - v0) / (v1 - v0)))); g.globalAlpha = .8; g.fillRect(x, q.t, 1.2, q.b - q.t); } g.globalAlpha = 1;
        const xi = xOf(L10(em.ionise), q); g.fillStyle = 'rgba(255,134,180,.1)'; g.fillRect(xi, q.t, q.r - xi, q.b - q.t); pen.line(g, [[xi, q.t], [xi, q.b]], { color: '#ff86b4', width: 1.2, dash: [4, 3] }); pen.text(g, 'can ionise', xi + 6, q.t + 10, { size: 11.5, color: '#ff9fc4' });
        [[25, 'a trunk'], [2, 'a finger'], [.15, 'skin']].forEach(([d, t]) => { const y = yOf(d, q); pen.line(g, [[q.l, y], [q.r, y]], { color: 'rgba(220,232,243,.26)', width: 1, dash: [2, 4] }); pen.text(g, t, q.l - 6, y, { size: 11, align: 'right', color: DIM }); });
        pen.line(g, curve.map(([v, d]) => [xOf(v, q), yOf(d, q)]), { color: '#8fc8ff', width: 2.2 });
        USE.forEach(([v, t, dx, dy]) => { const x = xOf(v, q), y = yOf(em.tissue(10 ** v).depth, q); g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fillStyle = INK; g.fill(); if (w > 520) pen.text(g, t, x + dx, y + dy, { size: 11.5, align: 'center', color: INK, halo: '#122138' }); });
        const x = xOf(S.e, q), y = yOf(em.tissue(eV()).depth, q); pen.line(g, [[x, q.t - 2], [x, q.b]], { color: WAX, width: 1.6 }); g.beginPath(); g.arc(x, y, 6, 0, 7); g.fillStyle = WAX; g.fill(); const right = x < q.r - 70, low = em.tissue(eV()).depth > .12; pen.text(g, long(em.tissue(eV()).depth), x + (right ? 8 : -8), low ? q.b - 11 : q.t + 28, { size: 13.5, bold: true, align: right ? 'left' : 'right', color: WAX, halo: '#122138' });
        const row = (y, name, L, f) => { pen.text(g, name, q.l - 6, y, { size: 11, align: 'right', color: DIM }); let last = -99; L.forEach(([v, t]) => { const x = xOf(f(v), q); if (x < q.l - 2 || x > q.r + 2) return; const tw = t.length * 6; if (x - tw / 2 < last + 8) return; last = x + tw / 2; pen.line(g, [[x, q.b], [x, q.b + 4]], { color: '#8fb3d6' }); pen.text(g, t, clamp(x, q.l + tw / 2, q.r - tw / 2), y, { size: 11, align: 'center', color: INK }); }); };
        row(q.b + 13, 'energy', [[1e-9, '1 neV'], [1e-6, '1 µeV'], [1e-3, '1 meV'], [1, '1 eV'], [1e3, '1 keV'], [1e6, '1 MeV']], v => L10(v)); row(q.b + 27, 'wave', [[1000, '1 km'], [1, '1 m'], [1e-3, '1 mm'], [1e-6, '1 µm'], [1e-9, '1 nm'], [1e-12, '1 pm']], v => L10(em.H * em.C / v)); row(q.b + 41, 'cycles', [[1e6, '1 MHz'], [1e9, '1 GHz'], [1e12, '1 THz'], [1e15, '10¹⁵ Hz'], [1e18, '10¹⁸ Hz'], [1e21, '10²¹ Hz']], v => L10(em.eV(v)));
      }
      function pickBand(x, y, phase) { if (phase === 'hover' || phase === 'up') return; const q = box(band.w, band.h); S.e = clamp(Math.round((X0 + (x - q.l) / (q.r - q.l) * (X1 - X0)) * 100) / 100, X0, X1); }

      // ---------- inverse square ----------
      const M = 420, SY = -760, half = 82, sq = Sh.group(), tile = Sh.screen(64, 64); sc.add(sq); let shots = [], seen = 0, sent = 0; const line = Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, .9);
      (() => { for (let k = 1; k <= 4; k++) { const a = half * k, y = SY + M * k, L = []; for (let i = 0; i <= k; i++) { const t = -a + 2 * half * i; L.push([t, y, Z - a], [t, y, Z + a], [-a, y, Z + t], [a, y, Z + t]); } const g = Sh.segs(L, 0x8fc8ff, .75); g.k = k; sq.add(g); const q = Sh.mesh(new T3.PlaneGeometry(2 * a, 2 * a), App.beam('#4f8fd0', .1), [0, y, Z], [Math.PI / 2, 0, 0]); sq.add(q); } const a = half * 4, y = SY + M * 4; sq.add(Sh.segs([[-a, y, Z - a], [a, y, Z - a], [a, y, Z + a], [-a, y, Z + a]].flatMap(p => [[0, SY, Z], p]), 0x8fc8ff, .35)); })(); sc.add(tile, line);
      const marks = [1, 2, 3, 4].map(k => sc.tag(`${k} m: ${k * k} tile${k > 1 ? 's' : ''}`, () => is('square') && S.src === 'point' ? [half * k, SY + M * k, Z + half * k + 34] : null)), tT = sc.tag('Detector: drag it', () => is('square') ? [0, SY + M * S.d, Z - half - 40] : null);
      const bodyL = 1.7, rel = d => S.src === 'point' ? 1 / d ** 2 : Math.atan(bodyL / 2 / d) / d / (Math.atan(bodyL / 2));
      function placeTile() { const y = SY + M * S.d; tile.place([-half, y, Z + half], [2 * half, 0, 0], [0, 0, -2 * half]); Sh.setLine(line, [[-half, y, Z + half], [half, y, Z + half], [half, y, Z - half], [-half, y, Z - half], [-half, y, Z + half]]); const g = tile.g, n = Math.round(260 * rel(S.d)); g.fillStyle = 'rgba(12,24,40,.72)'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ffe9a0'; const r = IL.rng(Math.round(S.d * 100) + 5); for (let i = 0; i < n; i++) g.fillRect(Math.floor(r() * 63), Math.floor(r() * 63), 1.5, 1.5); tile.flush(); sc.invalidate(); }
      function measure() { const r = rnd, n = IL.poisson(400 * rel(S.d), r, G); shots.push([S.d, n]); if (shots.length > 40) shots.shift(); }
      function chart() { ch.caption('What the detector catches', S.src === 'point' ? 'from a small source' : 'beside a patient, 1.7 m of source'); const pts = []; for (let d = .5; d <= 4.001; d += .05) pts.push([d, 100 * rel(d)]); const top = 440; ch.set({ x: { label: 'Distance (m)', min: .4, max: 4.1, unit: 'm', name: 'Distance' }, y: { label: '% of 1 m', min: 0, max: top }, series: [...(S.src === 'patient' ? [{ name: 'A small source', color: 'var(--mute)', dash: true, pts: pts.map(p => [p[0], 100 / p[0] ** 2]) }] : []), { name: S.src === 'point' ? 'Inverse square law' : 'The patient', color: 'var(--c0)', width: 2.2, pts }], points: [...shots.map(s => ({ x: s[0], y: s[1] / 4, color: 'var(--c1)' })), { x: S.d, y: 100 * rel(S.d), text: fmt(100 * rel(S.d), rel(S.d) < .1 ? 1 : 0) + ' %', color: 'var(--wax)' }], legend: S.src === 'patient' }); }
      sc.grab = e => { if (!is('square') || !sc.hit(e, [tile])) return null; const p = [0, SY + M * S.d, Z], t0 = sc.along(e, p, [0, 1, 0]), d0 = S.d; return { move(ev) { const t = sc.along(ev, p, [0, 1, 0]); if (t !== null) S.d = clamp(Math.round((d0 + (t - t0) / M) * 20) / 20, .5, 4); }, up() {} }; };
      function flying() { const a = half * 4 / (M * 4), u = (rnd() * 2 - 1) * a, v = (rnd() * 2 - 1) * a, far = M * 4.05; if (S.src === 'point') { const hit = Math.abs(u) * S.d * M < half && Math.abs(v) * S.d * M < half, L = hit ? S.d * M : far; st.add([0, SY, Z], [u * L, SY + L, Z + v * L], hit ? [1, .88, .3] : [.45, .7, 1], { v: 1300, tail: 90 }); } else { const z = 60 + rnd() * 1650, th = rnd() * TAU, cz = rnd() * 2 - 1, r = Math.sqrt(1 - cz * cz), dir = [Math.cos(th) * r, Math.sin(th) * r, cz], y = SY + (rnd() - .5) * 120, x = (rnd() - .5) * 200; let L = 1500, hit = false; if (dir[1] > .05) { const q = (SY + M * S.d - y) / dir[1], X = x + dir[0] * q, V = z + dir[2] * q; if (Math.abs(X) < half && Math.abs(V - Z) < half) { L = q; hit = true; } } st.add([x, y, z], [x + dir[0] * L, y + dir[1] * L, z + dir[2] * L], hit ? [1, .88, .3] : [.35, .55, .8], { v: 1300, tail: 90 }); } }

      function modes() {
        const w = is('wave'), pt = !w && S.src === 'point'; person.visible = w || S.src === 'patient'; person.position.y = w ? 0 : SY; scr.visible = rim.visible = w; sq.visible = pt; tile.visible = line.visible = !w; lamp.visible = w || pt; lamp.position.y = w ? Y0 : SY; band.el.style.display = w ? '' : 'none'; ch.el.style.display = w ? 'none' : ''; st.clear(); tS.hide = !w && !pt; if (!w) { lamp.material.color.set('#ffe9a0'); tS.text = 'Source'; tS.tw = 0; }
        scr.place([-VIEW[0] / 2, Y1, 1498], [VIEW[0], 0, 0], [0, 0, -VIEW[1]]); const a = VIEW[0] / 2; Sh.setLine(rim, [[-a, Y1, 1498], [a, Y1, 1498], [a, Y1, 1498 - VIEW[1]], [-a, Y1, 1498 - VIEW[1]], [-a, Y1, 1498]]); tS.pos = () => [0, lamp.position.y, Z - 74];
      }
      function tick(t, dt) {
        if (!ready) return false; const still = App.still.matches, on = S.play && !still; if (is('wave')) { if (S.as === 'wave') { if (on) ph += dt * TAU * 460 / E.lam; drawWave(); st.step(dt); return on; } if (on) { due += dt * 70; while (due > 1) { due--; photon(); } } return st.step(on ? dt : 0) > 0 || on; }
        if (on) { due += dt * (S.src === 'point' ? 80 : 150); while (due > 1) { due--; flying(); } } return st.step(on ? dt : 0) > 0 || on;
      }
      const w_ = () => is('wave'), s_ = () => is('square');
      c.console(ui.group('Look at', ui.seg('mode', null, [['wave', 'The spectrum'], ['square', 'Distance']]), ui.seg('as', 'Draw it as', [['wave', 'Wave'], ['photon', 'Photons']], { when: w_ }), ui.toggle('play', 'Let it run')),
        ui.group('Choose', ui.slider('e', 'One photon', X0, X1, .01, { fmt: v => energy(10 ** v), when: w_ }), ui.seg('e', null, JUMP, { any: true, when: w_ }), ui.seg('src', 'Source', [['point', 'Small source'], ['patient', 'Injected patient']], { when: s_ }), ui.slider('d', 'Distance', .5, 4, .05, { unit: 'm', when: s_ }), ui.row(ui.button('Count for a second', () => { measure(); chart(); }, { go: true, when: s_ }), ui.button('Clear the counts', () => { shots = []; chart(); }, { when: s_ }))),
        ui.group('Numbers', ui.read(() => { if (s_()) return [['Compared with 1 m', fmt(100 * rel(S.d), rel(S.d) < .1 ? 1 : 0) + ' %'], ...(S.src === 'patient' ? [['A small source would give', fmt(100 / S.d ** 2, 0) + ' %']] : []), ...(S.src === 'point' ? [['For the same picture', 'mAs × ' + fmt(S.d ** 2, 2)], ['Grain of the picture', '× ' + fmt(S.d, 2)]] : [])]; const e = eV(), t = em.tissue(e); return [['Kind', em.band(e)], ['Wavelength', wavelen(e)], ['Frequency', freq(e)], ['Stopped by', t.why], ['Passes 20 cm of tissue', Math.exp(-20 / t.depth) < 1e-9 ? 'nothing' : sig(100 * Math.exp(-20 / t.depth), 2) + ' %'], ['Can free an electron', e >= em.ionise ? 'yes' : 'no', e >= em.ionise ? 'warn' : 'ok']]; })));
      return {
        update(d) { if (d.first) load().catch(x => { if (x !== App.STALE) film.blank('This view needs WebGL 2.'); }); if (d.first || d.has('mode') || d.has('src')) { shots = d.first || d.has('src') || d.has('mode') ? [] : shots; modes(); if (is('square')) { for (const v of [.5, .75, 1, 1.5, 2, 3, 4]) shots.push([v, IL.poisson(400 * rel(v), rnd, G)]); sc.look(S.src === 'point' ? [1950, -1150, 1900] : [2300, -1250, 1750], S.src === 'point' ? [0, 40, 1190] : [0, -20, 1010], d.first ? 0 : 600); } else if (!d.first) sc.look([1900, -1230, 1560], [0, -190, 1215], 600); } if (is('wave')) { setWave(); drawWave(); band.redraw(); } else { placeTile(); chart(); } picture(); ready = true; sc.invalidate(); },
        values: () => { const e = eV(), t = em.tissue(e); return { E: energy(e), f: freq(e), lam: wavelen(e), lamT: unit(em.wave(e) / slowDown(e), 'm'), dep: long(t.depth), n: ten(1 / (e * 1.602e-19)), rel: fmt(100 * rel(S.d), rel(S.d) < .1 ? 1 : 0) + ' %', eV: e, depth: t.depth, left: sig(100 * Math.exp(-20 / t.depth), 2) + ' %' }; },
      };
    },
  });
  const R = String.raw;
  App.text.emwave = {
    read: R`
## One family
An electric and a magnetic field that carry each other through space at the speed of light. Radio, light, X-rays and gamma rays differ in one thing only: the energy of a single {{photon}}.
| Wave | Energy of a photon | In medicine |
| [[Radio\|mode=wave;e=-6.58]] | under 0.001 meV | MRI: 64 MHz at 1.5 T, 128 MHz at 3 T |
| [[Microwaves\|mode=wave;e=-4.99]] | 0.001 to 1 meV | Tumour ablation at 2.45 GHz |
| [[Infrared\|mode=wave;e=-0.89]] | 1 meV to 1.7 eV | Heat pictures; near infrared for oxygen in the brain |
| [[Light\|mode=wave;e=0.27]] | 1.7 to 3.3 eV | Endoscopy, pulse oximeter, tracers that glow |
| [[Ultraviolet\|mode=wave;e=0.61]] | 3.3 to 124 eV | Skin therapy, germ-killing lamps |
| [[X-rays\|mode=wave;e=4.78]] | above 0.1 keV | 17 to 20 keV in the breast, 30 to 70 keV in the trunk |
| [[Gamma rays\|mode=wave;e=5.15]] | 30 keV to several MeV | 140 keV from Tc-99m, 511 keV in PET |

! X-rays and gamma rays are the same thing with different birthplaces: X-rays come from electrons, gamma rays from a nucleus.

Ultrasound is **not** in this family. It is a movement of matter and stops in a vacuum.

## Two windows into the body
Follow the blue curve below the patient. It shows how far a wave gets until about a third is left. Only two ranges cross a trunk: **radio waves**, and **X-rays with gamma rays**. That is why the big machines use just these two.
- [[Radio waves pass|mode=wave;e=-6.58]], but one wave is tens of centimetres long, even inside the body. A picture made from their shadow would be a smudge. MRI finds the place in another way, [[with gradients|@kspace:]].
- [[Red and near infrared light|mode=wave;e=0.17]] gets a few millimetres to centimetres. Enough for a finger or a baby's head: [[more|@optical:]].

## Too soft, right, too hard
- [[10 keV|mode=wave;e=4]]: everything stays in the patient. Dose without a picture, so the tube has a filter.
- [[60 keV|mode=wave;e=4.78]]: some passes, and bone stops more than muscle.
- [[511 keV|mode=wave;e=5.71]]: most passes, but bone and muscle look nearly the same. So PET needs a CT to see the anatomy.

## Ionising or not
From about 12 eV on, one photon can tear an electron from a molecule. Below that it cannot, however bright the lamp. But "non-ionising" does not mean harmless: ultraviolet breaks bonds in DNA and causes skin cancer, and radio waves heat the patient.

## Twice as far, a quarter
[[Step back|mode=square;src=point;d=2]] from a small source: the same photons spread over four times the area.
= At this distance you get | rel
- **Pictures:** at twice the distance you need four times the mAs.
- **You:** one step back from 0.5 to 1 m saves three quarters of your dose. It is the cheapest protection there is: [[in the room|@protect:]].
- Close to an [[injected patient|mode=square;src=patient;d=0.5]] the rule promises too much, in both directions: the source is 1.7 m long.`,
    physics: R`
## Three names for one number
$$ c = \lambda f \qquad E = h f = \frac{hc}{\lambda} $$
$$ E\;(\text{keV}) = \frac{1.24}{\lambda\;(\text{nm})} $$
= Energy | E
= Frequency | f
= Wavelength in air | lam
$c$ = 300,000 km/s. Frequency and energy grow together, wavelength shrinks.

## Bright is not hard
$$ \text{energy per second} = \text{photons per second} \times E $$
= Photons in one joule | n
mA and seconds give **more** photons. kV gives **harder** ones.

## Into tissue
$$ I(x) = I_0\, e^{-x/\delta} $$
= Depth to 37 % | dep
= Left after 20 cm | left
What stops it depends on the energy:
| Energy | Stopped by |
| Radio | Currents in salty water |
| Microwaves | Water molecules that try to turn with the field |
| Infrared | Water molecules that vibrate |
| Light | Haemoglobin, and scattering at cells |
| Ultraviolet | Proteins and DNA, then the outer electrons of everything |
| X-rays below 28 keV | Photoelectric effect |
| X-rays above | Compton scattering |

## Slower and shorter in the body
Water has a permittivity $\varepsilon$ of about 60 to 80 at radio frequencies. The wave slows down and shrinks:
$$ \lambda_{tissue} \approx \frac{c}{f\sqrt{\varepsilon}} $$
= Wavelength in tissue | lamT
At 128 MHz this is about 27 cm, the size of a belly. Waves from different sides then cancel in places: [[the dark centre at 3 T|@mrartifacts:]].

## What a wave can draw
A shadow picture cannot show less than about half a wavelength. X-rays are far below that limit. Here focal spot, pixels and number of photons decide.

## Inverse square law
$$ I(d) = \frac{N}{4\pi d^2} \qquad \frac{I_2}{I_1} = \left(\frac{d_1}{d_2}\right)^2 $$
It holds if the source is small compared with the distance and nothing is in the way. A line of length $L$, such as a patient, gives
$$ I(d) = \frac{N}{2\pi L d}\,\arctan\frac{L}{2d} $$
Close to it, dose falls only with $1/d$.

> The curve for ultraviolet and very soft X-rays rests on rough estimates of what proteins absorb. The rest comes from measured tables.`,
    build: R`
## Convert, and bring a dose to the skin
${'```'}python
H, C, Q = 6.62607e-34, 2.99792e8, 1.60218e-19

def photon(ev):
    """Frequency (Hz) and wavelength (m) of a photon."""
    f = ev * Q / H
    return f, C / f

for name, ev in (("MRI 1.5 T", 2.64e-7), ("green light", 2.33), ("chest X-ray", 6.0e4), ("PET", 5.11e5)):
    f, lam = photon(ev)
    print(f"{name:12} {f:9.2e} Hz {lam:9.2e} m")

def skin_dose(dose_rp, src_to_rp, src_to_skin):
    """Inverse square law: from the reference point to the skin (same length unit)."""
    return dose_rp * (src_to_rp / src_to_skin) ** 2

# angiography: 1.8 Gy shown on the console, skin 5 cm nearer to the tube than the reference point
print(f"{skin_dose(1.8, 60, 55):.2f} Gy without backscatter and table")
assert abs(skin_dose(1.0, 60, 120) - 0.25) < 1e-12
${'```'}

## Where you find the distances
The dose report of an angiography system (DICOM {{RDSR}}) holds for every run:
| Code | Meaning |
| 113738 | Dose (RP): air kerma at the reference point |
| 113737 | Distance Source to Reference Point |
| 113748 | Distance Source to Isocenter |
| 113750 | Distance Source to Detector |
In the image header: ${'`Distance Source to Detector (0018,1110)`'} and ${'`Distance Source to Patient (0018,1111)`'}. Do not trust the second one blindly. Often it is a fixed value, not a measurement.

## Radio in your app
Wi-Fi and Bluetooth sit at 2.4 GHz, the frequency of a microwave oven. A centimetre of tissue takes away more than half. That is why a wearable sensor loses its connection when the body is between it and the phone. Low frequencies pass better, so implants such as pacemakers talk at about 400 MHz.

## Physics as a test for your network
An X-ray picture is a map of path lengths, $-\ln(I/I_0)$. If you change contrast at random to get more training data, stay with changes that a different energy could cause. Then the network learns what really happens between two hospitals.`,
    try: [['Find a wave that crosses the trunk but cannot ionise', (S, v) => S.mode === 'wave' && v.eV < em.ionise && v.depth > 3], ['Find the energy where ionisation begins', (S, v) => S.mode === 'wave' && v.eV > 11 && v.eV < 14.5], ['Make a picture on which bone hardly shows', S => S.mode === 'wave' && S.e >= 5.5], ['Move the detector until it gets a quarter', S => S.mode === 'square' && S.src === 'point' && S.d === 2], ['Stand half a metre from an injected patient', S => S.mode === 'square' && S.src === 'patient' && S.d <= .5]],
  };
})();
