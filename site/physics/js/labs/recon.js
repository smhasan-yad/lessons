// Reconstruction: sinogram, filter, backprojection, step by step.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig } = App, { ct, clamp, TAU, id } = IL, OBJ = {
    abdomen: { name: 'Abdomen', z: 1117, fov: 340, bow: 'body', win: [50, 400], opts: { region: 'trunk' } }, head: { name: 'Head', z: 1672, fov: 230, cy: 5, bow: 'head', win: [40, 140], opts: { region: 'head' } }, chest: { name: 'Chest', z: 1300, fov: 380, bow: 'body', win: [-300, 1500], opts: { region: 'trunk' } },
    points: { name: 'Three pins', z: 0, fov: 300, bow: 'none', win: [-200, 1600], phantom: [[id.cort, -60, -20, 4], [id.cort, 50, 40, 4], [id.cort, 10, -70, 7]] }, disc: { name: 'Water with inserts', z: 0, fov: 300, bow: 'head', win: [0, 400], phantom: [[id.csf, 0, 0, 110], [id.cort, 0, -65, 11], [id.fat, 60, 20, 18], [id.liver, -60, 20, 18], [id.liver, 0, 55, 8], [id.liver, 22, 60, 5], [id.liver, 38, 62, 3]] },
  }, G = 30;
  App.station({
    id: 'recon', title: 'From projections to picture', find: 'sinogram Radon transform filtered backprojection FBP iterative reconstruction ramp filter kernel views aliasing Fourier slice theorem',
    lede: 'The scanner never sees a slice. It sees shadows from a thousand directions. Here the slice is put together from them, view by view.',
    state: { obj: 'abdomen', method: 'fbp', kernel: 'std', views: 480, chan: 368, u: G, play: false, noise: true, mAs: 150, half: false },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.2fr "c b" .8fr / minmax(0,.85fr) minmax(0,1.15fr)'); const geoV = c.graphic('a', { cap: 'Measurement', paint: scene, onPick: turn, cursor: 'grab' }), film = c.film('b', { cap: 'Reconstruction' }), sino = c.film('c', { cap: 'Sinogram: one row per view', window: false, fill: false, onPick(x, y, ph) { S.u = clamp(Math.round(y / N * G), 1, G); S.play = false; return true; }, fmt: v => fmt(v, 1) + ' g/cm²' });
      let N = 480, R = null, parts = null, cum = null, pic = null, prof = null, ang = 0; const O = () => OBJ[S.obj];
      const go = c.live(async (draft, stale) => {
        const o = O(), nv = S.views, half = S.half, arc = half ? Math.PI + ct.GEO.fan : TAU, scan = await App.sim.ctScan(c, { z: o.z, fov: o.fov, cy: o.cy, opts: o.opts, phantom: o.phantom, grid: 256, nd: S.chan, nv, arc, start: 0, kVp: 120, mAs: S.mAs, slice: 5, bow: o.bow, noise: S.noise, kernel: S.method === 'bp' ? 'none' : S.kernel, n: 256, keep: true, keepQ: true, iter: S.method === 'iter', iters: 4, tv: 1, progress: p => film.busy(p) }); if (stale()) return; N = nv; R = scan; R.o = o; R.arc = arc;
        // the same data again in groups of views, to watch the sum grow
        const q = scan.q;
        const nd = scan.geo.nd, A = Array.from({ length: G }, (_, i) => [Math.floor(i * nv / G), Math.floor((i + 1) * nv / G)]); parts = await Promise.all(A.map(([a, b]) => c.run('ct.back', { q: q.subarray(a * nd, b * nd).slice(), beta: scan.beta.slice(a, b), geo: scan.geo, n: 256, fov: o.fov, cx: 0, cy: o.cy || 0, j0: 0, j1: 256, arc: arc * (b - a) / nv }))); if (stale()) return; cum = [new Float32Array(65536)]; for (const p of parts) { const l = cum[cum.length - 1], m = new Float32Array(65536); for (let i = 0; i < m.length; i++) m[i] = l[i] + p[i]; cum.push(m); }
        pic = document.createElement('canvas'); pic.width = pic.height = 256; const im = pic.getContext('2d').createImageData(256, 256), [wc, ww] = o.win, M = scan.maps; for (let i = 0; i < 65536; i++) { const hu = 1000 * (M[i * 4] + 1.355 * M[i * 4 + 1] - 1), v = clamp((hu - wc) / ww + .5, 0, 1) * 215; im.data.set([v, v, v, hu < -900 ? 0 : 255], i * 4); } pic.getContext('2d').putImageData(im, 0, 0);
        let mx = 0; for (const v of scan.p) if (v > mx) mx = v; prof = mx; const rgb = scan.p; sino.set({ a: rgb, w: nd, h: nv, mm: [1, nd / nv * .8], wc: mx * .46, ww: mx * .95, key: 'sg' + Math.random(), win: false }); film.busy(null); show();
      }, { rest: 80 });
      function show() {
        if (!cum) return; const u = Math.round(S.u), o = O(), full = u >= G && S.method !== 'bp'; let a; if (S.method === 'iter' && u >= G) a = R.img; else if (S.method === 'bp') { const m = cum[u]; let hi = 1e-6; for (const v of m) if (v > hi) hi = v; a = Float32Array.from(m, v => v / hi * 1000); } else { const k = S.half ? 1 : G / u; a = Float32Array.from(cum[u], v => (v * k - 1) * 1000); }
        film.set({ a, w: 256, h: 256, mm: o.fov / 256, wc: S.method === 'bp' ? 480 : o.win[0], ww: S.method === 'bp' ? 1040 : o.win[1], unit: S.method === 'bp' ? '' : 'HU', key: S.obj + S.method, crop: S.obj === 'abdomen' || S.obj === 'chest' ? .78 : 1 }); film.corner('tl', S.obj === 'points' || S.obj === 'disc' ? '' : 'R').corner('bl', `${Math.round(u / G * N)} of ${N} views`).corner('br', S.method === 'bp' ? '' : undefined); film.caption(S.method === 'bp' ? 'Backprojection without a filter' : S.method === 'iter' ? 'Iterative reconstruction' : 'Filtered backprojection'); sino.marks(u < G ? [{ line: [[0, u / G * N], [S.chan, u / G * N]], exact: true }] : []); geoV.redraw(); c.touch();
      }
      function scene(g, w, h) {
        if (!R || !pic) return; const o = R.o, v = Math.max(0, Math.min(N - 1, Math.round(S.u / G * N) - 1)), b = R.beta[v]; ang = b; const k = Math.min(w / 1230, (h - 40) / 1190), X = x => w / 2 + x * k, Y = y => h / 2 + 16 + y * k; const Sx = 570 * Math.sin(b), Sy = -570 * Math.cos(b), d = o.fov; g.globalAlpha = .92; g.drawImage(pic, X(-d / 2), Y((o.cy || 0) - d / 2), d * k, d * k); g.globalAlpha = 1; const nd = R.geo.nd, P = [], Q = []; g.lineWidth = 1; for (let i = 0; i < nd; i++) { const a = (i - (nd - 1) / 2) * R.geo.dg, dx = -Math.sin(b) * Math.cos(a) + Math.cos(b) * Math.sin(a), dy = Math.cos(b) * Math.cos(a) + Math.sin(b) * Math.sin(a), L = 1000, p = R.p[v * nd + i]; P.push([Sx + dx * L, Sy + dy * L]); Q.push([Sx + dx * (L + 14 + p / prof * 110), Sy + dy * (L + 14 + p / prof * 110)]); if (i % Math.round(nd / 34) === 0) { g.strokeStyle = 'rgba(255,225,77,.2)'; g.beginPath(); g.moveTo(X(Sx), Y(Sy)); g.lineTo(X(P[i][0]), Y(P[i][1])); g.stroke(); } }
        const path = (L, s, lw) => { g.strokeStyle = s; g.lineWidth = lw; g.beginPath(); L.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); g.stroke(); }; g.fillStyle = 'rgba(221,92,134,.35)'; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); Q.slice().reverse().forEach(p => g.lineTo(X(p[0]), Y(p[1]))); g.fill(); path(P, '#8fb4d6', 4); path(Q, App.css('--me'), 1.8); g.strokeStyle = 'rgba(150,185,220,.35)'; g.setLineDash([3, 5]); g.beginPath(); g.arc(X(0), Y(0), 570 * k, 0, TAU); g.stroke(); g.setLineDash([]); g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(X(Sx), Y(Sy), 6, 0, TAU); g.fill(); g.fillStyle = '#cfe0ee'; g.font = '12px "Inter","Segoe UI Variable Text","Segoe UI",sans-serif'; g.fillText('Tube', X(Sx) + 10, Y(Sy) + 4);
      }
      function turn(x, y, ph, view) { if (!R) return; const a = (Math.atan2(x - view.w / 2, -(y - view.h / 2)) + TAU) % TAU; S.u = clamp(Math.round(a / R.arc * G), 1, G); S.play = false; return true; }
      let acc = 0; c.console(ui.group('Object', ui.select('obj', null, Object.entries(OBJ).map(([k, o]) => [k, o.name])), ui.row(ui.button('Build it up', () => { S.u = 1; S.play = true; }, { go: true })), ui.slider('u', 'Views used', 1, G, 1, { fmt: v => fmt(v / G * S.views) })), ui.group('Method', ui.seg('method', null, [['bp', 'No filter'], ['fbp', 'Filtered'], ['iter', 'Iterative']]), ui.seg('kernel', 'Kernel', [['soft', 'Soft'], ['std', 'Standard'], ['lung', 'Lung'], ['bone', 'Bone'], ['ramp', 'Ramp only']], { when: s => s.method === 'fbp' })), ui.group('Sampling', ui.seg('views', 'Views', [[30, '30'], [60, '60'], [120, '120'], [240, '240'], [480, '480'], [960, '960']]), ui.seg('chan', 'Channels', [[92, '92'], [184, '184'], [368, '368'], [736, '736']]), ui.toggle('half', 'Half scan, 232°')), ui.group('Dose', ui.toggle('noise', 'Noise'), ui.slider('mAs', 'mAs', 5, 600, 5, { log: true, when: s => s.noise })),
        ui.group('Needed by rule', ui.read(() => [['Pixel at the centre', fmt(ct.GEO.R * ct.GEO.fan / S.chan, 2) + ' mm'], ['Views for no streaks', fmt(Math.PI / 2 * O().fov / (ct.GEO.R * ct.GEO.fan / S.chan) / 1.3)], ['Rays measured', sig(S.views * S.chan)], ['Unknown pixels', '65,536']])));
      return { update(d) { if (d.first || ['obj', 'method', 'kernel', 'views', 'chan', 'noise', 'mAs', 'half'].some(k => d.has(k))) go(); else show(); }, frame(t, dt) { if (!S.play || !cum) return; acc += dt; if (acc > (App.still.matches ? .3 : .11)) { acc = 0; if (S.u >= G) S.play = false; else S.u = S.u + 1; } }, values: () => ({ rays: sig(S.views * S.chan), need: fmt(Math.PI / 2 * O().fov / (ct.GEO.R * ct.GEO.fan / S.chan) / 1.3) }) };
    },
  });
  const R = String.raw;
  App.text.recon = {
    read: R`
## Four steps
1. **Measure.** For every tube angle each detector channel records how much was absorbed along its ray. Write each view as one row and you get the {{sinogram}}. A single pin draws a sine wave: [[three pins|obj=points;method=fbp;u=30]].
2. **Smear back.** Spread every view across the empty picture along the rays it came from and add up. [[Without a filter|method=bp]] the picture is there, but drowned in blur, because the centre is hit by every view.
3. **Filter first.** Subtract a little from the neighbours of every value before smearing. The negative edges cancel the blur. [[With the filter|method=fbp]]. Press *Build it up* and watch the streaks cancel.
4. **Scale to Hounsfield units.**

## Kernels
The filter doubles as the choice between sharp and quiet.
| Kernel | For | Price |
| [[Soft\|kernel=soft]] | Liver, brain, lymph nodes | Edges blur |
| [[Lung\|kernel=lung;obj=chest]], [[bone\|kernel=bone]] | Lung, temporal bone, fractures | Three to five times the noise, false bright rims at edges |
! Never measure Hounsfield units, and never judge stenosis next to calcium, on the wrong kernel. Many AI tools state the kernel they were trained with. Check it.

## Too few views, too few channels
[[60 views|views=60;obj=disc]]: streaks from sharp edges. [[92 channels|chan=92;views=480]]: blur and rings. Both are {{aliasing}} in different directions.

## Iterative and deep learning reconstruction
[[Iterative|method=iter;mAs=20]] starts with a guess, projects it, compares it with the measurement, corrects, and repeats, trusting noisy rays less. Same noise at 30 to 60 % less dose, but low-contrast detail does not improve as much as the smooth look suggests, and texture turns waxy. Deep learning methods keep the texture more natural. They can remove or, rarely, invent small detail.`,
    physics: R`
## Beer's law makes it linear
$$ p(\theta, s) = -\ln\frac{I}{I_0} = \int \mu(x, y)\,dl $$
Each measurement is a sum along a line: the Radon transform.

## The Fourier slice theorem
The one-dimensional Fourier transform of a projection equals one line through the centre of the two-dimensional transform of the slice, at the same angle. Measure all angles and the whole plane is filled. The lines crowd at the centre, so low frequencies are counted too often. The remedy is to weight by distance from the centre: the **ramp filter**.
$$ f(x, y) = \int_0^{\pi} \left[ p(\theta, s) * h(s) \right] d\theta \qquad H(\nu) = |\nu| \cdot W(\nu) $$
W is the kernel's roll-off. Without it the ramp would amplify noise without limit: [[ramp only|kernel=ramp;mAs=40]].

## Noise
$$ \sigma^2 \propto \frac{1}{\text{dose} \cdot \Delta x^3 \cdot \Delta z} $$
Halving the pixel at equal noise costs eight times the dose. Halving the slice thickness costs twice.

## How many views?
$$ N \approx \frac{\pi}{2} \cdot \frac{D}{\Delta x} $$
= For this object and detector | need
= Rays measured | rays

## Half scans
Opposite rays carry the same information. 180° plus the fan angle is enough: [[half scan|half=true]]. Rays measured twice must be weighted so that they count once (Parker weights). Half scans give the best temporal resolution and somewhat more noise.`,
    build: R`
## Filtered backprojection for parallel rays
${'```'}python
import numpy as np

def fbp(sino, angles, size):                      # sino: views x channels
    nv, nd = sino.shape
    n = 2 ** int(np.ceil(np.log2(2 * nd)))
    k = np.fft.fftfreq(n)
    h = np.zeros(n); h[0] = 0.25                   # exact ramp from its samples
    odd = np.arange(1, n // 2, 2)
    h[odd] = h[-odd] = -1 / (np.pi * odd) ** 2
    H = 2 * np.real(np.fft.fft(h)) * (0.54 + 0.46 * np.cos(2 * np.pi * k))
    q = np.real(np.fft.ifft(np.fft.fft(sino, n, axis=1) * H, axis=1))[:, :nd]
    y, x = np.mgrid[:size, :size] - size / 2 + 0.5
    out = np.zeros((size, size))
    for row, a in zip(q, angles):
        s = x * np.cos(a) + y * np.sin(a) + nd / 2 - 0.5
        out += np.interp(s, np.arange(nd), row, left=0, right=0)
    return out * np.pi / (2 * nv)
${'```'}
Two details separate textbook code from code that gives correct Hounsfield units. Build the ramp from its samples in space, not as a plain |ν|, or every value is shifted. And pad with zeros to at least twice the length.
Fan beams need a cosine weight before and a distance weight during backprojection. This page uses fan-beam geometry with a quarter-channel offset.

## Why it runs fast
Every pixel is independent, every view is independent. This page splits views over your processor cores for filtering, then rows for backprojection. On a graphics card, the interpolation is done by the texture hardware and a full volume takes seconds.

## If you want to go further
- Open tools: ASTRA Toolbox, RTK, TIGRE, ODL. Data: Mayo low-dose CT challenge (AAPM).
- **Learned reconstruction** either cleans the picture after reconstruction (simple, works on PACS images) or sits inside the iteration (needs raw data, more faithful).
- Always test with an object whose answer you know, and report noise power spectrum and task-based sharpness, not only PSNR.`,
    try: [['Watch the picture build up from the first view', (() => { let low = false; return S => { if (S.u <= 3) low = true; return low && S.u >= G; }; })()], ['Make streaks by using too few views', S => S.views <= 60], ['Show why the filter is needed', S => S.method === 'bp'], ['Rescue a 20 mAs scan with the iterative method', S => S.method === 'iter' && S.mAs <= 20 && S.noise]],
  };
})();
