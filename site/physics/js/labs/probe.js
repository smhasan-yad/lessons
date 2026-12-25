// Inside an ultrasound probe: crystal, matching layers, damping, beam.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, fmt, sig } = App, { us, clamp, TAU } = IL, { P2, label: L } = Kit, CP = 4000, ZP = 30, ZT = 1.63, D = Math.PI / 180;
  App.station({
    id: 'probe', title: 'Inside the probe', find: 'ultrasound transducer probe piezoelectric crystal PZT matching layer backing damping bandwidth resonance half wavelength curved linear phased array element pitch grating lobe axial lateral elevational resolution near field 1D 1.5D 2D matrix array rows',
    lede: 'A row of tiny crystals that shout for a millionth of a second and then listen for a thousand times as long. Pull the probe apart.',
    state: { kind: 'curved', rows: 1, ex: 1, f: 3.5, cyc: 2.2, layers: 2, F: 70, ap: 24, walk: true, plot: 'beam', air: false, shell: true, look: 'all' },
    preset(o) { const D = { curved: [3.5, 70, 24], linear: [10, 20, 14], phased: [2.5, 90, 19] }[o.kind]; return D ? { f: D[0], F: D[1], ap: D[2], ...o } : o; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1fr "a k" 1fr / minmax(0,2fr) minmax(0,1fr)');
      const lam = () => us.C0 / S.f / 1000, P = () => us.PROBES[S.kind], flat = () => S.kind !== 'curved', el = () => S.kind === 'linear' ? 5 : 13, Fe = () => S.kind === 'linear' ? 20 : 75, deep = () => S.kind === 'linear' ? 56 : 108;
      /** Thickness of the picture slice at depth r: one row has the fixed focus of the lens, five rows a choice of three, a matrix follows the echo. */
      const slab = r => { const w = (e, F) => Math.max(1.2 * lam() * F / e, e * Math.abs(1 - r / F) * .8 + lam()); return S.rows < 2 ? w(el(), Fe()) : S.rows < 9 ? Math.min(w(el() * .4, Fe() * .4), w(el() * .7, Fe() * .75), w(el(), Fe() * 1.5)) : 1.2 * lam() * Math.max(1.6, r / el()); };
      // the block: threads of nylon at known depths, as in the test objects used for quality control. x is depth, y runs along the crystals
      const threads = () => S.kind === 'linear' ? [[10, 0], [20, 0], [30, 0], [40, 0], [50, 0], [30, 9], [30, -9], [30, 18], [30, -18]] : [[20, 0], [40, 0], [60, 0], [80, 0], [100, 0], [60, 22], [60, -22], [60, 44], [60, -44]];
      const extra = K => K.part('lab.block', { sys: 'lab', t: [0, .5], to: [128, 0, 0], pin: [deep() * .8, -64, 27], look: [.2, .3, 1] }, p => {
        const W = 80, far = deep() + 8, H = 33.9, face = flat() ? [[0, W], [0, -W]] : [[61.4 * (Math.cos(H * D) - 1), W], ...Array.from({ length: 33 }, (_, i) => { const a = (H - i * H / 16) * D; return [61.4 * (Math.cos(a) - 1), 61.4 * Math.sin(a)]; }), [61.4 * (Math.cos(H * D) - 1), -W]]; p.ext('acrylic#a9d3ea', [[far, -W], [far, W], ...face], 52, null, { b: .8, crease: 20 }); for (const [x, y] of threads()) p.cyl('glow#dff4ff', .5, 52.4, [x, y, 0], { ax: 'z', b: .1, seg: 12 });
        const lin = S.kind === 'linear', n = lin ? 5 : 10; p.decal(L.art('proberule' + n, 1000, 74, (g, w, h) => { g.fillStyle = '#e4eef6'; g.font = '500 34px "Inter","Segoe UI"'; g.textAlign = 'center'; for (let i = 0; i <= n * 2; i++) { const x = 30 + (w - 90) * i / n / 2; g.fillRect(x - 1.5, 0, 3, i % 2 ? 14 : 24); if (i % 2 === 0 && i) g.fillText(i / 2 + (i === n * 2 ? ' cm' : ''), x, h - 10); } }), n * 10 * 1000 / 910, [n * 5 * 1000 / 910 - n * 10 * 30 / 910, -W + 6, 26.2]);
      });
      const NAMES = ['usprobe.lens', 'usprobe.match1', 'usprobe.elems', 'usprobe.flex', 'usprobe.backing', 'usprobe.heat', 'usprobe.boards', 'usprobe.shellf', 'usprobe.coax', 'lab.block'], SHUT = ['usprobe.lens', 'usprobe.shellf', 'lab.block'], CASE = ['shellf', 'shellb', 'marker', 'shield', 'nose'].map(i => 'usprobe.' + i);
      const sc = c.machine('a', { parts: { usprobe: { skip: ['cpins', 'cboard', 'clock', 'ccover'], set: { kind: S.kind } } }, extra, floor: 'auto', ao: .016, light: [-.5, 1.3, 1], view: { dir: [.3, .3, 1], open: [.34, .32, 1], fill: .97, list: ['usprobe.lens', 'usprobe.shellf', 'usprobe.shellb', 'usprobe.relief', 'lab.block'], list2: ['usprobe.lens', 'usprobe.nose', 'usprobe.flex', 'usprobe.backing', 'usprobe.heat', 'usprobe.boards', 'usprobe.shellf', 'usprobe.shellb', 'lab.block'] }, names: NAMES, hint: 'Click a part to read about it. Drag to turn, scroll to zoom', tick,
        info: { usprobe: { d: null }, 'usprobe.elems': () => ({ w: `${P().elem} bars of piezo ceramic in a ${flat() ? 'straight row' : 'row on an arc'}.`, d: [['Spacing', `${fmt(P().pitch, 2)} mm, ${fmt(P().pitch / lam(), 2)} of a wavelength`], ['Thickness for this frequency', fmt(CP / S.f / 2000, 2) + ' mm']] }), 'usprobe.lens': () => ({ d: [['Length of the crystals', el() + ' mm'], ['Sharpest slice at', 'about ' + Fe() + ' mm']] }), 'lab.block': { n: 'Test block', w: 'Gel in which sound travels as fast as in tissue. Each nylon thread should give one sharp dot at its true depth. Departments test their probes with such a block.' } } });
      const pl = c.chart('b', { cap: 'Pulse' }), ch = c.chart('k', { cap: 'Beam' });
      // ---------- beam and pulses: a tube of light whose brightness follows the wave ----------
      const NR = 72, NS = 20, geo = new T3.BufferGeometry(), pos = new Float32Array((NR + 1) * (NS + 1) * 3), hue = new Float32Array(pos.length); geo.setAttribute('position', new T3.BufferAttribute(pos, 3)); geo.setAttribute('color', new T3.BufferAttribute(hue, 3)); { const I = []; for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j; I.push(a, a + NS + 1, a + 1, a + 1, a + NS + 1, a + NS + 2); } geo.setIndex(I); }
      const beam = new T3.Mesh(geo, App.beam('#ffffff', 1, { vertexColors: true })); beam.frustumCulled = false; beam.renderOrder = 8; let lit = null, clock = 0, line = -1; const SEND = [1, .5, .14], HEAR = [.2, .85, .7], VOID = new T3.Matrix4().makeScale(0, 0, 0);
      const LINES = 17, V = 240, LEAD = .28, col = new T3.Color();
      function model(first) {
        if (!sc.ok) return; if (!first) { sc.again('usprobe', null, { kind: S.kind }); sc.again('lab', ['block']); } sc.ride('usprobe.lens', beam);
        const q = App.asm.usprobe.is, h = .42, m = lit = new T3.InstancedMesh(new T3.BoxGeometry(h + .12, q.RL * q.ARC * D / q.n * .94, q.el + .2), App.beam('#ffffff', 1), q.n), M = new T3.Matrix4(), T = new T3.Matrix4(); m.frustumCulled = false; m.renderOrder = 8; for (let i = 0; i < q.n; i++) { const a = (q.A0 + q.ARC * (i + .5) / q.n - 90) * D, r = q.RL - 2.67; M.makeRotationZ(-a); T.makeTranslation(r * Math.cos(a) - q.RL, -r * Math.sin(a), 0); m.setMatrixAt(i, T.multiply(M)); m.setColorAt(i, col.setRGB(0, 0, 0)); } sc.ride('usprobe.elems', m); line = -1; saw();
      }
      /** The cuts that divide each crystal into rows, drawn as dark grooves. */
      let grooves = null; function saw() {
        if (!sc.ok) return; if (grooves) { grooves.parent && grooves.parent.remove(grooves); grooves.geometry.dispose(); grooves = null; } if (S.rows < 2) { sc.fresh(); return; }
        const q = App.asm.usprobe.is, k = S.rows - 1, w = Math.min(.34, q.el / S.rows * .3), m = grooves = new T3.InstancedMesh(new T3.BoxGeometry(.7, q.RL * q.ARC * D / q.n * .96, w), new T3.MeshStandardMaterial({ color: 0x15110a, roughness: .9 }), q.n * k), M = new T3.Matrix4(), T = new T3.Matrix4(); m.frustumCulled = false;
        for (let i = 0; i < q.n; i++) { const a = (q.A0 + q.ARC * (i + .5) / q.n - 90) * D, r = q.RL - 2.6; M.makeRotationZ(-a); for (let j = 0; j < k; j++) m.setMatrixAt(i * k + j, T.makeTranslation(r * Math.cos(a) - q.RL, -r * Math.sin(a), ((j + 1) / S.rows - .5) * q.el).multiply(M)); } sc.ride('usprobe.elems', m); sc.fresh();
      }
      /** Start, direction and sideways direction of scan line k, in the plane of the picture. */
      function ray(k) { const u = ((k + .5) / LINES * 2 - 1), p = P(); if (S.kind === 'linear') return { o: [0, u * (p.w / 2 - 4)], a: 0, at: u * (p.w / 2 - 4) }; const a = u * p.half * .84 * D; return S.kind === 'curved' ? { o: [61.4 * (Math.cos(a) - 1), 61.4 * Math.sin(a)], a, at: a * p.R } : { o: [0, 0], a, at: null }; }
      const bump = (x, w) => Math.exp(-x * x / (2 * w * w));
      function paint() {
        if (!lit) return; const A = App.asm.usprobe.is, still = !S.walk || App.still.matches, k = still ? LINES >> 1 : line, R = ray(Math.max(0, k)), dx = Math.cos(R.a), dy = Math.sin(R.a), len = deep(), t = still ? 1e3 : clock, out = (t - LEAD) * V, w = clamp(S.cyc * lam() * 1.5, 1.6, 6), half = r => Math.max(.3, us.beamWidth(Math.max(.5, r), lam(), S.ap, S.F)) / 2 + (r < S.F ? S.ap / 4 * (1 - r / S.F) : 0), thick = r => slab(r) / 2;
        const hits = still ? [] : threads().map(([x, y]) => { const a = x - R.o[0], b = y - R.o[1], r = a * dx + b * dy; return [r, Math.abs(-a * dy + b * dx) < half(r) + .6 ? 1 : 0]; }).filter(q => q[1]).map(q => q[0]), norm = Math.sqrt(half(S.F) * thick(S.F));
        for (let i = 0, n = 0; i <= NR; i++) { const r = i / NR * len, b = half(r), e = thick(r), foc = Math.min(1.6, Math.sqrt(norm / Math.sqrt(b * e))), g = (.08 + .15 * foc) * (1 - .55 * i / NR), s = still ? 0 : bump(r - out, w) * (.55 + foc) * (1 - .4 * i / NR) * .8; let q = 0; for (const h of hits) if (out > h) q += bump(r - (2 * h - out), w * .8) * .75; const x = R.o[0] + dx * r, y = R.o[1] + dy * r; for (let j = 0; j <= NS; j++, n += 3) { const f = j / NS * TAU, u = Math.cos(f) * b, z = Math.sin(f) * e; pos[n] = x - dy * u; pos[n + 1] = y + dx * u; pos[n + 2] = z; for (let c3 = 0; c3 < 3; c3++) hue[n + c3] = HEAR[c3] * (g + q) + SEND[c3] * s; } } geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
        // crystals: the outer ones have the longest way to the focus, so they fire first
        const span = A.R > 999 ? P().w || P().elem * P().pitch : 2 * P().half * D * P().R, fx = R.o[0] + dx * S.F, fy = R.o[1] + dy * S.F, way = []; let lo = 1e9, hi = 0; for (let i = 0; i < A.n; i++) { const s = ((i + .5) / A.n - .5) * span, on = R.at === null || Math.abs(s + R.at) < S.ap / 2, a = s / 61.4; if (!on) { way.push(null); continue; } const x = flat() ? 0 : 61.4 * (Math.cos(a) - 1), y = flat() ? -s : -61.4 * Math.sin(a), d = Math.hypot(fx - x, fy - y); way.push(d); lo = Math.min(lo, d); hi = Math.max(hi, d); }
        for (let i = 0; i < A.n; i++) { const d = way[i]; let a = 0, h = 0; if (d !== null) { if (still) { a = .28; h = .3; } else { const t0 = LEAD * (1 - (d - lo) / Math.max(1e-6, hi - lo)); a = t < LEAD * 1.4 ? .1 + bump(t - t0, .03) * 1.7 : 0; h = t > LEAD * 1.2 ? .22 : 0; for (const q of hits) h += bump(out - 2 * q, w) * 1.4; } } lit.setColorAt(i, col.setRGB(SEND[0] * a + HEAR[0] * h, SEND[1] * a + HEAR[1] * h, SEND[2] * a + HEAR[2] * h)); } lit.instanceColor.needsUpdate = true; sc.invalidate();
      }
      function tick(t, dt) { if (!S.walk || App.still.matches || !lit) return 0; clock += dt; if (line < 0 || clock > LEAD + 2 * deep() / V + .1) { clock = 0; line = (line + 1) % LINES; } paint(); return 1; }
      const bw = () => .88 / S.cyc * 100; // -6 dB fractional bandwidth of a Gaussian pulse, percent
      function plots() {
        const N = 400, q = us.pulseShape(S.f, S.cyc, N, Math.min(6, 9 / S.f + 1)); pl.caption('Pulse', `${fmt(S.cyc, 1)} cycles, ${fmt(S.cyc * lam() / 2, 2)} mm smallest gap in depth`); pl.set({ x: { label: 'Time (µs)', min: q.t[0], max: q.t[N - 1], unit: 'µs', name: 'Time' }, y: { min: -1.08, max: 1.08, ticks: [[0, '0']] }, series: [{ color: 'var(--c2)', pts: Array.from(q.t, (t, i) => [t, q.y[i]]) }] });
        if (S.plot === 'beam') { const M = S.kind === 'linear' ? 60 : 200, f = (F, ap) => Array.from({ length: 100 }, (_, i) => { const r = (i + 1) / 100 * M; return [r, us.beamWidth(r, lam(), ap, F)]; }), slice = Array.from({ length: 100 }, (_, i) => { const r = (i + 1) / 100 * M; return [r, slab(r)]; }); ch.caption('Width of the beam'); ch.set({ x: { label: 'Depth (mm)', min: 0, max: M, unit: 'mm', name: 'Depth' }, y: { label: 'mm', min: 0, max: S.kind === 'linear' ? 6 : 16 }, series: [{ name: 'side to side', color: 'var(--c2)', pts: f(S.F, S.ap) }, { name: 'slice thickness', color: 'var(--c1)', pts: slice, dash: true }], marks: [{ x: Math.min(S.F, M), text: 'focus' }] }); }
        else if (S.plot === 'match') { const X = [], y = (L, Zt) => { const o = []; for (let i = 0; i <= 100; i++) { const x = .3 + 1.4 * i / 100; o.push([x * S.f, 100 * us.match(ZP, L, Zt, x)]); } return o; }, L1 = [[Math.pow(ZP * ZT * ZT, 1 / 3), 1]], L2 = [[Math.pow(ZP ** 4 * ZT ** 3, 1 / 7), 1], [Math.pow(ZP * ZT ** 6, 1 / 7), 1]], Zt = S.air ? .0004 : ZT; ch.caption('Energy that gets into the body', S.air ? 'without gel' : ''); ch.set({ x: { label: 'Frequency (MHz)', min: .3 * S.f, max: 1.7 * S.f, unit: 'MHz', name: 'Frequency' }, y: { label: '%', min: 0, max: 100 }, series: [{ name: 'no layer', color: 'var(--c1)', pts: y([], Zt), dash: true }, { name: 'one', color: 'var(--c0)', pts: y(L1, Zt) }, { name: 'two', color: 'var(--c2)', pts: y(L2, Zt) }] }); }
        else { const n = 512, re = new Float64Array(n), im = new Float64Array(n), z = us.pulseShape(S.f, S.cyc, n, 16); re.set(z.y); IL.fft(re, im); const o = []; let mx = 0; for (let i = 0; i < 160; i++) { const v = Math.hypot(re[i], im[i]); mx = Math.max(mx, v); o.push([i / 16, v]); } ch.caption('Frequencies in the pulse', `bandwidth ${fmt(bw())} %`); ch.set({ x: { label: 'MHz', min: 0, max: Math.min(9.9, S.f * 2.2), unit: 'MHz', name: 'Frequency' }, y: { min: 0, max: 1.05, ticks: [[.5, '−6 dB'], [1, '1']] }, series: [{ color: 'var(--c2)', pts: o.map(e => [e[0], e[1] / mx]), area: true }], marks: [{ y: .5 }] }); }
      }
      const grat = () => { const p = P(), s = lam() / p.pitch; return s >= 2 ? null : S.kind === 'phased' ? s - Math.sin(p.half * Math.PI / 180) : s; };
      c.console(ui.group('Probe', ui.seg('kind', null, [['curved', 'Curved'], ['linear', 'Linear'], ['phased', 'Phased']]), ui.slider('ex', 'Pull apart', 0, 1, .01, { fmt: v => fmt(v * 100) + ' %' })), ui.group('View', ui.seg('look', null, [['all', 'Whole probe'], ['row', 'Crystals']]), ui.toggle('shell', 'Case'), ui.toggle('walk', 'Pulses')), ui.group('Rows of crystals', ui.seg('rows', null, [[1, 'One'], [5, 'Five'], [64, 'Matrix']])), ui.group('Crystal', ui.slider('f', 'Frequency', 1.5, 18, .1, { unit: 'MHz' }), ui.slider('cyc', 'Ringing', 1.2, 8, .1, { fmt: v => fmt(v, 1) + ' cycles' })), ui.group('Beam', ui.slider('F', 'Focus', 8, 180, 1, { unit: 'mm' }), ui.slider('ap', 'Crystals used', 3, S.kind === 'linear' ? 40 : 40, 1, { unit: 'mm' })), ui.group('Chart', ui.seg('plot', null, [['beam', 'Beam width'], ['match', 'Matching'], ['spec', 'Bandwidth']]), ui.toggle('air', 'Air instead of gel', { when: s => s.plot === 'match' })),
        ui.group('Numbers', ui.read(() => [['Wavelength in tissue', fmt(lam(), 3) + ' mm'], ['Crystal thickness', fmt(CP / S.f / 2000, 2) + ' mm'], ['Resolution in depth', fmt(S.cyc * lam() / 2, 2) + ' mm'], ['Side to side, at the focus', fmt(us.beamWidth(S.F, lam(), S.ap, S.F), 2) + ' mm'], ['Slice, at the focus', fmt(slab(S.F), 1) + ' mm'], ['Crystals in all', fmt(P().elem * S.rows)], ['Bandwidth', fmt(bw()) + ' %'], ['Pitch', `${fmt(P().pitch, 2)} mm = ${fmt(P().pitch / lam(), 2)} λ`, P().pitch / lam() > (S.kind === 'phased' ? .55 : 1.05) ? 'warn' : 'ok'], ['Reaches about', fmt(clamp(60 / S.f, 2, 24)) + ' cm']])));
      return { update(d) {
        if (d.has('kind') && !d.first) [S.f, S.F, S.ap] = { curved: [3.5, 70, 24], linear: [10, 20, 14], phased: [2.5, 90, 19] }[S.kind]; if (d.first || d.has('kind')) model(d.first);
        if (sc.ok) { if (d.has('ex') || d.first) sc.B.set({ open: S.ex }); const nm = S.shell && S.ex < .06 ? SHUT : NAMES; if (sc.B.S.names !== nm) sc.B.set({ names: nm }); if (d.has('rows') && !d.has('kind') && !d.first) saw(); if (d.has('shell')) sc.B.set({ hide: new Set(S.shell ? [] : CASE) }); if (d.has('look') || d.has('kind') || d.has('shell')) { if (S.look === 'row') sc.B.focus('usprobe.elems', d.first ? 0 : 900, [.62, .3, 1]); else sc.B.home(d.first ? 0 : 700); } sc.fresh(); }
        plots(); paint();
      }, values: () => ({ lam: fmt(lam(), 3) + ' mm', th: fmt(CP / S.f / 2000, 2) + ' mm', ax: fmt(S.cyc * lam() / 2, 2) + ' mm', lat: fmt(us.beamWidth(S.F, lam(), S.ap, S.F), 2) + ' mm', A: S.cyc * lam() / 2, pit: P().pitch / lam(), slab: slab(S.F), sl: fmt(slab(S.F), 1) + ' mm' }) };
    },
  });
  const R = String.raw;
  App.text.probe = {
    read: R`
## Which probe for what?
| Probe | Field | Frequency | Use |
| [[Linear\|kind=linear]] | Rectangle, sharp near the skin | 5 to 18 MHz | Vessels, thyroid, breast, joints, lung surface |
| [[Curved\|kind=curved]] | Wide in the depth | 2 to 6 MHz | Abdomen, pregnancy, deep lung |
| [[Phased\|kind=phased]] | Wide fan through a small window | 2 to 4 MHz | Heart between ribs, brain through the temple |
| Endocavity | Strongly curved tip | 5 to 9 MHz | Transvaginal, transrectal |

! One rule decides most choices: the **highest frequency that still reaches** the target.

## Three kinds of sharpness
1. **In depth (axial):** half the length of the pulse. The same at every depth. Always the best.
2. **Side to side (lateral):** width of the beam. Best at the focus, worse below.
3. **Slice thickness (elevational):** set by the lens. The forgotten one. It fills small cysts with false echoes.

Move *Focus* and *Crystals used* and watch the curve. More crystals give a [[narrower focus|ap=36;plot=beam]] and a shorter sharp zone.

## One row, five rows, a matrix
A plain probe has [[one row|rows=1;plot=beam;look=row]] of crystals and a lens. Along the row the machine can focus wherever it likes. Across the row the lens gives one fixed focus, so the slice is thin at one depth only.
| Array | Rows | Across the row it can |
| 1D | 1 | Nothing: the lens decides |
| 1.25D | 3 to 7 | Switch rows on for deeper targets |
| [[1.5D\|rows=5;plot=beam;look=row]] | 5 to 9 | Focus at a depth of its choice |
| [[2D, matrix\|rows=64;plot=beam;look=row]] | 32 to 80 | Focus and **steer**: 3D and 4D without moving parts, two slices at once |
Compare the dashed line in *Beam width*. A thin slice means that small cysts stay black.
A cheaper way to 3D is a motor inside the case that tilts a normal row of crystals.

**What volumes are good for:** any plane afterwards, sizes without assuming an ellipsoid, the coronal plane of the uterus, a valve seen from above, the face of a fetus. **What they cost:** few volumes a second, less detail than one good plane, and every shadow is built into the volume. If the patient moves, it bends.

## The layers
- **Crystals** turn voltage into movement and echoes into voltage.
- **Damping block** ({{backing layer}}) stops them after two or three oscillations. A [[long ringing|cyc=7]] is more sensitive but blurs depth. That is good for Doppler.
- **Matching layers** guide the sound from hard ceramic into soft tissue. [[Without them|plot=match]] 80 % is thrown back.
- **Gel** removes air. With [[air|plot=match;air=true]] nothing enters the body.

## Care
- Never use alcohol on the lens unless the maker allows it.
- One dead crystal leaves a thin dark line that starts right at the skin. Quick test, only on an undamaged lens and cable: put a thin film of water on the face and slide a thin metal rod, such as a straightened paper clip, along it. Its echo should stay equally bright over the whole width.
- Probes for body cavities need a cover **and** high-level disinfection.`,
    physics: R`
## Thickness sets the tone
A crystal vibrates best when half a wavelength fits into it:
$$ d = \frac{\lambda_{crystal}}{2} = \frac{c_{PZT}}{2 f} $$
= Crystal thickness | th
At 15 MHz this is 0.13 mm, about a sheet of paper.

## Wavelength
$$ \lambda = \frac{c}{f} \qquad c = 1540 \; \text{m/s in soft tissue} $$
= Wavelength | lam

## Resolution
$$ \Delta z = \frac{n_{cycles} \, \lambda}{2} \qquad \Delta x \approx \lambda \, \frac{F}{D} $$
= In depth | ax
= Side to side at the focus | lat
F is the depth of the focus, D the width of the crystals used. Modern machines keep F/D nearly constant by adding crystals with depth (dynamic aperture).

## Matching
Part reflected at a border:
$$ R = \left( \frac{Z_2 - Z_1}{Z_2 + Z_1} \right)^2 \qquad Z = \rho \, c $$
PZT has Z = 30 MRayl, tissue 1.63: 80 % comes back. A layer of a quarter wavelength with impedance between both lets the wave pass, but only near one frequency. Two layers widen the band.

## Pitch and grating lobes
If neighbouring crystals are farther apart than the wavelength, energy also leaves at a false angle:
$$ \sin \theta_g = \sin \theta_0 \pm \frac{\lambda}{p} $$
A phased array steers to 45° and therefore needs a pitch below λ/2. A linear array may use up to one λ.

## Slice thickness
The same rule as side to side, but with the length of the crystals as the opening and the lens as the focus.
= Slice at the depth of the focus | sl
**Make it visible:** lay a thin film in gel, tilted by 45° across the slice. A perfect slice would show it as a line. You see a band, and at each depth the height of the band equals the thickness of the slice there.

## Near field
$$ N = \frac{D^2}{4 \lambda} $$
A beam can only be focused within the near field.`,
    build: R`
## The transmit side
| Part | Typical |
| Pulser | ±40 to ±90 V, switching 100 V within 20 ns |
| Transmit/receive switch | Protects the amplifier that must hear microvolts |
| Low-noise amplifier | 1 nV per root hertz |
| Variable gain | 40 to 60 dB over 200 µs (TGC in hardware) |
| Converter | 12 to 14 bit, 40 to 65 MHz per channel |
128 channels × 14 bit × 50 MHz = 90 Gbit/s before any processing. That is why the first beamformer stage sits in a chip, and why handheld probes contain so much electronics.

## New crystals
- **Single-crystal PMN-PT:** higher bandwidth, more sensitive, dislikes heat above 90 °C.
- **CMUT:** tiny drums on silicon. Bandwidth above 100 %, made like a computer chip. Whole-body handheld probes emulate linear, curved and phased heads with one chip.
- **Matrix arrays:** 2,000 to 10,000 elements, steering in both directions, live 3D.

## Choose a pitch
${'```'}python
import numpy as np

def grating_angle(pitch_mm, f_mhz, steer_deg, c=1.54):
    """Angle of the first grating lobe, or None if it does not exist."""
    s = np.sin(np.deg2rad(steer_deg)) - c / f_mhz / pitch_mm
    return None if abs(s) > 1 else np.rad2deg(np.arcsin(s))

for pitch in (0.15, 0.22, 0.30, 0.40):
    print(pitch, grating_angle(pitch, 3.0, 40))
${'```'}

## Regulation in one table
| Topic | Document |
| Acoustic output, MI and TI on the screen | IEC 60601-2-37, FDA guidance on diagnostic ultrasound (track 3) |
| Contact temperature | Below 43 °C on the skin, with simulated use |
| Output limits | ISPTA.3 720 mW/cm², MI 1.9, eye: 50 mW/cm² and MI 0.23 |
| Cleaning | IFU validated, Spaulding class |`,
    try: [['Resolve 0.15 mm in depth', (S, v) => v.A <= .15], ['Find a phased array with a pitch above λ/2', (S, v) => S.kind === 'phased' && v.pit > .5], ['Show what happens without gel', S => S.plot === 'match' && S.air], ['Get a slice under 3 mm at a depth of 12 cm', (S, v) => S.F >= 118 && S.F <= 122 && v.slab < 3], ['Put the probe together again', S => S.ex <= .02]],
  };
})();
