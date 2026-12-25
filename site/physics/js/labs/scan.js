// Scan the patient: a probe that can be dragged over the skin, with a live picture.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, h, pen } = App, { us, patient, V, clamp, T } = IL, sd = patient.skinWhole('up');
  const E = (n, p, d, f, F, from, aim, roll, tip, find = [], extra = {}) => ({ n, p, d, f, F, from, aim, roll, tip, find, ...extra });
  const PRE = {
    liver: E('Liver', 'curved', 160, 3.5, 90, [-300, -40, 1150], [-60, 0, 1150], 0, 'Even grey tissue, a little brighter than the kidney. Look for bright or dark spots.'),
    gb: E('Gallbladder', 'curved', 130, 4, 70, [-52, -300, 1106], [-52, 0, 1106], 0, 'Black pear with a thin wall. A stone is bright and throws a shadow.', ['gallstone']),
    rk: E('Right kidney', 'curved', 150, 3.5, 80, [-300, 20, 1112], [-60, 36, 1108], 0, 'Liver beside kidney. Between them no black line: no free fluid (Morison pouch).'),
    spleen: E('Spleen', 'curved', 150, 3.5, 70, [300, 70, 1165], [80, 30, 1165], 0, 'Spleen under the left ribs, below the diaphragm.'),
    aorta: E('Aorta', 'curved', 140, 3.5, 80, [6, -300, 1085], [6, 0, 1085], 90, 'Round and black in front of the spine. Normal below 3 cm, outer wall to outer wall.'),
    bladder: E('Bladder', 'curved', 130, 3.5, 70, [0, -300, 925], [0, 0, 895], 90, 'Black, with brighter tissue behind it.'),
    heart: E('Heart, apex', 'phased', 160, 2.5, 90, [130, -190, 1180], [30, -20, 1262], 100, 'Four chambers from the tip of the heart.'),
    plax: E('Heart, long axis', 'phased', 150, 2.5, 80, [44, -300, 1258], [36, -30, 1254], 45, 'Beside the breastbone, marker to the right shoulder.'),
    lung: E('Lung, deep', 'curved', 120, 3.5, 40, [-80, -300, 1290], [-80, 0, 1290], 0, 'Two ribs with shadows and the bright pleura between them. Lines below repeat at equal distance (A-lines).'),
    pleura: E('Lung surface', 'linear', 70, 7, 25, [-300, -160, 1290], [-60, 10, 1290], 0, 'The pleura as a bright line.'),
    effusion: E('Pleural fluid', 'curved', 150, 3.5, 80, [300, 100, 1195], [60, 45, 1205], 0, 'Black fluid above the diaphragm. The spine becomes visible through it.', ['effusion']),
    carotid: E('Carotid, across', 'linear', 40, 9, 20, [110, -160, 1478], [26, -20, 1478], 90, 'Artery round, vein beside it and easy to press flat.'),
    caroL: E('Carotid, along', 'linear', 40, 9, 20, [110, -160, 1482], [26, -20, 1482], 0, 'Two parallel lines: the wall of the artery.'),
    thyroid: E('Thyroid', 'linear', 40, 10, 18, [0, -200, 1462], [0, 0, 1462], 90, 'Two lobes on both sides of the windpipe.'),
  };
  App.SCANS = PRE;
  const NAME = { liver: 'liver', fliver: 'fatty liver', kcor: 'kidney', kmed: 'kidney', gstone: 'stone', kstone: 'stone', spleen: 'spleen', panc: 'pancreas', bpor: 'portal vein', bpul: 'right heart', myo: 'heart muscle', lung: 'lung', cort: 'bone', thyr: 'thyroid', effus: 'fluid', cyst: 'cyst', haem: 'haemangioma', met: 'metastasis', prost: 'prostate', gasin: 'gas', gas: 'gas', bile: 'gallbladder', stomc: 'stomach', consol: 'consolidation' };
  const FIND = [['gallstone', 'Gallstone'], ['steatosis', 'Fatty liver'], ['cyst', 'Liver cyst'], ['haemangioma', 'Haemangioma'], ['metastases', 'Metastases'], ['kidneystone', 'Kidney stone'], ['effusion', 'Effusion']];
  function nameOf(k, p) { if (k === 'bart') return p[2] > 1430 ? 'carotid' : p[2] > 1205 && p[2] < 1330 && p[1] < 10 ? 'left heart' : p[2] > 1048 && (p[2] > 1205 ? Math.abs(p[0]) < 36 : Math.abs(p[0] - 8) < 17 && p[1] > -28) ? 'aorta' : 'artery'; if (k === 'bven') return p[2] > 1430 ? 'jugular vein' : p[2] > 1205 && p[2] < 1330 && p[1] < 14 && Math.abs(p[0]) < 60 ? 'right heart' : p[0] < 4 && p[0] > -45 && p[2] > 1040 && p[2] < 1240 && p[1] > -20 ? 'vena cava' : 'vein'; if (k === 'urine') return p[2] < 970 ? 'bladder' : 'renal pelvis'; return NAME[k]; }
  App.station({
    id: 'scan', title: 'Scan the patient', find: 'ultrasound scan probe B-mode gain TGC depth focus harmonic compound gallstone kidney aorta liver carotid thyroid lung effusion FAST Morison artefact shadow enhancement reverberation tilt rock rotate slide',
    lede: 'Take the probe and move it over the skin. Every picture is computed from what lies under it: speckle, shadows and mirror images included.',
    state: { pre: 'gb', roll: 0, tilt: 0, rock: 0, d: 130, f: 4, F: 70, gain: 0, dr: 60, tgc: [0, 0, 0, 0, 0, 0, 0, 0], harm: false, comp: 1, names: false, dens: 1, pers: 0, edge: 0, map: 'line', find: ['gallstone'], sweep: false, probe: 'curved', plane: true, look: 'probe', mv: 0 },
    preset(o) { const q = PRE[o.pre]; return q ? { probe: q.p, d: q.d, f: q.f, F: q.F, roll: q.roll, tilt: 0, rock: 0, find: q.find, sweep: false, ...o } : o; },
    build(c) {
      const { S, ui } = c; c.layout('"a f" 1fr / minmax(0,1fr) minmax(0,1.25fr)');
      // the room, in millimetres: the patient lies on a couch, head to the left, and the machine from "Take it apart" stands behind it
      const FLOOR = -760, TURN = 36, D = Math.PI / 180, REST = { curved: 'convex', linear: 'linear', phased: 'phased' }, PORT = { curved: 120, linear: 40, phased: -40 }, TONE = { curved: '2fa893', linear: '4aa3ff', phased: 'f28a5c' }, NAMED = { curved: 'C6-2', linear: 'L15-5', phased: 'S4-2' };
      const rack = new T3.Matrix4().makeRotationY(TURN * D).setPosition(-660, FLOOR, -850), hold = new T3.Matrix4(), v3 = p => new T3.Vector3(...p), mix = (a, b, k) => a + (b - a) * k;
      let kind = S.probe; const set = () => ({ d: [['Frequency', fmt(S.f, 1) + ' MHz'], ['Focus', S.F + ' mm']] });
      function extra(K) {
        K.part('lab.couch', { sys: 'lab', cut: false, pin: [700, -200, 330] }, p => {
          p.box('pad#23425a', [2080, 84, 660], [130, -160, 0], { r: 30, sm: 4 }); for (const x of [-420, 640]) p.box('pad#1d384d', [5, 3, 640], [x, -118.4, 0], { r: 1 }); p.box('cover#d5dbe0', [1980, 36, 600], [130, -222, 0], { r: 10, sm: 2 }); p.box('cover', [1500, 64, 500], [130, -706, 0], { r: 26, sm: 4 }); for (const s of [-1, 1]) { p.box('stain', [1700, 26, 8], [130, -222, s * 312], { r: 3 }); p.box('cover#e3e8ec', [250, 400, 270], [130 + s * 420, -466, 0], { r: 36, sm: 4 }); p.box('alux', [206, 60, 226], [130 + s * 420, -262, 0], { r: 14, sm: 2 }); for (const z of [-1, 1]) { p.cyl('rubber', 46, 26, [130 + s * 640, -714, z * 262], { ax: 'z', b: 7 }); p.cyl('plastic#93a3b2', 30, 30, [130 + s * 640, -714, z * 262], { ax: 'z', b: 3 }); } } p.box('black', [240, 26, 96], [560, -742, 330], { r: 9 }); p.box('plastic#ffe14d', [96, 12, 56], [505, -726, 332], { r: 4 }); p.box('plastic#8d9caa', [96, 12, 56], [615, -726, 332], { r: 4 });
        });
        K.part('lab.plug', { sys: 'lab', frame: 'us:base', cut: false, tag: false }, p => App.asm.us.plug(p, PORT[kind], NAMED[kind], TONE[kind]));
        K.part('lab.cable', { sys: 'lab', cut: false, tag: false }, p => {
          const f = x => new T3.Vector3(x, 0, 0).applyMatrix4(hold), m = q => v3(q).applyMatrix4(rack), e = App.asm.us.plugAt(PORT[kind]), a = f(-112), b = f(-156), q = f(-222), z = m([e[0] + 22, 300, 330]);
          p.pipe('pvc#3f474e', [a, b, q, [mix(q.x, z.x, .3), Math.max(q.y, 110) + 50, mix(q.z, -350, .62)], [mix(q.x, z.x, .66), -70, -430], z, m([e[0] + 3, e[1] - 50, e[2] + 10]), m(e)].map(t => t.toArray ? t.toArray() : t), 4.2, { n: 90, seg: 12 });
        });
      }
      const sc = c.machine('a', { parts: { usprobe: { skip: ['cpins', 'cboard', 'clock', 'ccover', 'cable'], set: { kind } }, us: { at: [-660, FLOOR, -850], rot: [0, TURN, 0], only: ['front', 'left', 'right', 'rear', 'monitor', 'arm', 'touch', 'deck', 'keys', 'tgc', 'ball', 'drawer', 'holders', 'gel', 'convex', 'linear', 'phased', 'endo', 'ports', 'printer', 'ecg', 'lift', 'chassis', 'castors', 'foot', 'mains'] } }, extra, floor: FLOOR, light: [.5, 1.4, .9], world: { at: [1100, 0, 0], rot: [180, -90, 0] }, view: { dir: [1, .5, .92], fill: .97, list: ['us.monitor', 'us.chassis', 'lab.couch'] }, set: { see: false }, hint: 'Drag the probe over the skin',
        info: { usprobe: { d: null }, 'usprobe.lens': set, 'usprobe.nose': set, 'usprobe.shellf': set, 'usprobe.shellb': set, 'us.monitor': () => ({ d: [['On the screen', PRE[S.pre].n], ['Pictures per second', fmt(1540000 / (2 * S.d * P().lines * S.comp))]] }), 'us.tgc': { w: 'The sliders in the console below do the same: gain for each depth.' }, 'lab.couch': { n: 'Couch', w: 'It goes up and down so that the arm that holds the probe can rest. Wrist and shoulder pain is the usual injury of people who scan all day.' }, 'lab.plug': { n: 'Plug of this probe', w: 'One plug per probe. The machine reads its type and loads the settings that belong to it.' }, 'lab.cable': { n: 'Probe cable', w: 'About two metres, with one hair-thin coaxial lead for each channel. A cable run over by the cart costs channels first and the probe later.' } } }), film = c.film('f', { cap: 'Live picture', window: false, paint: marks });
      let at = { p: [0, 0, 0], n: [0, -1, 0] }, pose = null, res = null, names = [], busy = 0, u = 0, drag = false, lastT = 0; const plane = Sh.screen(420, 420), fan = Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, .85), knob = new T3.Mesh(new T3.SphereGeometry(46, 16, 12), new T3.MeshBasicMaterial({ visible: false })), mon = Sh.screen(860, 484); sc.add(plane, fan, knob); plane.renderOrder = 5; plane.material.depthWrite = false; mon.scale.set(536, 301.7, 1); mon.rotation.x = -3 * D; mon.position.set(0, 1341.4, -20.3); sc.ride('us.monitor', mon);
      const body = App.patient3d(sc, { pose: 'up', region: 'all', organs: ['bone', 'liver', 'kidney', 'art', 'vein', 'portal', 'spleen', 'heart', 'bile', 'urine'], s: 3.4, skinS: 6, look: { skin: { base: .05, rim: .55 }, bone: { base: .1, rim: .35 }, liver: { base: .2, rim: .5 } } });
      const P = () => S.dens === 1 ? us.PROBES[S.probe] : { ...us.PROBES[S.probe], lines: Math.round(us.PROBES[S.probe].lines * S.dens) }, nrm = p => { const e = 7; return V.norm([0, 1, 2].map(k => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; return sd(...a) - sd(...b); })); };
      function setPre(k) { const q = PRE[k], s = us.skinAt(q.from, q.aim, sd); at = { p: s.p, n: V.norm(V.sub(q.from, q.aim)) }; if (kind !== q.p) swap(q.p); if (S.look === 'probe') near(); }
      /** Camera: beside the hand, or back to where the whole room is seen. */
      function near(ms) { const q = PRE[S.pre], o = V.mad(at.p, at.n, 10), side = q.from[0] > 60 && Math.abs(q.from[1]) < 160 ? 1 : -1, z = kind === 'linear' ? .72 : 1; sc.look(V.add(o, [side * 560 * z, -500 * z, -430 * z]), o, ms); }
      function swap(k) { kind = k; if (!sc.ok) return; sc.again('usprobe', null, { kind }); sc.again('lab', ['plug']); rest(); sc.fresh(); }
      const rest = () => sc.ok && sc.B.set({ hide: new Set(['us.' + REST[kind]]) });
      function place() {
        pose = us.poseOn(at.p, at.n, S.roll, S.tilt, S.rock); const y = V.mul(pose.lat, -1), m = new T3.Matrix4().makeBasis(v3(pose.dir), v3(y), v3(V.cross(pose.dir, y))).setPosition(...pose.o); if (sc.ok) { sc.carry('usprobe', m); hold.multiplyMatrices(sc.world.matrix, m); sc.again('lab', ['cable']); } knob.position.set(...V.mad(pose.o, pose.dir, -45));
        const p = P(), L = [], half = p.half * Math.PI / 180, pt = (a, r) => V.add(pose.o, V.add(V.mul(pose.lat, a), V.mul(pose.dir, r))); if (S.probe === 'linear') L.push(pt(-p.w / 2, 0), pt(-p.w / 2, S.d), pt(p.w / 2, S.d), pt(p.w / 2, 0)); else { const R = p.R, q = (a, r) => pt(Math.sin(a) * (R + r), Math.cos(a) * (R + r) - R); L.push(q(-half, 0)); for (let i = 0; i <= 24; i++) L.push(q(-half + 2 * half * i / 24, S.d)); L.push(q(half, 0)); } Sh.setLine(fan, L); fan.visible = plane.visible = S.plane; sc.invalidate();
      }
      /** The picture, set into the patient at its true place. */
      function hang() { if (!res) return; const { W, H, img, view, p, d } = res; if (plane.cv.width !== W) { plane.cv.width = W; plane.cv.height = H; } const g = plane.g, I = g.createImageData(W, H), half = p.half * Math.PI / 180; for (let j = 0, q = 0; j < H; j++) for (let i = 0; i < W; i++, q++) { const x = view.x0 + (i + .5) * view.mm, y = view.y0 + (j + .5) * view.mm; let on; if (p.kind === 'linear') on = Math.abs(x) < p.w / 2 && y > 0 && y < d; else { const Y = y + p.R, r = Math.hypot(x, Y) - p.R; on = r > 0 && r < d && Math.abs(Math.atan2(x, Y)) < half; } if (!on) continue; const v = img[q], o = q * 4; I.data[o] = I.data[o + 1] = I.data[o + 2] = v; I.data[o + 3] = 236; } g.putImageData(I, 0, 0); plane.flush(); plane.place(V.add(res.pose.o, V.add(V.mul(res.pose.lat, view.x0), V.mul(res.pose.dir, view.y0))), V.mul(res.pose.lat, W * view.mm), V.mul(res.pose.dir, H * view.mm)); tv(); sc.invalidate(); }
      /** The same picture on the machine's own screen, with the settings beside it. */
      function tv() { const g = mon.g, w = 860, hh = 484; g.fillStyle = '#05080c'; g.fillRect(0, 0, w, hh); g.drawImage(plane.cv, 205, 40, 436, 436); g.fillStyle = '#0d1620'; g.fillRect(0, 0, w, 30); g.fillRect(0, 30, 128, hh); g.textBaseline = 'middle'; g.font = '600 16px "Inter","Segoe UI"'; g.fillStyle = '#dce8f3'; g.fillText(PRE[S.pre].n, 12, 16); g.font = '500 15px "Inter","Segoe UI"'; [NAMED[kind], fmt(S.f, 1) + ' MHz', 'Gain ' + fmt(S.gain), 'DR ' + S.dr + ' dB', fmt(S.d / 10, 1) + ' cm', fmt(1540000 / (2 * S.d * P().lines * S.comp)) + ' Hz', S.harm ? 'Harmonics' : '', S.comp > 1 ? 'Compound ' + S.comp : ''].forEach((t, i) => { g.fillStyle = i ? '#93a9c0' : '#7fe3cf'; g.fillText(t, 14, 58 + i * 25); }); for (let i = 0; i < 90; i++) { const q = 255 - i * 2.8; g.fillStyle = `rgb(${q},${q},${q})`; g.fillRect(w - 34, 60 + i * 2.4, 14, 3); } mon.flush(); }
      /** What the machine does with the finished grey picture. inside: only pixels of the fan, or its rim would light up. */
      let old = null; function finish(img, W, H, quick) {
        let a = Float32Array.from(img); if (S.pers && quick && old && old.length === a.length) for (let i = 0; i < a.length; i++) a[i] = old[i] * S.pers + a[i] * (1 - S.pers); old = a; if (S.edge) { const m = Float32Array.from(a, v => v > 0 ? 1 : 0), s = W / 560 * 2.2, b = IL.blur2(a, W, H, s), n = IL.blur2(m, W, H, s); a = Float32Array.from(a, (v, i) => v > 0 ? clamp(v + S.edge * (v - b[i] / Math.max(.05, n[i])), 1, 255) : 0); }
        if (S.map !== 'line') a = Float32Array.from(a, v => { const x = v / 255; return 255 * (S.map === 'soft' ? x ** .62 : x * x * (3 - 2 * x)); }); return a;
      }
      const go = c.live(async (draft, stale) => {
        const quick = draft || drag || S.sweep, base = P(), p = quick ? { ...base, lines: Math.round(112 * Math.min(1, S.dens)) } : base, W = quick ? 340 : 560, H = quick ? 340 : 560, t0 = performance.now(), po = pose, d = S.d, opts = { erect: false, region: 'all', findings: S.find }, r = await c.run('us.bmode', { probe: p, depth: d, f: S.f, focus: S.F, pose: po, opts, gain: S.gain, dr: S.dr, tgc: S.tgc.slice(), harmonic: S.harm, compound: quick ? 1 : S.comp, W, H, noise: .5 * Math.sqrt((1 - S.pers) / (1 + S.pers)), seed: quick ? (Math.random() * 900 | 0) : 3, gd: quick ? Math.max(.4, d / 210) : undefined }, { pri: 2 }); if (stale() && !drag && !S.sweep) return; if (!c.alive) return;
        r.img = finish(r.img, W, H, quick); res = { ...r, pose: po, p: base, d }; lastT = performance.now() - t0; film.set({ a: r.img, w: W, h: H, mm: r.view.mm, wc: 127.5, ww: 255, key: 'us', win: false, fmt: v => fmt(v / 2.55) + ' % grey' }); film.caption(PRE[S.pre].n, PRE[S.pre].tip); if (!quick && S.names) await label(stale); else names = []; hang(); film.redraw(); c.touch();
      });
      async function label(stale) { const g = us.grid(P(), S.d, pose, 1), L = await c.run('patient.sliceLabels', { g, opts: { erect: false, region: 'all', findings: S.find } }), lab = L.lab || L; if (stale && stale()) return; const { nx, ny } = g, ex = us.extent(P(), S.d), hf = P().half * Math.PI / 180, inside = (i, j) => { const x = ex.x0 + i + .5, y = ex.y0 + j + .5; if (P().kind === 'linear') return Math.abs(x) < P().w / 2 - 1; const Y = y + P().R, r = Math.hypot(x, Y) - P().R; return r > 0 && r < S.d - 2 && Math.abs(Math.atan2(x, Y)) < hf * .97; }, seen = new Uint8Array(nx * ny), out = {}; for (let s = 0; s < nx * ny; s++) { if (seen[s] || !lab[s] || !inside(s % nx, s / nx | 0)) continue; const k = lab[s], st = [s], key = T[k].key; seen[s] = 1; let n = 0, x = 0, y = 0; while (st.length) { const q = st.pop(), i = q % nx, j = q / nx | 0; n++; x += i; y += j; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const e = i + a, f = j + b, w = f * nx + e; if (e >= 0 && f >= 0 && e < nx && f < ny && !seen[w] && lab[w] === k && inside(e, f)) { seen[w] = 1; st.push(w); } } } x /= n; y /= n; const w = V.add(g.o, V.add(V.mul(g.u, x), V.mul(g.v, y))), nm = nameOf(key, w); if (!nm || n < (/vein|artery|aorta|carotid|stone|cava/.test(nm) ? 14 : 90)) continue; if (!out[nm] || out[nm].n < n) out[nm] = { n, x, y, nm }; } const e = us.extent(P(), S.d); names = Object.values(out).map(o => ({ nm: o.nm, x: e.x0 + o.x + .5, y: e.y0 + o.y + .5 })); }
      function marks(g, f) {
        if (!res) return; const { view, d, p } = res, X = (x, y) => f.toScreen((x - view.x0) / view.mm, (y - view.y0) / view.mm), xr = p.kind === 'linear' ? p.w / 2 + 2 : (p.R + d) * Math.sin(p.half * Math.PI / 180) + 2; g.save(); for (let r = 0; r <= d; r += 10) { const [a, b] = X(xr, r), big = r % 50 === 0; pen.line(g, [[a, b], [a + (big ? 9 : 5), b]], { color: '#c5d5e4', width: 1 }); if (big && r) pen.text(g, fmt(r / 10), a + 13, b, { color: '#c5d5e4', size: 11 }); } const [fx, fy] = X(xr, S.F); g.fillStyle = '#ffe14d'; g.beginPath(); g.moveTo(fx - 1, fy); g.lineTo(fx - 9, fy - 5); g.lineTo(fx - 9, fy + 5); g.fill(); const [mx, my] = X(p.kind === 'linear' ? -p.w / 2 : -(p.R || 0) * Math.sin(p.half * Math.PI / 180) - 4, p.kind === 'linear' ? -3 : p.R ? -2 : 2); g.beginPath(); g.arc(mx - 6, Math.max(56, my), 4.5, 0, 7); g.fill(); pen.text(g, side(), mx - 15, Math.max(56, my), { align: 'right', color: '#ffe98a', size: 12 }); if (S.names) { const put = []; for (const q of names) { let [a, b] = X(q.x, q.y); const w = q.nm.length * 4 + 3; for (let t = 0; t < 12; t++) { const o = put.find(u => Math.abs(u[0] - a) < u[2] + w && Math.abs(u[1] - b) < 16); if (!o) break; b = o[1] + (b >= o[1] ? 17 : -17); } put.push([a, b, w]); pen.text(g, q.nm, a, b, { hand: true, align: 'center', color: '#ffe14d', halo: '#000', size: 16 }); } } g.restore();
      }
      const side = () => { const l = V.mul(pose.lat, -1), a = l.map(Math.abs), k = a.indexOf(Math.max(...a)); return [['left', 'right'], ['back', 'front'], ['head', 'feet']][k][l[k] > 0 ? 0 : 1]; };
      function nudge(a, b) { const t = V.add(at.p, V.add(V.mul([0, 0, 1], a), V.mul(V.norm(V.cross([0, 0, 1], at.n)), b))), s = us.skinAt(V.mad(t, at.n, 60), V.mad(t, at.n, -80), sd); at = { p: s.p, n: nrm(s.p) }; S.mv++; }
      sc.grab = e => { if (!sc.hit(e, [knob]) && !sc.under(e).startsWith('usprobe.')) return null; drag = true; return { move(ev) { const k = body.parts.skin && sc.hit(ev, [body.parts.skin]); if (!k) return; const p = k.point.toArray(); let q = p; for (let i = 0; i < 6; i++) { const v = sd(...q); if (Math.abs(v) < .4) break; q = V.mad(q, nrm(q), -v); } at = { p: q, n: nrm(q) }; S.mv++; }, up() { drag = false; go(); } }; };
      const tgc = () => { const box = h('div.tgc', { role: 'group', 'aria-label': 'Gain by depth' }, h('div.lb', null, 'Gain by depth (TGC)')), R = S.tgc.map((v, i) => h('input', { type: 'range', min: -20, max: 20, step: 1, value: v, 'aria-label': `Depth ${i + 1} of 8`, oninput: ev => { const a = S.tgc.slice(); a[i] = +ev.target.value; S.tgc = a; }, ondblclick: () => { const a = S.tgc.slice(); a[i] = 0; S.tgc = a; } })); box.append(...R); c.st.on(d => { if (d.has('tgc')) R.forEach((r, i) => { r.value = S.tgc[i]; }); }); return box; };
      c.console(ui.group('Examination!', ui.seg('pre', null, Object.entries(PRE).map(([k, v]) => [k, v.n]))), ui.group('Hold the probe', ui.slider('roll', 'Rotate', -180, 180, 1, { unit: '°' }), ui.slider('tilt', 'Tilt (fan)', -45, 45, 1, { unit: '°' }), ui.slider('rock', 'Rock', -35, 35, 1, { unit: '°' }), ui.row(ui.button('Up', () => nudge(6, 0), { small: true }), ui.button('Down', () => nudge(-6, 0), { small: true }), ui.button('‹', () => nudge(0, -6), { small: true }), ui.button('›', () => nudge(0, 6), { small: true }))), ui.group('Sweep', ui.toggle('sweep', 'Sweep to and fro'), ui.toggle('names', 'Names'), ui.toggle('plane', 'Picture in the patient')), ui.group('View', ui.seg('look', null, [['probe', 'Probe'], ['room', 'Room']])), ui.group('Picture', ui.slider('d', 'Depth', 25, 220, 5, { unit: 'mm' }), ui.slider('gain', 'Gain', -30, 30, 1, { unit: 'dB' }), ui.slider('F', 'Focus', 8, 180, 1, { unit: 'mm' }), ui.slider('f', 'Frequency', 2, 15, .5, { unit: 'MHz' }), ui.slider('dr', 'Dynamic range', 30, 90, 5, { unit: 'dB' })), ui.group('Gain', tgc()), ui.group('After the echo', ui.seg('dens', 'Lines', [[.4, 'Few'], [1, 'Normal'], [1.6, 'Many']]), ui.seg('pers', 'Average of frames', [[0, 'Off'], [.6, 'Some'], [.85, 'Strong']]), ui.slider('edge', 'Sharpen edges', 0, 3, .5), ui.seg('map', 'Grey map', [['line', 'Straight'], ['soft', 'Soft'], ['hard', 'Hard']])), ui.group('Clean up', ui.toggle('harm', 'Harmonic imaging'), ui.seg('comp', 'Compound angles', [[1, '1'], [3, '3'], [5, '5']]), ui.seg('probe', 'Probe', [['curved', 'Curved'], ['linear', 'Linear'], ['phased', 'Phased']])), ui.group('Findings', ui.seg('find', null, FIND, { multi: true })),
        ui.group('Numbers', ui.read(() => res ? [['Skin contact', fmt(res.contact * 100) + ' %', res.contact < .8 ? 'warn' : 'ok'], ['Pictures per second', fmt(1540000 / (2 * S.d * P().lines * S.comp))], ['Resolution in depth', fmt(res.axial, 2) + ' mm'], ['Side to side, at the focus', fmt(res.width, 1) + ' mm']] : [])));
      let acc = 0; return { update(d) { if (d.first || d.has('pre')) { if (!d.first) { const q = PRE[S.pre]; Object.assign(S, { probe: q.p, d: q.d, f: q.f, F: q.F, roll: q.roll, tilt: 0, rock: 0, find: q.find, sweep: false }); } if (d.first) { rest(); if (S.look === 'probe' && !App.still.matches && sc.ok) { setPre(S.pre); sc.B.home(0); setTimeout(() => { if (c.alive && S.look === 'probe') near(1700); }, 350); } else setPre(S.pre); } else setPre(S.pre); } if (d.has('look') && !d.first && sc.ok) { if (S.look === 'room') sc.B.home(1100); else near(1100); } if (d.has('probe') && kind !== S.probe) { swap(S.probe); const q = us.PROBES[S.probe]; if (S.f < q.f[0] || S.f > q.f[1]) S.f = S.probe === 'linear' ? 8 : S.probe === 'phased' ? 2.5 : 3.5; } place(); go(); sc.fresh(); }, frame(t, dt) { if (S.sweep && !App.still.matches) { acc += Math.min(dt, .05); S.tilt = Math.round(Math.sin(acc * .8) * 26); } }, values: () => ({ con: res ? fmt(res.contact * 100) + ' %' : '', C: res ? res.contact : 0, seen: names.map(n => n.nm).join() }) };
    },
  });
  const R = String.raw;
  App.text.scan = {
    read: R`
## Five movements
| Movement | What it does |
| **Slide** | Look for the window. Drag the probe |
| **Rotate** | From long section to cross-section |
| **Tilt** (fan) | Sweep through an organ |
| **Rock** | Bring a structure to the middle |
| **Press** | Push gas away, empty a vein |
Only one at a time, slowly. The yellow dot shows the side of the marker. Convention: the **head** or the patient's **right** lies on the left of the picture (cardiology turns it round).

## Knobs in the right order
1. Probe and preset
2. **Depth:** the target fills two thirds of the picture
3. **Focus** at the target or just below
4. **Gain:** blood and urine just black
5. **TGC:** the same grey from top to bottom
6. Frequency up as long as the depth is still filled

## Settings that work on the finished picture
| Setting | Gives | Costs |
| [[Many lines\|dens=1.6]], [[few lines\|dens=0.4]] | Sharper from side to side | Fewer pictures per second |
| [[Persistence\|pers=0.85;sweep=true]]: average of the last frames | Less noise when nothing moves | Everything that moves smears |
| [[Edge enhancement\|edge=2.5]] | Clear borders for measuring | Coarser speckle, borders that look thicker |
| Grey map: [[soft\|map=soft]], [[hard\|map=hard]] | Lifts dark or separates middle greys | Greys pressed together elsewhere |
| Speed of sound | Sharp focus in a fatty breast (1,450 instead of 1,540 m/s) | Wrong if forgotten. On most machines distances stay at 1,540 |
They change how the picture looks, not what was measured. Two machines with different settings show the same liver differently, so compare liver with kidney in one picture, not with last year's grey.

## Artefacts are evidence
| Sign | Try it | Meaning |
| Shadow | [[Gallstone\|pre=gb;find=gallstone]] | Stone, bone |
| Enhancement | [[Bladder\|pre=bladder]] | Fluid in front |
| A-lines | [[Lung\|pre=lung]] | Air behind the pleura |
| Mirror image | [[Liver up to the diaphragm\|pre=liver;tilt=-14]] | Diaphragm as a mirror |
| Edge shadow | [[Carotid across\|pre=carotid]] | Curved wall bends the beam |
| Fat | [[Fatty liver\|pre=rk;find=steatosis]] | Liver brighter than kidney, depth fades |

## The FAST examination
1. Right upper quadrant: [[liver and kidney|pre=rk]]
2. Left upper quadrant: [[spleen|pre=spleen]]
3. Pelvis: [[bladder|pre=bladder]]
4. Heart from below
Plus the lungs (eFAST): sliding, and [[fluid|pre=effusion]] above the diaphragm.

## Normal sizes
| Structure | Limit |
| Aorta | below 3 cm |
| Common bile duct | 6 mm, a little more with age and after cholecystectomy |
| Gallbladder wall | 3 mm (fasting) |
| Kidney | 9 to 12 cm long |
| Spleen | below 12 to 13 cm long |
| Portal vein | 13 mm |

! Turn on [[Names|names=true]] only after you have named the structures yourself.`,
    physics: R`
## From echo to grey value
Along every line the page adds three kinds of echo:
$$ s(z) = \underbrace{\sum \text{scatterers}}_{\text{speckle}} + \underbrace{R \cos^n \theta}_{\text{borders}} + \text{noise} $$
It is weakened on the way, blurred with the pulse in depth and with the beam from side to side.

## Speckle is not noise
Thousands of cells lie in one resolution cell. Their echoes add with random phase. The amplitude follows a Rayleigh distribution:
$$ \frac{\text{mean}}{\text{SD}} = 1.91 $$
It stays the same if you do not move. That is why it can be **tracked** (strain of the heart), and why averaging several angles ([[compound|comp=5]]) makes it smoother.

## Compression
Echoes differ by a factor of 100,000. The screen shows 256 greys.
$$ g = 255 \left( 1 + \frac{20 \log_{10}(A / A_{max})}{DR} \right) $$
A small [[dynamic range|dr=35]] looks hard, a [[large one|dr=85]] soft.

## Harmonics
Dense parts of a strong wave run a little faster than thin parts, so the wave steepens and creates double frequency. This happens inside the body and in the middle of the beam. Haze from the abdominal wall and side lobes contain little of it. Cysts become [[clean|harm=true]].

## Frames per second
$$ FPS = \frac{c}{2 \cdot \text{depth} \cdot \text{lines} \cdot \text{angles}} $$
Depth, width, number of focus zones and colour boxes all cost speed. For the heart you want more than 50.

## Beams that move, beams that stay
- **Scanned:** B-mode and colour sweep the beam. Each piece of tissue is hit briefly once per picture. Most heat arises near the skin.
- **Not scanned:** {{M-mode}}, pulsed Doppler and the push of elastography keep the beam on **one line**. M-mode draws depth against time, a thousand lines a second: valves, sliding lung, the heart of a fetus. All heat arises on that line, near the focus or at bone behind it. The thermal index matters most for pulsed Doppler, which sends long pulses, thousands a second. M-mode heats far less.`,
    build: R`
## What the machine can export
| Object | Content |
| US Image, US Multi-frame | 8 bit, often RGB with burnt-in text |
| Enhanced US Volume | 3D |
| Raw RF or IQ | Research mode only |
Scale: not in PixelSpacing, but in the sequence **(0018,6011) SequenceOfUltrasoundRegions**, with (0018,602C) and (0018,602E) PhysicalDeltaX and Y. Each region of the screen (B-mode, Doppler) has its own, and the unit stands in (0018,6024) and (0018,6026): along a Doppler strip x is **time**.
${'```'}python
import pydicom

ds = pydicom.dcmread("us_0001.dcm")
UNIT = {3: "cm", 4: "s", 5: "Hz", 7: "cm/s"}
for r in ds.SequenceOfUltrasoundRegions:
    kind = {1: "2D", 2: "M-mode", 3: "spectral"}.get(r.RegionSpatialFormat, "?")
    x, y = UNIT.get(r.PhysicalUnitsXDirection, "?"), UNIT.get(r.PhysicalUnitsYDirection, "?")
    print(kind, r.PhysicalDeltaX, x, "by", r.PhysicalDeltaY, y, "per pixel")
${'```'}

! Names burnt into the pixels survive every header anonymiser. For ultrasound you need text detection and a mask outside the fan.

## Undo the scan conversion
Networks learn better on the original lines and samples: every pixel then has the same physics.
${'```'}python
import numpy as np
from scipy.ndimage import map_coordinates

def to_polar(img, apex, r0, r1, half_deg, mm, lines=192, samples=512):
    """Fan picture (y, x) back to (samples, lines)."""
    a = np.deg2rad(np.linspace(-half_deg, half_deg, lines))
    r = np.linspace(r0, r1, samples)[:, None] / mm
    return map_coordinates(img, [apex[1] + r * np.cos(a), apex[0] + r * np.sin(a)], order=1)
${'```'}

## Why AI is harder here
- The picture depends on the hand. Train with many operators and probes, split by **patient and site**.
- Presets differ: gain, map, persistence. Augment with gamma, TGC curves, shadows, speckle.
- Best first products: quality of the view, guidance to a view, automatic measurement. The human then checks a number, not a diagnosis.
- Report the share of frames on which the model abstains.

For your **echo** work: a segmentation network for the left ventricle needs the apical view of [[this station|pre=heart]]. Compare its error with the variation between two readers (ejection fraction about ±7 to 10 points).`,
    try: [['Find the gallstone and its shadow', (S, v) => S.pre === 'gb' && S.find.includes('gallstone') && v.C > .6], ['Drag the probe to another place', S => S.mv > 5], ['See aorta and vena cava in one picture', (S, v) => /aorta/.test(v.seen) && /cava/.test(v.seen)], ['Scan a liver with a cyst', (S, v) => S.find.includes('cyst') && /cyst/.test(v.seen)], ['Lose contact with the skin', (S, v) => v.C > 0 && v.C < .7]],
  };
})();
