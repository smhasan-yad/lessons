// PET: two photons, one line. True, scattered and random pairs, count rates, the time and energy windows, time of flight.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig } = App, { tracer: R, nuc: N, clamp, TAU } = IL, D = Math.PI / 180, RR = 410, Z0 = 1150, LES = [-92, -14, Z0, 9], RGB = { true: [1, .86, .3], scatter: [.85, .5, 1], random: [.35, .72, 1] }, HEX = { true: '#ffe14d', scatter: '#c58bff', random: '#5fb4ff' }, NAME = { true: 'True', scatter: 'Scattered', random: 'Random' };
  App.station({
    id: 'pet', title: 'PET: two photons, one line', nav: 'PET: two photons, one line', find: 'positron annihilation coincidence line of response true scatter random noise equivalent count rate NEC time of flight septa 2D 3D LSO LYSO BGO coincidence window energy window 511 keV list mode',
    lede: 'A positron meets an electron and both turn into two photons that fly apart back to back. Catch both, and you know the line on which it happened. No lead needed.',
    state: { show: 'true', A: 350, win: 4.1, lld: 435, tof: 0, septa: false, cry: 'LSO', min: 2, pic: 'lines', plot: 'rate', plot2: 'time', play: true },
    preset(o) { const q = {}; if (o.cry === 'BGO') { q.tof = 0; q.win = 10; } else if (+o.tof && !o.cry) q.cry = 'LSO'; return { ...q, ...o }; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.22fr "c d" 1fr / minmax(0,1.12fr) minmax(0,1fr)');
      const YC = -22, BED = ['pt.pallet', 'pt.mattress'], sc = c.machine('a', { parts: { pt: { only: ['cassettes', 'crystals', 'pallet', 'mattress'] } }, world: { at: [0, YC, 0], rot: [180, 0, 0] }, floor: null, light: [-.55, 1.2, 1], view: { dir: [.7, .3, 1], fill: 1, list: ['pt.cassettes'] }, hint: 'True: the line passes through the place where it happened', tick });
      const film = c.film('b', { cap: 'Lines added up' }), ch = c.chart('c', { cap: 'Count rates', onPick: x => { if (S.plot === 'rate') S.A = clamp(Math.round(x / 10) * 10, 20, 1200); } }), cd = c.chart('d', { cap: 'Time between the two photons', onPick: x => { if (S.plot2 === 'energy') S.lld = clamp(Math.round(x / 5) * 5, 250, 490); else S.win = clamp(Math.round(Math.abs(x) * 10) / 10, 2, 12); } });
      const mover = new T3.Group(); mover.position.z = -Z0; sc.add(mover); const own = { add: o => mover.add(...sc.own(o)), get gone() { return sc.gone; }, set dirty(v) { sc.invalidate(); } }; App.patient3d(own, { pose: 'up', organs: ['bone', 'liver', 'kidney'], region: 'all', s: 3.8, look: { skin: { base: .03, rim: .38 }, bone: { base: .02, rim: .07 }, liver: { base: .03, rim: .12 }, kidney: { base: .03, rim: .12 } } });
      const glow = App.glow((f, q, o) => c.run(f, q, o), { size: 11 }), beams = App.streaks(120), lors = App.trails(40), rnd = IL.rng(5), gau = IL.gaussian(rnd); mover.add(...sc.own(glow.points)); sc.add(beams.obj, lors.obj);
      const hits = Array.from({ length: 24 }, () => { const m = new T3.Mesh(new T3.SphereGeometry(1, 14, 10), App.beam('#ffffff', .95)); m.visible = false; m.renderOrder = 11; return m; }), blobs = Array.from({ length: 8 }, () => { const m = new T3.Mesh(new T3.SphereGeometry(1, 20, 14), App.beam('#ffd35a', .55)); m.visible = false; m.renderOrder = 12; return m; }); sc.add(...hits, ...blobs); let hi_ = 0, bi_ = 0;
      const lead = new T3.Group(); for (let i = 0; i < 25; i++) lead.add(Sh.tube(352, 400, 1.2, App.mat('tungsten', { color: 0x8f99a3 }), [0, 0, -120 + i * 10])); lead.visible = false; sc.add(lead); lead.position.set(0, 0, 0);
      const glowConc = R.curve('fdg', 1); glow.load({ pose: 'up', extra: [[...LES, 'lesion']] }).then(() => { if (!c.alive) return; glow.set(glowConc); sc.invalidate(); }, () => {});
      // ---------- rates ----------
      let spec = null; const bgo = () => S.cry === 'BGO', pct = () => (bgo() ? 15 : 10) * 5.11 / 1.405 / Math.sqrt(511 / 140.5), pulse = cry => { spec.p = spec.p || {}; if (!spec.p[cry]) spec.p[cry] = N.pulse(spec.ev, { bins: 700, m: cry, mm: 20, res: (cry === 'BGO' ? 15 : 10) * 5.11 / 1.405 / Math.sqrt(511 / 140.5) }); return spec.p[cry]; };
      const above = (cry, lld) => { const q = pulse(cry); let p = 0, s = 0; for (let e = lld; e < 650 && e < q.all.length; e++) { p += q.pri[e]; s += q.all[e] - q.pri[e]; } return [p, s]; };
      function rates(A, o = {}) { const win = o.win || S.win; let sf = .36, k = 1; if (spec) { const [p0, s0] = above('LSO', 435), [p, s] = above(S.cry, S.lld), g = .5625 * (s / p) / (s0 / p0); sf = g / (1 + g); k = (p / p0) ** 2 * (bgo() ? 1.15 : 1); } const r = N.petRates(A, { win, septa: S.septa, sf, fast: !bgo() }); let Sx = r.S * k, T = r.T * k; if (S.septa) Sx = T * .16 * (sf / .36); return { T, S: Sx, R: r.R * Math.sqrt(k), nec: T * T / (T + Sx + r.R * Math.sqrt(k) || 1), sf: Sx / (Sx + T) }; }
      const best = () => { let b = 0, m = 0; for (let a = 20; a <= 1200; a += 10) { const v = rates(a).nec; if (v > m) { m = v; b = a; } } return [b, m]; };
      // ---------- events in one plane, for the film ----------
      const NN = 100, PX = 4, NA = 96; let act = null, cum = null, at = null, sum = 0, img = new Float32Array(NN * NN), cnt = 0, rec = null, r0 = null;
      const c0 = (NN - 1) / 2, CA = Array.from({ length: NA }, (_, i) => [Math.cos(Math.PI * i / NA), Math.sin(Math.PI * i / NA)]);
      const prep = async () => { const q = await c.run('tracer.slice', { agent: 'fdg', t: 1, z: Z0, n: NN, px: PX, E: 511, extra: [[...LES, 8.5]] }); if (!c.alive) return; act = q; cum = new Float64Array(NN * NN); let s = 0; q.act.forEach((v, i) => { s += v; cum[i] = s; }); sum = s; const F = R.rotor(NN, 1, CA.map((_, i) => Math.PI * i / NA)), row = new Float32Array(NN); at = CA.map((_, a) => { F.fwd(q.mu, a, row); return Float32Array.from(row, v => Math.exp(-v * PX / 10)); }); };
      const source = () => { const u = rnd() * sum; let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < u) lo = m + 1; else hi = m; } return [(lo % NN - c0 + rnd() - .5) * PX, ((lo / NN | 0) - c0 + rnd() - .5) * PX]; };
      const exit = (p, d) => { const b = p[0] * d[0] + p[1] * d[1], t = -b + Math.sqrt(Math.max(0, b * b - (p[0] ** 2 + p[1] ** 2 - RR * RR))); return [p[0] + d[0] * t, p[1] + d[1] * t]; }, trans = (s, a) => { const i = Math.round(s / PX + c0); return i < 0 || i >= NN ? 1 : at[a][i]; };
      const turn = () => { for (;;) { const ct = N.turnBy(511, rnd); if (N.compton(511, ct) + gau() * (bgo() ? 32 : 21) > S.lld) return Math.acos(clamp(ct, -1, 1)) * (rnd() < .5 ? -1 : 1); } };
      /** One accepted pair of the given kind: end points on the ring, and where along the line it seems to have happened (mm from the middle). */
      function pair(kind) {
        if (kind === 'random') { let e = null, f = null; for (let k = 0; k < 60 && !f; k++) { const p = source(), a = rnd() * TAU, d = [Math.cos(a), Math.sin(a)], q = exit(p, d), i = Math.floor(((Math.atan2(-d[0], d[1]) % Math.PI) + Math.PI) % Math.PI / Math.PI * NA) % NA, s = p[0] * CA[i][0] + p[1] * CA[i][1]; if (rnd() > Math.sqrt(trans(s, i))) continue; if (!e) e = q; else f = q; } return f && { e, f, m: (2 * rnd() - 1) * S.win * 1000 * .0299792 * 5 }; }
        for (let k = 0; k < 60; k++) { const p = source(), a = Math.floor(rnd() * NA), [ca, sa] = CA[a], s = p[0] * ca + p[1] * sa; if (rnd() > trans(s, a)) continue; const d = [-sa, ca], e = exit(p, d), f = exit(p, [sa, -ca]), t = p[0] * d[0] + p[1] * d[1]; if (kind === 'true') return { e: f, f: e, m: t }; const w = rnd() < .5 ? 1 : -1, L = 20 + rnd() * 110, m = [p[0] + w * d[0] * L, p[1] + w * d[1] * L], th = turn(), dd = [w * (d[0] * Math.cos(th) - d[1] * Math.sin(th)), w * (d[0] * Math.sin(th) + d[1] * Math.cos(th))], q = exit(m, dd), o = w > 0 ? f : e, l1 = L + Math.hypot(q[0] - m[0], q[1] - m[1]), l2 = Math.hypot(o[0] - p[0], o[1] - p[1]); return { e: o, f: q, m: (l2 - l1) / 2 }; } return null;
      }
      function add(q) { const dx = q.f[0] - q.e[0], dy = q.f[1] - q.e[1], L = Math.hypot(dx, dy); if (L < 120) return; const ux = dx / L, uy = dy / L, mx = (q.e[0] + q.f[0]) / 2, my = (q.e[1] + q.f[1]) / 2, sg = S.tof ? N.tofCm(S.tof) * 10 / 2.355 : 0, mid = sg ? q.m + sg * gau() : 0, st = PX * .6; let a = -L / 2, b = L / 2, k = st / 380; if (sg) { a = Math.max(a, mid - 3 * sg); b = Math.min(b, mid + 3 * sg); k = st / sg / 2.507; } for (let t = a + rnd() * st; t < b; t += st) { const i = Math.round((mx + ux * t) / PX + c0), j = Math.round((my + uy * t) / PX + c0); if (i < 0 || j < 0 || i >= NN || j >= NN) continue; img[j * NN + i] += sg ? k * Math.exp(-((t - mid) ** 2) / 2 / sg / sg) : k; } cnt++; }
      const kind = () => { if (S.show !== 'all') return S.show; const u = rnd() * (r0.T + r0.S + r0.R); return u < r0.T ? 'true' : u < r0.T + r0.S ? 'scatter' : 'random'; };
      const reset = () => { img.fill(0); cnt = 0; };
      function drawLines() { if (S.pic !== 'lines') return; const a = cnt < 4000 ? IL.blur2(img, NN, NN, .7) : img, q = IL.quantile(a, .9985, 3) || 1; film.set({ a, w: NN, h: NN, mm: PX, wc: q / 2, ww: q, map: 'inv', key: 'l' + cnt, win: false }); film.caption('Lines added up', `${sig(cnt, 2)} pairs, each ${S.tof ? 'placed where its timing says' : 'smeared along its whole line'}`); film.corner('bl', 'R').corner('tr', 'L'); film.marks([]); }
      const recon = c.live(async (draft, stale) => { if (draft) return; const r = rates(S.A); film.busy(.4); const q = await c.run('tracer.pet', { agent: 'fdg', t: 1, z: Z0, n: 100, px: 4, A: 350, extra: [[...LES, 8.5]], tof: S.tof, time: S.min * 60 * r.T / Math.max(1, rates(350, { win: 4.1 }).T) * (r.T / 210), sf: clamp(r.sf, .02, .8), rf: r.R / r.T, iter: 3, subsets: 12, post: 5, seed: 4 }, { pri: 1 }); if (stale()) return; film.busy(null); rec = q; showRec(); c.touch(); });
      function showRec() { if (!rec || S.pic !== 'recon') return; const a = rec.img.map(v => v / rec.unit); film.set({ a, w: 100, h: 100, mm: 4, wc: 3.5, ww: 7, map: 'inv', key: 'rec' + S.tof + S.A + S.septa, unit: 'SUV', dec: 1 }); film.caption('Reconstructed slice', `${S.min} min, ${S.tof ? 'time of flight ' + S.tof + ' ps' : 'no time of flight'}`); film.corner('bl', 'R').corner('tr', 'L'); film.marks([{ ring: [LES[0] / 4 + 49.5, LES[1] / 4 + 49.5, 4.4, 4.4], text: 'metastasis', exact: true, thin: true }]); measure(); }
      let M = {}; function measure() { const a = rec.img, U = rec.unit, m = (x, y, r) => { const L = []; for (let j = 0; j < 100; j++) for (let i = 0; i < 100; i++) if (((i - 49.5) * 4 - x) ** 2 + ((j - 49.5) * 4 - y) ** 2 < r * r) L.push(a[j * 100 + i] / U); return L; }, st = L => { const u = L.reduce((p, v) => p + v, 0) / L.length; return [u, Math.sqrt(L.reduce((p, v) => p + (v - u) ** 2, 0) / L.length)]; }, liv = st(m(-64, 22, 22)), les = st(m(LES[0], LES[1], 7)); M = { cov: 100 * liv[1] / liv[0], cnr: (les[0] - liv[0]) / liv[1] }; }
      // ---------- events in space ----------
      const line = (p, d) => { const b = p[0] * d[0] + p[1] * d[1], a = d[0] ** 2 + d[1] ** 2, t = (-b + Math.sqrt(Math.max(0, b * b - a * (p[0] ** 2 + p[1] ** 2 - RR * RR)))) / a; return [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t]; }, inRing = q => Math.abs(q[2]) < 128, iso = tilt => { const z = (2 * rnd() - 1) * tilt, f = TAU * rnd(), s = Math.sqrt(1 - z * z); return [s * Math.cos(f), s * Math.sin(f), z]; }, dot3 = () => { for (let i = 0; i < 60; i++) { const g = glow.pick(rnd); if (!g) return null; if (Math.abs(g[2] - Z0) < 115 && Math.hypot(g[0], g[1]) < 200) return [g[0], g[1], g[2] - Z0]; } return null; };
      const flash = (p, rgb) => { const m = hits[hi_++ % hits.length]; m.position.set(...p); m.visible = true; m.k = 1; m.material.color.setRGB(...rgb); }, mid3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
      function shoot(k) {
        const col = RGB[k], v = 560, tail = 110, tilt = S.septa ? .015 : .28, W = [1, 1, 1]; const ends = (a, b, p, rgb) => { let n = 0; return () => { if (++n < 2) return; lors.add(a, b, col, 2.4); if (S.tof && k !== 'random') { const L = Math.hypot(...b.map((q, i) => q - a[i])), m = blobs[bi_++ % blobs.length], w = N.tofCm(S.tof) * 10, d = b.map((q, i) => (q - a[i]) / L), e = p.reduce((s, q, i) => s + (q - a[i]) * d[i], 0) + gau() * w / 2.355; m.position.set(...a.map((q, i) => q + d[i] * e)); m.quaternion.setFromUnitVectors(new T3.Vector3(0, 0, 1), new T3.Vector3(...d)); m.scale.set(9, 9, w / 2); m.visible = true; m.k = 1; } }; };
        if (k === 'random') { const p = dot3(), q = dot3(); if (!p || !q) return; let e, f, d, g; for (let i = 0; i < 40; i++) { d = iso(tilt); e = line(p, d); if (inRing(e)) break; } for (let i = 0; i < 40; i++) { g = iso(tilt); f = line(q, g); if (inRing(f) && Math.hypot(f[0] - e[0], f[1] - e[1]) > 420) break; } if (!inRing(e) || !inRing(f)) return; const both = ends(e, f, p); beams.add(p, e, W, { v, tail, done: () => { flash(e, col); both(); } }); beams.add(q, f, W, { v, tail, done: () => { flash(f, col); both(); } }); for (const [o, w] of [[p, d], [q, g]]) { const L = 40 + rnd() * 60, z = o.map((u, i) => u - w[i] * L); beams.add(o, z, [.5, .55, .6], { v, tail: 50 }); } return; }
        for (let i = 0; i < 40; i++) { const p = dot3(); if (!p) return; const d = iso(tilt), e = line(p, d), n = d.map(q => -q); if (k === 'true') { const f = line(p, n); if (!inRing(e) || !inRing(f)) continue; const both = ends(e, f, p); beams.add(p, e, W, { v, tail, done: () => { flash(e, col); both(); } }); beams.add(p, f, W, { v, tail, done: () => { flash(f, col); both(); } }); return; }
          const L = 40 + rnd() * 80, m = p.map((q, j) => q + n[j] * L), th = turn(), ax = new T3.Vector3(...iso(1)).cross(new T3.Vector3(...n)).normalize(), g = new T3.Vector3(...n).applyAxisAngle(ax, th).toArray(), f = line(m, g); if (!inRing(e) || !inRing(f) || Math.hypot(m[0], m[1]) > 190) continue; const both = ends(e, f, mid3(e, f, .5)); beams.add(p, e, W, { v, tail, done: () => { flash(e, col); both(); } }); beams.add(p, m, W, { v, tail, done: () => { flash(m, [1, .5, .5]); beams.add(m, f, [.85, .6, 1], { v, tail, done: () => { flash(f, col); both(); } }); } }); return; }
      }
      let wait = .1; function tick(t, dt) { if (App.still.matches || !S.play) return 0; wait -= dt; if (wait <= 0 && r0) { shoot(kind()); wait = S.show === 'all' ? .34 : .75; } hits.forEach(m => { if (!m.visible) return; m.k -= dt * 1.6; if (m.k <= 0) m.visible = false; else m.scale.setScalar(6 + 12 * m.k); }); blobs.forEach(m => { if (!m.visible) return; m.k -= dt * .55; if (m.k <= 0) m.visible = false; else m.material.opacity = Math.min(.6, m.k); }); lors.step(dt); beams.step(dt); return 1; }
      function look(ms) { if (!sc.ok) return; sc.B.set({ only: [...BED, 'pt.crystals'] }); sc.B.shift(BED, [0, 0, Z0 - 2500]); const cam = sc.B.cam, k = Math.tan(cam.fov * Math.PI / 360), W = 1060, H1 = 960, r = Math.max(W / 2 / k / cam.aspect, H1 / 2 / k), d = [.5, -.26, .95], l = Math.hypot(...d); sc.look(d.map(v => v / l * r), [0, 0, 0], ms); }
      // ---------- charts ----------
      function charts() {
        r0 = rates(S.A); const [pa] = best(), X = Array.from({ length: 60 }, (_, i) => 5 + i * 20.2); if (S.plot === 'rate') { const F = X.map(a => [a, rates(a)]), top = Math.max(...F.map(q => Math.max(q[1].T, q[1].nec))) * 1.25; ch.caption('Count rates', 'thousand pairs per second'); ch.set({ x: { label: 'Activity in the patient (MBq)', min: 0, max: 1200, unit: 'MBq', name: 'Activity' }, y: { label: 'kcps', min: 0, max: top }, series: [['True', 'T', 'var(--wax)'], ['Scattered', 'S', 'var(--c3)'], ['Random', 'R', 'var(--c0)'], ['Noise equivalent', 'nec', 'var(--c5)']].map(([name, k, color]) => ({ name, color, width: k === 'nec' ? 3 : 1.7, pts: F.map(q => [q[0], q[1][k]]).filter(q => q[1] <= top) })), marks: [{ x: S.A, text: 'now' }, { x: pa, text: 'best', fade: true, color: 'var(--c5)' }] }); }
        else { const d = Array.from({ length: 60 }, (_, i) => 10 + i), g = p => d.map(x => [x, p ? N.tofGain(p, x) : 1]); ch.caption('What time of flight is worth', 'signal to noise against no time of flight'); ch.set({ x: { label: 'Diameter of the patient (cm)', min: 10, max: 60, unit: 'cm', name: 'Diameter' }, y: { label: 'Gain', min: 0, max: 5 }, series: [[600, 'var(--c0)'], [400, 'var(--c1)'], [210, 'var(--c5)']].map(([p, color]) => ({ name: p + ' ps', color, width: p === S.tof ? 3 : 1.6, pts: g(p) })), marks: [{ x: 33, text: 'this patient' }] }); }
        if (S.plot2 === 'time') { const tw = (S.tof || (bgo() ? 1200 : 500)) / 1000 / 2.355, w = Math.hypot(tw, .5), top = r0.T / (w * 2.507), x = Array.from({ length: 121 }, (_, i) => -12 + i * .2), sg = Math.hypot(w, .35); cd.caption('Time between the two photons', `accepted within ±${fmt(S.win, 1)} ns`); cd.set({ x: { label: 'Difference in arrival (ns)', min: -12, max: 12, unit: 'ns', name: 'Difference' }, y: { label: 'kcps per ns', min: 0, max: top * 1.15 }, series: [{ name: 'True', color: 'var(--wax)', width: 2, pts: x.map(t => [t, top * Math.exp(-t * t / 2 / w / w)]) }, { name: 'Scattered', color: 'var(--c3)', pts: x.map(t => [t, r0.S / (sg * 2.507) * Math.exp(-t * t / 2 / sg / sg)]) }, { name: 'Random', color: 'var(--c0)', area: true, pts: x.map(t => [t, r0.R / (2 * S.win)]) }], marks: [{ x: -S.win, x2: S.win, text: 'window' }] }); }
        else if (spec) { const q = pulse(S.cry), P = []; let top = 0; for (let e = 100; e < 650; e += 5) top = Math.max(top, q.all[e]); const L = f => { const o = []; for (let e = 100; e <= 650; e += 5) o.push([e, 100 * f(e) / top]); return o; }; cd.caption('Energy left in the crystal', `${S.cry === 'BGO' ? 'BGO, 15 %' : 'LSO, 10 %'} at 511 keV`); cd.set({ x: { label: 'Energy (keV)', min: 100, max: 650, unit: 'keV', name: 'Energy' }, y: { label: '%', min: 0, max: 110 }, series: [{ name: 'All', color: 'var(--c5)', width: 2, pts: L(e => q.all[e] || 0) }, { name: 'Not scattered in the patient', color: 'var(--wax)', pts: L(e => q.pri[e] || 0) }, { name: 'Scattered', color: 'var(--c3)', pts: L(e => (q.all[e] || 0) - (q.pri[e] || 0)) }], marks: [{ x: S.lld, x2: 650, text: 'window' }] }); }
      }
      const TXT = { true: 'True: the line passes through the place where it happened', scatter: 'Scattered: one photon was deflected, the line is wrong', random: 'Random: two pairs each lost a photon, two strangers are left', all: 'All three, in their real shares' };
      c.console(ui.group('Pairs', ui.seg('show', null, [['true', 'True'], ['scatter', 'Scattered'], ['random', 'Random'], ['all', 'All']]), ui.toggle('play', 'Run')),
        ui.group('Scan', ui.slider('A', 'Activity in the patient', 20, 1200, 10, { unit: 'MBq' }), ui.slider('min', 'Time per bed position', .5, 10, .5, { unit: 'min' })),
        ui.group('Scanner', ui.seg('cry', 'Crystal', [['LSO', 'LSO'], ['BGO', 'BGO']]), ui.seg('tof', 'Time of flight', () => bgo() ? [[0, 'Off']] : [[0, 'Off'], [600, '600 ps'], [400, '400 ps'], [210, '210 ps']]), ui.toggle('septa', 'Lead between the rings (2D)')),
        ui.group('Windows', ui.slider('win', 'Time window, plus or minus', 2, 12, .1, { unit: 'ns' }), ui.slider('lld', 'Lowest energy', 250, 490, 5, { unit: 'keV' })),
        ui.group('Show', ui.seg('pic', 'Picture', [['lines', 'Lines added up'], ['recon', 'Reconstructed']]), ui.seg('plot', 'Left chart', [['rate', 'Rates'], ['gain', 'Time of flight']]), ui.seg('plot2', 'Right chart', [['time', 'Time'], ['energy', 'Energy']])),
        ui.group('Readings', ui.read(() => { const r = r0 || rates(S.A), [pa, pm] = best(); return [['True', sig(r.T, 3) + ' kcps'], ['Scattered', fmt(100 * r.sf) + ' % of true and scattered'], ['Random', sig(r.R, 3) + ' kcps', r.R > r.T ? 'warn' : undefined], ['Noise equivalent', sig(r.nec, 3) + ' kcps, ' + fmt(100 * r.nec / pm) + ' % of the best', r.nec / pm > .97 ? 'ok' : undefined], ['Place along the line', S.tof ? fmt(N.tofCm(S.tof), 1) + ' cm wide' : 'unknown'], ...(S.pic === 'recon' && M.cov ? [['Noise in the liver', fmt(M.cov) + ' %'], ['Metastasis stands out by', fmt(M.cnr, 1) + ' × the noise']] : [])]; })));
      look(0); prep().then(() => { if (c.alive) { reset(); } }); c.run('nuc.spectrum', { lines: [[511, 1]], depth: 15, thick: 30, half: 15, n: 9000, seed: 3 }).then(ev => { if (!c.alive) return; spec = { ev }; charts(); c.touch(); if (S.pic === 'recon') recon(); });
      let acc = 0; return {
        update(d) {
          if (d.has('cry') && !d.first) { if (bgo()) { S.tof = 0; if (S.win < 8) S.win = 10; } else if (S.win > 8) S.win = 4.1; } if (sc.hint) { sc.hint.textContent = TXT[S.show]; sc.hint.classList.remove('gone'); } lead.visible = S.septa; charts(); if (!d.first && ['show', 'tof', 'septa', 'lld', 'win', 'cry', 'A'].some(k => d.has(k))) { reset(); lors.clear(); beams.clear(); blobs.forEach(b => { b.visible = false; }); }
          if (S.pic === 'recon') { if (spec && (d.first || ['pic', 'A', 'win', 'lld', 'tof', 'septa', 'cry', 'min'].some(k => d.has(k)))) recon(); else showRec(); } else { film.busy(null); drawLines(); } sc.invalidate();
        },
        frame(t, dt) { if (S.pic !== 'lines' || !act || !r0 || !S.play && cnt) return; const goal = App.still.matches ? 60000 : 90000; if (cnt < goal) { const n = App.still.matches || !S.play ? 6000 : Math.min(420, 8 + cnt * .06); for (let i = 0; i < n; i++) { const q = pair(kind()); if (q) add(q); } } acc += dt; if (acc > .14) { acc = 0; drawLines(); } },
        values: () => { const r = r0 || rates(S.A), b = best(); return { T: r.T, R: r.R, sf: r.sf, nec: r.nec, part: r.nec / b[1], best: b[0], tof: S.tof ? N.tofCm(S.tof) : 99, dx: S.tof ? fmt(N.tofCm(S.tof), 1) + ' cm' : 'the whole line', gain: fmt(S.tof ? N.tofGain(S.tof, 33) : 1, 1), cnr: S.pic === 'recon' ? M.cnr || 0 : 0, necs: sig(r.nec, 3) + ' kcps' }; },
      };
    },
  });
  const R_ = String.raw;
  App.text.pet = {
    read: R_`
## From sugar to line
Fluorine-18 sends out a positron. It travels less than a millimetre, meets an electron, and both turn into [[two photons of 511 keV|show=true]] that fly apart back to back. If two crystals fire within a few billionths of a second, the scanner draws a line between them. A lead collimator is not needed. That is why PET catches about a hundred times more of its photons than SPECT.

## Three kinds of pairs
| Pair | What happened | What it does to the picture |
| [[True\|show=true]] | Both photons left the body untouched | Signal |
| [[Scattered\|show=scatter]] | One was deflected, the line is wrong | Haze, too much in cold places |
| [[Random\|show=random]] | Two strangers arrived together by chance | Even veil, noise |

The scanner cannot tell them apart one by one. It estimates scatter from a model and counts randoms with a delayed window. What it subtracts leaves noise behind.

## Is more activity better?
Not beyond a point. [[Double the activity|show=all;plot=rate;A=700]]: trues double at first, **randoms grow four times**, and the crystals are busy. The {{noise equivalent count rate}} has a maximum. In daily work the dose to the patient decides: the UK reference level is 3.5 MBq per kilogram of FDG, and sensitive scanners need less.

## Time of flight
A photon needs one nanosecond for 30 cm. If the clock is good enough, the scanner knows not only the line but [[the part of the line|tof=210;show=true]]. This does not make the picture sharper. It makes it **less noisy**, and most of all in [[large patients|plot=gain;tof=210]]. Compare the reconstructed slice [[without|pic=recon;tof=0]] and [[with|pic=recon;tof=210]].

## Tracers beyond FDG
| Tracer | Target | Typical use |
| F-18 FDG | Sugar use | Most cancers, infection, epilepsy, dementia |
| Ga-68 or F-18 PSMA | Enzyme on prostate cancer | Staging, choice of lutetium therapy |
| Ga-68 DOTATATE | Somatostatin receptors | Neuroendocrine tumours |
| F-18 fluoride | Bone building | Bone metastases |
| F-18 florbetaben and others | Amyloid | Memory disease |
| Rb-82, N-13 ammonia | Blood flow | Heart muscle |`,
    physics: R_`
## Why 511 keV, and why back to back
Two electron masses become energy: $E = 2 m_e c^2 = 2 \times 511$ keV. Momentum was nearly zero before, so it must be zero afterwards: two equal photons in opposite directions. The pair still moves a little, so the angle is 180° give or take a quarter of a degree.

## Attenuation is fair
One photon crosses $x$, its partner $D - x$. The chance that both get out is
$$ e^{-\mu x} \cdot e^{-\mu (D - x)} = e^{-\mu D} $$
The depth has dropped out. One CT gives the correction for every line exactly. In 33 cm of soft tissue only about 4 % of the pairs survive.

## Randoms
$$ R = 2\tau\, S_1 S_2 $$
$\tau$ is the time window, $S$ the rate of single photons in each crystal. Halve the [[window|win=2;plot2=time;show=all]] and you halve the randoms. It must not get shorter than the time light needs to cross the bore: 80 cm take 2.7 ns.

## Noise equivalent count rate
$$ NEC = \frac{T^2}{T + S + R} $$
= Now | necs
It answers the question: how many trues without any scatter and randoms would give the same noise?

## Time of flight
$$ \Delta x = \frac{c\,\Delta t}{2} \qquad \text{gain in signal to noise} \approx \sqrt{\frac{D}{\Delta x}} $$
= Width of the piece of line | dx
= Gain in a patient of 33 cm | gain
To see the place directly, without reconstruction, you would need 10 ps, 1.5 mm. The record in the lab is near 30 ps with special detectors.

## Two or three dimensions
[[Lead rings|septa=true;show=all]] between the crystal rings let only pairs in one plane pass. Scatter falls from about 36 % to 15 %, but so do the trues, five times. Modern scanners leave the lead out and correct the scatter with a model.

## Crystals
| | LSO, LYSO | BGO |
| Decay time | 40 ns | 300 ns |
| Light | 30 photons per keV | 8 |
| Stops in 20 mm | 82 % | 85 % |
| Time of flight | yes | hardly |`,
    build: R_`
## List mode: every pair is a line in a file
The scanner writes one record per pair: two crystal numbers, the difference in time, two energies, and time and bed marks in between. All later choices (window in time, gating, frame length) can be changed afterwards. A few minutes give gigabytes.

${'```'}python
import numpy as np

C = 0.2998                                               # mm per ps
def back_project(events, xy, n=100, px=4.0, tof_ps=400):
    """events: columns crystal a, crystal b, dt in ps (arrival b minus arrival a). xy: crystal positions in mm."""
    img = np.zeros((n, n))
    sigma = C * tof_ps / 2 / 2.355
    for a, b, dt in events:
        p, q = xy[int(a)], xy[int(b)]
        length = np.hypot(*(q - p))
        u = (q - p) / length
        t = np.arange(-3 * sigma, 3 * sigma, px / 2)
        centre = (p + q) / 2 - u * C * dt / 2            # later at b means closer to a
        pts = centre + np.outer(t + 0, u)
        w = np.exp(-t ** 2 / (2 * sigma ** 2))
        i = np.round(pts / px + (n - 1) / 2).astype(int)
        ok = ((i >= 0) & (i < n)).all(1)
        np.add.at(img, (i[ok, 1], i[ok, 0]), w[ok])
    return img
${'```'}
The film in this lab does exactly this, 400 pairs per picture frame.

## Randoms from a delayed window
Copy the signal of one side, delay it by 100 ns and look for pairs again. True partners can no longer meet, so everything that is found is random. The number is right on average, but subtracting it raises the noise from randoms by a factor of 1.4. Better: calculate it from the singles rates of the two crystals.

## Numbers to ask a vendor for (NEMA NU 2)
- Sensitivity in cps per kBq, with a 70 cm line source
- Peak noise equivalent count rate and the activity at which it is reached
- Scatter fraction at low activity
- Resolution at 1, 10 and 20 cm from the centre
- Time resolution **at clinical count rates**, not only at low ones

## DICOM
(0054,1001) Units: BQML. (0054,1102) Decay Correction: START or ADMIN. (0018,1242) Actual Frame Duration. (0054,0016) holds the tracer, the dose and its time. (0054,1105) Scatter Correction Method, (0054,1100) Randoms Correction Method.

## Research worth following
Total-body scanners with 1 to 2 m of crystal: 10 to 40 times the counts, so a scan with a tenth of the activity or a film of the whole body in seconds. Networks that turn a short scan into one that looks like a long one: check them on small lesions with low uptake, because these are the first to vanish.`,
    try: [['Find the activity with the best noise equivalent rate', (S, v) => v.part > .995 && S.plot === 'rate'], ['Halve the randoms without touching the activity', (S, v) => S.win <= 2.1 && S.show !== 'true'], ['Pin every pair down to less than 5 cm', (S, v) => v.tof < 5], ['Watch a random pair and say why its line means nothing', S => S.show === 'random'], ['Make the metastasis stand out by more than 15 times the noise', (S, v) => v.cnr > 15]],
  };
})();
