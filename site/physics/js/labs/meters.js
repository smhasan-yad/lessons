// Dosemeters and counters: the voltage curve of a gas tube, dead time, crystals that glow, badges and filters, the calibrator, and which meter for which job.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen, h, inline } = App, { dose: DO, clamp, lerp, TAU } = IL, INK = '#dce8f3', DIM = 'rgba(220,232,243,.66)', WAX = '#ffe14d', HOT = '#ff9a4d', COLD = '#7fd0ff';
  const PAIRS = { alpha: 1e5, beta: 300, gamma: 150 }, NOISE = 1e4, KIND = { alpha: ['Alpha', '#ff9a4d'], beta: ['Beta', '#7fd0ff'], gamma: ['Gamma', '#ffe14d'] };
  const region = V => V < 100 ? ['Too little voltage', 'Many charges meet again before they arrive. The reading depends on the voltage. No meter works here.'] : V < 300 ? ['Ionisation chamber', 'Every charge is collected, none is added. One particle gives far too little to count, but the steady current is exact.'] : V < 620 ? ['Proportional counter', 'Each electron starts a small avalanche. The pulse is large enough to count and still tells alpha from beta.'] : V < 800 ? ['In between', 'The avalanches get in each other\'s way. Pulses are no longer in proportion. Nobody uses this range.'] : V < 1300 ? ['Geiger-Müller tube', 'One electron sets off the whole wire. Every pulse is the same size, whatever caused it. Then the tube is deaf for a moment.'] : ['Discharge', 'The gas glows without any radiation. The tube is being destroyed. Turn the voltage down.'];
  // meters near a strong source: name, counts per s for 1 uSv/h, dead time (s), lowest reading, highest reading
  const MET = { gm: ['Geiger tube', 5, 9e-5, .05, 1e5, '#ff9a4d'], nai: ['Crystal monitor', 100, 3e-6, .02, 1e5, '#7fd0ff'], ion: ['Ion chamber', 0, 0, 1, 1e7, '#8fd8a2'] };
  const shown = (m, r) => { const [, k, tau, lo, hi] = MET[m]; if (!k) return r < lo ? 0 : Math.min(r, hi); const n = k * (r + .1); return n * Math.exp(-n * tau) / k; };
  // what hit the badge: name, keV, beta MeV, mSv, sharp edges, why
  const HITS = [['X-ray scatter', 45, 0, .45, 0, 'Soft photons blacken film about 25 times more than hard ones, and the lead filter stops nearly all of them. A big step between the metal filter and the rest means low energy.'], ['Technetium patients', 140, 0, 3, 0, 'The lead filter still stops much, but not all. Film over-responds about four times here.'], ['PET patients', 511, 0, 9, 0, 'All fields are nearly alike: nothing in the badge stops 511 keV.'], ['Yttrium on the badge', 0, 2.28, 20, 0, 'Strong beta particles: dark behind the open window, fading step by step behind plastic, nothing behind metal.'], ['Fluorine-18 on the badge', 0, .63, 20, 0, 'Positrons of medium energy. Half a millimetre of plastic takes away two thirds of them, and 3 mm stop them all.'], ['Left hanging in the room', 60, 0, .5, 1, 'The edges of the filters are razor sharp. On a person who moves, they are blurred. This badge hung still, so nobody received this dose.']];
  // job, right meter, others, why, where to read on
  const JOBS = [
    ['How much comes out of an X-ray tube at 80 kV?', 'Ion chamber', ['Geiger tube', 'Film badge', 'Activity calibrator'], 'Air is what the quantity is defined in, and the chamber responds almost the same from 30 to 150 kV. Correct for temperature and pressure if it is open to the air.', '@tube:'],
    ['A drop of technetium has fallen somewhere on the bench', 'Crystal monitor', ['Ion chamber', 'Film badge', 'Activity calibrator'], 'Thin sodium iodide stops half of the 140 keV photons. A Geiger tube sees one in a hundred. An ion chamber is a hundred times too dull for a drop.', '@protect:'],
    ['Is it safe to stand behind the screen while the C-arm runs?', 'Ion chamber', ['Geiger tube', 'Activity calibrator', 'Film badge'], 'The beam comes in short pulses. During a pulse the rate is so high that a Geiger tube counts one event for each pulse, no matter how strong. A chamber adds up the charge.', '@carm:'],
    ['The dose of 200 staff, month after month', 'Crystal badge', ['Ion chamber', 'Geiger tube', 'Radiochromic film'], 'Small, cheap, no battery, and an approved service reads them and keeps the record. The result comes weeks later.', '@law:'],
    ['A colleague in the angiography room wants to know every day', 'Electronic badge', ['Crystal badge', 'Film badge', 'Geiger tube'], 'It shows the dose at once and can warn. Many wear it in addition to the badge that is sent in.', '@protect:'],
    ['The fingertips of the person who draws up fluorine-18', 'Ring with a crystal', ['Electronic badge', 'Crystal badge', 'Ion chamber'], 'The dose at the fingers can be 100 times the dose at the chest. The ring goes under the glove, stone towards the source.', '@protect:'],
    ['Does this syringe really hold 245 MBq?', 'Activity calibrator', ['Geiger tube', 'Crystal monitor', 'Ion chamber'], 'A pressurised chamber built round the sample. Any other meter would depend on distance and position.', '@meters:mode=cal'],
    ['Skin dose of a patient during a six-hour repair of the aorta', 'Radiochromic film', ['Film badge', 'Crystal badge', 'Geiger tube'], 'Large sheets under the patient show where the beams overlapped. They need no developer. Every day, the kerma at the reference point has to do.', '@cells:mode=burn'],
    ['Tritium in a wipe test', 'Liquid scintillation counter', ['Geiger tube', 'Crystal monitor', 'Ion chamber'], 'The electrons of tritium fly less than 0.01 mm. Nothing with a window can see them. The wipe is dropped into a liquid that glows.', '@decay:'],
    ['Which nuclide is in this old bottle?', 'Spectrometer', ['Geiger tube', 'Electronic badge', 'Activity calibrator'], 'Only pulse heights tell energies, and energies tell the nuclide. Germanium does it best, sodium iodide often does.', '@window:'],
  ];
  App.station({
    id: 'meters', title: 'Dosemeters and counters', nav: 'Which meter tells the truth', find: 'ionisation chamber ion chamber proportional counter Geiger Müller tube dead time paralysable quenching recombination saturation avalanche thermoluminescent TLD OSL film badge electronic personal dosemeter EPD radionuclide calibrator dose calibrator copper filter contamination monitor scintillation counter energy response survey meter ring finger eye',
    lede: 'Every meter counts something of its own and leaves something out. Know what, and you know when not to believe it.',
    state: { mode: 'gas', V: 900, src: 'beta', play: true, act: 4, d: 100, how: 'tld', T: 185, days: 0, pre: false, shine: 1, hit: 0, open: false, det: 'film', nuc: 'Tc-99m', key: 'Tc-99m', box: 'syr', cu: false, MBq: 500, job: 0 },
    build(c) {
      const { S, ui } = c, is = (...m) => m.includes(S.mode); let laid = '', ready = false, badge = null, cal = null; const rnd = IL.rng(5);
      const sc = c.scene('a', { eye: [66, -196, 100], at: [3, 0, 0], min: 40, max: 900, fov: 32, tick, hint: 'The tube is cut open. Drag to turn' }), bench = c.graphic('a', { cap: 'Walk towards the source', paint: paintBench, onPick(x, y, ph) { if (ph === 'down' || ph === 'move') S.d = Math.round(clamp(10 ** lerp(Math.log10(5), Math.log10(500), (x - 40) / (bench.w - 80)), 5, 500)); }, cursor: 'ew-resize' }), list = c.panel('a');
      const cb = c.chart('b', { cap: 'Pulse size', onPick(x) { if (is('gas')) S.V = Math.round(clamp(x, 20, 1450)); if (is('glow') && S.how === 'tld') { S.play = false; S.T = Math.round(clamp(x, 20, 350)); } if (is('glow') && S.how === 'osl') { S.play = false; S.shine = clamp(x, 0, 20); } if (is('dead')) S.d = Math.round(clamp(Math.sqrt(10 ** S.act * .15 / 10 ** x) * 100, 5, 500)); } }), film = c.graphic('b', { cap: 'The film behind the filters', paint: paintFilm });
      const scope = c.graphic('c', { cap: 'What arrives', paint: paintScope }), pan = c.panel('c'), resp = c.chart('d', { cap: 'Reading for the same dose' }); for (const p of [pan, list]) p.classList.add('faultbox');

      // ---------- gas tube: axis along x, wire in the middle ----------
      const tube = Sh.group(), R0 = 20, L0 = 60, flat = (color, o = {}) => new T3.MeshBasicMaterial({ color, toneMapped: false, transparent: true, ...o }), add = o => ({ blending: T3.AdditiveBlending, depthWrite: false, ...o }); sc.add(tube);
      const steel = new T3.MeshStandardMaterial({ color: '#2b343c', metalness: .55, roughness: .5, envMapIntensity: .55, side: T3.DoubleSide }), cer = new T3.MeshStandardMaterial({ color: '#6f6b60', roughness: .8 }), brass = new T3.MeshStandardMaterial({ color: '#a27b34', metalness: .9, roughness: .3 });
      { const can = new T3.Mesh(new T3.CylinderGeometry(R0 + 1.4, R0 + 1.4, 2 * L0, 72, 1, true, .4, 3.75), steel), inn = new T3.Mesh(new T3.CylinderGeometry(R0, R0, 2 * L0, 72, 1, true, .4, 3.75), new T3.MeshStandardMaterial({ color: '#0d141b', roughness: .9, metalness: 0, envMapIntensity: .2, side: T3.DoubleSide })); for (const m of [can, inn]) { m.rotation.z = Math.PI / 2; tube.add(m); } for (const s of [0, 1]) { const g = new T3.RingGeometry(R0, R0 + 1.4, 60, 1, 0, 3.75), m = new T3.Mesh(g, steel); m.rotation.y = Math.PI / 2; m.position.x = s ? L0 : -L0; m.visible = false; tube.add(m); }
        const cap = new T3.Mesh(new T3.CylinderGeometry(R0 + .4, R0 + .4, 6, 60), cer); cap.rotation.z = Math.PI / 2; cap.position.x = L0 + 3; tube.add(cap); const pin = new T3.Mesh(new T3.CylinderGeometry(2.4, 2.4, 16, 24), brass); pin.rotation.z = Math.PI / 2; pin.position.x = L0 + 12; tube.add(pin); const win = new T3.Mesh(new T3.CylinderGeometry(R0, R0, .5, 60), new T3.MeshStandardMaterial({ color: '#c79a5a', transparent: true, opacity: .2, roughness: .2 })); win.rotation.z = Math.PI / 2; win.position.x = -L0; tube.add(win); const rim = new T3.Mesh(new T3.TorusGeometry(R0 + .8, 1.5, 14, 72), steel); rim.rotation.y = Math.PI / 2; rim.position.x = -L0; tube.add(rim); }
      const wire = new T3.Mesh(new T3.CylinderGeometry(.42, .42, 2 * L0 + 4, 12), new T3.MeshBasicMaterial({ color: '#f1c27a', toneMapped: false })); wire.rotation.z = Math.PI / 2; wire.position.x = 2; tube.add(wire);
      const rod = (r, color) => { const m = new T3.Mesh(new T3.CylinderGeometry(r, r, 1, 24, 1, true), flat(color, add({ opacity: 0, side: T3.DoubleSide }))); m.rotation.z = Math.PI / 2; tube.add(m); return m; }, field = rod(2.2, '#6f8dff'), burst = [rod(1.6, '#dfe6ff'), rod(3.6, '#8f9dff'), rod(7, '#5a63d8')];
      const soft = (color, size) => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), k = g.createRadialGradient(32, 32, 1, 32, 32, 32); k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(.35, 'rgba(255,255,255,.4)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); const s = new T3.Sprite(new T3.SpriteMaterial({ map: new T3.CanvasTexture(cv), color, toneMapped: false, transparent: true, ...add({}) })); s.scale.set(size, size, 1); return s; }, flashes = Array.from({ length: 24 }, () => { const s = soft('#b8c6ff', 6); s.visible = false; s.life = 0; tube.add(s); return s; });
      const beads = (n, r, color) => { const m = new T3.InstancedMesh(new T3.SphereGeometry(r, 10, 8), new T3.MeshBasicMaterial({ color, toneMapped: false }), n); m.count = 0; m.frustumCulled = false; tube.add(m); return m; }, eM = beads(500, .62, COLD), iM = beads(1500, .8, HOT), M4 = new T3.Matrix4(), ball = new T3.Mesh(new T3.SphereGeometry(1.3, 16, 12), new T3.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })), st = App.streaks(60); tube.add(ball, st.obj);
      let el = [], io = [], pulses = [], deaf = 0, spread = null, next = 0, clock = 0, cur = null; const gain = V => V < 300 ? 0 : Math.min(8, (V - 300) / 115);
      /** One particle: its track, its pairs, its pulse. at: how far the story has gone already (s). */
      function fire(at = 0) {
        const k = S.src === 'mix' ? (rnd() < .45 ? 'alpha' : 'beta') : S.src, V = S.V, isDeaf = deaf > 0 && V >= 800; let A, B, n; if (k === 'alpha') { const a = rnd() * TAU, r = rnd() * 7 + 5; A = [-L0, r * Math.cos(a), r * Math.sin(a)]; B = [-L0 + 34 + rnd() * 8, A[1] + rnd() * 6 - 3, A[2] + rnd() * 6 - 3]; n = 34; } else { const y = rnd() * 14 - 7, x = rnd() * 60 - 40; A = k === 'beta' ? [-L0, rnd() * 10 - 5, 9 + rnd() * 6] : [x, y, 19]; B = k === 'beta' ? [x + 40, y, -18] : [x + 16 + rnd() * 10, y + rnd() * 10 - 5, 4 - rnd() * 14]; n = k === 'beta' ? 9 : 5; }
        const len = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), dir = B.map((v, i) => (v - A[i]) / len); if (k === 'gamma') st.add([A[0] - 14, A[1], 62], A, [1, .88, .3], { v: 260, tail: 16 }); cur = { A, B, t: at ? 9 : -.2 * (k === 'gamma'), dur: .3, k };
        const col = V < 250 ? 1 - Math.exp(-V / 45) : 1; for (let i = 0; i < n; i++) { const u = (i + rnd()) / n, p = A.map((v, j) => v + (B[j] - v) * u + (rnd() - .5) * 1.2), r = Math.min(R0 - 1, Math.hypot(p[1], p[2])), a = Math.atan2(p[2], p[1]), wait = u * .3 + (k === 'gamma' ? .25 : 0) - at, back = rnd() > col; el.push({ x: p[0], r, a, w: wait, back, dead: isDeaf }); io.push({ x: p[0], r, a, w: wait, back, v: 1 }); }
        if (!isDeaf) { const size = DO.gas(V, PAIRS[k] * (k === 'beta' ? .6 + .8 * rnd() : 1)); pulses.push({ t: clock + .5 - at, size, k }); if (V >= 800 && V < 1300) deaf = 1.5; } else pulses.push({ t: clock + .5 - at, size: 0, k, lost: true });
      }
      function step(dt) {
        const V = S.V, G = gain(V); clock += dt; deaf = Math.max(0, deaf - dt); if (cur) cur.t += dt;
        el = el.filter(e => { e.w -= dt; if (e.w > 0) return true; if (e.back) { e.r += (e.r0 || e.r) * 0; e.life = (e.life || 0) + dt; return e.life < .7; } if (!e.dead || V < 800) e.r = Math.sqrt(Math.max(0, e.r * e.r - 2 * .55 * V * dt)); else { e.life = (e.life || 0) + dt; e.r = Math.max(6, e.r - 6 * dt); return e.life < 1; } if (e.r > 1.1) return true; if (G > 0) { const f = flashes.find(q => !q.visible) || flashes[0]; f.visible = true; f.life = .3; f.position.set(e.x, Math.cos(e.a) * 1.2, Math.sin(e.a) * 1.2); f.size = 4 + 2.2 * Math.min(G, 5); const n = Math.round(clamp(G * 1.6, 1, 7)); for (let i = 0; i < n && io.length < 1400; i++) io.push({ x: e.x + (rnd() - .5) * 3, r: 1.3 + rnd() * .8, a: rnd() * TAU, w: 0, v: 1 }); if (V >= 800 && V < 1300 && !spread) spread = { x: e.x, l: 0, t: 0, rows: 0 }; } return false; });
        if (spread) { spread.t += dt; spread.l = Math.min(130, spread.l + 420 * dt); while (spread.rows * 5 < spread.l && spread.rows < 26) { spread.rows++; for (const s of [-1, 1]) { const x = spread.x + s * spread.rows * 5; if (Math.abs(x) < L0 - 1) for (let i = 0; i < 7; i++) io.push({ x: x + (rnd() - .5) * 4, r: 1.4 + rnd() * .6, a: rnd() * TAU, w: 0, v: .8 }); } } if (spread.t > 1.1) spread = null; }
        io = io.filter(e => { e.w -= dt; if (e.w > 0) return true; if (e.back) { e.life = (e.life || 0) + dt; return e.life < .7; } e.r = Math.sqrt(e.r * e.r + 2 * .085 * Math.max(V, 60) * dt * e.v); return e.r < R0 - .4; }); if (io.length > 1450) io.splice(0, io.length - 1450);
        for (const f of flashes) if (f.visible) { f.life -= dt; if (f.life <= 0) f.visible = false; } pulses = pulses.filter(p => p.t > clock - 12); st.step(dt);
      }
      function show() {
        const V = S.V, wr = (m, L, k) => { let n = 0; for (const e of L) { if (e.w > 0 || n >= m.instanceMatrix.count) continue; const s = e.life ? Math.max(.05, 1 - e.life / .8) : k; M4.makeScale(s, s, s).setPosition(e.x, e.r * Math.cos(e.a), e.r * Math.sin(e.a)); m.setMatrixAt(n++, M4); } m.count = n; m.instanceMatrix.needsUpdate = true; }; wr(eM, el, 1); wr(iM, io, 1); field.scale.set(1, 2 * L0, 1); field.material.opacity = clamp((V - 250) / 900, 0, 1) * .2;
        const glow = V >= 1300 ? .75 + .2 * Math.sin(clock * 37) * Math.sin(clock * 11) : spread ? Math.max(0, 1 - spread.t / 1.1) : 0, l = V >= 1300 ? 2 * L0 : spread ? Math.min(2 * L0, 2 * spread.l) : 0, x0 = V >= 1300 || !spread ? 0 : (Math.max(-L0, spread.x - spread.l) + Math.min(L0, spread.x + spread.l)) / 2, l1 = V >= 1300 || !spread ? l : Math.min(L0, spread.x + spread.l) - Math.max(-L0, spread.x - spread.l); burst.forEach((m, i) => { m.visible = glow > .01; m.scale.set(1, Math.max(.1, l1), 1); m.position.x = x0; m.material.opacity = glow * [.9, .3, .1][i]; }); for (const f of flashes) if (f.visible) { const q = f.life / .3; f.scale.setScalar(f.size * (.5 + .7 * q)); f.material.opacity = q; }
        ball.visible = !!cur && cur.t >= 0 && cur.t < cur.dur; if (ball.visible) { const u = cur.t / cur.dur; ball.position.set(...cur.A.map((v, i) => v + (cur.B[i] - v) * u)); ball.material.color.set(KIND[cur.k][1]); ball.scale.setScalar(cur.k === 'alpha' ? 1.5 : .8); } sc.invalidate();
      }

      // ---------- reader for crystals ----------
      const read = Sh.group(), chipM = new T3.MeshStandardMaterial({ color: '#aeb9c2', roughness: .5, emissive: '#2f7bff', emissiveIntensity: 0 }), pan3 = new T3.MeshStandardMaterial({ color: '#59636b', metalness: .85, roughness: .4, emissive: '#ff5a1e', emissiveIntensity: 0 }), glass = new T3.MeshStandardMaterial({ color: '#9fc4dd', transparent: true, opacity: .2, roughness: .1 }), cathode = new T3.MeshStandardMaterial({ color: '#8a6d2f', metalness: .4, roughness: .5, transparent: true, opacity: .85 }), black = new T3.MeshStandardMaterial({ color: '#20262c', roughness: .7 }); read.visible = false; sc.add(read);
      const chip = Sh.box(13, 13, 3.6, chipM, [0, 0, 2.6]); { const strip = Sh.box(64, 18, 1.6, pan3, [0, 0, 0]); read.add(strip, chip); for (const s of [-1, 1]) read.add(Sh.box(9, 24, 14, black, [s * 36, 0, -4])); const pm = Sh.group(new T3.Mesh(new T3.CylinderGeometry(17, 17, 44, 60, 1, true), glass), new T3.Mesh(new T3.CylinderGeometry(16.6, 16.6, 1, 60), cathode)); pm.children[0].position.y = 22; pm.children[1].position.y = 1; for (let i = 0; i < 5; i++) { const d = new T3.Mesh(new T3.CylinderGeometry(9, 9, .8, 40, 1, false, .3 + i * .9, 4.4), brass); d.position.y = 11 + i * 6; pm.add(d); } const base = new T3.Mesh(new T3.CylinderGeometry(17.4, 17.4, 8, 60), black); base.position.y = 48; pm.add(base); pm.rotation.x = Math.PI / 2; pm.position.z = 26; read.add(pm); }
      const lamps = Sh.group(); for (const s of [-1, 1]) { const L = new T3.Mesh(new T3.CylinderGeometry(3.2, 3.2, 9, 30), new T3.MeshBasicMaterial({ color: '#59e87a', toneMapped: false })); L.position.set(s * 23, 0, 15); L.rotation.z = s * 1.05 + Math.PI / 2 * 0; lamps.add(L); const cone = Sh.cone([s * 20, 0, 13.5], [[-6 * s, -6, 4.4], [6 * s, -6, 4.4], [6 * s, 6, 4.4], [-6 * s, 6, 4.4]], 0x3bff6a, .16); lamps.add(cone); } read.add(lamps); const halo = soft('#4f8dff', 46), rays = App.streaks(160); halo.position.set(0, 0, 5); read.add(halo, rays.obj); let owe = 0;
      const curve = o => DO.glow({ dose: 1, days: S.days, anneal: S.pre ? 100 : 0, ...o }), sum = (g, a = 150, b = 300) => g.reduce((s, q) => s + (q[0] >= a && q[0] <= b ? q[1] * .3 : 0), 0), osl = t => .75 * Math.exp(-t / 1.1) + .25 * Math.exp(-t / 9), FULL = Math.max(...DO.glow({ dose: 1 }).map(q => q[1]));
      const lightNow = () => { if (S.how === 'osl') return S.shine > 0 ? osl(S.shine) : 0; const g = curve(), i = clamp(Math.round((S.T - 20) / 1.5), 0, g.length - 1); return S.T <= 21 ? 0 : g[i][1] / FULL; }, left = () => DO.TRAPS.map(([E, s, g]) => { const kT = 8.617e-5; let n = Math.exp(-s * Math.exp(-E / kT / 293) * S.days * 86400); if (S.pre) n *= Math.exp(-s * Math.exp(-E / kT / 373) * 600); if (S.how === 'osl') return n * osl(S.shine); for (let T = 293; T < S.T + 273; T += 1.5) n *= Math.exp(-s * Math.exp(-E / kT / T) * .3); return n; });

      function tick(t, dt) {
        if (!ready) return; const run = S.play && !App.still.matches; dt = Math.min(dt, .05); if (is('gas')) { if (run) { next -= dt; if (next <= 0 && S.V < 1300) { fire(); next = S.V >= 800 ? 1.1 + rnd() * 2 : 1.5 + rnd() * 1.6; } step(dt); show(); scope.redraw(); } }
        if (is('glow')) { const L = lightNow(); chipM.emissiveIntensity = 2.6 * L; halo.material.opacity = Math.min(1, L * 1.1); halo.visible = L > .005; pan3.emissiveIntensity = S.how === 'tld' ? clamp((S.T - 120) / 260, 0, 1) * .75 : 0; if (run) { owe += L * 60 * dt; while (owe > 1) { owe--; const u = rnd() * TAU, z = .35 + .65 * rnd(), m = Math.sqrt(1 - z * z), a = [rnd() * 10 - 5, rnd() * 10 - 5, 4.6], k = 22 / z; rays.add(a, [a[0] + m * Math.cos(u) * Math.min(k, 40), a[1] + m * Math.sin(u) * Math.min(k, 40), a[2] + z * Math.min(k, 40)], [.35, .6, 1], { v: 90, tail: 5 }); } } rays.step(dt); sc.invalidate(); }
      }

      // ---------- pictures ----------
      function paintScope(g, w, H) {
        if (is('gas')) { const x0 = 44, x1 = w - 12, y1 = H - 26, y0 = 64, Y = v => y1 - clamp(Math.log10(Math.max(v, 10)) - 1, 0, 9) / 9 * (y1 - y0), X = t => x1 - (clock - t) / 12 * (x1 - x0); g.fillStyle = 'rgba(130,160,195,.13)'; g.fillRect(x0, Y(NOISE), x1 - x0, y1 - Y(NOISE)); for (const e of [2, 4, 6, 8, 10]) { pen.line(g, [[x0, Y(10 ** e)], [x1, Y(10 ** e)]], { color: 'rgba(130,160,195,.2)', width: 1 }); pen.text(g, '10', x0 - 12, Y(10 ** e), { size: 11, color: DIM, align: 'right' }); pen.text(g, String(e), x0 - 11, Y(10 ** e) - 5, { size: 8.5, color: DIM }); } if (S.V >= 1300) { g.fillStyle = 'rgba(143,157,255,.35)'; g.fillRect(x0, Y(6e9), x1 - x0, y1 - Y(6e9)); pen.text(g, 'continuous discharge', (x0 + x1) / 2, (y0 + y1) / 2, { size: 14, bold: true, align: 'center', color: '#ffffff' }); return; } for (const p of pulses) { const x = X(p.t); if (x < x0 || p.t > clock) continue; if (p.lost) { pen.text(g, '×', x, y1 - 24, { size: 15, bold: true, align: 'center', color: '#ff7a7a' }); continue; } if (S.V >= 800) { g.fillStyle = 'rgba(255,122,122,.13)'; g.fillRect(x, y0, Math.min(x1 - x, 1.5 / 12 * (x1 - x0)), y1 - y0); } pen.line(g, [[x, y1], [x, Y(p.size)]], { color: p.size > NOISE ? KIND[p.k][1] : 'rgba(220,232,243,.45)', width: 3 }); } pen.text(g, 'lost in the noise', x0 + 6, y1 - 9, { size: 11.5, color: INK, halo: '#122138' }); pen.line(g, [[x0, y1], [x1, y1]], { color: DIM, width: 1 }); pen.text(g, 'last 12 seconds, slowed down', x1, H - 9, { size: 11, align: 'right', color: DIM }); }
        if (is('glow')) paintBands(g, w, H); if (is('cal')) paintDial(g, w, H);
      }
      function paintBands(g, w, H) { const yc = 62, yv = H - 30, n = left(), x0 = 16, x1 = w - 16; g.fillStyle = 'rgba(62,151,234,.3)'; g.fillRect(x0, yc - 14, x1 - x0, 14); g.fillStyle = 'rgba(62,151,234,.5)'; g.fillRect(x0, yv, x1 - x0, 16); pen.text(g, 'free electrons', x0 + 6, yc - 7, { size: 11, color: INK }); pen.text(g, 'electrons in their places', x0 + 6, yv + 8, { size: 11, color: INK }); const E = DO.TRAPS.map((t, i) => [.16, .23, .3, .38, .46][i]), Y = e => yc + e * (yv - yc), tw = (x1 - x0) * .6 / 5; n.forEach((v, i) => { const x = x0 + (x1 - x0) * .06 + i * tw * 1.12, y = Y(E[i]); pen.line(g, [[x, y], [x + tw * .8, y]], { color: '#dce8f3', width: 2 }); const N = 5; for (let j = 0; j < N; j++) { const on = v * N > j + .5; g.beginPath(); g.arc(x + (j + .5) * tw * .8 / N, y - 5, 3.2, 0, 7); g.fillStyle = on ? WAX : 'rgba(220,232,243,.16)'; g.fill(); } pen.text(g, S.how === 'tld' ? [65, 105, 140, 178, 207][i] + '°' : '', x + tw * .4, y + 11, { size: 11, align: 'center', color: DIM }); }); const xc = x0 + (x1 - x0) * .83, yr = Y(.72); pen.line(g, [[xc - 18, yr], [xc + 18, yr]], { color: '#5f9bff', width: 2.5 }); pen.text(g, 'light centre', xc, yr + 12, { size: 11, align: 'center', color: '#9fc2ff' }); const L = lightNow(); pen.arrow(g, xc, yc + 2, xc, yr - 4, { color: L > .02 ? '#8fb6ff' : 'rgba(143,182,255,.3)', width: 1.5 + 3 * L, head: 8 }); pen.text(g, L > .02 ? 'blue light' : '', xc - 7, (yc + yr) / 2, { size: 12, align: 'right', color: '#9fc2ff' }); pen.text(g, S.how === 'tld' ? 'traps empty at' : 'traps', x0 + (x1 - x0) * .06, Y(.6), { size: 11, color: DIM }); }
      function paintDial(g, w, H) { const r = DO.calibrator(S.MBq, S.nuc, S.key, { box: S.box, cu: S.cu }), err = r / S.MBq - 1, y0 = 50, dh = Math.min(92, H * .4); g.fillStyle = '#0a1a12'; g.fillRect(14, y0, w - 28, dh); g.strokeStyle = 'rgba(143,216,162,.5)'; g.lineWidth = 1.5; g.strokeRect(14, y0, w - 28, dh); pen.text(g, `key: ${S.key}`, 26, y0 + 15, { size: 12.5, color: '#8fd8a2' }); pen.text(g, sig(r, 4) + ' MBq', w - 28, y0 + dh * .6, { size: Math.min(36, dh * .44), bold: true, align: 'right', color: '#9ff0b4' }); const yb = y0 + dh + 46, X = e => w / 2 + clamp(e, -.6, .6) / .6 * (w / 2 - 26); g.fillStyle = 'rgba(130,160,195,.18)'; g.fillRect(X(-.6), yb - 7, X(.6) - X(-.6), 14); g.fillStyle = 'rgba(95,200,130,.5)'; g.fillRect(X(-.05), yb - 7, X(.05) - X(-.05), 14); for (const e of [-.5, -.25, 0, .25, .5]) pen.text(g, (e > 0 ? '+' : e < 0 ? '−' : '') + Math.abs(100 * e) + ' %', X(e), yb + 20, { size: 11, align: 'center', color: DIM }); g.fillStyle = Math.abs(err) < .05 ? '#8fd8a2' : '#ff7a7a'; g.beginPath(); g.moveTo(X(err), yb + 6); g.lineTo(X(err) - 8, yb - 16); g.lineTo(X(err) + 8, yb - 16); g.fill(); pen.text(g, `error ${err > 0 ? '+' : err < 0 ? '−' : ''}${Math.abs(100 * err) > 200 ? fmt(Math.abs(100 * err)) : sig(Math.abs(100 * err), 2)} %, allowed 5 %`, w / 2, yb + 42, { size: 13, align: 'center', color: Math.abs(err) < .05 ? '#8fd8a2' : '#ff9a9a' }); }
      function paintBench(g, w, H, t) {
        const X = cm => 40 + (Math.log10(cm) - Math.log10(5)) / 2 * (w - 80), rate = truth(), y0 = H - 46, xs = 22; const G = g.createRadialGradient(xs, y0 - 20, 4, xs, y0 - 20, w * .8); G.addColorStop(0, 'rgba(255,225,77,.5)'); G.addColorStop(.3, 'rgba(255,200,77,.13)'); G.addColorStop(1, 'rgba(255,200,77,0)'); g.fillStyle = G; g.fillRect(0, 46, w, H - 46); pen.line(g, [[8, y0], [w - 8, y0]], { color: DIM, width: 1.5 }); for (const cm of [5, 10, 20, 50, 100, 200, 500]) { pen.line(g, [[X(cm), y0], [X(cm), y0 + 6]], { color: DIM, width: 1.2 }); pen.text(g, cm >= 100 ? cm / 100 + ' m' : cm + ' cm', X(cm), y0 + 17, { size: 11, align: 'center', color: DIM }); }
        g.fillStyle = '#59636b'; g.fillRect(8, y0 - 26, 28, 26); g.fillStyle = '#20262c'; g.fillRect(14, y0 - 26, 16, 20); g.fillStyle = WAX; g.fillRect(17, y0 - 30, 10, 18); const x = X(S.d); pen.line(g, [[x, y0], [x, 56]], { color: 'rgba(255,225,77,.55)', width: 1.4, dash: [4, 4] }); pen.text(g, `true: ${dr(rate)}`, clamp(x, 74, w - 74), 60, { size: 13.5, bold: true, align: 'center', color: WAX, halo: '#122138' });
        const ids = Object.keys(MET), top = 78, room = y0 - 44 - top, tall = room > 250, rh = tall ? room / 3 : room; ids.forEach((m, i) => { const [n, , , lo] = MET[m], v = shown(m, rate), gw = tall ? w - 28 : (w - 44) / 3, gx = tall ? 14 : 14 + i * (gw + 8), gy = tall ? top + i * rh : top, gh = tall ? rh - 8 : Math.min(rh, 150), r = tall ? Math.min(gh * .62, gw * .24) : Math.min(gw * .4, gh * .42), cx = tall ? gx + 22 + r : gx + gw / 2, cy = tall ? gy + gh / 2 + r * .42 : gy + 30 + r, ok = v > rate * .75 && v < rate * 1.3; g.fillStyle = 'rgba(10,20,34,.82)'; g.beginPath(); g.roundRect(gx, gy, gw, gh, 8); g.fill(); g.strokeStyle = ok ? 'rgba(143,216,162,.8)' : 'rgba(255,122,122,.85)'; g.lineWidth = 1.5; g.stroke();
          const A = q => Math.PI * (1 + clamp((Math.log10(Math.max(q, .01)) + 1) / 7, 0, 1)); g.strokeStyle = 'rgba(220,232,243,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, Math.PI, TAU); g.stroke(); for (let e = -1; e <= 6; e++) { const a = A(10 ** e); pen.line(g, [[cx + r * Math.cos(a), cy + r * Math.sin(a)], [cx + r * .87 * Math.cos(a), cy + r * .87 * Math.sin(a)]], { color: DIM, width: 1.3 }); if (e % 3 === 0 && r > 34) pen.text(g, ['1 µ', '1 m', '1'][e / 3], cx + r * .66 * Math.cos(a), cy + r * .66 * Math.sin(a), { size: 10.5, align: 'center', color: DIM }); } const at = A(rate); g.fillStyle = WAX; g.beginPath(); g.arc(cx + r * 1.08 * Math.cos(at), cy + r * 1.08 * Math.sin(at), 3.4, 0, 7); g.fill(); const a = A(v || .01); pen.line(g, [[cx, cy], [cx + r * .93 * Math.cos(a), cy + r * .93 * Math.sin(a)]], { color: ok ? '#8fd8a2' : '#ff7a7a', width: 2.8 }); g.fillStyle = INK; g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill();
          const word = ok ? 'right' : !v ? 'too dull' : v < .1 * rate ? 'overrun' : 'reads low', val = v ? dr(v) : 'below ' + dr(lo); if (tall) { const tx = cx + r + 26; pen.text(g, n, tx, gy + gh * .26, { size: 14, bold: true, color: '#ffffff' }); pen.text(g, val, tx, gy + gh * .53, { size: 17, bold: true, color: ok ? '#8fd8a2' : '#ff9a9a' }); pen.text(g, word, tx, gy + gh * .78, { size: 12.5, color: DIM }); } else { pen.text(g, n, gx + gw / 2, gy + 14, { size: 12.5, bold: true, align: 'center', color: '#ffffff' }); pen.text(g, val, gx + gw / 2, cy + 18, { size: 13, bold: true, align: 'center', color: ok ? '#8fd8a2' : '#ff9a9a' }); } });
      }
      const dr = v => v >= 1e6 ? sig(v / 1e6, 2) + ' Sv/h' : v >= 1000 ? sig(v / 1000, 2) + ' mSv/h' : v < .005 ? '0 µSv/h' : sig(v, 2) + ' µSv/h', truth = () => 10 ** S.act * .15 / (S.d / 100) ** 2 + .1;
      function paintFilm(g, w, H) { const [, E, b, mSv, sharp] = HITS[S.hit], F = DO.badge(mSv, E, b), x0 = 14, W0 = w - 28, y0 = 50, fh = Math.max(60, H - y0 - 52), fw = W0 / 5, bright = d => Math.round(236 * 10 ** (-(d - .2) * .62)) + 8, cv = document.createElement('canvas'), n = 200; cv.width = n; cv.height = 1; const k = cv.getContext('2d'), im = k.createImageData(n, 1), soft_ = sharp ? .001 : .16; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 5, j = Math.floor(u), f = u - j; let d = F[Math.min(4, j)][1]; if (j > 0 && f < soft_) d = lerp((F[j - 1][1] + d) / 2, d, IL.smoothstep(0, soft_, f)); if (j < 4 && f > 1 - soft_) d = lerp(d, (F[j + 1][1] + d) / 2, IL.smoothstep(1 - soft_, 1, f)); const v = bright(d); im.data.set([v, v * .98, v * .93, 255], 4 * i); } k.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(cv, x0, y0, W0, fh); g.imageSmoothingEnabled = false; g.strokeStyle = 'rgba(220,232,243,.5)'; g.lineWidth = 1; g.strokeRect(x0, y0, W0, fh); F.forEach((f, i) => { const x = x0 + (i + .5) * fw, v = bright(f[1]); pen.text(g, sig(f[1], 2), x, y0 + fh / 2, { size: 13, bold: true, align: 'center', color: v > 110 ? '#10202f' : '#ffffff' }); pen.text(g, ['Window', '0.5 mm', '3 mm', '1 mm', 'Lead'][i], x, y0 + fh + 13, { size: 11.5, align: 'center', color: INK }); pen.text(g, ['open', 'plastic', 'plastic', 'dural', 'and tin'][i], x, y0 + fh + 27, { size: 11.5, align: 'center', color: DIM }); }); }

      // ---------- machines ----------
      function badge3() { if (!badge) badge = c.machine('a', { parts: { mtbadge: {} }, floor: null, view: { dir: [.3, .25, 1], fill: .95 }, light: [-.6, 1.1, 1.2], set: { flow: 'mtbadge.rays', names: false }, hint: 'Click a badge or a filter' }); }
      function cal3() { if (!cal) cal = c.machine('a', { parts: { mtcal: {} }, floor: 0, view: { dir: [.35, .36, 1], fill: .95 }, light: [-.6, 1.2, 1], cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 90 }, set: { cut: 'half', flow: 'mtcal.gamma', names: false }, hint: 'Click a part', info: { 'mtcal.display': () => ({ d: [['Shows now', sig(DO.calibrator(S.MBq, S.nuc, S.key, { box: S.box, cu: S.cu }), 4) + ' MBq']] }), 'mtcal.copper': () => ({ d: [['In place', S.cu ? 'yes' : 'no']] }) } }); }

      // ---------- questions ----------
      const done = {}, said = {}; const order = (L, s) => { const r = IL.rng(s * 31 + 7), a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      function board() {
        if (is('badge')) { const [n, , , mSv, , why] = HITS[S.hit], key = 'h' + S.hit; pan.replaceChildren(...[h('p.stem', null, 'What hit this badge?'), h('div.q', null, order(HITS.map(q => q[0]), S.hit + 1).map(t => h('button.opt' + (said[key] === t ? (t === n ? '.ok' : '.no') : ''), { type: 'button', onclick: () => { said[key] = t; if (t === n) done[key] = true; board(); c.touch(); } }, t))), said[key] ? h('p.whyf', { html: (said[key] === n ? 'Right. ' : 'No. Compare the first field with the last one, then the two plastic fields. ') + (said[key] === n ? inline(why) + (S.hit < 5 ? ` The dose was about ${sig(mSv, 2)} mSv.` : '') : '') }) : null].filter(Boolean)); }
        if (is('pick')) { const [q, right, wrong, why, see] = JOBS[S.job], key = 'j' + S.job; list.replaceChildren(h('ul.qty', null, JOBS.map((j, i) => h('li', null, h('button.opt' + (i === S.job ? '.on' : ''), { type: 'button', onclick: () => { S.job = i; } }, h('span', null, j[0]), h('b', null, done['j' + i] ? '✓' : '')))))); pan.replaceChildren(...[h('p.stem', null, q), h('div.q', null, order([right, ...wrong], S.job + 3).map(t => h('button.opt' + (said[key] === t ? (t === right ? '.ok' : '.no') : ''), { type: 'button', onclick: () => { said[key] = t; if (t === right) done[key] = true; board(); c.touch(); } }, t))), said[key] ? h('p.whyf', { html: said[key] === right ? inline(why + ` [[Read on|${see}]]`) : 'Not the best choice. What does it react to, how fast is it, and what would it miss?' }) : null].filter(Boolean)); }
      }
      function charts() {
        const m = S.mode, vis = (e, on) => { if (e) e.style.display = on ? '' : 'none'; }; if (m !== laid) { laid = m; c.layout(m === 'badge' ? '"a b" 1fr "d c" 1fr / minmax(0,1.05fr) minmax(0,1fr)' : m === 'pick' ? '"a c" 1fr / minmax(0,1.05fr) minmax(0,1fr)' : '"a b" 1fr "a c" 1fr / minmax(0,1.05fr) minmax(0,1fr)'); }
        vis(sc.el, is('gas', 'glow')); vis(bench.el, is('dead')); vis(list, is('pick')); vis(badge && badge.el, is('badge')); vis(cal && cal.el, is('cal')); vis(cb.el, !is('badge', 'pick')); vis(film.el, is('badge')); vis(resp.el, is('badge')); vis(scope.el, is('gas', 'glow', 'cal')); vis(pan, is('badge', 'pick', 'dead')); const hint = sc.el.querySelector('.hint'); if (hint) hint.textContent = is('gas') ? 'The tube is cut open. Drag to turn' : 'Drag to turn'; tube.visible = is('gas'); read.visible = is('glow'); lamps.visible = S.how === 'osl' && S.shine > 0;
        if (m === 'gas') { const V = Array.from({ length: 146 }, (_, i) => 5 + i * 10), P = S.src === 'mix' ? ['alpha', 'beta'] : S.src === 'alpha' ? ['alpha'] : [S.src, 'alpha']; cb.caption('Charge from one particle', 'electrons, against the voltage'); cb.set({ x: { label: 'Voltage (V)', min: 0, max: 1450, name: 'Voltage' }, y: { label: '', min: 10, max: 1e11, log: true }, series: P.map(k => ({ name: KIND[k][0], color: k === 'alpha' ? 'var(--c1)' : k === 'beta' ? 'var(--c0)' : 'var(--wax)', width: 2.4, pts: V.map(v => [v, DO.gas(v, PAIRS[k])]) })), marks: [{ x: 100, x2: 300, text: '', fade: .13 }, { x: 800, x2: 1300, text: '', fade: .13 }, { x: S.V, text: '', color: 'var(--wax)' }], points: [{ x: 110, y: 3e10, text: 'chamber', bare: true }, { x: 300, y: 2e9, text: 'proportional', bare: true }, { x: 960, y: 3e10, text: 'Geiger', bare: true }] }); scope.caption('What arrives', region(S.V)[0]); scope.redraw(); }
        if (m === 'dead') { const X = Array.from({ length: 90 }, (_, i) => -1 + i / 89 * 7); cb.caption('Shown against true', 'µSv per hour'); const tick = [[0, '1'], [2, '100'], [4, '10,000']]; cb.set({ x: { label: 'True dose rate (µSv/h)', min: -1, max: 6, ticks: tick, name: 'True, power of ten' }, y: { label: '', min: .01, max: 1e6, log: true }, series: [{ name: 'Perfect', color: 'rgba(220,232,243,.4)', dash: [4, 4], pts: [[-1, .1], [6, 1e6]] }, ...Object.entries(MET).map(([k, q], i) => ({ name: q[0], color: ['var(--c1)', 'var(--c0)', 'var(--c2)'][i], width: 2.4, pts: X.map(e => [e, shown(k, 10 ** e - .1)]).filter(p => p[1] > .01) }))], marks: [{ x: Math.log10(truth()), text: 'here' }], hover: false }); bench.redraw(); const r = truth(), g0 = shown('gm', r); pan.replaceChildren(h('p.stem', null, r > 3e3 && g0 < r / 10 ? 'The Geiger tube has fallen nearly silent' : r < 2 ? 'Far from the source or a weak one' : 'All is well here'), h('p', { html: inline(r > 3e3 && g0 < r / 10 ? `It shows **${dr(g0)}**, the truth is **${dr(r)}**. New particles arrive before the tube has recovered, and each one makes the pause longer. If a meter falls while you walk towards a source, walk back.` : r < 2 ? 'The ion chamber shows nothing. The crystal still hears single photons. To search for a lost drop, take the crystal.' : 'Drag the meters towards the source. Watch which needle turns back first.') })); }
        if (m === 'glow') { if (S.how === 'tld') { const F = DO.glow({ dose: 1 }), G = curve(); cb.caption('Light while heating', '5 °C a second'); cb.set({ x: { label: 'Temperature (°C)', min: 20, max: 350, name: 'Temperature' }, y: { label: 'light', min: 0, max: 1.12 }, series: [...(S.days || S.pre ? [{ name: 'Fresh', color: 'rgba(220,232,243,.45)', dash: [4, 4], pts: F.map(q => [q[0], q[1] / FULL]) }] : []), { name: 'Now', color: 'var(--c0)', width: 2.6, area: .14, pts: G.map(q => [q[0], q[1] / FULL]) }], marks: [{ x: 150, x2: 300, text: 'counted', fade: .07 }, { x: S.T, text: '', color: 'var(--wax)' }], legend: !!(S.days || S.pre) }); } else { const X = Array.from({ length: 100 }, (_, i) => i / 5); cb.caption('Light while lit', 'strong green light, all the time'); cb.set({ x: { label: 'Seconds', min: 0, max: 20, name: 'Time' }, y: { label: 'light', min: 0, max: 1.12 }, series: [{ name: 'Light', color: 'var(--c0)', width: 2.6, area: .14, pts: X.map(t => [t, osl(t)]) }], marks: [{ x: S.shine, text: '', color: 'var(--wax)' }], legend: false }); } scope.caption('Inside the crystal', S.how === 'tld' ? 'heat lifts electrons out of their traps' : 'light lifts electrons out of their traps'); scope.redraw(); }
        if (m === 'badge') { const E = Array.from({ length: 80 }, (_, i) => 15 * (662 / 15) ** (i / 79)), D = ['TLD', 'OSL', 'BeO', 'film', 'diode'], C = ['var(--c0)', 'var(--c3)', 'var(--c2)', 'var(--c1)', 'var(--c4)']; film.caption('The film behind the filters', 'numbers: optical density'); film.redraw(); resp.caption('Reading for the same dose', 'hard gamma rays = 1'); resp.set({ x: { label: 'Photon energy (keV)', min: 15, max: 662, log: true, ticks: [20, 50, 100, 200, 500], name: 'Energy' }, y: { label: '', min: .6, max: 40, log: true, ticks: [[1, '1'], [3, '3'], [10, '10'], [30, '30']] }, series: D.map((k, i) => ({ name: { TLD: 'LiF', OSL: 'Al₂O₃', BeO: 'BeO', film: 'Film', diode: 'Silicon' }[k], color: C[i], width: k === 'film' ? 2.8 : 2, pts: E.map(e => [e, DO.response(k, e)]) })), marks: said['h' + S.hit] === HITS[S.hit][0] && HITS[S.hit][1] ? [{ x: HITS[S.hit][1], text: 'this one' }] : [] }); }
        if (m === 'cal') { const E = Array.from({ length: 120 }, (_, i) => 14 * (1300 / 14) ** (i / 119)), cu = e => S.cu ? Math.exp(-IL.muRho('Cu', e) * 8.96 * .06) : 1, L = DO.lines(S.nuc).filter(l => l[1] > .02); cb.caption('Current for each photon', `sticks: what ${S.nuc} sends out`); cb.set({ x: { label: 'Photon energy (keV)', min: 14, max: 1300, log: true, ticks: [20, 50, 100, 200, 500, 1000], name: 'Energy' }, y: { label: '', min: 0, max: .55, ticks: [[0, '0'], [.2, '0.2'], [.4, '0.4']] }, series: [{ name: 'Chamber', color: 'var(--c2)', width: 2.6, area: .12, pts: E.map(e => [e, DO.well(e) * cu(e)]) }, ...L.map((l, i) => ({ name: 'line' + i, color: 'var(--wax)', width: 3, pts: [[l[0], 0], [l[0], Math.max(.02, l[1] * .3)]] }))], legend: false, hover: false }); scope.caption('The display', `truth: ${S.MBq} MBq ${S.nuc}`); scope.redraw(); }
        board();
      }
      const w_ = (...m) => () => is(...m), NU = Object.keys(DO.KEYS);
      c.console(
        ui.group('Look at', ui.seg('mode', null, [['gas', 'Gas tube'], ['dead', 'Too close'], ['glow', 'Crystals'], ['badge', 'Badges'], ['cal', 'Calibrator'], ['pick', 'Which one?']])),
        ui.group('Set it', ui.slider('V', 'Voltage', 20, 1450, 10, { unit: 'V', when: w_('gas') }), ui.seg('src', 'Radiation', [['alpha', 'Alpha'], ['beta', 'Beta'], ['gamma', 'Gamma'], ['mix', 'Alpha and beta']], { when: w_('gas') }), ui.toggle('play', 'Running', { when: w_('gas', 'glow') }),
          ui.slider('d', 'Distance', 5, 500, 1, { log: true, fmt: v => v >= 100 ? sig(v / 100, 2) + ' m' : v + ' cm', when: w_('dead') }), ui.slider('act', 'Fluorine-18 in the pot', -2, 5, .1, { fmt: v => { const a = 10 ** v; return a >= 1000 ? sig(a / 1000, 2) + ' GBq' : a < 1 ? sig(a * 1000, 2) + ' kBq' : sig(a, 2) + ' MBq'; }, when: w_('dead') }),
          ui.seg('how', 'Read with', [['tld', 'Heat (TLD)'], ['osl', 'Light (OSL)']], { when: w_('glow') }), ui.slider('T', 'Temperature', 20, 350, 1, { unit: '°C', when: () => is('glow') && S.how === 'tld' }), ui.slider('days', 'Waited before reading', 0, 365, 1, { unit: 'days', when: () => is('glow') && S.how === 'tld' }), ui.toggle('pre', '10 minutes at 100 °C first', { when: () => is('glow') && S.how === 'tld' }), ui.slider('shine', 'Light on for', 0, 20, .1, { unit: 's', when: () => is('glow') && S.how === 'osl' }),
          ui.seg('hit', 'Badge', HITS.map((_, i) => [i, String(i + 1)]), { when: w_('badge') }),
          ui.select('nuc', 'In the well', NU.map(k => [k, k]), { when: w_('cal') }), ui.select('key', 'Key pressed', NU.map(k => [k, k]), { when: w_('cal') }), ui.seg('box', 'Container', [['syr', 'Syringe'], ['vial', 'Bottle'], ['amp', 'Ampoule']], { when: w_('cal') }), ui.toggle('cu', 'Copper sleeve', { when: w_('cal') }), ui.slider('MBq', 'True activity', 1, 5000, 1, { log: true, unit: 'MBq', when: w_('cal') })),
        ui.group('Do it', ui.row(ui.button('Send a particle', () => { fire(); if (!S.play) { step(.45); show(); scope.redraw(); } }, { go: true, when: w_('gas') }), ui.button('Heat it', () => { S.T = 20; S.play = true; heating = true; }, { go: true, when: () => is('glow') && S.how === 'tld' }), ui.button('Next badge', () => { S.hit = (S.hit + 1) % HITS.length; }, { go: true, when: w_('badge') }))),
        ui.group('Numbers', ui.read(() => { if (is('gas')) return [['Region', region(S.V)[0]], ['One electron becomes', S.V < 300 ? (S.V < 100 ? 'less than one' : 'one') : S.V > 1300 ? '…' : '× ' + fmt(+(DO.gas(S.V, PAIRS.beta) / PAIRS.beta).toPrecision(2))], ['Alpha against beta', '× ' + fmt(+(DO.gas(S.V, PAIRS.alpha) / DO.gas(S.V, PAIRS.beta)).toPrecision(2)), S.V > 300 && S.V < 620 ? 'ok' : undefined]]; if (is('dead')) return [['True', dr(truth())], ...Object.keys(MET).map(m => { const v = shown(m, truth()); return [MET[m][0], v ? dr(v) : 'nothing', v > truth() * .75 ? 'ok' : 'warn']; })]; if (is('glow')) return S.how === 'tld' ? [['Lost in the counted part', sig(100 * (1 - sum(curve()) / sum(DO.glow({ dose: 1 }))), 2) + ' %'], ['Lost in the whole curve', sig(100 * (1 - sum(curve(), 0, 400) / sum(DO.glow({ dose: 1 }), 0, 400)), 2) + ' %'], ['Read it again?', 'No, it is empty']] : [['Signal left', sig(100 * osl(S.shine), 2) + ' %'], ['One short flash takes', '0.2 %'], ['Read it again?', 'Yes, many times', 'ok']]; if (is('badge')) return [['Badges solved', `${HITS.filter((_, i) => done['h' + i]).length} of ${HITS.length}`], ['Film at 45 keV', '× ' + fmt(DO.response('film', 45))], ['LiF at 45 keV', '× ' + fmt(DO.response('TLD', 45), 1)]]; if (is('cal')) { const r = DO.calibrator(S.MBq, S.nuc, S.key, { box: S.box, cu: S.cu }); return [['Shown', sig(r, 4) + ' MBq'], ['Error', sig(100 * (r / S.MBq - 1), 2) + ' %', Math.abs(r / S.MBq - 1) < .05 ? 'ok' : 'warn'], ['Response, Co-60 = 1', fmt(DO.wellR(S.nuc, { box: S.box, cu: S.cu }), 3)]]; } return [['Solved', `${JOBS.filter((_, i) => done['j' + i]).length} of ${JOBS.length}`]]; })));
      let heating = false; for (let i = 0; i < 4; i++) { clock += 2.6; deaf = 0; pulses.push(...['alpha', 'beta', 'beta', 'alpha'].slice(i, i + 1).map(k => ({ t: clock, k: S.src === 'mix' ? k : S.src, size: 1 }))); } ready = true;
      return {
        update(d) {
          if (d.has('V') || d.has('src') || d.first) { el = []; io = []; spread = null; deaf = 0; pulses.forEach(p => { p.k = S.src === 'mix' ? p.k === 'gamma' ? 'beta' : p.k : S.src; p.lost = false; p.size = DO.gas(S.V, PAIRS[p.k]); }); if (is('gas')) { fire(.42); for (let i = 0; i < 8; i++) step(.04); next = 1.6; show(); } }
          if (d.has('how') && !d.first) { S.T = 185; S.shine = 1; heating = false; } if (is('badge')) badge3(); if (is('cal')) { cal3(); cal.B && cal.B.set({ hide: new Set(['mtcal.syringe', ...(S.cu ? [] : ['mtcal.copper'])]) }); } if ((d.first || d.has('mode')) && is('gas', 'glow')) sc.look(is('gas') ? [66, -196, 100] : [70, -176, 66], is('gas') ? [3, 0, 0] : [0, 0, 24], d.first ? 0 : 500); charts();
        },
        frame(t, dt) { if (heating && is('glow') && S.how === 'tld') { S.T = Math.min(350, Math.round(S.T + 42 * Math.min(dt, .1))); if (S.T >= 350) heating = false; } },
        values: () => ({ region: region(S.V)[0], solved: JOBS.filter((_, i) => done['j' + i]).length, badges: HITS.filter((_, i) => done['h' + i]).length, gm: shown('gm', truth()) / truth(), true_: truth(), err: Math.abs(DO.calibrator(S.MBq, S.nuc, S.key, { box: S.box, cu: S.cu }) / S.MBq - 1), alphaBeta: sig(DO.gas(S.V, PAIRS.alpha) / DO.gas(S.V, PAIRS.beta), 2), now: dr(truth()), gmNow: dr(shown('gm', truth())), wrong: sig(DO.calibrator(S.MBq, S.nuc, S.key, { box: S.box, cu: S.cu }), 3) + ' MBq' }),
      };
    },
  });
  const R = String.raw;
  App.text.meters = {
    read: R`
## Gas: one tube, four instruments
Radiation knocks electrons off gas atoms. A voltage pulls them to a wire. How high the voltage is decides what you own.
| Voltage | Instrument | Good for | Blind to |
| low | nothing useful | | charges meet again |
| [[200 V\|mode=gas;V=200;src=mix]] | {{ion chamber}} | dose and dose rate, tube output, activity | single particles |
| [[500 V\|mode=gas;V=500;src=mix]] | {{proportional counter}} | alpha apart from beta | |
| [[1,000 V\|mode=gas;V=1000;src=mix]] | {{Geiger tube}} | finding contamination | energy, strong fields |
> A Geiger tube counts. It does not measure dose. One click is one click, from a soft or a hard photon.

## When silence is dangerous
After each pulse a Geiger tube is deaf for about a ten-thousandth of a second. [[Very close to a strong source|mode=dead;act=4;d=8]] it never recovers and the needle falls. If the reading drops while you walk towards a source, walk back and take an ion chamber.

## Badges
| | Heated crystal (TLD) | Lit crystal (OSL) | Film | Electronic |
| Reads | weeks later | weeks later | weeks later | at once |
| Smallest dose | 0.05 mSv | 0.01 mSv | 0.1 to 0.2 mSv | 0.001 mSv |
| Read again | no | yes | yes, a picture for ever | log file |
| Reused | yes, after baking | yes | no | yes |
| Weak point | light and dirt | light | heat, damp, soft photons | short pulses, price |
[[Heat a TLD|mode=glow;how=tld]] and it gives its light once. [[Light an OSL badge|mode=glow;how=osl]] and it loses only a fraction of its memory.

## What the filters tell
Behind each filter the badge sees something else. [[Try six badges|mode=badge;hit=0]].
- Dark only behind the open window: beta particles, probably contamination.
- Dark everywhere except behind tin and lead: X-rays as used for films and CT. The softer rays of mammography are paler behind the aluminium alloy too.
- The same everywhere: hard gamma rays.
- Razor-sharp edges: the badge hung still. Nobody wore it.

## Where to wear them
| Place | Tells |
| Trunk, under the apron | the dose to the body |
| Collar, outside the apron | eyes and thyroid |
| Ring, under the glove, towards the source | the fingers |
| Beside the eye nearer to the tube | the lens, in interventional work |

## The calibrator
It measures every dose before it goes into a patient. [[The wrong key|mode=cal;nuc=F-18;key=Tc-99m]] gives a wrong number and no warning. [[Iodine-123 in a bottle|mode=cal;nuc=I-123;key=I-123;box=vial;cu=0]] reads a quarter too low. [[A copper sleeve|mode=cal;nuc=I-123;key=I-123;box=vial;cu=1]] solves it.

Now [[ten jobs, ten meters|mode=pick;job=0]]. The instruments themselves: [[take them apart|@openmt:]].`,
    physics: R`
## Charge in a gas
$$ Q = \frac{m\,D}{W/e} \qquad W/e = 33.97\ \mathrm{J/C} $$
One cubic centimetre of air in a dose of 1 mGy gives 35 picocoulombs. In an open chamber the mass of air changes with the weather:
$$ k_{TP} = \frac{273 + T}{293} \cdot \frac{1013}{p} $$
On a warm day (27 °C) in Karachi's sea-level air the correction is 2 %. In a mountain hospital at 850 hPa it is 19 %.

## Avalanche
In the thin wire's field each electron frees others. The gain is
$$ M = e^{\int \alpha\,dr} $$
= Alpha pulse against beta pulse, now | alphaBeta
In the proportional region that ratio stays as large as it was at the start. In the Geiger region it is one: ultraviolet light from the first avalanche starts the next one, all along the wire. A trace of halogen stops it.

## Dead time
A tube that starts its pause again with every new particle is called paralysable:
$$ m = n\,e^{-n\tau} \qquad \text{not paralysable: } m = \frac{n}{1 + n\tau} $$
$n$ is the true rate, $m$ the measured one. The first formula has a maximum at $n = 1/\tau$ and then falls to zero.
= True dose rate here | now
= The Geiger tube shows | gmNow

## Traps
Radiation lifts electrons into the conduction band. Some fall into traps, in lithium fluoride made by a little magnesium and titanium. The chance to escape per second is
$$ p = s\,e^{-E/kT} $$
A shallow trap empties at room temperature within hours, a deep one holds for decades. This is why the crystal is baked at 100 °C for ten minutes before it is read, and why only the part above 150 °C is counted.

## Energy response
$$ R(E) = \frac{(\mu_{en}/\rho)_{detector}}{(\mu_{en}/\rho)_{tissue}} $$
Lithium fluoride ($Z_{eff}$ 8.2) is close to tissue (7.4). Silver bromide in film is not: at 45 keV it reads 25 times too much. Silicon reads about 8 times too much. Filters and arithmetic correct for that.

## Calibrator
$$ I = A \sum_i y_i\,S(E_i) $$
$y_i$ photons per decay, $S$ the response of the chamber. Below 13 keV nothing gets through the wall. There is a peak near 45 keV: softer photons are stopped by the wall, and harder ones pass through the argon more and more easily. From 200 keV on the response rises slowly.
= The display shows | wrong`,
    build: R`
## Correct for dead time, and know when you cannot
${'```'}python
import numpy as np

tau = 90e-6                                      # s, Geiger tube
n = np.logspace(1, 5.5, 200)                     # true counts per second
m = n * np.exp(-n * tau)                         # what a paralysable tube shows

def true_rate(measured, tau):
    """Lower of the two answers. Above 1/(e tau) there is none."""
    x = measured
    for _ in range(200):
        x = measured * np.exp(x * tau)
    return x

print(round(true_rate(2000, tau)))               # about 2,500
print("largest rate it can ever show:", round(1 / (np.e * tau)), "per second")
assert abs(true_rate(2000, tau) * np.exp(-true_rate(2000, tau) * tau) - 2000) < 1
assert m.max() < 1 / (np.e * tau) * 1.001
${'```'}
The same reading belongs to two dose rates, a low one and a deadly one. Good instruments measure a second quantity, such as the current through the tube, and show "over range".

## The smallest thing you can find
${'```'}python
import math
background = 5.0                                 # counts per second
t = 2.0                                          # s over each spot
B = background * t
detect = (2.71 + 3.29 * math.sqrt(B)) / t        # Currie, for a well-known background
eff, area = 0.20, 50                             # counts per decay, cm2
print(f"{detect:.1f} counts/s above background = {detect / eff / area:.2f} Bq/cm2")
assert 4 < detect < 9
${'```'}
Move the probe twice as fast, and you find 1.5 times less. This is why "slowly" is written in every procedure.

## Read a TLD
${'```'}python
import numpy as np
T = np.arange(20, 350, 1.5)
kB, heat = 8.617e-5, 5.0                         # eV/K, K/s
traps = [(1.13, 5.7e14, .22), (1.41, 7.3e16, .24), (1.36, 6.0e13, 1.0)]   # eV, 1/s, size
light = np.zeros_like(T)
for E, s, n in traps:
    for i, t in enumerate(T):
        p = s * np.exp(-E / kB / (t + 273))
        out = n * (1 - np.exp(-p * 1.5 / heat))
        light[i] += out / (1.5 / heat); n -= out
print("main peak at", T[light.argmax()], "C")
assert 180 < T[light.argmax()] < 230
${'```'}

## Data that leaves a badge
Electronic badges send a time stamp and a dose rate every second. With the position of staff in the room and the log of the C-arm (RDSR), one can say which projection gave the dose. Handle it like patient data: it tells who stood where, and when.

The activity from the calibrator belongs in the image header: ${'`Radionuclide Total Dose (0018,1074)`'} in becquerel, with ${'`Radiopharmaceutical Start DateTime (0018,1078)`'}. A typing error there makes every SUV wrong. Connect the calibrator to the system instead.`,
    try: [['Tell alpha from beta by the size of the pulse', (S, v) => S.mode === 'gas' && S.src === 'mix' && S.V > 300 && S.V < 620], ['Make the Geiger tube read less than a tenth of the truth', (S, v) => S.mode === 'dead' && v.gm < .1], ['Read two of the six badges', (S, v) => S.mode === 'badge' && v.badges >= 2], ['Measure iodine-123 in a bottle within 5 %', (S, v) => S.mode === 'cal' && S.nuc === 'I-123' && S.key === 'I-123' && S.box === 'vial' && v.err < .05], ['Solve five of the ten jobs', (S, v) => S.mode === 'pick' && v.solved >= 5]],
  };
})();
