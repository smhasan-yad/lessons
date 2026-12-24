// Molecular imaging without radioactivity: light from inside, sound made by light, bubbles that hold on to a target, spins loaded in advance, protons that swap places.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen, h, inline, MAPS } = App, { light: L, em, clamp, TAU } = IL, INK = '#dce8f3', DIM = 'rgba(220,232,243,.72)', WAX = '#ffe14d';
  const COL = { luc: '#ff8a3c', gfp: '#57e36b', rfp: '#ff5a4a', icg: '#c44bff', nir: '#7a7dff' }, LAMP = { gfp: '#4f8dff', rfp: '#ffd23a', icg: '#ff3b2a', nir: '#a01f1f' }, VCOL = s => { const u = clamp((s - .3) / .67, 0, 1); return '#' + new T3.Color().setRGB(.24 + .66 * u, .26 - .1 * u, .74 - .58 * u).getHexString(); };
  const HOW = {
    Bioluminescence: ['A gene of the firefly is built into cells of a mouse. With luciferin they shine by themselves.', 'Nearly no background, so a few hundred cells show. Needs a changed gene, so never in patients.'],
    Fluorescence: ['A dye takes in light of one colour and gives off a longer one.', 'In theatre every day: lymph nodes, bile ducts, blood supply of a join, glioma. A centimetre deep at most.'],
    PET: ['Two photons of 511 keV from every decay.', 'The yardstick: tiny amounts, any depth, true numbers. Costs dose and a cyclotron or generator.'],
    SPECT: ['One photon at a time, through a collimator.', 'Two tracers at once, long half-lives. Fifty times fewer counts than PET.'],
    'Bubbles with address': ['A gas bubble with a peptide on its shell holds on to a receptor in the vessel wall.', 'Only targets inside vessels. First trials in breast, ovary and prostate.'],
    Photoacoustic: ['A laser flash warms blood by a few thousandths of a degree. It swells and sends out ultrasound.', 'Shows haemoglobin and its oxygen without any drug, 2 to 4 cm deep.'],
    'Hyperpolarised C-13': ['Pyruvate, with its spins lined up beforehand in a cold magnet, is injected.', 'Watches chemistry live, for a minute and a half. Research centres only.'],
    'Saturation transfer': ['Protons of proteins are silenced. They swap places with water, and the water signal drops.', 'No contrast agent. Used for brain tumours at 3 T.'],
    'MRI with gadolinium': ['Shortens the relaxation of the water around it.', 'Fine detail, but it takes a million times more substance than PET.'],
    'CT with iodine': ['Stops X-rays.', 'The bluntest tool for molecules, the quickest for vessels.'],
  };
  App.station({
    id: 'optical', title: 'Molecules without radioactivity', nav: 'Light, sound, spins', find: 'optical imaging bioluminescence luciferase luciferin fluorescence indocyanine green ICG 5-ALA near infrared window photoacoustic optoacoustic haemoglobin oxygen saturation targeted microbubbles VEGFR2 hyperpolarised carbon-13 pyruvate lactate Warburg xenon CEST APT amide proton transfer chemical exchange saturation reporter gene sensitivity non-nuclear molecular imaging',
    lede: 'A tracer need not be radioactive. It can shine, crackle, stick or carry a borrowed magnetisation. Each way sees something different, and each has a price.',
    state: { mode: 'glow', dye: 'luc', depth: 5, cells: 100, dose: 100, secs: 60, filter: true, near: false, gc: 'win', nm: 800, shots: 10, pic: 'p', fix: false, addr: 'yes', shear: 1, t: 60, kpl: .045, fa: 10, wait: 20, map: 'lac', sw: 'tum', b1: 2, B0: 3, pick: 'Bioluminescence', play: true },
    preset(o, S) { return o.dye && L.DYE[o.dye] && !('secs' in o) ? { secs: L.DYE[o.dye].bio ? 60 : 1, ...o } : o; },
    build(c) {
      const { S, ui } = c, is = m => S.mode === m; let ready = false; c.layout('"a b" 1.05fr "a c" 1fr / minmax(0,1.08fr) minmax(0,1fr)');
      const film = c.film('b', { cap: 'What the camera sees', window: false }), wall = c.graphic('a', { cap: 'Protons that swap places', paint: paintSwap }), bars = c.graphic('a', { cap: 'How little is enough?', paint: paintBars, onPick: (x, y, ph) => { if (ph !== 'down' && ph !== 'up') return; const i = Math.floor((y - 62) / rowH); if (i >= 0 && i < L.METHODS.length) S.pick = L.METHODS[i][0]; }, cursor: 'pointer' }), side = c.panel('b'), ch = c.chart('c', { cap: '', onPick: (x, y, ph) => { if (ph === 'up') return; if (is('stick')) S.t = Math.round(clamp(x, 0, 600)); if (is('spin')) S.t = Math.round(clamp(x, 0, 90)); if (is('flash')) S.nm = Math.round(clamp(x, 680, 950) / 5) * 5; } });
      side.classList.add('faultbox', 'mrs'); const view = {}, rnd = IL.rng(9); let rowH = 30;

      // ---------- the dark box ----------
      const X0 = 8, W = 225, Y0 = -96, Y1 = 330, Z = 190, FILT = ['luc', 'gfp', 'rfp', 'icg', 'nir'];
      const top = () => { const [w, q] = L.shape(X0); return q; }, src = () => [X0, Math.max(1.4, top() - S.depth), 0];
      function mouse() {
        const nx = 84, nt = 40, P = new Float32Array((nx + 1) * (nt + 1) * 3), I = []; for (let i = 0; i <= nx; i++) { const x = -47.9 + 96.8 * i / nx, [w, q] = L.shape(x); for (let j = 0; j <= nt; j++) { const a = TAU * j / nt, k = (i * (nt + 1) + j) * 3; P[k] = x; P[k + 1] = Math.max(.2, .46 * q + .54 * q * Math.sin(a)); P[k + 2] = w * Math.cos(a); if (i < nx && j < nt) { const m = k / 3, n = m + nt + 1; I.push(m, m + 1, n, n, m + 1, n + 1); } } }
        const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const skin = skinM = new T3.MeshStandardMaterial({ color: '#e2b3a2', roughness: .58, transparent: true, opacity: .62, side: T3.DoubleSide, depthWrite: false }), solid = new T3.MeshStandardMaterial({ color: '#d99f90', roughness: .6 }), ball = (x, y, z, a, b, d, m = solid, rot) => { const e = new T3.Mesh(new T3.SphereGeometry(1, 22, 16), m); e.position.set(x, y, z); e.scale.set(a, b, d); if (rot) e.rotation.set(...rot); return e; }, black = new T3.MeshStandardMaterial({ color: '#111', roughness: .15 }), G = new T3.Group(), body = new T3.Mesh(g, skin); body.renderOrder = 3; G.add(body);
        for (const s of [-1, 1]) { G.add(ball(-33, 19, 10.4 * s, 5.2, 6.4, 1, solid, [s * .5, .25 * s, 0]), ball(-41.6, 9.6, 5.4 * s, 1.1, 1.1, .8, black), ball(-24, 2.6, 13.4 * s, 6.4, 2, 2.2), ball(31, 3, 17 * s, 9, 2.7, 3.2)); for (let k = 0; k < 4; k++) G.add(ball(-30 - .4 * k, 1.3, (11.7 + 1.1 * k) * s, 2, .5, .5), ball(22 - .3 * k, 1.4, (15.4 + 1.3 * k) * s, 2.4, .6, .6)); }
        const T = []; for (let i = 0; i <= 26; i++) { const x = 47 + 84 * i / 26; T.push(new T3.Vector3(x, 3.4 - 1.6 * i / 26, 7 * Math.sin((x - 48) / 13))); } const cv = new T3.CatmullRomCurve3(T), tail = new T3.TubeGeometry(cv, 70, 1.7, 10, false), q = tail.attributes.position; for (let i = 0; i <= 70; i++) { const m = cv.getPointAt(i / 70), k = 1 - .68 * i / 70; for (let j = 0; j <= 10; j++) { const n = i * 11 + j; q.setXYZ(n, m.x + (q.getX(n) - m.x) * k, m.y + (q.getY(n) - m.y) * k, m.z + (q.getZ(n) - m.z) * k); } } tail.computeVertexNormals(); G.add(new T3.Mesh(tail, solid)); G.traverse(k => { if (k.isMesh) k.castShadow = true; }); return G;
      }
      function box(K) {
        const o = { sys: 'lab', cut: false }, { P2, label: Lb } = Kit, mid = (Y0 + Y1) / 2, H = Y1 - Y0;
        K.part('lab.case', { ...o, pin: [W + 10, 200, Z - 20] }, p => { const w = 2 * W + 44; p.box('paint#dfe5e9', [w, 22, 2 * Z + 30], [0, Y0 - 13, -4], { r: 7 }); p.box('paint#dfe5e9', [w, 22, 2 * Z + 30], [0, Y1 + 13, -4], { r: 7 }); for (const s of [-1, 1]) { p.box('paint#dfe5e9', [20, H + 4, 2 * Z + 30], [s * (W + 12), mid, -4], { r: 6 }); p.box('foam#15181b', [4, H, 2 * Z], [s * (W - 1), mid, 0], { r: 1 }); } p.box('paint#dfe5e9', [w, H + 4, 14], [0, mid, -Z - 8], { r: 4 }); p.box('foam#15181b', [2 * W, H, 4], [0, mid, -Z + 2], { r: 1 }); p.box('foam#15181b', [2 * W, 4, 2 * Z], [0, Y0 + 2, 0], { r: 1 }); p.box('foam#15181b', [2 * W, 4, 2 * Z], [0, Y1 - 2, 0], { r: 1 }); for (const s of [-1, 1]) { p.box('rubber', [7, H - 6, 6], [s * (W - 5), mid, Z + 12], { r: 2 }); p.box('rubber', [2 * W - 12, 7, 6], [0, s > 0 ? Y1 - 6 : Y0 + 6, Z + 12], { r: 2 }); } for (const x of [-180, 180]) for (const z of [-150, 150]) p.cyl('rubber', 18, 20, [x, Y0 - 34, z]); });
        K.part('lab.door', { ...o, pin: [-W - 80, 120, Z + 120] }, p => p.in([-W - 20, mid, Z + 16], [0, -112, 0], () => { p.box('paint#dfe5e9', [2 * W + 30, H + 34, 24], [W + 6, 0, 0], { r: 9 }); p.box('foam#15181b', [2 * W - 10, H - 6, 6], [W + 6, 0, -14], { r: 2 }); p.box('alux', [16, 150, 22], [2 * W - 14, 0, 22], { r: 7 }); for (const y of [-150, 150]) p.cyl('steel', 7, 50, [-6, y, 0]); }));
        K.part('lab.cam', { ...o, pin: [44, Y1 + 120, 44] }, p => { p.cyl('black', 74, 26, [0, Y1 + 38, 0], { b: 3 }); p.box('panel#2d343b', [150, 118, 150], [0, Y1 + 110, 0], { r: 12, sm: 3 }); for (let i = 0; i < 9; i++) p.box('anod', [158, 4, 158], [0, Y1 + 76 + i * 9, 0], { r: 1 }); p.cyl('black', 34, 18, [0, Y1 + 178, 0], { b: 4 }); p.hose('rubber#22272c', [[44, Y1 + 150, -70], [96, Y1 + 172, -120], [150, Y1 + 90, -Z - 10]], 9, { ribs: true }); p.pipe('pvc#2f6fae', [[-40, Y1 + 150, -72], [-90, Y1 + 160, -120], [-150, Y1 + 60, -Z - 10]], 5); p.decal(Lb.text('−90 °C', { px: 34, c: '#dfe9f2' }), 60, [0, Y1 + 140, 79.6]); });
        K.part('lab.lens', { ...o, pin: [36, Y1 - 30, 38] }, p => { p.lathe('black', [[0, 0], [58, 0], [58, -14], [52, -16], [52, -40], [46, -43], [46, -52], [38, -52], [38, -44], [0, -44]], [0, Y1 - 4, 0], { seg: 56 }); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; p.box('rubber', [3, 15, 3], [Math.cos(a) * 52.6, Y1 - 32, Math.sin(a) * 52.6], { r: 1, rot: [0, -a / Math.PI * 180, 0] }); } p.lathe('glass#8f6fe0', [[0, -57], [16, -56], [30, -52], [37, -47], [0, -47]], [0, Y1 - 4, 0], { seg: 40 }); });
        K.part('lab.wheel', { ...o, frame: 'wheel', pin: [92, 0, 40] }, p => { p.ext('anod#2b3138', P2.circle(116, 72), 7, [0, 0, 0], { ax: 'y', holes: FILT.map((_, i) => P2.circle(33, 32, Math.cos(i * TAU / 5) * 72, Math.sin(i * TAU / 5) * 72)) }); FILT.forEach((k, i) => { const a = i * TAU / 5, x = Math.cos(a) * 72, z = Math.sin(a) * 72; p.ring('alu', 32.6, 36, 9, [x, 0, z]); if (k !== 'luc') p.cyl('glass' + COL[k], 32.4, 3, [x, 0, z]); }); p.cyl('steel', 12, 22, [0, 6, 0]); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; p.box('steel', [5, 7, 3], [Math.cos(a) * 117, 0, Math.sin(a) * 117], { r: .6, rot: [0, -a / Math.PI * 180, 0] }); } });
        K.part('lab.lamp', { ...o, pin: [150, 150, -110] }, p => { for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const e = [x * 118, 176, z * 104], d = [x * 96, 146, z * 86]; p.hose('rubber#23282d', [[x * 60, Y1 - 6, -Z + 20], [x * 178, 280, z > 0 ? 40 : -120], [x * 168, 230, z * 118], e], 7, { ribs: true }); p.pipe('steel', [e, d], 9, { raw: true }); p.pipe('glass#dff', [d, [d[0] - x * 4, d[1] - 6, d[2] - z * 4]], 7.4, { raw: true }); } });
        K.part('lab.stage', { ...o, pin: [120, -4, 84] }, p => { p.box('black', [286, 10, 214], [0, -5.4, 0], { r: 4 }); p.box('foam#1b1f23', [268, 1.2, 196], [0, -.2, 0], { r: .4 }); for (let i = -6; i <= 6; i++) p.box('paint#4d5a66', [.5, .3, 190], [i * 20, .5, 0], { r: 0 }); for (let i = -4; i <= 4; i++) p.box('paint#4d5a66', [262, .3, .5], [0, .5, i * 20], { r: 0 }); p.cyl('steel', 11, 82, [0, -51, 0]); for (let i = 0; i < 12; i++) p.torus('steel', 11, 1.4, [0, -22 - i * 5.4, 0]); for (const x of [-104, 104]) p.cyl('chrome', 7, 82, [x, -51, -70]); });
        K.part('lab.nose', { ...o, pin: [-70, 16, 0] }, p => { p.box('acrylic#cfe6f4', [30, 30, 168], [-79, 15, 0], { r: 4 }); for (const z of [-54, 0, 54]) { p.lathe('acrylic#e6f3fb', [[5, 0], [6, 10], [10, 20], [11.4, 20], [7.4, 9], [6.4, 0]], [-64, 9, z], { ax: 'x', seg: 28 }); } p.hose('pvc#d9e7ef', [[-79, 14, -84], [-86, 30, -120], [-150, 10, -Z + 6]], 5); });
        K.part('lab.mouse', { ...o, pin: [24, 24, 10], look: [.3, .5, 1] }, p => { p.obj(mouse()); });
        K.part('lab.lump', { ...o, pin: src(), look: [.2, .5, 1] }, p => { const q = src(); p.ball('silicone#c8543f', 2.1, q); p.ball('silicone#b8432f', 1.5, [q[0] + 1.5, q[1] - .4, q[2] + .9]); p.ball('silicone#d0634a', 1.3, [q[0] - 1.3, q[1] + .5, q[2] - 1]); });
      }
      const D = () => L.DYE[S.dye], reading = { R: null };
      const INFO = {
        'lab.case': { n: 'Dark box', w: 'Light-tight steel box, black inside. The mouse gives off less light than the glow of a watch dial, so a single leaking screw hole would spoil the picture.' }, 'lab.door': { n: 'Door', w: 'Double seal round the edge. The camera cannot be opened to the light: a switch closes its shutter first.' }, 'lab.cam': { n: 'Cooled camera', w: 'Silicon chip with large pixels, held at −90 °C. At room temperature its own warmth would free electrons that look just like light.', d: [['Dark signal', 'about one electron per pixel in an hour']] }, 'lab.lens': { n: 'Lens', w: 'Very wide opening (f/0.95). It still collects only a few photons of every ten thousand that leave the skin.' },
        'lab.wheel': () => ({ n: 'Filter wheel', w: 'Coloured glass in front of the lens. For fluorescence it holds back the light of the lamp and lets only the dye through. For luciferase the opening is free.', d: [['Now in place', D().bio ? 'open' : `passes ${D().em} nm`]] }), 'lab.lamp': () => ({ n: 'Light guides', w: 'Bundles of glass fibre from the lamp behind the box. Used for fluorescence only.', d: [['Colour of the lamp', D().ex ? D().ex + ' nm' : 'off: these cells need no lamp']] }), 'lab.stage': { n: 'Warm stage', w: 'Kept at 37 °C, because an anaesthetised mouse cools down within minutes, and cold cells shine less. It rides up and down to change the field of view.' }, 'lab.nose': { n: 'Nose cone', w: 'Isoflurane in oxygen. The reaction of luciferase needs oxygen as well.' },
        'lab.mouse': { n: 'Mouse', w: 'A hairless strain. Fur scatters light, and food with green plants makes the gut glow red.' }, 'lab.lump': () => ({ n: 'Tumour', w: D().note, d: [['Depth under the back', fmt(S.depth, 1) + ' mm'], ['Light given off at', D().em + ' nm']] }),
      };
      // photons on their way out: each step and each loss as the tissue demands
      const NP = 34, SEG = 9000, wp = new Float32Array(SEG * 6), wc = new Float32Array(SEG * 6), wg = new T3.BufferGeometry(); wg.setAttribute('position', new T3.BufferAttribute(wp, 3)); wg.setAttribute('color', new T3.BufferAttribute(wc, 3)); const paths = [], lines = new T3.LineSegments(wg, new T3.LineBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: T3.AdditiveBlending })); lines.frustumCulled = false; lines.renderOrder = 9; const tally = { out: 0, lost: 0 };
      const inside = (x, y, z) => { const [w, q] = L.shape(x); return w > 0 && y > .25 && (z / w) ** 2 + ((y - .46 * q) / (.54 * q)) ** 2 < 1; };
      function walk() { const t = L.tissue(D().em), p = [src()], g = () => 2 * rnd() - 1; let [x, y, z] = p[0], out = false; for (let i = 0; i < 260; i++) { const s = -Math.log(1 - rnd()) / t.mus, a = g(), f = TAU * rnd(), q = Math.sqrt(1 - a * a), d = [q * Math.cos(f), a, q * Math.sin(f)], n = [x + d[0] * s, y + d[1] * s, z + d[2] * s]; if (!inside(...n)) { let u = 0, v = 1; for (let k = 0; k < 12; k++) { const m = (u + v) / 2; if (inside(x + d[0] * s * m, y + d[1] * s * m, z + d[2] * s * m)) u = m; else v = m; } p.push([x + d[0] * s * u, y + d[1] * s * u, z + d[2] * s * u]); const up = Math.abs(d[1]) * (n[1] < .3 ? -1 : 1); p.push([x + d[0] * (s + 46), Math.max(.6, y + up * (s + 46)), z + d[2] * (s + 46)]); out = n[1] > .3; break; } [x, y, z] = n; p.push(n); if (rnd() < t.mua / (t.mua + t.mus)) break; } return { p, out, i: 0, fade: 1, done: false }; }
      function photons(dt) {
        const go = S.play && !App.still.matches; if (!go && paths.length) return 0; if (paths.length < NP && rnd() < (go ? dt * 16 : 1)) paths.push(walk()); const c0 = new T3.Color(COL[S.dye]).convertSRGBToLinear(); let n = 0; const speed = S.near ? 26 : 60;
        for (let k = paths.length - 1; k >= 0; k--) { const q = paths[k]; q.i += dt * speed; const e = q.p.length - 1; if (q.i >= e && !q.done) { q.done = true; tally[q.out ? 'out' : 'lost']++; } if (q.done) q.fade -= dt * .9; if (q.fade <= 0) { paths.splice(k, 1); continue; } const m = Math.min(e, q.i), a = m | 0; for (let i = 0; i < e && i <= a && n < SEG; i++) { const A = q.p[i], B = q.p[i + 1], u = i < a ? 1 : m - a, f = (q.done ? q.fade : 1) * (.24 + .76 * Math.exp(-(m - i) / 9)) * (q.done && !q.out ? .5 : 1); for (let j = 0; j < 3; j++) { wp[n * 6 + j] = A[j]; wp[n * 6 + 3 + j] = A[j] + (B[j] - A[j]) * u; } wc[n * 6] = wc[n * 6 + 3] = c0.r * f; wc[n * 6 + 1] = wc[n * 6 + 4] = c0.g * f; wc[n * 6 + 2] = wc[n * 6 + 5] = c0.b * f; n++; } }
        wg.setDrawRange(0, n * 2); wg.attributes.position.needsUpdate = wg.attributes.color.needsUpdate = true; return 1;
      }
      let halo1 = null, cones = null, skinM = null; const soft = (color, size) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), k = g.createRadialGradient(64, 64, 1, 64, 64, 64); k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(.3, 'rgba(255,255,255,.42)'); k.addColorStop(.65, 'rgba(255,255,255,.1)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); const m = new T3.Sprite(new T3.SpriteMaterial({ map: new T3.CanvasTexture(cv), color, transparent: true, depthTest: false, depthWrite: false, blending: T3.AdditiveBlending })); m.scale.set(size, size, 1); m.renderOrder = 8; return m; };
      function scGlow() {
        const sc = c.machine('a', { parts: {}, frames: { wheel: { at: [72, Y1 - 78, 0], axis: 'y' } }, extra: box, floor: Y0 - 44, cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 300 }, light: [-.4, 1.1, 1.4], view: { dir: [.34, .22, 1], fill: 1.02, list: ['lab.case', 'lab.cam'] }, names: false, hint: 'Click a part. Drag to turn', info: INFO, tick: (t, dt) => is('glow') && ready ? photons(Math.min(.05, dt)) : 0 }); if (!sc.ok) return sc;
        halo1 = soft(COL[S.dye], 60); cones = []; for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const g = new T3.CylinderGeometry(6, 62, 172, 30, 1, true); g.translate(0, -86, 0); const m = new T3.Mesh(g, App.beam('#4f8dff', .05)); m.position.set(x * 94, 142, z * 84); m.quaternion.setFromUnitVectors(new T3.Vector3(0, -1, 0), new T3.Vector3(X0 - x * 94, -132, -z * 84).normalize()); m.renderOrder = 7; cones.push(m); } sc.add(halo1, lines, ...cones); return sc;
      }
      function glow3() {
        const sc = view.glow; if (!sc || !sc.ok) return; sc.again('lab', ['lump']); sc.fresh(); paths.length = 0; const i = FILT.indexOf(D().bio ? 'luc' : S.filter ? S.dye : 'luc'); sc.B.turn('wheel', 180 + i * 72); const q = src(), R = reading.R; halo1.position.set(q[0], q[1] + 1, q[2]); halo1.material.color.set(COL[S.dye]); const wide = clamp(14 + S.depth * 5, 16, 90); halo1.scale.set(wide, wide, 1); halo1.material.opacity = R ? clamp(.25 + .16 * Math.log10(1 + R.top), .16, .95) : .6; if (skinM) skinM.opacity = S.near ? .36 : .62; cones.forEach(m => { m.visible = !D().bio && !S.near; if (LAMP[S.dye]) m.material.color.set(LAMP[S.dye]); }); sc.invalidate();
      }
      function aim(ms = 800) { const sc = view.glow; if (!sc || !sc.ok) return; if (S.near) sc.look([34, 58, 84], [6, 14, 0], ms); else sc.B.home(ms); if (skinM) skinM.opacity = S.near ? .36 : .62; cones.forEach(m => { m.visible = !D().bio && !S.near; }); sc.B.set({ hide: new Set(S.near ? ['lab.door'] : []) }); }
      function showGlow() {
        const o = { dye: S.dye, depth: S.depth, x: X0, y: 0, cells: S.cells, dose: S.dose, secs: S.secs, filter: S.filter, seed: 4 }, R = reading.R = L.box(o), n = R.n, a = IL.blur2(R.counts, n, n, 1), hot = Math.max(R.top * .9, R.back + 5 * R.noise / 2), lo = Math.min(R.back + 1.6 * R.noise / 2, hot * .5), rgba = new Uint8ClampedArray(n * n * 4); for (let k = 0; k < n * n; k++) { const v = (a[k] - lo) / (hot - lo); if (v < .06) continue; const m = Math.min(255, 40 + v * 215) * 3 | 0, e = m - m % 3; rgba[k * 4] = MAPS.hot[e]; rgba[k * 4 + 1] = MAPS.hot[e + 1]; rgba[k * 4 + 2] = MAPS.hot[e + 2]; rgba[k * 4 + 3] = Math.min(235, 70 + v * 300); }
        film.set({ a: R.photo, w: n, h: n, mm: R.px, wc: .5, ww: 1, key: 'glow', win: false, over: { a: rgba }, crop: .62, fmt: (v, x, y, i, j) => fmt(Math.max(0, a[j * n + i])) + ' photons' }); const good = R.seen > 3 && R.over > .05; film.caption('What the camera sees', good ? `${D().bio ? fmt(S.secs) + ' s of light' : 'after ' + sig(S.secs, 2) + ' s'}, brightest ${sig(R.top, 2)} photons a pixel` : 'nothing but noise: the scale was stretched'); film.corner('tl', '').marks([{ ring: [n / 2 + X0 / R.px - .5, n / 2 - .5, 2.4 / R.px, 2.4 / R.px], exact: true, thin: true }]);
      }
      // ---------- sound made by light ----------
      let ringG = null, flashQ = null, beamF = null, ft = 0; const RS = 56, NV = L.VES.length;
      function bed(K) {
        const o = { sys: 'lab', cut: false }; K.part('lab.skin', { ...o, pin: [-14, -.6, 0] }, p => { p.box('silicone#e9c2a4', [36, 1.5, 17], [0, -.75, -8.6], { r: .15 }); p.box('foam#e6c677', [36, 2.4, 16.9], [0, -2.7, -8.6], { r: .1 }); p.box('silicone#8d3d2f', [36, 20.1, 16.8], [0, -13.95, -8.6], { r: .1 }); });
        K.part('lab.mass', { ...o, pin: [3.4, -9.4, .4] }, p => p.in([.4, -9.8, -1.6], null, () => p.lathe('silicone#d8b7a6', [[0, -3.6], [2.8, -2.9], [4.4, -1], [4.5, .8], [3.2, 2.6], [0, 3.3]], null, { seg: 40, ax: 'z' })));
        K.part('lab.vess', { ...o, pin: [-9, -4, 9] }, p => { for (const [x, z, r, s] of L.VES) p.cyl('silicone' + VCOL(s), r, s > .55 ? 23 : 5.4, [x, -z, s > .55 ? -5 : 0], { ax: 'z', seg: 26, b: r * .2 }); });
        K.part('lab.fibre', { ...o, pin: [16, 8, 13] }, p => { for (const s of [-1, 1]) p.in([0, 5.6, s * 13.6], [s * 34, 0, 0], () => { p.box('anod#30363d', [40, 11, 5.4], [0, 4, 0], { r: 1.2 }); p.box('glass#ffe7d6', [36, .8, 3.4], [0, -1.7, 0], { r: .2 }); for (let i = 0; i < 9; i++) p.pipe('rubber#2b3036', [[-16 + i * 4, 9, 0], [-13 + i * 3.4, 26, s * 5], [-6 + i * 1.6, 44, s * 9]], 1.5); }); });
      }
      function scFlash() {
        const sc = c.machine('a', { parts: { usprobe: { rot: [180, 0, 90], skip: ['cpins', 'cboard', 'clock', 'ccover', 'cable'], set: { kind: 'linear' } } }, extra: bed, floor: null, light: [-.5, 1.1, 1.2], view: { dir: [.26, .2, 1], fill: .86, list: ['lab.skin', 'lab.vess'] }, names: ['lab.fibre', 'lab.vess', 'lab.mass'], hint: 'Click a part. Drag to turn', tick: (t, dt) => is('flash') && ready ? bang(Math.min(.05, dt)) : 0,
          info: { usprobe: { d: null }, 'lab.skin': { n: 'Skin, fat, muscle', w: 'Cut open along the plane of the picture. Light spreads in all directions here, so it cannot be focused. The sound can.' }, 'lab.mass': { n: 'Tumour', w: 'Its own vessels are thin, crooked and short of oxygen.' }, 'lab.vess': () => ({ n: 'Vessels', w: 'Haemoglobin is the brightest thing in this picture. Nothing has been injected.', d: [['Arteries', '97 % oxygen'], ['Veins', '70 %'], ['In the tumour', '30 to 55 %']] }), 'lab.fibre': () => ({ n: 'Light guides', w: 'Fibres from a pulsed laser, on both sides of the probe. A flash lasts 5 to 10 billionths of a second: the vessel must be heated before it has time to swell.', d: [['Colour', fmt(S.nm) + ' nm'], ['Limit for the skin', '20 to 100 mJ/cm² a flash, by colour']] }) } }); if (!sc.ok) return sc;
        const pos = new Float32Array(NV * RS * 6), col = new Float32Array(NV * RS * 6), g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3)); g.setAttribute('color', new T3.BufferAttribute(col, 3)); ringG = { pos, col, g }; const m = new T3.LineSegments(g, new T3.LineBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: T3.AdditiveBlending })); m.frustumCulled = false; m.renderOrder = 9; flashQ = soft('#ff5230', 46); flashQ.position.set(0, -3, 1); beamF = [-1, 1].map(s => { const q = new T3.Mesh(new T3.BoxGeometry(34, .2, 13), App.beam('#ff3a22', .16)); q.position.set(0, 2.2, s * 7); q.rotation.x = s * .62; q.renderOrder = 8; return q; }); sc.add(m, flashQ, ...beamF); return sc;
      }
      const tint = nm => '#' + new T3.Color().setRGB(1, clamp((720 - nm) / 300, .04, .4), clamp((nm - 760) / 700, .03, .3)).getHexString();
      function bang(dt) {
        const run = S.play && !App.still.matches; if (run) { ft += dt; if (ft > 3.1) ft = 0; } else ft = 1.2; const fl = ft < .34 ? 1 - ft / .34 : 0, r = Math.max(0, ft - .2) * 8.4, { pos, col, g } = ringG; let n = 0; flashQ.material.opacity = .85 * fl; beamF.forEach(q => { q.visible = fl > 0; q.material.opacity = .5 * fl; });
        for (const [x, z, , s] of L.VES) { const k = clamp(L.thump(S.nm, s, z) / 5200, .1, 1) * clamp(1.5 - r / 22, 0, 1), c0 = [s > .8 ? 1 : .5, .55, s > .8 ? .35 : 1]; for (let i = 0; i < RS; i++) { const a = TAU * i / RS, b = TAU * (i + 1) / RS, A = [x + r * Math.cos(a), -z + r * Math.sin(a)], B = [x + r * Math.cos(b), -z + r * Math.sin(b)]; if (r < .2 || A[1] > 0 || B[1] > 0 || Math.abs(A[0]) > 18 || Math.abs(B[0]) > 18 || A[1] < -24) continue; for (const [q, P] of [[0, A], [3, B]]) { pos[n * 6 + q] = P[0]; pos[n * 6 + q + 1] = P[1]; pos[n * 6 + q + 2] = .5; for (let j = 0; j < 3; j++) col[n * 6 + q + j] = c0[j] * k; } n++; } }
        g.setDrawRange(0, n * 2); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; return run ? 1 : 0;
      }
      let F = null; function showFlash() {
        F = L.flash({ nm: S.nm, shots: S.shots, fix: S.fix, seed: 5 }); const o = { w: F.w, h: F.h, mm: F.px, win: false }, P = q => [(q[0] + 16) / F.px, q[1] / F.px], mk = [{ ring: [...P([.2, 9.8]), 5 / F.px, 3.6 / F.px], thin: true, exact: true, text: 'tumour', at: P([-2.6, 14.8]) }, { text: 'artery', at: P([-13.8, 7.2]) }]; if (S.pic === 'p') { film.set({ ...o, a: F.p, wc: 1500, ww: 3000, map: 'hot', key: 'pa', unit: 'Pa' }); film.caption('Sound made by light', `one colour, ${fmt(S.nm)} nm, ${fmt(S.shots)} flash${S.shots > 1 ? 'es' : ''}`); } else { const rgba = new Uint8ClampedArray(F.w * F.h * 4), cc = new T3.Color(), G = Array.from({ length: 101 }, (_, i) => { cc.set(VCOL(i / 100)); return [cc.r * 255, cc.g * 255, cc.b * 255].map(v => Math.min(255, v * 1.25 + 12)); }); for (let k = 0; k < F.sat.length; k++) if (F.sat[k] === F.sat[k]) { const q = G[clamp(Math.round(F.sat[k]), 0, 100)]; rgba.set([q[0], q[1], q[2], 255], k * 4); } film.set({ ...o, a: F.p, wc: 2600, ww: 5200, key: 'sat', over: { a: rgba }, fmt: (v, x, y, i, j) => F.sat[j * F.w + i] === F.sat[j * F.w + i] ? fmt(F.sat[j * F.w + i]) + ' % oxygen' : '' }); film.caption('Oxygen: blue 30 %, red 100 %', S.fix ? 'from 760 and 850 nm, corrected for depth' : 'from 760 and 850 nm, taken at face value'); } film.corner('tl', '').marks(mk); if (view.flash && view.flash.ok) { const k = tint(S.nm); flashQ.material.color.set(k); beamF.forEach(q => q.material.color.set(k)); view.flash.invalidate(); }
      }
      // ---------- bubbles with an address ----------
      const VR = 13, VL = 78, NB = 130, NC = 34, BB = Array.from({ length: NB }, () => null), RC = Array.from({ length: NC }, () => ({ x: (rnd() - .5) * VL, r: Math.sqrt(rnd()) * .62, a: rnd() * TAU, w: rnd() * 6 })); let bubM = null, rbcM = null, boom = 0, M4 = new T3.Object3D(), CC = new T3.Color(), pins = [];
      const fresh = x => ({ x: x === undefined ? -VL / 2 - rnd() * 10 : x, r: Math.sqrt(rnd()) * .94, a: rnd() * TAU, on: false, w: rnd() * 6, k: 0 }), rec = () => S.addr === 'yes' ? 1 : S.addr === 'treated' ? .3 : .03;
      function scStick() {
        const sc = c.scene('a', { eye: [6, -58, 46], at: [0, 0, -3], up: [0, 0, 1], min: 20, max: 160, fov: 34, hint: 'A capillary of a tumour, cut open', tick: (t, dt) => is('stick') && ready && float(Math.min(.05, dt)) }); const cells = [], stalk = [], head = [];
        for (let i = 0; i < 13; i++) for (let j = 0; j < 9; j++) { const a = Math.PI * (1.02 + .96 * (j + (i % 2) * .5) / 8.6), x = -VL / 2 + 3 + i * 6; if (a > TAU + .02) continue; cells.push([x + (rnd() - .5), Math.cos(a) * (VR + .7), Math.sin(a) * (VR + .7), a + Math.PI / 2, 0, 0]); for (let k = 0; k < 2; k++) { const b = a + (rnd() - .5) * .3, y = x + (rnd() - .5) * 5; pins.push([y, b]); stalk.push([y, Math.cos(b) * (VR - .7), Math.sin(b) * (VR - .7), b - Math.PI / 2, 0, 0]); head.push([y, Math.cos(b) * (VR - 1.5), Math.sin(b) * (VR - 1.5)]); } }
        const cg = new T3.SphereGeometry(1, 20, 14); cg.scale(4.3, 3.1, .9); const ng = new T3.SphereGeometry(1, 14, 10); ng.scale(1.5, 1, .55); const cellM = App.models.instanced(cg, new T3.MeshStandardMaterial({ color: '#5a2333', roughness: .9 }), cells), nuc = App.models.instanced(ng, new T3.MeshStandardMaterial({ color: '#1a0f3d', roughness: .85 }), cells.map(q => { const s = (VR + .1) / (VR + .7); return [q[0], q[1] * s, q[2] * s, q[3], 0, 0]; })); const tube = new T3.Mesh(new T3.CylinderGeometry(VR + 1.9, VR + 1.9, VL, 60, 1, true, Math.PI / 2, Math.PI), new T3.MeshStandardMaterial({ color: '#2e0f19', roughness: 1, side: T3.DoubleSide })), back = tube; tube.rotation.z = -Math.PI / 2;
        sc.pinM = [App.models.instanced(new T3.CylinderGeometry(.12, .16, 1.5, 8).rotateX(Math.PI / 2), new T3.MeshStandardMaterial({ color: '#2c5c16', roughness: .7 }), stalk), App.models.instanced(new T3.TorusGeometry(.42, .15, 8, 14, Math.PI * 1.35), new T3.MeshStandardMaterial({ color: '#4c8f1f', roughness: .6 }), head)]; const pr = [[0, -.32], [1.2, -.62], [2.6, -1.05], [3.5, -.9], [3.9, 0], [3.5, .9], [2.6, 1.05], [1.2, .62], [0, .32]];
        rbcM = App.models.instanced(new T3.LatheGeometry(pr.map(p => new T3.Vector2(p[0], p[1])), 30), new T3.MeshStandardMaterial({ color: '#5a0606', roughness: .6, side: T3.DoubleSide }), RC.map(() => [0, 0, 0])); bubM = App.models.instanced(new T3.SphereGeometry(1.15, 22, 16), new T3.MeshStandardMaterial({ color: '#ffffff', roughness: .35 }), BB.map(() => [0, 0, 0])); for (let i = 0; i < NB; i++) bubM.setColorAt(i, CC.setRGB(1, 1, 1)); for (let i = 0; i < NB; i++) BB[i] = fresh((rnd() - .5) * VL); sc.add(back, cellM, nuc, ...sc.pinM, rbcM, bubM); sc.tag('Bubble that holds on', () => { const b = S.addr === 'no' ? null : BB.find(q => q && q.on && Math.abs(q.x) < 24); return b ? [b.x, Math.cos(b.a) * (VR - 2.6), Math.sin(b.a) * (VR - 2.6) + 3] : null; }); return sc;
      }
      function float(dt) {
        const run = S.play && !App.still.matches; if (!run && float.once) return false; float.once = true; if (!run) dt = 2; const v0 = 17 * S.shear, q0 = curves(), at_ = clamp(Math.round(S.t), 0, 600), want = Math.round(6 + 84 * q0.free[at_][1]), hold = Math.round(190 * q0.held[at_][1]); let held = 0; for (const b of BB) if (b.on) held++; for (let i = 0; i < NB && held !== hold; i++) { const b = BB[(i * 37 + 11) % NB]; if (held < hold && !b.on && (!float.set || rnd() < .02)) { const q = pins[(rnd() * pins.length * (S.addr === 'treated' ? .3 : 1)) | 0]; Object.assign(b, { on: true, x: q[0], a: q[1], r: (VR - 2.7) / VR }); held++; } else if (held > hold && b.on && (!float.set || rnd() < .05)) { b.on = false; b.r = .8; held--; } } float.set = true; if (boom > 0) boom = Math.max(0, boom - dt * 1.6); let n = 0;
        for (let i = 0; i < NB; i++) { let b = BB[i]; if (b.on) { if (rnd() < dt * .03 * S.shear) { b.on = false; b.r = .8; } } else { b.x += v0 * (1.08 - b.r * b.r) * dt; b.r = clamp(b.r + (rnd() - .5) * dt * 1.1, 0, .92); b.a += (rnd() - .5) * dt * .5; if (b.r > .8 && Math.sin(b.a) < .1 && held < hold * 1.2 && rnd() < dt * 1.3 * rec() / (1 + .7 * S.shear)) { const p = pins[(rnd() * pins.length) | 0], q = pins.reduce((m, k) => Math.abs(k[0] - b.x) + 12 * Math.abs(Math.sin((k[1] - b.a) / 2)) < Math.abs(m[0] - b.x) + 12 * Math.abs(Math.sin((m[1] - b.a) / 2)) ? k : m, p); if (Math.abs(q[0] - b.x) < 4) { b.on = true; b.x = q[0]; b.a = q[1]; b.r = (VR - 2.7) / VR; } } if (b.x > VL / 2 + 4) { b = BB[i] = fresh(); } }
          const show = b.on || i < want, s = show ? boom > .5 ? 1 + 5 * (1 - boom) : boom > 0 ? 0 : 1 : 0; if (s && b.x > -VL / 2) n++; M4.position.set(b.x, Math.cos(b.a) * b.r * VR, Math.sin(b.a) * b.r * VR); M4.rotation.set(0, 0, 0); M4.scale.setScalar(b.x < -VL / 2 ? 1e-4 : Math.max(1e-4, s)); M4.updateMatrix(); bubM.setMatrixAt(i, M4.matrix); bubM.setColorAt(i, b.on ? CC.setRGB(.95, .2, 0) : CC.setRGB(.2, .42, .85)); if (boom > 0 && boom < .06) { BB[i] = fresh(-VL / 2 - rnd() * VL); } }
        RC.forEach((q, i) => { q.x += v0 * .8 * (1.05 - q.r * q.r) * dt; if (q.x > VL / 2 + 4) q.x -= VL + 8; q.w += dt * .7; M4.position.set(q.x, Math.cos(q.a) * q.r * VR, Math.sin(q.a) * q.r * VR); M4.rotation.set(q.w, q.a, q.w * .6); M4.scale.setScalar(1); M4.updateMatrix(); rbcM.setMatrixAt(i, M4.matrix); }); bubM.instanceMatrix.needsUpdate = bubM.instanceColor.needsUpdate = rbcM.instanceMatrix.needsUpdate = true; return true;
      }
      const curves = () => L.stick({ rec: rec(), shear: S.shear }); let field = null;
      function showStick() {
        const C = curves(), i = clamp(Math.round(S.t), 0, 600), f = C.free[i][1], b = C.held[i][1], n = 200; if (!field) { const g = IL.gaussian(IL.rng(12)), m = () => IL.blur2(Float32Array.from({ length: n * n }, g), n, n, 1.7), a = m(), q = m(), w = IL.blur2(Float32Array.from({ length: n * n }, IL.rng(3)), n, n, 6); field = { s: a.map((v, k) => Math.hypot(v, q[k]) * 4.8), w: w.map(v => clamp((v - .5) * 9 + .55, 0, 1.4)) }; }
        const im = new Float32Array(n * n), rgba = new Uint8ClampedArray(n * n * 4); for (let j = 0, k = 0; j < n; j++) for (let x = 0; x < n; x++, k++) { const q = Math.hypot((x - 100) / 56, (j - 104) / 47) * (1 + .06 * Math.sin(5 * Math.atan2(j - 104, x - 100))), inn = q < 1, s = field.s[k]; im[k] = (inn ? .15 : .3) * s; const v = ((inn ? 1 : .32) * f * field.w[k] + (inn ? 1 : .05) * b * field.w[k] * 1.1) * (.35 + .65 * s); if (v < .03) continue; const e = (clamp(.22 + v * 1.25, 0, 1) * 255 | 0) * 3; rgba[k * 4] = MAPS.hot[e]; rgba[k * 4 + 1] = MAPS.hot[e + 1]; rgba[k * 4 + 2] = MAPS.hot[e + 2]; rgba[k * 4 + 3] = clamp(v * 900, 0, 240); }
        film.set({ a: im, w: n, h: n, mm: .16, wc: .5, ww: 1, key: 'st', win: false, over: { a: rgba }, fmt: () => '' }); film.caption('Tumour, contrast in colour', i < 8 ? 'bubbles arrive' : i < 480 ? `${fmt(i / 60, 1)} min: ${b > 2 * f ? 'mostly bubbles that hold on' : f > 2 * b ? 'mostly bubbles in the blood' : 'both'}` : 'after the loud pulse: only what flows in'); film.corner('tl', '').marks([{ ring: [100, 104, 58, 49], thin: true, exact: true }]); reading.st = { f, b };
      }
      // ---------- loaded spins ----------
      const NX = 12, NY = 12, NZ = 6, NS = NX * NY * NZ; let arrow = null, order = null; const spin = Array.from({ length: NS }, () => ({ u: rnd(), now: 0, p: rnd() * TAU })), P0 = .4;
      const load = t => P0 * Math.exp(-S.wait / 60) * Math.exp(-t / 30) * Math.pow(Math.cos(S.fa * Math.PI / 180), Math.floor(t / 3));
      function scSpin() {
        const sc = c.scene('a', { eye: [11, -27, 9], at: [0, 0, 0], up: [0, 0, 1], min: 10, max: 70, fov: 32, hint: 'Each arrow stands for the spins of one carbon-13', tick: (t, dt) => is('spin') && ready && flip(Math.min(.05, dt)) }), shaft = new T3.CylinderGeometry(.055, .055, .62, 8), tip = new T3.ConeGeometry(.16, .34, 12); shaft.translate(0, -.1, 0); tip.translate(0, .36, 0); const pos = [], nor = [], idx = []; let off = 0; for (const g of [shaft, tip]) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); idx.push(...Array.from(g.index.array, v => v + off)); off += g.attributes.position.count; } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.rotateX(Math.PI / 2);
        arrow = App.models.instanced(g, new T3.MeshStandardMaterial({ color: '#ffffff', roughness: .5 }), spin.map(() => [0, 0, 0])); for (let i = 0; i < NS; i++) arrow.setColorAt(i, CC.setRGB(1, 1, 1)); sc.add(arrow); sc.big = Sh.arrow(new T3.MeshBasicMaterial({ color: 0xffe14d, toneMapped: false }), .22); sc.add(sc.big); sc.lab = sc.tag('', () => [8.6, 0, 3.4]); return sc;
      }
      function flip(dt) {
        const sc = view.spin, p = load(S.t), up = (1 + p) / 2, k = App.still.matches || flip.first ? 1 : Math.min(1, dt * 4); flip.first = false; let live = 0; for (let i = 0; i < NS; i++) { const q = spin[i], goal = q.u < up ? 1 : -1, d = goal - q.now; if (Math.abs(d) > .01) live = 1; q.now += d * k; if (S.play && !App.still.matches) { q.p += dt * 1.7; live = 1; } const x = (i % NX - (NX - 1) / 2) * 1.12, y = ((i / NX | 0) % NY - (NY - 1) / 2) * 1.12, z = ((i / NX / NY | 0) - (NZ - 1) / 2) * 1.5; M4.position.set(x, y, z); M4.rotation.set(Math.acos(clamp(q.now, -1, 1)) + .17 * Math.cos(q.p), .17 * Math.sin(q.p), 0); M4.scale.setScalar(1); M4.updateMatrix(); arrow.setMatrixAt(i, M4.matrix); const u = (q.now + 1) / 2; arrow.setColorAt(i, CC.setRGB(.05 + .95 * u, .2 + .24 * u, .85 - .8 * u)); }
        arrow.instanceMatrix.needsUpdate = arrow.instanceColor.needsUpdate = true; sc.big.to([8.6, 0, -2.4], [8.6, 0, -2.4 + .3 + 13 * p]); sc.lab.text = p > .001 ? `${sig(100 * p, 2)} % more up than down` : 'almost even'; return !!live;
      }
      const TIS = () => ({ tum: S.kpl, brain: .012 }), run = kpl => L.carbon({ kpl, T1: 30, fa: S.fa, every: 3, wait: S.wait, end: 90 }); let Q = null, MR = null;
      const goMR = c.live(async (draft, stale) => { if (draft || !(is('spin') || is('swap'))) return; const f = 230, key = S.sw === 'str' && is('swap') ? ['infarct'] : ['tumour'], zz = key[0] === 'infarct' ? 1672 : 1688, r = await App.sim.once('opt' + key[0], () => c.run('jobs.quick', { g: App.sim.mrGrid({ plane: 'ax', at: zz, fov: f, cx: 0, cy: -4 }), opts: { findings: key, region: 'head' }, kinds: ['mr'], mr: { ...App.MRP.flair, B0: 3, flow: 'void' }, sd: 0 })); if (stale()) return; MR = { a: r.mr, key: key[0], f, z: zz }; pictures(); c.touch(); });
      /** Which tissue lies at a place of the slice: 0 air and skull, 1 brain, 2 the finding. */
      const where = (x, y) => { const r = Math.hypot(x / 63, (y - 2) / 82); if (r > 1) return 0; if (MR.key === 'tumour') return Math.hypot((x + 34) / 16, (y - 34) / 16) < 1 ? 2 : 1; return Math.hypot((x + 44) / 17, (y - 6) / 21) < 1 ? 2 : 1; };
      function pictures() {
        if (!MR) { film.blank('One moment'); return; } const U = 256, f = MR.f, rgba = new Uint8ClampedArray(U * U * 4), N = 24, g = new Float32Array(N * N), rn = IL.gaussian(IL.rng(7)); let title, sub, map, lo, hi; if (is('spin')) { const T = run(S.kpl), B = run(.012), k = clamp(Math.round(S.t / 3), 0, T.p.length - 1), v = q => S.map === 'pyr' ? q.p[k][1] : S.map === 'lac' ? q.l[k][1] : clamp(q.ratio, 0, 3), tv = v(T), bv = v(B) * (S.map === 'rat' ? 1 : .55), nz = S.map === 'rat' ? .03 : .0011; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (const a of [-.25, .25]) for (const b of [-.25, .25]) { const w = where((i + .5 + a) / N * f - f / 2, (j + .5 + b) / N * f - f / 2 - 4); s += (w === 2 ? tv : w ? bv : 0) / 4; } g[j * N + i] = s + nz * rn(); } map = 'hot'; lo = 0; hi = S.map === 'pyr' ? Math.max(T.top, 1e-4) : S.map === 'lac' ? Math.max(...T.l.map(q => q[1]), .004) : 2; title = { pyr: 'Pyruvate', lac: 'Lactate', rat: 'Lactate over pyruvate' }[S.map]; sub = S.map === 'rat' ? 'all pictures added, one number per pixel' : `${fmt(S.t)} s after the injection, 9.6 mm pixels`; }
        else { const A = apt(), I = L.zspec({ amide: 1, ph: 7, b1: S.b1, B0: S.B0 }).apt; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const w = where((i + .5) / N * f - f / 2, (j + .5) / N * f - f / 2 - 4); g[j * N + i] = w === 2 ? A : w ? I : NaN; } map = 'diff'; lo = -5; hi = 5; title = 'Saturation map'; sub = 'difference between the two sides of water'; }
        const fine = Float32Array.from(g, v => v === v ? v : 0); for (let j = 0, p = 0; j < U; j++) for (let i = 0; i < U; i++, p++) { const x = (i + .5) / U * f - f / 2, y = (j + .5) / U * f - f / 2 - 4; if (!where(x, y)) continue; const v = IL.bilinear(fine, N, N, (i + .5) / U * N - .5, (j + .5) / U * N - .5), u = clamp((v - lo) / (hi - lo), 0, 1), e = (u * 255 | 0) * 3; rgba[p * 4] = MAPS[map][e]; rgba[p * 4 + 1] = MAPS[map][e + 1]; rgba[p * 4 + 2] = MAPS[map][e + 2]; rgba[p * 4 + 3] = is('spin') ? Math.min(210, u * 420) : 165; }
        const ww = IL.quantile(MR.a, .985, 3) * 1.1; film.set({ a: MR.a, w: U, h: U, mm: f / U, wc: ww / 2, ww, key: 'mr' + MR.key, win: false, over: { a: rgba }, crop: .86, fmt: () => '' }); film.caption(title, sub); film.corner('tl', 'R'); const c0 = MR.key === 'tumour' ? [-34, 34, 18, 18] : [-44, 6, 19, 23]; film.marks([{ ring: [(c0[0] + f / 2) / f * U, (c0[1] + 4 + f / 2) / f * U, c0[2] / f * U, c0[3] / f * U], thin: true, exact: true, text: MR.key === 'tumour' ? 'tumour' : 'infarct' }]);
      }
      // ---------- protons that swap places ----------
      const SWAP = { tum: { amide: 1.7, ph: 7.1, noe: .35, n: 'Tumour' }, str: { amide: 1, ph: 6.5, noe: 1, n: 'Fresh infarct' }, ok: { amide: 1, ph: 7, noe: 1, n: 'Healthy brain' } }, zs = () => L.zspec({ ...SWAP[S.sw], b1: S.b1, B0: S.B0 }), apt = () => zs().apt, WT = Array.from({ length: 170 }, () => ({ x: rnd(), y: rnd(), vx: 0, vy: 0, d: 0 })), AM = Array.from({ length: 13 }, (_, i) => ({ i, off: 0, w: rnd() })); let lt = 0;
      function paintSwap(g, w, H, t) {
        const dt = clamp(t - lt, 0, .05), run = S.play && !App.still.matches; lt = t; const q = SWAP[S.sw], n = Math.round(6 + 6 * q.amide / 1.7), rate = .5 * 10 ** (q.ph - 7), y0 = H * .56, P = i => { const u = (i + .5) / 13, x = 22 + u * (w - 44); return [x, y0 + 20 * Math.sin(u * 9.4) + 10 * Math.sin(u * 23)]; }, back = []; for (let i = 0; i <= 120; i++) { const u = i / 120; back.push([10 + u * (w - 20), y0 + 20 * Math.sin((u * (w - 20) - 12) / (w - 44) * 9.4) + 10 * Math.sin((u * (w - 20) - 12) / (w - 44) * 23)]); }
        const pulse = .6 + .4 * Math.sin(t * 7); g.save(); g.globalAlpha = .13 * S.b1 / 2 * (run ? pulse : 1); g.fillStyle = '#ff6a3c'; g.fillRect(0, y0 - 44, w, 88); g.restore(); pen.line(g, back, { color: 'rgba(152,128,238,.85)', width: 9 }); pen.line(g, back, { color: 'rgba(210,196,255,.5)', width: 2 });
        for (let i = 0; i < 13; i++) { const a = AM[i], on = i < n; if (!on) continue; const [x, y] = P(i), s = i % 2 ? 1 : -1, hx = x, hy = y + s * 21; if (run && a.off < 1 && rnd() < dt * 2.4 * S.b1 / 2) a.off = 1; pen.line(g, [[x, y], [hx, hy - s * 5]], { color: '#b9a8f5', width: 2 }); g.fillStyle = a.off ? '#ff6a3c' : '#dce8f3'; g.beginPath(); g.arc(hx, hy, 5.4, 0, TAU); g.fill(); if (run && rnd() < dt * rate * 1.6) { let b = null, m = 1e9; for (const k of WT) { const d = Math.hypot(k.x * w - hx, k.y * H - hy); if (d < m) { m = d; b = k; } } if (b) { const old = b.d; b.d = Math.max(a.off, old); a.off = 0; b.f = 1; } } }
        let dark = 0; for (const k of WT) { if (run) { k.vx += (rnd() - .5) * dt * 3.4; k.vy += (rnd() - .5) * dt * 3.4; k.vx *= .96; k.vy *= .96; k.x += k.vx * dt; k.y += k.vy * dt; if (k.x < 0 || k.x > 1) { k.vx *= -1; k.x = clamp(k.x, 0, 1); } if (k.y < .1 || k.y > .97) { k.vy *= -1; k.y = clamp(k.y, .1, .97); } k.d = Math.max(0, k.d - dt / 4.5); if (k.f) k.f = Math.max(0, k.f - dt * 2); } const x = k.x * w, y = k.y * H; if (k.d > .08) dark++; g.fillStyle = k.d > .08 ? `rgba(255,106,60,${(.35 + .65 * k.d).toFixed(2)})` : 'rgba(95,176,235,.8)'; g.beginPath(); g.arc(x, y, 3.5, 0, TAU); g.fill(); if (k.f) { g.strokeStyle = `rgba(255,225,77,${k.f.toFixed(2)})`; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 4 + 12 * (1 - k.f), 0, TAU); g.stroke(); } }
        pen.text(g, 'Orange: silenced by the pulse at +3.5 ppm', 12, H - 40, { size: 12.5, color: '#ffb08f', halo: '#101d2e' }); pen.text(g, 'Blue: water that still gives signal', 12, H - 20, { size: 12.5, color: '#9fd3f5', halo: '#101d2e' }); pen.text(g, `${q.n}, pH ${q.ph}`, 12, 60, { size: 13, color: INK, halo: '#101d2e' });
      }
      // ---------- all methods side by side ----------
      function paintBars(g, w, H) {
        rowH = Math.min(54, (H - 118) / L.METHODS.length); const x0 = Math.min(150, w * .4), lo = -18, hi = -1, X = v => x0 + (v - lo) / (hi - lo) * (w - x0 - 16); for (let v = -18; v <= -2; v += 4) { pen.line(g, [[X(v), 54], [X(v), 62 + rowH * L.METHODS.length]], { color: 'rgba(220,232,243,.13)', width: 1 }); pen.text(g, ['1 amol', '10 fmol', '100 pmol', '1 µmol', '10 mmol'][(v + 18) / 4], X(v), 72 + rowH * L.METHODS.length, { size: 11, color: DIM, align: 'center' }); }
        L.METHODS.forEach(([n, r, , , who], i) => { const y = 62 + rowH * (i + .5), on = n === S.pick; if (on) { g.fillStyle = 'rgba(255,225,77,.12)'; g.fillRect(4, y - rowH / 2, w - 8, rowH); } pen.text(g, n, x0 - 10, y, { size: 12, color: on ? WAX : INK, align: 'right' }); g.fillStyle = who === 'yes' ? '#1fa08f' : who === 'no' ? '#7d8da0' : '#d8861c'; const a = X(r[0]), b = X(r[1]); g.beginPath(); if (g.roundRect) g.roundRect(a, y - 6, Math.max(8, b - a), 12, 6); else g.rect(a, y - 6, b - a, 12); g.fill(); });
        const y = H - 14; let x = 12; for (const [t, k] of [['in clinical use', '#1fa08f'], ['partly, or in trials', '#d8861c'], ['animals only', '#7d8da0']]) { g.fillStyle = k; g.beginPath(); g.arc(x + 4, y - 1, 4, 0, TAU); g.fill(); pen.text(g, t, x + 13, y, { size: 11.5, color: DIM }); x += 24 + t.length * 6; }
      }
      function table() {
        const M = L.METHODS.find(m => m[0] === S.pick) || L.METHODS[0], q = HOW[M[0]], p10 = v => { const u = [[-18, 'amol'], [-15, 'fmol'], [-12, 'pmol'], [-9, 'nmol'], [-6, 'µmol'], [-3, 'mmol']].filter(k => k[0] <= v).pop(); return fmt(10 ** (v - u[0])) + ' ' + u[1] + '/l'; }; const row = (a, b) => h('tr', null, h('th', { scope: 'row' }, a), h('td', null, b));
        side.replaceChildren(h('p.stem', null, M[0]), h('p', { html: inline(q[0]) }), h('table', null, h('tbody', null, row('Smallest amount', `${p10(M[1][0])} to ${p10(M[1][1])}`), row('Depth', M[2] ? (M[2] > 9 ? 'to ' : 'about ') + M[2] + ' cm' : 'any'), row('Sharpness', `${M[3][0]} to ${M[3][1]} mm`), row('In patients', { yes: 'every day', no: 'no', trials: 'trials, few centres', surgery: 'in theatre', brain: 'brain, on some scanners' }[M[4]]))), h('p', { html: inline(q[1]) }));
      }
      // ---------- charts ----------
      function chart() {
        if (is('glow')) { const d = D(); if (S.gc === 'win') { ch.caption('The window for light', `what is left after ${fmt(S.depth, 1)} mm of tissue`); ch.set({ x: { label: 'Colour of the light (nm)', min: 450, max: 1400, unit: 'nm', name: 'Wavelength' }, y: { label: 'Share left', log: true, min: 1e-6, max: 1 }, series: [{ name: 'Left', color: 'var(--c0)', width: 2.4, pts: L.window(S.depth).map(q => [q[0], Math.max(1e-6, q[1])]) }], marks: [{ x: 700, x2: 900, text: 'best window', color: 'var(--c2)' }, { x: d.em, text: 'dye gives', color: COL[S.dye], row: 1 }, ...(d.ex ? [{ x: d.ex, text: 'lamp', color: LAMP[S.dye], row: 2 }] : [])], legend: false }); }
          else { const o = { cells: S.cells, dose: S.dose, secs: S.secs, filter: S.filter }, zz = Array.from({ length: 58 }, (_, i) => .75 + i * .25); ch.caption('How deep can it lie?', 'signal over noise, right above it'); ch.set({ x: { label: 'Depth (mm)', min: 0, max: 15, unit: 'mm', name: 'Depth' }, y: { label: 'Signal / noise', log: true, min: .1, max: 1e4 }, series: Object.keys(L.DYE).map(k => ({ name: { luc: 'Luciferase', gfp: 'Green', rfp: 'Red', icg: 'ICG', nir: 'Over 1,000 nm' }[k], color: COL[k], width: k === S.dye ? 3 : 1.4, fade: k !== S.dye, pts: zz.map(z => { const [s, b] = L.signal(k, z, { ...o, secs: L.DYE[k].bio === d.bio ? S.secs : L.DYE[k].bio ? 60 : 1 }); return [z, clamp(s / Math.sqrt(s + b + 13), .1, 1e4)]; }) })), marks: [{ y: 3, text: 'just visible', color: 'var(--wax)' }, { x: S.depth, color: 'var(--ink)', fade: true }] }); } }
        if (is('flash')) { const N = Array.from({ length: 65 }, (_, i) => 660 + i * 5); ch.caption('What blood takes in', 'click to choose the laser'); ch.set({ x: { label: 'Colour of the laser (nm)', min: 660, max: 980, unit: 'nm', name: 'Wavelength' }, y: { label: 'Absorption (per cm)', min: 0, max: 12 }, series: [{ name: 'With oxygen', color: 'var(--c4)', width: 2.4, pts: N.map(n => [n, em.blood(n, 1)]) }, { name: 'Without', color: 'var(--c0)', width: 2.4, pts: N.map(n => [n, em.blood(n, 0)]) }], marks: [{ x: S.nm, text: 'laser', color: 'var(--wax)' }, ...(S.pic === 'sat' ? [{ x: 760, color: 'var(--ink)', fade: true }, { x: 850, color: 'var(--ink)', fade: true }] : [])] }); }
        if (is('stick')) { const C = curves(); ch.caption('Signal in the tumour', 'click for that moment'); ch.set({ x: { label: 'Minutes after the injection', min: 0, max: 600, ticks: [0, 120, 240, 360, 480, 600].map(v => [v, String(v / 60)]), unit: 's', name: 'Time' }, y: { label: 'relative', min: 0, max: 1.15 }, series: [{ name: 'All', color: 'var(--ink)', width: 1.6, pts: C.sum }, { name: 'In the blood', color: 'var(--c0)', width: 2, pts: C.free }, { name: 'Holding on', color: 'var(--c1)', width: 2.4, area: .2, pts: C.held }], marks: [{ x: 480, text: 'loud pulse', color: 'var(--c4)' }, { x: S.t, color: 'var(--wax)' }] }); }
        if (is('spin')) { Q = run(S.kpl); const m = Q.top * 1.12; ch.caption('Signal from the tumour', 'every reading uses some of it up'); ch.set({ x: { label: 'Seconds after the injection', min: 0, max: 90, unit: 's', name: 'Time' }, y: { label: 'relative', min: 0, max: 100 }, series: [{ name: 'Pyruvate', color: 'var(--c0)', width: 2.2, pts: Q.p.map(q => [q[0], 100 * q[1] / m]) }, { name: 'Lactate', color: 'var(--c1)', width: 2.4, area: .2, pts: Q.l.map(q => [q[0], 100 * q[1] / m]) }], marks: [{ x: S.t, color: 'var(--wax)' }] }); }
        if (is('swap')) { const q = zs(); ch.caption('Water left after the pulse', 'the pulse is moved along, the water is measured'); ch.set({ x: { label: 'Offset of the pulse (ppm, water = 0)', min: -6, max: 6, unit: 'ppm', name: 'Offset' }, y: { label: '% of the water', min: 0, max: 100 }, series: [{ name: 'Measured', color: 'var(--c3)', width: 2.4, pts: q.z.map(v => [v[0], 100 * v[1]]) }, { name: 'Left side, mirrored', color: 'var(--ink)', dash: true, width: 1.3, pts: q.z.filter(v => v[0] < -.4).map(v => [-v[0], 100 * v[1]]).reverse() }], marks: [{ x: 3.5, text: 'amide', color: 'var(--wax)' }, { x: -3.5, color: 'var(--ink)', fade: true }] }); }
      }
      // ---------- which views ----------
      const MAKE = { glow: scGlow, flash: scFlash, stick: scStick, spin: scSpin };
      function views() { const m = S.mode; if (MAKE[m] && !view[m]) { view[m] = MAKE[m](); if (m === 'glow') { glow3(); aim(0); } if (m === 'spin') flip.first = true; } for (const k in view) view[k].el.style.display = k === m ? '' : 'none'; const on = (v, b) => { v.el ? v.el.style.display = b ? '' : 'none' : v.style.display = b ? '' : 'none'; }; on(wall, is('swap')); on(bars, is('map')); on(side, is('map')); on(film, !is('map')); on(ch, !is('map')); c.layout(is('map') ? '"a b" 1fr / minmax(0,1.35fr) minmax(0,1fr)' : '"a b" 1.05fr "a c" 1fr / minmax(0,1.08fr) minmax(0,1fr)'); }
      const w_ = m => () => is(m), notBio = () => is('glow') && !D().bio;
      c.console(ui.group('Method', ui.seg('mode', null, [['glow', 'Light'], ['flash', 'Light to sound'], ['stick', 'Sticky bubbles'], ['spin', 'Loaded spins'], ['swap', 'Swapped protons'], ['map', 'Compare']]), ui.toggle('play', 'Running', { when: () => !is('map') })),
        ui.group('Source', ui.select('dye', null, Object.entries(L.DYE).map(([k, v]) => [k, v.n]), { when: w_('glow') }), ui.slider('depth', 'Depth', .5, 20, .5, { unit: 'mm', dec: 1, when: w_('glow') }), ui.slider('cells', 'Cells', 1, 3000, 1, { log: true, fmt: v => fmt(v) + ',000', when: () => is('glow') && D().bio }), ui.slider('dose', 'Dye in the tumour', 1, 3000, 1, { log: true, unit: 'nmol/l', when: notBio }), ui.slider('nm', 'Laser', 680, 950, 5, { unit: 'nm', when: () => is('flash') && S.pic === 'p' }), ui.slider('shots', 'Flashes added', 1, 300, 1, { log: true, when: () => is('flash') && S.pic === 'p' }), ui.seg('addr', 'Vessels of the tumour', [['yes', 'Many receptors'], ['treated', 'After treatment'], ['no', 'Bubble without address']], { when: w_('stick') }), ui.slider('shear', 'Speed of the blood', .3, 3, .1, { fmt: v => fmt(v, 1) + ' ×', when: w_('stick') }), ui.slider('kpl', 'Pyruvate to lactate', .005, .1, .005, { fmt: v => fmt(100 * v, 1) + ' % per s', when: w_('spin') }), ui.seg('sw', null, [['tum', 'Tumour'], ['str', 'Fresh infarct'], ['ok', 'Healthy']], { when: w_('swap') })),
        ui.group('Picture', ui.slider('secs', 'Exposure', .1, 600, .1, { log: true, unit: 's', when: w_('glow') }), ui.toggle('filter', 'Filter before the lens', { when: notBio }), ui.toggle('near', 'Close to the mouse', { when: w_('glow') }), ui.seg('gc', 'Chart', [['win', 'Colour'], ['deep', 'Depth']], { when: w_('glow') }), ui.seg('pic', null, [['p', 'Pressure'], ['sat', 'Oxygen']], { when: w_('flash') }), ui.toggle('fix', 'Correct for depth', { when: () => is('flash') && S.pic === 'sat' }), ui.slider('t', 'Moment', 0, 600, 1, { unit: 's', when: () => is('stick') }), ui.row(ui.button('Loud pulse', burst, { small: true, when: w_('stick') })), ui.seg('map', null, [['pyr', 'Pyruvate'], ['lac', 'Lactate'], ['rat', 'Ratio']], { when: w_('spin') }), ui.slider('fa', 'Angle of each reading', 3, 60, 1, { unit: '°', when: w_('spin') }), ui.slider('wait', 'From polariser to vein', 5, 90, 1, { unit: 's', when: w_('spin') }), ui.slider('b1', 'Pulse strength', .5, 4, .1, { unit: 'µT', dec: 1, when: w_('swap') }), ui.seg('B0', 'Field', [[3, '3 T'], [7, '7 T']], { when: w_('swap') })),
        ui.group('Numbers', ui.read(() => { const m = S.mode; if (m === 'glow') { const R = reading.R; return R ? [['Signal over noise', sig(R.seen, 2), R.seen > 3 ? 'ok' : 'warn'], ...(D().bio ? [] : [['Over the glow of the body', sig(R.over, 2) + ' ×', R.over > .05 ? 'ok' : 'warn']]), ['Spot on the skin', R.half + ' mm wide'], ['Deepest that shows', L.reach(S.dye, S) + ' mm']] : []; } if (m === 'flash') { const e = L.satOf(.4, 9.6, 760, 850, S.fix), a = L.satOf(.96, 16, 760, 850, S.fix); return S.pic === 'p' ? [['Artery, 4 mm deep', sig(L.thump(S.nm, .97, 4), 2) + ' Pa'], ['Artery, 16 mm deep', sig(L.thump(S.nm, .96, 16), 2) + ' Pa', L.thump(S.nm, .96, 16) > 3 * F.noise ? 'ok' : 'warn'], ['Noise', sig(F.noise, 2) + ' Pa'], ['Warmed by', sig(L.thump(S.nm, .97, 4) / 8e5 * 1000, 1) + ' thousandths of a °C']] : [['Tumour vessel, truth', '40 %'], ['Measured', fmt(100 * e) + ' %', Math.abs(e - .4) > .03 ? 'warn' : 'ok'], ['Deep artery, truth', '96 %'], ['Measured', fmt(100 * a) + ' %', Math.abs(a - .96) > .03 ? 'warn' : 'ok']]; } if (m === 'stick') { const q = reading.st, i = 479, C = curves(); return [['From bubbles that hold on', fmt(100 * q.b / Math.max(1e-9, q.b + q.f)) + ' %', q.b > q.f ? 'ok' : undefined], ['Step at the loud pulse', sig(C.held[i][1], 2)], ['Same with a plain bubble', sig(L.stick({ rec: .03, shear: S.shear }).held[i][1], 1)]]; } if (m === 'spin') { const p = load(S.t), th = L.polar(10.708, 3, 310); return [['Lined up now', sig(100 * p, 2) + ' %'], ['Without loading', sig(1e6 * th, 2) + ' in a million'], ['Gain', '× ' + fmt(Math.round(p / th / 100) * 100)], ['Lactate / pyruvate', Q ? sig(Q.ratio, 2) : '…']]; } if (m === 'swap') { const a = apt(), H0 = L.zspec({ b1: S.b1, B0: S.B0 }).apt; return [['Asymmetry at 3.5 ppm', (a > 0 ? '+' : '') + fmt(a, 1) + ' %'], ['Healthy brain', fmt(H0, 1) + ' %'], ['Difference', (a - H0 > 0 ? '+' : '') + fmt(a - H0, 1) + ' %', Math.abs(a - H0) > 1 ? 'ok' : undefined]]; } return [['Methods', L.METHODS.length], ['From best to bluntest', '15 powers of ten']]; })));
      function burst() { boom = 1; S.t = 481; }
      ready = true;
      return {
        update(d) {
          const m = d.first || d.has('mode'); if (m) views(); if (is('spin') && S.t > 90) S.t = 21; if (!d.first && d.has('dye') && !d.has('secs')) S.secs = D().bio ? 60 : 1; const any = (...k) => m || k.some(x => d.has(x));
          if (is('glow')) { if (any('dye', 'depth', 'cells', 'dose', 'secs', 'filter')) { showGlow(); glow3(); } if (any('near')) aim(d.first ? 0 : 800); if (any('dye', 'depth', 'cells', 'dose', 'secs', 'filter', 'gc')) chart(); }
          if (is('flash')) { showFlash(); chart(); } if (is('stick')) { showStick(); chart(); float.set = false; if (d.has('addr')) BB.forEach(b => { b.on = false; }); if (view.stick.pinM) view.stick.pinM.forEach((q, i) => { const n = q.instanceMatrix.count; q.count = Math.round(n * (S.addr === 'treated' ? .3 : 1)); q.visible = true; }); float.once = false; view.stick.invalidate(); }
          if (is('spin')) { chart(); if (!MR || MR.key !== 'tumour') goMR(); pictures(); view.spin.invalidate(); } if (is('swap')) { chart(); if (!MR || MR.key !== (S.sw === 'str' ? 'infarct' : 'tumour')) goMR(); pictures(); wall.redraw(); } if (is('map')) { bars.redraw(); table(); }
        },
        frame(t) { if (is('swap') && S.play && !App.still.matches) wall.draw(t); },
        values: () => ({ sn: reading.R ? reading.R.seen : 0, reach: L.reach(S.dye, S) + ' mm', half: reading.R ? reading.R.half + ' mm' : '…', gain: fmt(Math.round(load(S.t) / L.polar(10.708, 3, 310) / 100) * 100), left: sig(100 * load(S.t), 2) + ' %', ratio: Q ? sig(Q.ratio, 2) : '…', apt: fmt(apt(), 1) + ' %', held: reading.st ? reading.st.b / Math.max(1e-9, reading.st.b + reading.st.f) : 0, p: load(S.t), blood: fmt(em.blood(S.nm, .97), 1) + ' per cm' }),
      };
    },
  });
  const R = String.raw;
  App.text.optical = {
    read: R`
## Molecular imaging, without the isotope
Molecular imaging shows what cells do, not only where they are. The other labs of this chapter use radioactive tracers. Four other carriers can bring the message out: **light**, **sound**, **bubbles** and **spins**.

! No radiation is the shared advantage. The shared weakness is reach: most of these methods work close to the surface, in small animals, or for one minute.

## Light
There are two ways to make a cell shine.

| | {{Bioluminescence}} | {{Fluorescence}} |
| Where the light comes from | A reaction: luciferase burns luciferin | A lamp excites a dye |
| Needs a lamp | No | Yes |
| Background | Nearly none | The body glows a little too |
| Can be repeated | With each new dose | At once, until the dye bleaches |
| In patients | No, it needs a changed gene | Yes, near the surface |

[[Green light|dye=gfp;depth=3;mode=glow;gc=win]] hardly gets out, because haemoglobin swallows it. [[Near infrared|dye=icg;depth=3;mode=glow;gc=win]] does far better. Even so, light bounces at every step, so a deep source is a wide blur on the skin.

**You meet it in theatre.** Indocyanine green shows sentinel nodes, bile ducts and the blood supply of a bowel join. 5-aminolevulinic acid makes glioma glow red under blue light. Newer dyes bind to tumours, for example to the folate receptor of ovarian cancer.

## Light to sound
In [[photoacoustic imaging|mode=flash;pic=p;nm=800]] light goes in and ultrasound comes out. A short flash warms the blood, the blood swells, and a normal probe picks up the click. Sound scatters far less than light, so the picture stays sharp to 2 to 4 cm.

Blood with oxygen and blood without have different colours. Two lasers give the [[oxygen saturation|mode=flash;pic=sat]] of each vessel. One system that judges breast lumps has been [[approved in the USA|^https://www.fda.gov/medical-devices/recently-approved-devices/imagior-breast-imaging-system-p200003]] since 2021. Inflamed joints and Crohn's disease are under study.

## Bubbles with an address
A normal contrast bubble drifts past. A [[bubble with a peptide on its shell|mode=stick;addr=yes;t=420]] holds on to a receptor in the vessel wall, for example VEGFR2 of new tumour vessels.

- Wait 5 to 10 minutes. The free bubbles are gone, the bound ones stay.
- One [[loud pulse|mode=stick;t=490]] bursts everything in the slice. The step in the curve is the bound part.
- Bubbles are 1 to 4 µm wide: small enough for every capillary, far too large to leave it. They only reach targets **inside** vessels.

## Loaded spins
MRI is blunt: of a million carbon-13 nuclei at 3 T, only two or three more point up than down. A polariser lines up [[a third of them|mode=spin;t=0]] in the cold. The solution is warmed, injected, and scanned at once.

Tumours turn pyruvate into lactate even with enough oxygen (the Warburg effect). A map of [[lactate over pyruvate|mode=spin;map=rat]] falls within days when a treatment works, long before the tumour shrinks. Hyperpolarised **xenon** gas does the same for the air in the lungs. It is approved in the United States for pictures of ventilation.

## Protons that swap places
Protons on proteins trade places with those of water. Silence the first, and the water loses signal. [[Tumours|mode=swap;sw=tum]] hold more loose protein and turn bright. A [[fresh infarct|mode=swap;sw=str]] is sour, the swap slows down, and it turns dark. This is called amide proton transfer (APT), a kind of {{CEST}}. It needs no injection.

## Spectroscopy belongs here too
[[MR spectroscopy|@mrs]] reads molecules directly from their frequency.

## Which method for which question?
[[Compare all of them|mode=map]]. The smallest amount that shows ranges over fifteen powers of ten.`,
    physics: R`
## Light in tissue
Two numbers describe tissue: how often light is absorbed ($\mu_a$) and how often its direction is lost ($\mu_s'$). After a few millimetres light behaves like heat: it spreads.
$$ \mu_\mathrm{eff} = \sqrt{3\,\mu_a\,(\mu_a + \mu_s')} $$
The light then falls by $e^{-\mu_\mathrm{eff}\,z}$ and with the distance. Between 700 and 900 nm haemoglobin and water both absorb little. This is the near-infrared window.

| Colour | Light falls to 1/e in |
| 510 nm, green | 0.6 mm |
| 612 nm, firefly at 37 °C | 1.8 mm |
| 780 nm | 4.3 mm |
| 1,060 nm | 5 mm |

A source at depth $z$ gives a spot on the skin about as wide as it is deep. Now:
= Width of the spot | half
= Deepest source that shows | reach

A dye loses twice: the lamp has to get in, and the glow has to get out.

## Sound from light
A flash of energy per area $F$ in tissue with absorption $\mu_a$ makes the pressure
$$ p_0 = \Gamma\,\mu_a\,F $$
$\Gamma$ is about 0.2 in soft tissue. The flash must end before the sound has crossed the vessel: nanoseconds. The pitch comes from the size: a vessel 1 mm wide clicks at about 1 MHz, a capillary bed far higher.
= Blood takes in now | blood

Two colours give two equations for the two kinds of haemoglobin:
$$ \frac{p(\lambda_1)}{p(\lambda_2)} = \frac{F(\lambda_1)}{F(\lambda_2)}\cdot\frac{\varepsilon_1^{o}\,s + \varepsilon_1^{d}\,(1-s)}{\varepsilon_2^{o}\,s + \varepsilon_2^{d}\,(1-s)} $$
The trap is $F$. Deep down the two colours are no longer equally bright, because the tissue above has filtered them. Take the [[numbers at face value|mode=flash;pic=sat;fix=false]] and deep vessels read wrong. This error is called spectral colouring.

## Polarisation
In balance the share of spins that point up in excess is
$$ P = \tanh\!\left(\frac{\hbar\gamma B_0}{2kT}\right) $$
Carbon-13 at 3 T and 37 °C: 2.5 in a million. Electrons at 1.4 K and 3.35 T: over 90 %. Microwaves hand this order over from electrons to carbon in about an hour.
= Lined up at this moment | left
= Gain over a normal scan, times | gain

Loaded spins do not recover. They fade with T1 (about 30 s in blood) and with every reading, by $\cos\alpha$. So use small angles, or save the rest with angles that grow.
$$ \frac{dL}{dt} = k_{PL}\,P - \frac{L}{T_1} $$
The ratio of the two areas, lactate over pyruvate, rises in step with $k_{PL}$. It needs no model of the injection.
= Lactate over pyruvate | ratio

## Saturation transfer
A weak pulse of a few µT is moved along the spectrum. What is left of the water is plotted against the offset: the z-spectrum. The difference of the two sides at 3.5 ppm is the signal.
= Asymmetry at 3.5 ppm | apt

The swap gets ten times faster with each step of pH. That makes the method a pH meter, and also explains why its numbers depend on more than protein. The normal value is below zero, because fats and proteins on the other side (−3.5 ppm) take part as well.`,
    build: R`
## Unmixing two colours
Photoacoustic, optical and dual energy CT software all solve the same small problem: several colours in, amounts of known substances out.
${'```'}python
import numpy as np
# absorption of blood (per cm): columns with oxygen, without oxygen
A = np.array([[2.9, 8.1],     # 760 nm
              [5.5, 3.6]])    # 850 nm
s_true = 0.40
p = A @ np.array([s_true, 1 - s_true])

# the tissue above lets through less of the first colour
light = np.array([0.80, 1.00])
for name, y in [("taken at face value", p * light), ("corrected for light", p)]:
    oxy, deoxy = np.linalg.solve(A, y)
    print(f"{name:20s} saturation {100 * oxy / (oxy + deoxy):.0f} %")
${'```'}

## Fading spins need a plan
Every reading costs signal. This compares a fixed angle with one that spends the rest evenly.
${'```'}python
import numpy as np
n, dt, T1 = 20, 3.0, 30.0
decay = np.exp(-dt / T1)

def readings(angles):
    m, out = 1.0, []
    for a in np.radians(angles):
        out.append(m * np.sin(a)); m *= np.cos(a) * decay
    return np.array(out)

# angle k is chosen so that all later readings are equally strong
E, grow = decay, np.empty(n)
grow[-1] = np.pi / 2
for k in range(n - 2, -1, -1):
    grow[k] = np.arctan(E * np.sin(grow[k + 1]))
for name, a in [("fixed 10 degrees", np.full(n, 10.0)), ("fixed 30 degrees", np.full(n, 30.0)), ("growing", np.degrees(grow))]:
    s = readings(a)
    print(f"{name:17s} first {s[0]:.3f}  last {s[-1]:.4f}  sum {s.sum():.2f}")
${'```'}

## Files
- Photoacoustic pictures have their own DICOM object and the modality code ${'`PA`'}. Many research systems still write plain arrays: ask for the wavelengths, the energy of each flash and the speed of sound that was assumed.
- Photos and films from theatre arrive as endoscopy (${'`ES`'}) or photographs (${'`XC`'}). The colour overlay is burnt in. Numbers cannot be read back.
- Carbon spectra: keep the raw data. The ratio depends on how the peaks were added up.

## Where software goes wrong
- **Automatic scaling.** Turn the [[cells down|mode=glow;dye=luc;cells=1;depth=10;secs=60]] and the program stretches the noise until it looks like a finding. Show the scale, and a fixed limit below which nothing is coloured.
- **A brighter spot is not more tumour.** It may only lie closer to the skin. A model trained on brightness learns depth.
- **Filter left out.** [[Without the filter|mode=glow;dye=gfp;filter=false;depth=1]] the lamp leaks into the picture, and the whole animal seems to glow.`,
    try: [
      ['Find 100,000 shining cells 5 mm deep, then push them down until they vanish', (S, v) => S.mode === 'glow' && S.dye === 'luc' && S.depth > 5 && v.sn < 3],
      ['Show a dye at 10 mm with a signal over noise above 3', (S, v) => S.mode === 'glow' && S.dye !== 'luc' && S.depth >= 10 && v.sn > 3],
      ['Get the oxygen of the deep vessels right', S => S.mode === 'flash' && S.pic === 'sat' && S.fix === true],
      ['Find a moment when over 90 % of the bubble signal comes from bubbles that hold on', (S, v) => S.mode === 'stick' && v.held > .9],
      ['Waste the loaded spins: less than 1 % left within 30 seconds', (S, v) => S.mode === 'spin' && S.t <= 30 && v.p < .01],
      ['Turn the saturation map dark in an infarct', S => S.mode === 'swap' && S.sw === 'str'],
    ],
  };
})();
