// Doppler: colour, spectrum and sound of a vessel you can narrow.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen, h, MAPS } = App, { us, vessel, clamp, TAU, V } = IL, D = Math.PI / 180, COLS = 720, ROWS = 220;
  const E = (n, flow, p, d, at, r, tilt, steer, f0, prf, o = {}) => ({ n, flow, p, d, at, r, tilt, steer, f0, prf, dir: 1, s: 0, cw: false, base: .2, bg: 'muscle', cs: 40, tip: '', ...o });
  const PRE = {
    cca: E('Common carotid', 'cca', 'linear', 40, 20, 3.3, 10, 20, 5, 7, { tip: 'Sharp upstroke, some flow in diastole.' }),
    ica: E('Internal carotid', 'ica', 'linear', 40, 20, 2.6, 10, 20, 5, 7, { tip: 'Feeds the brain: low resistance, flow all the time.' }),
    eca: E('External carotid', 'eca', 'linear', 40, 18, 2.2, 10, 20, 5, 7, { tip: 'Feeds face and scalp: high resistance. Tapping the temple shows in the curve.' }),
    tight: E('Carotid, 75 % stenosis', 'ica', 'linear', 40, 20, 2.7, 10, 20, 5, 9, { s: 75, base: .3, cs: 60, tip: 'Fast jet, aliasing, broad spectrum behind it.' }),
    tardus: E('Behind a stenosis', 'tardus', 'linear', 40, 20, 2.6, 10, 20, 5, 3, { cs: 20, tip: 'Slow, late upstroke: tardus and parvus. Look upstream.' }),
    renal: E('Renal artery', 'renal', 'curved', 130, 80, 3, 34, 0, 2.5, 5, { bg: 'fat', cs: 50, tip: 'Normal below 180 cm/s, ratio to the aorta below 3.5.' }),
    portal: E('Portal vein', 'portal', 'curved', 130, 80, 6, 32, 0, 2.5, 1.6, { bg: 'liver', cs: 25, tip: 'Even flow towards the liver, 16 to 40 cm/s.' }),
    hepv: E('Hepatic vein', 'hepv', 'curved', 130, 80, 4.5, 44, 0, 2.5, 2, { bg: 'liver', cs: 30, base: 0, tip: 'Up and down with the right atrium.' }),
    femoral: E('Common femoral', 'femoral', 'linear', 50, 24, 4.2, 10, 20, 5, 8, { cs: 50, base: .15, tip: 'Three phases at rest: forward, back, forward.' }),
    umb: E('Umbilical artery', 'umb', 'curved', 120, 65, 2.6, 38, 0, 3, 3, { bg: 'fluid', cs: 30, tip: 'Flow in diastole must not vanish.' }),
    umbr: E('Umbilical, reversed', 'umbr', 'curved', 120, 65, 2.6, 38, 0, 3, 3, { bg: 'fluid', cs: 30, base: .05, tip: 'Reversed flow in diastole: placenta failing.' }),
    as: E('Aortic valve jet', 'as', 'phased', 150, 95, 9, 86, 0, 2, 5, { cw: true, dir: -1, base: -.3, cs: 60, tip: 'From the apex, away from the probe. Only continuous wave shows the true peak.' }),
  };
  const VEIN = { portal: 1, hepv: 1 };
  App.station({
    id: 'doppler', title: 'Doppler', find: 'Doppler colour spectral pulsed continuous wave angle correction aliasing Nyquist PRF baseline wall filter sample gate resistive index RI PI PSV EDV carotid stenosis renal portal hepatic umbilical tardus parvus power Doppler Bernoulli Kasai',
    lede: 'Moving blood shifts the pitch of an echo by about one part in a thousand. That is enough to measure speed, grade a stenosis and hear the heart beat.',
    state: { pre: 'cca', s: 0, tilt: 10, steer: 20, auto: true, corr: 60, f0: 5, prf: 7, base: .2, wall: 80, gate: 2, gx: 0, gy: 0, cw: false, cws: 20, gain: 0, col: 'colour', cs: 40, rate: 72, run: true, meas: true },
    preset(o) { const q = PRE[o.pre]; return q ? { s: q.s, tilt: q.tilt, steer: q.steer, f0: q.f0, prf: q.prf, base: q.base, cw: q.cw, cs: q.cs, gx: 0, gy: 0, auto: true, gate: 2, ...o } : o; },
    build(c) {
      const { S, ui } = c; c.layout('"a f" 1fr "t f" 1.02fr / minmax(0,1.22fr) minmax(0,1fr)'); let sc = null; const film = c.film('f', { cap: 'Colour picture', window: false, paint: over, onPick: (x, y, ph) => { if (!im) return; const { mm, x0, y0 } = im.view, a = x0 + (x + .5) * mm, b = y0 + (y + .5) * mm - Q().at, t = S.tilt * D; S.gx = clamp(Math.round(-(a * Math.cos(t) + b * Math.sin(t)) * 2) / 2, -lim(), lim()); S.gy = clamp(Math.round((-a * Math.sin(t) + b * Math.cos(t)) / Q().r * 10) / 10, -1.4, 1.4); } }), trace = c.graphic('t', { cap: 'Spectrum', paint: draw });
      const Q = () => PRE[S.pre], P = () => us.PROBES[Q().p], lim = () => Q().p === 'linear' ? 17 : 32, clock = { t: 0 }; let im = null, sh = vessel.shape(0), rx = null, cells = null, dots = [], gate = null, beamL = null, cur = null, last = 0, next = 0, wave = 0, colF = 0, env = [], M = null, truth = null;
      const ring = document.createElement('canvas'); ring.width = COLS; ring.height = ROWS; const rg = ring.getContext('2d'); rg.fillStyle = '#000'; rg.fillRect(0, 0, COLS, ROWS); const colI = rg.createImageData(1, ROWS); let head = 0, iq = { re: new Float32Array(1 << 15), im: new Float32Array(1 << 15), n: 0, line: 0 };
      // ---- geometry: flow runs along (-cos tilt, -sin tilt) in the picture (x right, y down) ----
      const flowDir = () => [-Math.cos(S.tilt * D) * Q().dir, -Math.sin(S.tilt * D) * Q().dir], gatePos = () => { const t = S.tilt * D, r = Q().r; return [-S.gx * Math.cos(t) - S.gy * r * Math.sin(t), Q().at - S.gx * Math.sin(t) + S.gy * r * Math.cos(t)]; };
      const angleAt = (x, y) => { const b = vessel.beamAt(P(), x, y, S.steer), f = flowDir(); return Math.acos(clamp(-(b[0] * f[0] + b[1] * f[1]), -1, 1)) / D; }, truA = () => angleAt(...gatePos()), corr = () => S.auto ? truA() : S.corr, prf = () => S.cw ? S.cws : Math.min(S.prf, prfMax()), prfMax = () => 770 / Math.max(5, gateDepth()), gateDepth = () => { const [x, y] = gatePos(); return Q().p === 'linear' ? y / Math.cos(S.steer * D) : Math.hypot(x, y + P().R) - P().R; };
      const FL = () => us.FLOW[Q().flow], peakAt = () => { const a = sh.at(S.gx, S.gy); return a.in ? FL().psv * a.v : 0; }, cosC = () => { const k = Math.cos(corr() * D); return Math.abs(k) < .03 ? .03 : k; }, nyq = () => us.C0 * 100 * prf() * 1000 / (4 * S.f0 * 1e6 * Math.abs(cosC()));
      function retune() { sh = vessel.shape(S.s / 100); const a = sh.at(S.gx, S.gy), inn = a.in, broad = Math.max(FL().broad || 0, a.t * 1.6, clamp((S.gate - 2) / 16, 0, .4)); const o = { f0: S.f0, prf: prf() * 1000, angle: truA(), flow: Q().flow, psv: inn ? FL().psv * a.v : 0, rate: S.rate, profile: clamp(S.gate / (2 * Q().r), .06, 1) * .8, wall: S.wall, noise: .8, clutter: 40 * (Math.abs(S.gy) > .7 ? 3 : 1), broad }; if (!inn) o.noise = 1.6; if (!rx) rx = us.receiver(o); else Object.assign(rx.o, o); const P0 = rx.o; P0.beat = 60 / (FL().rate || S.rate); const k = us.indices(Q().flow, inn ? FL().psv * a.v : 0); truth = inn ? k : null; }
      // ---- the scene, in millimetres: probe above, vessel in a block of tissue that is cut open along the plane of the picture ----
      const Lv = () => Q().p === 'linear' ? 70 : 150, WIDE = () => Q().p === 'linear' ? 31 : 62, FLESH = { muscle: 'silicone#97423a', liver: 'silicone#7a3a2d', fat: 'silicone#d8b86c', fluid: 'gel#7fb6cf' };
      function extra(K) {
        const q = Q(), r = q.r, L = Lv(), n = 1100, arc = { ax: 'x', from: -22, arc: 224, seg: 72 };
        for (const [id, sys, a, b, m, x] of [['coat', 'wall', 1.17, 1.32, 'silicone#d9ab8c', 0], ['media', 'wall', 1.045, 1.17, 'silicone#b5463f', .012], ['intima', 'wall', 1, 1.045, 'silicone#f1cfbf', .024]]) K.part('lab.' + id, { sys: 'lab', frame: 'vessel', cut: false, tag: id === 'coat', pin: [L * .28, -r * 1.2, r * .5] }, p => p.lathe(m, [[a * r, -L / 2 * (1 - x)], [b * r, -L / 2 * (1 - x)], [b * r, L / 2 * (1 - x)], [a * r, L / 2 * (1 - x)]], null, arc));
        K.part('lab.plaque', { sys: 'lab', frame: 'vessel', cut: false, pin: [0, r * (sh.R(0) + 1) / 2, r * .3] }, p => { const P = [], e = 4.19, s2 = S.s < 4 ? vessel.shape(.04) : sh; for (let i = 0; i <= 40; i++) { const x = -e + 2 * e * i / 40; P.push([Math.min(s2.R(x), .995) * r, x]); } p.lathe('foam#d9b45e', [...P, [1.004 * r, e], [1.004 * r, -e]], null, { ...arc, crease: 60 }); p.lathe('silicone#efe0c4', [...P.map(([a, x]) => [a - .012 * r, x]), ...P.slice().reverse().map(([a, x]) => [a + .02 * r, x])], null, { ...arc, from: -21, arc: 222, crease: 60 }); if (S.s > 45) for (const [x, w, g] of [[-1.6, 60, .5], [.9, 150, .56], [2, 205, .42]]) p.in([x, 0, 0], [w, 0, 0], () => p.ball('ceramic#f6f1e4', r * S.s / 100 * .13, [0, r * (1 - S.s / 100 * g), 0], { flat: .7 })); });
        const cell = new Kit.Part('cell', {}), z = Math.max(.8, r / 3.3); cell.lathe('silicone#c3221f', [[0, -.045], [.12, -.055], [.23, -.105], [.31, -.085], [.345, 0], [.31, .085], [.23, .105], [.12, .055], [0, .045]], null, { seg: 14, crease: 80 }); const m = cell.group(false).children[0]; cells = new T3.InstancedMesh(m.geometry, m.material, n); cells.frustumCulled = false; cells.castShadow = false; cells.receiveShadow = true;
        K.part('lab.cells', { sys: 'lab', frame: 'vessel', cut: false, pin: [-L * .2, 0, r * .4] }, p => p.obj(cells)); const rn = IL.rng(4); dots = Array.from({ length: n }, () => ({ x: (rn() - .5) * L, p: Math.sqrt(rn()) * .93, a: rn() * TAU, w: rn() * TAU, k: z })); dots.L = L; dots.r = r;
        K.part('lab.tissue', { sys: 'lab', cut: false, pin: [WIDE() * .72, -(q.at + r * 2.4), 0] }, p => {
          const pr = P(), R = pr.R || 0, W = WIDE(), deep = q.p !== 'linear', low = q.at + r * 1.3 + (deep ? 22 : 9), t = S.tilt * D, N = [Math.sin(t), Math.cos(t)], C = [0, -q.at], gap = r * 1.31, bow = q.p === 'curved', half = (pr.half || 0) * D;
          const surf = (d, wavy) => { const o = []; for (let i = 0; i <= 48; i++) { const x = -W + 2 * W * i / 48, k = d + (wavy ? 1.2 * Math.sin(x / 7) : 0); o.push([x, bow ? -(Math.abs(x) < (R + k) * Math.sin(half) ? Math.sqrt((R + k) ** 2 - x * x) - R : (R + k) * Math.cos(half) - R) : -k]); } return o; };
          const cut = (P2_, s) => { const o = [], f = v => s * (N[0] * (v[0] - C[0]) + N[1] * (v[1] - C[1])) - gap; P2_.forEach((v, i) => { const u = P2_[(i + P2_.length - 1) % P2_.length], a = f(u), b2 = f(v); if (a >= 0 !== b2 >= 0) { const k = a / (a - b2); o.push([u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k]); } if (b2 >= 0) o.push(v); }); return o; };
          const lay = (mat, top, bottom, z0) => { for (const s of [1, -1]) { const o = cut([...top, ...bottom.slice().reverse()], s); if (o.length > 2) p.ext(mat, o, 17 - z0, [0, 0, -.05 - z0 - (17 - z0) / 2], { b: 0, crease: 30 }); } };
          const fat = deep ? 14 : 6; lay('silicone#e9c2a4', surf(0), surf(1.6), 0); lay('foam#e6c677', surf(1.6), surf(fat, 1), .12); lay(FLESH[q.bg], surf(fat, 1), [[-W, -low], [W, -low]], .05);
        });
      }
      sc = c.machine('a', { parts: { usprobe: { rot: [180, 0, 90], skip: ['cpins', 'cboard', 'clock', 'ccover'], set: { kind: Q().p } } }, frames: { vessel: {} }, extra, world: { rot: [-90, 0, 0] }, floor: null, light: [-.5, 1.1, 1.2], view: { dir: [.22, .08, 1], fill: .92, list: ['lab.tissue', 'usprobe.nose'] }, names: ['lab.cells', 'lab.plaque', 'lab.tissue'], hint: 'Click a part. Drag to turn',
        info: { usprobe: { d: null }, 'lab.cells': () => ({ n: 'Red cells', w: 'Drawn a hundred times too large. A real one is 8 µm wide, far smaller than the wavelength, so it scatters sound to all sides. Thousands of them together make the signal.', d: [['Fastest here', truth ? fmt(Math.abs(truth.psv)) + ' cm/s' : 'no flow at the gate']] }), 'lab.plaque': () => ({ n: 'Plaque', w: 'Fat, scar and calcium under the lining of the artery. The same blood has to pass through less room, so it speeds up.', d: [['Narrowing by diameter', S.s + ' %'], ['Narrowing by area', fmt((1 - (1 - S.s / 100) ** 2) * 100) + ' %']] }), 'lab.coat': { n: 'Outer coat of the vessel', w: 'Fibrous tissue that holds the vessel in place. It gives the outer of the two bright lines of a vessel wall.' }, 'lab.media': { n: 'Muscle layer', w: 'Smooth muscle, dark on the picture. It sets the width of the small arteries and with it the resistance that shapes the curve.' }, 'lab.intima': { n: 'Lining', w: 'A single layer of cells on a thin bed. The distance from here to the outer coat is the intima-media thickness.' }, 'lab.tissue': () => ({ n: 'Tissue', w: 'Skin, fat and ' + { muscle: 'muscle', liver: 'liver', fat: 'fat', fluid: 'fluid' }[Q().bg] + ', cut open along the plane of the picture. It moves slowly but reflects a hundred times more sound than blood; the wall filter removes it.', d: [['Depth of the vessel', Q().at + ' mm']] }) } });
      let built = '';
      function scene3() {
        const q = Q(), key = q.p, moved = key !== built; if (sc.ok) { if (built) { if (moved) sc.again('usprobe', null, { kind: q.p }); sc.again('lab', null); } sc.B.shift('vessel', [0, -q.at, 0]); sc.B.turn('vessel', 180 - S.tilt); sc.B.set({ hide: new Set(S.s < 4 ? ['lab.plaque'] : []) }); }
        for (const o of [gate, beamL, cur]) if (o) o.parent.remove(o); beamL = Sh.line([[0, 0, 0], [0, 0, -1]], 0x7fd8c8, .9); gate = Sh.group(Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d), Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d)); cur = Sh.arrow(new T3.MeshBasicMaterial({ color: 0xffe14d, toneMapped: false }), q.r * .06 + .12); sc.add(beamL, gate, cur);
        sc.clearTags(); sc.angT = sc.tag('', () => { const [x, y] = gatePos(); return [x, -q.r, -y - q.r * 3.4]; }); flow3(0); if (moved || !built) sc.look(q.p === 'linear' ? [30, -128, 6] : [78, -330, 6], [0, 0, -q.at * (q.p === 'linear' ? .4 : .34)], built ? 700 : 0); built = key; sc.fresh();
      }
      const obj = new T3.Object3D(); function flow3(dt) { if (!cells) return; const ph = clock.t * ((FL().rate || S.rate) / 60) % 1, at = FL().at(ph), slow = 1 / 26, L = dots.L; for (let i = 0; i < dots.length; i++) { const d = dots[i], a = sh.at(d.x, d.p * sh.R(d.x)); d.x += FL().psv * a.v * at * 10 * slow * dt * (L > 60 ? 1.7 : 1); d.w += dt * 2; if (d.x > L / 2) d.x -= L; if (d.x < -L / 2) d.x += L; const rr = d.p * sh.R(d.x) * dots.r; obj.position.set(d.x * Q().dir, Math.cos(d.a) * rr, Math.sin(d.a) * rr); obj.rotation.set(d.w, d.a, d.w * .7); obj.scale.setScalar(d.k); obj.updateMatrix(); cells.setMatrixAt(i, obj.matrix); } cells.instanceMatrix.needsUpdate = true; sc.invalidate(); }
      const F = 1.2; // the lines lie this far in front of the cut face
      function marks3() { const [x, y] = gatePos(), b = vessel.beamAt(P(), x, y, S.steer), dep = gateDepth(), s0 = [x - b[0] * dep, y - b[1] * dep], end = [x + b[0] * dep * .5, y + b[1] * dep * .5], f = flowDir(); Sh.setLine(beamL, [[s0[0], -F, -s0[1]], [end[0], -F, -end[1]]]); const pr = [b[1], -b[0]], q = Q().r * 1.1; gate.children.forEach((l, i) => { const o = (i ? 1 : -1) * S.gate / 2, cx = x + b[0] * o, cy = y + b[1] * o; Sh.setLine(l, [[cx - pr[0] * q, -F, -(cy - pr[1] * q)], [cx + pr[0] * q, -F, -(cy + pr[1] * q)]]); }); const cdir = cursorDir(), l = Q().r * 2.6; cur.to([x - cdir[0] * l, -Q().r * .2, -(y - cdir[1] * l)], [x + cdir[0] * l, -Q().r * .2, -(y + cdir[1] * l)]); if (sc.angT) { sc.angT.text = `Angle ${fmt(truA())}°`; } sc.invalidate(); }
      /** Direction of the correction cursor: the beam, turned back by the angle the user claims. */
      const cursorDir = () => { const [x, y] = gatePos(), b = vessel.beamAt(P(), x, y, S.steer), f = flowDir(), u = [-b[0], -b[1]], sgn = u[0] * f[1] - u[1] * f[0] >= 0 ? 1 : -1, a = corr() * D * sgn; return [u[0] * Math.cos(a) - u[1] * Math.sin(a), u[0] * Math.sin(a) + u[1] * Math.cos(a)]; };
      const load = c.live(async (draft, stale) => { const q = Q(), r = await c.run('vessel.image', { probe: q.p, depth: q.d, at: q.at, r: q.r, tilt: S.tilt, s: S.s / 100, f: q.p === 'linear' ? 8 : 3.5, W: 340, H: 340, bg: q.bg === 'fluid' ? 'csf' : q.bg, calc: false }); if (stale()) return; im = r; const n = r.idx.length; r.k = new Float32Array(n); r.v = new Float32Array(n); r.tb = new Float32Array(n); r.box = new Uint8Array(n); r.rgba = new Uint8ClampedArray(r.W * r.H * 4); prep(); film.set({ a: r.img, w: r.W, h: r.H, mm: r.view.mm, wc: 127.5, ww: 255, key: 'dop', win: false, over: { a: r.rgba, k: 1 } }); paintCol(0); });
      function prep() { if (!im) return; const { mm, x0, y0 } = im.view, f = flowDir(), p = P(); for (let i = 0; i < im.idx.length; i++) { const q = im.idx[i], x = x0 + (q % im.W + .5) * mm, y = y0 + ((q / im.W | 0) + .5) * mm, b = vessel.beamAt(p, x, y, S.steer), a = sh.at(im.u[i], im.rho[i]); im.k[i] = -(b[0] * f[0] + b[1] * f[1]); im.v[i] = a.v; im.tb[i] = a.t; im.box[i] = inBox(x, y) ? 1 : 0; } }
      const boxH = () => p => p; function inBox(x, y) { const q = Q(), hh = q.p === 'linear' ? 9 : 24; if (Math.abs(y - q.at) > hh) return false; if (q.p === 'linear') { const xx = x - (y - q.at) * Math.tan(S.steer * D); return Math.abs(xx) < 14; } return Math.abs(Math.atan2(x, y + P().R)) < P().half * D * .62; }
      function paintCol() {
        if (!im) return; const o = im.rgba, M2 = MAPS.flow, ph = clock.t * ((FL().rate || S.rate) / 60) % 1, at = FL().at(ph) * FL().psv, cs = S.cs, low = cs * .06; o.fill(0); if (S.col !== 'off') for (let i = 0; i < im.idx.length; i++) { if (!im.box[i]) continue; const q = im.idx[i] * 4; let v = at * im.v[i] * im.k[i]; const j = Math.abs(at) * im.tb[i] * sh.top; v += (Math.random() - .5) * (cs * .05 + j * 2); if (Math.abs(v) < low) continue; if (S.col === 'power') { const e = Math.min(1, .35 + Math.sqrt(Math.abs(im.v[i])) * .5) * 255 | 0; o[q] = MAPS.hot[e * 3]; o[q + 1] = MAPS.hot[e * 3 + 1]; o[q + 2] = MAPS.hot[e * 3 + 2]; o[q + 3] = 255; continue; } v = ((v + cs) % (2 * cs) + 2 * cs) % (2 * cs) - cs; const e = clamp((v / cs + 1) * 127.5, 0, 255) | 0; o[q] = M2[e * 3]; o[q + 1] = M2[e * 3 + 1]; o[q + 2] = M2[e * 3 + 2]; o[q + 3] = 255; }
        film.redraw();
      }
      function over(g, f) {
        if (!im) return; const { mm, x0, y0 } = im.view, X = (x, y) => f.toScreen((x - x0) / mm - .5, (y - y0) / mm - .5), q = Q(); g.save(); if (S.col !== 'off') { const pts = []; if (q.p === 'linear') { const t = Math.tan(S.steer * D); for (const [a, b] of [[-14, -9], [14, -9], [14, 9], [-14, 9]]) pts.push(X(a + b * t, q.at + b)); } else { const R = P().R, w = P().half * D * .62, r0 = q.at - 24 + R, r1 = q.at + 24 + R; for (let i = 0; i <= 12; i++) { const a = -w + 2 * w * i / 12; pts.push(X(Math.sin(a) * (r0 / Math.cos(a) * 1), Math.cos(a) * (r0 / Math.cos(a)) - R)); } for (let i = 12; i >= 0; i--) { const a = -w + 2 * w * i / 12; pts.push(X(Math.tan(a) * r1, r1 - R)); } } pen.line(g, pts, { close: true, color: '#c9e4dc', width: 1 }); }
        const [x, y] = gatePos(), b = vessel.beamAt(P(), x, y, S.steer), dep = gateDepth(), pr = [b[1], -b[0]], go = S.gate / 2; pen.line(g, [X(x - b[0] * dep, y - b[1] * dep), X(x - b[0] * go, y - b[1] * go)], { color: '#e8eef4', width: 1, dash: [4, 4] }); pen.line(g, [X(x + b[0] * go, y + b[1] * go), X(x + b[0] * dep * .5, y + b[1] * dep * .5)], { color: '#e8eef4', width: 1, dash: [4, 4] }); if (!S.cw) for (const o of [-go, go]) pen.line(g, [X(x + b[0] * o - pr[0] * 2.2 * mm * 4, y + b[1] * o - pr[1] * 2.2 * mm * 4), X(x + b[0] * o + pr[0] * 2.2 * mm * 4, y + b[1] * o + pr[1] * 2.2 * mm * 4)], { color: '#fff', width: 2 });
        const cd = cursorDir(), l = Math.max(q.r * 2.4, 14 * mm * 1.6); pen.line(g, [X(x - cd[0] * l, y - cd[1] * l), X(x + cd[0] * l, y + cd[1] * l)], { color: '#ffe14d', width: 2 }); const H = Math.min(120, f.h * .4), bx = f.w - 26, by = 46; if (S.col === 'colour') { for (let i = 0; i < H; i++) { const e = Math.round((1 - i / H) * 255) * 3; g.fillStyle = `rgb(${MAPS.flow[e]},${MAPS.flow[e + 1]},${MAPS.flow[e + 2]})`; g.fillRect(bx, by + i, 10, 1.5); } pen.text(g, fmt(S.cs), bx - 4, by + 4, { align: 'right', color: '#e8eef4', size: 11.5 }); pen.text(g, '−' + fmt(S.cs), bx - 4, by + H - 4, { align: 'right', color: '#e8eef4', size: 11.5 }); pen.text(g, 'cm/s', bx + 10, by + H + 10, { align: 'right', color: '#c5d5e4', size: 11 }); } g.restore();
      }
      // ---- spectrum ----
      const nfft = () => clamp(2 ** Math.round(Math.log2(prf() * 1000 * .022)), 64, 1024), lps = 200, spanS = COLS / lps; const gFloor = 6, tr = us.tracer();
      function lines(dt) {
        const F = prf() * 1000, n = Math.min(9000, Math.round(F * dt)); if (n < 1) return; const got = rx.next(n), B = iq; if (B.n + n > B.re.length) { const keep = 2048; B.re.copyWithin(0, B.n - keep, B.n); B.im.copyWithin(0, B.n - keep, B.n); B.line -= B.n - keep; B.n = keep; } B.re.set(got.re, B.n); B.im.set(got.im, B.n); B.n += n; if (App.sound) play(got, F);
        const N = nfft(), step = F / lps; while (B.line + step <= B.n) { B.line += step; const e = Math.floor(B.line); if (e < N) continue; const o = us.spectralLine(B.re, B.im, e, N), d = colI.data, thr = gFloor + 10 * Math.log10(N) - 6; for (let r = 0; r < ROWS; r++) { const fr = .5 + S.base - (r + .5) / ROWS, w = ((fr + .5) % 1 + 1) % 1, k = w * N, a = Math.floor(k) % N, u = k - Math.floor(k), v = o[a] * (1 - u) + o[(a + 1) % N] * u, g = clamp((v - thr - 4 + S.gain) / 34, 0, 1), y = Math.pow(g, .9) * 255; const q = r * 4; d[q] = y; d[q + 1] = y; d[q + 2] = y * .96; d[q + 3] = 255; } rg.putImageData(colI, head, 0); head = (head + 1) % COLS; const bt = (rx.time - (B.n - e + N / 2) / F) * ((FL().rate || S.rate) / 60); env.push([bt, tr.push(o, N, { base: S.base, wall: S.wall / F, floor: 2 * rx.o.noise ** 2 * .375 * N }) * 2 * nyq()]); if (env.length > COLS) env.shift(); }
      }
      function measure() { if (env.length < 80) return; const e = Math.floor(env[env.length - 1][0]) - 1; if (env[0][0] > e + .01) return; const b = env.filter(q => q[0] >= e && q[0] < e + 1); if (b.length < 20 || !truth) { M = null; return; } const v = b.map(q => q[1] * Q().dir), w = v.map((_, i) => { let s = 0, n = 0; for (let k = Math.max(0, i - 3); k <= Math.min(v.length - 1, i + 3); k++) { s += v[k]; n++; } return s / n; }).sort((x, y) => x - y); M = us.readBeat(v); M.lo = w[Math.floor(w.length * .02)]; M.hi = w[Math.floor(w.length * .98)]; M.pi = (M.hi - M.lo) / Math.abs(M.mean); }
      function draw(g, w, hh, t, vw) {
        const L = 46, T = 46, W = w - L - 12, H = hh - T - 10; g.fillStyle = '#000'; g.fillRect(L, T, W, H); g.imageSmoothingEnabled = true; const a = COLS - head; g.drawImage(ring, head, 0, a, ROWS, L, T, W * a / COLS, H); if (head) g.drawImage(ring, 0, 0, head, ROWS, L + W * a / COLS, T, W * head / COLS, H); const y0 = T + (.5 + S.base) * H, N = nyq(), Y = v => y0 - v / (2 * N) * H, span = 2 * N, st = [5, 10, 20, 25, 50, 100, 200, 500].find(s => span / s < 7) || 1000; pen.line(g, [[L, y0], [L + W, y0]], { color: '#7fd8c8', width: 1 }); for (let v = Math.ceil((-N * (1 - 2 * S.base)) / st) * st; v <= N * (1 + 2 * S.base); v += st) { const y = Y(v); if (y < T + 2 || y > T + H - 2) continue; pen.line(g, [[L - 4, y], [L, y]], { color: '#93a9c0', width: 1 }); pen.text(g, fmt(v), L - 7, y, { align: 'right', size: 11.5 }); } pen.text(g, 'cm/s', L + W - 6, T + 10, { size: 11.5, align: 'right', color: '#93a9c0' });
        if (S.meas && env.length > 60) { const E2 = env, k = W / COLS; g.save(); g.beginPath(); g.rect(L, T, W, H); g.clip(); g.strokeStyle = '#ffe14d'; g.lineWidth = 1.5; g.beginPath(); E2.forEach((q, i) => { const x = L + W - (E2.length - i) * k, y = Y(q[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.restore(); } if (!truth) pen.text(g, 'The gate lies outside the vessel', L + W / 2, T + H / 2, { hand: true, align: 'center', color: '#ffe14d', size: 20 });
      }
      // ---- sound ----
      let tail = 0; function play(q, F) { const ac = App.audio(); if (!ac || ac.state !== 'running') return; const R = ac.sampleRate, n = Math.floor(q.re.length / F * R); if (n < 8) return; const b = ac.createBuffer(1, n, R), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const k = i / R * F, a = k | 0, u = k - a; d[i] = clamp((q.re[a] * (1 - u) + (q.re[a + 1] === undefined ? q.re[a] : q.re[a + 1]) * u) * .018, -.6, .6); } const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); const now = ac.currentTime; if (tail < now + .02) tail = now + .06; s.start(tail); tail += n / R; if (tail > now + .4) tail = now + .1; }
      const names = Object.entries(PRE).map(([k, v]) => [k, v.n]);
      c.console(ui.group('Vessel!', ui.seg('pre', null, names)), ui.group('Vessel', ui.slider('s', 'Narrowing (diameter)', 0, 97, 1, { unit: '%' }), ui.slider('tilt', 'Vessel tilt', -30, 88, 1, { unit: '°' }), ui.slider('rate', 'Heart rate', 40, 160, 1, { unit: '/min' })), ui.group('Gate', ui.slider('gx', 'Along the vessel', -17, 17, .5, { unit: 'mm' }), ui.slider('gate', 'Gate length', .5, 12, .5, { unit: 'mm' }), ui.slider('steer', 'Beam direction', -20, 20, 5, { unit: '°', when: s => PRE[s.pre].p === 'linear' }), ui.toggle('auto', 'Line follows the vessel'), ui.slider('corr', 'Angle correction', 0, 80, 1, { unit: '°', when: s => !s.auto })), ui.group('Spectrum', ui.toggle('cw', 'Continuous wave'), ui.slider('prf', 'Pulse rate (scale)', .6, 20, .2, { unit: 'kHz', log: true, when: s => !s.cw }), ui.slider('cws', 'Scale', 5, 80, 1, { unit: 'kHz', log: true, when: s => s.cw }), ui.slider('base', 'Baseline', -.45, .45, .05, { fmt: v => fmt(v * 100) + ' %' }), ui.slider('wall', 'Wall filter', 0, 600, 20, { unit: 'Hz' }), ui.slider('f0', 'Frequency', 2, 10, .5, { unit: 'MHz' }), ui.slider('gain', 'Gain', -20, 20, 1, { unit: 'dB' })), ui.group('Colour', ui.seg('col', null, [['colour', 'Colour'], ['power', 'Power'], ['off', 'Off']]), ui.slider('cs', 'Colour scale', 5, 150, 5, { unit: 'cm/s', when: s => s.col === 'colour' }), ui.toggle('run', 'Running'), ui.toggle('meas', 'Trace the edge')),
        ui.group('Measured', ui.read(() => { const m = S.meas && M && M.psv > 2 ? M : null, bad = m && truth && Math.abs(m.psv - Math.abs(truth.psv)) > .15 * Math.abs(truth.psv) + 6; return [...(VEIN[Q().flow] ? [['Highest speed', m ? fmt(m.hi) + ' cm/s' : '…', bad ? 'warn' : 'ok'], ['Lowest speed', m ? fmt(m.lo) + ' cm/s' : '…'], Q().flow === 'portal' ? ['Lowest / highest', m ? fmt(m.lo / m.hi, 2) : '…', m && m.lo / m.hi < .5 ? 'warn' : ''] : ['Flows backwards', m && m.lo < -2 ? 'for a moment, normal here' : 'never']] : [['Peak systole', m ? fmt(m.psv) + ' cm/s' : '…', bad ? 'warn' : 'ok'], ['End diastole', m ? fmt(m.edv) + ' cm/s' : '…'], ['Resistive index', m ? fmt(m.ri, 2) : '…'], ['Pulsatility index', m ? fmt(m.pi, 2) : '…']]), ['True peak', truth ? fmt(Math.abs(truth.psv)) + ' cm/s' : 'no flow here'], ['Angle', fmt(truA()) + '°', truA() > 61 && truA() < 119 ? 'warn' : 'ok'], ['Highest speed on scale', fmt(nyq() * (1 + 2 * Math.abs(S.base))) + ' cm/s'], S.prf > prfMax() && !S.cw ? ['Pulse rate cut by depth', fmt(prfMax(), 1) + ' kHz', 'warn'] : null]; })));
      const reset = () => { rg.fillStyle = '#000'; rg.fillRect(0, 0, COLS, ROWS); env = []; iq.n = 0; iq.line = 0; tr.reset(); M = null; };
      return { update(d) { const q = Q(); if (d.has('pre') && !d.first) { Object.assign(S, { s: q.s, tilt: q.tilt, steer: q.steer, f0: q.f0, prf: q.prf, base: q.base, cw: q.cw, cs: q.cs, gx: 0, gy: 0, auto: true, gate: 2 }); } if (d.has('auto') && !S.auto && !d.first) S.corr = clamp(Math.round(truA()), 0, 80); retune(); const wide = clamp(S.gx, -lim(), lim()); if (wide !== S.gx) S.gx = wide; if (d.first || d.has('pre') || d.has('s') || d.has('tilt')) { scene3(); load(); } else if (d.has('steer')) prep(); marks3(); if (d.first || ['pre', 'prf', 'cw', 'cws', 'f0', 'steer', 'base', 'tilt', 'auto', 'corr', 'gx', 'gy', 's'].some(k => d.has(k))) reset(); if (d.first) { for (let i = 0; i < 150; i++) lines(.02); clock.t = rx.time; measure(); c.touch(); } trace.caption('Spectrum at the gate', q.tip); film.caption(q.n, S.col === 'power' ? 'power: no direction, no aliasing' : S.col === 'off' ? '' : 'red towards the probe, blue away'); paintCol(); trace.redraw(); },
        frame(t, dt) { if (!S.run || !rx) return; const e = clamp(dt, 0, .05); lines(e); clock.t = rx.time; flow3(e); colF += e; if (colF > .08) { colF = 0; paintCol(); } wave += e; if (wave > .4) { wave = 0; measure(); c.touch(); } trace.redraw(); }, sound(on) { if (on) App.audio(); }, values: () => ({ ang: fmt(truA()) + '°', nyq: fmt(nyq()) + ' cm/s', psv: M ? fmt(M.psv) + ' cm/s' : '…', P: M ? M.psv : 0, T: truth ? Math.abs(truth.psv) : 0, df: fmt(2 * S.f0 * 1e6 * Math.abs(peakAt()) / 100 * Math.abs(Math.cos(truA() * D)) / us.C0) + ' Hz', A: truA(), N: nyq() * (1 + 2 * Math.abs(S.base)) }) };
    },
  });
  const R = String.raw;
  App.text.doppler = {
    read: R`
## Read a curve in five steps
1. **Direction.** Above the line: towards the probe, unless somebody pressed *invert*. Look at the sign on the scale before you call flow reversed.
2. **Upstroke.** Steep is normal. Slow and late ([[tardus and parvus|pre=tardus]]) means a narrowing further up.
3. **Diastole.** Much flow: the organ takes blood all the time ([[brain|pre=ica]], kidney, placenta). Little or none: muscle and skin at rest ([[external carotid|pre=eca]], [[leg|pre=femoral]]).
4. **Window.** Empty space below the curve means orderly flow. A filled window means turbulence or a gate that is too long.
5. **Numbers.** Only now, and only with a correct angle.

## Carotid stenosis (consensus values)
| Narrowing | Peak systole | ICA/CCA | End diastole |
| below 50 % | below 125 cm/s | below 2 | below 40 cm/s |
| [[50 to 69 %\|pre=ica;s=60]] | 125 to 230 | 2 to 4 | 40 to 100 |
| [[70 % and more\|pre=tight]] | above 230 | above 4 | above 100 |
| [[Nearly closed\|pre=tight;s=97]] | high, low or absent | variable | variable |

This is the consensus table of 2003. The body that accredits vascular laboratories (IAC) advises since 2021 to ask for 180 cm/s instead of 125 for 50 to 69 %, because 125 calls too many. Say in the report which table you use.

! Close to occlusion the speed **falls again**. A normal number with a thread of colour is an emergency, not a normal scan.

## Other vessels
| Vessel | Normal | Think of disease when |
| Renal artery | Peak below 180 cm/s, RI 0.6 to 0.7 | Peak above 200, ratio to aorta above 3.5; RI above 0.7 to 0.8 |
| [[Portal vein\|pre=portal]] | Towards the liver, 16 to 40 cm/s | Reversed or below 16 cm/s: portal hypertension |
| [[Hepatic vein\|pre=hepv]] | Three phases | Flat: cirrhosis, compression |
| Hepatic artery | RI 0.55 to 0.8 | Below 0.5 after transplant: stenosis |
| [[Umbilical artery\|pre=umb]] | More diastolic flow every week | Absent or [[reversed\|pre=umbr]] |
| [[Aortic valve\|pre=as]] | below 2 m/s | above 4 m/s: severe stenosis |

## When the picture looks wrong
| Problem | First steps |
| No colour in the vessel | Lower the scale, lower the wall filter, raise gain, **change the angle** |
| Colour bleeds over the wall | Raise the scale, lower the gain |
| Flashes of colour over tissue | Something moves: heart, breath, bowel or probe. Hold the breath, make the colour box small, raise the wall filter |
| [[Aliasing\|pre=tight;cs=20]] | Raise the scale, shift the baseline, lower the frequency, larger angle, continuous wave |
| Low peaks | [[Angle line not parallel\|auto=false;corr=30]], gate beside the jet |`,
    physics: R`
## The shift
$$ f_D = \frac{2 f_0 v \cos \theta}{c} $$
= Shift at the peak now | df
It falls into the range we can hear. That is why machines simply play it. Turn on the **sound** with the loudspeaker below the list of labs.

## The angle
= Angle now | ang
| Angle | Error if the line is off by 5° |
| 30° | 5 % |
| 45° | 9 % |
| 60° | 15 % |
| 70° | 24 % |
| 80° | 50 % |
So stay at **60° or below**, and always use the same angle for follow-up. At 90° the shift vanishes, although blood is flowing.

## Aliasing
Pulsed Doppler takes one sample per pulse. The highest shift it can show is half the pulse rate:
$$ v_{max} = \frac{c \cdot PRF}{4 f_0 \cos \theta} $$
= Limit now | nyq
The machine must wait for the echo, so depth limits the pulse rate:
$$ PRF \le \frac{c}{2 d} \qquad \Rightarrow \qquad v_{max} \cdot d \le \frac{c^2}{8 f_0 \cos \theta} $$
[[Continuous wave|cw=true]] has no limit, because one crystal sends while another listens. In return it does not know the depth.

## From speed to pressure
$$ \Delta p \approx 4 v^2 \qquad (v \; \text{in m/s, result in mmHg}) $$
A jet of 4.5 m/s over the aortic valve means 81 mmHg.

## From speed to narrowing
Flow is the same everywhere, so speed rises as the area falls: $v_1 A_1 = v_2 A_2$. Beyond about 90 % the resistance chokes the flow itself, and speed collapses.

## Indices need no angle
$$ RI = \frac{S - D}{S} \qquad PI = \frac{S - D}{\text{mean}} $$
The cosine cancels.`,
    build: R`
## Colour: mean speed from eight pulses
Kasai's trick: the phase of the correlation between neighbouring pulses is the mean shift.
${'```'}python
import numpy as np

def kasai(iq, prf, f0, c=1540.0):
    """iq: (depth, line, ensemble) complex, clutter already removed."""
    r1 = (iq[..., 1:] * iq[..., :-1].conj()).mean(-1)      # mean, not sum: one pair less
    r0 = (np.abs(iq) ** 2).mean(-1)
    v = c * prf / (4 * np.pi * f0) * np.angle(r1)
    turbulence = 1 - np.abs(r1) / r0
    return v, r0, turbulence
${'```'}
${'`'}angle${'`'} returns values between −π and π. That line **is** aliasing.

## Spectrum
${'```'}python
from scipy.signal import stft, butter, filtfilt

def spectrum(iq, prf, wall_hz=80, win_ms=20):
    b, a = butter(4, wall_hz / (prf / 2), "high")
    x = filtfilt(b, a, iq.real) + 1j * filtfilt(b, a, iq.imag)
    n = int(prf * win_ms / 1000)
    f, t, s = stft(x, prf, "hann", n, int(0.9 * n), return_onesided=False)
    return np.fft.fftshift(f), t, 20 * np.log10(np.abs(np.fft.fftshift(s, 0)) + 1e-9)
${'```'}
Long windows sharpen speed and blur time. 20 ms is the usual compromise.

## The clutter filter decides
Walls are 40 to 60 dB louder than blood. With thousands of frames per second the old filter is replaced by a **singular value decomposition** of the space–time matrix: tissue moves together (first components), blood does not. This made functional ultrasound and tiny vessels visible.

## In DICOM
A spectral picture is a colour screenshot. The region sequence (0018,6011) holds the scale: RegionSpatialFormat 3 = spectral, PhysicalUnitsYDirection 7 = cm/s, ReferencePixelY0 = baseline. With these four values you can turn any traced pixel curve into speed.

## Automatic tracing: what to test
- Peak within 5 % of an expert, at several gains. (Gain widens the band. Raise it here and watch the measured value.)
- Atrial fibrillation: average over 5 or more beats.
- Aliased curves: the software must refuse, not guess.

## Vector flow
Two or three transmit angles give both parts of the velocity. No angle line is needed any more, and swirls in the carotid bulb become visible.`,
    try: [['Grade the stenosis: find a peak above 230 cm/s', (S, v) => v.P > 230], ['Make it alias, then cure it with the baseline', S => S.base >= .4], ['Set the angle line wrong by 20° or more', (S, v) => !S.auto && Math.abs(S.corr - v.A) >= 20], ['Find the reversed diastolic flow', S => S.pre === 'umbr'], ['Measure the aortic jet with continuous wave', (S, v) => S.pre === 'as' && S.cw && v.P > 380]],
  };
})();
