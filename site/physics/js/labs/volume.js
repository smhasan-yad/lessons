// Volume: reformats, projections, rendering, transfer functions, curved reformats, export.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig, pen } = App, { clamp, lerp, V: Q, T, id, TAU } = IL, D2 = Math.PI / 180, f = h => Math.sign(h) * Math.log(1 + Math.abs(h) / 80), inv = y => Math.sign(y) * 80 * (Math.exp(Math.abs(y)) - 1), F0 = f(-1000), F1 = f(2500);
  // transfer functions: [HU, red, green, blue, opacity]
  const TF = {
    bone: { name: 'Bones', art: 0, ven: 0, p: [[-1000, .8, .6, .5, 0], [130, .75, .4, .28, 0], [230, .86, .62, .45, .12], [480, .95, .87, .72, .55], [1400, 1, .98, .93, .95]] },
    cta: { name: 'Vessels', art: 380, ven: 40, p: [[-1000, .6, .1, .1, 0], [170, .75, .15, .1, 0], [260, .9, .25, .14, .35], [430, 1, .42, .26, .8], [620, .96, .86, .72, .7], [1500, 1, .98, .92, .95]] },
    organ: { name: 'Organs', art: 260, ven: 150, p: [[-1000, .5, .3, .3, 0], [-20, .8, .6, .4, 0], [30, .62, .26, .2, .015], [90, .72, .34, .26, .09], [200, .92, .4, .28, .5], [500, .98, .9, .78, .8], [1500, 1, 1, .95, .95]] },
    skin: { name: 'Skin', art: 0, ven: 0, p: [[-1000, .8, .6, .5, 0], [-650, .82, .6, .5, 0], [-300, .87, .66, .55, .4], [80, .93, .74, .62, .85], [1500, 1, .95, .9, 1]] },
    lung: { name: 'Lungs', art: 0, ven: 0, p: [[-1000, .3, .6, .8, 0], [-960, .4, .7, .9, .0], [-860, .45, .75, .95, .02], [-700, .7, .85, .95, .16], [-450, .95, .6, .5, .5], [-250, .95, .5, .45, 0], [1500, 1, 1, 1, 0]] },
  };
  const VIEW = { front: [0, 6], left: [90, 0], back: [180, 0], top: [0, 80] };
  App.station({
    id: 'volume', title: 'The volume: reformats and 3D', find: 'MPR multiplanar reformat MIP minimum intensity projection volume rendering VR transfer function cinematic curved planar CPR centreline segmentation STL DICOM export',
    lede: 'A CT scan is a block of numbers. Slice it anywhere, project it, or let light travel through it.',
    state: { region: 'trunk', mode: 'vr', tf: 'cta', az: 25, el: 8, zoom: 1, x: 6, y: 0, z: 1090, slab: 1, sm: 'mean', cut: 100, nobone: false, cpr: false, find: ['aorticcalc'], edit: 0 },
    build(c) {
      const { S, ui } = c; c.layout('"v a t" 1fr "v b d" 1fr / minmax(0,1.55fr) minmax(0,1fr) minmax(0,1fr)'); const vr = c.graphic('v', { cap: 'Rendering', cls: 'film', paint, onPick: orbit, cursor: 'grab' }), ax = c.film('a', { cap: 'Axial', onPick: (x, y) => set('a', x, y), onWheel: d => step('z', d) }), co = c.film('b', { cap: 'Coronal', onPick: (x, y) => set('b', x, y), onWheel: d => step('y', d) }), sa = c.film('d', { cap: 'Sagittal', onPick: (x, y) => set('d', x, y), onWheel: d => step('x', d) }), tg = c.graphic('t', { cap: 'What each density looks like', paint: curve, onPick: bend, cursor: 'pointer' });
      vr.el.style.background = '#0e1c2c'; const tmp = document.createElement('canvas'), tx = tmp.getContext('2d'); let ready = 0, fine = 0, pts = null, hist = null, cine = 0, line = null, km = 0, busy = false; const G = () => IL.patient.GRID[S.region], R = () => { const g = G(), lo = g.o, hi = [g.o[0] + g.nx * g.s, g.o[1] + g.ny * g.s, g.o[2] + g.nz * g.s]; return { lo, hi, c: lo.map((v, i) => (v + hi[i]) / 2) }; };
      const W = () => S.tf === 'lung' ? [-600, 1500] : S.tf === 'bone' ? [400, 1800] : TF[S.tf].art ? [120, 700] : [50, 400];
      async function load() { const r = S.region; vr.busy(.02); try { await c.volume(r, { findings: S.find, focus: S.z, progress: p => { if (c.alive && r === S.region) { ready = p; vr.busy(p < 1 ? p : null); draw(true); } }, onSlab: () => mpr() }); } catch (e) { if (e !== App.STALE) vr.message(App.gpu.error || 'The volume could not be built.'); return; } if (!c.alive || r !== S.region) return; ready = 1; vr.busy(null); histogram(); line = null; draw(); mpr(); }
      function cam() { const { c: m, lo, hi } = R(), a = S.az * D2, e = S.el * D2, d = (S.region === 'head' ? 620 : 1500) / S.zoom; const at = [m[0], m[1], S.region === 'trunk' ? m[2] + 20 : m[2]]; return { at, eye: Q.add(at, [d * Math.sin(a) * Math.cos(e), -d * Math.cos(a) * Math.cos(e), d * Math.sin(e)]) }; }
      function paint(g, w, h, t, v) {
        const vol = App.gpu.vols[S.region]; if (!vol || App.gpu.error) { if (App.gpu.error) v.message(App.gpu.error); return; } const p = TF[S.tf], { eye, at } = cam(), { lo, hi } = R(), k = S.mode === 'cine' ? .75 : fine ? 1 : .5, W0 = Math.max(80, Math.round(v.cv.width * k)), H0 = Math.max(80, Math.round(v.cv.height * k)); if (tmp.width !== W0 || tmp.height !== H0) { tmp.width = W0; tmp.height = H0; cine = 0; } const clip = [lo.slice(), hi.slice()]; clip[0][1] = lerp(hi[1], lo[1], S.cut / 100);
        const T0 = performance.now(); App.gpu.view(tx, W0, H0, { region: S.region, eye, at, up: [0, 0, 1], fov: 26, tf: pts, mode: S.mode, art: p.art, ven: p.ven, nobone: S.nobone, bg: S.mode === 'cine' ? [.0024, .0078, .0195] : undefined, clip, wc: S.mode === 'minip' ? -780 : S.nobone ? 230 : 560, ww: S.mode === 'minip' ? 500 : S.nobone ? 460 : 1100, step: fine ? .7 : 1.3, frame: cine, density: 1.1 }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(tmp, 0, 0, v.cv.width, v.cv.height); g.restore(); km = performance.now() - T0;
        if (S.mode === 'cine') pen.text(g, `${cine} light paths per pixel`, 10, h - 12, { color: '#c5d5e4' });
      }
      let rest = 0; function draw(rough) { cine = 0; fine = 0; vr.redraw(); clearTimeout(rest); if (!rough) rest = setTimeout(() => { if (!c.alive || S.mode === 'cine') return; fine = 1; vr.redraw(); }, 160); }
      let last = null; function orbit(x, y, ph) { if (ph === 'down') last = [x, y]; else if (ph === 'move' && last) { S.az = ((S.az - (x - last[0]) * .5) % 360 + 360) % 360; S.el = clamp(S.el + (y - last[1]) * .4, -85, 85); last = [x, y]; } else if (ph === 'up') last = null; }
      vr.el.addEventListener('wheel', e => { e.preventDefault(); S.zoom = clamp(+(S.zoom * Math.exp(-e.deltaY * .0012)).toFixed(3), .6, 5); }, { passive: false });
      function mpr() {
        const v = App.gpu.vols[S.region]; if (!v || App.gpu.error) return; const p = TF[S.tf], { lo, hi } = R(), [wc, ww] = W(), px = S.region === 'head' ? .8 : 1.2, th = S.slab, o = { region: S.region, art: p.art, ven: p.ven, nobone: S.nobone, mode: S.sm }, X = hi[0] - lo[0], Y = hi[1] - lo[1], Z = hi[2] - lo[2], nx = Math.round(X / px), ny = Math.round(Y / px), nz = Math.round(Z / px), base = { mm: px, wc, ww, unit: 'HU', key: S.tf };
        ax.set({ ...base, a: App.gpu.slab({ ...o, P: [lo[0], lo[1], S.z - th / 2], U: [X, 0, 0], W: [0, Y, 0], T: [0, 0, th], w: nx, h: ny }), w: nx, h: ny }); co.set({ ...base, a: App.gpu.slab({ ...o, P: [lo[0], S.y - th / 2, hi[2]], U: [X, 0, 0], W: [0, 0, -Z], T: [0, th, 0], w: nx, h: nz }), w: nx, h: nz }); if (S.cpr) curved(px); else sa.set({ ...base, a: App.gpu.slab({ ...o, P: [S.x - th / 2, lo[1], hi[2]], U: [0, Y, 0], W: [0, 0, -Z], T: [th, 0, 0], w: ny, h: nz }), w: ny, h: nz, mm: px });
        const u = (S.x - lo[0]) / px, w = (S.y - lo[1]) / px, z = (hi[2] - S.z) / px, L = (a, b) => ({ line: [a, b], exact: true, thin: true, color: 'rgba(255,225,77,.75)' }); ax.marks([L([0, w], [nx, w]), L([u, 0], [u, ny])]); co.marks([L([0, z], [nx, z]), L([u, 0], [u, nz])].concat(S.cpr && line ? [{ line: line.map(q => [(q[0] - lo[0]) / px, (hi[2] - q[2]) / px]), exact: true, color: '#ff7a6b' }] : [])); if (!S.cpr) sa.marks([L([0, z], [ny, z]), L([w, 0], [w, nz])]); ax.corner('tl', 'R').corner('bl', `z ${fmt(S.z)}`); co.corner('tl', 'R').corner('bl', `y ${fmt(S.y)}`); sa.corner('tl', S.cpr ? '' : 'A').corner('bl', S.cpr ? '' : `x ${fmt(S.x)}`); sa.caption(S.cpr ? 'Curved: aorta to groin' : 'Sagittal'); const s = th > 1.6 ? `${fmt(th)} mm ${{ mean: 'average', max: 'maximum', min: 'minimum' }[S.sm]}` : ''; ax.caption('Axial', s); co.caption('Coronal', s);
      }
      const set = (k, x, y) => { const { lo, hi } = R(), px = S.region === 'head' ? .8 : 1.2, r = Math.round; if (k === 'a') { S.x = r(clamp(lo[0] + x * px, lo[0], hi[0])); S.y = r(clamp(lo[1] + y * px, lo[1], hi[1])); } else if (k === 'b') { S.x = r(clamp(lo[0] + x * px, lo[0], hi[0])); S.z = r(clamp(hi[2] - y * px, lo[2], hi[2])); } else if (!S.cpr) { S.y = r(clamp(lo[1] + x * px, lo[1], hi[1])); S.z = r(clamp(hi[2] - y * px, lo[2], hi[2])); } }, step = (k, d) => { const { lo, hi } = R(), i = 'xyz'.indexOf(k); S[k] = clamp(S[k] - d * 3 * (k === 'z' ? 1 : -1), Math.ceil(lo[i]), Math.floor(hi[i])); return true; };
      // --- centreline by following the artery from slice to slice, then sampling along it ---
      function track() { const v = App.gpu.vols.trunk, g = v.G, sx = g.nx, sxy = g.nx * g.ny, out = []; let x = 12, y = 13; for (let z = 1236; z >= 862; z -= 1.5) { const k = Math.round((z - g.o[2]) / g.s); let n = 0, mx = 0, my = 0; const r = z < 1048 ? 9 : 17; for (let j = Math.floor((y - r - g.o[1]) / g.s); j <= (y + r - g.o[1]) / g.s; j++) for (let i = Math.floor((x - r - g.o[0]) / g.s); i <= (x + r - g.o[0]) / g.s; i++) { if (i < 0 || j < 0 || i >= sx || j >= g.ny) continue; const l = v.lab[k * sxy + j * sx + i]; if (l !== id.bart && l !== id.calc && l !== id.plaque) continue; const X = g.o[0] + i * g.s, Y = g.o[1] + j * g.s; if (z < 1056 && X < 0) continue; n++; mx += X; my += Y; } if (n > 1) { x = lerp(x, mx / n, .55); y = lerp(y, my / n, .55); } out.push([x, y, z, 2 * Math.sqrt(n * g.s * g.s / Math.PI)]); } return out; }
      function curved(px) { const v = App.gpu.vols.trunk; if (S.region !== 'trunk' || v.done < v.G.nz) { sa.message('The curved view needs the whole trunk volume.'); return; } if (!line) line = track(); const g = v.G, w = 90, L = []; let s = 0; L.push(0); for (let i = 1; i < line.length; i++) { s += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1], line[i][2] - line[i - 1][2]); L.push(s); } const h = Math.round(s / 1), a = new Float32Array(w * h), HU = Float32Array.from(T, t => IL.huAt(t, 70)); let i = 0; for (let j = 0; j < h; j++) { while (i < L.length - 2 && L[i + 1] < j) i++; const u = clamp((j - L[i]) / (L[i + 1] - L[i] || 1), 0, 1), p = [0, 1, 2].map(k => lerp(line[i][k], line[i + 1][k], u)); for (let q = 0; q < w; q++) { let s2 = 0; for (const e of [-.4, .4]) { const X = p[0] + (q - w / 2 + .5 + e), I = Math.round((X - g.o[0]) / g.s), J = Math.round((p[1] - g.o[1]) / g.s), K = Math.round((p[2] - g.o[2]) / g.s), l = v.lab[(K * g.ny + J) * g.nx + I] || 0; s2 += HU[l] + (l === id.bart ? 380 : l === id.bven ? 40 : 0); } a[j * w + q] = s2 / 2; } } const b = IL.blur2(a, w, h, .8); sa.set({ a: b, w, h, mm: [1.6, 1], wc: 250, ww: 900, unit: 'HU', key: 'cpr' }); let m = 0, at = 0; line.forEach((q, i) => { if (q[3] > m) { m = q[3]; at = i; } }); S.dmax = m; sa.marks([{ line: [[4, L[at]], [w * .3, L[at]]], text: fmt(m) + ' mm', at: [6, Math.max(26, L[at] + 22)], exact: true }]); }
      // --- transfer function editor ---
      function histogram() { const v = App.gpu.vols[S.region], H = new Float32Array(100), p = TF[S.tf], HU = Float32Array.from(T, t => IL.huAt(t, 70)); let mx = 1; for (let i = 7; i < v.lab.length; i += 37) { const l = v.lab[i]; if (!l) continue; const h = HU[l] + (l === id.bart ? p.art : l === id.bven || l === id.bpul || l === id.bpor ? p.ven : 0), k = clamp(Math.round((f(h) - F0) / (F1 - F0) * 99), 0, 99); H[k]++; } for (const q of H) mx = Math.max(mx, q); hist = H.map(q => q / mx); tg.redraw(); }
      const tb = v => [12, 32, v.w - 24, v.h - 56], X = (b, h) => b[0] + (f(clamp(h, -1000, 2500)) - F0) / (F1 - F0) * b[2]; function curve(g, w, h) { if (!pts) return; const b = tb({ w, h }), y1 = b[1] + b[3]; if (hist) { g.fillStyle = 'rgba(150,180,210,.25)'; g.beginPath(); g.moveTo(b[0], y1); hist.forEach((q, i) => g.lineTo(b[0] + i / 99 * b[2], y1 - Math.pow(q, .4) * b[3])); g.lineTo(b[0] + b[2], y1); g.fill(); } const gr = g.createLinearGradient(b[0], 0, b[0] + b[2], 0); for (const p of pts) gr.addColorStop(clamp((X(b, p[0]) - b[0]) / b[2], 0, 1), `rgb(${p.slice(1, 4).map(v => Math.round(v * 255))})`); g.fillStyle = gr; g.fillRect(b[0], y1 + 3, b[2], 7); pen.line(g, pts.map(p => [X(b, p[0]), y1 - p[4] * b[3]]), { color: '#ffe14d', width: 2 }); for (const p of pts) { g.fillStyle = `rgb(${p.slice(1, 4).map(v => Math.round(v * 255))})`; g.strokeStyle = '#ffe14d'; g.beginPath(); g.arc(X(b, p[0]), y1 - p[4] * b[3], 5.5, 0, 7); g.fill(); g.stroke(); } for (const q of [-1000, -100, 0, 100, 500, 2500]) pen.text(g, fmt(q), clamp(X(b, q), 18, w - 18), y1 + 18, { align: 'center', color: '#93a9c0' }); }
      let hold = -1; function bend(x, y, ph, v) { const b = tb(v), y1 = b[1] + b[3]; if (ph === 'down') { hold = -1; let m = 22; pts.forEach((p, i) => { const d = Math.hypot(X(b, p[0]) - x, y1 - p[4] * b[3] - y); if (d < m) { m = d; hold = i; } }); } if (hold < 0 || ph === 'hover') return; const lo = hold ? pts[hold - 1][0] + 5 : -1000, hi = hold < pts.length - 1 ? pts[hold + 1][0] - 5 : 2500; pts[hold][0] = clamp(Math.round(inv(F0 + clamp((x - b[0]) / b[2], 0, 1) * (F1 - F0))), lo, hi); pts[hold][4] = clamp((y1 - y) / b[3], 0, 1); S.edit++; if (ph === 'up') hold = -1; }
      // --- export ---
      async function dicom() { const v = App.gpu.vols[S.region]; if (!v || v.done < v.G.nz || busy) return; busy = true; vr.busy(.3); await new Promise(r => setTimeout(r, 30)); const { lo, hi } = R(), dz = S.region === 'head' ? 2 : 3, F = S.region === 'head' ? 230 : 380, n = 384, p = TF[S.tf], cx = (lo[0] + hi[0]) / 2, cy = (lo[1] + hi[1]) / 2, L = [], st = IL.dicom.uid(), se = IL.dicom.uid(), fr = IL.dicom.uid(), r = IL.gaussian(IL.rng(5)); for (let z = lo[2] + dz, i = 1; z < hi[2]; z += dz, i++) { const a = App.gpu.slab({ region: S.region, P: [cx - F / 2, cy - F / 2, z - dz / 2], U: [F, 0, 0], W: [0, F, 0], T: [0, 0, dz], w: n, h: n, art: p.art, ven: p.ven }), q = new Int16Array(n * n); for (let k = 0; k < q.length; k++) q[k] = Math.round(clamp(a[k] < -990 ? -1000 : a[k] + r() * 7, -1024, 3071)); L.push({ mod: 'CT', img: q, rows: n, cols: n, spacing: [F / n, F / n], pos: [cx - F / 2 + F / n / 2, cy - F / 2 + F / n / 2, z], row: [1, 0, 0], col: [0, 1, 0], thick: dz, slope: 1, inter: 0, wc: W()[0], ww: W()[1], desc: 'Simulated ' + S.region + (p.art ? ' arterial' : ' plain'), series: se, study: st, frame: fr, num: i, snum: 1 }); } App.sim.dicomZip('simulated_ct_' + S.region, L); vr.busy(null); busy = false; App.toast(`${L.length} DICOM slices saved. Open the folder in any viewer.`); }
      async function stl() { const g = (await App.body.organs([['bone']], { region: S.region, s: S.region === 'head' ? 2 : 2.8, findings: S.find }))[0], p = g.attributes.position.array, ix = g.index ? g.index.array : null, n = (ix ? ix.length : p.length / 3) / 3, b = new ArrayBuffer(84 + n * 50), d = new DataView(b); d.setUint32(80, n, true); for (let t = 0, o = 84; t < n; t++, o += 50) { const v = [0, 1, 2].map(k => { const i = (ix ? ix[t * 3 + k] : t * 3 + k) * 3; return [p[i], p[i + 1], p[i + 2]]; }), m = Q.norm(Q.cross(Q.sub(v[1], v[0]), Q.sub(v[2], v[0]))); [m, ...v].flat().forEach((q, i) => d.setFloat32(o + i * 4, q || 0, true)); } App.save(`simulated_${S.region}_bones.stl`, new Uint8Array(b), 'model/stl'); App.toast(`${fmt(n)} triangles saved, in millimetres.`); }
      c.console(ui.group('Rendering', ui.seg('mode', null, [['vr', 'Shaded'], ['cine', 'Cinematic'], ['mip', 'Maximum'], ['minip', 'Minimum']]), ui.seg('tf', 'Show', Object.entries(TF).map(([k, v]) => [k, v.name])), ui.toggle('nobone', 'Remove bone'), ui.slider('cut', 'Keep, from behind', 5, 100, 1, { unit: '%' })), ui.group('View', ui.row(...Object.entries(VIEW).map(([k, [a, e]]) => ui.button(k[0].toUpperCase() + k.slice(1), () => { S.az = a; S.el = e; }, { small: true }))), ui.slider('zoom', 'Zoom', .6, 5, .05, { unit: '×' }), ui.seg('region', 'Region', [['trunk', 'Trunk'], ['head', 'Head']])), ui.group('Slices', ui.slider('slab', 'Slab thickness', 1, 60, 1, { unit: 'mm' }), ui.seg('sm', 'Combine by', [['mean', 'Average'], ['max', 'Maximum'], ['min', 'Minimum']]), ui.toggle('cpr', 'Curved along the aorta')), ui.group('Patient', ui.seg('find', 'Findings', [['aorticcalc', 'Aortic calcium'], ['gallstone', 'Gallstone'], ['hip', 'Metal hip'], ['nodule', 'Lung nodule'], ['aneurysm', 'Aneurysm (head)']], { multi: true })), ui.group('Take it with you', ui.row(ui.button('Series as DICOM', dicom), ui.button('Bones as STL', stl))), ui.group('Numbers', ui.read(() => { const g = G(); return [['Voxels', fmt(g.nx) + ' × ' + fmt(g.ny) + ' × ' + fmt(g.nz)], ['Total', fmt(g.nx * g.ny * g.nz / 1e6, 1) + ' million'], ['Voxel size', fmt(g.s, 1) + ' mm'], S.cpr && S.dmax ? ['Widest aorta', fmt(S.dmax, 1) + ' mm'] : null]; })));
      let was = ''; return { update(d) { if (d.first || d.has('tf')) { pts = TF[S.tf].p.map(p => p.slice()); if (App.gpu.vols[S.region] && ready === 1) histogram(); } if (d.has('region') && !d.first) { S.z = S.region === 'head' ? 1662 : 1090; S.x = S.region === 'head' ? 4 : 6; S.y = 0; if (S.region === 'head') S.cpr = false; } const key = S.region + S.find.join(); if (key !== was) { was = key; ready = 0; load(); } vr.caption({ vr: 'Volume rendering', cine: 'Cinematic rendering', mip: 'Maximum intensity projection', minip: 'Minimum intensity projection' }[S.mode]); if (['mode', 'tf', 'az', 'el', 'zoom', 'cut', 'edit', 'nobone'].some(k => d.has(k))) draw(); if (d.has('edit')) tg.redraw(); if (['x', 'y', 'z', 'slab', 'sm', 'cpr', 'tf', 'nobone'].some(k => d.has(k))) mpr(); },
        frame() { if (S.mode === 'cine' && ready === 1 && !last && cine < 220) { cine++; vr.redraw(); } }, values: () => ({ n: fmt(G().nx * G().ny * G().nz / 1e6, 1) + ' million', mb: fmt(G().nx * G().ny * G().nz * 2 / 1e6) + ' MB', d: S.dmax ? fmt(S.dmax, 1) + ' mm' : 'switch on the curved view' }) };
    },
  });
  const R = String.raw;
  App.text.volume = {
    read: R`
## Five ways to look
| Method | Rule along each line of sight | Use | Trap |
| Reformat | Take one plane, or average a slab | Everything, first choice for measuring | Needs voxels of equal size in all directions |
| [[Maximum (MIP)\|mode=mip;tf=cta]] | Keep the brightest voxel | Vessels, small nodules (thin slabs of 8 to 10 mm) | No depth. Calcium and bone hide vessels, so [[remove bone|mode=mip;tf=cta;nobone=true;region=head;find=aneurysm]] first |
| [[Minimum\|mode=minip;tf=lung]] | Keep the darkest | Airways, air trapping | Shows little else |
| Surface: draw a border where the density passes one threshold | A shell of triangles, light to turn and ready to print | Bone, skin, inside of the bowel, 3D printing | Thin bone gets holes that are not there. Everything beside the threshold is gone |
| [[Volume rendering\|mode=vr;tf=organ]] | Add colour and opacity, front to back | Relations in space, planning, talking with surgeons | The picture depends on the {{transfer function}}, so never measure stenosis on it |

## Try it
- Cut the front of the body away: [[slice to 55 %|cut=55;tf=organ;mode=vr]].
- Look at the [[lungs|tf=lung;mode=vr;cut=100]] and at the [[head|region=head;tf=bone]].
- [[Cinematic rendering|mode=cine]] follows light as it scatters. Wait a few seconds while the noise settles. Shadows make depth easier to judge.
- Bend the yellow curve under *What each density looks like*. It says how solid each density appears.

## Measuring a vessel
Diameter is only right at a right angle to the vessel. An axial slice cuts a tilted aorta obliquely and overestimates it:
$$ d_{axial} = \frac{d}{\cos\alpha} $$
At 30° that is 15 % too much. The [[curved view|cpr=true;tf=cta]] first finds the centreline, then unrolls the vessel along it.

## Slab thickness in practice
Use 1 to 2 mm for pulmonary emboli, 5 mm averages for liver (less noise), 8 to 10 mm MIP for nodules, 20 mm MIP for the circle of Willis.`,
    physics: R`
## Rendering as light transport
Along a ray through the volume, colour is collected front to back:
$$ C = \sum_i c_i \, \alpha_i \prod_{j<i} (1 - \alpha_j) $$
c is colour, α opacity. Once little light is left behind, the ray can stop. Shading uses the direction in which density changes fastest, the gradient, as if it were a surface.

## Transfer function
It maps HU to colour and opacity. A steep step makes a hard surface, a ramp makes fog. Since blood with contrast (300 to 450 HU) overlaps soft bone, no transfer function on HU alone can separate vessels from vertebrae. That needs segmentation.

## Cinematic rendering
Instead of adding along straight lines, thousands of random light paths bounce through the tissue (Monte Carlo path tracing with Woodcock tracking). Each frame adds one path per pixel. Noise falls with the square root of their number.

## Isotropy
A reformat can be no sharper than the longest side of the voxel. With 0.6 mm rows, voxels are cubes and coronal views are as good as axial ones. With 5 mm slices they are bricks.
= Voxels in this volume | n
= As 16-bit numbers | mb`,
    build: R`
## Index to millimetres
Everything in 3D rests on one matrix. For DICOM (LPS, millimetres):
$$ \begin{matrix} P = S + j \cdot \Delta_c \cdot \vec{r} + i \cdot \Delta_r \cdot \vec{c} + k \cdot \Delta_s \cdot \vec{n} \end{matrix} $$
S is ImagePositionPatient of the first slice, r and c the two halves of ImageOrientationPatient, i the row, j the column.
! *PixelSpacing* gives the distance between **rows** first, then between columns. Mixing them up is the classic bug, invisible until pixels are not square. NIfTI uses RAS, so x and y change sign against DICOM.

## From mask to model
1. Segment (threshold, region growing, or a network such as nnU-Net).
2. Clean: keep the largest component, fill holes.
3. Extract the surface (marching cubes or surface nets), smooth without shrinking (Taubin).
4. Reduce triangles, check that the mesh is closed, export STL in millimetres.
The button *Bones as STL* does this for the simulated patient. The file loads in 3D Slicer, Blender or a slicer for 3D printing.

## Centrelines
The curved view here follows the artery from slice to slice and takes the centre of the lumen each time. That works for an aorta. Robust tools compute a cost that is low in the middle of the vessel and find the cheapest path between two clicks (Dijkstra or fast marching), then resample at right angles to the path with a frame that does not spin.
${'```'}python
from skimage.graph import route_through_array
from scipy.ndimage import distance_transform_edt

inside = distance_transform_edt(vessel_mask, sampling=spacing)
cost = 1.0 / (inside + 1e-3) ** 2          # cheap in the middle
cost[~vessel_mask] = 1e6
path, _ = route_through_array(cost, start, end, fully_connected=True, geometric=True)
${'```'}

## Test any viewer with a patient you know
Save the series as DICOM and open it in another viewer. Bifurcation of the aorta: z = 1050 mm. Right side of the patient on the left of the screen. If a measurement of the vertebral body or the side marker is off, the matrix is wrong.`,
    try: [['Show only the airways and lungs', S => S.tf === 'lung' || S.mode === 'minip'], ['Look at the skull from above', S => S.region === 'head' && S.el > 60], ['Unroll the aorta and read its widest diameter', S => S.cpr], ['Make a MIP slab of 10 to 20 mm', S => S.sm === 'max' && S.slab >= 10 && S.slab <= 20], ['Change a point of the transfer function', S => S.edit > 3]],
  };
})();
