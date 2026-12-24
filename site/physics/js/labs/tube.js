// X-ray tube: production, spectrum, heel effect, focal spot, heat.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, fmt, sig, pen } = App, { xray: X, clamp, rng } = IL, D = Math.PI / 180;
  const FOC = { small: .6, large: 1.2 }, RPM = { slow: 3200, fast: 9500 };
  /** Spectrum averaged over one cycle of the generator's voltage. */
  const waves = { hf: [1], p3: [.88, .92, .96, .99, 1, .99, .96, .92], p1: [.2, .39, .56, .71, .83, .92, .98, 1, .98, .92, .83, .71, .56, .39] };
  function spectrum(S) {
    const filter = { Al: S.al, Cu: S.cu }, w = waves[S.wave]; if (S.target !== 'W') Object.assign(filter, { Al: S.al });
    if (w.length === 1) return X.beam({ kVp: S.kVp, target: S.target, anode: S.anode, filter }); const N = new Float64Array(X.N_E), raw = new Float64Array(X.N_E); for (const f of w) { const k = Math.round(S.kVp * f); if (k < 12) continue; const b = X.beam({ kVp: k, target: S.target, anode: S.anode, filter }); for (let i = 0; i < N.length; i++) { N[i] += b.N[i] / w.length; raw[i] += b.raw[i] / w.length; } } return { N, raw, kVp: S.kVp, kerma: X.kerma(N) * 1e6, mean: X.meanE(N), hvl: X.hvl(N), hvlCu: X.hvl(N, 'Cu') };
  }
  App.station({
    id: 'tube', title: 'The X-ray tube', find: 'anode cathode bremsstrahlung characteristic heel focal spot kVp mAs filtration HVL heat units rating chart',
    lede: 'Electrons boil off a wire, cross a few centimetres of vacuum and stop in tungsten. About one joule in a hundred leaves as X-rays.',
    state: { kVp: 80, mA: 320, ms: 20, wave: 'hf', target: 'W', anode: 12, focus: 'large', speed: 'fast', al: 2.5, cu: 0, on: true, labels: true, look: 'all', plot: 'heel', sid: 100 },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.15fr "a c" 1fr / minmax(0,1.35fr) minmax(0,1fr)');
      // the lab's axes: focal spot at the origin, x along the tube from cathode to anode, z up. The model is the one from "Take it apart", its front half cut away.
      const FS = [-6.112, -37, 0], WHOLE = ['arm', 'cup', 'filaments', 'track', 'disc', 'graphite', 'stem', 'rotor', 'bearings', 'axle'], NAMES = { all: ['xrtube.cup', 'xrtube.track', 'xrtube.rotor', 'xrtube.stator', 'xrtube.port', 'xrcoll.wheel', 'xrcoll.mirror', 'xrcoll.lamp', 'xrcoll.across'], spot: ['xrtube.filaments', 'xrtube.cup', 'xrtube.track'] }, names = () => S.labels && NAMES[S.look];
      const sc = c.machine('a', { parts: { xrtube: { whole: WHOLE, set: { angle: S.anode, coil: '#5a2a12' } }, xrcoll: { at: FS } },
        info: { 'xrtube.track': () => ({ d: [['Slope', S.anode + '°'], ['Heated length', sig(FOC[S.focus] / Math.sin(S.anode * D), 2) + ' mm'], ['Seen by the patient as', sig(FOC[S.focus], 2) + ' mm']] }), 'xrtube.filaments': () => ({ d: [['In use now', S.focus === 'large' ? 'the large one' : 'the small one'], ['Current through the vacuum', fmt(S.mA) + ' mA']] }) }, world: { at: FS, rot: [-90, 0, 0] }, floor: -620, ao: .014, light: [-.7, 1.2, 1], view: { dir: [.16, .1, 1], cut: [.2, .13, 1], fill: .98 }, cut: { a: [0, 0, 1], b: [0, 1, 0], at: [0, 0, 0], range: 74 }, set: { cut: 'half' }, names: names(), hint: 'Click a part to read about it. Drag to turn, scroll to zoom', tick }); const spec = c.chart('b', { cap: 'Spectrum leaving the tube' }), low = c.chart('c', { cap: ' ' }), draw = c.graphic('c', { cap: 'Line focus', cls: 'plot', paint: focusPaint }); low.el.style.zIndex = 1;
      let b = null, spin = 0, heat = 0;
      const NP = 170, ph = Array.from({ length: NP }, () => ({ live: false, wait: Math.random() * 2 })), pg = new T3.BufferGeometry(), pp = new Float32Array(NP * 6), pc = new Float32Array(NP * 8); pg.setAttribute('position', new T3.BufferAttribute(pp, 3)); pg.setAttribute('color', new T3.BufferAttribute(pc, 4)); const rays = new T3.LineSegments(pg, new T3.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false })); rays.frustumCulled = false; rays.renderOrder = 9; sc.add(rays); const plus = (geo, col) => { const m = new T3.Mesh(geo, App.beam(col, 1)); m.renderOrder = 8; m.frustumCulled = false; return m; };
      const NE = 260, el = Array.from({ length: NE }, () => ({ t: Math.random(), a: Math.random() - .5, b: Math.random() - .5 })), eg = new T3.BufferGeometry(), ep = new Float32Array(NE * 3); eg.setAttribute('position', new T3.BufferAttribute(ep, 3)); const dots = new T3.Points(eg, new T3.PointsMaterial({ color: 0x8fd8ff, size: 2.1, transparent: true, opacity: .9, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false })); dots.frustumCulled = false; dots.renderOrder = 9; sc.add(dots);
      // glowing coils, hot band on the disc, focal spot
      const coil = (r, l, y) => { const m = plus(new T3.CylinderGeometry(r, r, l, 16, 1, true).rotateX(Math.PI / 2), '#ff9a3c'); m.position.set(-19.5, y, 0); return m; }, big = coil(1.15, 13, -6.4), small = coil(.9, 8.4, 6.4), spot = plus(new T3.BoxGeometry(.5, 1, 1), '#ffd9a0'); let band = null; sc.add(big, small, spot);
      const r = rng(4); let cum = null, trans = null;
      /** Where the target surface lies at radius r of the disc, from the axis of the tube. */
      const face = r => -6.112 + (r - 37) * Math.tan(S.anode * D);
      function build(first) {
        if (!sc.ok) return; if (!first) sc.again('xrtube', ['track', 'disc'], { angle: S.anode }); if (band) band.parent.remove(band);
        const p = [], N = 96, L = FOC[S.focus] / Math.sin(S.anode * D) / 2 + .8; for (let i = 0; i < N; i++) for (const [u, r] of [[0, 37 - L], [0, 37 + L], [1, 37 + L], [0, 37 - L], [1, 37 + L], [1, 37 - L]]) { const a = (i + u) / N * Math.PI * 2; p.push(face(r) - .12, r * Math.cos(a), r * Math.sin(a)); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); band = plus(g, '#ff5a1f'); sc.ride('xrtube:an', band);
      }
      const glow = (m, col, k) => { m.visible = k > .01; m.material.color.set(col).multiplyScalar(k); };
      function tick(t, dt) {
        if (S.on && !App.still.matches) { spin -= dt * (S.speed === 'fast' ? 760 : 290); sc.B.turn('xrtube:an', spin % 360); }
        const duty = clamp(S.mA / limit(), 0, 1.4), want = S.on ? .1 + duty * 1.5 : 0; heat += (want - heat) * Math.min(1, dt * 2.4); glow(band, '#ff5a1f', heat); const hot = .5 + clamp(Math.log10(S.mA / 10) / 2, 0, 1) * 1.9; glow(big, '#ff8a2c', S.focus === 'large' ? hot : 0); glow(small, '#ff8a2c', S.focus === 'small' ? hot : 0); glow(spot, '#ffdca8', S.on ? 1 + duty * 2.4 : 0);
        const f = FOC[S.focus], y0 = S.focus === 'large' ? -6.4 : 6.4, hw = S.focus === 'large' ? 6.5 : 4.2, Lf = f / Math.sin(S.anode * D) / 2, n = Math.round(NE * clamp(.12 + Math.sqrt(S.mA / 1000), .12, 1)), tan = Math.tan(S.anode * D); spot.scale.set(1, f, 2 * Lf); spot.rotation.y = Math.atan(tan);
        for (let i = 0; i < NE; i++) { const e = el[i]; if (!S.on || i >= n) { ep[i * 3] = 1e5; continue; } e.t += dt * (.9 + S.kVp / 90); if (e.t > 1) { e.t -= 1; e.a = r() - .5; e.b = r() - .5; } const s = e.t * e.t, q = Math.min(1, s * 1.7), z = e.a * 2 * (hw * (1 - q) + Lf * q); ep[i * 3] = -19 + (19 - z * tan - .4) * s; ep[i * 3 + 1] = (y0 + e.b * 2) * (1 - s) + e.b * f * s; ep[i * 3 + 2] = z; } eg.attributes.position.needsUpdate = true;
        for (let i = 0; i < NP; i++) { const p = ph[i]; if (!p.live) { p.wait -= dt * (S.on ? clamp(S.mA / 250, .15, 2.4) * (S.kVp / 80) ** 1.6 : 0); if (p.wait < 0 && S.on) launch(p); else { pc.fill(0, i * 8, i * 8 + 8); continue; } } p.s += dt * 330; if (p.s > p.stop) { p.fade -= dt * 5; if (p.fade <= 0) { p.live = false; p.wait = r() * 1.2; pc.fill(0, i * 8, i * 8 + 8); continue; } } const a = Math.min(p.s, p.stop), q = Math.max(0, a - 22), k = p.fade; for (let j = 0; j < 3; j++) { pp[i * 6 + j] = p.d[j] * q; pp[i * 6 + 3 + j] = p.d[j] * a; pc[i * 8 + j] = p.c[j]; pc[i * 8 + 4 + j] = p.c[j]; } pc[i * 8 + 3] = .12 * k; pc[i * 8 + 7] = k; } pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true; return S.on || heat > .01 ? 1 : 0;
      }
      /** A photon with an energy drawn from the unfiltered spectrum, followed until something stops it. */
      function launch(p) {
        const u = r() * cum[cum.length - 1]; let E = 0; while (cum[E] < u) E++; p.E = E; const th = S.anode * D, useful = r() < .55; let d; do { if (useful) { const a = Math.tan(13 * D); d = [(r() * 2 - 1) * a, (r() * 2 - 1) * a, -1]; } else { const z = r() * 2 - 1, w = r() * 6.283, q = Math.sqrt(1 - z * z); d = [q * Math.cos(w), q * Math.sin(w), z]; } const l = Math.hypot(...d); d = d.map(v => v / l); } while (d[0] * -Math.cos(th) + d[2] * -Math.sin(th) < .02); p.d = d;
        // filter in the port at 30 mm, first lead at 94 and 101, blades across the tube at 186 and along it at 200 mm. All else ends in the lead of the housing
        const down = d[2] < 0 && Math.abs(d[0] / d[2]) < .5 && Math.abs(d[1] / d[2]) < .5; if (down) { const at = z => -z / d[2], tx = Math.abs(d[0] / d[2]), ty = Math.abs(d[1] / d[2]); p.stop = r() > trans[E] ? at(30) : tx > .176 ? at(94) : ty > .208 ? at(101) : tx > .161 ? at(186) : ty > .19 ? at(200) : 520; } else { const A = d[1] * d[1] + d[2] * d[2], B = -37 * d[2], C = 37 * 37 - 73 * 73, q = (-B + Math.sqrt(B * B - A * C)) / Math.max(A, 1e-4); p.stop = Math.min(q, d[0] < 0 ? 150 / -d[0] : 160 / d[0]); }
        const t = clamp((E - 15) / 85, 0, 1); p.c = (t < .5 ? [1, .28 + t * 1.1, .06 + t * .8] : [1 - (t - .5) * 1.4, .84, .5 + (t - .5) * 1]).map(v => v * 2.6); p.s = 0; p.fade = 1; p.live = true;
      }
      const limit = () => X.maxMA(S.kVp, FOC[S.focus], RPM[S.speed], S.ms / 1000, S.anode), mAs = () => S.mA * S.ms / 1000;
      function focusPaint(gg, w, h) {
        const th = S.anode * D, ox = w * .54, oy = h * .3, f = FOC[S.focus], real = f / Math.sin(th), k = Math.min(w * .3 / 9, h * .42 / 12), Lr = real * k * 1.0; gg.save(); gg.fillStyle = '#6d7681'; gg.beginPath(); const L = h * .27, s = Math.sin(th), co = Math.cos(th); gg.moveTo(ox - s * L, oy - co * L + 10); gg.lineTo(ox + s * L * 1.4, oy + co * L * 1.4 + 10); gg.lineTo(ox + 95, oy + co * L * 1.4 + 10); gg.lineTo(ox + 95, oy - co * L + 10); gg.fill(); const a = Lr / 2; pen.line(gg, [[ox - s * a, oy - co * a + 10], [ox + s * a, oy + co * a + 10]], { color: '#ff8a4a', width: 5 }); for (let i = -2; i <= 2; i++) pen.arrow(gg, 30, oy + 10 + i * a * co / 2.2, ox - 8 + s * i * a / 2.2, oy + 10 + i * a * co / 2.2, { color: '#8fd8ff', width: 1.3, head: 6 }); const x0 = ox - s * a, x1 = ox + s * a, yb = h - 34; pen.line(gg, [[x0, oy - co * a + 10], [x0, yb]], { color: '#ffe14d', width: 1.2, dash: [4, 3] }); pen.line(gg, [[x1, oy + co * a + 10], [x1, yb]], { color: '#ffe14d', width: 1.2, dash: [4, 3] }); pen.line(gg, [[x0, yb], [x1, yb]], { color: '#ffe14d', width: 4 }); pen.text(gg, `seen from below: ${sig(f, 2)} mm`, x1 + 10, yb - 1, { color: '#dce8f3' }); pen.text(gg, `heated length: ${sig(real, 2)} mm`, ox + 24, oy + 14, { color: '#10202f', bold: true }); pen.text(gg, 'electrons', 30, oy - a * co - 4, { color: '#8fd8ff' }); pen.text(gg, `${S.anode}°`, ox + 6, oy + co * L * 1.4 - 2, { color: '#10202f' }); gg.restore();
      }
      const M = App.pen; let lastA = null;
      c.console(ui.group('Generator', ui.slider('kVp', 'Tube voltage', 40, 150, 1, { unit: 'kVp' }), ui.slider('mA', 'Tube current', 10, 1000, 10, { unit: 'mA', log: true }), ui.slider('ms', 'Exposure time', 1, 4000, 1, { unit: 'ms', log: true })), ui.group('Voltage shape', ui.seg('wave', 'Generator', [['hf', 'High frequency'], ['p3', 'Three phase'], ['p1', 'Single phase']]), ui.toggle('on', 'Beam on')), ui.group('View', ui.seg('look', null, [['all', 'Whole tube'], ['spot', 'Focal spot']]), ui.toggle('labels', 'Labels')),
        ui.group('Anode', ui.seg('target', 'Target metal', [['W', 'Tungsten'], ['Mo', 'Molybdenum'], ['Rh', 'Rhodium']]), ui.slider('anode', 'Anode angle', 6, 20, 1, { fmt: v => v + '°' }), ui.seg('focus', 'Focal spot', [['small', '0.6 mm'], ['large', '1.2 mm']]), ui.seg('speed', 'Rotation', [['slow', '3 200 rpm'], ['fast', '9 500 rpm']])), ui.group('Filter', ui.slider('al', 'Aluminium, total', 0, 8, .1, { unit: 'mm' }), ui.slider('cu', 'Copper, added', 0, .9, .05, { unit: 'mm' })),
        ui.group('This exposure', ui.read(() => { if (!b) return []; const m = limit(), q = mAs(); return [['mAs', sig(q)], ['Mean energy', fmt(b.mean, 1) + ' keV'], ['Half-value layer', fmt(b.hvl, 2) + ' mm Al'], ['Air kerma at 1 m', sig(b.kerma * q) + ' µGy'], ['Heat', sig(S.kVp * q / 1000) + ' kJ, ' + sig(X.heat(S.kVp, q).HU / 1000) + ' kHU'], ['Tube limit', fmt(m) + ' mA', S.mA > m ? 'warn' : 'ok']]; })), ui.group('Lower panel', ui.seg('plot', null, [['heel', 'Heel effect'], ['rate', 'Tube rating'], ['focus', 'Line focus'], ['out', 'Output']])));
      return {
        update(d) {
          if (lastA !== S.anode || d.has('focus')) { build(lastA === null); lastA = S.anode; } if (sc.ok && (d.has('labels') || d.has('look'))) { sc.B.set({ names: names() }); if (S.look === 'spot') sc.look([62, -150, -44], [-9, 0, -1], d.first ? 0 : 900); else if (!d.first) sc.B.home(); } sc.fresh(); b = spectrum(S); const un = X.beam({ kVp: S.kVp, target: S.target, anode: S.anode, filter: { Al: .5 } }); cum = new Float64Array(X.N_E); let s = 0; const N0 = b.raw; for (let i = 0; i < cum.length; i++) { s += i > 11 ? N0[i] * Math.exp(-Math.max(0, 18 - i) * .4) : 0; cum[i] = s; } trans = new Float64Array(X.N_E); for (let i = 0; i < trans.length; i++) trans[i] = N0[i] ? b.N[i] / N0[i] : 0;
          const pts = a => Array.from({ length: S.kVp + 2 }, (_, i) => [i, a[i] / 1e6]).filter(p => p[0] > 7), top = Math.max(...pts(b.N).map(p => p[1])); spec.set({ x: { label: 'Photon energy (keV)', min: 0, max: Math.max(90, S.kVp + 10), unit: 'keV', name: 'Energy' }, y: { label: 'million photons per keV', min: 0, max: top * 1.35 }, series: [{ name: 'Leaves the tube', color: 'var(--c1)', pts: pts(b.N), area: true }, { name: 'Made in the target', color: 'var(--c0)', pts: pts(b.raw), dash: true, width: 1.5 }], marks: [{ x: b.mean, text: `mean ${fmt(b.mean, 0)} keV`, color: '#dce8f3' }] });
          const P = S.plot; draw.el.hidden = P !== 'focus'; low.el.hidden = P === 'focus'; if (P === 'focus') { draw.resized(); return; } low.resized();
          if (P === 'heel') { const pts2 = []; for (let x = -21.5; x <= 21.5; x += .5) { const a = Math.atan(x / S.sid) / D; pts2.push([x, 100 * X.heel(S.kVp, S.anode, a, { Al: Math.max(.5, S.al), Cu: S.cu }) * Math.cos(a * D) ** 3]); } low.caption('Heel effect', `across a 43 cm film at ${S.sid} cm`); low.set({ x: { label: 'Distance from the centre (cm)', min: -21.5, max: 21.5, name: 'Position', unit: 'cm' }, y: { label: 'Intensity (%)', min: 0, max: 125, unit: '%' }, series: [{ color: 'var(--c1)', pts: pts2 }], marks: [{ x: -21.4, text: 'anode side', color: '#0000' }, { x: 21.4, text: 'cathode side', color: '#0000' }] }); }
          if (P === 'rate') { const ts = []; for (let e = 0; e <= 3.7; e += .1) ts.push(10 ** e); const cv = (f, sp) => ts.map(t => [t, X.maxMA(S.kVp, f, sp, t / 1000, S.anode)]); low.caption('Tube rating', `highest mA at ${S.kVp} kVp`); low.set({ x: { label: 'Exposure time (ms)', log: true, min: 1, max: 5000, unit: 'ms', name: 'Time' }, y: { label: 'mA', log: true, min: 50, max: 3000, unit: 'mA' }, series: [{ name: '1.2 mm fast', color: 'var(--c0)', pts: cv(1.2, 9500) }, { name: '1.2 mm slow', color: 'var(--c1)', pts: cv(1.2, 3200) }, { name: '0.6 mm fast', color: 'var(--c2)', pts: cv(.6, 9500) }, { name: '0.6 mm slow', color: 'var(--c3)', pts: cv(.6, 3200) }], points: [{ x: S.ms, y: S.mA, text: S.mA > limit() ? 'too hot' : 'allowed' }] }); }
          if (P === 'out') { const pts3 = [], sq = []; const k0 = X.beam({ kVp: 80, target: S.target, anode: S.anode, filter: { Al: S.al, Cu: S.cu } }).kerma; for (let k = 40; k <= 150; k += 5) { pts3.push([k, X.beam({ kVp: k, target: S.target, anode: S.anode, filter: { Al: S.al, Cu: S.cu } }).kerma]); sq.push([k, k0 * (k / 80) ** 2]); } low.caption('Output', 'air kerma at 1 m'); low.set({ x: { label: 'Tube voltage (kVp)', min: 40, max: 150, unit: 'kVp', name: 'Voltage' }, y: { label: 'µGy per mAs', min: 0, unit: 'µGy' }, series: [{ name: 'Simulated', color: 'var(--c1)', pts: pts3 }, { name: 'kVp² rule', color: 'var(--c0)', pts: sq, dash: true }], marks: [{ x: S.kVp, color: '#dce8f3' }] }); }
        },
        values: () => { if (!b) return {}; const q = mAs(), kl = X.beam({ kVp: S.kVp, filter: { Al: S.al, Cu: S.cu }, target: S.target, anode: S.anode }); let ch = 0, tot = 0; const E = X.TARGETS[S.target].lines.map(l => Math.floor(l[0])); for (let i = 5; i < X.N_E; i++) tot += kl.N[i] * i; if (S.kVp > X.TARGETS[S.target].edge) for (const i of new Set(E.flatMap(e => [e, e + 1]))) { const base = (kl.N[Math.min(...E) - 1] + kl.N[Math.max(...E) + 2]) / 2; ch += Math.max(0, kl.N[i] - base) * i; } return { hvl: fmt(b.hvl, 2) + ' mm Al', mean: fmt(b.mean, 1) + ' keV', char: S.kVp > X.TARGETS[S.target].edge ? fmt(100 * ch / tot, 0) + ' % of the beam energy' : 'none, voltage is below the K edge', eff: fmt(8e-10 * X.TARGETS[S.target].Z * S.kVp * 1e5, 2) + ' %', real: sig(FOC[S.focus] / Math.sin(S.anode * D), 2) + ' mm', cover: fmt(2 * S.sid * Math.tan(S.anode * D)) + ' cm', heat: sig(S.kVp * q / 1000) + ' kJ', limit: fmt(limit()) + ' mA', over: S.mA > limit(), hv: b.hvl }; },
      };
    },
  });

  const R = String.raw;
  App.text.tube = {
    read: R`
## What happens between the button and the beam
1. **Filament.** Current heats a tungsten wire until electrons leave its surface ({{thermionic emission}}). More filament current means more electrons, so this sets the tube current, mA.
2. **Acceleration.** The generator puts tens of thousands of volts between cathode and anode. An electron falling through 80 kV arrives with 80 keV.
3. **Braking.** Nearly all of that energy becomes heat. When an electron passes close to a tungsten nucleus it is deflected and gives off a photon of any energy up to its own: {{bremsstrahlung}}.
4. **Characteristic lines.** If the electron knocks out a K-shell electron (69.5 keV in tungsten), the vacancy is filled with photons near 58, 59 and 67 keV. [[Drop to 65 kVp|kVp=65]] and the lines vanish. [[Return to 120 kVp|kVp=120]] and they are back.
5. **Filtration.** Photons that could never cross a patient are removed by aluminium or copper before they add skin dose. [[Take the filter away|al=0;cu=0]], then [[put 2.5 mm back|al=2.5]].

## kVp and mAs do different jobs
| Control | Changes | Rule of thumb |
| kVp | Highest energy, mean energy, amount, contrast, scatter | Output rises with about kVp². Adding 15 % lets you halve the mAs at the detector |
| mA × time (mAs) | Only the number of photons | Dose and photon count are proportional to mAs |
| Filter | Removes low energies, raises the mean and the half-value layer | At least 2.5 mm Al in total above 70 kVp |
| Target metal | Position of the lines, output (∝ Z) | Tungsten for general work, Mo, Rh or W with special filters for the breast |

## Heel effect
Photons are born a few micrometres deep. Those leaving toward the anode cross more tungsten, so the beam is weaker on the anode side. It gets worse with a [[small anode angle|anode=7;plot=heel]], a large film and a short distance.
! Put the thicker end of the patient under the cathode: the abdomen in a femur film, the thoracic spine's lower end, the chest wall in mammography.

## Focal spot
The electrons strike a long stripe, but the tilted target makes it look short from the film. [[See the line focus|plot=focus]]. A small spot gives sharper edges, a large one tolerates more heat. Use the small spot for extremities and magnification, the large one for thick parts and short exposures.

## Heat
A chest film is easy on a tube. A long CT or angiography run is not. The [[rating chart|plot=rate]] shows the highest mA for each exposure time. Rotation spreads the heat over the whole track, and the graphite body stores it until oil and air carry it away.
- Lower the mA and lengthen the time if the point lies above the curve, or use the larger spot, or the faster rotation.
- A target that is hit cold with a heavy exposure can crack. This is why tubes are warmed up.`,
    physics: R`
## Bremsstrahlung spectrum
For a thick target the energy radiated per energy interval falls in a straight line to zero at the tube voltage (Kramers):
$$ I(E) = K\,i\,Z\,(E_{max} - E) $$
The simulator does not use the straight line. It slows an electron in 0.5 keV steps with the Bethe stopping power, adds a photon yield at each step and lets each photon escape through the tungsten above it. The K lines come from ionisations along the same path.
$$ N(E) = \int_{E}^{E_0} \frac{\chi(E,T)}{E\,\beta^2}\, \frac{dT}{S(T)}\, e^{-\mu(E)\,x(T)\,\cos\theta / \sin\varphi} $$
= Characteristic lines carry | char
= Mean energy | mean

## How little becomes X-rays
$$ \eta \approx 8 \times 10^{-10}\; Z\,V $$
= At this voltage | eff

## Half-value layer
The thickness of aluminium that halves the air kerma. Because the beam hardens as it passes, the second half-value layer is thicker than the first. Beam quality is stated as HVL, not kVp, since it includes the filter and the generator's ripple.
$$ K(x) = \int \Phi(E)\,E\,\left(\frac{\mu_{en}}{\rho}\right)_{air} e^{-\mu(E)x}\,dE $$
= Half-value layer now | hvl

## Line focus and coverage
$$ f_{seen} = f_{real}\,\sin\theta \qquad \text{coverage} = 2\,d\,\tan\theta $$
= Heated stripe behind this spot | real
= Field covered at 100 cm on the anode axis | cover

## Heat units
$$ J = V \cdot mAs \qquad HU = 1.4\;kVp \cdot mAs \;\text{(high frequency)} $$
The limit in the rating chart is Oosterkamp's estimate: each point of the track is heated only while the beam passes over it, and the ring as a whole warms more slowly.
$$ \Delta T \propto \frac{P}{A}\sqrt{t_{dwell}} $$
= Heat in this exposure | heat
= Highest current allowed | limit

## Generator ripple
| Generator | Ripple | Effect |
| Single phase, full wave | 100 % | Voltage falls to zero 100 times a second, soft beam, long exposures |
| Three phase, 6 or 12 pulse | 13 % or 4 % | Near constant |
| High frequency | below 5 % | The standard. Small transformer, exact timing |
Try [[single phase|wave=p1]] and compare the mean energy and the output with [[high frequency|wave=hf]].`,
    build: R`
## A spectrum in twelve lines
This is the simplest useful model: Kramers' line, then Beer's law for the filter. The one behind this page adds electron slowing-down and K lines, but the structure is the same.
${'```'}python
import numpy as np

def spectrum(kvp, mm_al, mu_al):
    """mu_al: linear attenuation of aluminium per mm at each keV"""
    e = np.arange(10, kvp + 1)
    n = (kvp - e) / e                  # photons, not energy
    n = n * np.exp(-mu_al[e] * mm_al)  # filter
    return e, n

def hvl(e, n, mu_al, mu_en_air):
    k = lambda x: np.sum(n * e * mu_en_air[e] * np.exp(-mu_al[e] * x))
    lo, hi = 0, 40
    for _ in range(40):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if k(m) > k(0) / 2 else (lo, m)
    return lo
${'```'}
## What is inside a real tube assembly
- **Envelope:** glass or metal and ceramic, evacuated to about 10⁻⁵ Pa. A metal envelope is earthed and collects stray electrons, which reduces off-focus radiation.
- **Track:** tungsten with 3 to 10 % rhenium, so repeated heating roughens it less. Body of TZM molybdenum on graphite.
- **Rotor:** an induction motor whose stator sits outside the vacuum. Ball bearings are coated with silver or lead because oil would boil. CT tubes use a liquid-metal bearing (a gallium alloy) that also conducts heat out.
- **Grid pulsing:** a negative bias on the focusing cup cuts the electron stream in microseconds. Pulsed fluoroscopy depends on it.
- **Flying focal spot:** magnetic or electric deflection moves the spot between readings, doubling the sampling in CT.

## Tube data that software sees
The generator reports kVp, mA, exposure time, focal spot and heat to the console. They end up in the image header: *KVP* (0018,0060), *XRayTubeCurrent* (0018,1151), *ExposureTime* (0018,1150), *Exposure* (0018,1152), *FilterMaterial* (0018,7050), *FocalSpots* (0018,1190), *AnodeTargetMaterial* (0018,1191). Dose software reads them from there or from the {{RDSR}}.

## Numbers a service engineer checks
- kVp within 5 % and timer within 5 to 10 % of the setting
- Output repeatable (coefficient of variation below 0.05) and linear with mAs
- HVL above the legal minimum, which proves that the filter is present
- Light field and X-ray field agree within 2 % of the distance
- Leakage through the housing below 1 mGy in an hour at 1 m, at the highest continuous rating`,
    try: [['Lower the voltage until the characteristic lines disappear', S => S.target === 'W' && S.kVp < 69], ['Make the half-value layer thicker than 6 mm Al', (S, v) => v.hv > 6], ['Overload the tube, then make the same mAs safe', (() => { let was = false; return (S, v) => { if (v.over) was = true; return was && !v.over && S.mA * S.ms >= 4000; }; })()], ['Find the anode angle that just covers 43 cm at 100 cm', S => S.anode === 12 || S.anode === 13 ? S.plot === 'focus' : false]],
  };
})();
