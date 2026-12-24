// The CT gantry: rotation, table, pitch, rows, two tubes.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig } = App, { ct, clamp, TAU } = IL, ROWS = { '16x1.5': [16, 1.5], '64x0.6': [64, .6], '192x0.6': [192, .6], '320x0.5': [320, .5] }, PATH = ['collimator', 'grid', 'modules', 'das', 'detector'];
  App.station({
    id: 'gantry', title: 'The CT gantry', find: 'helical spiral pitch collimation rows detector slip ring dual source temporal resolution scout topogram bowtie rotation time',
    lede: 'Close to a tonne of metal turns up to four times a second around the patient while the table slides. Slow it down and take the cover off.',
    state: { cover: false, rot: .5, pitch: 1, rows: '64x0.6', dual: false, mode: 'helical', z0: 1010, z1: 1250, play: true, slow: 12, kVp: 120, mAs: 180, labels: true, plot: 'z' },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.35fr "a c" 1fr / minmax(0,1.5fr) minmax(0,1fr)'); const long = () => coll() * 1040 / 570, size = () => ({ det: long(), wide: coll(), rows: S.rows.replace('x', ' x ') + ' mm', lite: true }), rw = () => ROWS[S.rows], coll = () => rw()[0] * rw()[1];
      // the scanner from "Take it apart". The lab's axes: x across, y down, z towards the head, zero in the scan plane
      const SHUT = ['ct.front', 'ct.panels', 'ct.cradle', 'ct.tablebase'], BARE = ['ct.tube', 'ct.detector', 'ct.bowtie', 'ct.collimator', 'ct.slipring', 'ct.hvtank', 'ct.das', 'ct.drum', 'ct2.tube', 'ct2.detector'], COAT = ['front', 'trim', 'display', 'panels', 'lasers', 'rear', 'exhaust'].map(i => 'ct.' + i), ROOM = ['aux', 'inverter', 'rotorctl', 'exchanger', 'hoses', 'weights'].map(i => 'ct.' + i), second = { h: undefined, f: undefined, e: undefined, l: undefined };
      const sc = c.machine('a', { parts: { ct: { skip: ['tilt', 'pdu', 'gantryctl', 'looms'], set: { up: 88, ...size() } }, ct2: { of: 'ct', later: true, only: ['tube', 'bowtie', ...PATH], rot: [0, 0, -95], set: { half: 17, ...size() } } }, world: { at: [0, 0, 30], rot: [180, 0, 0] }, floor: -1000, light: [-.55, 1.2, 1], view: { dir: [.62, .24, 1], fill: .88, list: ['ct.left', 'ct.right', 'ct.stand'] }, hint: 'Click a part to read about it. Slowed down so you can follow the tube', tick,
        info: { ct2: p => ({ ...second, n: ('Second ' + App.partInfo('ct', p).n).replace(/ ([A-Z])([a-z])/, (m, x, y) => ' ' + x.toLowerCase() + y) }), 'ct2.tube': { w: 'Turns 95 degrees behind the first. Each tube only has to cover a quarter of a turn, so the picture takes half the time. The units that sat here are left out: a real scanner with two tubes is packed differently.', d: [['Fan of the second system', '34°, a field of about 33 cm']] },
          'ct.detector': () => ({ d: [['Rows', S.rows.replace('x', ' × ') + ' mm at the centre'], ['Length along the patient', fmt(long()) + ' mm, 1.8 times as long as at the centre'], ['Distance from the focal spot', '1,040 mm']] }), 'ct.modules': () => ({ d: [['Cells', '912 channels × ' + rw()[0] + ' rows = ' + fmt(912 * rw()[0])]] }), 'ct.collimator': () => ({ d: [['Beam at the centre', fmt(coll(), 1) + ' mm'], ['Gap between the blades', fmt(coll() * 128 / 570, 1) + ' mm']] }), 'ct.cradle': () => ({ d: [['Speed now', S.mode === 'axial' ? 'moves between the turns' : fmt(feed() / S.rot) + ' mm/s']] }) } }), film = c.film('b', { cap: 'Scout: drag the yellow lines', window: false, onPick: pick, fmt: () => '' }), ch = c.chart('c', { cap: 'What each row sees' });
      const mover = new T3.Group(); sc.add(mover); App.patient3d({ add: o => mover.add(...sc.own(o)), get gone() { return sc.gone; }, set dirty(v) { sc.invalidate(); } }, { pose: 'up', organs: ['bone', 'lung'], region: 'all', s: 3.4 });
      const light = () => { const m = new T3.Mesh(new T3.BufferGeometry(), App.beam('#ffc65c', .085)); m.renderOrder = 7; m.frustumCulled = false; return m; }, ray = light(), ray2 = light(); sc.ride('ct:rot', ray); sc.ride('ct2:rot', ray2);
      const helix = Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, .95), done = Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, .35); mover.add(...sc.own(helix, done)); const box = Sh.box(1, 1, 1, App.beam('#ffe14d', .07)); mover.add(...sc.own(box));
      let w = 0, t = 0, sct = null, was = '', beat = 0; const feed = () => S.mode === 'axial' ? coll() : S.pitch * coll(), zc = () => (S.z0 + S.z1) / 2, len = () => S.z1 - S.z0, turns = () => S.mode === 'axial' ? Math.ceil(len() / coll()) : (len() + coll()) / feed(), time = () => S.mode === 'axial' ? turns() * S.rot + (turns() - 1) * 1 : turns() * S.rot;
      function tick(now, dt) { if (!S.play || App.still.matches) return 0; const real = dt / S.slow; w += real / S.rot * TAU; t += real; const T = time(); if (t > T + .6 * T) t = 0; pose(); return ++beat % 3 ? 1 : 2; }
      function pose() { const T = time(), u = clamp(t / T, 0, 1), z = S.mode === 'axial' ? S.z0 + coll() * (Math.min(turns() - 1, Math.floor(u * turns())) + .5) : S.z0 - coll() / 2 + u * (len() + coll()); mover.position.z = -z; if (sc.ok) { sc.B.turn('ct:rot', -w / TAU * 360 % 360); sc.B.turn('ct2:rot', -w / TAU * 360 % 360); sc.B.shift(['ct.cradle', 'ct.pad', 'ct.headrest'], [0, 0, z - 2190]); } const N = 700, a = [], tt = Math.min(turns(), 90), nn = Math.min(N, Math.ceil(tt * 40)); if (S.mode === 'helical') for (let i = 0; i <= nn; i++) { const f = u * i / nn, q = w - (u - f) * turns() * TAU; a.push([Math.sin(-q) * -285, -Math.cos(q) * 285, S.z0 - coll() / 2 + f * (len() + coll())]); } else for (let k = 0; k <= Math.min(turns() - 1, Math.floor(u * turns())); k++) for (let i = 0; i <= 40; i++) a.push([Math.sin(i / 40 * TAU) * 285, -Math.cos(i / 40 * TAU) * 285, S.z0 + coll() * (k + .5)]); Sh.setLine(helix, a.length > 1 ? a : [[0, 0, 0], [0, 0, 1]]); }
      function room(d) {
        if (sc.ok) {
          if (S.rows !== was) { const n = ['ct', 'ct2']; for (const m of n) { if (was) { if (sc.job.parts[m].later) Object.assign(sc.job.parts[m].set, size()); else sc.again(m, PATH, size()); } } was = S.rows; const F = App.asm.ct.fan; ray.geometry.dispose(); ray2.geometry.dispose(); ray.geometry = F(26, long()); ray2.geometry = F(17, long()); }
          if (S.dual) sc.bring('ct2'); ray2.visible = S.dual; sc.B.set({ see: !S.cover, hide: new Set([...S.cover ? [] : COAT, ...S.dual ? ROOM : ['ct2.image']]), names: S.labels && (S.cover ? SHUT : BARE) }); sc.fresh();
        }
        box.scale.set(460, 290, len()); box.position.set(0, 4, zc()); done.visible = false; pose(); sc.invalidate(true);
      }
      async function look() { film.busy(.1); sct = await App.sim.scout({ px: 1.5, progress: p => { if (c.alive) film.busy(p); } }); if (!c.alive) return; film.busy(null); film.set({ a: sct.img, w: sct.w, h: sct.h, mm: sct.px, wc: .46, ww: .86, key: 's', win: false }); lines(); }
      function lines() { if (!sct) return; const y = z => (sct.Z1 - z) / sct.px; film.marks([{ line: [[4, y(S.z1)], [sct.w - 4, y(S.z1)]], text: 'end', at: [8, y(S.z1) - 6], exact: true }, { line: [[4, y(S.z0)], [sct.w - 4, y(S.z0)]], text: 'start', at: [8, y(S.z0) + 26], exact: true }]); }
      let drag = null; function pick(x, y, ph) { if (!sct) return false; const z = sct.Z1 - y * sct.px; if (ph === 'down') drag = Math.abs(z - S.z0) < Math.abs(z - S.z1) ? 'z0' : 'z1'; if (drag) S[drag] = Math.round(clamp(z, drag === 'z0' ? 860 : S.z0 + 20, drag === 'z1' ? 1745 : S.z1 - 20)); if (ph === 'up') drag = null; return true; }
      function chart() {
        if (S.plot === 'z') { const [n, d] = rw(), f = feed(), show = Math.min(n, 12), L = []; for (let r = 0; r < show; r++) { const o = ((r + .5) / show - .5) * n * d, pts = []; if (S.mode === 'axial') for (let k = 0; k < 3; k++) { pts.push([k * 360, k * f + o], [(k + 1) * 360 - 1, k * f + o]); if (k < 2) pts.push([NaN, NaN]); } else pts.push([0, o], [1080, 3 * f + o]); L.push({ name: r ? '' : show < n ? `every ${Math.round(n / show)}th row` : 'rows', color: r % 2 ? 'var(--c4)' : 'var(--c0)', width: 1.2, pts: pts.filter(p => p[0] === p[0]) }); } ch.caption('Table movement over three turns', S.mode === 'axial' ? 'step and shoot' : `pitch ${fmt(S.pitch, 2)}`); ch.set({ x: { label: 'Tube angle (degrees)', min: 0, max: 1080, ticks: [0, 360, 720, 1080], unit: '°', name: 'Angle' }, y: { label: 'Position (mm)' }, series: L, legend: false, hover: false }); }
        else { const A = [], B = []; for (let r = .2; r <= 1.5; r += .02) { A.push([r, (TAU / r) ** 2 * .61 / 9.81]); B.push([r, r * 1000 / 2]); } const G = S.plot === 'g'; ch.caption(G ? 'Force on the tube' : 'Time to collect half a turn'); ch.set({ x: { label: 'Rotation time (s)', min: .2, max: 1.5, unit: 's', name: 'Rotation' }, y: { label: G ? 'times gravity' : 'ms', min: 0 }, series: G ? [{ color: 'var(--c4)', pts: A }] : [{ name: 'One tube', color: 'var(--c4)', pts: B }, { name: 'Two tubes', color: 'var(--c0)', pts: B.map(([x, y]) => [x, y / 2]) }], marks: [{ x: S.rot, text: 'now' }] }); }
      }
      const dose = () => ct.ctdi(S.kVp, S.mAs, S.mode === 'axial' ? 1 : S.pitch);
      c.console(ui.group('Movement', ui.seg('mode', null, [['helical', 'Helical'], ['axial', 'Step and shoot']]), ui.slider('rot', 'Rotation time', .25, 1.5, .01, { unit: 's' }), ui.slider('pitch', 'Pitch', .2, 3.2, .05, { when: s => s.mode === 'helical' })), ui.group('Detector', ui.seg('rows', 'Rows × width (mm)', Object.keys(ROWS).map(k => [k, k.replace('x', ' × ')])), ui.toggle('dual', 'Second tube')), ui.group('Exposure', ui.slider('kVp', 'Tube voltage', 70, 140, 10, { unit: 'kVp' }), ui.slider('mAs', 'mAs per turn', 20, 500, 5)),
        ui.group('View', ui.toggle('cover', 'Cover on'), ui.toggle('labels', 'Labels'), ui.toggle('play', 'Turning'), ui.slider('slow', 'Slow motion', 1, 60, 1, { fmt: v => fmt(v) + ' ×', log: true })), ui.group('Chart', ui.seg('plot', null, [['z', 'Sampling'], ['tr', 'Timing'], ['g', 'Force']])),
        ui.group('This scan', ui.read(() => { const d = dose(), L = (len() + (S.mode === 'helical' ? coll() : 0)) / 10; return [['Beam width', fmt(coll(), 1) + ' mm'], ['Table speed', S.mode === 'axial' ? 'stops' : fmt(feed() / S.rot) + ' mm/s'], ['Length', fmt(len()) + ' mm'], ['Scan time', fmt(time(), 1) + ' s'], ['Temporal resolution', fmt(S.rot * 1000 / (S.dual ? 4 : 2)) + ' ms'], ['Effective mAs', fmt(S.mAs / (S.mode === 'axial' ? 1 : S.pitch))], ['CTDIvol', sig(d) + ' mGy'], ['DLP', sig(d * L) + ' mGy cm'], ['Pull on the tube', fmt((TAU / S.rot) ** 2 * .61 / 9.81) + ' g']]; })));
      look(); return { update(d) { if (d.has('pitch') || d.has('rows') || d.has('mode') || d.has('z0') || d.has('z1')) t = 0; if (S.pitch > 1.55 && !S.dual && d.has('pitch')) App.toast('With one tube, a pitch above 1.5 leaves gaps. Switch on the second tube to fill them.'); room(d); chart(); if (!d.first) lines(); }, values: () => ({ speed: fmt(feed() / S.rot) + ' mm/s', t: fmt(time(), 1) + ' s', tr: fmt(S.rot * 1000 / (S.dual ? 4 : 2)) + ' ms', eff: fmt(S.mAs / S.pitch), ctdi: sig(dose()) + ' mGy', g: fmt((TAU / S.rot) ** 2 * .61 / 9.81) + ' g', time: time(), res: S.rot * 1000 / (S.dual ? 4 : 2), length: len() }) };
    },
  });
  const R = String.raw;
  App.text.gantry = {
    read: R`
## What turns and what stands still
- **Turning:** tube, high-voltage generator, bowtie filter, collimator, detector and its electronics. Together 700 kg or more.
- **Standing:** table, power supply, computers. Power and data cross on {{slip ring|slip rings}} and by radio or light. Slip rings made continuous rotation, and so helical scanning, possible.
- **Bowtie filter:** thin in the middle, thick at the sides. It evens out the beam behind a round patient and lowers skin dose at the edges. It only works if the patient lies in the centre: 3 cm off centre can raise noise and surface dose by 20 % or more.

## Pitch
$$ \text{pitch} = \frac{\text{table movement per turn}}{\text{total beam width}} $$
| Pitch | Effect |
| [[0.2 to 0.4\|pitch=0.25]] | Heavy overlap. Used for gated heart scans, so that every phase is seen |
| [[0.8 to 1.2\|pitch=1]] | Routine body scans |
| [[1.4 to 1.5\|pitch=1.45]] | Fast, lower dose, more helical artefact |
| [[3.2 with two tubes\|dual=true;pitch=3.2]] | Whole chest in under a second, free of breathing |
At fixed mAs the dose falls as pitch rises. Most scanners raise the mA to keep the *effective mAs* and noise the same, and then pitch no longer changes dose.

## Temporal resolution
One picture needs half a turn of data. At [[0.5 s|rot=0.5]] that is 250 ms, too slow for a beating heart. Remedies: [[faster rotation|rot=0.25]], [[a second tube at about 90°|dual=true]] (a quarter turn is enough), or combining data from several beats. Beta blockers buy time as well.

## Rows
More rows cover more length per turn. [[320 rows of 0.5 mm|rows=320x0.5]] cover 16 cm: a whole heart or brain without moving the table. The wide beam also opens like a cone, which brings cone-beam artefacts and more scatter.`,
    physics: R`
## Table speed and scan time
$$ v = \frac{\text{pitch} \cdot N \cdot d}{t_{rot}} \qquad t = \frac{L + N d}{v} $$
= Table speed | speed
= Scan time | t

## Effective mAs and dose
$$ mAs_{eff} = \frac{mA \cdot t_{rot}}{\text{pitch}} \qquad CTDI_{vol} = \frac{CTDI_w}{\text{pitch}} $$
= Effective mAs | eff
= CTDIvol | ctdi

## Temporal resolution
$$ \Delta t = \frac{t_{rot}}{2} \;\text{(one tube)} \qquad \frac{t_{rot}}{4} \;\text{(two tubes)} $$
= Now | tr

## Why rotation is not faster still
$$ a = \omega^2 r $$
= At the tube | g
[[See the curve|plot=g]]. The force grows with the square of the speed. The bearings of the anode carry this load on top of the anode's own rotation, which is why CT tubes use liquid-metal bearings.

## Helical interpolation
While the tube goes round, the table moves, so no two views belong to the same plane. For each plane the computer interpolates between neighbouring rows, or between rays from opposite sides. The [[sampling chart|plot=z]] shows the position of every row: where lines are dense, noise is low. Where they leave gaps, data are missing.
The cone angle at the outermost row is
$$ \tan\kappa = \frac{N d / 2}{R_F} $$
Above about 1° the cone has to be taken into account in the reconstruction (Feldkamp or iterative methods).`,
    build: R`
## Raw data in numbers
A 64-row scanner reads about 900 channels × 64 rows × 1000 views per turn × 2 bytes. At 0.3 s a turn that is **380 MB each second**, more with two tubes or energy bins. This is why data leave the gantry by a contactless link and reconstruction runs on graphics cards.

## What of all this reaches you
| DICOM attribute | Tag | Remark |
| SpiralPitchFactor | (0018,9311) | Often only in enhanced or newer objects |
| TableSpeed, TableFeedPerRotation | (0018,9309), (0018,9310) | |
| SingleCollimationWidth, TotalCollimationWidth | (0018,9306), (0018,9307) | Rows × width |
| ExposureTime, XRayTubeCurrent | (0018,1150), (0018,1151) | In ms and mA, per slice when current is modulated |
| CTDIvol | (0018,9345) | Per image |
| GantryDetectorTilt | (0018,1120) | If not 0, the stack is **sheared**. A viewer that ignores it bends the head |
Raw projections themselves are vendor secrets. DICOM-CT-PD is an open format used in research challenges.

## A trap for volume software
Never compute slice spacing from *SliceThickness*. Slices may overlap (3 mm thick every 1.5 mm). Sort by position along the normal and use differences:
${'```'}python
import numpy as np
n = np.cross(row, col)                          # from ImageOrientationPatient
pos = np.array([np.dot(ipp, n) for ipp in ipps])
order = np.argsort(pos)
gaps = np.diff(pos[order])
assert np.allclose(gaps, gaps[0], atol=0.01), "missing or irregular slices"
${'```'}
Missing slices are common in archives and lead to wrong volumes, wrong vessel lengths and broken 3D models without any error message.`,
    try: [['Scan at least 300 mm in less than one second', (S, v) => v.length >= 300 && v.time < 1], ['Reach a temporal resolution below 80 ms', (S, v) => v.res < 80], ['Take the cover off and find the bowtie filter', S => !S.cover && S.labels], ['Plan a scan of the head only', S => S.z0 >= 1500 && S.z1 >= 1690]],
  };
})();
