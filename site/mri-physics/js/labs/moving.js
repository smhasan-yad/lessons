// What moving blood does to ordinary sequences: it leaves the slice, enters it fresh, falls out of step, makes ghosts, and can be nulled.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, pen } = App, { epg, mr, T, id, clamp, TAU } = IL, D = Math.PI / 180, DIM = 'rgba(220,232,243,.72)', AO = [132.7, 119.6], LEN = 150, RAD = 10, NB = 1500, NS = 900, SLICES = 20;
  const PLACE = { belly: { n: 'Belly', z: 1106, fov: 340, a: 'aorta', v: 'vena cava', down: true, cy: 0, reg: 'all' }, neck: { n: 'Neck', z: 1478, fov: 200, a: 'carotid', v: 'jugular vein', down: false, cy: 0, reg: 'all' } };
  App.station({
    id: 'moving', title: 'Flow effects', nav: 'Flow effects', find: 'time of flight loss flow void high velocity signal loss entry slice phenomenon inflow intravoxel dephasing even echo rephasing gradient moment nulling flow compensation presaturation band pulsation ghost gating laminar turbulent Reynolds black blood double inversion slow flow pseudothrombus co-current counter-current',
    lede: 'Blood is never where it was when the pulse came. That one fact makes vessels black, white, smeared or doubled, and sometimes it imitates a clot.',
    state: { mode: 'wash', seq: 'SE', v: 40, prof: 'lam', TE: 40, TR: 30, FA: 50, thick: 6, sl: 4, at: 'belly', play: true, grad: 10, dur: 4, comp: false, vox: 1.2, vp: 30, sat: false, gate: false, swap: false, hr: 70, TI: 630, beats: 2, bb: true, vh: 14 },
    preset(o) { return o.mode === 'ghost' ? { TR: 150, FA: 50, ...o } : o.seq ? { mode: 'wash', TR: 30, ...o } : o; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.12fr "a c" 1fr / minmax(0,1fr) minmax(0,1.02fr)');
      const is = m => S.mode === m, sc = c.scene('a', { eye: [205, -190, 52], at: [0, 0, 0], up: [0, 0, 1], min: 110, max: 800, fov: 30, hint: 'A vessel crosses the slice. One second here is a few hundredths of a second in reality', tick }), lob = c.graphic('a', { cap: 'Phase of moving spins', paint: paintPhase }), film = c.film('b', { cap: 'Picture' }), zoom = c.film('b', { cap: 'One vessel, enlarged', window: false }), ch = c.chart('c', { cap: 'Signal' });
      // ---------- the vessel in space ----------
      const prng = IL.rng(8), P = { z: new Float32Array(NB + NS), r: new Float32Array(NB + NS), a: new Float32Array(NB + NS), u: new Float32Array(NB + NS), mz: new Float32Array(NB + NS).fill(1), mt: new Float32Array(NB + NS), ok: new Uint8Array(NB + NS) };
      for (let i = 0; i < NB + NS; i++) { P.z[i] = (prng() - .5) * LEN; P.a[i] = prng() * TAU; if (i < NB) { P.u[i] = prng(); P.r[i] = RAD * .93 * Math.sqrt(P.u[i]); } else P.r[i] = RAD * 1.25 + 34 * Math.sqrt(prng()); }
      const geo = new T3.SphereGeometry(1.15, 8, 6), dots = new T3.InstancedMesh(geo, new T3.MeshBasicMaterial(), NB + NS), m4 = new T3.Matrix4(), cl = new T3.Color(), jx = new Float32Array(NB), jy = new Float32Array(NB); dots.frustumCulled = false; for (let i = 0; i < NB + NS; i++) dots.setColorAt(i, cl.setRGB(1, 1, 1));
      const wall = new T3.Mesh(new T3.CylinderGeometry(RAD, RAD, LEN, 48, 1, true), App.ghost('#ff8b7a', { base: .05, rim: .5, pow: 2 })); wall.rotation.x = Math.PI / 2; const slab = Sh.box(104, 104, 1, App.beam('#ffe14d', .12)), rim = Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, .9), band = Sh.box(104, 104, 26, App.beam('#ff5636', .2)), arrow = Sh.arrow(App.mat('wax', { color: '#ff8b7a', emissive: '#7a2a20', emissiveIntensity: .7 }), 2.6); sc.add(dots, wall, slab, rim, band, arrow); const dn = () => is('ghost') || is('wash') && PLACE[S.at].down ? -1 : 1, tg = sc.tag('', () => [-52, -52, S.thick / 2 + 12]), tb = sc.tag('Saturation band', () => [52, -52, -44 * dn()]), ts = sc.tag('Slice', () => [52, -52, 0]);
      const speed = i => { const v = vel() / 100; return S.prof === 'plug' ? v : S.prof === 'lam' ? 2 * v * (1 - P.u[i]) : v; }, vel = () => is('black') ? S.vh : S.v, T1b = () => 1550;
      let t = 0, k = 0, inn = 1, flash = 0, say = '', pause = 0; const steps = () => is('black') ? [[0, 180, 'all', '180° everywhere'], [4, 180, 'slice', '180° in the slice only']] : is('ghost') || S.seq === 'GRE' ? [...(S.sat && is('ghost') ? [[0, 90, 'sat', 'Band saturated']] : []), [is('ghost') && S.sat ? 3 : 0, S.FA, 'slice', S.FA + '° pulse']] : [[0, 90, 'slice', '90° pulse'], [S.TE / 2, 180, 'slice', '180° pulse']], endAt = () => is('black') ? S.TI + 25 : is('ghost') || S.seq === 'GRE' ? S.TR : S.TE + 9, rate = () => is('black') ? 110 : is('ghost') || S.seq === 'GRE' ? 34 : 15, readAt = () => is('black') ? S.TI : is('ghost') || S.seq === 'GRE' ? Math.min(4, S.TR * .4) : S.TE;
      const inS = z => Math.abs(z) < S.thick / 2, inB = z => z < -31 && z > -57;
      function fire([, a, where]) { const ca = Math.cos(a * D), sa = Math.sin(a * D); for (let i = 0; i < NB + NS; i++) { const h = where === 'all' || (where === 'sat' ? inB(P.z[i]) : inS(P.z[i])); if (a === 180 && where === 'slice' && !is('black')) { if (P.mt[i] > .02) P.ok[i] = h ? 1 : 0; if (h) P.mz[i] *= -1; continue; } if (!h) continue; if (where === 'sat') { P.mz[i] = 0; P.mt[i] = 0; continue; } const z = P.mz[i]; P.mz[i] = z * ca; if (a !== 180) { P.mt[i] = Math.abs(z * sa); P.ok[i] = S.seq === 'GRE' || is('ghost') ? 1 : 2; } } if (where === 'all') inn *= -1; flash = 1; }
      function restart(all) { t = 0; k = 0; inn = is('black') ? m0b() : 1; for (let i = 0; i < NB + NS; i++) { P.mt[i] = 0; P.ok[i] = 0; if (all) P.mz[i] = inn; } }
      function move(dt) {   // dt in ms
        const e1 = 1 - Math.exp(-dt / T1b()), e2 = 1 - Math.exp(-dt / 900), d2 = Math.exp(-dt / (is('ghost') || S.seq === 'GRE' ? 9 : 200)); inn += (1 - inn) * e1; for (let i = 0; i < NB + NS; i++) { P.mz[i] += (1 - P.mz[i]) * (i < NB ? e1 : e2); P.mt[i] *= d2; if (i < NB) { let v = speed(i); if (S.prof === 'turb') { jx[i] = clamp(jx[i] + (prng() - .5) * .5, -1, 1); jy[i] = clamp(jy[i] + (prng() - .5) * .5, -1, 1); v *= 1 + .7 * jx[i]; P.a[i] += jy[i] * .06; } P.z[i] += v * dt; if (P.z[i] > LEN / 2) { P.z[i] -= LEN; P.mz[i] = is('black') ? inn : 1; P.mt[i] = 0; P.ok[i] = 0; } if (P.z[i] < -LEN / 2) P.z[i] += LEN; } } }
      function tick(tm, dt) {
        if (is('phase')) return false; if (S.play && !App.still.matches) { if (pause > 0) { pause -= dt; if (pause <= 0) restart(true); } else { let left = Math.min(dt, .05) * rate(); while (left > 0) { const q = steps(), nx = k < q.length ? q[k][0] : endAt(), d = Math.min(left, Math.max(0, nx - t), 1); move(d); t += d; left -= Math.max(d, 1e-3); if (t >= nx - 1e-6) { if (k < q.length) { say = q[k][3]; fire(q[k]); k++; } else if (is('black') || S.seq === 'SE' && is('wash')) { pause = 1.1; break; } else { t = 0; k = 0; } } } } flash = Math.max(0, flash - dt * 2.6); }
        const rd = Math.abs(t - readAt()) < (is('black') ? 24 : is('wash') && S.seq === 'SE' ? 4 : 2); slab.scale.set(1, 1, S.thick); slab.material.opacity = .1 + .3 * flash; Sh.setLine(rim, [[-52, -52], [52, -52], [52, 52], [-52, 52], [-52, -52]].map(p => [...p, 0])); const up = dn(); band.position.z = -44 * up; band.visible = is('ghost') && S.sat; tb.hide = !band.visible; const L = clamp(vel() * .55, 8, 46); arrow.to([RAD + 10, 0, (-L / 2 + 40) * up], [RAD + 10, 0, (L / 2 + 40) * up]);
        for (let i = 0; i < NB + NS; i++) { const r = P.r[i], x = r * Math.cos(P.a[i]), y = r * Math.sin(P.a[i]), z = P.z[i] * up, mt = P.mt[i], mz = P.mz[i]; m4.makeTranslation(x, y, z); const s = i < NB ? 1 : .8; m4.elements[0] = m4.elements[5] = m4.elements[10] = s; dots.setMatrixAt(i, m4); if (mt > .05) { if (P.ok[i] === 1) cl.setRGB(1, .87 * (.35 + .65 * mt), .3 * mt + (rd ? .35 : 0)); else if (P.ok[i] === 2) cl.setRGB(.95 * (.4 + .6 * mt), .7 * mt, .12); else cl.setRGB(.42, .2, .1); } else if (mz < 0) cl.setRGB(.25 + .7 * -mz, .16, .2); else cl.setRGB(.1 + .42 * mz * mz, .17 + .6 * mz * mz, .3 + .7 * mz * mz); if (i >= NB) cl.multiplyScalar(.75); dots.setColorAt(i, cl); }
        dots.instanceMatrix.needsUpdate = true; dots.instanceColor.needsUpdate = true; tg.text = pause > 0 ? is('black') ? 'Picture' : 'Echo' : rd ? is('black') ? 'Picture taken now' : 'Signal is read' : flash > .1 ? say : ''; tg.hide = !tg.text; return true;
      }
      // ---------- numbers ----------
      const RRb = () => S.beats * 860, m0b = () => { const e = Math.exp(-RRb() / 1550); return (1 - e) / (1 + e); }, mzb = x => 1 - (1 + m0b()) * Math.exp(-x / 1550), pl = () => PLACE[S.at], deep = (art, sl = S.sl) => { const top = (sl - .5) * S.thick, bot = (SLICES - sl + .5) * S.thick; return art === pl().down ? top : bot; }, lam = () => S.prof === 'lam', turb = () => S.prof === 'turb' ? .35 : 1, va = () => S.v, vv = () => S.v * .3;
      const spin = v => epg.washout(v, S.TE, S.thick, lam()) * turb(), fresh = (v, d) => { const f = x => epg.inflow({ v: x, TR: S.TR, FA: S.FA, T1: 1550, TE: 4, T2s: 60, depth: d }); if (!lam()) return f(v) * turb(); let s = 0; for (let i = 0; i < 24; i++) s += f(2 * v * (i + .5) / 24); return s / 24; }, still = () => mr.signal({ seq: 'GRE', TR: S.TR, TE: 4, FA: S.FA }, 1000, 50, 30, 1);
      const seqNow = () => is('ghost') || S.seq === 'GRE' ? { seq: 'GRE', TR: S.TR, TE: 4.6, FA: S.FA, B0: 1.5 } : { seq: 'SE', TR: S.TE > 60 ? 3500 : 600, TE: S.TE, B0: 1.5 };
      function blood() {   // the table of tissue signals with this flow in arteries and veins
        const q = seqNow(), tab = mr.table({ ...q, flow: 'slow' }), set = (k_, s) => { if (id[k_] !== undefined) tab.W[id[k_]] = T[id[k_]].pd * s; }, se = v => (1 - Math.exp(-q.TR / 1550)) * Math.exp(-q.TE / 180) * spin(v); let A, V; if (is('ghost')) { const s = S.sat ? .06 : 1; A = fresh(S.v, 20) * s; V = fresh(vv(), 60) * .8; } else if (S.seq === 'GRE') { A = fresh(va(), deep(true)); V = fresh(vv(), deep(false)); } else { A = se(va()); V = se(vv()); } set('bart', A); set('bven', V); set('bpor', V); return { tab, A, V };
      }
      const go = c.live(async (draft, stale) => {
        if (is('phase')) return; film.busy(null); if (is('black')) { const z = Math.abs(mzb(S.TI)), wash = clamp(1 - S.vh * (S.TI / 100) / (S.thick * 2.2), 0, 1), left = S.bb ? z * (1 - wash) + wash * .85 : 1, q = { seq: 'SE', TR: 1700, TE: 28, B0: 1.5 }, tab = mr.table({ ...q, flow: 'slow' }); for (const k_ of ['bart', 'bven', 'bpul']) tab.W[id[k_]] = T[id[k_]].pd * (1 - Math.exp(-1700 / 1550)) * Math.exp(-28 / 180) * left * (S.bb ? 1 : .75 + .2 * Math.sin(S.vh)); const r = await App.sim.mrScan(c, { plane: 'ax', at: 1262, fov: 320, region: 'all', seq: q, tab, coil: .2, noise: .006, thick: S.thick, seed: 3 }); if (stale() && draft) return; const top = IL.quantile(r.img, .985, 3); film.set({ a: r.img, w: 256, h: 256, mm: 320 / 256, wc: top / 2, ww: top, key: 'black' }); film.caption(S.bb ? 'Heart, black blood' : 'Heart, blood not prepared', S.bb ? `picture ${fmt(S.TI)} ms after the two inversions` : 'spin echo'); film.corner('bl', 'R'); film.marks(S.bb && wash > .25 ? [{ ring: [128 + 42 / 1.25, 128 - 34 / 1.25, 26, 24], text: 'slow blood stays bright' }] : []); return; }
        const p = is('ghost') ? PLACE.belly : pl(), b = blood(), q = seqNow(), o = { plane: 'ax', at: p.z, fov: p.fov, cy: p.cy, region: p.reg, seq: q, tab: b.tab, coil: .25, noise: is('ghost') ? .003 : .0045, thick: S.thick, seed: 3 }; if (is('ghost')) { o.nx = 256; o.ny = 192; o.acq = { swap: S.swap, pulse: S.gate ? undefined : { amp: .85, base: 0, period: Math.max(2.05, 60000 / S.hr / S.TR) } }; } const r = await App.sim.mrScan(c, o); if (stale() && draft) return; const st = Float32Array.from(r.img).sort(), top = st[Math.floor(st.length * (S.seq === 'GRE' || is('ghost') ? .985 : .98))] * (S.seq === 'GRE' || is('ghost') ? 1.25 : 1.1); film.set({ a: r.img, w: 256, h: 256, mm: p.fov / 256, wc: top / 2, ww: top, key: S.mode + S.seq + S.at + S.swap });
        film.caption(is('ghost') ? 'Gradient echo with a beating aorta' : S.seq === 'SE' ? `Spin echo, TE ${fmt(S.TE)} ms` : `Gradient echo, slice ${S.sl} of ${SLICES}`, is('ghost') ? S.gate ? 'every line at the same moment of the beat' : S.sat ? 'blood saturated before it arrives' : S.swap ? 'phase encoding from left to right' : 'phase encoding from front to back' : `${p.n}: ${p.a} ${fmt(100 * (S.seq === 'SE' ? spin(va()) : b.A / Math.sin(S.FA * D)))} %, ${p.v} ${fmt(100 * (S.seq === 'SE' ? spin(vv()) : b.V / Math.sin(S.FA * D)))} %`); film.corner('bl', 'R'); const gd = 256 * S.TR / (60000 / S.hr), G0 = [AO[0] + (S.swap ? gd * (AO[0] + gd < 200 ? 1 : -1) : 0), AO[1] - (S.swap ? 0 : gd)]; film.marks(is('ghost') && !S.gate && !S.sat && gd > 16 && gd < 62 ? [{ ring: [G0[0], G0[1], 11, 11], text: 'copy of the aorta' }] : []);
      });
      // ---------- phase ----------
      const LB = () => epg.lobes(S.grad, S.dur, S.comp), M = () => epg.moments(LB()), turns = (v, a = 0) => epg.phase(LB(), 0, v, a);
      function paintPhase(g, w, h) {
        const L = LB(), Tt = L.reduce((s, q) => s + q[0], 0), x0 = 62, W = w - x0 - 86, X = q => x0 + q / Tt * W, h1 = h * .27, y1 = 40 + h1 / 2, top = Math.max(...L.map(q => Math.abs(q[1]))); pen.text(g, 'Gradient', 10, y1, { size: 12.5, base: 'middle' }); pen.line(g, [[x0, y1], [x0 + W, y1]], { color: '#3a5877', width: 1 }); let q0 = 0; for (const [d, a] of L) { const y = y1 - a / top * h1 * .42; g.fillStyle = 'rgba(62,151,234,.4)'; g.fillRect(X(q0), Math.min(y, y1), X(q0 + d) - X(q0), Math.abs(y - y1)); pen.line(g, [[X(q0), y1], [X(q0), y], [X(q0 + d), y], [X(q0 + d), y1]], { color: '#3e97ea', width: 2 }); q0 += d; } pen.text(g, 'echo', X(Tt), y1 - h1 * .5, { size: 12, align: 'center', color: '#ffe14d' });
        const v = S.vp / 100, xs = .9 / (epg.G2 * S.grad * S.dur), R = [['at rest, here', xs, 0, 0, '#93a9c0'], ['at rest, there', -.6 * xs, 0, 0, '#5f7a97'], [`${fmt(S.vp)} cm/s`, 0, v, 0, '#f2b01e'], [`${fmt(2 * S.vp)} cm/s`, 0, 2 * v, 0, '#ff7d5c'], ['speeding up', 0, 0, 90, '#9880ee']], n = 60, C = R.map(([, x, u, a]) => { const o = []; for (let i = 0; i <= n; i++) { const e = Tt * i / n; let s = 0; const G = []; for (const [d, b] of L) { if (s >= e) break; G.push([Math.min(d, e - s), b]); s += d; } o.push([e, epg.phase(G.length ? G : [[1e-6, 0]], x, u, a)]); } return o; }), mx = Math.max(.25, ...C.flat().map(q => Math.abs(q[1]))) * 1.08, y0 = 40 + h1 + 24, H = h - y0 - 30, Y = p => y0 + H / 2 - p / mx * H / 2; pen.text(g, 'Phase', 10, y0 + H / 2, { size: 12.5, base: 'middle' }); const st = [.25, .5, 1, 2, 5, 10].find(q => mx / q <= 4) || 20; for (let p = -Math.floor(mx / st) * st; p <= mx; p += st) { pen.line(g, [[x0, Y(p)], [x0 + W, Y(p)]], { color: Math.abs(p) < 1e-6 ? 'rgba(255,225,77,.5)' : 'rgba(120,150,180,.2)', width: 1 }); pen.text(g, fmt(p * 360) + '°', x0 - 6, Y(p), { size: 10.5, align: 'right', base: 'middle', color: DIM }); }
        const used = []; C.forEach((o, i) => { pen.line(g, o.map(([e, p]) => [X(e), Y(p)]), { color: R[i][4], width: i > 1 ? 2.4 : 1.6 }); let y = Y(o[n][1]); while (used.some(u => Math.abs(u - y) < 14)) y += 14 * (y > y0 + H * .8 ? -1 : 1); used.push(y); pen.text(g, R[i][0], X(Tt) + 6, y, { size: 11.5, base: 'middle', color: R[i][4] }); }); pen.text(g, 'time', x0 + W, h - 12, { size: 11.5, align: 'right', base: 'middle', color: DIM });
      }
      function drawZoom() { const N = 110, mm = .4, R_ = 12, m1 = M().m1, vm = S.vp / 100, a = new Float32Array(N * N), G = IL.gaussian(IL.rng(2)), q = Math.max(1, Math.round(S.vox / mm)), sub = 6; for (let J = 0; J < N; J += q) for (let I = 0; I < N; I += q) { let x = 0, y = 0; for (let j = 0; j < sub; j++) for (let i = 0; i < sub; i++) { const u = (I + (i + .5) / sub * q - N / 2) * mm, v = (J + (j + .5) / sub * q - N / 2) * mm, r = Math.hypot(u, v); if (r > R_ + 1) { x += .32; continue; } if (r > R_) continue; const p = TAU * epg.G2 * m1 * 2 * vm * (1 - (r / R_) ** 2); x += Math.cos(p); y += Math.sin(p); } const s = Math.hypot(x / sub / sub + .02 * G(), y / sub / sub + .02 * G()); for (let j = J; j < Math.min(N, J + q); j++) for (let i = I; i < Math.min(N, I + q); i++) a[j * N + i] = s; } zoom.set({ a, w: N, h: N, mm, wc: .5, ww: 1.05, key: 'zoom', win: false, sharp: true }); zoom.caption('Vessel 24 mm wide', S.comp ? 'with flow compensation' : 'without flow compensation'); }
      // ---------- chart ----------
      function chart() {
        if (is('wash') && S.seq === 'SE') { ch.caption('Signal left in a spin echo', `slice ${fmt(S.thick)} mm, TE ${fmt(S.TE)} ms`); const mx = Math.max(120, S.v * 1.2); ch.set({ x: { label: 'Mean speed (cm/s)', min: 0, max: mx, unit: 'cm/s', name: 'Speed' }, y: { label: '%', min: 0, max: 105 }, series: [['plug', false, 'var(--c0)', 'All equally fast'], ['lam', true, 'var(--c1)', 'Fast in the middle']].map(([k_, l, col, n]) => ({ name: n, color: col, width: S.prof === k_ ? 2.6 : 1.4, dash: S.prof !== k_, pts: Array.from({ length: 61 }, (_, i) => [mx * i / 60, 100 * epg.washout(mx * i / 60, S.TE, S.thick, l)]) })), marks: [{ x: S.v, text: pl().a, color: 'var(--c4)' }, { x: vv(), text: pl().v, color: 'var(--c0)', row: 1 }] }); }
        else if (is('wash')) { ch.caption('Signal through the stack of slices', 'slice 1 is at the top'); const row = f => Array.from({ length: SLICES }, (_, i) => [i + 1, 100 * f(i + 1)]), A = row(n => fresh(va(), deep(true, n))), V = row(n => fresh(vv(), deep(false, n))); ch.set({ x: { label: 'Slice', min: 1, max: SLICES, name: 'Slice' }, y: { label: '% of M₀', min: 0 }, series: [{ name: pl().a[0].toUpperCase() + pl().a.slice(1), color: 'var(--c4)', width: 2.4, pts: A }, { name: pl().v[0].toUpperCase() + pl().v.slice(1), color: 'var(--c0)', width: 2.4, pts: V }, { name: 'Tissue at rest', color: 'var(--ink)', dash: true, pts: [[1, 100 * still()], [SLICES, 100 * still()]] }], marks: [{ x: S.sl, text: 'shown', color: 'var(--wax)' }] }); }
        else if (is('phase')) { const m1 = M().m1, f = epg.spread(m1, S.vp / 100), T2 = 140, te = 15; ch.caption('Many echoes in a row', 'every second echo undoes the damage'); ch.set({ x: { label: 'Echo number', min: .5, max: 8.5, ticks: [1, 2, 3, 4, 5, 6, 7, 8], name: 'Echo' }, y: { label: '%', min: 0, max: 105 }, series: [{ name: 'Tissue at rest', color: 'var(--c0)', dots: true, width: 1.6, pts: Array.from({ length: 8 }, (_, i) => [i + 1, 100 * Math.exp(-(i + 1) * te / T2)]) }, { name: 'Slow blood', color: 'var(--c4)', dots: true, width: 2.4, pts: Array.from({ length: 8 }, (_, i) => [i + 1, 100 * Math.exp(-(i + 1) * te / T2) * (i % 2 ? 1 : S.comp ? 1 : f)]) }] }); }
        else if (is('ghost')) { const n = 48, per = 60000 / S.hr / S.TR; ch.caption('Blood signal, line by line', S.gate ? 'gated: always the same' : `one beat lasts ${fmt(per, 1)} lines`); const base = S.sat ? 6 : 100; ch.set({ x: { label: 'Line of k-space', min: 0, max: n, name: 'Line' }, y: { label: '%', min: 0, max: 200 }, series: [{ name: 'Aorta', color: 'var(--c4)', width: 2.2, dots: true, pts: Array.from({ length: n + 1 }, (_, i) => [i, base * (1 + (S.gate ? 0 : .85) * Math.sin(TAU * i / per))]) }], legend: false }); }
        else { ch.caption('Magnetisation after the two inversions', 'blood that came from outside starts upside down'); ch.set({ x: { label: 'Milliseconds after the inversions', min: 0, max: 2000, unit: 'ms', name: 'Time' }, y: { label: '% of M₀', min: -100, max: 100 }, series: [{ name: 'Tissue in the slice', color: 'var(--c0)', width: 2, pts: Array.from({ length: 41 }, (_, i) => [i * 50, 100 * (1 - (1 - m0b()) * Math.exp(-i * 50 / 1000))]) }, { name: 'Blood from outside', color: 'var(--c4)', width: 2.4, pts: Array.from({ length: 81 }, (_, i) => [i * 25, 100 * mzb(i * 25)]) }], marks: [{ x: S.TI, text: 'picture', color: 'var(--wax)' }, { y: 0, color: 'var(--ink)', fade: true }] }); }
      }
      // ---------- controls ----------
      const W_ = () => is('wash'), H_ = () => is('phase'), G_ = () => is('ghost'), B_ = () => is('black');
      c.console(ui.group('Effect', ui.seg('mode', null, [['wash', 'Leaving and entering'], ['phase', 'Out of step'], ['ghost', 'Ghosts'], ['black', 'Black blood']]), ui.seg('seq', 'Sequence', [['SE', 'Spin echo'], ['GRE', 'Gradient echo']], { when: W_ }), ui.toggle('play', 'Running', { when: () => !H_() })),
        ui.group('Blood', ui.slider('v', 'Mean speed', 1, 120, 1, { unit: 'cm/s', when: () => W_() || G_() }), ui.seg('prof', 'Flow', [['plug', 'Even'], ['lam', 'Laminar'], ['turb', 'Turbulent']], { when: () => W_() }), ui.seg('at', 'Where', Object.entries(PLACE).map(([k_, p]) => [k_, p.n]), { when: W_ }), ui.slider('vp', 'Mean speed', 0, 120, 2, { unit: 'cm/s', when: H_ }), ui.slider('hr', 'Heart rate', 40, 140, 1, { unit: '/min', when: G_ }), ui.slider('vh', 'Speed in the heart', 1, 40, 1, { unit: 'cm/s', when: B_ })),
        ui.group('Sequence', ui.slider('TE', 'Echo time, TE', 10, 120, 2, { unit: 'ms', when: () => W_() && S.seq === 'SE' }), ui.slider('TR', 'Repetition, TR', 8, 200, 1, { unit: 'ms', log: true, when: () => W_() && S.seq === 'GRE' || G_() }), ui.slider('FA', 'Flip angle', 5, 90, 5, { unit: '°', when: () => W_() && S.seq === 'GRE' || G_() }), ui.slider('thick', 'Slice', 1, 12, .5, { unit: 'mm', when: () => W_() || B_() }), ui.slider('sl', 'Slice shown', 1, SLICES, 1, { when: () => W_() && S.seq === 'GRE' }), ui.slider('grad', 'Gradient', 2, 40, 1, { unit: 'mT/m', when: H_ }), ui.slider('dur', 'Length of a lobe', 1, 8, .5, { unit: 'ms', when: H_ }), ui.slider('vox', 'Pixel', .4, 6, .4, { unit: 'mm', when: H_ }), ui.slider('TI', 'Wait, TI', 100, 1800, 10, { unit: 'ms', when: B_ }), ui.seg('beats', 'A picture every', [[1, 'beat'], [2, '2 beats'], [3, '3 beats']], { when: B_ })),
        ui.group('Remedy', ui.toggle('comp', 'Flow compensation', { when: H_ }), ui.toggle('sat', 'Saturation band', { when: G_ }), ui.toggle('gate', 'Trigger by the ECG', { when: G_ }), ui.toggle('swap', 'Phase from left to right', { when: G_ }), ui.toggle('bb', 'Two inversions', { when: B_ }), ui.read(() => { if (W_() && S.seq === 'SE') return [['Path between the pulses', fmt(S.v / 100 * S.TE / 2, 1) + ' mm'], [pl().a[0].toUpperCase() + pl().a.slice(1) + ' keeps', fmt(100 * spin(va())) + ' %'], [pl().v[0].toUpperCase() + pl().v.slice(1) + ' keeps', fmt(100 * spin(vv())) + ' %'], ['Reynolds number, 2 cm vessel', fmt(epg.reynolds(S.v, 20)), epg.reynolds(S.v, 20) > 2300 ? 'warn' : undefined]]; if (W_()) return [['Fully fresh above', fmt(S.thick / S.TR * 100) + ' cm/s'], [pl().a[0].toUpperCase() + pl().a.slice(1) + ' against tissue', fmt(fresh(va(), deep(true)) / still(), 1) + ' times'], [pl().v[0].toUpperCase() + pl().v.slice(1) + ' against tissue', fmt(fresh(vv(), deep(false)) / still(), 1) + ' times']]; if (H_()) return [['Phase at the mean speed', fmt(360 * turns(S.vp / 100)) + '°'], ['Signal of the whole vessel', fmt(100 * epg.spread(M().m1, S.vp / 100)) + ' %', epg.spread(M().m1, S.vp / 100) < .5 ? 'warn' : 'ok'], ['Shortest echo time', fmt(S.dur * (S.comp ? 3 : 2), 1) + ' ms']]; if (G_()) return [['Ghosts every', S.gate ? 'none' : fmt(192 * S.TR / (60000 / S.hr), 1) + ' pixels'], ['Scan time', fmt(S.gate ? 192 * 60 / S.hr : 192 * S.TR / 1000) + ' s']]; return [['Blood is zero at', fmt(epg.blackTI(RRb(), T1b())) + ' ms'], ['Blood left at your TI', fmt(100 * Math.abs(mzb(S.TI))) + ' %', Math.abs(mzb(S.TI)) < .05 ? 'ok' : undefined]]; })));
      const vis = (L, v) => L.forEach(q => { q.el.style.display = q === v ? '' : 'none'; });
      return {
        update(d) {
          if (d.has('mode') && !d.first) { if (is('ghost')) { S.TR = 150; S.FA = 50; } else if (is('wash') && S.TR > 100) S.TR = 30; } if (d.has('mode') || d.has('seq') || d.has('beats')) { restart(true); pause = 0; } if (d.first) for (let i = 0; i < NB; i++) { jx[i] = prng() * 2 - 1; jy[i] = prng() * 2 - 1; } vis([sc, lob], H_() ? lob : sc); vis([film, zoom], H_() ? zoom : film);
          if (H_()) { lob.redraw(); drawZoom(); } else { go(); if (App.still.matches || !S.play) { restart(true); const q = steps(); for (const s of q) { move(Math.max(0, s[0] - t)); t = s[0]; fire(s); } move(Math.max(0, readAt() - t)); t = readAt(); flash = 0; } sc.invalidate(); } chart();
        },
        values: () => ({ keep: 100 * spin(va()), keepV: 100 * spin(vv()), ratio: fresh(va(), deep(true)) / still(), vfresh: fmt(S.thick / S.TR * 100) + ' cm/s', need: fmt(S.thick / (S.TE / 2) * 100) + ' cm/s', all: 100 * epg.spread(M().m1, S.vp / 100), ghost: 192 * S.TR / (60000 / S.hr), gh: fmt(192 * S.TR / (60000 / S.hr), 1) + ' pixels', nul: Math.abs(mzb(S.TI)) }),
        close() { geo.dispose(); },
      };
    },
  });
  const R_ = String.raw;
  App.text.moving = {
    read: R_`
## Two effects with opposite results
**Leaving (time-of-flight loss).** A spin echo needs two pulses. [[Fast blood|mode=wash;seq=SE;v=60;TE=40]] has left the slice before the second one comes. No echo, black vessel: the {{flow void}}. Longer TE, thinner slice and faster blood make it blacker.

**Entering (entry slice phenomenon).** In a gradient echo with short TR the tissue at rest is hit again and again and gets dark. [[Fresh blood|mode=wash;seq=GRE;v=40;sl=2]] has never seen a pulse and is bright. The effect is strongest in the first slices on the side where the blood comes in: at the top for the aorta, at the bottom for the vena cava. [[In the middle of the stack|mode=wash;seq=GRE;v=20;TR=12;sl=12]] it fades.

! Slow blood is not black in a spin echo. Bright signal in a vein on T1 or T2 is slow flow until proven otherwise, not a clot.

| Suspected clot | How to check |
| Bright vein in a spin echo | Look at the neighbouring slices, at the second plane, at a gradient echo or phase contrast picture |
| Grey sigmoid sinus on one side | Often the smaller side with slow flow: contrast venography |
| Missing flow void in the basilar artery | Take it seriously: angiography now |

## Out of step
Within one pixel blood in the middle is faster than at the wall. After a gradient [[each speed has its own phase|mode=phase;comp=false]] and the sum gets small. Turbulence behind a narrowing does the same, so a stenosis looks longer and tighter than it is.

[[Flow compensation|mode=phase;comp=true]] adds a third lobe that brings steady flow back into step. It costs echo time and does not help against turbulence.

## Ghosts
A [[beating vessel|mode=ghost;sat=false;gate=false]] is brighter in some lines of k-space than in others. Copies of it appear along the phase direction, at equal distances. Remedies:
1. [[Saturation band|mode=ghost;sat=true]] on the side where the blood comes from
2. [[Swap the phase direction|mode=ghost;swap=true;sat=false]] so that the ghosts miss the place you want to see: the left lobe of the liver, the spinal cord
3. [[Trigger by the ECG|mode=ghost;gate=true]]
4. More averages, flow compensation

Breathing needs its own remedy. A **navigator echo** reads a thin stick of tissue across the diaphragm just before the data. Its edge between liver and lung tells how deep the patient breathes. Lines count only if the edge lies within a few millimetres, so the scan takes two to three times as long, but nobody has to hold the breath. Used for coronary arteries and bile ducts. A belt round the belly does the same more roughly.

## Black blood on purpose
[[Two inversions|mode=black;bb=true]] show the wall of the heart and vessels without the bright blood. It fails where blood [[stands still|mode=black;vh=2]]: in the trabeculae and near an aneurysm.

> Exam books add: blood that runs in the same direction as the order of the slices (co-current) loses its brightness faster than blood that runs against it.`,
    physics: R_`
## Leaving
Between the two pulses of a spin echo blood moves by $v \cdot TE/2$. What is left of a slice of thickness $\Delta z$:
$$ \frac{S}{S_0} = 1 - \frac{v \cdot TE}{2\,\Delta z} \qquad \text{black when} \quad v \geq \frac{2\,\Delta z}{TE} $$
= Speed for a full void now | need
That is for blood that is equally fast everywhere. With laminar flow the thin layer at the wall always stays.

## Entering
The slice holds only fresh blood when all of it is replaced within one TR:
$$ v \geq \frac{\Delta z}{TR} $$
= Fully fresh above | vfresh
Deeper in the stack blood has been hit $n = d/(v\,TR)$ times, and each pulse brings it closer to the dark steady state.

## Phase and moments
$$ \varphi = \gamma \int G(t)\,x(t)\,dt = \gamma \left( m_0 x_0 + m_1 v + \tfrac{1}{2} m_2 a \right) \qquad m_n = \int G(t)\,t^n\,dt $$
- $m_0 = 0$: tissue at rest is in step. Every echo has that.
- $m_1 = 0$ too: steady flow is in step. Needs three lobes, 1 : −2 : 1.
- $m_2 = 0$ too: constant acceleration. Four lobes, and so long that it seldom pays.

For laminar flow the speeds from 0 to $2\bar{v}$ are equally frequent, so the sum over the vessel is
$$ \frac{S}{S_0} = \left| \frac{\sin\Delta\varphi/2}{\Delta\varphi/2} \right| \qquad \Delta\varphi = 2\gamma m_1 \bar{v} $$

## Every second echo
In a train of equal echoes the first moment is back at zero at echo 2, 4, 6. Slow blood is dark on the first echo and bright on the second. This **even-echo rephasing** marks slow, steady flow in a vein.

## Laminar or turbulent
$$ Re = \frac{\rho\,v\,d}{\eta} \qquad \text{turbulent above about 2,300} $$
Behind a narrowing it starts earlier.

## Distance of the ghosts
$$ \Delta_{ghost} = \frac{TR \cdot N_{phase} \cdot N_{avg}}{T_{beat}} \ \text{pixels} $$
This is for one line per TR. A train of echoes brings the ghosts closer together.
= Now | gh
If this is larger than half of the picture, the ghosts fold back in. If TR equals the beat, they vanish: gating.

## The null of blood
$$ TI = T_1 \ln \frac{2}{1 + e^{-TR/T_1}} $$
Blood at 1.5 T has a T1 of about 1,550 ms. With a picture on every second heartbeat (1,720 ms) the null is near 630 ms, with [[every beat|mode=black;beats=1;TI=370]] near 370 ms.`,
    build: R_`
## Entry slices, spin by spin
Formulas assume a sharp slice and one speed. With a few lines you can test your own protocol.
${'```'}python
import numpy as np

def stack_signal(v_cm_s, tr_ms, flip_deg, thick_mm, slices=20, t1=1550.0, n=4000):
    """Blood enters at slice 1 and is pulsed once per TR in whichever slice it is. Mean signal per slice."""
    a, e1 = np.deg2rad(flip_deg), np.exp(-tr_ms / t1)
    step = v_cm_s * tr_ms / 100                         # mm per TR
    z = -np.random.rand(n) * step                       # positions before the first pulse
    mz, total, count = np.ones(n), np.zeros(slices), np.zeros(slices)
    while (z < slices * thick_mm).any():
        k = np.floor(z / thick_mm).astype(int)
        inside = (k >= 0) & (k < slices)
        np.add.at(total, k[inside], mz[inside] * np.sin(a))
        np.add.at(count, k[inside], 1)
        mz = np.where(inside, mz * np.cos(a), mz)
        mz = 1 - (1 - mz) * e1
        z += step
    return total / np.maximum(count, 1)

print(stack_signal(40, 30, 50, 6).round(2))
${'```'}

## What the header tells about flow
| Tag | Look for |
| (0018,0022) ScanOptions | FC flow compensation, SP spatial saturation, CG cardiac gating, PPG peripheral gating, RG respiratory gating, FS fat saturation |
| (0018,1312) InPlanePhaseEncodingDirection | ROW or COL: where ghosts will run |
| (0018,1060) TriggerTime | Moment in the heartbeat |

A quality check can use this: a spine study in the sagittal plane with phase encoding from front to back and no saturation band will show swallowing and pulsation across the cord.

## For people who train networks
- A classifier for venous clots learns *bright vein = clot* and is wrong whenever flow is slow. Give it at least two sequences with different flow behaviour.
- Ghosts have a known distance. A detector can search along the phase direction for copies at $TR \cdot N/T_{beat}$, which is more robust than a network trained on one scanner.
- Compute the shift before you crop: a ghost of the aorta in the left liver lobe looks like a lesion of the same shape as the aorta.`,
    try: [['Make the aorta completely black in a spin echo', (S, v) => S.mode === 'wash' && S.seq === 'SE' && v.keep < 14], ['Find settings where the vein stays bright in a spin echo: a false clot', (S, v) => S.mode === 'wash' && S.seq === 'SE' && v.keepV > 85], ['Make fresh blood at least 5 times brighter than the tissue', (S, v) => S.mode === 'wash' && S.seq === 'GRE' && v.ratio >= 5], ['Bring all speeds of the vessel back into step', (S, v) => S.mode === 'phase' && S.comp && v.all > 99], ['Remove the ghosts without a saturation band', S => S.mode === 'ghost' && S.gate && !S.sat], ['Null the blood in the heart', (S, v) => S.mode === 'black' && S.bb && v.nul < .04]],
  };
})();
