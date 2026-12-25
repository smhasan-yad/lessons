// The atom: shells and the energy that holds them, a hole in the K shell and how it fills, and how empty an atom is.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen } = App, { atom: A, clamp, lerp, TAU, V } = IL, INK = '#dce8f3', DIM = 'rgba(220,232,243,.66)', WAX = '#ffe14d', PINK = '#ff86b4', BLUE = '#8fc8ff';
  const COL = ['#ff8a4c', '#ffcf3f', '#8fdc6a', '#56d6c4', '#5fb2ff', '#9a8cff', '#e884d8'], RAD = [13, 24, 34, 43, 51, 58, 64];
  const USE = { 1: 'its nucleus gives the MR signal', 2: 'liquid, it cools the MR magnet', 4: 'window of the mammography tube', 6: 'carbon fibre for table tops; C-11 for PET', 7: 'N-13 for PET of the heart', 8: 'O-15 for PET of blood flow', 9: 'F-18, the main tracer of PET', 13: 'filters, windows, grids', 14: 'every light sensor and chip', 15: 'phosphorus spectroscopy; P-32', 19: 'K-40: your own radioactivity', 20: 'the reason why bone is white', 22: 'implants that MR tolerates', 26: 'haemoglobin; the shield of the magnet', 27: 'Co-57 to test gamma cameras', 29: 'filters, gradient coils, the MR cage', 31: 'Ga-68 for PET, Ga-67 for infection', 34: 'detectors for mammography', 36: 'Kr-81m, a gas to breathe in', 37: 'Rb-82 for PET of the heart', 38: 'Sr-89 against bone pain', 39: 'Y-90 to treat liver tumours', 40: 'Zr-89 for slow antibodies', 41: 'superconducting wire, with titanium', 42: 'target and filter in mammography; Mo-99', 43: 'Tc-99m, the workhorse of nuclear medicine', 45: 'filter and target in mammography', 47: 'filter in mammography; film', 48: 'CdTe, the sensor of photon-counting CT', 49: 'In-111 for slow tracers', 50: 'filter for low-dose CT and dual energy', 52: 'CdTe, the sensor of photon-counting CT', 53: 'contrast medium, CsI and NaI crystals, I-131', 54: 'anaesthetic gas that MR can see', 55: 'CsI, the needles of flat panels; Cs-137', 56: 'barium meal and enema', 64: 'contrast medium for MR; CT detectors', 66: 'research: contrast at very high field', 71: 'LSO, the crystal of PET; Lu-177 for therapy', 72: 'research: contrast media for CT', 73: 'markers on stents', 74: 'target and filament of the X-ray tube', 75: 'with tungsten in the anode; Re-188', 77: 'Ir-192 for brachytherapy', 78: 'coils and markers', 79: 'contacts; research contrast medium', 81: 'Tl-201 for the heart; NaI(Tl) crystals', 82: 'aprons, walls, collimators', 83: 'BGO crystals; lead-free aprons', 85: 'At-211, alpha therapy', 86: 'radon, half of the natural dose', 88: 'Ra-223 against bone metastases', 89: 'Ac-225, alpha therapy', 90: 'in the ground under your house', 92: 'fuel of the reactors that make Mo-99' };
  const cell = Z => Z === 1 ? [0, 0] : Z === 2 ? [17, 0] : Z <= 10 ? [Z <= 4 ? Z - 3 : Z + 7, 1] : Z <= 18 ? [Z <= 12 ? Z - 11 : Z - 1, 2] : Z <= 36 ? [Z - 19, 3] : Z <= 54 ? [Z - 37, 4] : Z <= 56 ? [Z - 55, 5] : Z <= 71 ? [Z - 55, 7.35] : Z <= 86 ? [Z - 69, 5] : Z <= 88 ? [Z - 87, 6] : [Z - 87, 8.35];
  const eV = k => k >= .9995 ? sig(k, 3) + ' keV' : k >= .1 ? fmt(k * 1000) + ' eV' : sig(k * 1000, 2) + ' eV', SHELL = { K: 0, L: 1, M: 2 }, idx = n => SHELL[n[0]];
  App.station({
    id: 'atom', title: 'Inside the atom', nav: 'The atom', find: 'atomic structure electron shell binding energy K edge ionisation excitation characteristic X-ray fluorescence Auger electron periodic table atomic number proton neutron nucleus size Bohr model keV electron volt vacancy',
    lede: 'Knock out an inner electron and the atom answers with an X-ray of its own colour. Tubes, contrast media and lead aprons all live from this.',
    state: { mode: 'shell', Z: 74, by: 'p', E: 100, sh: 'K', look: 'orbit', plot: 'table', again: false, zoom: -9.2, play: true },
    preset(o) { return o.zoom !== undefined && o.mode === undefined ? { mode: 'size', ...o } : o; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.12fr "a k" 1fr / minmax(0,1.12fr) minmax(0,1fr)'); const is = m => S.mode === m, rnd = IL.rng(21);
      const sc = c.scene('a', { eye: [34, -168, 62], at: [0, 0, 0], min: 40, max: 420, fov: 40, hint: 'Drag to turn. Click an electron to knock it out', tick });
      const lev = c.graphic('b', { cap: 'Energy levels', paint: paintLevels, onPick: pickLevel }), tab = c.graphic('k', { cap: 'Choose an element', paint: paintTable, onPick: pickTable, cursor: 'pointer' }), ch = c.chart('k', { cap: 'What comes out' });
      let L = [], conf = [], N = 0, clock = 3, ready = false, hover = 0, ev = null, last = null, lines = null; const E = [];

      // ---------- the model ----------
      const ballG = new T3.SphereGeometry(1, 18, 12), lin = h => new T3.Color(h).convertSRGBToLinear(), group = new T3.Group(), rings = new T3.Group(), skins = new T3.Group(), core = new T3.Group(); let eM = null, cloud = null, cloudOf = []; sc.add(group); group.add(rings, skins, core);
      const glow = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), k = g.createRadialGradient(32, 32, 1, 32, 32, 32); k.addColorStop(0, 'rgba(255,255,255,.9)'); k.addColorStop(.3, 'rgba(255,255,255,.32)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); return new T3.CanvasTexture(cv); })();
      const M4 = new T3.Object3D(), tag = sc.tag('', () => tag.at || null, {}), tag2 = sc.tag('', () => tag2.at || null, {}), tag3 = sc.tag('', () => tag3.at || null, {}); tag.at = tag2.at = tag3.at = null; const names = COL.map((_, i) => sc.tag('', () => { if (i >= L.length || !names[i].on) return null; const r = radius(i); return r > 84 || r < 3 ? null : [r * .6, 0, r * .8]; }, { side: 'right' }));
      const free = () => S.look === 'cloud' || is('size');
      /** Display radius: equal steps in the shell picture, true ratios when zooming. */
      function radius(i) { return is('size') ? conf[i] / 10 ** S.zoom * 128 : RAD[i] * (L.length < 3 ? 1.5 : L.length < 5 ? 1.2 : 1); }
      function nucleus() {
        for (const o of core.children.slice()) { core.remove(o); if (o.geometry !== ballG) o.geometry.dispose(); o.material.dispose(); } const A0 = Math.round(IL.CHART ? bestA(S.Z) : S.Z * 2.4), P = []; const n = 7; for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) for (let z = -n; z <= n; z++) if ((x + y + z) % 2 === 0) { const r = Math.hypot(x, y, z); P.push([x + (Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * .24), y + Math.sin(x * 39.3 + y * 11.1 + z * 83.1) * .24, z + Math.sin(x * 73.1 + y * 52.2 + z * 9.7) * .24, r]); } P.sort((a, b) => a[3] - b[3]); const Q = P.slice(0, A0), r = IL.rng(S.Z), kind = Q.map((_, i) => i < S.Z); for (let i = kind.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [kind[i], kind[j]] = [kind[j], kind[i]]; }
        [['#e2472f', true], ['#8ea5bd', false]].forEach(([col, k]) => { const at = Q.filter((_, i) => kind[i] === k); if (!at.length) return; const m = new T3.InstancedMesh(ballG, new T3.MeshStandardMaterial({ color: lin(col), roughness: .45 }), at.length); at.forEach((p, i) => { M4.position.set(p[0], p[1], p[2]); M4.scale.setScalar(.82); M4.updateMatrix(); m.setMatrixAt(i, M4.matrix); }); m.frustumCulled = false; core.add(m); }); core.span = Math.max(1, Q[Q.length - 1][3] + .8); core.A = A0;
      }
      const bestA = Z => { let b = 0, s = -1; for (const k in IL.ABUND) { const [z, a] = k.split('-').map(Number); if (z === Z && IL.ABUND[k] > s) { s = IL.ABUND[k]; b = a; } } return b || ({ 43: 99, 61: 145, 84: 209, 85: 210, 86: 222, 87: 223, 88: 226, 89: 227, 91: 231 })[Z] || Math.round(Z * 2.5); };
      function build() {
        L = A.levels(S.Z); conf = A.radii(S.Z); for (const g of [rings, skins]) for (const o of g.children.slice()) { g.remove(o); o.geometry.dispose(); o.material.dispose(); } if (eM) { group.remove(eM); eM.material.dispose(); eM = null; } if (cloud) { group.remove(cloud); cloud.geometry.dispose(); cloud.material.dispose(); cloud = null; }
        E.length = 0; L.forEach((s, i) => { const k = Math.max(1, Math.min(5, Math.ceil(s.n / 8))), per = []; for (let j = 0; j < s.n; j++) per[j % k] = (per[j % k] || 0) + 1; for (let q = 0; q < k; q++) { const z = k === 1 ? .82 : 1 - 2 * (q + .5) / k * .62 - .2, f = q * 2.4 + i * 1.1, n = V.norm([Math.cos(f) * Math.sqrt(1 - z * z), Math.sin(f) * Math.sqrt(1 - z * z), z]), u = V.norm(V.cross(n, Math.abs(n[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), v = V.cross(n, u); const pts = Array.from({ length: 97 }, (_, a) => new T3.Vector3(...V.mad(V.mul(u, Math.cos(a / 96 * TAU)), v, Math.sin(a / 96 * TAU)))), line = new T3.Line(new T3.BufferGeometry().setFromPoints(pts), new T3.LineBasicMaterial({ color: COL[i], transparent: true, opacity: .34, depthWrite: false, toneMapped: false })); line.sh = i; rings.add(line); for (let j = 0; j < per[q]; j++) E.push({ s: i, u, v, f: j / per[q] * TAU + q, w: (q % 2 ? -1 : 1) * 1.5 / (i + 1) ** .62 }); }
          const sk = new T3.Mesh(new T3.SphereGeometry(1, 48, 32), App.ghost(COL[i], { base: .008, rim: .2, pow: 3.2, glow: .5 })); sk.sh = i; sk.renderOrder = 2 + i; skins.add(sk); }); N = E.length;
        eM = new T3.InstancedMesh(ballG, new T3.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), N); eM.frustumCulled = false; E.forEach((e, i) => eM.setColorAt(i, new T3.Color(COL[e.s]))); group.add(eM);
        const per = 70, n = N * per, pos = new Float32Array(n * 3), hue = new Float32Array(n * 3), dir = []; cloudOf = []; for (let i = 0; i < n; i++) { const s = E[Math.floor(i / per)].s, a = rnd() * TAU, z = rnd() * 2 - 1, q = Math.sqrt(1 - z * z), k = 1 + (rnd() + rnd() + rnd() - 1.5) * (s ? .34 : .6); dir.push([q * Math.cos(a) * k, q * Math.sin(a) * k, z * k]); cloudOf.push(s); const cc = new T3.Color(COL[s]); hue.set([cc.r, cc.g, cc.b], i * 3); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3)); g.setAttribute('color', new T3.BufferAttribute(hue, 3)); cloud = new T3.Points(g, new T3.PointsMaterial({ size: 3.4, map: glow, vertexColors: true, transparent: true, opacity: .5, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false })); cloud.dir = dir; cloud.frustumCulled = false; group.add(cloud);
        nucleus(); lines = null; names.forEach((t, i) => { if (i < L.length) { t.text = `${L[i].name}: ${L[i].n}`; t.tw = 0; } }); fit(); ready = true;
      }
      function fit() {
        rings.visible = !free(); eM.visible = !free(); cloud.visible = free(); for (const o of rings.children) o.scale.setScalar(radius(o.sh)); const big = r => r > 90; for (const o of skins.children) { const r = radius(o.sh); o.scale.setScalar(Math.max(.01, r)); o.visible = r > .6 && !big(r); }
        const p = cloud.geometry.attributes.position; for (let i = 0; i < cloud.dir.length; i++) { const r = radius(cloudOf[i]), d = cloud.dir[i], k = big(r) ? 0 : r; if (k) p.setXYZ(i, d[0] * k, d[1] * k, d[2] * k); else p.setXYZ(i, 1e5, 0, 0); } p.needsUpdate = true; cloud.material.size = is('size') ? 2.6 : 3.4;
        const nr = 1.2e-15 * Math.cbrt(core.A), want = is('size') ? nr / 10 ** S.zoom * 128 : 5.2 * Math.cbrt(core.A) / 5.7; core.scale.setScalar(Math.max(is('size') ? .12 : 1.2, want) / core.span); names.forEach((t, i) => { t.on = is('size') || L.length < 8; }); sc.invalidate();
      }
      const where = (i, t) => { const e = E[i], a = e.f + e.w * t, r = radius(e.s); return V.mad(V.mul(e.u, Math.cos(a) * r), e.v, Math.sin(a) * r); };

      // ---------- things that fly: electrons as balls with a tail, photons as beads on a wave ----------
      const flyers = Array.from({ length: 6 }, () => { const m = new T3.InstancedMesh(ballG, new T3.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, toneMapped: false }), 64); m.frustumCulled = false; m.renderOrder = 12; m.visible = false; sc.add(m); return m; }), HOLE = new T3.Mesh(new T3.TorusGeometry(2.6, .5, 10, 30), new T3.MeshBasicMaterial({ color: WAX, toneMapped: false })); HOLE.visible = false; HOLE.renderOrder = 11; sc.add(HOLE);
      function wave(m, a, d, s, col, o = {}) { const up = V.norm(V.cross(d, Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), n = 64, len = o.len || 34, amp = o.amp || 3.2, lam = o.lam || 6.4; m.material.color.set(col); for (let i = 0; i < n; i++) { const x = s - i / n * len, f = Math.sin(Math.PI * i / n), p = V.mad(V.mad(a, d, x), up, amp * f * Math.sin(x / lam * TAU)); M4.position.set(...p); M4.scale.setScalar(x < 0 ? 1e-4 : .34 + .5 * f); M4.updateMatrix(); m.setMatrixAt(i, M4.matrix); } m.instanceMatrix.needsUpdate = true; m.visible = true; }
      function ball(m, a, d, s, col, tail = 20) { m.material.color.set(col); for (let i = 0; i < 64; i++) { const x = s - i / 64 * tail; M4.position.set(...V.mad(a, d, x)); M4.scale.setScalar(x < 0 && i ? 1e-4 : i ? .9 * (1 - i / 64) ** 1.4 : 2); M4.updateMatrix(); m.setMatrixAt(i, M4.matrix); } m.instanceMatrix.needsUpdate = true; m.visible = true; }

      // ---------- one hit, as a list of acts on a time line (seconds) ----------
      function binding(name) { const e = A.edges(S.Z); if (name === 'K') return L[0].E; if (name === 'L') return L[1] ? e.L3 && L.length > 2 ? e.L3 : L[1].E : L[0].E; return L[L.length - 1].E; }
      const pickE = (sh, not) => { const o = E.map((e, i) => i).filter(i => E[i].s === sh && !not.has(i)); return o.length ? o[Math.floor(rnd() * o.length)] : -1; };
      function fire(which) {
        if (!ready) return; if (is('size')) S.mode = 'shell'; if (S.look === 'cloud') S.look = 'orbit'; const Z = S.Z, target = which === undefined ? S.sh === 'K' ? 0 : S.sh === 'L' && L.length > 1 ? 1 : L.length - 1 : E[which].s, name = target === 0 ? 'K' : target === 1 && L.length > 2 ? 'L' : target === L.length - 1 ? 'outer' : L[target].name, Eb = target === 0 || target === 1 && L.length > 2 ? binding(target ? 'L' : 'K') : L[target].E, a = which === undefined ? pickE(target, new Set()) : which, t0 = clock, acts = [], gone = new Set([a]), hit = .8, D = V.norm([.86, .42, -.16]), enough = S.E >= Eb;
        const pa = where(a, t0 + hit); acts.push({ k: 'in', t: 0, e: hit, to: pa, d: D }); const rec = { Z, name, Eb, E: S.E, by: S.by, enough, steps: [], auger: false, x: false };
        if (!enough) { acts.push({ k: 'pass', t: hit, e: hit + 1.2, a: pa, d: D }); ev = { t0, acts, end: hit + 1.4, rec }; last = rec; say(); return; }
        const out = V.norm(V.add(V.mul(D, .5), V.add(V.mul(V.norm(pa), 1), [0, 0, .3]))); acts.push({ k: 'out', t: hit, e: hit + 1.5, i: a, a: pa, d: out, text: `${S.by === 'p' ? 'Photoelectron' : 'Knocked out'}, ${eV(S.E - Eb)}` }); if (S.by === 'e') acts.push({ k: 'pass', t: hit, e: hit + 1.2, a: pa, d: V.norm([.8, .2, -.5]) });
        const steps = target === 0 && L.length > 1 ? A.relax(Z, rnd, 'K') : target === 1 && L.length > 2 ? A.relax(Z, rnd, 'L3') : []; let t = hit + 1, open = { K: a, L: a }[target === 0 ? 'K' : 'L'], holes = new Map([[target === 0 ? 'K' : 'L3', a]]);
        for (const s of steps.slice(0, 5)) {
          const fi = Math.min(idx(s.from), L.length - 1), h = holes.get(s.to) === undefined ? holes.values().next().value : holes.get(s.to), b = pickE(fi, gone); if (b < 0 || h === undefined) break; gone.add(b); holes.delete(s.to); const p1 = where(b, t0 + t), p2 = where(h, t0 + t + .55), dir = V.norm(V.add(V.mul(V.norm([p2[0] - 20 + rnd() * 40, p2[1] - 20 + rnd() * 40, p2[2] + rnd() * 30]), 1), [0, -.25, .12]));
          acts.push({ k: 'fill', t, e: t + .55, i: b, h, a: p1, b: p2, col: COL[fi] }); const st = { line: s.line, E: s.E, kind: s.kind, from: s.from, to: s.to }; rec.steps.push(st); if (s.holes[0]) holes.set(s.holes[0], b);
          if (s.kind === 'x') { rec.x = rec.x || s.to === 'K'; acts.push({ k: 'x', t: t + .5, e: t + 2.1, a: p2, d: dir, text: `X-ray ${s.line}, ${eV(s.E)}` }); }
          else { const ci = Math.min(s.holes[1] ? idx(s.holes[1]) : fi, L.length - 1), q = pickE(ci, gone); if (q >= 0) { gone.add(q); const p3 = where(q, t0 + t + .55); if (s.holes[1]) holes.set(s.holes[1] === s.holes[0] ? s.holes[1] + "'" : s.holes[1], q); acts.push({ k: 'auger', t: t + .5, e: t + 2, i: q, a: p3, d: V.norm(V.add(V.norm(p3), [.1, -.3, -.2])), text: `Auger electron, ${eV(s.E)}` }); } rec.auger = rec.auger || s.to === 'K'; }
          t += 1.35;
        }
        ev = { t0, acts, end: t + 1.6, rec, gone }; last = rec; say(); lev.redraw(); c.touch();
      }
      function say() { if (!last) return; if (!last.enough) App.toast(`${eV(last.E)} is not enough. This electron is held with ${eV(last.Eb)}`); }
      const HID = new Set(); function play() {
        flyers.forEach(m => { m.visible = false; }); HOLE.visible = false; tag.at = tag2.at = tag3.at = null; HID.clear(); if (!ev || is('size')) return; const T = App.still.matches ? 1.95 : clock - ev.t0; let f = 0, hole = null; if (T > ev.end) { ev = null; if (S.again) setTimeout(() => { if (c.alive && S.again) fire(); }, 500); return; }
        for (const a of ev.acts) {
          if (a.k === 'out' || a.k === 'auger') { if (T >= a.t) { HID.add(a.i); if (!hole || a.k === 'auger') hole = a.i; } if (T >= a.t && T < a.e) { const s = (T - a.t) * 74; ball(flyers[f++], a.a, a.d, s, a.k === 'out' ? BLUE : PINK); const g = a.k === 'out' ? tag : tag2; g.at = V.mad(a.a, a.d, s + 7); if (g.said !== a.text) { g.said = a.text; g.text = a.text; g.tw = 0; } } }
          else if (a.k === 'fill') { if (T >= a.t) { HID.add(a.i); hole = a.i; } if (T >= a.e) HID.delete(a.h); if (T >= a.t && T < a.e) { const u = (T - a.t) / (a.e - a.t), q = u * u * (3 - 2 * u), p = V.add(V.mul(a.a, 1 - q), V.mul(a.b, q)), d = V.norm(V.sub(a.b, a.a)); ball(flyers[f++], p, d, 0, a.col, 1); hole = a.h; } }
          else if (a.k === 'x') { if (T >= a.t && T < a.e) { const s = (T - a.t) * 92; wave(flyers[f++], a.a, a.d, s, WAX); tag3.at = V.mad(a.a, a.d, s + 6); if (tag3.said !== a.text) { tag3.said = a.text; tag3.text = a.text; tag3.tw = 0; } } }
          else if (a.k === 'in') { if (T < a.e) { const s = (T - a.e) * 150; if (S.by === 'p') wave(flyers[f++], V.mad(a.to, a.d, -240), a.d, 240 + s, '#e8f4ff', { len: 26, lam: 4.6 }); else ball(flyers[f++], V.mad(a.to, a.d, -240), a.d, 240 + s, '#e8f4ff', 34); if (T < .7) { tag.at = V.mad(a.to, a.d, s - 6); const x = `${S.by === 'p' ? 'Photon' : 'Electron'}, ${eV(ev.rec.E)}`; if (tag.said !== x) { tag.said = x; tag.text = x; tag.tw = 0; } } } }
          else if (a.k === 'pass') { if (T >= a.t && T < a.e) { const s = (T - a.t) * 150; if (S.by === 'p') wave(flyers[f++], a.a, a.d, s, '#e8f4ff', { len: 26, lam: 4.6 }); else ball(flyers[f++], a.a, a.d, s, '#e8f4ff', 34); } }
          if (f >= flyers.length) break;
        }
        if (hole !== null && HID.has(hole)) { HOLE.position.set(...where(hole, clock)); HOLE.quaternion.copy(sc.cam.quaternion); HOLE.visible = true; }
      }
      let shake = 0; function tick(t, dt) {
        if (!ready) return false; const still = App.still.matches; if (!still && S.play) clock += dt * .8; if (!free()) { play(); const s0 = L.length > 5 ? 1.35 : 1.7; for (let i = 0; i < N; i++) { const p = where(i, clock); M4.position.set(p[0], p[1], p[2]); M4.scale.setScalar(HID.has(i) ? 1e-4 : s0 * (E[i].s < 2 ? 1.15 : 1)); M4.updateMatrix(); eM.setMatrixAt(i, M4.matrix); } eM.instanceMatrix.needsUpdate = true; return true; }
        if (still || !S.play) return false; shake += dt; if (shake > .05) { shake = 0; const p = cloud.geometry.attributes.position; for (let k = 0; k < 260; k++) { const i = Math.floor(rnd() * cloud.dir.length), r = radius(cloudOf[i]); if (r > 90) continue; const a = rnd() * TAU, z = rnd() * 2 - 1, q = Math.sqrt(1 - z * z), m = (1 + (rnd() + rnd() + rnd() - 1.5) * (cloudOf[i] ? .34 : .6)) * r; p.setXYZ(i, q * Math.cos(a) * m, q * Math.sin(a) * m, z * m); } p.needsUpdate = true; return true; } return false;
      }
      sc.grab = e => { if (!eM || free()) return null; const p = sc.local(e); let b = -1, m = 15; const v = new T3.Vector3(); for (let i = 0; i < N; i++) { v.set(...where(i, clock)).project(sc.cam); const d = Math.hypot((v.x + 1) / 2 * sc.w - p[0], (1 - v.y) / 2 * sc.h - p[1]) + v.z * 6; if (d < m) { m = d; b = i; } } if (b < 0) return null; fire(b); return { move() {} }; };

      // ---------- energy levels ----------
      const yOf = (k, H) => { const lo = Math.log10(.004), hi = Math.log10(130); return 64 + clamp((Math.log10(Math.max(k, .004)) - lo) / (hi - lo), 0, 1) * (H - 84); };
      function paintLevels(g, w, H) {
        const x0 = 34, x1 = Math.min(w * .55, 210), steps = last && last.Z === S.Z ? last.steps : []; pen.text(g, 'free', x0 - 4, 56, { size: 11.5, color: DIM, align: 'right' }); pen.line(g, [[x0, 56], [w - 10, 56]], { color: '#8fb3d6', width: 1, dash: [4, 4] });
        const yE = yOf(S.E, H); g.fillStyle = 'rgba(143,200,255,.09)'; g.fillRect(x0, 56, x1 - x0, yE - 56); pen.line(g, [[x0, yE], [x1, yE]], { color: BLUE, width: 1.2, dash: [2, 4] }); pen.text(g, `${S.by === 'p' ? 'photon' : 'electron'} ${eV(S.E)}`, x1 + 6, yE, { size: 11.5, color: BLUE, halo: '#122138' });
        L.forEach((s, i) => { const ys = s.subs.length ? s.subs.map(q => yOf(q[1], H)) : [yOf(s.E, H)], on = S.E >= s.E; for (let j = 1; j < ys.length; j++) if (Math.abs(ys[j] - ys[j - 1]) < 3.4) ys[j] = ys[j - 1] - 3.4; ys.forEach(y => pen.line(g, [[x0, y], [x1, y]], { color: COL[i], width: 1.8, dash: s.guess ? [5, 4] : undefined })); const y = (ys[0] + ys[ys.length - 1]) / 2; s.y = y; pen.text(g, s.name, x0 - 10, y, { size: 13, bold: true, color: COL[i], align: 'right' }); const n = Math.min(s.n, 18), gap = Math.min(9, (x1 - x0 - 14) / n); for (let j = 0; j < n; j++) { g.beginPath(); g.arc(x0 + 8 + j * gap, ys[j % ys.length], 2.5, 0, 7); g.fillStyle = on ? '#ffffff' : '#7f96ad'; g.fill(); } if (Math.abs(y - yE) > 12) pen.text(g, (s.guess ? 'about ' : '') + eV(s.E), x1 + 6, y, { size: 11.5, color: on ? INK : DIM, halo: '#122138' }); });
        // arrows of the last hit
        if (last && last.Z === S.Z && last.enough) { const y = last.name === 'K' ? L[0].y : last.name === 'L' ? L[1].y : (L.find(s => s.name === last.name) || L[L.length - 1]).y, X = x0 + (x1 - x0) * .32; pen.arrow(g, X, y, X, 58, { color: BLUE, width: 2 }); }
        steps.slice(0, 4).forEach((s, i) => { const a = L[Math.min(idx(s.from), L.length - 1)], b = L[idx(s.to)], x = x0 + (x1 - x0) * (.5 + i * .16); if (!a || !b) return; const col = s.kind === 'x' ? WAX : PINK; pen.arrow(g, x, a.y, x, b.y - 2, { color: col, width: 2.2 }); });
        const tx = Math.max(x1 + 92, w - 118); steps.slice(0, 5).forEach((s, i) => { const y = 78 + i * 31; if (y > H - 30) return; pen.text(g, s.kind === 'x' ? 'X-ray ' + s.line : 'Auger' + (s.line === 'Auger' ? '' : ' ' + s.line), w - 10, y, { size: 12, bold: true, color: s.kind === 'x' ? WAX : PINK, align: 'right', halo: '#122138' }); pen.text(g, eV(s.E), w - 10, y + 14, { size: 11.5, color: INK, align: 'right', halo: '#122138' }); });
        if (!steps.length) pen.text(g, last && last.Z === S.Z && last.enough ? 'nothing falls from above' : 'knock one out', w - 10, 78, { size: 12, color: DIM, align: 'right' });
      }
      function pickLevel(x, y, ph) { if (ph !== 'down') return; let b = null, m = 24; L.forEach((s, i) => { const d = Math.abs(s.y - y); if (d < m) { m = d; b = i; } }); if (b !== null) { S.sh = b === 0 ? 'K' : b === 1 && L.length > 2 ? 'L' : 'out'; fire(pickE(b, new Set())); } }

      // ---------- periodic table ----------
      const grid = (w, H) => { const s = Math.min((w - 16) / 18, (H - 54) / 9.4); return { s, x: (w - s * 18) / 2, y: 48 }; };
      function paintTable(g, w, H) {
        const { s, x, y } = grid(w, H), Zs = hover || S.Z; for (let Z = 1; Z <= 92; Z++) { const [i, j] = cell(Z), X = x + i * s, Y = y + j * s, on = Z === S.Z, u = USE[Z]; g.fillStyle = on ? WAX : u ? '#2f6c86' : '#1c314b'; g.fillRect(X + .7, Y + .7, s - 1.4, s - 1.4); if (Z === hover && !on) { g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.strokeRect(X + 1, Y + 1, s - 2, s - 2); } pen.text(g, IL.SYM[Z], X + s / 2, Y + s / 2 + (s > 23 ? 2.5 : 0), { align: 'center', size: Math.max(8.5, Math.min(13, s * .5)), bold: !!u || on, color: on ? '#14253a' : u ? '#f2f8ff' : '#7e97b2' }); if (s > 23) pen.text(g, String(Z), X + 3, Y + 6, { size: 7.5, color: on ? '#14253a' : '#9fb8d2' }); }
        [[2, 5, '57–71'], [2, 6, '89 up']].forEach(([i, j, t]) => pen.text(g, t, x + (i + .5) * s, y + (j + .5) * s, { align: 'center', size: Math.max(7, s * .28), color: DIM })); pen.text(g, `${A.NAMES[Zs - 1]}, ${Zs}${USE[Zs] ? ': ' + USE[Zs] : ''}`, 14, 34, { size: 12, color: hover && hover !== S.Z ? INK : WAX });
      }
      function pickTable(x, y, ph) { const q = grid(tab.w, tab.h); let b = 0; for (let Z = 1; Z <= 92; Z++) { const [i, j] = cell(Z), X = q.x + i * q.s, Y = q.y + j * q.s; if (x >= X && x < X + q.s && y >= Y && y < Y + q.s) { b = Z; break; } } if (ph === 'down' && b) S.Z = b; if (b !== hover) { hover = b; tab.redraw(); } }

      // ---------- charts ----------
      function many() { const r = IL.rng(5), n = 4000, m = new Map(); if (!(A.edges(S.Z).L2 > 0)) return { n, list: [] }; for (let i = 0; i < n; i++) for (const s of A.relax(S.Z, r, 'K')) { const k = s.kind + s.line; if (!m.has(k)) m.set(k, { kind: s.kind, line: s.line, E: 0, c: 0 }); const q = m.get(k); q.E += s.E; q.c++; } return { n, list: [...m.values()].map(q => ({ ...q, E: q.E / q.c, p: 100 * q.c / n })).filter(q => q.p > .4) }; }
      function chart() {
        const on = S.plot !== 'table'; tab.el.style.display = on ? 'none' : ''; ch.el.style.display = on ? '' : 'none'; if (!on) { tab.redraw(); return; }
        if (S.plot === 'lines') { lines = lines || many(); const top = L[0].E * 1.08; ch.caption('What comes out', `from 100 holes in the K shell of ${A.NAMES[S.Z - 1].toLowerCase()}`); const of = k => lines.list.filter(q => q.kind === k).map(q => [q.E, Math.min(q.p, 160)]); ch.set({ x: { label: 'Energy (keV)', min: 0, max: Math.max(.02, top), unit: 'keV', name: 'Energy' }, y: { label: 'per 100 holes', min: 0, max: Math.max(20, ...lines.list.map(q => q.p)) * 1.16 }, series: [{ name: 'X-rays', color: 'var(--wax)', bars: true, barWidth: 4, pts: of('x') }, { name: 'Auger electrons', color: 'var(--c4)', bars: true, barWidth: 4, pts: of('e') }], points: lines.list.filter(q => q.kind === 'x' && q.p > 4 && !/2|Lβ/.test(q.line)).map(q => ({ x: q.E, y: q.p, text: q.line.replace('1', ''), color: 'var(--wax)', bare: true })), hover: false }); }
        else if (S.plot === 'yield') { ch.caption('X-ray or electron?', 'how often a hole in the K shell ends in an X-ray'); ch.set({ x: { label: 'Atomic number', min: 1, max: 92, name: 'Z' }, y: { label: '%', min: 0, max: 116, ticks: [0, 25, 50, 75, 100] }, series: [{ name: 'X-ray', color: 'var(--wax)', width: 2.4, pts: Array.from({ length: 92 }, (_, i) => [i + 1, 100 * A.yieldK(i + 1)]), area: .1 }], points: [{ x: S.Z, y: 100 * A.yieldK(S.Z), text: IL.SYM[S.Z] + ' ' + fmt(100 * A.yieldK(S.Z)) + ' %', color: 'var(--c0)' }], legend: false }); }
        else { ch.caption('How tight the K shell is held', 'most photons of a diagnostic beam lie between the two lines'); const P = [[20, 'Ca'], [42, 'Mo'], [53, 'I'], [64, 'Gd'], [74, 'W'], [82, 'Pb']]; ch.set({ x: { label: 'Atomic number', min: 1, max: 92, name: 'Z' }, y: { label: 'keV', min: 0, max: 120 }, series: [{ name: 'K edge', color: 'var(--c1)', width: 2.4, pts: Array.from({ length: 90 }, (_, i) => [i + 3, A.edges(i + 3).K || 0]) }], points: [...P.filter(p => p[0] !== S.Z).map(([z, t]) => ({ x: z, y: A.edges(z).K, text: t, color: 'var(--c0)' })), { x: S.Z, y: L[0].E, text: `${IL.SYM[S.Z]} ${eV(L[0].E)}`, color: 'var(--wax)' }], marks: [{ y: 30, color: 'var(--c2)' }, { y: 80, color: 'var(--c2)' }], legend: false }); }
      }
      const inside = () => { const r = conf[conf.length - 1], n = 1.2e-15 * Math.cbrt(core.A || 2 * S.Z); return { r, n, pea: r / n * .004 }; };
      const sh_ = () => is('shell'), EL = [[1, 'H'], [6, 'C'], [8, 'O'], [20, 'Ca'], [42, 'Mo'], [53, 'I'], [64, 'Gd'], [74, 'W'], [82, 'Pb']];
      c.console(ui.group('Look at', ui.seg('mode', null, [['shell', 'Shells'], ['size', 'True size']]), ui.seg('look', null, [['orbit', 'Orbits'], ['cloud', 'Clouds']], { when: sh_ }), ui.slider('zoom', 'Width of the view', -14, -9, .05, { fmt: v => { const m = 10 ** v; return m >= 1e-10 ? sig(m * 1e9, 2) + ' nm' : m >= 1e-13 ? sig(m * 1e12, 2) + ' pm' : sig(m * 1e15, 2) + ' fm'; }, when: () => is('size') })), ui.group('Element', ui.seg('Z', null, EL, { any: true }), ui.slider('Z', 'Atomic number', 1, 92, 1, { fmt: v => `${v}, ${A.NAMES[v - 1]}` })),
        ui.group('Hit it', ui.seg('by', 'With', [['p', 'Photon'], ['e', 'Electron']], { when: sh_ }), ui.slider('E', 'Its energy', .005, 150, .005, { log: true, fmt: eV, when: sh_ }), ui.seg('sh', 'Electron from', [['K', 'K shell'], ['L', 'L shell'], ['out', 'Outside']], { when: sh_ }), ui.row(ui.button('Knock it out', () => fire(), { go: true })), ui.toggle('again', 'Again and again', { when: sh_ })), ui.group('Below', ui.seg('plot', null, [['table', 'Elements'], ['lines', 'Energies'], ['yield', 'X-ray or electron'], ['edge', 'K edge']])),
        ui.group('Numbers', ui.read(() => { if (!L.length) return []; if (is('size')) { const q = inside(); return [['Atom', 'about ' + sig(2 * q.r * 1e9, 2) + ' nm wide'], ['Nucleus', sig(2 * q.n * 1e15, 2) + ' fm wide'], ['If the nucleus were a pea', 'electrons reach ' + fmt(q.pea) + ' m'], ['Mass in the nucleus', '99.97 %']]; } return [['Shells', L.map(s => s.n).join(', ')], ['K edge', eV(L[0].E)], ...(A.edges(S.Z).L3 > 0 && L.length > 2 ? [['Kα line', eV(A.edges(S.Z).K - A.edges(S.Z).L3)]] : []), ['K hole gives an X-ray', fmt(100 * A.yieldK(S.Z), A.yieldK(S.Z) < .1 ? 1 : 0) + ' %'], ['Loosest electron', eV(L[L.length - 1].E)]]; })));
      return {
        update(d) { if (d.first || d.has('Z')) { ev = null; last = null; build(); } else if (d.has('mode') || d.has('look') || d.has('zoom')) fit(); if (d.has('mode') && !d.first) { sc.look([34, -168, 62], [0, 0, 0], 500); } if (d.first && is('shell') && S.look === 'orbit') { ev = null; setTimeout(() => { if (c.alive && !ev && is('shell') && S.look === 'orbit') { fire(); lev.redraw(); } }, App.still.matches ? 0 : 900); } if (d.has('again') && S.again && !ev) fire(); lev.redraw(); chart(); },
        frame() { }, actions: { hit() { S.mode = 'shell'; S.look = 'orbit'; fire(); } },
        values: () => ({ Z: S.Z, hit: last && last.enough && last.Z === S.Z ? last.name : '', hx: last && last.x, auger: !!(last && last.Z === S.Z && last.auger), y: fmt(100 * A.yieldK(S.Z), 1) + ' %', Y: A.yieldK(S.Z), kb: L.length ? eV(L[0].E) : '', ka: A.edges(S.Z).L3 > 0 ? eV(A.edges(S.Z).K - A.edges(S.Z).L3) : 'none', mos: eV(.0102 * (S.Z - 1) ** 2), pea: L.length ? fmt(inside().pea) + ' m' : '', n: L.map(s => s.n).join(', ') }),
      };
    },
  });
  const R = String.raw;
  App.text.atom = {
    read: R`
## Three particles
| | Charge | Mass | Where |
| Proton | +1 | 1 | Nucleus. Their number is the {{atomic number}} Z and decides which element it is |
| Neutron | 0 | 1 | Nucleus. Holds the protons together |
| Electron | −1 | 1/1,836 | Shells round the nucleus. Decide the chemistry and stop X-rays |

An atom is mostly empty. [[Zoom in|mode=size;zoom=-12.6]] past the shells until the [[nucleus|mode=size;zoom=-13.7]] appears.

## Shells
From the inside out they are called K, L, M, N and so on, with room for 2, 8, 18, 32 electrons. What matters in radiology is how tightly they are held: the {{binding energy}}.
- The K shell is held tightest. The more protons, the tighter: [[oxygen 0.5 keV|mode=shell;Z=8]], [[calcium 4 keV|mode=shell;Z=20]], [[iodine 33 keV|mode=shell;Z=53]], [[lead 88 keV|mode=shell;Z=82]].
- The outermost electrons are held with 5 to 25 **eV**. A visible photon has 2 to 3 eV, so light cannot free them. X-rays can.

Freeing an electron is called {{ionisation}}. Lifting it to a higher shell without freeing it is {{excitation}}.

## A hole in the K shell
[[Knock an electron out|!hit]] of the K shell. The hole is filled from outside, and the energy that becomes free leaves in one of two ways:
1. as a {{characteristic X-ray}}, with an energy that only this element has, or
2. by throwing out a second electron, an {{Auger electron}}.

[[Heavy atoms|mode=shell;Z=74;sh=K;E=100;plot=yield]] mostly send an X-ray. [[Light atoms|mode=shell;Z=8;sh=K;E=100;plot=yield]], so nearly all of the body, mostly send an electron. It stops within a thousandth of a millimetre, where it was born.

## Where you meet it
| Element | K edge | What for |
| [[Molybdenum\|mode=shell;Z=42;plot=lines]] | 20.0 keV | Its lines at 17.5 and 19.6 keV make the beam of old mammography tubes |
| [[Iodine\|mode=shell;Z=53;plot=edge]] | 33.2 keV | Just below the mean energy of most beams, so contrast medium is white |
| [[Gadolinium\|mode=shell;Z=64;plot=edge]] | 50.2 keV | Would also work in CT |
| [[Tungsten\|mode=shell;Z=74;plot=lines]] | 69.5 keV | Target of the tube. Its lines at 58 to 69 keV appear only above 70 kV |
| [[Lead\|mode=shell;Z=82;plot=edge]] | 88.0 keV | Between 70 and 88 keV lead stops less than tungsten or tin for the same weight |
More: [[the K edge in dual energy CT|@spectral:]], [[photoelectric effect in tissue|@photons:]].`,
    physics: R`
## Room in a shell
$$ N = 2n^2 $$
Shell number $n$ = 1, 2, 3 holds 2, 8, 18 electrons.
= This atom | n

## How tight is the K shell?
For an atom with one electron, energy grows with the square of the charge:
$$ E_n = 13.6 \; \text{eV} \, \frac{Z^2}{n^2} $$
The other electrons hide a part of the nucleus. For the Kα line Moseley found in 1913
$$ E_{K\alpha} \approx 10.2 \; \text{eV} \, (Z-1)^2 $$
= Moseley's rule for this element | mos
= Measured Kα | ka
= K edge | kb
The rule comes out 8 % low for tungsten and 11 % low for lead, because their inner electrons move at more than half the speed of light.

## Lines
$$ E_{line} = E_{shell\;with\;the\;hole} - E_{shell\;it\;fell\;from} $$
Kα falls from L, Kβ from M. All K lines lie **below** the K edge. So a beam filtered with the metal of its own target passes the filter well: the trick of the Mo/Mo mammography tube.

## X-ray or Auger electron
$$ \omega_K \approx \frac{Z^4}{Z^4 + 10^6} $$
= X-ray share for this element | y
Half and half at Z ≈ 31. The Auger electron carries
$$ E_{Auger} = E_K - E_{L_1} - E_{L_3} $$

## Energy, from the kick
A photon that frees an electron disappears. The electron leaves with
$$ E_{kin} = E_{photon} - E_{binding} $$
An electron as projectile only gives away a part and flies on. This is why a tube at 60 kV gives no tungsten K lines, and one at 100 kV does.

## An electron volt
The energy an electron gains between two plates with one volt: $1.6 \times 10^{-19}$ J. A tube at 100 kV gives electrons of 100 keV.

## Atoms in a solid
Packed together, atoms share their outer electrons, and the sharp outer levels widen into **bands**. The inner shells stay as they are: the K edge of iodine is the same in salt, in blood and in a crystal.
| Solid | Gap between the full and the empty band | In the machines |
| Metal | None: electrons move freely | Filament, target, cables |
| Semiconductor: silicon, selenium, CdTe | 1 to 2.2 eV | Photons become charge directly. One pair of charges costs 3.6 eV in silicon, 4.4 eV in CdTe, 34 eV in air |
| Insulator: CsI, NaI, LSO, LiF | 6 eV and more | Traces of thallium, terbium or cerium put steps into the gap: the energy leaves as light. Deep steps are traps, which is how [[a TLD remembers|@meters:mode=glow;how=tld]] |
More charges per photon mean less chance, and a sharper line in the spectrum: compare [[CZT|@window:iso=Tc-99m;cry=CZT]] with [[sodium iodide|@window:iso=Tc-99m;cry=NaI]].

## Size
$$ r_{nucleus} \approx 1.2 \; \text{fm} \, A^{1/3} $$
= If the nucleus were a pea, electrons would reach | pea`,
    build: R`
## Predict the lines of any element
Binding energies are all you need. The free library **xraylib** holds them for all elements, with yields and line strengths.
${'```'}python
# binding energies in keV: K, L1, L2, L3, M3
E = {"Mo": (20.000, 2.866, 2.625, 2.520, 0.394),
     "I":  (33.169, 5.188, 4.852, 4.557, 0.875),
     "W":  (69.525, 12.100, 11.544, 10.207, 2.281),
     "Pb": (88.005, 15.861, 15.200, 13.035, 3.066)}

for name, (k, l1, l2, l3, m3) in E.items():
    a1, a2, b = k - l3, k - l2, k - m3
    print(f"{name:2}  Ka1 {a1:6.2f}  Ka2 {a2:6.2f}  Kb {b:6.2f}  Auger KLL {k - l1 - l3:6.2f} keV")
    assert max(a1, a2, b) < k          # every line lies below its own edge
${'```'}

## Where these lines turn up in your data
- **Escape peak.** A crystal of NaI or CsI swallows a photon, but the 28.6 keV X-ray of iodine leaves again. The detector counts 28.6 keV too little. You see it left of the main peak in an energy spectrum.
- **Photon-counting CT.** Cadmium and tellurium send X-rays of 23 and 27 keV into the neighbouring pixel: one photon is counted twice, both times with a wrong energy. The software must sum neighbours or correct the energy bins.
- **Lead lines.** At 75 keV in every gamma camera spectrum, from the collimator. That is close to the X-rays of thallium-201.
- **Material maps.** Two energy bins on both sides of a K edge can tell iodine from gadolinium. This is K-edge imaging.

## Auger therapy
Iodine-125 and indium-111 send showers of slow electrons. If the drug carries them into the DNA, they do as much harm as an alpha particle. Outside the nucleus of the cell they do almost nothing. To compute such a dose you need the position of the drug to a millionth of a millimetre.`,
    try: [['Free a K electron of tungsten with less than 75 keV', (S, v) => S.Z === 74 && v.hit === 'K' && S.E < 75], ['See an oxygen atom throw out an Auger electron', (S, v) => S.Z === 8 && v.auger], ['Find an element where X-ray and Auger electron are equally likely', (S, v) => S.plot === 'yield' && v.Y > .46 && v.Y < .56], ['Zoom in until you see single protons and neutrons', S => S.mode === 'size' && S.zoom <= -13.3]],
  };
})();
