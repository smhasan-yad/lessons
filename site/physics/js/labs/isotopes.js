// Where isotopes come from: generator, cyclotron, reactor, and the tests in the radiopharmacy before a dose is drawn.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, fmt, h } = App, { nuc: N, nuclab: Q, clamp, TAU } = IL, INK = '#dce8f3', DIM = 'rgba(220,232,243,.72)', WAX = '#ffe14d';
  // k: units of the time axis per hour; dose: activity for one scan (GBq)
  const GEN = {
    Tc: { n: 'Tc-99m', a: 20, span: 168, u: 'h', k: 1, dose: .6, ex: 'bone scans', p: 'Molybdenum-99', d: 'Technetium-99m', w: 'Every morning for one to two weeks. The workhorse of the gamma camera.' },
    Ga: { n: 'Ga-68', a: 1.85, span: 24, u: 'h', k: 1, dose: .15, ex: 'PET scans', p: 'Germanium-68', d: 'Gallium-68', w: 'Lasts 9 months to a year. PET without a cyclotron.' },
    Rb: { n: 'Rb-82', a: 3.7, span: .5, u: 'min', k: 60, dose: 1.1, ex: 'heart scans', p: 'Strontium-82', d: 'Rubidium-82', w: 'Runs straight from the generator into the vein: 75 seconds half-life.' },
    Kr: { n: 'Kr-81m', a: .4, span: .05, u: 'min', k: 60, dose: 0, p: 'Rubidium-81', d: 'Krypton-81m', w: 'A gas, washed off with air and breathed in at once. Lasts one working day.' },
  };
  const PROD = { 'F-18': { n: 'Fluorine-18', y: N.yieldF18, chem: .6, cm: 40, dose: .28, r: '¹⁸O(p,n)¹⁸F', t: 'enriched water' }, 'C-11': { n: 'Carbon-11', y: E => 7.9 * clamp((E ** 2.2 - 4 ** 2.2) / (16.6 ** 2.2 - 4 ** 2.2), 0, 1.3), chem: .3, cm: 35, dose: .5, r: '¹⁴N(p,α)¹¹C', t: 'nitrogen gas' } };
  const BATCH = { good: ['Good batch', 1.4, .7, ''], air: ['Air got into the vial', 15, 1.5, 'Oxygen undid the reduction by tin, so pertechnetate is free again.'], al: ['Aluminium in the eluate', 2.2, 11, 'Aluminium makes large particles. They end up in the liver, or in the lung.'], old: ['Mixed too early', 8.5, 2.5, 'Radiation and time break the label. Use it within the hours on the leaflet.'] };
  const halo = (color, size) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), k = g.createRadialGradient(64, 64, 2, 64, 64, 64); k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(.25, 'rgba(255,255,255,.55)'); k.addColorStop(.6, 'rgba(255,255,255,.13)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); const m = new T3.Sprite(new T3.SpriteMaterial({ map: new T3.CanvasTexture(cv), color, transparent: true, depthWrite: false, blending: T3.AdditiveBlending })); m.scale.set(size, size, 1); m.renderOrder = 9; return m; };
  App.station({
    id: 'isotopes', title: 'Where isotopes come from', nav: 'Making isotopes', find: 'technetium generator elution molybdenum transient secular equilibrium Bateman cyclotron saturation yield fluorine reactor fission chain reaction control rods moderator radiopharmacy chromatography radiochemical purity breakthrough aluminium shelf life kit dose drawing germanium gallium rubidium krypton',
    lede: 'Nothing radioactive in your department grows on trees. Milk a generator, run a cyclotron, drive a reactor, then test the drug before it goes into a vein.',
    state: { mode: 'gen', kind: 'Tc', mo: 20, t: 30, el: '0,24', play: false, mob: .02, prod: 'F-18', mev: 16.5, ua: 60, beam: 120, way: 60, rod: 78, trip: true, pic: 'chain', dl: 6, road: 48, batch: 'good', age: 1, want: 600, wait: 30, col: true },
    preset(o, S) { return o.kind && GEN[o.kind] ? { mode: 'gen', ...(o.kind !== 'Tc' || S.kind !== 'Tc' ? { mo: GEN[o.kind].a, el: '', t: 0 } : {}), ...o } : o; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.12fr "a c" 1fr / minmax(0,1.05fr) minmax(0,1fr)');
      const is = m => S.mode === m, view = {}, G = () => GEN[S.kind], T1 = () => N.hours(N.GEN[S.kind].p), T2 = () => N.hours(N.GEN[S.kind].d), P = () => PROD[S.prod], list = () => S.el ? String(S.el).split(',').map(Number).filter(v => v === v).sort((a, b) => a - b) : [];
      const cb = c.chart('b', { cap: 'On the column', onPick: (x, y, ph) => { if (is('gen') && ph !== 'up') { S.play = false; S.t = clamp(x / G().k, 0, G().span); } } }), strips = c.graphic('b', { cap: 'Two paper strips', paint: paintStrips }), cc = c.chart('c', { cap: 'After an elution' }), chain = c.graphic('c', { cap: 'Chain reaction, a cartoon', paint: paintChain }), syr = c.graphic('c', { cap: 'The dose', paint: paintDose });
      // ---------- the machines, each built when it is first needed ----------
      const DEF = {
        gen: () => ({ parts: { gen: { flows: ['saline'] } }, floor: 0, cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 80 }, ao: .016, light: [-.6, 1.2, 1], view: { dir: [.34, .2, 1], fill: .92 }, set: { cut: 'half' }, names: false, hint: 'Click a part to read about it' }),
        cyc: () => ({ parts: { cyc: { flows: ['beam', 'product'], skip: ['shieldl', 'shieldr', 'jack', 'capillary'] } }, floor: -1120, cut: { a: [1, 0, 0], b: [0, 1, 0], at: [0, 0, 0], range: 900 }, light: [-.7, 1.2, 1], view: { dir: [-.42, .22, 1], fill: 1.12, list: ['cyc.yokeb'] }, hint: 'Blue: hydrogen ions on their spiral' }),
        rea: () => ({ parts: { rea: { flows: ['neutrons'], skip: ['cask'] } }, floor: -2600, cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 2300 }, light: [-.6, 1.3, 1], view: { dir: [.3, .34, 1], fill: 1.3, list: ['rea.liner'] }, set: { cut: 'half' }, hint: 'The absorber plates follow your slider' }),
      };
      let tcG = null, vialG = null, blue = null;
      function machine(m) {
        if (view[m]) return view[m]; const sc = view[m] = c.machine('a', DEF[m]()); if (!sc.ok) return sc;
        if (m === 'gen') { tcG = [halo('#ffb02e', 74), new T3.Mesh(new T3.CylinderGeometry(8.6, 8.6, 34, 30), App.beam('#ffb02e', .5))]; tcG[0].position.set(0, 92, 12); tcG[1].position.set(0, 92, 0); tcG[1].renderOrder = 8; vialG = [halo('#ffd24a', 40), new T3.Mesh(new T3.CylinderGeometry(11, 11, 13, 30), App.beam('#ffd24a', .5))]; vialG.forEach(o => o.position.set(34, 246, 0)); vialG[0].position.z = 14; sc.add(...tcG, ...vialG); }
        if (m === 'rea') { blue = [halo('#4fb0ff', 1500), halo('#2f7dff', 3000)]; blue.forEach(o => o.position.set(0, -1500, 340)); sc.add(...blue); }
        return sc;
      }
      let shown = ''; function showMachine() {
        const m = is('qc') ? 'gen' : S.mode, sc = machine(m); for (const k in view) view[k].el.style.display = k === m ? '' : 'none'; if (!sc.ok) return; const key = m + is('qc'); if (shown !== key) { shown = key; if (m === 'gen') { sc.B.set({ cut: is('qc') ? '' : 'half', only: null, hide: new Set(is('qc') ? sc.B.parts.map(p => p.id).filter(i => !['gen.strip', 'gen.kit', 'gen.molypot'].includes(i)) : ['gen.strip', 'gen.kit', 'gen.molypot']), names: is('qc') ? ['gen.strip', 'gen.kit', 'gen.molypot'] : ['gen.alumina', 'gen.vial', 'gen.lead', 'gen.saline'] }); sc.B.shift(['gen.kit'], is('qc') ? [128, 0, 6] : [0, 0, 0]); sc.B.shift(['gen.molypot'], is('qc') ? [-42, 0, -6] : [0, 0, 0]); if (is('qc')) sc.look([150, 250, 420], [62, 26, 66], 0); else sc.B.home(0); } else { sc.B.set({ cut: DEF[m]().set ? 'half' : '', flow: m === 'cyc' ? 'cyc.beam' : 'rea.neutrons' }); if (m === 'rea') sc.look([1500, 900, 4300], [60, -1050, 0], 0); } }
        [...(tcG || []), ...(vialG || [])].forEach(o => { o.visible = is('gen'); }); glow();
      }
      // ---------- generator ----------
      let R = null, wash = 0, last = null; const col = (t = S.t) => { if (!R) return [0, 0]; let q = R.pts[0]; for (const p of R.pts) { if (p[0] > t + 1e-9) break; q = p; } const dt = t - q[0], A = q[1]; return [A * N.left(dt, T1()), N.bateman(dt, A, T1(), T2(), N.GEN[S.kind].br, q[2])]; };
      function week() { const pre = 9 * T2(), end = G().span, r = N.milk(S.kind, S.mo / N.left(pre, T1()), list().map(t => t + pre), end + pre, 900); R = { pts: r.pts.map(p => [p[0] - pre, p[1], p[2]]).filter(p => p[0] >= -1e-9), got: r.got.map(g => [g[0] - pre, g[1]]) }; const i = R.pts.findIndex(p => p[0] > 0); if (i > 0 && R.pts[0][0] > 0) R.pts.unshift([0, S.mo, S.mo * N.GEN[S.kind].br * T1() / (T1() - T2())]); last = R.got.filter(g => g[0] <= S.t + 1e-9).pop() || null; }
      const next = () => { const L = list().filter(t => t <= S.t + 1e-9), t0 = L.length ? L[L.length - 1] : -1e9; return t0 + N.tMax(T1(), T2()) - S.t; }, vial = () => last ? last[1] * N.left(S.t - last[0], T2()) : 0, dirt = t => S.mob * N.left(t, 65.93) / N.left(t, 6.007), legal = () => S.mob >= .15 ? 0 : Math.log2(.15 / S.mob) / (1 / 6.007 - 1 / 65.93);
      function glow() { if (tcG && is('gen')) { const q = col()[1] / (S.mo * 1.02), v = clamp(vial() / (S.mo * .9), 0, 1); tcG[0].material.opacity = .16 + .84 * clamp(q, 0, 1) ** .7; tcG[1].material.opacity = .06 + .5 * clamp(q, 0, 1); vialG[0].material.opacity = .7 * v ** .7; vialG[1].material.opacity = .55 * v ** .7; view.gen.invalidate(); } }
      function elute() { if (list().some(t => Math.abs(t - S.t) < G().span / 2000)) return; const got = col()[1] * N.GEN[S.kind].out; S.el = [...list().filter(t => t < S.t), +S.t.toFixed(4)].join(','); wash = App.still.matches ? .01 : 2.8; if (view.gen && view.gen.ok) view.gen.B.set({ flow: 'gen.saline' }); App.toast(`${fmt(got * (got < 1 ? 1000 : 1), got < 1 ? 0 : 1)} ${got < 1 ? 'MBq' : 'GBq'} of ${G().n} in the vial`); }
      function drawGen() {
        const g = G(), k = g.k, day = S.kind === 'Tc', y = v => v; cb.caption('On the column', `${g.p} and what grows from it`); cb.set({ x: { label: day ? 'Mornings at 8' : g.u === 'h' ? 'Hours' : 'Minutes', min: 0, max: g.span * k, ticks: day ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'].map((d, i) => [i * 24, d]) : undefined, unit: g.u, name: 'Time' }, y: { label: 'GBq', min: 0, max: S.mo * 1.14 }, series: [{ name: g.p, color: 'var(--c0)', dash: true, pts: R.pts.map(p => [p[0] * k, y(p[1])]) }, { name: g.d, color: 'var(--c1)', width: 2.4, area: .16, pts: R.pts.map(p => [p[0] * k, y(p[2])]) }], points: R.got.map(q => ({ x: q[0] * k, y: q[1], color: 'var(--wax)', text: R.got.length < 7 ? fmt(q[1], q[1] < 10 ? 1 : 0) : '' })), marks: [{ x: S.t * k, text: 'now', color: 'var(--wax)' }] });
        if (S.kind === 'Tc') { cc.caption('Molybdenum in the vial', 'technetium decays faster, so its share grows'); cc.set({ x: { label: 'Hours after the elution', min: 0, max: 24, unit: 'h', name: 'Time' }, y: { label: 'kBq Mo per MBq Tc', log: true, min: .003, max: 3, name: 'Molybdenum' }, series: [{ name: 'Molybdenum per technetium', color: 'var(--c4)', width: 2.4, pts: Array.from({ length: 97 }, (_, i) => [i / 4, dirt(i / 4)]) }], marks: [{ y: 1, text: 'limit in Europe', color: 'var(--c2)' }, { y: .15, text: 'limit in the US', color: 'var(--c1)' }, ...(legal() < 24 ? [{ x: legal(), text: fmt(legal(), 1) + ' h', color: 'var(--c1)' }] : [])], legend: false }); }
        else { const T = T2(), end = 6 * T, m = end < 2 ? 60 : 1; cc.caption('Growing back', 'share of the parent’s activity, after everything was washed off'); cc.set({ x: { label: m === 60 ? 'Minutes after the elution' : 'Hours after the elution', min: 0, max: end * m, unit: m === 60 ? 'min' : 'h', name: 'Time' }, y: { label: '%', min: 0, max: 110 }, series: [{ name: g.d, color: 'var(--c1)', width: 2.4, area: .14, pts: Array.from({ length: 90 }, (_, i) => { const t = end * i / 89; return [t * m, 100 * N.bateman(t, 1, T1(), T, N.GEN[S.kind].br, 0) / N.left(t, T1())]; }) }], marks: [{ x: T * m, text: 'half', color: 'var(--c0)' }, { x: 2 * T * m, text: '3/4', color: 'var(--c0)' }], legend: false }); }
      }
      // ---------- cyclotron ----------
      const cyc = () => { const T = N.hours(S.prod) * 60, sat = P().y(S.mev) * S.ua, eob = sat * N.saturate(S.beam, T), made = eob * P().chem * N.left(P().cm + 20, T), there = made * N.left(S.way, T); let a = there, n = 0, t = 0; const pts = []; while (a >= P().dose && n < 60) { pts.push([t, a]); a -= P().dose; n++; pts.push([t, a]); a *= N.left(20, T); t += 20; } return { T, sat, eob, made, there, n, pts, orb: N.cyclotron(S.mev, 1.35) }; };
      function drawCyc() {
        const q = cyc(), b = S.beam, s1 = b + P().cm + 20, s2 = s1 + S.way, end = Math.max(b + 120, s2 + (q.pts.length ? q.pts[q.pts.length - 1][0] : 0) + 20), A = []; for (let i = 0; i <= 60; i++) A.push([b * i / 60, q.sat * N.saturate(b * i / 60, q.T)]); const B = Array.from({ length: 31 }, (_, i) => { const t = (P().cm + 20) * i / 30; return [b + t, q.eob * (1 - (1 - P().chem) * Math.min(1, t / P().cm)) * N.left(t, q.T)]; }), W = Array.from({ length: 31 }, (_, i) => [s1 + S.way * i / 30, q.made * N.left(S.way * i / 30, q.T)]);
        cb.caption('From the beam to the patients', `${P().r} in ${P().t}`); cb.set({ x: { label: 'Minutes since the beam came on', min: 0, max: end, unit: 'min', name: 'Time' }, y: { label: 'GBq', min: 0, max: Math.max(q.sat, 1) * 1.1 }, series: [{ name: 'In the target', color: 'var(--c0)', width: 2.4, area: .14, pts: A }, { name: 'Chemistry and tests', color: 'var(--c3)', width: 2.4, pts: B }, { name: 'On the road', color: 'var(--c1)', width: 2.4, pts: W }, ...(q.pts.length ? [{ name: 'Patient by patient', color: 'var(--c2)', width: 2.2, pts: q.pts.map(p => [p[0] + s2, p[1]]) }] : [])], marks: [{ y: q.sat, text: 'never more than this', color: 'var(--wax)', fade: true }] });
        cc.caption('What the energy buys', 'the most one microampere can ever make'); cc.set({ x: { label: 'Energy of the protons (MeV)', min: 2, max: 20, unit: 'MeV', name: 'Energy' }, y: { label: 'GBq per µA', min: 0, max: 11 }, series: Object.entries(PROD).map(([k, p], i) => ({ name: p.n, color: i ? 'var(--c3)' : 'var(--c0)', width: k === S.prod ? 2.6 : 1.4, dash: k !== S.prod, pts: Array.from({ length: 73 }, (_, j) => [2 + j / 4, p.y(2 + j / 4)]) })), points: [{ x: S.mev, y: P().y(S.mev), color: 'var(--wax)', text: fmt(P().y(S.mev), 1) }] });
      }
      // ---------- reactor: one group of delayed neutrons, ten times faster than real ----------
      const core = { c: 2e-3, n: 2e-3, x: 78, r: -1, fall: false, held: 0, t: 0, hist: [] }, worth = x => x - Math.sin(TAU * x) / TAU, rho = () => 14 * (worth(.6) - worth(core.x / 100)) - .06 * core.n;
      function stepCore(dt) {
        const goal = core.fall ? 100 : S.rod, v = (core.fall ? 260 : 9) * dt; core.x += clamp(goal - core.x, -v, v); let s = dt * 10; while (s > 0) { const d = Math.min(.1, s), r = core.r = clamp(rho(), -14, .85); core.n = core.c / (1 - r) + 4e-7; core.c = Math.max(1e-7, core.c + .08 * (core.n - core.c) * d); s -= d; core.t += d; }
        if (!core.fall && S.trip && (core.n > 12 || core.r > .7)) { core.fall = true; S.rod = 100; App.toast(core.n > 12 ? 'Above 12 MW: the rods have dropped' : 'Power grew too fast: the rods have dropped'); } if (core.fall && core.x > 99.5) core.fall = false; core.held = core.n > 8 && core.n < 12 ? core.held + dt : 0; core.best = Math.max(core.best || 0, core.held);
        if (!core.hist.length || core.t - core.hist[core.hist.length - 1][0] > .8) { core.hist.push([core.t, core.n]); while (core.hist.length && core.t - core.hist[0][0] > 400) core.hist.shift(); }
      }
      function drawPower() { const t0 = Math.max(0, core.t - 400); cb.caption('Power', 'ten times faster than in reality'); cb.set({ x: { label: 'Seconds in the reactor', min: t0, max: t0 + 400, unit: 's', name: 'Time' }, y: { label: 'MW', log: true, min: 1e-6, max: 100, ticks: [[1e-6, '1 W'], [1e-3, '1 kW'], [1, '1 MW'], [100, '100']], name: 'Power' }, series: [{ name: 'Power', color: 'var(--c0)', width: 2.4, pts: core.hist.map(q => [q[0], Math.max(1.01e-6, q[1])]) }], marks: [{ y: 12, text: 'goal: 8 to 12 MW', color: 'var(--c2)' }, { y: 8, color: 'var(--c2)' }], legend: false, hover: false }); }
      const moSat = 10e3 / 3.204e-11 * .061 / 1e12, moAt = d => moSat * N.saturate(d * 24, 65.93);   // TBq in a target that gives 10 kW
      function drawMo() { const e = S.dl, end = Math.max(14, e + S.road / 24 + 1); cc.caption('Molybdenum in a target', 'a plate that gives off 10 kW beside the core'); cc.set({ x: { label: 'Days', min: 0, max: end, unit: 'd', name: 'Time' }, y: { label: 'TBq', min: 0, max: moSat * 1.12 }, series: [{ name: 'In the core', color: 'var(--c0)', width: 2.4, area: .14, pts: Array.from({ length: 61 }, (_, i) => [e * i / 60, moAt(e * i / 60)]) }, { name: 'Taken out', color: 'var(--c1)', width: 2.4, pts: Array.from({ length: 41 }, (_, i) => { const t = (end - e) * i / 40; return [e + t, moAt(e) * N.left(t * 24, 65.93)]; }) }], marks: [{ y: moSat, text: 'never more than this', color: 'var(--wax)', fade: true }, { x: e + S.road / 24, text: 'at your door', color: 'var(--c2)' }] }); }
      // the cartoon: neutrons slow down in water, slow ones split uranium, absorbers swallow them
      const C = { L: [], F: [], n: { fis: 0, rod: 0, out: 0, cap: 0 }, r: IL.rng(5) }, PL = [.14, .26, .38, .5, .62, .74, .86], RD = [.32, .68];
      function stepChain(dt) {
        const r = C.r, want = Math.round(clamp(6 + 8 * (Math.log10(core.n) + 6), 5, 64)), born = (x, y) => { const a = TAU * r(); C.L.push({ x, y, a, e: 1 }); }; while (C.L.length < Math.min(want, 5)) born(r(), r());
        for (const n of C.L.slice()) { const v = (.12 + .5 * n.e) * dt, x0 = n.x; n.x += Math.cos(n.a) * v; n.y += Math.sin(n.a) * v; if (r() < 4.2 * dt) { n.a = TAU * r(); n.e *= .45; } const die = k => { n.dead = true; C.n[k]++; }; if (n.x < 0 || n.x > 1 || n.y < 0 || n.y > 1) { if (r() < .55) n.a += Math.PI, n.x = clamp(n.x, 0, 1), n.y = clamp(n.y, 0, 1); else { die('out'); continue; } }
          const cross = q => (x0 - q) * (n.x - q) <= 0; if (RD.some(cross) && n.y < core.x / 100 && r() < .8) { die('rod'); C.F.push({ x: n.x, y: n.y, t: 0, k: 'rod' }); continue; } if (n.e < .15 && PL.some(cross) && n.y > .04) { if (r() < .16) { die('cap'); continue; } die('fis'); C.F.push({ x: n.x, y: n.y, t: 0, k: 'fis' }); const m = r() < .43 ? 3 : 2; for (let i = 0; i < m; i++) born(n.x, n.y); } }
        C.L = C.L.filter(n => !n.dead); while (C.L.length > want + 4) C.L.splice(Math.floor(r() * C.L.length), 1); if (C.L.length < want * .6 && C.L.length) { const n = C.L[Math.floor(r() * C.L.length)]; if (r() < dt * 14) born(n.x, n.y); } for (const f of C.F) f.t += dt; C.F = C.F.filter(f => f.t < .5); const s = C.n.fis + C.n.rod + C.n.out + C.n.cap; if (s > 400) for (const k in C.n) C.n[k] *= .9;
      }
      function paintChain(g, w, hh) {
        const x0 = 14, y0 = 40, W = w - 28, H = hh - 74, X = v => x0 + v * W, Y = v => y0 + v * H; g.fillStyle = 'rgba(62,151,234,.13)'; g.beginPath(); g.roundRect(x0, y0, W, H, 6); g.fill(); g.fillStyle = 'rgba(159,178,196,.55)'; PL.forEach(p => { g.fillRect(X(p) - 3, Y(.04), 6, H * .96); }); g.fillStyle = 'rgba(242,176,30,.8)'; PL.forEach(p => { for (let j = 0; j < 11; j++) g.fillRect(X(p) - 1.2, Y(.08 + j * .085), 2.4, H * .045); }); g.fillStyle = '#0a1119'; RD.forEach(p => { g.fillRect(X(p) - 6, y0 - 4, 12, 4 + H * core.x / 100); }); g.strokeStyle = 'rgba(220,232,243,.5)'; g.lineWidth = 1; RD.forEach(p => g.strokeRect(X(p) - 6, y0 - 4, 12, 4 + H * core.x / 100));
        for (const f of C.F) { const a = 1 - f.t / .5; g.fillStyle = f.k === 'fis' ? `rgba(255,190,60,${a * .75})` : `rgba(255,86,54,${a * .6})`; g.beginPath(); g.arc(X(f.x), Y(f.y), f.k === 'fis' ? 4 + 26 * f.t : 3 + 8 * f.t, 0, TAU); g.fill(); } for (const n of C.L) { g.fillStyle = n.e > .15 ? '#ffffff' : '#6fd0ff'; g.beginPath(); g.arc(X(n.x), Y(n.y), n.e > .15 ? 2.6 : 2.2, 0, TAU); g.fill(); }
        const s = Math.max(1, C.n.fis + C.n.rod + C.n.out + C.n.cap), T = [['#ffffff', 'fast'], ['#6fd0ff', 'slow'], ['#ffbe3c', 'split']]; let x = x0; T.forEach(([k, t]) => { g.fillStyle = k; g.beginPath(); g.arc(x + 5, hh - 16, 4, 0, TAU); g.fill(); App.pen.text(g, t, x + 14, hh - 16, { size: 12, base: 'middle' }); x += 62; }); App.pen.text(g, `${fmt(100 * C.n.rod / s)} % end in the absorbers`, w - 14, hh - 16, { size: 12, align: 'right', base: 'middle', color: DIM });
      }
      // ---------- radiopharmacy ----------
      const B = () => BATCH[S.batch], parts = () => { const free = B()[1] * (1 + .08 * S.age) + .25 * S.age, colloid = B()[2]; return { free, colloid, bound: 100 - free - colloid }; }, conc = (a = S.age) => 8000 / 5 * N.left(a, 6.007), vol = () => S.want / N.left(S.wait / 60, 6.007) / conc();
      function paintStrips(g, w, hh) {
        const p = parts(), q = { bound: p.bound / 100, free: p.free / 100, colloid: p.colloid / 100 }, L = 26, W = w - 52, rh = (hh - 40) / 2; [['acetone', 'Acetone', 'only free pertechnetate runs', p.free, 'free'], ['saline', 'Saline', 'everything runs, except particles', 100 - p.colloid, '']].forEach(([k, t, sub, front], i) => {
          const y = 34 + i * rh, by = y + rh * .5, bh = Math.min(30, rh * .24), pts = Q.strip(q, k, 160); App.pen.text(g, t, L, y + 13, { size: 13.5, bold: true }); App.pen.text(g, sub, L + 62, y + 13, { size: 12, color: DIM }); g.fillStyle = '#e9e4d6'; g.beginPath(); g.roundRect(L, by, W, bh, 3); g.fill(); pts.forEach(([x, v]) => { g.fillStyle = `rgba(20,26,40,${Math.min(.92, v ** .55 * .95)})`; g.fillRect(L + x * W - W / 320, by + 3, W / 160 + .6, bh - 6); }); const top = Math.max(...pts.map(v => v[1])); App.pen.line(g, pts.map(([x, v]) => [L + x * W, by - 4 - Math.sqrt(v / top) * (rh * .5 - 28)]), { color: '#d8861c', width: 2 }); App.pen.line(g, [[L + W / 2, by - 12], [L + W / 2, by + bh + 8]], { color: WAX, width: 1.6, dash: [5, 4] }); App.pen.text(g, `${fmt(100 - front, 1)} %`, L + W * .25, by + bh + 16, { size: 13, align: 'center', bold: true }); App.pen.text(g, `${fmt(front, 1)} %`, L + W * .75, by + bh + 16, { size: 13, align: 'center', bold: true, color: !i && front > 5 ? '#ff9a7a' : INK }); });
      }
      function paintDose(g, w, hh) {
        const v = vol(), full = 5, L = 40, W = Math.min(300, w - 120), y = 52, bh = 34, f = clamp(v / full, 0, 1); g.fillStyle = 'rgba(255,255,255,.06)'; g.strokeStyle = 'rgba(220,232,243,.6)'; g.lineWidth = 1.4; g.beginPath(); g.roundRect(L, y, W, bh, 4); g.fill(); g.stroke(); g.fillStyle = v > full ? 'rgba(255,86,54,.55)' : 'rgba(255,210,74,.55)'; g.fillRect(L + 1.5, y + 2, f * W - 2, bh - 4); g.fillStyle = '#39424b'; g.fillRect(L + f * W - 1, y + 1.5, 7, bh - 3); g.fillStyle = 'rgba(220,232,243,.35)'; g.fillRect(L + f * W + 6, y + bh / 2 - 4, W - f * W + 34, 8); g.fillRect(L + W + 38, y + 4, 7, bh - 8); g.fillRect(L - 20, y + bh / 2 - 2.5, 20, 5); g.fillStyle = DIM; g.fillRect(L - 36, y + bh / 2 - .8, 16, 1.6); for (let i = 1; i < 5; i++) { g.fillStyle = 'rgba(220,232,243,.6)'; g.fillRect(L + i * W / 5, y, 1, 9); App.pen.text(g, i + '', L + i * W / 5, y + bh + 13, { size: 11, align: 'center', color: DIM }); }
        App.pen.text(g, v > full ? 'More than the vial holds' : `Draw ${fmt(v, 2)} ml`, L, y + bh + 36, { size: 17, bold: true, color: v > full ? '#ff9a7a' : INK }); const y2 = y + bh + 66; if (hh < y2 + 34) return; const X = t => L + t / 10 * W; g.fillStyle = 'rgba(122,159,43,.5)'; g.fillRect(X(0), y2, X(8) - X(0), 10); g.fillStyle = 'rgba(217,96,59,.45)'; g.fillRect(X(8), y2, X(10) - X(8), 10); g.fillStyle = WAX; g.fillRect(X(S.age) - 1.5, y2 - 5, 3, 20); App.pen.text(g, 'mixed', X(0), y2 + 26, { size: 11.5, color: DIM }); App.pen.text(g, '8 h: throw away', X(8), y2 + 26, { size: 11.5, color: DIM, align: 'center' });
      }
      // ---------- controls ----------
      const g_ = () => is('gen'), c_ = () => is('cyc'), r_ = () => is('rea'), q_ = () => is('qc');
      c.console(ui.group('Source', ui.seg('mode', null, [['gen', 'Generator'], ['cyc', 'Cyclotron'], ['rea', 'Reactor'], ['qc', 'Tests and dose']])),
        ui.group('Set it up', ui.seg('kind', 'Generator', Object.entries(GEN).map(([k, g]) => [k, g.n]), { when: g_ }), ui.slider('mo', 'Parent on Monday at 8', .2, 100, .05, { unit: 'GBq', log: true, when: g_ }), ui.slider('mob', 'Molybdenum at elution', .002, .2, .001, { log: true, fmt: v => fmt(v, 3) + ' kBq/MBq', when: () => g_() && S.kind === 'Tc' }), ui.seg('prod', 'Product', Object.entries(PROD).map(([k, p]) => [k, p.n]), { when: c_ }), ui.slider('mev', 'Energy of the protons', 6, 18, .5, { unit: 'MeV', when: c_ }), ui.slider('ua', 'Beam current', 10, 150, 5, { unit: 'µA', when: c_ }), ui.slider('beam', 'Beam on for', 10, 360, 5, { unit: 'min', when: c_ }), ui.slider('way', 'Drive to the hospital', 0, 360, 5, { unit: 'min', when: c_ }), ui.slider('rod', 'Absorbers in the core', 0, 100, .5, { unit: '%', when: r_ }), ui.toggle('trip', 'Drops them by itself', { when: r_ }), ui.slider('dl', 'Target in the core', 1, 14, .5, { unit: 'days', when: r_ }), ui.slider('road', 'Extraction and road', 12, 120, 6, { unit: 'h', when: r_ }), ui.seg('batch', 'Batch', Object.entries(BATCH).map(([k, b]) => [k, b[0]]), { when: q_ }), ui.slider('age', 'Hours since it was mixed', 0, 10, .25, { unit: 'h', when: q_ }), ui.slider('want', 'Wanted in the patient', 40, 1000, 10, { unit: 'MBq', when: q_ }), ui.slider('wait', 'Injection in', 0, 240, 5, { unit: 'min', when: q_ })),
        ui.group('Do it', ui.row(ui.button('Wash the column', elute, { go: true, when: g_ }), ui.button('Every morning at 8', () => { S.el = '0,24,48,72,96'; S.t = 0; S.play = true; }, { when: () => g_() && S.kind === 'Tc' }), ui.button('Start again', () => { S.el = ''; S.t = 0; S.play = false; }, { when: g_ }), ui.button('Drop the absorbers', () => { S.rod = 100; core.fall = true; }, { go: true, when: r_ })), ...Object.keys(GEN).map(kk => ui.slider('t', 'Time', 0, GEN[kk].span, GEN[kk].span / 1000, { fmt: v => { const g = G(); return S.kind === 'Tc' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'][Math.floor((v + 8) / 24)] + ' ' + String(Math.floor((v + 8) % 24)).padStart(2, '0') + ':' + String(Math.floor((v * 60) % 60)).padStart(2, '0') : fmt(v * g.k, 1) + ' ' + g.u; }, when: () => g_() && S.kind === kk })), ui.toggle('play', 'Let time run', { when: g_ }), ui.seg('pic', 'Below', [['chain', 'Chain reaction'], ['mo', 'Molybdenum']], { when: r_ })),
        ui.group('Readings', ui.read(() => { if (g_()) { const [a, b] = col(), n = next(), g = G(), v = vial(), u = x => x < 1 ? [fmt(x * 1000) + ' MBq'] : [fmt(x, 1) + ' GBq']; return [[g.p, u(a)[0]], [g.d + ' on it', u(b)[0]], ['In the vial now', last ? u(v)[0] : 'nothing yet'], ...(g.dose && last ? [[`Enough for ${g.ex}`, fmt(Math.floor(v / g.dose)) + '']] : []), ['Next best moment', n > 0 ? 'in ' + (n < 1 ? fmt(n * 60, n < .1 ? 1 : 0) + ' min' : fmt(n, 1) + ' h') : 'now']]; } if (c_()) { const q = cyc(); return [['At the end of the beam', fmt(q.eob) + ' GBq'], ['Share of the most possible', fmt(100 * q.eob / q.sat) + ' %'], ['Arrives', q.there < 1 ? fmt(q.there * 1000) + ' MBq' : fmt(q.there, 1) + ' GBq', q.there < P().dose ? 'warn' : undefined], ['Patients, one every 20 min', fmt(q.n) + ''], ['Last orbit', fmt(100 * q.orb.r) + ' cm, ' + fmt(100 * q.orb.beta, 1) + ' % of light speed']]; } if (r_()) return [['Power', core.n < 1e-3 ? fmt(core.n * 1e6) + ' W' : core.n < 1 ? fmt(core.n * 1e3, core.n < .01 ? 1 : 0) + ' kW' : fmt(core.n, 1) + ' MW', core.n > 12 ? 'warn' : core.n > 8 ? 'ok' : undefined], ['k, the next generation', fmt(1 / (1 - .0065 * core.r), 4), Math.abs(core.r) < .02 ? 'ok' : undefined], ['Held between 8 and 12 MW', fmt(core.held) + ' s'], ['Molybdenum when taken out', fmt(100 * moAt(S.dl) / moSat) + ' % of the most possible'], ['Left at your door', fmt(100 * N.left(S.road, 65.93)) + ' %']]; const p = parts(); return [['Bound to the drug', fmt(p.bound, 1) + ' %', p.bound >= 95 ? 'ok' : 'warn'], ['Free pertechnetate', fmt(p.free, 1) + ' %', p.free > 5 ? 'warn' : undefined], ['Particles', fmt(p.colloid, 1) + ' %', p.colloid > 5 ? 'warn' : undefined], ['May it be injected?', p.bound >= 95 && S.age <= 8 ? 'yes' : S.age > 8 ? 'no, too old' : 'no', p.bound >= 95 && S.age <= 8 ? 'ok' : 'warn'], ['Draw', vol() > 5 ? 'not possible' : fmt(vol(), 2) + ' ml']]; }), h('p.txt', { style: { margin: '6px 0 0', 'max-width': '46ch' } })));
      const note = c.el ? c.el.querySelector('p.txt') : null; let beat = 0;
      function charts() { const on = { b: is('qc') ? strips : cb, c: is('qc') ? syr : is('rea') && S.pic === 'chain' ? chain : cc }; for (const v of [cb, strips]) v.el.style.display = v === on.b ? '' : 'none'; for (const v of [cc, chain, syr]) v.el.style.display = v === on.c ? '' : 'none'; if (is('gen')) { week(); drawGen(); } if (is('cyc')) drawCyc(); if (is('rea')) { drawPower(); if (S.pic === 'mo') drawMo(); else chain.redraw(); } if (is('qc')) { strips.redraw(); syr.redraw(); } }
      function rods() { const sc = view.rea; if (!sc || !sc.ok) return; sc.B.shift(['rea.rods'], [0, 310 - 6.4 * core.x, 0]); const v = clamp((Math.log10(core.n) + 3.2) / 4.4, 0, 1); blue[0].material.opacity = v; blue[1].material.opacity = .75 * v * v; sc.invalidate(); }
      return {
        update(d) {
          if (d.has('kind') && !d.first) { S.el = ''; S.t = 0; S.mo = G().a; S.play = false; } if (d.has('mode') && is('rea') && core.hist.length < 2) { for (let i = 0; i < 40; i++) stepCore(.1); } if (S.t > G().span) S.t = G().span;
          if (d.first || ['mode'].some(k => d.has(k))) showMachine(); charts(); glow(); if (is('rea')) rods();
        },
        frame(t, dt) {
          if (wash > 0) { wash -= dt; if (wash <= 0 && view.gen && view.gen.ok) view.gen.B.set({ flow: '' }); } if (is('gen') && S.play) { const L = list(), t0 = S.t; let t1 = t0 + dt * G().span / 36; const e = L.find(q => q > t0 && q <= t1); if (e !== undefined && view.gen && view.gen.ok) { wash = 1.4; view.gen.B.set({ flow: 'gen.saline' }); } if (t1 >= G().span) { t1 = G().span; S.play = false; } S.t = t1; }
          if (is('rea')) { const q = Math.min(dt, .1); stepCore(App.still.matches ? q : q); if (S.pic === 'chain' && !App.still.matches) { stepChain(q); chain.redraw(); } beat += dt; if (beat > .25) { beat = 0; drawPower(); rods(); c.touch(); } }
        },
        values: () => { const q = cyc(), p = parts(), [a, b] = col(); return { next: fmt(N.tMax(65.93, 6.007), 1) + ' h', got: last ? fmt(last[1], 1) + ' GBq' : 'nothing yet', n: list().length, best: core.best || 0, power: core.n, legal: fmt(legal(), 1) + ' h', lh: legal(), sat: fmt(100 * q.eob / q.sat) + ' %', pat: q.n, bound: p.bound, col: b, par: a, wait: next(), mos: fmt(100 * moAt(S.dl) / moSat) + ' %', left: fmt(100 * N.left(S.road, 65.93)) + ' %', back6: fmt(100 * N.bateman(6, 1, 65.93, 6.007, .876, 0) / .876) + ' %' }; },
      };
    },
  });
  const R_ = String.raw;
  App.text.isotopes = {
    read: R_`
## Three ways to make a nucleus unstable
| Source | How | What comes out |
| [[Generator\|mode=gen;kind=Tc]] | A long-lived parent sits on a column. You wash off the daughter. | Tc-99m, Ga-68, Rb-82, Kr-81m |
| [[Cyclotron\|mode=cyc;prod=F-18]] | Protons are pushed into a nucleus. | Too many protons: positron emitters and electron capture. F-18, C-11, I-123, Tl-201 |
| [[Reactor\|mode=rea]] | Neutrons split uranium or are swallowed. | Too many neutrons: beta minus. Mo-99, I-131, Lu-177, Xe-133 |

! Extra protons come from a cyclotron, extra neutrons from a reactor. This one line answers many exam questions.

## Milking the generator
Molybdenum lives 66 hours, technetium 6. After an elution the technetium grows back until it reaches its next peak.
= Next peak after | next
That is why the generator is washed [[once every morning|mode=gen;kind=Tc;el=0,24,48,72,96;t=100]]. In a hurry you can wash it again after 6 hours and find about half.

The bed of alumina holds molybdate, which carries two negative charges. Pertechnetate has only one and leaves with the salt water.

## What can be wrong with the eluate
- **Molybdenum:** gives the patient dose for nothing. Its share [[grows during the day|mode=gen;kind=Tc;mob=0.06]], because technetium decays faster. Limit in Europe 0.1 % (1 kBq per MBq), in the US 0.15 kBq per MBq. Tested with a lead pot that stops technetium but not molybdenum.
- **Aluminium:** washed off the column. It makes [[particles|mode=qc;batch=al]]. Tested with a colour spot on paper. The limit is 5 ppm in Europe and 10 ppm in the USA.
- **Too little technetium-99m among all technetium:** if nobody washed the column over the weekend, much has turned into Tc-99. It takes up places on the drug. The first eluate on Monday is often not used for sensitive kits.

## Before the drug goes into a vein
[[Two paper strips|mode=qc;batch=good]] tell how much is bound. At least 95 % is asked for most drugs. If not, you see it: [[free pertechnetate|@nmfaults:f=free;view=whole]] lights up thyroid and stomach.

## Why your F-18 is on the road at 5 in the morning
[[Two hours of beam|mode=cyc;prod=F-18;beam=120;way=60]] make enough for a region. [[Carbon-11|mode=cyc;prod=C-11;beam=40;way=60]] does not survive the drive: it needs a cyclotron in the house.

## Why technetium is sometimes missing
Only a few reactors in the world make molybdenum, and most are old. It cannot be stored. If two stand still at the same time, departments change to other tracers or to less activity per patient.`,
    physics: R_`
## Parent and daughter
$$ A_2(t) = b\,A_1(0)\,\frac{T_1}{T_1 - T_2}\left( 2^{-t/T_1} - 2^{-t/T_2} \right) $$
$b$ is the share of decays that go to the daughter: 0.88 for technetium. The maximum comes at
$$ t_{max} = \frac{T_1 T_2}{T_1 - T_2}\,\log_2\frac{T_1}{T_2} $$
= Molybdenum and technetium | next
- **Transient equilibrium:** the parent lives a little longer ([[Mo-99|mode=gen;kind=Tc;el=0;t=60]]). Later the daughter falls with the half-life of the parent. Its activity is $b\,T_1/(T_1-T_2)$ = 0.96 times that of the parent.
- **Secular equilibrium:** the parent lives very much longer ([[Ge-68|mode=gen;kind=Ga;el=2,6,10;t=12]]). The daughter reaches the same activity and stays there.

After one half-life of the daughter, half has grown back; after two, three quarters. For both generators.

## Beam and saturation
$$ A(t) = Y_{sat}(E)\, I \left( 1 - 2^{-t/T} \right) $$
New nuclei are made at a constant rate, but the ones already there decay. After one half-life in the beam you have half of the most you can ever get, after three 88 %.
= With your beam time | sat

## The cyclotron
$$ f = \frac{qB}{2\pi m} \qquad r = \frac{p}{qB} $$
Fast ions run on larger circles, so all need the same time per turn. That is why one alternating voltage can push them all. At 1.35 T this is 20 million turns a second. Heavier with speed: at 16.5 MeV the mass is 1.8 % higher, and the field must grow outwards by the same share.

## The reactor
Each split of U-235 gives about 200 MeV and 2.4 neutrons. $k$ is the number of splits that one split causes in the next generation. $k = 1$: steady.
- Neutrons live 0.1 ms here. If all came at once, $k = 1.001$ would mean ten times the power in a quarter of a second.
- 0.65 % come **late**, seconds after the split, from the fragments. They make the reactor slow enough for people and motors.
- Hot water slows fewer neutrons down, so more power means a smaller $k$. The reactor calms itself.

Try it: [[pull the absorbers out slowly|mode=rea;rod=62]] and hold 10 MW.`,
    build: R_`
## A generator in twenty lines
${'```'}python
from math import exp, log

MO, TC, BRANCH, OUT = 65.94, 6.007, 0.876, 0.90      # hours, hours, share to Tc-99m, elution yield
lam = lambda T: log(2) / T

def grow(mo, tc, dt):
    """Activity (GBq) of Mo-99 and Tc-99m on the column after dt hours."""
    a, b = lam(MO), lam(TC)
    new = BRANCH * mo * b / (b - a) * (exp(-a * dt) - exp(-b * dt))
    return mo * exp(-a * dt), new + tc * exp(-b * dt)

mo, tc, t = 20.0, 0.96 * 20, 0.0
for wash in (0, 24, 48, 72, 96):                      # every morning at eight
    mo, tc = grow(mo, tc, wash - t)
    print(f"day {wash // 24 + 1}: {tc * OUT:5.1f} GBq in the vial")
    tc, t = tc * (1 - OUT), wash
${'```'}

## The list of the day is a scheduling problem
Each patient needs an activity at a time. The eluate decays, the kits last 4 to 8 hours, the camera is booked. Work backwards: activity to draw = wanted × $2^{\Delta t/T}$. A greedy list (longest study first, sensitive kits with fresh eluate) is usually good enough; a mixed-integer solver finds the last 10 %.

## Where the numbers live in DICOM
| Tag | Holds |
| (0054,0016) | Radiopharmaceutical Information Sequence |
| (0018,1074) | Radionuclide Total Dose, in **Bq** |
| (0018,1078) | Radiopharmaceutical Start DateTime |
| (0018,1075) | Radionuclide Half Life, in seconds |
| (0054,0300) | Radionuclide Code Sequence |

Older files hold only a time without a date, (0018,1072). A study that runs past midnight then gives a negative delay. Check for it.

There is also a structured report for the injected dose (Radiopharmaceutical Radiation Dose SR). It is to nuclear medicine what the RDSR is to CT.

## Reactor as a control problem
The lab solves two equations: neutrons and one group of late neutrons, ten times faster than real. In code:
${'```'}python
def step(c, rho, dt, lam=0.08, beta=0.0065):
    """rho: reactivity. Prompt neutrons follow at once, the late ones set the pace."""
    r = rho / beta                      # in dollars, must stay below 1
    n = c / (1 - r)
    return c + lam * (n - c) * dt, n    # late neutrons, power
${'```'}
Above one dollar ($\rho = \beta$) the late neutrons are no longer needed and nothing can follow any more. All control lives below that line. The same thinking, slow states control fast ones, helps with anaesthesia pumps and with cooling an MR magnet.`,
    try: [['Wash the technetium generator twice, the second time at its next peak (within half an hour)', S => { if (S.kind !== 'Tc') return false; const L = String(S.el).split(',').filter(Boolean).map(Number); for (let i = 1; i < L.length; i++) if (Math.abs(L[i] - L[i - 1] - 22.84) < .55) return true; return false; }], ['Choose a contamination that keeps the eluate legal in the US for about 12 hours', (S, v) => S.mode === 'gen' && Math.abs(v.lh - 12) < .6], ['Bring F-18 to a hospital four hours away and still scan at least 10 patients', (S, v) => S.mode === 'cyc' && S.prod === 'F-18' && S.way >= 240 && v.pat >= 10], ['Hold the reactor between 8 and 12 MW for 10 seconds', (S, v) => v.best >= 10], ['Find a batch that must not be injected', (S, v) => S.mode === 'qc' && v.bound < 95]],
  };
})();
