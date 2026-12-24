// Elastography: push the tissue with sound and time the wave.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig, pen, MAPS } = App, { clamp } = IL, W = 42, H = 36;
  const PRE = { normal: ['Healthy liver', { E: 4.5, eta: 8, lump: 'none' }], fib: ['Fibrosis', { E: 10.5, eta: 10, lump: 'none' }], cir: ['Cirrhosis', { E: 24, eta: 12, lump: 'none' }], breast: ['Breast cancer', { E: 12, lump: 'hard', LE: 90, r: 5, eta: 5 }], cystl: ['Simple cyst', { E: 12, lump: 'cyst', LE: .3, r: 6, eta: 5 }], thyr: ['Thyroid nodule', { E: 14, lump: 'hard', LE: 40, r: 5, eta: 5 }] };
  App.station({
    id: 'stiff', title: 'Stiffness', find: 'elastography shear wave speed Young modulus kPa liver fibrosis cirrhosis FibroScan transient ARFI strain MR elastography acoustic radiation force mechanical index thermal index safety ALARA output breast thyroid acoustic streaming cyst debris',
    lede: 'A strong pulse nudges the tissue by a hundredth of a millimetre. How fast the ripple runs away tells you what your fingers used to feel.',
    state: { pre: 'normal', E: 4.5, eta: 8, lump: 'none', LE: 60, r: 5, F: 18, amp: 1, press: 0, noise: 25, two: true, show: 'kpa', x: 21, y: 18, t: 6, play: true, max: 30, MI: 1.4, stir: false, mu: 1 },
    preset(o) { return PRE[o.pre] ? { ...PRE[o.pre][1], x: 21, y: 18, max: PRE[o.pre][1].E > 20 || PRE[o.pre][1].lump === 'hard' ? 100 : 30, ...o } : o; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.35fr "k k" 1fr / minmax(0,1fr) minmax(0,1fr)'); const fa = c.film('a', { cap: 'The ripple, slowed 200 times', window: false, onPick: put, paint: deco }), fb = c.film('b', { cap: 'Stiffness', window: false, onPick: put, fmt: (g, x, y, i, j) => { const v = val ? val[j * R.nx + i] : NaN; return v === v ? fmt(v, 1) + (S.show === 'kpa' ? ' kPa' : ' m/s') : 'no signal'; }, paint: ring }), ch = c.chart('k', { cap: 'When the ripple arrives' });
      let R = null, bg = null, tt = 0, fr = null, ov = null, val = null; function put(x, y) { if (!R) return; S.x = clamp(Math.round(x * R.dx * 2) / 2, 5, W - 5); S.y = clamp(Math.round(y * R.dx * 2) / 2, 5, H - 4); }
      const eff = () => S.E * (1 + S.press * .012 * 3), LE = () => S.lump === 'cyst' ? .3 : S.LE; // pressing hard makes tissue look stiffer
      const go = c.live(async (draft, stale) => { const o = { E: eff(), lump: S.lump === 'none' ? null : { E: S.lump === 'cyst' ? .3 : LE(), r: S.r, x: 21, y: 18 }, push: S.two ? [5, 37] : [5], F: S.F, w: W, h: H, amp: S.amp * (S.MI / 1.4) ** 2, eta: S.eta / 100, noise: S.noise / 60 / Math.max(.15, S.amp * (S.MI / 1.4) ** 2) }, r = await c.run('vessel.shear', o); if (stale()) return; R = r; backdrop(); fr = new Float32Array(r.nx * r.ny); ov = new Uint8ClampedArray(r.nx * r.ny * 4); draw(); mapit(); });
      function backdrop() { const { nx, ny, dx } = R, r = IL.rng(9), G = IL.gaussian(r), a = new Float32Array(nx * ny), b = new Float32Array(nx * ny); for (let i = 0; i < a.length; i++) { a[i] = G(); b[i] = G(); } const A = IL.blur2(a, nx, ny, .8), B = IL.blur2(b, nx, ny, .8); bg = new Float32Array(nx * ny); for (let j = 0, i = 0; j < ny; j++) for (let x = 0; x < nx; x++, i++) { let g = 62 + 26 * Math.log(Math.hypot(A[i], B[i]) * 3 + .05); if (S.lump !== 'none') { const q = Math.hypot(x * dx - 21, (j * dx - 18) * 1.05) / S.r; if (q < 1) g = S.lump === 'cyst' ? 6 : g * .52; else if (S.lump === 'cyst' && Math.abs(x * dx - 21) < S.r * .9 && j * dx > 18) g += 22; } bg[i] = clamp(g, 4, 130); } }
      function draw() { if (!R) return; const { nx, ny, film, times, frames } = R, f = clamp(S.t / times[frames - 1] * (frames - 1), 0, frames - 1), i0 = clamp(Math.floor(f), 1, frames - 1), i1 = Math.min(frames - 1, i0 + 1), u = clamp(f - i0, 0, 1), n = nx * ny; let mx = 1e-9; for (let i = 0; i < n; i++) { fr[i] = (film[i0 * n + i] - film[(i0 - 1) * n + i]) * (1 - u) + (film[i1 * n + i] - film[(i1 - 1) * n + i]) * u; if (Math.abs(fr[i]) > mx) mx = Math.abs(fr[i]); } if (!R.top) { R.top = 0; for (let i = n; i < film.length; i++) { const v = Math.abs(film[i] - film[i - n]); if (v > R.top) R.top = v; } } mx = Math.max(mx * .8, R.top * .05); for (let i = 0; i < n; i++) { const e = clamp(fr[i] / mx, -1, 1), q = i * 4, m = ((e * .5 + .5) * 255 | 0) * 3; ov[q] = MAPS.diff[m]; ov[q + 1] = MAPS.diff[m + 1]; ov[q + 2] = MAPS.diff[m + 2]; ov[q + 3] = S.stir && S.lump === 'cyst' ? 0 : Math.min(255, Math.max(0, Math.abs(e) - .04) * 520); } fa.set({ a: bg, w: nx, h: ny, mm: R.dx, wc: 64, ww: 128, key: 'st', win: false, over: { a: ov, k: .92 } }); if (S.stir && S.lump === 'cyst') fa.caption('Streaming in the fluid', `a Doppler beam stirs it, ${sig(flowU(), 2)} mm/s in the middle`); else fa.caption('The ripple, slowed', `${fmt(S.t, 1)} ms after the push. Orange moves down, blue swings back`); }
      function mapit() { const { nx, ny, speed, dx } = R; val = Float32Array.from(speed, v => S.show === 'kpa' ? 3 * v * v : v); const mx = S.show === 'kpa' ? S.max : Math.sqrt(S.max / 3); const o2 = new Uint8ClampedArray(nx * ny * 4); for (let i = 0; i < val.length; i++) { const v = val[i]; if (v !== v) continue; const e = (clamp(v / mx, 0, 1) * 255 | 0) * 3; o2[i * 4] = MAPS.stiff[e]; o2[i * 4 + 1] = MAPS.stiff[e + 1]; o2[i * 4 + 2] = MAPS.stiff[e + 2]; o2[i * 4 + 3] = 255; } fb.set({ a: bg, w: nx, h: ny, mm: dx, wc: 64, ww: 128, key: 'mp', win: false, over: { a: o2, k: .72 } }); fb.caption(S.show === 'kpa' ? 'Stiffness' : 'Speed of the ripple', `scale 0 to ${fmt(mx, S.show === 'kpa' ? 0 : 1)} ${S.show === 'kpa' ? 'kPa' : 'm/s'}`); chart(); c.touch(); }
      const roi = () => { if (!R) return { m: NaN, sd: 0, n: 0 }; const { nx, speed, dx } = R, r = 3.2, v = []; for (let j = -11; j <= 11; j++) for (let i = -11; i <= 11; i++) { if (Math.hypot(i, j) * dx > r) continue; const q = speed[(Math.round(S.y / dx) + j) * nx + Math.round(S.x / dx) + i]; if (q === q) v.push(q); } v.sort((a, b) => a - b); if (v.length < 60) return { m: NaN, sd: 0, n: v.length }; const m = v[v.length >> 1], iq = v[Math.floor(v.length * .75)] - v[Math.floor(v.length * .25)]; return { m, iq, n: v.length, q: iq / m }; };
      function deco(g, f) { if (!R) return; if (S.stir && S.lump === 'cyst') { stream(g, f); return; } const p = f.toScreen(5 / R.dx, (S.F - 6) / R.dx), q = f.toScreen(5 / R.dx, (S.F + 6) / R.dx); if (S.t < 1.6) pen.arrow(g, p[0], p[1], q[0], q[1], { width: 3 }); pen.text(g, 'push', q[0], q[1] + 12, { align: 'center', color: '#ffe98a', size: 12, halo: '#0b1624' }); const l = f.toScreen(6 / R.dx, S.y / R.dx), r = f.toScreen((W - 4) / R.dx, S.y / R.dx); pen.line(g, [l, r], { color: '#7fd8c8', width: 1, dash: [4, 4] }); }
      function ring(g, f) { if (!R) return; const c0 = f.toScreen(S.x / R.dx, S.y / R.dx), e = f.toScreen((S.x + 3.2) / R.dx, S.y / R.dx); g.save(); g.strokeStyle = '#ffe14d'; g.lineWidth = 2; g.beginPath(); g.arc(c0[0], c0[1], e[0] - c0[0], 0, 7); g.stroke(); g.restore(); const H2 = Math.min(110, f.h * .5), bx = f.w - 20, by = 44; for (let i = 0; i < H2; i++) { const m = Math.round((1 - i / H2) * 255) * 3; g.fillStyle = `rgb(${MAPS.stiff[m]},${MAPS.stiff[m + 1]},${MAPS.stiff[m + 2]})`; g.fillRect(bx, by + i, 9, 1.5); } }
      function chart() { const { nx, dx, film, times, frames, ny } = R, n = nx * ny, pts = [], y = Math.round(S.y / dx), vel = (f, q) => film[f * n + q] - film[(f - 1) * n + q], lim = R.top * .012; for (let x = 7; x <= W - 5; x += 1) { const q = y * nx + Math.round(x / dx); if (S.lump === 'cyst' && Math.hypot(x - 21, S.y - 18) < S.r) continue; let m = 0, k = 0; for (let f = 1; f < frames; f++) { const v = vel(f, q); if (v > m) { m = v; k = f; } else if (m > lim && v < m * .9) break; } if (m > lim && k > 1 && k < frames - 1) { const a = vel(k - 1, q), b = vel(k, q), d = vel(k + 1, q), o = (a - d) / (2 * (a - 2 * b + d) || 1); pts.push([x - 5, (times[k] + times[k - 1]) / 2 + clamp(o, -.5, .5) * (times[k + 1] - times[k])]); } } const mine = pts.filter(p => Math.abs(p[0] + 5 - S.x) <= 4), av = i => mine.reduce((a, b) => a + b[i], 0) / (mine.length || 1), mx = av(0), my = av(1), sl = mine.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / (mine.reduce((a, p) => a + (p[0] - mx) ** 2, 0) || 1), line = [[mx - 6, my - 6 * sl], [mx + 6, my + 6 * sl]].map(p => [p[0], Math.max(0, p[1])]); D.sl = sl > 0 ? 1 / sl : NaN; ch.caption('When the ripple arrives', `along the dotted line${sl > 0 ? `, slope at the ring ${fmt(1 / sl, 2)} m/s` : ''}`); ch.set({ x: { label: 'Distance from the push (mm)', min: 0, max: W - 8, unit: 'mm', name: 'Distance' }, y: { label: 'ms', min: 0, max: Math.ceil(times[frames - 1]) }, series: [{ name: 'crest passes', color: 'var(--c2)', pts, dots: true }, { name: 'straight line at the ring', color: 'var(--c1)', pts: line, dash: true }] }); } const D = { sl: 0 };
      // streaming: a beam straight through the fluid pushes it down the middle, and it comes back along the wall
      const flowU = () => .63 * 7200 * 2.25e-6 / (2 * 1520 * S.mu * 1e-3) * 1e3, bits = []; // mm/s: water at 5 MHz loses .63 Np/m, 720 mW/cm2, beam radius 1.5 mm
      { const r = IL.rng(12); while (bits.length < 90) { const x = r() * 2 - 1, y = r() * 2 - 1; if (x * x + y * y < .9) bits.push([x, y]); } } let clock = 0;
      function drift(dt) { const U = flowU() / S.r; for (const b of bits) { const [x, y] = b, q = x * x + y * y; b[0] += 2 * x * y * U * dt; b[1] += (1 - x * x * 3 - y * y) * U * dt; const m = Math.hypot(b[0], b[1]); if (m > .96) { b[0] *= .96 / m; b[1] *= .96 / m; } } }
      function stream(g, f) {
        const c0 = f.toScreen(21 / R.dx, 18 / R.dx), e = f.toScreen((21 + S.r) / R.dx, 18 / R.dx), k = e[0] - c0[0], top = f.toScreen(21 / R.dx, .4 / R.dx), end = f.toScreen(21 / R.dx, (H - 1) / R.dx); g.save(); const G = g.createLinearGradient(c0[0] - 14, 0, c0[0] + 14, 0); G.addColorStop(0, 'rgba(255,225,77,0)'); G.addColorStop(.5, 'rgba(255,225,77,.34)'); G.addColorStop(1, 'rgba(255,225,77,0)'); g.fillStyle = G; g.fillRect(c0[0] - 14, top[1], 28, end[1] - top[1]);
        const U = flowU(); for (const b of bits) { const [x, y] = b, vx = 2 * x * y, vy = 1 - x * x * 3 - y * y, X = c0[0] + x * k, Y = c0[1] + y * k, L = Math.min(9, 3 * Math.sqrt(U)) * Math.min(1, U * 3); g.strokeStyle = 'rgba(214,236,255,.9)'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - vx * L, Y - vy * L); g.stroke(); g.fillStyle = '#eaf6ff'; g.fillRect(X - 1, Y - 1, 2.2, 2.2); }
        g.restore(); pen.text(g, U < .02 ? 'nothing moves' : 'the fluid turns', c0[0], c0[1] - k - 12, { align: 'center', color: '#ffe98a', size: 12, halo: '#0b1624' });
      }
      const kpa = () => { const r = roi(); return r.m === r.m ? 3 * r.m * r.m : NaN; };
      c.console(ui.group('Tissue!', ui.seg('pre', null, Object.entries(PRE).map(([k, v]) => [k, v[0]]))), ui.group('Tissue', ui.slider('E', 'Stiffness', 1.5, 60, .5, { unit: 'kPa' }), ui.slider('eta', 'Viscosity', 0, 40, 1, { unit: '%' }), ui.slider('press', 'Pressing with the probe', 0, 30, 1, { unit: 'N' })), ui.group('Lump', ui.seg('lump', null, [['none', 'None'], ['hard', 'Solid'], ['cyst', 'Fluid']]), ui.slider('LE', 'Its stiffness', 5, 150, 5, { unit: 'kPa', when: s => s.lump === 'hard' }), ui.slider('r', 'Its radius', 2, 10, .5, { unit: 'mm', when: s => s.lump !== 'none' }), ui.toggle('stir', 'Beam through the fluid', { when: s => s.lump === 'cyst' }), ui.slider('mu', 'Thicker than water', 1, 500, 1, { log: true, fmt: v => fmt(v) + ' ×', when: s => s.lump === 'cyst' && s.stir })), ui.group('Push', ui.slider('MI', 'Mechanical index', .3, 2.4, .1, { dec: 1 }), ui.slider('F', 'Depth', 8, 28, 1, { unit: 'mm' }), ui.toggle('two', 'From both sides'), ui.slider('noise', 'Breathing and noise', 0, 100, 5, { unit: '%' })), ui.group('Show', ui.seg('show', null, [['kpa', 'kPa'], ['ms', 'm/s']]), ui.slider('max', 'Top of the scale', 10, 200, 10, { unit: 'kPa' }), ui.slider('t', 'Time', 0, 26, .2, { unit: 'ms', dec: 1 }), ui.toggle('play', 'Play')),
        ui.group('In the ring', ui.read(() => { const r = roi(), k = kpa(), liver = S.lump === 'none', lv = k < 5 ? 'normal' : k < 9 ? 'no advanced disease' : k < 13 ? 'unclear, test again' : k < 17 ? 'advanced disease likely' : 'portal hypertension possible'; return k !== k ? [['Stiffness', 'no wave here', 'warn'], S.lump === 'cyst' ? ['Reason', 'fluid carries no shear waves'] : ['Reason', 'too far or too weak']] : [['Stiffness', fmt(k, 1) + ' kPa'], ['Speed', fmt(r.m, 2) + ' m/s'], ['Spread (IQR/median)', fmt(r.q * 100) + ' %', r.q > .3 ? 'warn' : 'ok'], liver ? ['Liver, rule of four', lv] : ['True value', fmt(S.lump === 'hard' && Math.hypot(S.x - 21, S.y - 18) < S.r ? LE() : S.E, 1) + ' kPa'], ['MI', fmt(S.MI, 1), S.MI > 1.9 ? 'warn' : 'ok']]; })));
      return { update(d) { if (d.has('pre') && !d.first) { const q = PRE[S.pre][1]; Object.assign(S, { LE: 60, r: 5, ...q, x: 21, y: 18, max: q.E > 20 || q.lump === 'hard' ? 100 : 30 }); } if (d.first || ['E', 'eta', 'press', 'lump', 'LE', 'r', 'MI', 'F', 'two', 'noise'].some(k => d.has(k))) go(); else if (R) { if (d.has('show') || d.has('max') || d.has('x') || d.has('y')) mapit(); if (d.has('t') || d.has('stir') || d.has('mu')) draw(); } fb.redraw(); fa.redraw(); }, frame(t, dt) { if (S.stir && S.lump === 'cyst' && R && S.play && !App.still.matches) { drift(Math.min(dt, .1)); clock += dt; if (clock > .04) { clock = 0; fa.redraw(); } return; } if (!S.play || !R || App.still.matches) return; tt += dt; if (tt < .05) return; const e = R.times[R.frames - 1]; S.t = S.t + tt * 5 > Math.min(26, e) ? 0 : Math.round((S.t + tt * 5) * 10) / 10; tt = 0; }, values: () => { const k = kpa(); return { k: k === k ? fmt(k, 1) + ' kPa' : 'none', v: k === k ? fmt(Math.sqrt(k / 3), 2) + ' m/s' : 'none', K: k, true: S.E, mi: S.MI }; } };
    },
  });
  const R = String.raw;
  App.text.stiff = {
    read: R`
## Liver: the rule of four
For shear waves made by sound (point or 2D), median of the readings:
| Stiffness | Speed | Meaning |
| below [[5 kPa\|E=4.5;lump=none]] | 1.3 m/s | Normal |
| below 9 kPa | 1.7 m/s | No advanced disease, if nothing else speaks for it |
| [[9 to 13 kPa\|E=10.5;lump=none]] | 1.7 to 2.1 | Unclear. Repeat or use another test |
| above 13 kPa | 2.1 | Advanced chronic liver disease |
| [[above 17 kPa\|E=24;lump=none]] | 2.4 | Portal hypertension possible |

## Do it properly
- Fasting for 4 hours, right arm up, between the ribs, breathing stopped in mid-position (not deep in).
- Ring 1.5 to 2 cm **below the capsule**, away from vessels, at right angle to the capsule.
- Point method: 10 readings. 2D maps: 3 to 5. Spread (IQR/median) below **30 %** in kPa or 15 % in m/s.
- [[Do not press|press=25]]. Tissue gets stiffer when squeezed.

! False high values: inflammation (enzymes above 5 times normal), congestion of the right heart, blocked bile duct, meal, deep breath.

## Lumps
- [[Cancer|pre=breast]] is often above 80 kPa, with a stiff **rim**, sometimes with no signal at all in the middle.
- A [[cyst|pre=cystl]] shows no colour. Shear waves do not run in fluid.
- Never use a soft reading to cancel a suspicious picture.
- Is it a cyst with debris, or solid? Turn on Doppler and watch. The beam [[pushes the fluid along|pre=cystl;stir=true;mu=1;play=true]], and the debris turns with it. This is **acoustic streaming**. In something solid, or in fluid as thick as in many [[endometriomas|pre=cystl;stir=true;mu=300;play=true]], nothing moves.

## Four methods
| Method | Push | Gives |
| Strain | Hand or pulse | How much each part gives way, compared with the fat beside it. A map without units |
| Transient (FibroScan) | Drum on the skin, 50 Hz | One number, no picture |
| Point and 2D shear wave | Focused sound: acoustic radiation force impulse, ARFI | Number and map |
| MR elastography | Pneumatic drum, 60 Hz | Whole liver, works in obesity, fails with iron |

> Unit trap: MR gives the **shear** modulus G, ultrasound mostly Young's modulus E. E = 3 G. 5 kPa on MR is severe fibrosis, on ultrasound it is normal.`,
    physics: R`
## Two kinds of wave
| | Pressure wave | Shear wave |
| Movement | Along the path | Across the path |
| Speed | 1540 m/s | 1 to 10 m/s |
| Depends on | Compression, nearly equal everywhere | **Shear stiffness**, varies a thousandfold |
Your finger feels the second.

## From speed to stiffness
$$ G = \rho \, c_s^2 \qquad E = 3 \rho \, c_s^2 $$
= In the ring | v
= Stiffness | k
Assumed: the tissue is elastic, equal in all directions, large and incompressible. Muscle and tendon break the second rule, thin layers the third.

The formula squares the speed. An error of 10 % in speed becomes 21 % in kPa.

> In a lump smaller than about 1 cm the ripple is longer than the lump, and the machine averages in some of the tissue around it. The number comes out too low: here 68 instead of 90 kPa at [[5 mm radius|pre=breast]], nearly right at [[9 mm|pre=breast;r=9]].

## The push
$$ F = \frac{2 \alpha I}{c} $$
Sound that is absorbed leaves its momentum behind. A pulse of 100 to 1000 µs moves tissue by 1 to 20 µm. Then the machine takes thousands of pictures per second and follows the speckle.

## The same push in a fluid
A solid springs back. A fluid has nothing to spring back with, so it flows for as long as the beam is on: down the middle of the beam and back along the wall. The speed on the axis is about
$$ U \approx \frac{\alpha I a^2}{2 c \mu} $$
a is the radius of the beam and μ the viscosity. The lab uses 5 MHz, 720 mW/cm² and a radius of 1.5 mm. Pulsed Doppler reaches a few millimetres to some centimetres per second in water. In tissue there is almost no free fluid, so the main effects there stay heating and, near gas, cavitation. Streaming is still counted as the third effect of ultrasound: it can pull at cells that border on fluid.

## Why both sides
From one side the stretch around the push cannot be measured, and shadows stay. Turn off [[both sides|two=false]].

## Output and safety
$$ MI = \frac{p_{r}}{\sqrt{f}} \qquad TI = \frac{W}{W_{+1°C}} $$
| Limit | Value |
| MI (FDA) | 1.9, eye 0.23 |
| ISPTA | 720 mW/cm², eye 50 |
| Contrast agent | keep MI low, about 0.1, to protect the bubbles |

Pushes and pulsed Doppler are the strongest outputs of an ultrasound machine. ALARA: as low as reasonably achievable, in output **and** in time.`,
    build: R`
## Track the speckle
Phase between two frames gives the movement in micrometres, the same trick as in colour Doppler:
$$ u = \frac{c}{4 \pi f_0} \, \arg \left( \sum IQ_{n+1} \, IQ_n^* \right) $$

## Speed from arrival times
${'```'}python
import numpy as np

def shear_speed(u, dx_mm, fs_khz, half=6):
    """u: (time, depth, lateral) displacement. Returns speed in m/s."""
    k = u.argmax(0).astype(float)
    # refine the peak with a parabola
    z, x = np.indices(k.shape); i = np.clip(k.astype(int), 1, u.shape[0] - 2)
    a, b, c = u[i - 1, z, x], u[i, z, x], u[i + 1, z, x]
    t = (i + 0.5 * (a - c) / (a - 2 * b + c + 1e-12)) / fs_khz        # ms
    out = np.full(k.shape, np.nan)
    for j in range(half, k.shape[1] - half):
        xs = np.arange(-half, half + 1) * dx_mm
        slope = (t[:, j - half:j + half + 1] * xs).sum(1) / (xs ** 2).sum()
        out[:, j] = 1 / np.abs(slope)                                 # mm/ms = m/s
    return out
${'```'}
Real machines first remove reflected waves with a direction filter in k-space, then use cross-correlation instead of peaks.

## Why vendors disagree
Tissue is viscous, so fast ripples run faster. One machine measures at 100 Hz, another at 300 Hz. Differences of 10 to 20 % between vendors are normal. For follow-up use **the same machine**, and store vendor, probe and method with the number. The QIBA profile (RSNA) defines phantoms and tolerances.

## Structured storage
Numbers belong into a structured report (template 12000, general ultrasound report, with its shear wave section 5401), not only into a screenshot. For any study you plan at the hospital or the company, extract kPa, IQR, count, method, fasting state, ALT.

## An open problem
Where should the ring go? A model that rejects vessels, reverberation below the capsule and frames with movement makes the number more repeatable than any better formula.`,
    try: [['Measure a liver in the grey zone', (S, v) => S.lump === 'none' && v.K > 9 && v.K < 13], ['Show that pressing falsifies the number', (S, v) => S.press >= 20], ['Find the region without any signal', (S, v) => S.lump === 'cyst' && !(v.K === v.K)], ['Go above the legal output', S => S.MI > 1.9], ['Make a fluid so thick that it looks solid under the beam', S => S.lump === 'cyst' && S.stir && S.mu >= 200]],
  };
})();
