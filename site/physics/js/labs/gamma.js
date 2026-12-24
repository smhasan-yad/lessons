// The gamma camera: a lead plate instead of a lens, and a crystal whose light tells where the photon landed.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, fmt, sig } = App, { nuc: N, clamp, TAU } = IL, { P2 } = Kit, KEYS = ['LEHR', 'LEAP', 'ME', 'HE'], FLAT = [90, 0, 0];
  const NAME = { LEHR: 'High resolution', LEAP: 'All purpose', ME: 'Medium energy', HE: 'High energy', own: 'Your own' }, HUE = { LEHR: 'var(--c5)', LEAP: 'var(--c0)', ME: 'var(--c1)', HE: 'var(--c4)', own: 'var(--wax)' };
  const SHAPE = { pin: 'Pinhole', conv: 'Converging', div: 'Diverging', fan: 'Fan beam' }, HUES = { par: 'var(--c5)', pin: 'var(--c4)', conv: 'var(--c0)', div: 'var(--c1)', fan: 'var(--c2)' }, R0 = IL.tracer;
  const LINE = k => IL.NUC[k].g.slice().sort((a, b) => b[1] - a[1])[0], W = 591, H = 445, one = n => '1 in ' + fmt(+(1 / n).toPrecision(2));
  App.station({
    id: 'gamma', title: 'The gamma camera', find: 'collimator septa septal penetration sensitivity resolution distance crystal sodium iodide photomultiplier Anger logic position dead time parallel hole pinhole converging diverging fan beam magnification LEHR scintillation',
    lede: 'Gamma rays cannot be bent, so there is no lens. A plate of lead with 148,000 holes throws away almost every photon, and the few that are left make the picture.',
    state: { view: 'holes', col: 'LEHR', iso: 'Tc-99m', b: 100, sep: 14, hole: 1.5, wall: .2, len: 24, plot: 'res', x: -62, y: 18, maps: true, off: false, play: true, shp: 'pin', org: 'thyr', gap: 30, F: 400, pd: 4, splot: 'blur' },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.1fr "a c" 1fr / minmax(0,1.15fr) minmax(0,1fr)');
      const E = () => LINE(S.iso)[0], C = () => S.col === 'own' ? { d: S.hole, t: S.wall, L: S.len } : N.COL[S.col], sys = (k, b) => N.sysRes(k, E(), b), wide = () => Math.max(66, 11 * (C().d + C().t)), leak = () => N.septal(C(), E()), light = () => S.view === 'light', other = () => S.view === 'shape';
      // ---------- a piece of the camera at its real size: collimator, window, crystal, glass. Millimetres, the patient is below ----------
      const extra = K => {
        const q = C(), w = wide(), o = (n, y) => ({ sys: 'lab', t: [0, 1], to: [0, 0, 0], pin: [w / 2 - 3, y, 0], look: [.3, .2, 1] });
        K.part('lab.col', o('col', q.L / 2), p => App.asm.gccol.honey(p, 'lead#98a1a9', q.d, q.t, q.L, w, [0, q.L / 2, 0], Math.max(13, 5 * (q.d + q.t))));
        K.part('lab.can', o('can', q.L + 3), p => p.ext('aluz', P2.rect(w, 15), .9, [0, q.L + 3, 0], { rot: FLAT, b: .1 }));
        K.part('lab.crystal', o('crystal', q.L + 9), p => p.ext('gel#bfe6c8', P2.rect(w, 15), 9.5, [0, q.L + 8.6, 0], { rot: FLAT, b: .3 }));
        K.part('lab.glass', o('glass', q.L + 19), p => p.ext('glass', P2.rect(w, 15), 9.5, [0, q.L + 18.4, 0], { rot: FLAT, b: .3 }));
      };
      const LAB = ['lab.col', 'lab.can', 'lab.crystal', 'lab.glass'], HEAD = ['crystal', 'glass', 'pmts', 'pmt2'], HID = HEAD.map(i => 'gchead.' + i);
      const sc = c.machine('a', { parts: { gchead: { later: true, only: HEAD } }, extra, floor: null, cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 40 }, set: { cut: 'half' }, ao: .02, light: [-.5, 1.1, 1], view: { dir: [.34, .14, 1], fill: .8, list: LAB }, names: LAB, hint: 'Yellow gets through, red ends in lead, violet crosses a wall', tick,
        info: { 'lab.col': () => ({ n: S.col === 'own' ? 'Your collimator' : N.COL[S.col].name, w: 'A piece at its real size, cut open along one row of holes.', d: [['Hole', fmt(C().d, 2) + ' mm wide, ' + fmt(C().L) + ' mm long'], ['Wall', fmt(C().t, 2) + ' mm']] }), 'lab.can': { n: 'Aluminium window', w: 'Keeps light and moisture out of the crystal.' }, 'lab.crystal': () => ({ n: 'Crystal', w: 'Sodium iodide, 9.5 mm thick. A photon that stops here makes a flash.', d: [[`Stopped at ${fmt(E())} keV`, fmt(100 * N.stops('NaI', E(), 9.5)) + ' %']] }), 'lab.shape': () => ({ n: pin() ? 'Pinhole collimator' : S.shp === 'fan' ? 'Fan-beam collimator' : SHAPE[S.shp] + ' collimator', w: pin() ? 'A lead cone 20 cm long with one hole in a tungsten tip. Every photon that gets through has crossed the same point, so the picture is turned round.' : S.shp === 'div' ? 'The holes spread towards the patient. The crystal sees more than its own size, everything smaller, with fewer counts.' : S.shp === 'fan' ? 'The holes lean in one direction only, the one across the body. The other direction stays as with parallel holes.' : 'All holes point at one spot in front of the plate. The crystal sees a small field enlarged, and more holes look at each point.', d: pin() ? [['Hole', fmt(S.pd, 1) + ' mm'], ['Hole to crystal', CONE + ' mm']] : [['Holes meet', `${S.F} mm ${S.shp === 'div' ? 'behind' : 'in front of'} the plate`], ['Real holes', `${fmt(LEHR.d, 2)} mm, walls ${fmt(LEHR.t, 2)} mm`]] }), 'lab.frame': { n: 'Frame', w: 'Holds the collimator on the head. The rails and the pins that lock it are left out here.' }, 'lab.shcan': { n: 'Aluminium window', w: 'Keeps light and moisture out of the crystal.' }, 'lab.shcry': { n: 'Crystal with the picture', w: 'A small camera, 30 by 24 cm. The glowing sheet shows where the photons landed so far. The light sensors above it are left out.' }, 'lab.glass': { n: 'Light guide', w: 'Glass that spreads the flash over several tubes. Switch to **The flash** to see how they find its position.' } } });
      const film = c.film('b', { cap: 'What the camera records', window: false, onPick: pick, fmt: () => '' }), ch = c.chart('c', { cap: 'Sharpness', onPick: x => { if (other()) S.gap = Math.round(clamp(x - site().clear[pin() ? 1 : 0], 0, 150) / 5) * 5; else if (!light() && S.plot === 'res') S.b = Math.round(clamp(x, 0, 300) / 5) * 5; } });

      // ---------- photons through the holes ----------
      const NT = 150, NP = NT * 2, pos = new Float32Array(NP * 3), col = new Float32Array(NP * 3), geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.BufferAttribute(pos, 3)); geo.setAttribute('color', new T3.BufferAttribute(col, 3)); const rays = new T3.LineSegments(geo, new T3.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, blending: T3.AdditiveBlending })); rays.frustumCulled = false; rays.renderOrder = 9;
      const balls = [-1, 1].map(() => { const m = new T3.Mesh(new T3.SphereGeometry(1, 24, 16), App.beam('#ffd84d', .95)); m.renderOrder = 8; return m; }), flash = new T3.InstancedMesh(new T3.SphereGeometry(1, 14, 10), App.beam('#ffffff', 1), 24), fl = Array.from({ length: 24 }, () => ({ k: 0 })), M4 = new T3.Matrix4(), CC = new T3.Color(); flash.frustumCulled = false; flash.renderOrder = 10; const holes = new T3.Group(); holes.add(rays, ...balls); sc.add(holes, flash);
      const live = [], rnd = IL.rng(21), RGB = { ok: [1, .86, .25], lead: [1, .34, .22], leak: [.7, .56, 1] }; let clock = 0;
      const inHole = (x, z) => { const { d, t } = C(), s = d + t, dy = s * Math.sqrt(3) / 2, nx = Math.floor(wide() / s), ny = Math.max(1, Math.round(Math.max(13, 5 * s) / dy / 2) * 2 - 1); if (Math.abs(x) > nx * s / 2) return false; const j0 = Math.round(z / dy + (ny - 1) / 2); for (let j = j0 - 1; j <= j0 + 1; j++) { const off = (j & 1) / 2 - (nx - 1) / 2, i = Math.round(x / s - off), a = Math.abs(x - (i + off) * s), b = Math.abs(z - (j - (ny - 1) / 2) * dy); if (a < d / 2 && a / 2 + b * .8660254 < d / 2) return true; } return false; };
      /** Follow one photon from a source at (ox, -b) with the slopes sx, sz. Lead takes it with its real probability. */
      function follow(ox, sx, sz) { const q = C(), mu = N.mu('Pb', E()) / 10, w = wide() / 2, limit = -Math.log(1 - rnd()), h = .2, dl = h * Math.hypot(1, sx, sz); let path = 0; const at = y => [ox + sx * (y + S.b), y, sz * (y + S.b)]; if (Math.abs(at(0)[0]) > w) return { to: at(q.L * .5), kind: 'lead', out: true }; for (let y = h / 2; y < q.L; y += h) { const [x, , z] = at(y); if (Math.abs(x) > w) return { to: at(y), kind: 'lead', out: true }; if (!inHole(x, z)) { path += dl; if (path * mu > limit) return { to: at(y), kind: 'lead' }; } } const deep = -Math.log(1 - rnd()) / (N.mu('NaI', E()) / 10); return deep < 9.5 ? { to: at(q.L + 3.9 + deep), kind: path ? 'leak' : 'ok', hit: true } : { to: at(q.L + 32), kind: path ? 'leak' : 'ok' }; }
      function shoot() { const q = C(), ox = (rnd() < .5 ? -1 : 1) * S.sep / 2, reach = q.d * (S.b + q.L) / q.L, aim = rnd() < .5; let f = null, sx = 0, sz = 0; for (let k = 0; k < (aim ? 40 : 1); k++) { const X = aim ? (2 * rnd() - 1) * reach : (2 * rnd() - 1) * wide() * .62 - ox; sx = X / (S.b + (aim ? q.L : 0) + 1e-3); sx = clamp(sx, -3, 3); sz = -rnd() * q.d * .42 / (S.b + q.L); f = follow(ox, sx, sz); if (!aim || f.kind !== 'lead') break; } const from = [ox, -S.b, 0], L = Math.hypot(f.to[0] - ox, f.to[1] + S.b, f.to[2]); live.push({ from, ...f, L, s: 0, bright: 1 }); }
      const span = () => S.b + C().L + 34;
      function tick(t, dt) {
        if (light()) return lights(dt); if (other()) return shapes(dt); if (!S.play || App.still.matches) return 0; clock += dt * 34; while (clock > 1 && live.length < NT) { clock--; shoot(); } clock = Math.min(clock, 2); const v = Math.max(150, span() * 1.5) * dt, tail = Math.max(14, span() * .16); let n = 0;
        for (let i = live.length - 1; i >= 0; i--) { const q = live[i]; q.s += v; const a = clamp((q.s - tail) / q.L, 0, 1), b = clamp(q.s / q.L, 0, 1); if (b >= 1 && q.hit) { q.hit = false; const f = fl.reduce((p, k) => k.k < p.k ? k : p); f.k = 1; f.p = q.to; f.c = RGB[q.kind]; } if (b >= 1) q.bright -= dt * (q.kind === 'lead' ? 1.6 : 2.6); if (q.bright <= 0) { live.splice(i, 1); continue; } const a2 = q.kind === 'lead' ? Math.max(0, b - tail / q.L) : a; for (let k = 0; k < 3; k++) { pos[n * 6 + k] = q.from[k] + (q.to[k] - q.from[k]) * a2; pos[n * 6 + 3 + k] = q.from[k] + (q.to[k] - q.from[k]) * b; col[n * 6 + k] = RGB[q.kind][k] * .16 * q.bright; col[n * 6 + 3 + k] = RGB[q.kind][k] * q.bright; } n++; }
        geo.setDrawRange(0, n * 2); geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; flicker(dt); return 1;
      }
      function flicker(dt, big = 1) { fl.forEach((f, i) => { f.k = Math.max(0, f.k - dt * 3); const r = f.k ? (1.2 + 2.2 * (1 - f.k)) * big : 1e-4; M4.makeScale(r, r, r); if (f.p) M4.setPosition(...f.p); flash.setMatrixAt(i, M4); flash.setColorAt(i, f.k ? CC.setRGB(f.c[0] * f.k, f.c[1] * f.k, f.c[2] * f.k) : CC.setRGB(0, 0, 0)); }); flash.instanceMatrix.needsUpdate = flash.instanceColor.needsUpdate = true; }
      function frameHoles(ms) { const h = span(), mid = (C().L + 24 - S.b) / 2, cam = sc.B.cam, k = Math.tan(cam.fov * Math.PI / 360), far = Math.max(h * .56 / k, wide() * .66 / k / cam.aspect) + 12; sc.look([far * .3, mid + far * .13, far * .945], [0, mid, 0], ms); balls.forEach((m, i) => { m.position.set((i ? 1 : -1) * S.sep / 2, -S.b, 0); m.scale.setScalar(clamp(h * .011, 1, Math.max(1, S.sep * .36))); }); sc.invalidate(); }

      // ---------- the picture of the two points, built with the true hole size and the true rate ----------
      const FW = 220, FH = 132, PX = .5; let rec = new Float32Array(FW * FH), cnt = 0, wait = 0, near = 999, far = 0; const g = IL.gaussian(rnd), hex = d => { for (;;) { const x = (rnd() - .5) * d, y = (rnd() - .5) * d * 1.1547; if (Math.abs(x) / 2 + Math.abs(y) * .8660254 < d / 2) return [x, y]; } };
      const rate = () => 4 * N.cps(C(), E(), LINE(S.iso)[1]);          // 2 MBq in each point
      function clear() { rec = new Float32Array(FW * FH); cnt = 0; live.length = 0; }
      function collect(dt) {
        if (cnt > 60000) return; const q = C(), e = E(), le = Math.max(2, N.le(q, e)), k = (S.b + le + 6) / le, s = N.RI(e) / 2.355, pen = clamp(leak() * 1.12, 0, .85), n = IL.poisson(Math.min(9000, rate() * dt), rnd, g); for (let i = 0; i < n; i++) { let x = (rnd() < .5 ? -1 : 1) * S.sep / 2, y = 0; const a = hex(q.d), b = hex(q.d); x += (b[0] - a[0]) * k + s * g(); y += (b[1] - a[1]) * k + s * g(); if (rnd() < pen) { const f = Math.floor(rnd() * 6) * TAU / 6 + g() * .07, r = -Math.log(1 - rnd()) * (S.b + 20) * .2; x += r * Math.cos(f); y += r * Math.sin(f); } const u = Math.floor(x / PX + FW / 2), v = Math.floor(y / PX + FH / 2); if (u >= 0 && v >= 0 && u < FW && v < FH) rec[v * FW + u]++; cnt++; }
      }
      function showPoints() { let m = 0; const a = IL.blur2(rec, FW, FH, .9); for (const v of a) if (v > m) m = v; film.set({ a, w: FW, h: FH, mm: PX, wc: m * .48, ww: m * .96 || 1, map: 'hot', key: 'pts', win: false }); const r = sys(C(), S.b); film.caption('What the camera records', S.sep >= r ? `two points ${S.sep} mm apart: separated` : `two points ${S.sep} mm apart: they merge`); film.corner('tr', fmt(cnt) + ' counts').corner('bl', '11 × 6.6 cm'); film.marks([]); }

      // ---------- light mode: the whole head ----------
      const Tb = [...App.asm.gchead.tubes.map(q => [q[0], q[1], 74]), ...App.asm.gchead.small.map(q => [q[0], q[1], 49])], BRIGHT = 76, HT = 32;     // light photons per keV that start towards the tubes: the reflector sends the other half back
      const bars = new T3.InstancedMesh(new T3.CylinderGeometry(1, 1, 1, 24), App.beam('#9fd0ff', .62), Tb.length), eye = new T3.Mesh(new T3.SphereGeometry(9, 24, 16), App.beam('#ffe14d', 1, { depthTest: false })), fan = new T3.LineSegments(new T3.BufferGeometry(), new T3.LineBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: .55, depthTest: false, toneMapped: false })), lamp = new T3.Group(); bars.frustumCulled = fan.frustumCulled = false; bars.renderOrder = 8; eye.renderOrder = fan.renderOrder = 11; fan.geometry.setAttribute('position', new T3.BufferAttribute(new Float32Array(14 * 6), 3)); lamp.add(bars, eye, fan); lamp.visible = false; sc.add(lamp);
      const gain = () => Tb.map((_, i) => S.off && i === nearest() ? 0 : 1), nearest = () => { let b = 0, m = 1e9; Tb.forEach((t, i) => { const d = Math.hypot(t[0] - S.x, t[1] - S.y); if (d < m) { m = d; b = i; } }); return b; };
      const anger = (x, y, noisy, G) => { const o = N.anger({ x, y, E: E(), P: Tb, D: 74, h: HT, light: BRIGHT, r: noisy ? rnd : null, G: g }); if (!G) return o; let a = 0, X = 0, Y = 0; const cut = .02 * E() * BRIGHT * .26 * N.share(0, HT, 74); for (let i = 0; i < Tb.length; i++) { o.s[i] *= G[i]; const v = Math.max(0, o.s[i] - cut); a += v; X += v * Tb[i][0]; Y += v * Tb[i][1]; } return { s: o.s, x: X / a, y: Y / a, sum: o.s.reduce((p, v) => p + v, 0) }; };
      /** What the stored correction maps make of a raw position, near a known true place. */
      const mapAt = (x, y) => { const a = anger(x, y), b = anger(x + 2, y), d = anger(x, y + 2), J = [(b.x - a.x) / 2, (d.x - a.x) / 2, (b.y - a.y) / 2, (d.y - a.y) / 2], D = J[0] * J[3] - J[1] * J[2] || 1; return q => { const u = q.x - a.x, v = q.y - a.y; return [x + clamp((J[3] * u - J[1] * v) / D, -90, 90), y + clamp((J[0] * v - J[2] * u) / D, -90, 90)]; }; };
      const LW = 296, LH = 223, LP = 2; let grid = null, cloud = [], gridKey = '', sig0 = null, full = 0, spread = 0;
      function phantom() { const key = [S.maps, S.off && nearest(), S.iso].join(); if (key === gridKey && grid) return; gridKey = key; const a = new Float32Array(LW * LH), G = S.off ? gain() : null; for (let y = -204; y <= 204; y += 24) for (let x = -276; x <= 276; x += 24) { const fix = S.maps ? mapAt(x, y) : null; for (let i = 0; i < 26; i++) { const o = anger(x + (rnd() - .5) * 5, y + (rnd() - .5) * 5, true, G), p = fix ? fix(o) : [o.x, o.y], u = Math.round(p[0] / LP + LW / 2), v = Math.round(p[1] / LP + LH / 2); if (u >= 0 && v >= 0 && u < LW && v < LH) a[v * LW + u]++; } } grid = IL.blur2(a, LW, LH, .8); }
      let fix = null, fixKey = ''; const flashNow = () => { const k = [S.x, S.y, S.iso].join(); if (k !== fixKey) { fixKey = k; fix = mapAt(S.x, S.y); cloud = []; } const o = anger(S.x, S.y, true, S.off ? gain() : null), p = S.maps ? fix(o) : [o.x, o.y]; cloud.push(p); if (cloud.length > 500) cloud.shift(); return o; };
      let beat = 0; function lights(dt) { if (!S.play || App.still.matches) return 0; beat += dt; if (beat < .05) return 0; beat = 0; let o; for (let i = 0; i < 8; i++) o = flashNow(); full = o.sum; sig0 = o.s; drawLamp(o.s); return 1; }
      function drawLamp(s) { const top = Math.max(...s, 1), q = new T3.Quaternion(), L = Tb.map((t, i) => [i, Math.hypot(t[0] - S.x, t[1] - S.y)]).sort((a, b) => a[1] - b[1]).slice(0, 14), f = fan.geometry.attributes.position; Tb.forEach((t, i) => { const h = Math.max(.1, s[i] / top * 210), r = t[2] * .36; M4.compose(new T3.Vector3(t[0], 122 + h / 2, t[1]), q, new T3.Vector3(r, h, r)); bars.setMatrixAt(i, M4); }); bars.instanceMatrix.needsUpdate = true; eye.position.set(S.x, 9, S.y); eye.scale.setScalar(.8 + .5 * rnd()); L.forEach(([i], k) => { f.setXYZ(k * 2, S.x, 9, S.y); f.setXYZ(k * 2 + 1, Tb[i][0], 27, Tb[i][1]); }); f.needsUpdate = true; sc.invalidate(); }
      function showHead() {
        const a = grid || new Float32Array(LW * LH), over = new Uint8ClampedArray(LW * LH * 4); let mx = 0, my = 0, v2 = 0; for (const [x, y] of cloud) { mx += x; my += y; const u = Math.round(x / LP + LW / 2), v = Math.round(y / LP + LH / 2); for (let b = 0; b < 2; b++) for (let d = 0; d < 2; d++) if (u + d >= 0 && v + b >= 0 && u + d < LW && v + b < LH) { const p = ((v + b) * LW + u + d) * 4; over[p] = 255; over[p + 1] = 225; over[p + 2] = 77; over[p + 3] = 235; } } const n = cloud.length || 1; mx /= n; my /= n; for (const [x, y] of cloud) v2 += (x - mx) ** 2 + (y - my) ** 2; spread = Math.sqrt(v2 / 2 / n) * 2.355;
        film.set({ a, w: LW, h: LH, mm: LP, wc: 1.2, ww: 2.4, key: 'head' + S.maps, win: false, over: { a: over, k: 1 } }); film.caption('Where the camera puts the flashes', S.maps ? 'a plate with holes every 24 mm, corrected' : 'the same plate, raw positions'); film.corner('tr', '').corner('bl', '59 × 45 cm'); const e = S.off ? Math.hypot(mx - S.x, my - S.y) : 0; film.marks([{ ring: [S.x / LP + LW / 2, S.y / LP + LH / 2, 11, 11], exact: true, thin: true, text: e > 8 ? `true place, off by ${fmt(e)} mm` : 'true place' }]);
      }
      function pick(x, y, ph) { if (!light() || ph === 'up') return; S.x = Math.round(clamp((x - LW / 2) * LP, -270, 270)); S.y = Math.round(clamp((y - LH / 2) * LP, -200, 200)); }
      sc.grab = e => { if (other()) { const k = body && body.parts.skin && !sc.under(e) && sc.hit(e, [body.parts.skin]); if (!k) return null; const p = k.point.toArray(), Y = [0, 1, 0], t0 = sc.along(e, p, Y), g0 = S.gap; return { move(v) { S.gap = Math.round(clamp(g0 + t0 - sc.along(v, p, Y), 0, 150) / 5) * 5; }, up() {} }; } if (!light()) return null; const p = sc.onPlane(e, [0, 9, 0], [0, 1, 0]); if (!p || Math.hypot(p[0] - S.x, p[2] - S.y) > 55) return null; return { move(v) { const q = sc.onPlane(v, [0, 9, 0], [0, 1, 0]); if (q) { S.x = Math.round(clamp(q[0], -270, 270)); S.y = Math.round(clamp(q[2], -200, 200)); } }, up() {} }; };

      // ---------- other shapes: the patient under a pinhole, or under holes that lean ----------
      const SH = ['lab.shape', 'lab.frame', 'lab.shcan', 'lab.shcry'], LEHR = N.COL.LEHR, CONE = 200, CW = 300, CH = 240, PW = 150, PH = 120, GAP = 6, FULL = 300, pin = () => S.shp === 'pin', site = () => R0.SITE[S.org], far0 = k => site().clear[k === 'pin' ? 1 : 0] + S.gap, top = () => pin() ? CONE : LEHR.L + 6, focus = () => S.shp === 'div' ? -S.F : S.F;
      const optics = (k, b) => { if (k !== 'pin') return N.lean(k, LEHR, 140.5, b, S.F); const q = N.pinhole(S.pd, CONE, b, 140.5); return { Mx: q.M, My: q.M, rx: q.res, ry: q.res, eff: q.eff }; };
      const PITCH = 10, HOLE = 7.2, spread0 = y => pin() ? 1 : (focus() + y) / (focus() + LEHR.L / 2), coneAt = y => 17 + 133 * clamp((y - 3) / (CONE - 11), 0, 1);      // the holes are drawn eight times too coarse, or they could not be seen
      function shapeParts(K) {
        const L = LEHR.L, o = (x, y) => ({ sys: 'lab', t: [0, 1], to: [0, 0, 0], pin: [x, y, 0], look: [.3, .3, 1] });
        K.part('lab.shape', o(pin() ? 104 : -96, pin() ? 124 : L / 2), p => {
          if (pin()) { p.loft('lead#98a1a9', [[3, 15, 15, 2], [10, 20, 20, 2], [64, 56, 50, 2.3], [130, 104, 88, 3.4], [CONE - 5, 158, 128, 6]], { t: 7, seg: 96 }); p.lathe('tungsten', [[S.pd / 2, 4], [15.5, 0], [15.5, 9]], [0, 0, 0], { seg: 48 }); return; }
          const dy = PITCH * .8660254, r = HOLE / Math.sqrt(3), holes = []; for (let j = -1; j < 14; j++) { const q = Math.abs(j) % 2; for (let i = 0; i < 30 - q; i++) holes.push(P2.ngon(r, 6, 30, (i - 14.5 + q / 2) * PITCH, -j * dy)); }
          const g = Kit.G.ext([[-153, -122], [153, -122], [153, 15], [-153, 15]], L, { b: 0, holes }), slope = -1 / (focus() + L / 2), fan = S.shp === 'fan'; for (let i = 0; i < g.p.length; i += 3) { const k = spread0(L / 2 - g.p[i + 2]), a = g.n[i], b = g.n[i + 1], c1 = g.n[i + 2] || -(g.p[i] * a + (fan ? 0 : g.p[i + 1] * b)) * slope / k, l = Math.hypot(a, b, c1) || 1; if (!g.n[i + 2]) { g.n[i] = a / l; g.n[i + 1] = b / l; g.n[i + 2] = c1 / l; } g.p[i] *= k; if (!fan) g.p[i + 1] *= k; } p.put('lead#98a1a9', g, [0, L / 2, 0], { rot: FLAT }, 'z');
        });
        K.part('lab.frame', { ...o(166, top() - 6), tag: false }, p => p.ext('alux', P2.rrect(CW + 48, CH + 48, 10), 12, [0, top() - 9, 0], { rot: FLAT, b: 1, holes: [P2.rect(CW + 24, CH + 24)] }));
        K.part('lab.shcan', { ...o(120, top() - 1), tag: false }, p => p.ext('aluz', P2.rect(CW + 10, CH + 10), 1.2, [0, top() - .8, 0], { rot: FLAT, b: .2 }));
        K.part('lab.shcry', o(-118, top() + 5), p => p.ext('gel#bfe6c8', P2.rect(CW, CH), 9.5, [0, top() + 4.75, 0], { rot: FLAT, b: .4 }));
      }
      let guide = null, ward = null, body = null, glow = null, beams = null, shot = null, built = '', live2 = null, cumP = null, cumQ = null, secs = 0, due = 0, seenAt = '';
      function dress() {
        if (ward || !sc.ok) return; ward = new T3.Group(); ward.rotation.x = Math.PI; sc.add(ward); const own = { add: o => ward.add(...sc.own(o)), get gone() { return sc.gone; }, set dirty(v) { sc.invalidate(); } };
        body = App.patient3d(own, { pose: 'down', organs: ['bone'], region: 'all', s: 3.8, look: { skin: { base: .035, rim: .42 }, bone: { base: .035, rim: .1 } } }); glow = App.glow((f, q, o) => c.run(f, q, o), { size: 8 }); ward.add(...sc.own(glow.points)); beams = App.streaks(150); shot = App.shape.screen(CW, CH); shot.renderOrder = 6; shot.material.depthWrite = false; sc.add(beams.obj, shot);
      }
      const doseIn = () => { const q = site(), a = R0.AGENT[q.ag], v = R0.curve(q.ag, a.t), u = R0.unit(q.ag, a.A, a.t); for (let i = 0; i < v.length; i++) v[i] *= u; return v; };
      const goShape = c.live(async (draft, stale) => {
        if (!other() || draft) return; film.busy(.3); const o = { site: S.org, conc: doseIn(), y: .885, extra: site().extra, F: S.F, d: S.pd, f: CONE, w: PW, h: PH }, r = await Promise.all([c.run('tracer.through', { ...o, kind: 'par', dist: far0('par') }), c.run('tracer.through', { ...o, kind: S.shp, dist: far0(S.shp) })]); if (stale() || !other()) return; film.busy(null); live2 = r; cumP = new Float32Array(PW * PH); cumQ = new Float32Array(PW * PH); secs = 0; expose(App.still.matches || !S.play ? FULL : 40); showShape(); c.touch();
      });
      function expose(t) { if (!live2 || secs >= FULL) return; t = Math.min(t, FULL - secs); secs += t; [[cumP, live2[0].img], [cumQ, live2[1].img]].forEach(([a, m]) => { for (let i = 0; i < a.length; i++) if (m[i]) a[i] += IL.poisson(m[i] * t, rnd, g); }); }
      function showShape() {
        if (!cumP) return; const W2 = PW * 2 + GAP, a = new Float32Array(W2 * PH), put = (q, x0) => { const b = IL.blur2(q, PW, PH, 1), m = b.slice().sort()[Math.floor(b.length * .998)] || 1; for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) a[y * W2 + x0 + x] = b[y * PW + x] / m; return [b, m]; }; put(cumP, 0); const [b, m] = put(cumQ, PW + GAP);
        film.set({ a, w: W2, h: PH, mm: 2, wc: .5, ww: 1, map: 'hot', key: 'shape', win: false }); film.caption('The same organ, twice', `${site().name}, ${fmt(secs / 60, 1)} minutes each`); film.corner('tl', 'Parallel holes').corner('tr', SHAPE[S.shp]).corner('bl', '30 × 24 cm'); const up = pin() ? -1 : 1; film.marks([[14, 1], [PW + GAP + 14, up]].map(([x, d]) => ({ arrow: [x, PH / 2 + 13 * d, x, PH / 2 - 13 * d], text: 'head', thin: true })).concat({ line: [[PW + GAP / 2, 0], [PW + GAP / 2, PH]], color: '#5d7590', thin: true }));
        if (!shot) return; const I = shot.g.createImageData(PW, PH), H = App.MAPS.hot; for (let i = 0; i < b.length; i++) { const v = clamp(b[i] / m, 0, 1), k = Math.round(v * 255) * 3; I.data[i * 4] = H[k]; I.data[i * 4 + 1] = H[k + 1]; I.data[i * 4 + 2] = H[k + 2]; I.data[i * 4 + 3] = 255 * clamp(v * 2.2, 0, 1); } const q = shot.tmp || (shot.tmp = Object.assign(document.createElement('canvas'), { width: PW, height: PH })); q.getContext('2d').putImageData(I, 0, 0); shot.g.clearRect(0, 0, CW, CH); shot.g.drawImage(q, 0, 0, CW, CH); shot.g.strokeStyle = 'rgba(190,220,245,.75)'; shot.g.lineWidth = 2; shot.g.strokeRect(1, 1, CW - 2, CH - 2); shot.flush(); sc.invalidate();
      }
      /** One decay: half of the photons drawn get through, in truth one in thousands. All fly in the plane of the cut. */
      function fire() {
        const [ox, oy, oz] = site().at, D = far0(S.shp), f = focus(), yc = top() + 4; let p = null; for (let i = 0; i < 60; i++) { const q = glow.pick(rnd); if (!q) return; if (Math.abs(q[2] - oz) < 20 && Math.abs(q[0] - ox) < 170) { p = q; break; } } if (!p) return; let X = p[0] - ox; const b = p[1] - oy + D; if (b < 6) return; const cut = site().extra.some(e => Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]) < e[3]); if (cut) return;
        const from = x => [x, -b, 0], hit = to => { const k = fl.reduce((a, q) => q.k < a.k ? q : a); k.k = 1; k.p = to; k.c = RGB.ok; }, send = (x, to, kind) => beams.add(from(x), to, RGB[kind], { v: 620, tail: kind === 'ok' ? 90 : 46, done: kind === 'ok' ? () => hit(to) : null });
        if (rnd() < .45) { if (pin()) { const u = -X * yc / b; if (Math.abs(u) < CW / 2) send(X, [u, yc, 0], 'ok'); return; } const lean = S.shp !== 'pin', mid = X * (f + LEHR.L / 2) / (f - b), i = Math.round(mid / PITCH - .5) + .5; if (!lean || Math.abs(i) > 14.6) return; X = i * PITCH * (f - b) / (f + LEHR.L / 2); const u = X * (f + yc) / (f - b); if (Math.abs(u) < CW / 2) send(X, [u, yc, 0], 'ok'); return; }
        const s = Math.tan((rnd() - .5) * 2.4), lim = -Math.log(1 - rnd()) * .8; let path = 0; for (let y = -b + 2; y < top(); y += .5) { const x = X + s * (y + b); if (Math.abs(x) > 158) return; const inLead = pin() ? y > 1 && Math.abs(x) > (y < 9 ? S.pd / 2 + Math.abs(y - 4) * 2.6 : coneAt(y) - 7) && Math.abs(x) < coneAt(y) + 2 : y > 0 && y < LEHR.L && (() => { const q = x / spread0(y) / PITCH - .5; return Math.abs(q - Math.round(q)) * PITCH > HOLE / 2; })(); if (inLead) { path += .5 * Math.hypot(1, s); if (path > lim) { send(X, [x, y, 0], 'lead'); return; } } } send(X, [X + s * (yc + b), yc, 0], 'ok');
      }
      function shapes(dt) { if (!S.play || App.still.matches || !beams) return 0; clock += dt * 42; let k = 0; while (clock > 1) { clock--; if (++k < 5) fire(); } beams.step(dt); flicker(dt, 1.7); return 1; }
      function frameShape(ms) { const D = far0(S.shp), hi = top() + 26, lo = -D - site().half[1] * .55 - 26, h = hi - lo, mid = (hi + lo) / 2, cam = sc.B.cam, k = Math.tan(cam.fov * Math.PI / 360), r = Math.max(h * .6 / k, 188 / k / cam.aspect) + 60; sc.look([r * .27, mid + r * .36, r * .89], [0, mid, 0], ms); }
      /** Thin lines along the holes: to the point where they meet, or through the pinhole to the edges of what it sees. */
      function guides(D) { const L = [], f = focus(), low = -D - 70; if (pin()) for (const x of [-1, 1]) L.push([x * CW / 2, CONE, 0], [0, 4, 0], [0, 4, 0], [-x * CW / 2 * -low / CONE, low, 0]); else for (let i = -14.5; i < 15; i += 14.5 / 4) { const x = Math.round(i - .5) + .5, y = S.shp === 'div' ? low : Math.max(-S.F, low - 260); L.push([x * PITCH * spread0(LEHR.L), LEHR.L, 0], [x * PITCH * spread0(y), y, 0]); } if (guide) { sc.scene.remove(guide); guide.geometry.dispose(); } guide = App.shape.segs(L, 0xffe14d, .34); guide.renderOrder = 8; guide.frustumCulled = false; sc.add(guide); }
      function setShape() {
        dress(); if (!ward) return; const key = [S.shp, S.shp === 'pin' ? S.pd : S.F].join(); if (!built) sc.B.grow(k => shapeParts(k)); else if (built !== key) sc.B.rebuild(SH, k => shapeParts(k)); built = key; const D = far0(S.shp), q = site().at; ward.position.set(-q[0], q[1] - D, q[2]); shot.place([-CW / 2, top() + 10.2, -CH / 2], [CW, 0, 0], [0, 0, CH]); guides(D); beams.clear(); fl.forEach(f => { f.k = 0; }); glow.set(doseIn()); glow.load({ extra: site().extra }).then(() => sc.invalidate(), () => {}); const now = [S.shp, S.org].join(); if (now !== seenAt || mode !== 'shape') frameShape(mode === 'shape' ? 600 : 0); seenAt = now;
      }

      // ---------- charts ----------
      function shapeChart() {
        const K = ['par', ...Object.keys(SHAPE)], D = far0(S.shp), b0 = 30, b1 = 260, P0 = N.colEff(LEHR, 140.5), of = { blur: (k, b) => optics(k, b).rx, size: (k, b) => optics(k, b).Mx, cts: (k, b) => optics(k, b).eff / P0 }[S.splot], cap = { blur: 30, size: 5, cts: 6 }[S.splot]; ch.caption({ blur: 'Blur in the organ', size: 'Size in the picture', cts: 'Counts against parallel holes' }[S.splot], S.splot === 'size' ? '1: as large as it is' : 'drag to move the patient');
        ch.set({ x: { label: 'From the collimator to the organ (mm)', min: b0, max: b1, unit: 'mm', name: 'Distance' }, y: { label: { blur: 'FWHM (mm)', size: 'Times', cts: 'Times' }[S.splot], min: 0, max: cap }, series: K.map(k => ({ name: k === 'par' ? 'Parallel' : SHAPE[k], color: HUES[k], width: k === S.shp ? 3 : 1.4, dash: k !== S.shp && k !== 'par', pts: Array.from({ length: 47 }, (_, i) => b0 + i * 5).filter(b => k === 'pin' || k === 'par' || k === 'div' || b < S.F * .9).map(b => [b, of(k, b)]).filter(q => q[1] <= cap) })), points: [{ x: D, y: Math.min(cap, of(S.shp, D)), text: S.splot === 'blur' ? fmt(of(S.shp, D), 1) + ' mm' : '×' + fmt(of(S.shp, D), 2) }] });
      }
      function chart() {
        if (other()) { shapeChart(); return; } const e = E(), L = S.col === 'own' ? [...KEYS, 'own'] : KEYS, of = k => k === 'own' ? C() : N.COL[k];
        if (light()) { const s = sig0 || anger(S.x, S.y, false, S.off ? gain() : null).s, T = Array.from(s, (v, i) => [Math.hypot(Tb[i][0] - S.x, Tb[i][1] - S.y), v]).sort((a, b) => a[0] - b[0]); ch.caption('What each tube reports', 'electrons from its light-sensitive layer'); ch.set({ x: { label: 'Distance from the flash (mm)', min: 0, max: 260, unit: 'mm', name: 'Tube at' }, y: { label: 'Electrons', min: 0 }, series: [{ color: 'var(--c0)', dots: true, r: 5, pts: T.filter(q => q[0] < 260) }], legend: false }); return; }
        if (S.plot === 'res') { ch.caption('Sharpness against distance', 'drag to move the patient'); ch.set({ x: { label: 'Distance from the collimator (mm)', min: 0, max: 300, unit: 'mm', name: 'Distance' }, y: { label: 'Blur, FWHM (mm)', min: 0, max: Math.min(45, Math.ceil(sys(C(), 300) / 10 + 1) * 10), unit: 'mm' }, series: L.map(k => ({ name: NAME[k], color: HUE[k], width: k === S.col ? 3 : 1.4, dash: k !== S.col, pts: Array.from({ length: 31 }, (_, i) => [i * 10, sys(of(k), i * 10)]) })), points: [{ x: S.b, y: sys(C(), S.b), text: fmt(sys(C(), S.b), 1) + ' mm' }] }); }
        else if (S.plot === 'trade') { ch.caption('Sharp or sensitive', `at 10 cm, ${fmt(e)} keV`); ch.set({ x: { label: 'Blur at 10 cm (mm)', min: 4, max: 16, unit: 'mm', name: 'Blur' }, y: { label: 'Counts per second per MBq', min: 0 }, series: [{ color: 'var(--c0)', width: 1.4, dash: true, name: 'Same plate, other lengths', pts: Array.from({ length: 40 }, (_, i) => { const q = { ...C(), L: C().L * (.55 + i * .035) }; return [sys(q, 100), N.cps(q, e, LINE(S.iso)[1])]; }).filter(p => p[0] > 4 && p[0] < 16) }], points: L.map(k => ({ x: sys(of(k), 100), y: N.cps(of(k), e, LINE(S.iso)[1]), text: k === 'own' ? 'Yours' : k, color: k === S.col ? 'var(--wax)' : 'var(--c0)' })), legend: false }); }
        else { const P = []; let m = 1; for (let x = 0; x < FW; x++) { let s = 0; for (let y = FH / 2 - 8; y < FH / 2 + 8; y++) s += rec[y * FW + x]; P.push([(x - FW / 2) * PX, s]); m = Math.max(m, s); } ch.caption('Profile across the two points'); ch.set({ x: { label: 'Position (mm)', min: -55, max: 55, unit: 'mm', name: 'Position' }, y: { label: 'Counts', min: 0, max: m * 1.08 }, series: [{ color: 'var(--c5)', pts: P, area: true }], marks: [{ x: -S.sep / 2 }, { x: S.sep / 2 }] }); }
      }
      let mode = '', shape = ''; function stageFor() {
        if (!sc.ok) return; const key = [S.col, S.hole, S.wall, S.len].join(); if (key !== shape) { if (shape) sc.again('lab', LAB.map(i => i.slice(4))); shape = key; } if (light()) sc.bring('gchead'); holes.visible = !light() && !other(); lamp.visible = light(); if (other()) setShape(); const extra2 = ward ? [ward, beams.obj, shot, guide] : []; extra2.forEach(q => { q.visible = other(); }); flash.visible = !light(); sc.B.set({ hide: new Set(light() ? [...LAB, ...SH] : other() ? [...LAB, ...HID] : [...HID, ...SH]), cut: light() ? '' : 'half', names: light() ? ['gchead.crystal', 'gchead.glass', 'gchead.pmts'] : other() ? ['lab.shape', 'lab.shcry'] : LAB }); if (other()) { /* framed above */ } else if (light()) { if (mode !== 'light') { const cam = sc.B.cam, f = Math.max(1080, 345 / Math.tan(cam.fov * Math.PI / 360) / cam.aspect); sc.look([f * .29, 90 + f * .47, f * .83], [0, 90, 10], mode ? 800 : 0); } drawLamp(anger(S.x, S.y, false, S.off ? gain() : null).s); } else frameHoles(mode === 'holes' ? 350 : 0); mode = S.view; if (sc.hint) sc.hint.textContent = light() ? 'Drag the flash. Columns: signal of each tube' : other() ? pin() ? 'Drag the patient up or down' : 'Drag the patient. Holes drawn 8 times too coarse' : 'Yellow gets through, red ends in lead, violet crosses a wall'; sc.fresh();
      }
      const L = s => s.view === 'light', NL = s => s.view === 'holes', SV = s => s.view === 'shape';
      c.console(ui.group('Look at', ui.seg('view', null, [['holes', 'The holes'], ['shape', 'Other shapes'], ['light', 'The flash']]), ui.seg('iso', 'Source', [['Tc-99m', '⁹⁹ᵐTc'], ['In-111', '¹¹¹In'], ['I-131', '¹³¹I']], { when: s => !SV(s) }), ui.toggle('play', 'Photons')),
        ui.group('Collimator', ui.seg('col', null, Object.entries(NAME), { when: NL }), ui.slider('hole', 'Hole', .8, 5, .1, { unit: 'mm', when: s => NL(s) && s.col === 'own' }), ui.slider('wall', 'Wall', .1, 3, .05, { unit: 'mm', when: s => NL(s) && s.col === 'own' }), ui.slider('len', 'Length', 10, 60, 1, { unit: 'mm', when: s => NL(s) && s.col === 'own' }), ui.seg('shp', null, Object.entries(SHAPE), { when: SV }), ui.slider('F', 'Holes meet at', 330, 800, 10, { unit: 'mm', when: s => SV(s) && s.shp !== 'pin' }), ui.slider('pd', 'Width of the pinhole', 2, 8, .5, { unit: 'mm', when: s => SV(s) && s.shp === 'pin' }), ui.toggle('maps', 'Correction maps', { when: L }), ui.toggle('off', 'Nearest tube off', { when: L })),
        ui.group('Patient', ui.seg('org', null, Object.entries(R0.SITE).map(([k, q]) => [k, q.name]), { when: SV }), ui.slider('gap', 'Gap to the skin', 0, 150, 5, { unit: 'mm', when: SV }), ui.slider('b', 'Distance to the collimator', 0, 300, 5, { unit: 'mm', when: NL }), ui.slider('sep', 'Gap between the points', 4, 40, 1, { unit: 'mm', when: NL }), ui.slider('x', 'Flash, left to right', -270, 270, 1, { unit: 'mm', when: L }), ui.slider('y', 'Flash, front to back', -200, 200, 1, { unit: 'mm', when: L })), ui.group('Chart', ui.seg('plot', null, [['res', 'Distance'], ['trade', 'Trade-off'], ['prof', 'Profile']], { when: NL }), ui.seg('splot', null, [['blur', 'Blur'], ['size', 'Size'], ['cts', 'Counts']], { when: SV })),
        ui.group('Readings', ui.read(() => other() ? shapeRead() : light() ? [['Photon energy', fmt(E()) + ' keV'], ['Light photons made', fmt(+(E() * 38).toPrecision(2))], ['Electrons in all tubes', full ? fmt(full) : '…'], ['Scatter of one position', cloud.length > 60 ? fmt(spread, 1) + ' mm' : '…'], ['Stopped by the crystal', fmt(100 * N.stops('NaI', E(), 9.5)) + ' %']] : [['Collimator alone', fmt(N.colRes(C(), E(), S.b), 1) + ' mm'], ['Crystal and tubes', fmt(N.RI(E()), 1) + ' mm'], ['Together', fmt(sys(C(), S.b), 1) + ' mm', S.sep >= sys(C(), S.b) ? 'ok' : 'warn'], ['Sensitivity in air', fmt(N.cps(C(), E(), LINE(S.iso)[1])) + ' cps/MBq'], ['Photons let through', one(N.colEff(C(), E()))], ['Leak through a wall', fmt(100 * leak(), leak() < .1 ? 1 : 0) + ' %', leak() > .05 ? 'warn' : 'ok']])));
      const shapeRead = () => { const D = far0(S.shp), q = optics(S.shp, D), p = optics('par', far0('par')); return [['Collimator to organ', `${D} mm`], ['Size in the picture', '×' + fmt(q.Mx, 2) + (S.shp === 'fan' ? ' across, ×1 along' : '')], ['Blur in the organ', fmt(q.rx, 1) + ' mm', q.rx < p.rx ? 'ok' : 'warn'], ['With parallel holes', `${fmt(p.rx, 1)} mm at ${far0('par')} mm`], ['Counts against those', '×' + fmt(q.eff / p.eff, 2), q.eff > p.eff ? 'ok' : 'warn'], ['The crystal sees', `${fmt(CW / q.Mx / 10)} × ${fmt(CH / q.My / 10)} cm`]]; };
      let slow = 0;
      return {
        update(d) { if (other()) { if (d.first || ['view', 'shp', 'org', 'gap', 'F', 'pd'].some(k => d.has(k))) { stageFor(); goShape(); } chart(); return; } if (d.first || ['view', 'col', 'hole', 'wall', 'len', 'b', 'sep', 'iso', 'off', 'x', 'y'].some(k => d.has(k))) { if (!light()) clear(); stageFor(); } if (light() && (d.first || ['view', 'maps', 'off', 'iso', 'x', 'y'].some(k => d.has(k)))) { cloud = []; phantom(); for (let i = 0; i < 90; i++) flashNow(); showHead(); } if (!light()) { near = Math.min(near, Math.max(20, S.b)); far = Math.max(far, S.b); collect(1.2); showPoints(); } chart(); },
        frame(t, dt) { if (other()) { if (!S.play || App.still.matches || secs >= FULL || !live2) return; expose(Math.min(dt, .1) * 24); due += dt; if (due > .3) { due = 0; showShape(); } return; } if (S.play && !App.still.matches && !light()) collect(Math.min(dt, .1)); slow += dt; if (slow < .22) return; slow = 0; if (light()) { showHead(); chart(); } else { showPoints(); if (S.plot === 'prof') chart(); } c.touch(); },
        values: () => ({ rc: fmt(N.colRes(C(), E(), S.b), 1) + ' mm', ri: fmt(N.RI(E()), 1) + ' mm', rs: fmt(sys(C(), S.b), 1) + ' mm', eff: one(N.colEff(C(), E())), cps: fmt(N.cps(C(), E(), LINE(S.iso)[1])) + ' counts per second per MBq', leak: fmt(100 * leak(), 1) + ' %', res: sys(C(), S.b), moved: far >= 3 * near, pen: leak(), ...(q => ({ smag: fmt(q.Mx, 2) + ' times' + (S.shp === 'fan' ? ' across, 1 along' : ''), sblur: fmt(q.rx, 1) + ' mm', scts: fmt(q.eff / N.colEff(LEHR, 140.5), 2) + ' times', big: q.Mx, fine: q.rx }))(optics(S.shp, far0(S.shp))) }),
      };
    },
  });
  const R = String.raw;
  App.text.gamma = {
    read: R`
## A picture made by refusing
A gamma ray can start anywhere and fly anywhere. To know where it came from, you must know its direction. A lens does this for light. For gamma rays, the only way is a {{collimator}}: a lead plate that lets through what flies straight up a hole and stops the rest.

About one photon in 10,000 survives. This is why these pictures are grainy, why they take minutes, and why more activity helps.

## Two rules worth knowing by heart
! **Sharpness falls with distance.** Each hole looks along a narrow cone that opens. At [[the surface|view=holes;b=0]] the blur is about 4 mm, at [[10 cm|view=holes;b=100]] 7 mm, at [[25 cm|view=holes;b=250]] 13 mm. Bring the head as close as the patient allows.

! **Sensitivity does not.** Further away each hole catches less of a point, but more holes see it. In air the two cancel. Move the patient back and watch the reading stay the same.

## Place the patient
- Empty bladder, no metal, no contamination on clothes. A drop of urine looks like a hot spot in the bone.
- The head as close as possible, over the whole body or right over the organ. For SPECT the camera feels its way: light beams at the edge of the head find the skin, and the head [[follows the outline|@spect:obj=rods;radius=150]] instead of a circle.
- A plate that feels touch covers the collimator. If it meets the patient, all movement stops. Test it every day, before the first patient lies down.
- Mark the side. A picture from behind shows left on the left, one from the front does not.

## Choose the collimator by energy
| Collimator | Holes | Use |
| [[Low energy, high resolution\|view=holes;col=LEHR;iso=Tc-99m]] | 1.1 mm, thin walls | Technetium. Bone, brain, heart |
| [[Low energy, all purpose\|view=holes;col=LEAP;iso=Tc-99m]] | 1.5 mm, thin walls | Fast studies, such as a renogram |
| [[Medium energy\|view=holes;col=ME;iso=In-111]] | 2.9 mm, 1.1 mm walls | Indium-111, gallium-67, lutetium-177 |
| [[High energy\|view=holes;col=HE;iso=I-131]] | 3.4 mm, 2 mm walls | Iodine-131 |
[[Iodine-131 behind the thin plate|view=holes;col=LEHR;iso=I-131]] gives a haze with a six-pointed star. The points of the star follow the thinnest parts of the walls. Less than 5 % leak is the usual rule.

## Other shapes
- **Pinhole:** one small hole. It enlarges [[the thyroid|view=shape;shp=pin;org=thyr;gap=30]] and turns it upside down. The cold nodule in the lower pole is easy to see, and the plate with parallel holes hardly shows it. The tip also gets closer: a flat plate already touches chin and chest. [[Further away|view=shape;shp=pin;org=thyr;gap=100;splot=cts]] the counts fall with the square of the distance.
- **Converging:** all holes point at one spot in front of the plate. [[The brain|view=shape;shp=conv;org=brain;gap=10]] fills the crystal, and there are more counts than with parallel holes. Good for small organs and children.
- **Diverging:** the opposite. [[Both lungs|view=shape;shp=div;org=lung;gap=10]] fit on a small crystal, smaller and with fewer counts.
- **Fan beam:** the holes lean in one direction only. Used for [[SPECT of the brain|view=shape;shp=fan;org=brain;gap=10]].

## Then the flash
[[Look at the crystal|view=light]]. One photon of 140 keV makes some 5,000 light photons. Every tube sees a part of them. The camera adds all signals for the **energy** and takes their weighted average for the **position**. Drag the flash and watch.

[[Without the stored correction maps|view=light;maps=false]] straight rows of holes bend, and flashes pile up under each tube. [[With one tube switched off|view=light;off=true;maps=true]] its area goes blank, and events nearby are pushed away.`,
    physics: R`
## Collimator
With hole width $d$, wall $t$, length $L$ and distance $b$. Photons cross a little lead at both ends, so the hole works as if it were shorter: $L_e = L - 2/\mu$.
$$ R_c = \frac{d\,(L_e + b)}{L_e} \qquad g = \left[0.26\,\frac{d}{L_e}\right]^2 \left[\frac{d}{d+t}\right]^2 $$
= Collimator blur now | rc
= Photons let through | eff
Halve $d$ and the blur halves, but the counts fall to a quarter or less. Nothing in the software gets round this. See [[the trade-off|view=holes;plot=trade]].

## The whole camera
Blurs that have nothing to do with each other add as squares:
$$ R_s = \sqrt{R_i^2 + R_c^2} $$
= Crystal and tubes | ri
= Together | rs
At the depth of an organ the collimator term is by far the larger. A better crystal would hardly help.

## Walls
The shortest way through a wall is $w \approx tL/(2d+t)$. The share that gets through is $e^{-\mu w}$.
= Leak now | leak
Lead stops half of the photons of 140 keV in 0.26 mm, of 364 keV in 2.2 mm. So a wall for iodine must be about ten times as thick.

## Holes that lean
The holes of a converging plate meet at a distance $F$ in front of it. An organ at distance $b$ becomes larger, and more holes look at it:
$$ M = \frac{F+L}{F-b} \qquad \frac{g}{g_{\text{par}}} \approx \left[\frac{F}{F-b}\right]^2 $$
A diverging plate has its focus behind: put $-F$ for $F$, and both become smaller than one. In a fan beam only one direction leans, so the square goes. For a pinhole of width $d$ at a distance $f$ from the crystal:
$$ M = \frac{f}{b} \qquad R_c = \frac{d\,(f+b)}{f} \qquad g = \frac{d^2}{16\,b^2} $$
= [[Size in the picture now\|view=shape;splot=size]] | smag
= [[Blur in the organ\|view=shape;splot=blur]] | sblur
= [[Counts against parallel holes\|view=shape;splot=cts]] | scts
An enlarged picture also hides the blur of the crystal: in the organ it counts only as $R_i/M$. This is why a pinhole can be sharper than the crystal behind it.

## Position and energy
$$ X = \frac{\sum_i x_i S_i}{\sum_i S_i} \qquad Z = \sum_i S_i $$
The noise of $X$ comes from counting electrons. With $N$ electrons in all the tubes the position scatters in proportion to $1/\sqrt N$, and so does the energy. More light gives both a sharper picture and a narrower peak.

## Dead time
Each flash keeps the camera busy for a few microseconds. If the true rate is $n$ and the pause $\tau$:
$$ m = \frac{n}{1+n\tau} \;\text{(fixed pause)} \qquad m = n\,e^{-n\tau} \;\text{(each new event restarts it)} $$
With $\tau$ = 2 µs, 20 % is lost at about 110,000 counts per second. A first-pass study of the heart, or a patient after iodine therapy, can reach this.`,
    build: R`
## Anger logic in ten lines
${'```'}python
import numpy as np

def anger(signals, xy, cut=0.02):
    """signals: (events, tubes), xy: (tubes, 2) in mm"""
    s = np.clip(signals - cut * signals.max(axis=1, keepdims=True), 0, None)
    z = signals.sum(axis=1)                       # energy
    pos = s @ xy / s.sum(axis=1, keepdims=True)   # centre of gravity
    return pos, z

def nema_fwhm(profile, mm):                       # width at half height, with interpolation
    p, half = np.asarray(profile, float), max(profile) / 2
    i = np.flatnonzero(p >= half); a, b = i[0], i[-1]
    left = a - (p[a] - half) / (p[a] - p[a - 1])
    right = b + (p[b] - half) / (p[b] - p[b + 1])
    return (right - left) * mm
${'```'}
The centre of gravity is simple, fast, and biased. A better estimate fits the expected light pattern to all signals (maximum likelihood) and also gives the depth. Small networks do the same job and run in a programmable chip.

## Three maps make a camera
1. **Energy map:** the peak sits at a slightly different place under each spot. Measured with an even source, stored on a grid.
2. **Linearity map:** where does a flash really come from? Measured with a plate that has a regular pattern of holes or slits.
3. **Uniformity map:** what remains, as a table of factors. It must stay a small correction. If it has to hide a real fault, noise and artefacts follow.

## In the DICOM file
- One NM object holds many frames in one pixel array. The vectors say what each frame is: (0054,0010) energy window, (0054,0020) detector, (0054,0080) slice.
- (0018,1180) names the collimator, (0054,0014) and (0054,0015) are the window limits.
- (0018,0070) counts accumulated, (0018,1242) duration of a frame in milliseconds.
- Pixel values are counts. Do not normalise them away: the noise model of any later step needs them.

## Software that sees in the dark
Networks that turn a five-minute scan into something like a twenty-minute scan work well on average. They were trained on typical patients. What they do with a rare, faint finding is the question to test, with counts removed at random from real list-mode data.`,
    try: [['Separate two points that are 8 mm apart', (S, v) => S.view === 'holes' && S.sep <= 8 && S.sep >= v.res], ['Move the patient three times further away and find the reading that does not change', (S, v) => v.moved], ['Give iodine-131 and find the collimator that stops the star', S => S.view === 'holes' && S.iso === 'I-131' && S.col === 'HE'], ['Design a plate with less than 7 mm blur at 10 cm and under 5 % leak at 171 to 245 keV', (S, v) => S.col === 'own' && S.iso === 'In-111' && S.b === 100 && v.res < 7 && v.pen < .05], ['Show the thyroid at least three times as large, with less than 4.5 mm of blur', (S, v) => S.view === 'shape' && S.org === 'thyr' && v.big >= 3 && v.fine < 4.5], ['See what the camera would record without its correction maps', S => S.view === 'light' && !S.maps]],
  };
})();
