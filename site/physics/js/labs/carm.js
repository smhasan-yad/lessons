// Fluoroscopy and angiography: C-arm, subtraction, scatter around the table.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig } = App, { P2 } = Kit, { xray: X, V, clamp, interp } = IL, rad = Math.PI / 180;
  const AREA = {
    aorta: { name: 'Abdominal aorta', region: 'trunk', iso: [2, 0, 1090], seed: [12, 13, 1190], fov: 330, vel: 330, len: 5 },
    pelvis: { name: 'Pelvic arteries', region: 'trunk', iso: [0, -10, 975], seed: [6, -12, 1085], fov: 360, vel: 300, len: 5 },
    carotid: { name: 'Right internal carotid', region: 'head', iso: [-14, -6, 1652], seed: [-27, 7, 1540], fov: 220, vel: 190, len: 7, ven: [4.2, 5.4], block: [[3, 90, -120, 120, 1490, 1760], [-13, 14, -20, 60, 1490, 1646]] },
    vertebral: { name: 'Vertebral and basilar', region: 'head', iso: [0, 10, 1640], seed: [-2, 4, 1600], fov: 220, vel: 150, len: 7, ven: [4.4, 5.6], block: [[-90, 90, -120, -9, 1490, 1760]] },
  };
  // scattered to incident kerma at 1 m for a 400 cm2 field (NCRP 49), angle from the direction of the beam
  const SC = { 70: [[0, .001], [30, .00065], [45, .00035], [60, .00035], [90, .0005], [120, .001], [135, .0013], [180, .0014]], 100: [[0, .002], [30, .0015], [45, .0012], [60, .0012], [90, .0013], [120, .002], [135, .0022], [180, .0023]] };
  const at = (L, x) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < x) i++; const [a, b] = L[i], [c, d] = L[i + 1]; return b + (d - b) * clamp((x - a) / (c - a), 0, 1); };
  const FLOOR = 1030, N = 340;
  App.station({
    id: 'carm', title: 'Fluoroscopy and angiography', find: 'image intensifier flat panel pincushion distortion vignetting veiling glare brightness gain automatic brightness control C-arm DSA digital subtraction roadmap pulse rate scatter staff dose apron last image hold skin dose LAO RAO cranial',
    lede: 'Thirty thousandths of a microgray per picture, many pictures a second. Subtract the bones, follow the contrast, and mind where you stand.',
    state: { area: 'aorta', rec: 'fpd', mode: 'dsa', lao: 0, cran: 0, kVp: 75, pps: 7.5, mag: 1, field: 100, conc: 300, slow: .35, move: 0, sx: 0, sy: 0, on: true, inj: 0, apron: true, screen: false, skirt: false, map: true, h: 150, opx: -620, opz: -330, show: true },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1fr / minmax(0,1.05fr) minmax(0,1fr)'); const A = () => AREA[S.area];
      // The room is the C-arm from "Take it apart", in millimetres: floor at y = 0, table along x, head at -x. The lab's own axes: x to the patient's left, y to the back, z to the head.
      const X0 = 1090, HEM = 285, SHIFT = 145, side = () => S.opx > 0 ? 1 : -1, cu = () => S.mode === 'dsa' ? .1 : .3; let P = {}, mask = null, geoKey = '', base = null, lohi = {}, T = 99, clock = 0, busy = false, frameNo = 0, last = null, cum = { k: 0, dap: 0, t: 0, frames: 0 }, live = {}, road = null;
      /** Where the ceiling shield hangs: on the line from the patient to the operator, as close to the patient as the detector allows. */
      const pane = () => { const s = side(), l = S.lao * s * rad, d = clamp(l > 0 ? 480 * Math.sin(l) + 215 * Math.cos(l) + 45 : 290, 290, Math.max(290, Math.abs(S.opx) - 60)); return { x: s * d, z: A().iso[2] + S.opz * d / Math.abs(S.opx) }; }, hem = () => Math.max(X0 - A().iso[2] + 120, -185);
      const uSv = v => v === undefined ? '…' : sig(v, 2) + ' µSv/h', perRun = () => ({ d: [['This session, skin', fmt(cum.k, 1) + ' mGy'], ['This session, dose times area', fmt(cum.dap, 2) + ' Gy cm²']] }), field = () => fmt(P.W / 10) + ' × ' + fmt(P.W / 10) + ' cm';
      const sc = c.machine('a', { parts: { xrcarm: { skip: ['injector', 'racks', 'doors', 'chill'] } }, frames: { op: {} }, extra, floor: 0, light: [-.5, 1.3, 1], world: { at: [X0, FLOOR, 0], rot: [180, -90, 0] }, view: { dir: [-.5, .4, 1], fill: .98, list: ['xrcarm.carm', 'xrcarm.tcover', 'xrcarm.dlift', 'lab.apron', 'lab.glasses', 'xrcarm.mattress', 'xrcarm.pedal'] }, hint: 'Drag the operator across the floor. Click a part',
        info: { 'lab.ii': () => ({ n: 'Image intensifier', w: 'The glass bottle that did this job before flat panels. X-rays become light, light becomes electrons, 30,000 volts speed them up, and a bright picture 2.5 cm wide goes to a camera. **Take it apart** in the X-ray room.', d: [['Field', S.mag > 2 ? '15 cm' : S.mag > 1 ? '22 cm' : '33 cm'], ['Dose per picture', '× ' + fmt(S.mag ** 2, 1) + ' against the full field']] }), 'xrcarm.tube': () => ({ d: [['Setting', S.kVp + ' kVp, ' + (live.mAs ? sig(live.mAs, 2) : '…') + ' mAs a picture'], ['Pictures', kind().fps + ' a second']] }), 'xrcarm.cufilter': () => ({ d: [['In the beam now', cu() + ' mm copper']] }), 'xrcarm.shutters': () => ({ d: [['Field at the detector', field()]] }), 'xrcarm.dap': perRun, 'xrcarm.det': () => ({ d: [['Dose per picture at the detector', sig(kind().want * zoom(), 2) + ' µGy'], ['Field', field()]] }),
          'xrcarm.pivot': () => ({ d: [['Now', S.lao ? (S.lao > 0 ? 'LAO ' : 'RAO ') + Math.abs(S.lao) + '°' : 'straight up']] }), 'xrcarm.holder': () => ({ d: [['Now', S.cran ? (S.cran > 0 ? 'cranial ' : 'caudal ') + Math.abs(S.cran) + '°' : 'not tilted']] }), 'xrcarm.shield': () => ({ d: [['At the eyes now', uSv(live.Eyes)]] }), 'xrcarm.skirt': () => ({ d: [['At the legs now', uSv(live.Legs)]] }), 'xrcarm.monitor': perRun,
          'lab.apron': () => ({ n: 'Lead apron', w: 'Vest and skirt of lead rubber, or of tin and bismuth, which weigh less. Worn for hours it loads the back, so the weight should rest on the hips. A crack from folding lets radiation through: hang it up.', d: [['In front of it', uSv(live.Chest)], ['Behind it', uSv(live.under)]] }), 'lab.collar': { n: 'Thyroid collar', w: 'The apron ends below the throat. The collar covers the thyroid gland.', d: [['Lead equivalent', '0.5 mm']] }, 'lab.glasses': () => ({ n: 'Lead glasses', w: 'Scatter comes from below and from the side, so the side shields matter as much as the lenses. In practice they halve the dose to the eyes or do a little better. The reading at the eyes in this lab is the one without glasses.', d: [['At the eyes', uSv(live.Eyes)]] }), 'lab.badge': () => ({ n: 'Dosemeter', w: 'Worn outside the apron at the collar, it tells the dose to the eyes. A second one under the apron tells the dose to the body. Both together give the best estimate.', d: [['It would read', uSv(live.Chest)]] }) } });
      const film = c.film('b', { cap: 'Live', fmt: v => fmt(v, 2) });
      function extra(K) {                                                                 // the operator's protection: y up, facing -z, left hand at -x
        const o = { sys: 'lab', frame: 'op', cut: false }; App.crew(K, { frame: 'op' });
        K.part('lab.ii', { ...o, frame: 'xrcarm:c', pin: [196, 470, 60] }, p => { p.lathe('cover', [[0, 339], [186, 339], [202, 352], [202, 560], [188, 606], [150, 636], [92, 648], [0, 648]], [0, 0, 0], { seg: 80 }); p.ring('rubber', 200, 207, 14, [0, 350, 0], { b: 3, seg: 80 }); p.cyl('cover', 84, 116, [0, 704, 0], { b: 8, seg: 60 }); p.cyl('panel', 40, 14, [0, 768, 0], { b: 3 }); for (const s of [-1, 1]) p.pipe('stain', [[s * 150, 440, 132], [s * 170, 440, 160], [s * 170, 550, 160], [s * 150, 550, 132]], 8, { bend: 16 }); p.pipe('pvc#23272c', [[20, 772, 0], [-60, 800, -40], [-200, 780, -60], [-262, 700, -40]], 9); p.decal(K.label.text('30 cm', { px: 40, c: '#2b3a48' }), 84, [0, 520, 202.6]); });
        
      }
      /** What the glass bottle does to a picture: round field, straight lines bent at the edge, darker rim, and a veil of stray light. */
      function bottle(a) {
        const o = new Float32Array(N * N), k = .1, m = IL.blur2(a, N, N, 26); for (let j = 0, p = 0; j < N; j++) for (let i = 0; i < N; i++, p++) { const u = (i + .5) / N * 2 - 1, v = (j + .5) / N * 2 - 1, q = u * u + v * v; if (q > 1) { o[p] = NaN; continue; } const f = (1 - k * q) / (1 - k), s = .06 * q, x = ((u * f - v * s) + 1) / 2 * N - .5, y = ((v * f + u * s) + 1) / 2 * N - .5; o[p] = .84 * IL.bilinear(a, N, N, clamp(x, 0, N - 1), clamp(y, 0, N - 1)) + .16 * m[p] + (S.mode === 'dsa' ? 0 : .13 * q * q); } return o;
      }
      const body = App.patient3d(sc, { organs: ['bone', 'art'], region: 'all', s: 3.2 }), cone = Sh.cone([0, 0, 0], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 0xffe9a0, .07), heat = Sh.screen(64, 64), mon = Sh.screen(1240, 700); heat.material.opacity = .66; heat.material.depthWrite = false; heat.renderOrder = 4; cone.renderOrder = 3; sc.add(cone, heat); mon.position.set(960, 1850, -1209); mon.scale.set(1246, 703.4, 1); sc.ride('xrcarm.monitor', mon);
      let skin = null, seen = ''; App.crewBody().then(m => { if (!c.alive) return; skin = m; sc.ride('op', skin); sc.invalidate(); });
      const tg = [['Eyes', 1625], ['Chest', 1330], ['Legs', 420]].map(([n, z]) => [n, z, sc.tag(n, () => S.show ? [S.opx - side() * 130, FLOOR - z, A().iso[2] + S.opz] : null)]), stop = sc.tag('', () => near() ? [S.opx, FLOOR - 1860, A().iso[2] + S.opz] : null);
      /** What would touch the operator in this position of the C. */
      function near() { if (!P.n) return ''; const d = k => { const u = V.mad(A().iso, P.n, k); return Math.hypot(u[0] - S.opx, u[2] - A().iso[2] - S.opz); }; return d(-768) < 400 ? 'tube' : d(410) < 430 ? 'detector' : ''; }
      function place() { const a = A(), l = S.lao * rad, q = S.cran * rad, n = [Math.sin(l) * Math.cos(q), -Math.cos(l) * Math.cos(q), Math.sin(q)], R = V.norm(V.cross([0, 0, 1], n)), U = V.cross(n, R), W = a.fov * 1.42 / S.mag * S.field / 100, C = V.mad(a.iso, n, 346), src = V.mad(a.iso, n, -780); P = { n, R, U, W, C, src, D0: V.mad(V.mad(C, R, -W / 2), U, W / 2), Du: V.mul(R, W), Dv: V.mul(U, -W) }; }
      const inv = new T3.Matrix4(), hold = (f, x, y, z, r) => { sc.world.updateMatrix(); sc.carry(f, inv.copy(sc.world.matrix).invert().multiply(new T3.Matrix4().makeRotationFromEuler(new T3.Euler(r[0] * rad, r[1] * rad, r[2] * rad)).setPosition(x, y, z)).clone()); }, built = {}, build = (id, set) => { const k = JSON.stringify(set); if (built[id] !== k) { built[id] = k; sc.again('xrcarm', [id], set); } };
      /** How far the tube pushes the strips of the skirt aside when it comes round to that side. */
      function drape() { if (S.lao <= 0) return 0; const u = Math.sin(S.lao * rad), v = Math.cos(S.lao * rad); let a = 0; for (let i = 0; i <= 24; i++) for (const [r, t] of [[590 + i * 15, 162], [950, 162 - i * 13]]) { const z = r * u + t * v - HEM, y = r * v - t * u - 210; if (z > 0 && Math.hypot(z, y) < 605) a = Math.max(a, Math.atan2(z, y)); } return Math.round(Math.min(82, a / rad)); }
      function room() {
        const a = A(), h = P.W / 2; Sh.setCone(cone, P.src, [[-h, -h], [h, -h], [h, h], [-h, h]].map(([x, y]) => V.mad(V.mad(P.C, P.R, x), P.U, y))); heat.visible = S.map; heat.place([-1700, FLOOR - S.h * 10, a.iso[2] + 1500], [3400, 0, 0], [0, 0, -3000]);
        if (sc.ok) {
          const x = X0 - a.iso[2], y = FLOOR - a.iso[1], z = -a.iso[0], g = pane(), hide = []; hold('xrcarm:gan', x, 0, 0, [0, 0, 0]); hold('xrcarm:arm', x, y, z, [-S.lao, 0, 0]); hold('xrcarm:c', x, y, z, [-S.lao, 0, S.cran]); hold('op', x - S.opz, 0, -S.opx, [0, S.opx > 0 ? 180 : 0, 0]);
          build('cables', { cran: S.cran }); if (S.screen) build('shield', { pane: [Math.round(X0 - g.z), Math.round(-g.x)] }); else hide.push('xrcarm.shield'); if (S.skirt) build('skirt', { hem: [hem(), HEM], lift: [x, drape()] }); else hide.push('xrcarm.skirt'); if (!S.apron) hide.push('lab.apron', 'lab.collar'); hide.push(...(S.rec === 'ii' ? ['xrcarm.dhouse', 'xrcarm.grid', 'xrcarm.det', 'xrcarm.dboard'] : ['lab.ii']));
          const B = sc.B; B.shift(['xrcarm.top', 'xrcarm.mattress'], [SHIFT, 0, 0]); B.shift(['xrcarm.shield'], [0, -40, 0]); B.set({ hide: new Set(hide) }); if (seen !== a.region) { B.home(seen ? 900 : 0); seen = a.region; } sc.fresh();
        }
        const w = near(); stop.text = w ? `Step back, the ${w} needs this place` : ''; sc.invalidate(true);
      }
      /** The same pictures on the display in the room. */
      function tv() {
        const q = film.off, g = mon.g; if (!q || !q.width) return; g.fillStyle = '#05080c'; g.fillRect(0, 0, 1240, 700); g.drawImage(q, 12, 44, 640, 640); if (!tv.ref || T < A().len && T > A().len * .45 && T < A().len * .6) { tv.ref = tv.ref || document.createElement('canvas'); tv.ref.width = tv.ref.height = 300; tv.ref.getContext('2d').drawImage(q, 0, 0, 300, 300); } g.drawImage(tv.ref, 668, 44); g.fillStyle = '#0d1620'; g.fillRect(668, 360, 300, 324); g.fillRect(984, 44, 244, 640);
        g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = '#dce8f3'; g.font = '600 20px "Inter","Segoe UI"'; g.fillText(S.mode === 'dsa' ? 'Live, subtraction' : S.mode === 'road' ? 'Roadmap' : 'Live', 16, 30); g.fillText('Reference', 672, 30); g.fillText('Dose', 990, 30); g.fillText('Position of the C', 684, 392);
        [[744, S.lao, 'LAO', 'RAO'], [894, S.cran, 'cranial', 'caudal']].forEach(([x, v, p, n]) => { const y = 520; g.strokeStyle = '#34506f'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 54, 0, 7); g.stroke(); const u = Math.sin(v * rad), w = Math.cos(v * rad); g.strokeStyle = '#ffe14d'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - u * 48, y + w * 48); g.lineTo(x + u * 48, y - w * 48); g.stroke(); g.fillStyle = '#ffe14d'; g.fillRect(x + u * 48 - 9, y - w * 48 - 9, 18, 18); g.fillStyle = '#dce8f3'; g.textAlign = 'center'; g.font = '600 24px "Inter","Segoe UI"'; g.fillText(v ? `${v > 0 ? p : n} ${Math.abs(v)}°` : '0°', x, y + 100); g.textAlign = 'left'; });
        [['Skin, session', fmt(cum.k, 1), 'mGy'], ['Dose times area', fmt(cum.dap, 2), 'Gy·cm²'], ['Skin, per minute', live.K ? sig(live.K * live.fps * .06) : '…', 'mGy'], ['Pictures', kind().fps + '', 'per s'], ['Voltage', S.kVp + '', 'kVp'], ['Copper', cu() + '', 'mm']].forEach(([a, b, d], i) => { const y = 92 + i * 100; g.fillStyle = '#93a9c0'; g.font = '500 19px "Inter","Segoe UI"'; g.fillText(a, 998, y); g.fillStyle = '#fff'; g.font = '700 38px "Inter","Segoe UI"'; g.fillText(b, 998, y + 42); g.fillStyle = '#93a9c0'; g.font = '500 19px "Inter","Segoe UI"'; g.fillText(d, 1112, y + 42); }); mon.flush(); sc.invalidate();
      }
      const cross = (p, q, x, ylo, yhi, zlo, zhi) => { if ((p[0] - x) * (q[0] - x) > 0) return false; const t = (x - p[0]) / (q[0] - p[0]), y = p[1] + (q[1] - p[1]) * t, z = p[2] + (q[2] - p[2]) * t; return y > ylo && y < yhi && z > zlo && z < zhi; };
      /** Scattered air kerma rate (uGy/h) at a point. */
      function stray(p, Kh, area) {
        const a = A(), s = V.mad(a.iso, P.n, -95), d = V.sub(p, s), r = V.len(d) / 1000, th = Math.acos(clamp(V.dot(d, P.n) / V.len(d), -1, 1)) / rad, k = clamp((S.kVp - 70) / 30, -.5, 1.6), f = at(SC[70], th) * (1 - k) + at(SC[100], th) * k; let v = Kh * area / 400 * Math.max(f, 2e-4) / Math.max(.09, r * r);
        const ax = a.region === 'head' ? 80 : 165, by = a.region === 'head' ? 95 : 108, u = V.norm(d), ex = s[0] / ax, ey = s[1] / by, ux = u[0] / ax, uy = u[1] / by, B = ex * ux + ey * uy, C = ex * ex + ey * ey - 1, D = ux * ux + uy * uy, disc = B * B - D * C; if (disc > 0 && D > 1e-9) { const L = Math.max(0, (-B + Math.sqrt(disc)) / D) - Math.max(0, (-B - Math.sqrt(disc)) / D); v *= Math.exp(-.013 * Math.max(0, Math.min(L, 500) - 60)); }
        if (S.screen) { const g = pane(); if (cross(s, p, g.x, -640, -120, g.z - 310, g.z + 310)) v *= .06; } if (S.skirt && cross(s, p, -HEM, 200, 800, X0 - hem() - 490, X0 - hem() + 490)) v *= .05; return v;
      }
      function scatter() {
        if (!live.K) return; const g = heat.g, n = 64, im = g.createImageData(n, n), a = A(), y = FLOOR - S.h * 10; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = -1700 + (i + .5) / n * 3400, z = a.iso[2] + 1500 - (j + .5) / n * 3000, v = stray([x, y, z], live.Kh, live.area), u = clamp((Math.log10(v + 1e-3) - .7) / 3.6, 0, 1), r = Math.hypot(x / 1700, (z - a.iso[2]) / 1500), q = Math.round(u * 255) * 3, M = App.MAPS.hot; im.data.set([M[q], M[q + 1], M[q + 2], 235 * clamp((1 - r) * 5, 0, 1) * clamp(u * 3.2, 0, 1)], (j * n + i) * 4); } g.putImageData(im, 0, 0); heat.flush();
        for (const [nm, z, t] of tg) { let v = stray([S.opx - side() * 90, FLOOR - z, a.iso[2] + S.opz], live.Kh, live.area); live[nm] = v; if (nm === 'Chest' && S.apron) live.under = v * .03; t.text = `${nm} ${sig(v, 2)} µSv/h`; } sc.invalidate(); ui.reads.forEach(f => f());
      }
      const zoom = () => S.rec === 'ii' ? S.mag ** 2 : S.mag, kind = () => S.mode === 'dsa' ? { want: 2.2, fps: 3 } : { want: .032, fps: S.pps }, det = X.DETECTORS.csi;
      const geo = () => JSON.stringify([S.area, S.lao, S.cran, S.mag, S.field]);
      async function geometry() {
        const a = A(), area = S.area; place(); room(); if (geo() === geoKey && base) return true; mask = null; const v = await App.gpu.volume(a.region, { findings: a.region === 'head' ? ['aneurysm'] : [], focus: a.iso[2], progress: p => { if (c.alive) film.busy(p < 1 ? p : null); } }); if (!c.alive || S.area !== area) return false; await App.gpu.arrival(a.region, a.seed, a.block); if (!c.alive || S.area !== area) return false; base = App.gpu.paths({ region: a.region, S: P.src, D0: P.D0, Du: P.Du, Dv: P.Dv, w: N, h: N, angio: { t: -1, vel: 1, dur: 1 } }); base.Lv0 = base.Lv; geoKey = geo(); lohi = {}; road = null; return true;
      }
      const fill = t => { const a = A(), q = App.gpu.paths({ region: a.region, S: P.src, D0: P.D0, Du: P.Du, Dv: P.Dv, w: N, h: N, angio: { t, vel: a.vel, dur: 2.2 } }); if (a.ven) { const u = clamp((t - a.ven[0]) / 1.4, 0, 1) * clamp((a.ven[1] + 2.6 - t) / 1.8, 0, 1) * .45; if (u > 0) for (let i = 0; i < q.La.length; i++) q.La[i] += base.Lv0[i] * u; } return q.La; };
      const args = o => { const b = X.beam({ kVp: S.kVp, filter: { Al: 2.5, Cu: cu() } }); return Object.assign({ Lw: base.Lw, Lb: base.Lb, nx: N, ny: N, px: P.W / N, beam: { N: b.N, kVp: b.kVp, kerma: b.kerma, mean: b.mean }, SID: 112.6, det, grid: { ratio: 12 }, area: (P.W / 10) ** 2, gap: 4, conc: S.conc, want: kind().want * zoom() }, o); };
      async function shoot(t, first) {
        if (busy) return; busy = true; try {
          if (!(await geometry())) return; if (S.mode === 'dsa' && !mask) { const m = await c.run('jobs.angio', args({ mode: 'mask', seed: 5 }), { pri: 6 }); if (!c.alive || geo() !== geoKey) return; mask = m; } const inj = t < A().len, La = inj ? fill(t) : null, mv = [S.move * .6 * N / P.W, S.move * N / P.W]; if (La && S.mode === 'road') { if (!road) road = new Float32Array(La.length); for (let i = 0; i < La.length; i++) if (La[i] > road[i]) road[i] = La[i]; }
          const area = S.area, mode = S.mode, r = await c.run('jobs.angio', args({ La, mode: S.mode === 'dsa' ? 'sub' : 'live', mask: S.mode === 'dsa' ? mask.L : null, shift: [S.sx * .5, S.sy * .5], move: mv, seed: 20 + frameNo, lo: lohi.lo, hi: lohi.hi }), { pri: 6 }); if (!c.alive || S.area !== area || S.mode !== mode) return; if (r.lo !== undefined && lohi.lo === undefined) lohi = { lo: r.lo, hi: r.hi }; frameNo++;
          const b = X.beam({ kVp: S.kVp, filter: { Al: 2.5, Cu: cu() } }), K = b.kerma * r.mAs * (100 / 63) ** 2, dap = b.kerma * r.mAs * (100 / 112.6) ** 2 * (P.W / 10) ** 2 / 1e6; live.K = K; live.dap = dap; live.mAs = r.mAs; live.fps = kind().fps; live.Kh = K * live.fps * 3600; live.area = (P.W / 10) ** 2 * (68 / 112.6) ** 2; cum.k += K / 1000; cum.dap += dap; cum.frames++; last = { r, t }; const im = S.rec === 'ii' ? bottle(r.img) : r.img;
          if (S.mode === 'dsa') film.set({ a: im, w: N, h: N, mm: P.W / N, wc: .13, ww: .62, map: 'inv', key: 'dsa', win: true, frame: true }); else { const over = S.mode === 'road' && road && !inj ? (() => { const o = new Uint8ClampedArray(N * N * 4); for (let i = 0; i < road.length; i++) { const a = clamp(road[i] * 260, 0, 200); o.set([255, 255, 255, a], i * 4); } return { a: o, k: 1 }; })() : null; film.set({ a: im, w: N, h: N, mm: P.W / N, wc: .5, ww: 1, map: 'inv', key: 'live', win: false, over, frame: true }); }
          const ang = [S.lao ? `${S.lao > 0 ? 'LAO' : 'RAO'} ${Math.abs(S.lao)}°` : 'AP', S.cran ? `${S.cran > 0 ? 'cranial' : 'caudal'} ${Math.abs(S.cran)}°` : ''].filter(Boolean).join(', '); film.corner('tl', 'R').corner('tr', ang).corner('bl', inj ? `${fmt(t, 1)} s after injection` : S.on ? `${live.fps} per second` : 'Last image hold').corner('br', `${S.kVp} kVp`); film.caption(S.mode === 'dsa' ? 'Subtraction' : S.mode === 'road' ? 'Roadmap' : 'Fluoroscopy'); if (first || frameNo % 6 === 1) scatter(); if (first || frameNo % 3 === 1) requestAnimationFrame(() => { if (c.alive) { tv(); sc.fresh(); } }); c.touch();
        } catch (e) { if (e !== App.STALE) throw e; } finally { busy = false; }
      }
      sc.grab = e => { const u = sc.under(e); if (!skin || u && !u.startsWith('lab.') && u !== 'xrcarm.shield') return null; const k = sc.hit(e, skin), y = k && k.point.y, q = k && sc.onPlane(e, [0, y, 0], [0, 1, 0]); if (!q) return null; const s = [S.opx - q[0], S.opz - q[2]]; return { move(ev) { const p = sc.onPlane(ev, [0, y, 0], [0, 1, 0]); if (!p) return; S.opx = Math.round(clamp(p[0] + s[0], -1650, 1650)); S.opz = Math.round(clamp(p[2] + s[1], -1450, 1450)); if (Math.abs(S.opx) < 430) S.opx = Math.sign(S.opx || -1) * 430; } }; };
      c.console(ui.group('Picture', ui.seg('mode', null, [['live', 'Fluoroscopy'], ['dsa', 'Subtraction'], ['road', 'Roadmap']]), ui.select('area', 'Injection', Object.entries(AREA).map(([k, a]) => [k, a.name])), ui.row(ui.button('Inject contrast', () => { S.inj++; }, { go: true })), ui.toggle('on', 'Foot on the pedal'), ui.seg('slow', 'Playback', [[1, 'Real time'], [.35, 'Slow']])),
        ui.group('C-arm', ui.seg('rec', null, [['fpd', 'Flat panel'], ['ii', 'Image intensifier']]), ui.slider('lao', 'RAO to LAO', -60, 60, 1, { unit: '°' }), ui.slider('cran', 'Caudal to cranial', -35, 35, 1, { unit: '°' }), ui.read(() => near() ? [['In the way', 'you are', 'warn']] : []), ui.seg('mag', 'Magnification', [[1, 'Full field'], [1.5, '1.5 ×'], [2.2, '2.2 ×']]), ui.slider('field', 'Collimation', 40, 100, 5, { unit: '%' })), ui.group('Beam', ui.slider('kVp', 'Tube voltage', 55, 120, 1, { unit: 'kVp' }), ui.seg('pps', 'Pulses per second', [[30, '30'], [15, '15'], [7.5, '7.5'], [3.75, '3.75']], { when: s => s.mode !== 'dsa' }), ui.slider('conc', 'Iodine in the vessel', 60, 370, 10, { unit: 'mg/ml' })),
        ui.group('Subtraction', ui.slider('move', 'Patient moved', 0, 5, .1, { unit: 'mm' }), ui.slider('sx', 'Mask sideways', -12, 12, 1, { unit: '× ½ px', when: s => s.mode === 'dsa' }), ui.slider('sy', 'Mask up or down', -12, 12, 1, { unit: '× ½ px', when: s => s.mode === 'dsa' }), ui.button('Match automatically', async () => { if (!mask || !base) return; const l = await c.run('jobs.angio', args({ mode: 'mask', move: [S.move * .6 * N / P.W, S.move * N / P.W], seed: 9 })); const r = await c.run('jobs.register', { a: l.L, b: mask.L, nx: N, ny: N }); S.sx = Math.round(r.dx * 2); S.sy = Math.round(r.dy * 2); }, { small: true, when: s => s.mode === 'dsa' })),
        ui.group('Protection', ui.toggle('apron', 'Lead apron'), ui.toggle('screen', 'Ceiling screen'), ui.toggle('skirt', 'Table skirt'), ui.toggle('map', 'Show scatter'), ui.slider('h', 'Height of the map', 20, 180, 5, { unit: 'cm', when: s => s.map })),
        ui.group('Dose', ui.read(() => live.K ? [['Skin, per frame', sig(live.K) + ' µGy'], ['Skin, per minute', sig(live.K * live.fps * .06) + ' mGy'], ['DAP per minute', sig(live.dap * live.fps * 60) + ' Gy cm²'], ['Time to 2 Gy', live.K * live.fps ? fmt(2e6 / (live.K * live.fps * 60)) + ' min' : ''], ['Eyes', sig(live.Eyes, 2) + ' µSv/h'], S.apron ? ['Under apron', sig(live.under, 2) + ' µSv/h'] : ['Chest, no apron', sig(live.Chest, 2) + ' µSv/h', 'warn'], ['Hours to eye limit', fmt(20000 / Math.max(live.Eyes, 1e-6))]] : [['Status', 'starting']])));
      c.acts(ui.button('Inject contrast', () => { S.inj++; }, { go: true }));
      return {
        update(d) { if (d.has('mode') || d.has('kVp')) { mask = null; lohi = {}; } if (d.has('inj') || d.first) { T = 0; road = null; mask = null; clock = 9; } if (d.has('area')) { T = 0; clock = 9; if (!d.has('lao')) S.lao = 0; if (!d.has('cran')) S.cran = 0; } if (d.first || ['lao', 'cran', 'mag', 'field', 'area', 'rec', 'opx', 'opz', 'apron', 'screen', 'skirt', 'map', 'h'].some(k => d.has(k))) { place(); room(); } if (['opx', 'opz', 'screen', 'skirt', 'map', 'h', 'apron', 'lao', 'cran'].some(k => d.has(k))) scatter(); clock = 9; },
        frame(t, dt) { clock += dt; const inj = T < A().len; if (inj && base) T += dt * S.slow; const gap = inj ? 1 / Math.max(kind().fps, S.slow < 1 ? 7 : 3) : 1 / Math.min(kind().fps, 6); if ((inj || S.on || clock > 8) && clock > gap && !busy) { clock = 0; shoot(T, !live.K); } },
        values: () => ({ k: live.K ? sig(live.K) + ' µGy' : '…', rate: live.K ? sig(live.K * live.fps * .06) + ' mGy/min' : '…', eye: sig(live.Eyes || 0, 2) + ' µSv/h', under: sig(live.under || 0, 2) + ' µSv/h', eyes: live.Eyes || 0, legs: live.Legs || 0, spr: last ? fmt(last.r.spr, 2) : '…', cum: fmt(cum.k, 1) + ' mGy', dap: fmt(cum.dap, 2) + ' Gy cm²', kr: (live.K || 0) * (live.fps || 0) * .06 }),
      };
    },
  });
  const R = String.raw;
  App.text.carm = {
    read: R`
## Three ways to use the same beam
- **Fluoroscopy.** [[Live pictures|mode=live;on=true]] at about 1/100 of the dose of a digital spot film. Noise is accepted. Take your foot off and the *last image hold* keeps the final frame at no dose.
- **Subtraction (DSA).** [[Mask first, contrast after|mode=dsa;inj=1]]. Both pictures are turned into logarithms and subtracted. Bone and gas cancel, iodine stays. What is left is so faint that it must be amplified, and the noise grows with it, by √2 from the subtraction alone. So each frame gets about 50 to 100 times the fluoroscopy dose.
- **Roadmap.** [[Vessels frozen over live fluoroscopy|mode=road;inj=2]]. The fullest picture of the run is inverted and laid over the live image, so you can steer a wire.

## To watch or to keep
Fluoroscopy is for watching. Pictures for the report are taken with more dose, one by one or as a run ({{fluorography}}).
| | Dose at the detector, per frame | For |
| Fluoroscopy | 0.01 to 0.05 µGy | Moving wires, swallowing |
| Run of the heart | 0.1 to 0.2 µGy | Coronary arteries, 15 frames a second |
| Single picture (spot) | 0.5 to 2 µGy | The report |
| Subtraction | 1 to 5 µGy | Small vessels |
These are usual values. Ten seconds of a run can cost more than minutes of fluoroscopy. A stored fluoroscopy frame is often good enough and costs nothing.

## What you can fill in
| Medium | Atom | Use | Voltage |
| [[Barium\|@atom:mode=shell;Z=56]] | 56, K edge 37.4 keV | Swallowing, stomach, bowel. Never where it can leak into the belly | 100 kV and more to look through a full loop |
| [[Iodine\|@atom:mode=shell;Z=53]] | 53, K edge 33.2 keV | Vessels, kidneys, and the bowel if a leak is possible | 65 to 80 kV |
| Gas: air, carbon dioxide | Hardly stops X-rays | Dark against tissue | as for the region |
**Double contrast:** a thin coat of barium on the wall, then gas to stretch it. Folds, ulcers and small polyps show as fine white lines, which a full loop would hide. Carbon dioxide can also fill arteries when iodine must be avoided. Then only below the diaphragm: a bubble must not reach the brain.

## Why subtraction fails
Anything that moves between mask and fill appears twice, once white and once black. [[Move the patient 2 mm|mode=dsa;move=2]], then use *Match automatically* or shift the mask by hand. Breathing, swallowing, bowel gas and a pulsating heart cannot be fixed by one shift: choose another mask, add glucagon or hyoscine, or repeat with breath held.

## Projections
The name says where the **detector** is. In [[LAO 40°|lao=40]] it stands over the patient's left front. Aim for a view along the wall of the aneurysm neck or the origin of the vessel: [[renal artery origins, slight LAO|area=aorta;lao=10]], [[iliac bifurcation, opposite oblique|area=pelvis;lao=-30]], [[carotid aneurysm|area=carotid;lao=-25;cran=10]].

## Flat panel or image intensifier
Older rooms and many mobile C-arms use an [[image intensifier|rec=ii;mode=live;on=true]] instead of a [[flat panel|rec=fpd;mode=live;on=true]]. [[Look inside one|@openx:asm=xrii]].
| | Image intensifier | Flat panel |
| Field | Round | Rectangular |
| Straight lines | Bent at the edge: pincushion, and an S from magnetic fields | Straight |
| Brightness | Falls towards the rim (vignetting) | Even |
| Contrast | Lower: stray light in the glass (veiling glare) | Higher |
| Magnify to half the field | About four times the dose rate | About twice |
| Very low dose | Good: the gain comes before the noise of the camera | Noise of the electronics begins to show |
| Ages by | Losing gain, year by year | Losing pixels |

## Skin dose
| Air kerma at the reference point | What to do |
| 2 Gy | Earliest temporary redness. Note it |
| 3 Gy | Review the plan, turn the C-arm |
| 5 Gy | Substantial dose level: record, inform, follow up |
| 15 Gy to one patch of skin, over all sessions | Was long the mark of a serious event that must be investigated. The number on the console is not this number: ask the physicist |
Lower it in this order: less time, [[fewer pulses|mode=live;pps=3.75]], [[collimate|field=60]], detector close and tube far, [[no needless magnification|mag=1]], change the angle so that one patch of skin does not take it all.

## Where to stand
Most scatter leaves the patient on the side where the beam **enters**. With the tube under the table it goes to the legs, not to the eyes. [[Turn to a lateral view|lao=60]] and step to the detector side. Then add the [[ceiling screen|screen=true]] and the [[table skirt|skirt=true]].
| Limit (ICRP) | Staff |
| Whole body | 20 mSv a year, averaged over 5 years |
| Lens of the eye | 20 mSv a year, averaged over 5 years, 50 at most in one |
| Skin, hands, feet | 500 mSv a year |`,
    physics: R`
## Subtraction removes what is the same
$$ \ln I_{mask} - \ln I_{fill} = \mu_{I}\,\rho_I\,d $$
The thickness and the bone drop out, only iodine remains. This is why the signal is proportional to iodine concentration times vessel depth, whatever lies behind it. Without the logarithm a vessel over bone would look weaker than the same vessel over lung.

## Noise after subtraction
$$ \sigma_{DSA} = \sqrt{\sigma_{mask}^2 + \sigma_{fill}^2} \approx \sqrt{2}\,\sigma $$
Averaging several masks brings this back towards σ.

## kVp for iodine
The K edge lies at 33.2 keV. With 65 to 80 kVp many photons sit just above it. [[70 kVp|mode=dsa;kVp=70]] against [[110 kVp|mode=dsa;kVp=110]]: the vessel fades.

## Dose now
= Skin, per frame | k
= Skin, per minute | rate
= Operator's eyes | eye
= Behind 0.5 mm lead | under
= Scatter to primary after the grid | spr
= Skin dose in this session | cum
= Dose-area product in this session | dap

## Scatter around the table
$$ \dot K_{s} = \dot K_{skin}\,\frac{A}{400}\,\frac{a(\theta)}{r^2} $$
a(θ) is about 0.001 at 1 m: a thousandth of the skin dose rate. It is two to three times larger backwards (towards the tube) than sideways. Distance works best: two steps back from 0.5 m to 1.5 m gives one ninth.

## From light to numbers
A flat panel gives numbers by itself. Behind an image intensifier a camera chip looks at the output screen, and a converter makes 10 to 12 bits of each point: 1,024 × 1,024 points, up to 30 times a second. That is 60 MB a second, which is why fluoroscopy is seldom stored in full. Too few bits show as steps in the soft greys after subtraction, because the difference is small and gets stretched. See [[pixels and bits|@pixels:mode=grid;src=cxr;bits=5]].

## Gain of an image intensifier
$$ G = G_{flux} \times \left(\frac{d_{in}}{d_{out}}\right)^2 $$
Each electron makes 50 to 100 times more light at the output than the light that set it free. Squeezing a 33 cm field into 2.5 cm makes it 170 times brighter again. A smaller field is squeezed less, so the picture is dimmer. The {{automatic brightness control}} makes up for it with more X-rays: about as $1/d_{in}^2$.
Because the gain itself is hard to measure, departments follow the **conversion factor**: brightness at the output for each µGy per second at the input. It falls with age.

## Pulses
At 30 pulses a second the eye averages about 5 to 6 frames. With fewer pulses each must be somewhat stronger to look equally smooth, so halving the rate saves about 30 % rather than 50 % on many machines.`,
    build: R`
## A subtraction pipeline
${'```'}python
import numpy as np
from scipy.ndimage import shift
from scipy.optimize import minimize

log = lambda a: np.log(np.clip(a, 1, None))

def dsa(mask, fills):
    m = log(mask)
    out = []
    for f in fills:
        l = log(f)
        cost = lambda s: np.var(np.clip(l - shift(m, s, order=1), -.12, .12))
        s = minimize(cost, (0, 0), method="Powell").x     # pixel shift
        out.append(l - shift(m, s, order=1))
    return np.array(out)

run = dsa(mask, fills)
peak = run.min(axis=0)              # deepest contrast in every pixel
ttp  = run.argmin(axis=0) / fps     # time to peak map
${'```'}
The clip at 0.12 matters. Without it the bright vessels pull the match towards themselves, because the optimiser tries to remove them too. This is a **robust cost**, the same idea as in registration of CT and MR.

## What a viewer has to handle
- An XA object is a **multi-frame** file: one header, many frames, *CineRate* (0018,0040) or *FrameTimeVector* (0018,1065).
- The mask number is in *MaskFrameNumbers* (0028,6110), and pixel shift in *MaskSubPixelShift* (0028,6114). A viewer that ignores these shows bones instead of vessels.
- Raw frames are often stored so that *PixelIntensityRelationship* (0028,1040) is LOG or LIN. Subtract only after LOG.
- Pixel spacing is at the detector (*ImagerPixelSpacing*). To measure a vessel you must divide by the magnification or calibrate on a catheter of known size.

## Beyond two dimensions
Rotate the arm through 200° while injecting and reconstruct: that is cone-beam CT and 3D rotational angiography. The CT station shows the mathematics. Flow can be measured from the slope of arrival times along a vessel, the base of the parametric colour maps sold by vendors.`,
    try: [['Remove the motion artefact after the patient moved at least 2 mm', S => S.mode === 'dsa' && S.move >= 2 && Math.abs(S.sy) + Math.abs(S.sx) >= 6], ['Bring fluoroscopy below 3 mGy a minute at the skin', (S, v) => S.mode !== 'dsa' && v.kr > 0 && v.kr < 3], ["Get the operator's eyes below 5 µSv/h without leaving the table side", (S, v) => Math.abs(S.opx) < 800 && v.eyes > 0 && v.eyes < 5], ['Open the pelvic arteries with an oblique of 25° or more', S => S.area === 'pelvis' && Math.abs(S.lao) >= 25]],
  };
})();
