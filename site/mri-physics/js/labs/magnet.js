// The MR scanner: shells, field, fringe field, gradients, safety.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen } = App, { mag, clamp, TAU, mr } = IL, ISO = { head: ['Head', 1650], chest: ['Chest', 1300], abdo: ['Abdomen', 1120], knee: ['Knee', 480] },
    LAYER = { cover: ['front', 'panel', 'left', 'right', 'rear', 'liner', 'fan'], helium: ['ovc', 'warm', 'mli', 'shield', 'straps', 'vessel', 'helium', 'turret', 'coldhead', 'quench', 'lines', 'monitor', 'feet'], coils: ['former', 'main', 'active', 'switch'], grad: ['gradient', 'shims', 'gcable', 'water'], rf: ['birdcage', 'rfshield', 'rffeed'] };
  const LAY = [['cover', 'Cover'], ['helium', 'Helium'], ['coils', 'Main coils'], ['grad', 'Gradient coils'], ['rf', 'RF body coil']], THINGS = [['pace', 'Pacemaker', .5, -3.3, -3.1], ['tank', 'Oxygen cylinder', 3, 3.5, -2.35], ['watch', 'Watch, bank card', 1, -2.6, 3.4]];
  App.station({
    id: 'magnet', title: 'The field', find: 'magnet superconducting helium quench cryostat shim homogeneity gradient coil slew rate RF coil Faraday cage fringe field stray field 5 gauss line 0.5 mT projectile gradient noise energy',
    lede: 'Thirty thousand times the field of the Earth, always on. Switch its layers on and off, measure the field around it, and see what it does to a steel cylinder.',
    state: { B0: 1.5, shield: true, lay: ['cover', 'helium', 'coils', 'grad', 'rf'], iso: 'head', lines: true, zone: false, grad: 'none', G: 30, slew: 150, dist: 2.2, cyl: false, plot: 'axis', quench: 0 },
    preset(o) { return o.cyl !== undefined ? o : o.dist !== undefined ? { ...o, cyl: true } : ['lay', 'grad', 'iso', 'zone'].some(k => k in o) ? { ...o, cyl: false } : o; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.3fr "a c" 1fr / minmax(0,1.2fr) minmax(0,1fr)'); // The scanner from "Take it apart". The lab's axes: x across, y down, z towards the head, zero in the middle of the magnet
      const NAMES = ['mr.main', 'mr.active', 'mr.helium', 'mr.gradient', 'mr.birdcage', 'mr.coldhead', 'mr.quench', 'mr.headc', 'mr.flex', 'mrgrad.gx', 'mrgrad.gy', 'mrgrad.gz', 'lab.tank'], coilNow = () => ({ d: [['Gradient now', S.G + ' mT/m'], ['Time to get there', fmt(S.G / S.slew * 1000) + ' µs']] }), scaled = () => S.B0 === 1.5 ? {} : { d: [['Field in this lab', S.B0 + ' T'], ['How', 'the 1.5 T magnet with more current. A real one has more wire instead']] };
      const sc = c.machine('a', { parts: { mr: { skip: ['phantom'], whole: ['headc', 'flex', 'spine', 'ttop', 'table', 'bridge'], flows: ['quench'] }, mrgrad: { only: ['gx', 'gy', 'gz'], whole: ['gx', 'gy', 'gz'], flows: ['x', 'y', 'z'] } }, world: { rot: [180, 0, 0] }, floor: -1000, cut: { a: [1, 0, 0], b: [0, 1, 0], at: [0, 0, 0], range: 1000 }, light: [-.55, 1.2, 1], view: { dir: [.85, .5, .9], cut: [.85, .5, .9], fill: .93, list: ['mr.ovc', 'mr.left', 'mr.right', 'mr.front', 'mr.rear', 'mr.quench', 'mr.feet'] }, set: { cut: 'quarter' }, top: matchMedia('(pointer: coarse)').matches ? 60 : 32, hint: matchMedia('(pointer: coarse)').matches ? 'Tap a part to read about it. Drag to turn, pinch to zoom' : 'Click a part to read about it. Drag to turn, scroll to zoom', tick, extra,
        info: { 'mr.main': scaled, 'mr.active': scaled, 'mrgrad.gx': coilNow, 'mrgrad.gy': coilNow, 'mrgrad.gz': coilNow, 'mr.flex': { n: 'Flexible receive coil', w: 'A blanket of small antennas, laid over the chest or belly or wrapped round a knee. The closer the antenna, the stronger the signal.' }, 'lab.pad': { n: 'Mattress', w: 'Foam. It keeps the patient comfortable and away from the wall of the bore.' },
          'lab.tank': () => ({ n: 'Oxygen cylinder', w: 'Steel. Left on the table by somebody in a hurry. Bring it closer with the slider, then let go.', d: M ? [['Field where it lies', sig(M.mag(0, S.dist) * 1000 * q, 2) + ' mT'], ['Pull', sig(mag.pull(M, S.dist).a * q * q, 2) + ' times its weight']] : [] }) } }), plan = c.graphic('b', { cap: 'Scanner room from above', paint: room, onPick: drag, cursor: 'grab' }), ch = c.chart('c', { cap: 'Field along the axis' });
      let M = null, map = null, q = 1, qt = -1, fly = null, ft = 0, away = 0, goal = 0, feet = false, level = 590, turned = true; const mover = new T3.Group(); sc.add(mover); App.patient3d({ add: o => mover.add(...sc.own(o)), get gone() { return sc.gone; }, set dirty(v) { sc.invalidate(); } }, { pose: 'down', organs: ['bone', 'brain'], region: 'all', s: 3.6 });
      /** The lab's own parts: a mattress on the table, and an oxygen cylinder that lies there when it should not. */
      function extra(K) {
        const z0 = S.iso === 'head' ? 1186 : 850; K.part('lab.pad', { sys: 'lab', frame: 'mr:tab', cut: false, pin: [120, -122, 1900] }, p => { p.box('pad#5d6a8c', [412, 44, 3190 - z0], [0, -145, (3190 + z0) / 2], { r: 14, sm: 3 }); if (S.iso !== 'head') p.box('pad#7f8bab', [250, 40, 200], [0, -112, S.iso === 'knee' ? 3040 : 1010], { r: 18, sm: 3 }); });
        K.part('lab.tank', { sys: 'lab', cut: false, pin: [0, -40, 0], look: [.8, .5, .6] }, p => p.in([0, -108, 0], null, () => {
          p.lathe('paint#1d2226', [[0, 320], [52, 320], [64, 304], [65, 290], [65, -150]], null, { ax: 'z', seg: 60 }); p.lathe('paint#eef0ec', [[65, -150], [64, -196], [54, -236], [34, -262], [24, -270], [24, -290], [0, -290]], null, { ax: 'z', seg: 60 }); p.box('brass', [30, 34, 46], [0, 0, -310], { r: 4 }); p.box('alux', [40, 40, 44], [0, 34, -312], { r: 5 }); p.cyl('chrome', 26, 18, [0, 34, -342], { ax: 'z', b: 3 }); p.cyl('black', 17, 26, [0, -30, -312], { b: 4 }); p.cyl('brass', 6, 40, [30, 34, -312], { ax: 'x' }); p.pipe('chrome', [[-22, 10, -296], [-60, 30, -300], [-60, 74, -300], [0, 88, -300], [60, 74, -300], [60, 30, -300], [22, 10, -296]], 5, { bend: 20 });
          p.decal(Kit.label.art('o2', 300, 130, (g, w, h) => { g.fillStyle = '#eef0ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d2226'; g.font = '700 58px Bahnschrift'; g.textAlign = 'center'; g.fillText('OXYGEN', w / 2, 62); g.font = '500 26px Bahnschrift'; g.fillText('Steel. Keep out of MR', w / 2, 104); }), 150, [66, 4, 60], { rot: [0, 90, 0] });
        }));
      }
      const lines = Sh.group(), arrows = Sh.group(), zone = Sh.group(), plume = Sh.group(); sc.add(lines, arrows, zone, plume); const wax = new T3.MeshBasicMaterial({ color: '#ffd21e', depthTest: false, transparent: true, opacity: .92 }), ar = [...Array(9)].map(() => { const a = Sh.arrow(wax, 13); a.traverse(o => { o.renderOrder = 12; }); arrows.add(a); return a; }), puff = [...Array(26)].map((_, i) => { const b = Sh.ball(60, App.beam('#e8f4ff', .16)); b.v = [Math.sin(i * 2.4) * .35, -1 - (i % 5) * .22, Math.cos(i * 1.7) * .35]; plume.add(b); return b; }); sc.own(arrows, plume);
      const lim = () => .5, B = (r, z) => M.mag(Math.abs(r), Math.abs(z)) * 1000 * q, E1 = {}, energy = () => { const k = S.shield ? 1 : 0; return (E1[k] = E1[k] || mag.energy(mag.design(1.5, k)) / 1e6) * (S.B0 / 1.5) ** 2; };
      function build() {
        M = mag.design(S.B0, S.shield ? 1 : 0); while (lines.children.length) lines.remove(lines.children[0]); for (const r0 of [.06, .15, .24, .32]) { const L = mag.line(M, r0, 0, r0 < .1 ? 9 : 16, .05).filter(p => p[0] < 4.6 && Math.abs(p[1]) < 5); for (const w of [-2, -88, 90, 180]) for (const e of [-1, 1]) lines.add(...sc.own(Sh.line(L.map(p => [p[0] * Math.cos(w * Math.PI / 180) * 1000, p[0] * Math.sin(w * Math.PI / 180) * 1000, e * p[1] * 1000]), 0xa893ff, .8))); }
        while (zone.children.length) zone.remove(zone.children[0]); const pr = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI, s = Math.sin(a), k = Math.cos(a); let lo = 1, hi = 26; for (let n = 0; n < 24; n++) { const m = (lo + hi) / 2; M.mag(m * s, m * k) * 1000 > lim() ? lo = m : hi = m; } pr.push([Math.max(.001, lo * s) * 1000, lo * k * 1000]); } zone.add(...sc.own(Sh.spin(pr.reverse(), App.ghost('#ffe14d', { base: .05, rim: .5, pow: 2.2 }))));
        c.run('mag.map', { B0: S.B0, shield: S.shield ? 1 : 0, R: 6, Z: 9, nr: 130, nz: 160, pow: 1.6 }).then(m => { if (c.alive) { map = m; img = null; plan.redraw(); } }).catch(() => {});
      }
      /** What is shown, and where table, patient and cylinder are. */
      function layers(d) {
        const off = LAY.flatMap(([k]) => S.lay.includes(k) ? [] : LAYER[k]), x = S.grad !== 'none'; if (!S.shield) off.push('active'); if (x) off.push('gradient', 'shims', 'liner', 'birdcage', 'rfshield'); if (S.cyl || S.iso !== 'head') off.push('headc'); if (S.cyl || S.iso === 'head') off.push('flex'); if (S.cyl) off.push('spine');
        const hide = new Set([...off.map(i => 'mr.' + i), ...['x', 'y', 'z'].filter(k => S.grad !== k).map(k => 'mrgrad.g' + k), S.cyl ? 'lab.pad' : 'lab.tank']); lines.visible = S.lines && qt < 6; zone.visible = S.zone && q > .5; mover.visible = !S.cyl;
        if (d && !d.first && d.has('iso')) { sc.again('lab', ['lab.pad'.slice(4)]); if ((S.iso === 'knee') !== feet) away = 0; } feet = S.iso === 'knee'; goal = S.cyl ? 0 : feet ? -1380 : ISO[S.iso][1] - 2680; if (!d || d.first || App.still.matches) away = goal; mover.rotation.y = feet ? Math.PI : 0;
        if (sc.ok) { sc.B.set({ hide, names: NAMES, flow: qt >= 0 && qt < 9 ? 'mr.quench' : x ? 'mrgrad.' + S.grad : '' }); sc.B.shift('mr.flex', S.iso === 'knee' ? [0, 20, -340] : [0, 107, 1720 - 2 * 1720 + (S.iso === 'chest' ? 1380 : 1560)]); } grad(); place(); sc.fresh(); sc.invalidate(true);
      }
      function place() { if (sc.ok) { sc.B.shift('mr:tab', [0, 0, away]); sc.B.shift('lab.tank', [0, 0, tankZ() * 1000]); } mover.position.z = feet ? -900 - away : -2680 - away; }
      const tankZ = () => fly ? fly.now : S.hit ? 0 : S.dist;
      function grad() { arrows.visible = S.grad !== 'none' && !S.cyl; ar.forEach((a, i) => { const u = (i / 8 - .5) * 560, L = 230 + u / 280 * 170 * S.G / 45, p = S.grad === 'x' ? [u, 0, 0] : S.grad === 'y' ? [0, u, 0] : [0, -40, u * 2.2]; a.to([p[0], p[1], p[2] - L / 2], [p[0], p[1], p[2] + L / 2]); }); }
      // --- plan of the room ---
      let img = null, hold = null; const pos = Object.fromEntries(THINGS.map(t => [t[0], [t[3], t[4]]])), box = (w, h) => { const k = Math.min(w / 9.4, (h - 30) / 7.5); return { k, x: v => w / 2 + v * k, y: v => 27 + (h - 30) / 2 + v * k }; };
      function room(g2, w, h) {
        const m = box(w, h); if (map) { if (!img || img.w !== w || img.q !== q) { const W = Math.round(w), H = Math.round(h), d = new ImageData(W, H), lv = [.5, 1, 3, 20, 200, 1000]; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const z = Math.abs((i - w / 2) / m.k), r = Math.abs((j - 27 - (h - 30) / 2) / m.k), a = Math.min(158.99, Math.pow(z / 9, .625) * 159), b = Math.min(128.99, Math.pow(r / 6, .625) * 129), i0 = b | 0, j0 = a | 0, u = b - i0, v = a - j0, f = (y, x) => map[y * 130 + x], T = ((f(j0, i0) * (1 - u) + f(j0, i0 + 1) * u) * (1 - v) + (f(j0 + 1, i0) * (1 - u) + f(j0 + 1, i0 + 1) * u) * v) * 1000 * q; let n = 0; for (const l of lv) if (T > l) n++; const p = (j * W + i) * 4, A = [[18, 34, 54], [44, 47, 88], [62, 58, 116], [84, 74, 148], [110, 98, 186], [140, 126, 224], [176, 164, 250]][n]; d.data[p] = A[0]; d.data[p + 1] = A[1]; d.data[p + 2] = A[2]; d.data[p + 3] = 235; } const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').putImageData(d, 0, 0); img = { cv, w, q }; } g2.drawImage(img.cv, 0, 0, w, h); }
        pen.line(g2, [[m.x(-4.5), m.y(-3.6)], [m.x(4.5), m.y(-3.6)], [m.x(4.5), m.y(3.6)], [m.x(-4.5), m.y(3.6)]], { close: true, color: '#c9d6e2', width: 2 }); g2.fillStyle = '#dfe7ee'; g2.fillRect(m.x(-.93), m.y(-1.06), 1.86 * m.k, 2.12 * m.k); g2.fillStyle = '#33506d'; g2.fillRect(m.x(-.93), m.y(-.35), 1.86 * m.k, .7 * m.k); g2.fillStyle = '#aebfce'; g2.fillRect(m.x(-3.2), m.y(-.26), 2.27 * m.k, .52 * m.k); if (M && q > .3) { const a = mag.reach(M, .0005 / q, true), b = mag.reach(M, .003 / q, false); if (a < 4.3) pen.text(g2, '0.5 mT', m.x(a) + 3, m.y(0), { color: '#fff', size: 11 }); if (b < 3.4) pen.text(g2, '3 mT', m.x(0), m.y(b) + 7, { align: 'center', color: '#fff', size: 11 }); }
        for (const [k, name, li] of THINGS) { const [x, z] = pos[k], b = M ? B(z, x) : 0, bad = b > li; g2.beginPath(); g2.arc(m.x(x), m.y(z), 6.5, 0, 7); g2.fillStyle = bad ? '#e8596b' : '#ffffff'; g2.fill(); g2.strokeStyle = '#0c1a2a'; g2.stroke(); pen.text(g2, `${name}, ${sig(b, 2)} mT`, m.x(x) + (x > 1.4 ? -11 : 11), m.y(z), { align: x > 1.4 ? 'right' : 'left', color: bad ? '#ffc3ca' : '#fff', bold: bad, halo: 'rgba(12,26,42,.75)' }); }
      }
      function drag(x, y, ph, v) { const m = box(v.w, v.h), X = (x - v.w / 2) / m.k, Y = (y - m.y(0)) / m.k; if (ph === 'down') { let b = .7; hold = null; for (const t of THINGS) { const d = Math.hypot(pos[t[0]][0] - X, pos[t[0]][1] - Y); if (d < b) { b = d; hold = t[0]; } } } if (hold && ph !== 'hover') { pos[hold] = [clamp(X, -4.4, 4.4), clamp(Y, -3.5, 3.5)]; S.moved = hold; v.redraw(); c.touch(); } if (ph === 'up') hold = null; }
      // --- charts ---
      function chart() {
        if (!M) return; const pts = f => { const r = []; for (let z = 0; z <= 5; z += .05) r.push([z, f(z)]); return r; };
        if (S.plot === 'axis') { const N = mag.design(S.B0, 0); ch.caption('Field along the axis'); ch.set({ x: { label: 'Distance from the centre (m)', min: 0, max: 5, unit: 'm', name: 'Distance' }, y: { label: 'mT', log: true, min: .1, max: 10000 }, series: [{ name: S.shield ? 'with shielding coils' : 'without shielding', color: 'var(--c3)', pts: pts(z => M.mag(0, z) * 1000) }].concat(S.shield ? [{ name: 'without', color: 'var(--c0)', dash: true, pts: pts(z => N.mag(0, z) * 1000) }] : []), marks: [{ y: .5, text: '0.5 mT' }] }); }
        else if (S.plot === 'pull') { ch.caption('Pull on a steel object'); ch.set({ x: { label: 'Distance from the centre (m)', min: .6, max: 4, unit: 'm', name: 'Distance' }, y: { label: 'times its weight', log: true, min: .01, max: 1000 }, series: [{ color: 'var(--c3)', pts: pts(z => mag.pull(M, z).a).filter(p => p[0] >= .6 && p[0] <= 4) }], marks: [{ y: 1, text: 'own weight' }, { x: S.dist, text: 'cylinder' }] }); }
        else if (S.plot === 'even') { const f = (a, R) => (M.field(R * Math.sin(a), R * Math.cos(a))[1] / S.B0 - 1) * 1e6, a = [], b = []; for (let r = -.24; r <= .2401; r += .01) { a.push([r * 100, f(0, Math.abs(r))]); b.push([r * 100, f(Math.PI / 2, Math.abs(r))]); } ch.caption('Evenness before shimming'); ch.set({ x: { label: 'Distance from the centre (cm)', min: -24, max: 24, unit: 'cm', name: 'Position' }, y: { label: 'ppm' }, series: [{ name: 'along the bore', color: 'var(--c3)', pts: a }, { name: 'across', color: 'var(--c0)', pts: b }], marks: [{ y: 0 }] }); }
        else { const G = S.grad === 'none' ? 0 : S.G; ch.caption('Larmor frequency with the gradient on'); ch.set({ x: { label: 'Position (cm)', min: -25, max: 25, unit: 'cm', name: 'Position' }, y: { label: 'shift (kHz)', min: -500, max: 500 }, series: [{ color: 'var(--c3)', pts: [[-25, -.25 * G * mr.GAMMA], [25, .25 * G * mr.GAMMA]] }], marks: [{ y: 0, text: fmt(S.B0 * mr.GAMMA, 2) + ' MHz' }] }); }
      }
      function tick(now, dt) {
        let live = 0; if (Math.abs(goal - away) > .5) { away += (goal - away) * (1 - Math.exp(-dt * 2.6)); if (Math.abs(goal - away) < .6) away = goal; place(); live = 2; }
        if (qt >= 0) {
          qt += dt; q = Math.max(.0005, Math.exp(-Math.pow(qt / 4.2, 2.2))); plume.visible = qt < 11; puff.forEach((b, i) => { const u = (qt * .55 + i / 26) % 1; b.position.set(b.v[0] * u * 900, -1540 + b.v[1] * u * 1500, 576 + b.v[2] * u * 900); b.scale.setScalar(.5 + 5 * u); b.material.opacity = .2 * (1 - u) * (qt < 9 ? 1 : 0); }); lines.children.forEach(l => { l.material.opacity = .8 * q; });
          const lv = Math.max(-860, 590 - 1450 * clamp((qt - .8) / 8, 0, 1)); if (level - lv > 90 || lv === -860 && level !== lv) { level = lv; sc.again('mr', ['helium'], { level }); } if (Math.floor(qt * 6) !== Math.floor((qt - dt) * 6)) { plan.redraw(); c.touch(); } live = 1; if (qt > 9 && qt - dt <= 9) layers({ has: () => false }); if (qt > 12) { qt = -2; plume.visible = false; App.toast('Field gone. Refilling helium and ramping up takes days and can cost as much as a car.'); }
        } else plume.visible = false;
        if (fly) { ft += dt * .8; const p = fly.path; let i = 0; while (i < p.length - 1 && p[i][0] < ft) i++; fly.now = i === p.length - 1 ? Math.max(0, fly.end - (ft - fly.t) * fly.v) : p[i][1]; place(); if (fly.now <= 0) fly = null; live = 2; } return live;
      }
      function letGo() { if (!S.cyl) { S.cyl = true; } S.hit = 0; const f = mag.fly(M, S.dist); if (q < .9) { App.toast('The field is off. Nothing happens.'); return; } if (!isFinite(f.t) || !f.v) { App.toast(`At ${fmt(S.dist, 1)} m the pull is ${sig(mag.pull(M, S.dist).a, 2)} times its weight. It stays on the floor. Come closer.`); return; } fly = { ...f, now: S.dist, end: f.path[f.path.length - 1][1] }; ft = 0; S.hit = f.v; c.touch(); const A = App.sound && App.audio(); if (A) { const o = A.createOscillator(), g2 = A.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(95, A.currentTime + f.t / .8); g2.gain.setValueAtTime(0, A.currentTime); g2.gain.setValueAtTime(.5, A.currentTime + f.t / .8); g2.gain.exponentialRampToValueAtTime(.001, A.currentTime + f.t / .8 + .7); o.connect(g2).connect(A.destination); o.start(); o.stop(A.currentTime + f.t / .8 + .8); } }
      let En = 0; const full = () => { q = 1; qt = -1; if (level !== 590) { level = 590; sc.again('mr', ['helium'], { level }); } };
      /** The 0.5 mT surface is far larger than the scanner: step back to see it, and come back afterwards. */
      function far(ms = 900) { if (!sc.ok) return; if (!S.zone) { if (S.cyl) sc.look([4300, -1700, -4300], [60, 60, -930], ms); else sc.B.home(ms); return; } const D = 2.9 * mag.reach(M, .0005, true) * 1000; sc.look([D * .52, -D * .36, -D * .78], [0, 0, 0], ms); }
      c.console(ui.group('Magnet', ui.seg('B0', 'Field', [[.55, '0.55 T'], [1.5, '1.5 T'], [3, '3 T'], [7, '7 T']]), ui.toggle('shield', 'Active shielding'), ui.row(ui.button('Quench', () => { if (q < .9) return; qt = 0; S.quench++; layers({ has: () => false }); }), ui.button('Ramp up', () => { full(); img = null; build(); layers({ has: () => false }); chart(); c.touch(); }))), ui.group('Show', ui.seg('lay', 'Layers', LAY, { multi: true }), ui.toggle('lines', 'Field lines'), ui.toggle('zone', '0.5 mT surface')), ui.group('Patient', ui.seg('iso', 'Centre on', Object.entries(ISO).map(([k, v]) => [k, v[0]]))), ui.group('Gradients', ui.seg('grad', null, [['none', 'Off'], ['x', 'x'], ['y', 'y'], ['z', 'z']]), ui.slider('G', 'Strength', 5, 80, 5, { unit: 'mT/m' }), ui.slider('slew', 'Slew rate', 50, 200, 10, { unit: 'T/m/s' })), ui.group('Projectile', ui.toggle('cyl', 'Oxygen cylinder on the table'), ui.slider('dist', 'Distance to the centre', 1.1, 2.9, .1, { unit: 'm' }), ui.row(ui.button('Let go', letGo, { go: true }))),
        ui.group('Chart', ui.seg('plot', null, [['axis', 'Fringe field'], ['pull', 'Pull'], ['even', 'Evenness'], ['freq', 'Gradient']])), ui.group('Numbers', ui.read(() => M ? [['Proton frequency', fmt(S.B0 * mr.GAMMA * (q > .99 ? 1 : q), 2) + ' MHz'], ['Extra spins along the field', fmt(3.3 * S.B0 * q, 1) + ' per million'], ['0.5 mT, axis and side', `${fmt(mag.reach(M, .0005, true), 1)}, ${fmt(mag.reach(M, .0005, false), 1)} m`], ['Unevenness, 40 cm sphere', fmt(M.ppm(.2)) + ' ppm'], ['Stored energy', fmt(En, 1) + ' MJ'], ['Gradient rise time', fmt(S.G / S.slew * 1000) + ' µs'], ['Pull on the cylinder', sig(mag.pull(M, S.dist).a * q * q, 2) + ' × weight'], S.hit ? ['Speed on impact', fmt(S.hit * 3.6) + ' km/h', 'warn'] : null] : [])));
      return { update(d) { const m = d.first || d.has('B0') || d.has('shield'); if (m) { full(); build(); En = energy(); } if (d.has('dist') && !d.first && !S.cyl) S.cyl = true; if (d.has('dist') || d.has('cyl')) { if (!fly) S.hit = 0; else if (d.has('dist') || !S.cyl) { fly = null; S.hit = 0; } } if (m || ['lay', 'lines', 'zone', 'iso', 'grad', 'G', 'slew', 'dist', 'cyl'].some(k => d.has(k))) layers(d); if (!d.first && (d.has('zone') || d.has('cyl') || S.zone && m)) far(); else if (d.first && (S.zone || S.cyl)) far(0); if (d.has('grad') && !d.first && S.grad !== 'none' && S.plot !== 'freq') S.plot = 'freq'; chart(); }, values: () => ({ f: fmt(S.B0 * mr.GAMMA, 2) + ' MHz', five: M ? fmt(mag.reach(M, .0005, true), 1) + ' m' : '', ppm: M ? fmt(M.ppm(.2)) + ' ppm' : '', E: fmt(En, 1) + ' MJ', v: S.hit ? fmt(S.hit * 3.6) + ' km/h' : 'let it go', rise: fmt(S.G / S.slew * 1000) + ' µs', hit: S.hit || 0, pace: M ? B(pos.pace[1], pos.pace[0]) : 0, tank: M ? B(pos.tank[1], pos.tank[0]) : 0 }) };
    },
  });
  const R = String.raw;
  App.text.magnet = {
    read: R`
## From outside in
1. **Cover and vacuum vessel.** A thermos flask. Vacuum stops heat from getting in.
2. **[[Helium vessel|lay=helium,coils]].** Coils of niobium–titanium wire sit at 4.2 K. Below about 9 K the wire has no resistance, so the current runs for years without a power supply. New sealed magnets need under 20 litres instead of 1500.
3. **Shielding coils** carry current the other way and shrink the {{fringe field}}. Switch them [[off|shield=false;zone=true]] and see how far it reaches.
4. **[[Gradient coils|lay=grad,rf;grad=z]].** Three sets for x, y and z. They make the field slightly stronger at one end. Everything about position in the picture comes from them, and so does the noise.
5. **[[RF body coil|lay=rf]].** Sends the pulses. Receiving is done by small coils close to the body.
6. The room itself is a copper box (Faraday cage) that keeps radio stations out.

## What the field does to steel
! Press *Let go*. At 2.2 m nothing seems to pull. One step closer the cylinder flies: the force grows with field **times** its change over distance, so there is no gentle warning.

[[The 0.5 mT line|zone=true]] has long been the mark on plans of the room. The current standard for scanners uses 0.9 mT, and the rules of the site decide which one counts. It is still ten times the field of the Earth. Drag the objects in the plan to read the field where they stand.

## What else a scanner does
[[Gradients|grad=x;slew=200]] change the field so fast that they knock loudly and can make nerves fire. Radio waves warm the body, which is why every scanner estimates {{SAR}}. If the wire warms up, the magnet {{quench|quenches}}: watch the helium leave through its pipe.

## This is not a safety course
The lab shows the physics behind the rules, not the rules. Who and what may come near a magnet is decided by the trained staff of your department and by the guidance they follow, such as the [[MHRA guidelines|^https://assets.publishing.service.gov.uk/media/6abcc48b386b60b8c599ea05/MHRA_MRI_Guidance_v5-0-04.pdf]] in Britain or the [[ACR manual|^https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Radiology-Safety/MR-Safety]] in America.`,
    physics: R`
## Why protons
A proton is a spinning charge. In a field it can point along or against. The surplus along the field is tiny:
$$ \frac{\Delta N}{N} \approx \frac{\gamma \hbar B_0}{2 k T} $$
At 1.5 T that is 5 in a million. A gram of water has so many protons that this still gives a signal.

## The Larmor equation
$$ f = \frac{\gamma}{2\pi} B_0 = 42.58 \, \text{MHz/T} \cdot B_0 $$
= Frequency now | f
Everything else follows from it. Change the field across the body and frequency tells you position.

## Evenness
A field error of 1 ppm at 3 T shifts the frequency by 128 Hz. That is less than a pixel in most pictures, but five to ten pixels in echo planar imaging. The bare magnet here reaches
= Over a 40 cm sphere | ppm
Iron pieces (passive shim) and shim coils bring that below 1 ppm. The patient disturbs it again, so every scan starts with a new shim.

## Fringe field and force
$$ F_z = m \, \frac{M}{\rho} \cdot \frac{dB}{dz} $$
Iron saturates at about 2.1 T, so M stops growing and the slope dB/dz decides. It is steepest right at the opening of the bore. Shielding pulls the 0.5 mT line in to
= On the axis | five
but makes the slope steeper. Attraction comes later and more suddenly.
= Cylinder on impact | v

## Energy
$$ E = \int \frac{B^2}{2\mu_0} \, dV $$
= Stored energy | E
In a quench this turns into heat within seconds and boils the helium. One litre of liquid becomes about 750 litres of gas, which in a usual magnet must leave through the vent pipe. Sealed magnets keep their few litres inside.

## Gradients
= Rise time from zero | rise
Strength sets the finest detail, slew rate sets speed. The limit is not the hardware but the patient: dB/dt stimulates nerves.`,
    build: R`
## The chain of hardware
| Block | Job | Numbers |
| RF amplifier | Drives the transmit coil | 15 to 35 kW peak |
| Gradient amplifiers | Current into each axis | 600 to 1200 A at 2000 V |
| Receive coils | 16 to 64 small loops, preamplifier on each | Noise figure below 0.5 dB |
| ADC | Samples straight at the coil | 80 million samples a second, fewer than two per swing, then mixed down in software |
| Reconstruction | GPUs beside the scanner | Raw data 0.1 to 10 GB per scan |

## Open interfaces
- **ISMRMRD** is the common raw-data format, with converters for Siemens, GE, Philips and Bruker.
- **Pulseq** describes a pulse sequence in a text file that runs on several scanners.
- **Gadgetron** and **BART** reconstruct.
${'```'}python
import pypulseq as pp

sys = pp.Opts(max_grad=32, grad_unit="mT/m", max_slew=130, slew_unit="T/m/s")
seq = pp.Sequence(system=sys)
rf, gz, gzr = pp.make_sinc_pulse(flip_angle=1.57, duration=3e-3, slice_thickness=5e-3,
                                 apodization=0.5, time_bw_product=4, system=sys, return_gz=True)
seq.add_block(rf, gz)
seq.add_block(gzr)
seq.write("slice.seq")
${'```'}

## Field maps in software
This page calculates its magnet. The places of the coil pairs were solved so that the centre is flat, and the outer pair cancels the far field. Each coil is a sum of current loops, and the field of a loop is given by elliptic integrals.

## Interlocks worth copying
A scanner never trusts one check. SAR is predicted before the scan, measured during it, and a hardware watchdog stops the amplifier on its own. When you design clinical software, ask the same three questions: what predicts the fault, what detects it, what stops it without the software?`,
    try: [['Let the cylinder fly from close enough', (S, v) => v.hit > 0], ['Drag the pacemaker to where the field passes 0.5 mT', (S, v) => v.pace > .5], ['Quench the magnet', S => S.quench > 0], ['Show how far the 0.5 mT surface reaches without shielding', S => S.zone && !S.shield], ['Switch on a gradient and read the frequency shift', S => S.grad !== 'none' && S.plot === 'freq']],
  };
})();
