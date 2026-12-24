// The wave tank: a pulse travels, bends, bounces and comes back.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig, pen, MAPS } = App, { us, clamp, TAU, rng, gaussian } = IL, NX = 500, NY = 340, DX = .125, NE = 64, PIT = 6 * DX;
  const OBJ = { wires: 'Four wires', cyst: 'Cyst', stone: 'Stone', gas: 'Gas', layer: 'Fat layer', slope: 'Tilted border', metal: 'Metal plate', open: 'Nothing' };
  App.station({
    id: 'wave', title: 'The wave tank', find: 'wave propagation impedance reflection refraction Snell attenuation focusing steering beamforming delay and sum channel data shadow enhancement reverberation ring-down side lobe apodization finite difference',
    lede: 'The wave equation, solved live. Fire a pulse, watch it meet a stone, and see how 64 weak voices become one line of a picture.',
    state: { obj: 'wires', f: 1.5, cyc: 1.6, n: 64, F: 22, ang: 0, apo: true, scat: false, show: 'wave', run: true, loop: false, align: true, fire: 0 },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.15fr "a k" 1fr / minmax(0,1.75fr) minmax(0,1fr)'); const tank = new us.Tank(NX, NY, DX), cv = document.createElement('canvas'); cv.width = NX; cv.height = NY; const g2 = cv.getContext('2d'), im = g2.createImageData(NX, NY), base = new Uint8Array(NX * NY * 3); let xs = [], del = [], w8 = [], rf = null, rn = 0, step = 0, done = true, tEnd = 60, maxd = 0, amp = 1, ms = 2.2, dirty = true;
      const view = c.graphic('a', { cap: 'Tank, 62 × 42 mm', paint: draw, onPick: (x, y, ph, v) => { if (ph !== 'hover') { const b = box(v); S.F = clamp(Math.round(((y - b.y) / b.h) * NY * DX), 6, 40); S.ang = clamp(Math.round(Math.atan2(((x - b.x) / b.w - .5) * NX * DX, S.F) * 57.3), -40, 40); } } }), rfv = c.graphic('b', { cap: 'What each crystal hears', paint: drawRf }), ch = c.chart('k', { cap: 'Added together' });
      const box = v => { const k = Math.min(v.w / NX, (v.h - 30) / NY); return { w: NX * k, h: NY * k, x: (v.w - NX * k) / 2, y: 28 + (v.h - 28 - NY * k) / 2 }; };
      function scene() {
        const { c: C, rho, al } = tank, r = rng(4), a0 = .0133 * S.f / 1.5 * 1.6; C.fill(1.54); rho.fill(1); al.fill(a0); base.fill(0); const set = (f, cc, rr, aa, col) => { for (let j = 0, i = 0; j < NY; j++) for (let x = 0; x < NX; x++, i++) if (f((x - NX / 2) * DX, j * DX)) { C[i] = cc; rho[i] = rr; al[i] = aa; base.set(col, i * 3); } }, disc = (x0, y0, q) => (x, y) => (x - x0) ** 2 + (y - y0) ** 2 < q * q;
        for (let i = 0; i < NX * NY; i++) base.set([13, 30, 50], i * 3); if (S.scat) for (let i = 0; i < NX * NY; i++) if (r() < .06) rho[i] *= 1 + (r() - .5) * .24;
        if (S.obj === 'wires') for (const [x, y] of [[0, 12], [0, 22], [0, 32], [10, 22]]) set(disc(x, y, .3), 3, 4, a0, [240, 236, 220]); if (S.obj === 'cyst') { set(disc(0, 20, 7), 1.54, 1, a0 * .02, [8, 14, 26]); set((x, y) => Math.abs(Math.hypot(x, y - 20) - 7) < .2, 1.6, 1.08, a0, [70, 100, 130]); set((x, y) => y > 34.6 && y < 35, 1.8, 1.4, a0, [120, 150, 180]); } if (S.obj === 'stone') set(disc(0, 20, 4), 2.6, 1.9, a0 * 40, [232, 220, 186]); if (S.obj === 'gas') set((x, y) => ((x + 1) / 9) ** 2 + ((y - 24) / 4) ** 2 < 1, .9, .05, a0 * 2, [2, 3, 5]);
        if (S.obj === 'layer') { set((x, y) => y > 8 + 1.6 * Math.sin(x / 5) && y < 15 + 1.2 * Math.sin(x / 4 + 1), 1.42, .93, a0 * 1.3, [96, 74, 26]); set(disc(0, 28, .35), 3, 4, a0, [240, 236, 220]); } if (S.obj === 'slope') set((x, y) => y > 18 + x * .55, 1.95, 1.15, a0 * 1.5, [44, 70, 92]); if (S.obj === 'metal') set((x, y) => y > 18 && y < 20 && Math.abs(x) < 11, 4.2, 5, a0 * .3, [196, 205, 214]); tank.prepare(); reset();
      }
      function reset() {
        tank.clear(); xs = Array.from({ length: NE }, (_, i) => (i - (NE - 1) / 2) * PIT); const m = S.n / 2; w8 = xs.map((x, i) => { const u = (i - (NE - 1) / 2) / Math.max(.5, m); return Math.abs(u) > 1 ? 0 : S.apo && S.n > 4 ? .5 + .5 * Math.cos(Math.PI * u) : 1; }); del = us.delays(xs, S.F, S.ang * Math.PI / 180); const on = del.filter((_, i) => w8[i] > 0), mn = Math.min(...on); del = del.map(d => d - mn); maxd = us.delays([0], S.F, 0)[0]; const cen = us.delays([...xs, 0], S.F, S.ang * Math.PI / 180); maxd = cen[NE] - mn; tEnd = 2 * NY * DX / 1.54 + 8; step = 0; rn = Math.ceil(tEnd / (tank.dt * 3)) + 4; rf = new Float32Array(NE * rn); done = false; amp = 3.2 / Math.sqrt(S.n); S.run = true;
      }
      const s0 = () => S.cyc / S.f / 2.355; function src(p, t) { const s = s0(), W = TAU * S.f; for (let e = 0; e < NE; e++) { if (!w8[e]) continue; const u = t - del[e] - 3 * s; if (u > 3 * s || u < -3 * s) continue; const v = w8[e] * amp * tank.dt * 7 * Math.exp(-u * u / (2 * s * s)) * Math.cos(W * u), x = Math.round(xs[e] / DX + NX / 2) - 2; for (let k = 0; k < 5; k++) { p[2 * NX + x + k] += v; p[3 * NX + x + k] += v; } } }
      function advance(n) { for (let q = 0; q < n && !done; q++) { tank.step(1, src); if (step % 3 === 0) { const t = step / 3; for (let e = 0; e < NE; e++) { const x = Math.round(xs[e] / DX + NX / 2); rf[t * NE + e] = (tank.p[4 * NX + x] + tank.p[4 * NX + x - 1] + tank.p[4 * NX + x + 1]) / 3; } if (step % 6 === 0) tank.track(); } step++; if (tank.t > tEnd) { done = true; sum(); if (S.loop) reset(); else S.run = false; } } }
      function draw(g, w, h, t, v) {
        const b = box(v), D = im.data, { p, peak } = tank, gn = 1.5 * (1 + tank.t * .16), beam = S.show === 'beam'; if (beam) { let m = 1e-9; for (let i = 20 * NX; i < p.length; i++) if (peak[i] > m) m = peak[i]; const M = MAPS.hot; for (let i = 0; i < p.length; i++) { const e = clamp((20 * Math.log10(peak[i] / m + 1e-6) + 26) / 26, 0, 1) * 255 | 0, o = i * 4; D[o] = M[e * 3]; D[o + 1] = M[e * 3 + 1]; D[o + 2] = M[e * 3 + 2]; D[o + 3] = 255; } } else for (let i = 0; i < p.length; i++) { const o = i * 4, q = i * 3, v2 = p[i] * gn, a = v2 < 0 ? -v2 : v2, k = a > 1 ? 1 : Math.sqrt(a); if (v2 > 0) { D[o] = base[q] + (255 - base[q]) * k; D[o + 1] = base[q + 1] + (214 - base[q + 1]) * k; D[o + 2] = base[q + 2] * (1 - k * .6); } else { D[o] = base[q] * (1 - k * .5); D[o + 1] = base[q + 1] + (170 - base[q + 1]) * k; D[o + 2] = base[q + 2] + (255 - base[q + 2]) * k; } D[o + 3] = 255; }
        g2.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(cv, b.x, b.y, b.w, b.h); const X = x => b.x + (x / (NX * DX) + .5) * b.w, Y = y => b.y + y / (NY * DX) * b.h; for (let e = 0; e < NE; e++) { const on = w8[e] > 0, k = on && Math.abs(tank.t - del[e] - 3 * s0()) < 2 * s0(); g.fillStyle = k ? '#fff' : on ? '#1fa08f' : '#37506b'; g.fillRect(X(xs[e] - PIT * .4), b.y - 1, PIT * .8 / (NX * DX) * b.w, 5 + (on ? del[e] / Math.max(.2, maxd) * 14 : 0)); }
        const a = S.ang * Math.PI / 180, fx = S.F * Math.sin(a), fy = S.F * Math.cos(a); g.strokeStyle = '#ffe14d'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(fx) - 7, Y(fy)); g.lineTo(X(fx) + 7, Y(fy)); g.moveTo(X(fx), Y(fy) - 7); g.lineTo(X(fx), Y(fy) + 7); g.stroke(); pen.text(g, `${fmt(tank.t, 1)} µs`, b.x + b.w - 8, b.y + b.h - 12, { align: 'right', color: '#fff', halo: '#0b1624' }); pen.text(g, 'focus', X(fx) + 10, Y(fy) + 12, { color: '#ffe98a', halo: '#0b1624', size: 11.5 });
      }
      const at = (e, t) => { const k = t / (tank.dt * 3), a = Math.floor(k); return a < 0 || a >= rn - 1 ? 0 : rf[a * NE + e] * (1 - k + a) + rf[(a + 1) * NE + e] * (k - a); }, t0 = () => maxd + 3 * s0();
      const rcv = document.createElement('canvas'); rcv.width = NE; function drawRf(g, w, h) { if (!rf) return; const L = 10, T = 28, Wd = w - 20, H = h - T - 10, rows = 200; rcv.height = rows; const c2 = rcv.getContext('2d'), I = c2.createImageData(NE, rows); let mx = .004; const skip = t0() + 5; const val = new Float32Array(NE * rows); for (let j = 0; j < rows; j++) { const t = j / rows * tEnd, gain = Math.exp(.055 * t); for (let e = 0; e < NE; e++) { let a = 0; for (let q = 0; q < 3; q++) { const v = at(e, t + q * tEnd / rows / 3); if (Math.abs(v) > Math.abs(a)) a = v; } a *= gain; val[j * NE + e] = a; if (t > skip) mx = Math.max(mx, Math.abs(a)); } } for (let i = 0; i < val.length; i++) { const v = clamp(val[i] / mx * 1.4, -1, 1), o = i * 4; I.data[o] = v > 0 ? 20 + 235 * v : 20 + 20 * v; I.data[o + 1] = 34 + 170 * Math.abs(v); I.data[o + 2] = v > 0 ? 54 - 20 * v : 54 - 200 * v; I.data[o + 3] = 255; } c2.putImageData(I, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(rcv, L, T, Wd, H); const now = T + tank.t / tEnd * H; if (!done) pen.line(g, [[L, now], [L + Wd, now]], { color: '#ffe14d', width: 1 }); pen.text(g, 'time', L + Wd - 4, T + H - 9, { align: 'right', color: '#c5d5e4', size: 11, halo: '#0b1624' }); }
      const D = { sig: 0 };
      function sum() { const n = 420, a = S.ang * Math.PI / 180, Z = NY * DX, re = new Float32Array(n), off = t0(); for (let i = 0; i < n; i++) { const z = 2 + i / n * (Z - 3), x = z * Math.sin(a), y = z * Math.cos(a); let s = 0; for (let e = 0; e < NE; e++) { const d = S.align ? Math.hypot(xs[e] - x, y) : z; s += at(e, off + (z + d) / 1.54); } re[i] = s / NE; } const env = new Float32Array(n), k = Math.max(3, Math.round(1.54 / S.f / (Z / n) * .5)); for (let i = 0; i < n; i++) { let m = 0; for (let j = -k; j <= k; j++) m = Math.max(m, Math.abs(re[i + j] || 0)); env[i] = m * Math.exp(.0133 * S.f / 1.5 * 1.6 * 2 * i / n * Z / 1.54); } let mx = 1e-9; const from = Math.round((6 - 2) / (Z - 3) * n); for (let i = from; i < n; i++) mx = Math.max(mx, env[i]); D.sig = mx; ch.caption('Added together', S.align ? 'after shifting each crystal into step' : 'without shifting'); ch.set({ x: { label: 'Depth (mm)', min: 4, max: Z, unit: 'mm', name: 'Depth' }, y: { label: 'echo', min: 0, max: 1.1, ticks: [[0, '0'], [1, '1']] }, series: [{ color: 'var(--c2)', pts: Array.from(env, (v, i) => [2 + i / n * (Z - 3), Math.min(1.1, v / (S.align ? mx : Math.max(mx, D.ref || 0)))]), area: true }] }); if (S.align) D.ref = mx; c.touch(); }
      c.console(ui.group('In the tank!', ui.seg('obj', null, Object.entries(OBJ))), ui.group('Fire', ui.row(ui.button('Fire', () => { S.fire++; }, { go: true }), ui.button('Pause', () => { S.run = !S.run; })), ui.toggle('loop', 'Again and again'), ui.seg('show', 'Show', [['wave', 'Wave'], ['beam', 'Beam']])), ui.group('Pulse', ui.slider('f', 'Frequency', .7, 2.2, .1, { unit: 'MHz' }), ui.slider('cyc', 'Length', 1, 6, .2, { fmt: v => fmt(v, 1) + ' cycles' })), ui.group('Crystals', ui.slider('n', 'Crystals firing', 2, 64, 2), ui.toggle('apo', 'Softer at the edges')), ui.group('Aim', ui.slider('F', 'Focus', 6, 40, 1, { unit: 'mm' }), ui.slider('ang', 'Direction', -40, 40, 1, { unit: '°' }), ui.toggle('scat', 'Fine structure (speckle)')), ui.group('Receive', ui.toggle('align', 'Shift before adding')),
        ui.group('Numbers', ui.read(() => [['Wavelength', fmt(1.54 / S.f, 2) + ' mm'], ['Longest delay', fmt(Math.max(...del.filter((_, i) => w8[i] > 0)), 2) + ' µs'], ['Echo from 40 mm after', fmt(80 / 1.54) + ' µs']])));
      return { update(d) { if (d.first || d.has('obj') || d.has('scat')) scene(); else if (['f', 'cyc', 'n', 'F', 'ang', 'apo', 'fire'].some(k => d.has(k))) { if (d.has('f')) scene(); else reset(); } if (d.has('align') && done) sum(); view.redraw(); rfv.redraw(); }, frame() { if (S.run && !done) { const t = performance.now(), n = clamp(Math.round(10 / ms), 2, 14); advance(n); ms = ms * .9 + (performance.now() - t) / n * .1; view.redraw(); if (step % 3 === 0 || done) rfv.redraw(); } }, values: () => ({ lam: fmt(1.54 / S.f, 2) + ' mm', d: fmt(Math.max(...del.filter((_, i) => w8[i] > 0)), 2) + ' µs', done }) };
    },
  });
  const R = String.raw;
  App.text.wave = {
    read: R`
## What to look for
| In the tank | What happens | On the screen |
| [[Cyst\|obj=cyst]] | Nothing scatters, little is lost | Black, brighter behind (**enhancement**) |
| [[Stone\|obj=stone]] | Reflected and swallowed | Bright front, black **shadow** |
| [[Gas\|obj=gas]] | All reflected at the surface | Bright, then a "dirty" shadow |
| [[Fat layer\|obj=layer]] | Slower and uneven | Focus gets worse, targets move |
| [[Tilted border\|obj=slope]] | Beam bends, echo misses the probe | Border invisible, object displaced |
| [[Metal plate\|obj=metal]] | Rings inside the plate | **Comet tail** |

Borders are only seen well when the sound hits them at a right angle. Tilt the probe before you call something missing.

## From wave to line
1. All crystals fire with small delays, so that the waves arrive at the focus together.
2. Every wire sends back a round wave. It reaches the middle crystal first. Under *What each crystal hears* you see it as a **curve**.
3. The machine shifts the signals until the curve is straight and adds them. A weak echo from the right place grows, everything else averages out.
Turn [[shifting off|align=false]] and watch *Added together*.

## Side lobes
Some energy leaves to the side. Switch to [[Beam|show=beam;obj=open;apo=false]] and then make the edge crystals [[softer|show=beam;obj=open;apo=true]]. Side lobes put false echoes into the bladder and into cysts.

! Tip: click in the tank to move the focus.`,
    physics: R`
## The equations solved here
$$ \rho \, \frac{\partial \vec{v}}{\partial t} = -\nabla p \qquad \frac{\partial p}{\partial t} = -\rho \, c^2 \, \nabla \cdot \vec{v} - \alpha \, p $$
The page steps them on a grid of 500 × 340 points (0.125 mm), with a sponge at the rim that swallows waves. No reflection rule and no shadow is programmed. Both follow from ρ and c.

## At a border
$$ \frac{p_r}{p_i} = \frac{Z_2 - Z_1}{Z_2 + Z_1} \qquad \frac{\sin \theta_2}{\sin \theta_1} = \frac{c_2}{c_1} $$
| Border | Energy reflected |
| Fat and muscle | 1 % |
| Liver and kidney | below 0.1 % |
| Tissue and bone | about 40 % |
| Tissue and gas | 99.9 % |

## Delays
To focus at distance F, crystal i at position x waits
$$ \tau_i = \frac{F_{max} - \sqrt{F^2 + x_i^2}}{c} $$
= Longest delay now | d
If the true speed differs from 1540 m/s, all delays are slightly wrong. In 3 cm of fat the picture is blurred for this reason. Some machines let you choose another speed.

## Loss
$$ A(z) = A_0 \cdot 10^{-\alpha f z / 20} \qquad \alpha \approx 0.5 \; \text{dB per cm and MHz, one way} $$
At 5 MHz and 10 cm: 0.5 · 5 · 20 cm = 50 dB on the way there and back. An echo is 100,000 times weaker in energy than at the start.

## Time
Sound needs 13 µs for 1 cm of depth and back. This number limits everything: 15 cm need 195 µs per line, so 128 lines give 40 pictures per second.`,
    build: R`
## Delay and sum in 20 lines
${'```'}python
import numpy as np

def delay_and_sum(rf, xs, fs, z, x, c=1540.0, f_number=1.5):
    """rf: (samples, channels), xs: element positions (m), fs in Hz.
    Plane wave straight down. Returns the beamformed picture (z, x)."""
    out = np.zeros((z.size, x.size))
    ch = np.arange(xs.size)
    for i, zi in enumerate(z):
        for j, xj in enumerate(x):
            t = (zi + np.sqrt(zi**2 + (xs - xj) ** 2)) / c        # there and back
            k = t * fs
            k0 = np.clip(k.astype(int), 0, rf.shape[0] - 2)
            s = rf[k0, ch] * (1 - k + k0) + rf[k0 + 1, ch] * (k - k0)
            use = np.abs(xs - xj) < zi / (2 * f_number)          # constant F-number
            out[i, j] = (s * use * np.hanning(xs.size)).sum()
    return out
${'```'}
Then the envelope (Hilbert transform), then the logarithm. For speed: precompute delays once per geometry, use a GPU, and work on IQ data at a lower rate.

## Ways to build a frame
| Method | Shots per picture | Pictures per second |
| Focused lines | 128 to 256 | 20 to 60 |
| Multi-line, 4 to 16 at once | 16 to 64 | 100 to 300 |
| Plane waves, 11 angles | 11 | 1,000 |
| One plane wave | 1 | 10,000 (shear waves, microbubbles) |

## Learned beamforming
The channel data of a frame is 100 times as large as the picture. A small network can choose the channel weights for each pixel (adaptive apodization). Public data: PICMUS, CUBDL. Compare contrast **and** speckle statistics, since a filter that simply darkens cysts also raises contrast.

## Simulators to know
**Field II** (fast, linear), **k-Wave** (full wave, heat, elastic media), **MUST** and **SIMUS**. The solver on this page is a small cousin of k-Wave.`,
    try: [['Make the shadow of a stone', (S, v) => S.obj === 'stone' && v.done], ['Steer the beam by 20° or more', S => Math.abs(S.ang) >= 20], ['Add the signals without shifting them', S => !S.align], ['Compare the beam with 6 and with 64 crystals', S => S.show === 'beam' && S.n <= 6]],
  };
})();
