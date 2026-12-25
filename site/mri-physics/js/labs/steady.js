// Many pulses in a row: echoes that nobody asked for, steady states of gradient echoes, and long trains with changing angles.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, pen } = App, { epg, mr, T, id, clamp, TAU } = IL, D = Math.PI / 180, DIM = 'rgba(220,232,243,.72)';
  const VIEW = { head: { n: 'Head', z: 1672, fov: 230, reg: 'head', cy: -1, map: 320, t: ['wm', 'gm', 'csf', 'fat'] }, belly: { n: 'Belly', z: 1106, fov: 380, reg: 'all', cy: 0, map: 420, t: ['liver', 'spleen', 'bart', 'fat'] }, heart: { n: 'Heart', z: 1256, fov: 360, reg: 'all', cy: 0, map: 420, t: ['myo', 'bart', 'fat', 'csf'] } };
  const NAME = { wm: 'White matter', gm: 'Grey matter', csf: 'Water', fat: 'Fat', liver: 'Liver', spleen: 'Spleen', bart: 'Blood', myo: 'Heart muscle' }, COL = { wm: 'var(--c0)', gm: 'var(--c3)', csf: 'var(--c2)', fat: 'var(--c1)', liver: 'var(--c5)', spleen: 'var(--c3)', bart: 'var(--c4)', myo: 'var(--c0)' };
  // what happens to the gradients and the pulse at the end of each repetition
  const FAM = {
    spoiled: { TR: 25, TE: 4, FA: 30, fid: 1, x: 'spoil', y: 'rewind', z: 'spoil', w: 'All that is left across the field is destroyed before the next pulse. Only T1 decides.' },
    rewound: { TR: 25, TE: 8, FA: 40, fid: 1, x: 'open', y: 'rewind', z: 'open', w: 'The phase steps are undone, the rest is left. Fluid with a long T2 stays bright.' },
    reverse: { TR: 25, TE: 8, FA: 45, fid: 0, x: 'open', y: 'rewind', z: 'open', w: 'The echo formed by the next pulse is read instead of the direct signal. Long T2 wins.' },
    balanced: { TR: 4.6, TE: 2.3, FA: 55, fid: 1, x: 'balance', y: 'rewind', z: 'balance', w: 'Every gradient returns to zero, nothing is lost. Strongest signal for its time, bright fluid, dark bands.' },
    dess: { TR: 20, TE: 6, FA: 30, fid: 2, x: 'open', y: 'rewind', z: 'open', w: 'Both signals are read and added: anatomy from one, bright fluid from the other.' },
    ciss: { TR: 7, TE: 3.5, FA: 55, fid: 1, x: 'balance', y: 'rewind', z: 'balance', w: 'Two balanced scans with shifted bands. Each pixel takes the brighter one.' },
  };
  App.station({
    id: 'steady', title: 'Echoes and steady states', nav: 'Echoes and steady states', find: 'stimulated echo Hahn echo extended phase graph coherence pathway steady state free precession SSFP bSSFP TrueFISP FIESTA FISP FLASH SPGR GRASS PSIF DESS CISS spoiling rewinder banding SPACE CUBE VISTA variable flip angle 3D turbo spin echo effective TE Ernst cine',
    lede: 'Two pulses make one echo. Three make five. Repeat a pulse every few milliseconds and all echoes melt into a steady signal that you can steer.',
    state: { mode: 'echo', a1: 90, a2: 60, a3: 60, t2: 30, t3: 104, play: true, rel: false, kind: 'balanced', view: 'head', B0: 1.5, TR: 4.6, TE: 2.3, FA: 55, shim: 20, low: 'seq', n: 80, esp: 4, lev: .28, ramp: true, at: 30 },
    preset(o) { return o.kind && FAM[o.kind] ? { mode: 'fam', TR: FAM[o.kind].TR, TE: FAM[o.kind].TE, FA: FAM[o.kind].FA, ...o } : o; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.05fr "a c" 1fr / minmax(0,1fr) minmax(0,1.06fr)');
      const is = m => S.mode === m, sc = c.scene('a', { eye: [330, -250, 150], at: [0, 0, 0], up: [0, 0, 1], min: 160, max: 1100, fov: 30, hint: 'Spins along a gradient. The yellow arrow is their sum', tick }), film = c.film('a', { cap: 'Picture' }), graph = c.graphic('b', { cap: 'Every path of the magnetisation', paint: paintPaths, onPick: grab }), cb = c.chart('b', { cap: 'Signal by flip angle', onPick: x => { if (is('fam')) S.FA = Math.round(clamp(x, 2, 90)); } }), cc = c.chart('c', { cap: 'Signal' }), seq = c.graphic('c', { cap: 'One repetition', paint: paintSeq });
      // ---------- echo maker ----------
      const P = () => [{ t: 0, a: S.a1, ph: 0 }, { t: S.t2, a: S.a2, ph: Math.PI / 2 }, { t: S.t3, a: S.a3, ph: Math.PI / 2 }], END = () => 2 * S.t3 + 22, T1 = () => S.rel ? 780 : 1e9, T2 = () => S.rel ? 80 : 1e9;
      const names = () => { const a = S.t2, b = S.t3, q = [[2 * a, 'echo of 1 and 2'], [2 * b - 2 * a, 'echo of the echo'], [a + b, 'stimulated echo'], [2 * b - a, 'echo of 2 and 3'], [2 * b, 'echo of 1 and 3']]; return t => { const m = q.map(([u, n]) => [Math.abs(u - t), n]).sort((x, y) => x[0] - y[0])[0]; return m[0] < 1 ? m[1] : ''; }; };
      let G = null, sig = [], t = 0; function solve() { G = epg.paths(P().map(p => ({ ...p, a: p.a || .01 })), END(), T1(), T2()); sig = epg.bloch(P().map(p => ({ ...p, ph: p.ph / D })), END(), { n: 240, spread: .55, dt: .5, T1: T1(), T2: T2() }); }
      const box = v => [74, 34, v.w - 92, v.h - 62];
      function paintPaths(g, w, h) {
        if (!G) return; const [x0, y0, W, H] = box({ w, h }), e = END(), K = S.t3 * 1.12, X = q => x0 + q / e * W, Y = k => y0 + H * (.52 - k / K / 2.3); g.fillStyle = 'rgba(255,225,77,.07)'; g.fillRect(x0, Y(0) - 7, W, 14); pen.line(g, [[x0, Y(0)], [x0 + W, Y(0)]], { color: 'rgba(255,225,77,.55)', width: 1 }); pen.text(g, 'in step', x0 - 8, Y(0), { size: 11.5, align: 'right', base: 'middle', color: DIM }); pen.text(g, 'fanned out', x0 - 8, y0 + 8, { size: 11.5, align: 'right', base: 'middle', color: DIM });
        const top = Math.max(.02, ...G.lines.filter(l => !l.z).map(l => l.amp)); for (const l of G.lines) { const a = clamp(l.amp / top, 0, 1); if (a < .03) continue; pen.line(g, [[X(l.t0), Y(l.k0)], [X(l.t1), Y(l.k1)]], { color: l.z ? `rgba(62,151,234,${.18 + .6 * a})` : `rgba(242,176,30,${.2 + .75 * a})`, width: l.z ? 1.4 : 1 + 2.2 * a, dash: l.z ? [5, 5] : null }); }
        P().forEach((p, i) => { pen.line(g, [[X(p.t), y0], [X(p.t), y0 + H]], { color: '#dd5c86', width: 2 }); pen.text(g, `${i + 1}: ${fmt(p.a)}°`, X(p.t) + 5, y0 + H - 6, { size: 12, color: '#f0b7c9', bold: true }); }); const nm = names(); for (const q of G.echoes) { if (q.t > e || !nm(q.t) || q.amp < .01) continue; g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(X(q.t), Y(0), 2.5 + 5 * Math.sqrt(q.amp), 0, TAU); g.fill(); } pen.line(g, [[X(t), y0 - 4], [X(t), y0 + H + 4]], { color: '#fff', width: 1.2 });
        const it = [['#f2b01e', null, 'across the field'], ['#3e97ea', [5, 5], 'stored along the field']]; let x = x0; for (const [k, d, s] of it) { pen.line(g, [[x, h - 12], [x + 20, h - 12]], { color: k, width: 2, dash: d }); pen.text(g, s, x + 26, h - 12, { size: 11.5, base: 'middle', color: DIM }); x += 136; }
      }
      let drag = 0; function grab(x, y, ph, v) { const [x0, , W] = box(v), q = clamp((x - x0) / W, 0, 1) * END(); if (ph === 'hover') return; if (ph === 'down') drag = Math.abs(q - S.t2) < Math.abs(q - S.t3) ? 2 : 3; if (ph === 'up') { drag = 0; return; } if (drag === 2) S.t2 = Math.round(clamp(q, 10, S.t3 - 10)); else if (drag === 3) S.t3 = Math.round(clamp(q, S.t2 + 10, 140)); }
      // spins on an axis; each turns at a rate given by its place
      const N = 91, L = 236, R = 46, pos = new Float32Array(N * 6), col = new Float32Array(N * 6), idx = []; for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.BufferAttribute(pos, 3)); geo.setAttribute('color', new T3.BufferAttribute(col, 3)); geo.setIndex(idx); const rib = new T3.Mesh(geo, new T3.MeshBasicMaterial({ vertexColors: true, side: T3.DoubleSide, transparent: true, opacity: .42, depthWrite: false })); rib.frustumCulled = false; const eg = new T3.BufferGeometry(), ep = new Float32Array(N * 3); eg.setAttribute('position', new T3.BufferAttribute(ep, 3)); eg.setAttribute('color', new T3.BufferAttribute(new Float32Array(N * 3), 3)); const edge = new T3.Line(eg, new T3.LineBasicMaterial({ vertexColors: true })); edge.frustumCulled = false; const tip = new T3.InstancedMesh(new T3.SphereGeometry(2.5, 10, 8), new T3.MeshBasicMaterial(), N), m4 = new T3.Matrix4(); tip.frustumCulled = false; for (let i = 0; i < N; i++) tip.setColorAt(i, new T3.Color(1, 1, 1));
      const net = Sh.arrow(App.mat('wax', { color: '#ffe14d', emissive: '#8a7710', emissiveIntensity: .7 }), 3.4), Zp = i => (i / (N - 1) - .5) * L; sc.add(rib, edge, tip, net, Sh.line([[0, 0, -L / 2 - 14], [0, 0, L / 2 + 26]], 0x93a9c0, .8), Sh.line([...Array(65)].map((_, i) => [R * 1.12 * Math.cos(i / 64 * TAU), R * 1.12 * Math.sin(i / 64 * TAU), L / 2 + 26]), 0x7fa3c6, .7)); const tg = sc.tag('', () => [0, 0, L / 2 + 74]), c3 = new T3.Color();
      function state(tt) { const q = P(), A = []; for (let i = 0; i < N; i++) { const M = [0, 0, 1], hz = (i / (N - 1) - .5) * 58; let now = 0; for (const p of q) { if (p.t > tt + 1e-9) break; mr.free(M, p.t - now, hz, T1(), T2()); mr.pulse(M, p.a * D, p.ph); now = p.t; } mr.free(M, tt - now, hz, T1(), T2()); A.push(M); } return A; }
      let flash = 0, seen = -1; function tick(tm, dt) {
        if (!is('echo')) return false; const e = END(); if (S.play && !App.still.matches) { const near = G && G.echoes.some(q => Math.abs(q.t - t) < 5 && q.amp > .03 && names()(q.t)); t += dt * (near ? 9 : 21); if (t > e) t = 0; graph.draw(); } const M = state(t); let sx = 0, sy = 0; const X = eg.attributes.color.array;
        for (let i = 0; i < N; i++) { const [x, y, z] = M[i], k = Zp(i), r = Math.hypot(x, y), a = Math.atan2(y, x) / TAU + .5; sx += x; sy += y; c3.setHSL((.1 + a * .55) % 1, .72, .3 + .3 * r); pos.set([0, 0, k, x * R, y * R, k], i * 6); col.set([c3.r * .5, c3.g * .5, c3.b * .5, c3.r, c3.g, c3.b], i * 6); ep.set([x * R, y * R, k], i * 3); X.set([c3.r, c3.g, c3.b], i * 3); m4.makeTranslation(x * R, y * R, k); tip.setMatrixAt(i, m4); tip.setColorAt(i, c3); } geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = eg.attributes.position.needsUpdate = eg.attributes.color.needsUpdate = tip.instanceMatrix.needsUpdate = tip.instanceColor.needsUpdate = true;
        net.to([0, 0, L / 2 + 26], [sx / N * R * 1.12, sy / N * R * 1.12, L / 2 + 26]); const near = P().findIndex(p => Math.abs(p.t - t) < 2.4), ec = G && G.echoes.find(q => Math.abs(q.t - t) < 3 && q.amp > .012 && names()(q.t)); tg.text = near >= 0 ? `Pulse ${near + 1}: ${fmt(P()[near].a)}°` : ec ? names()(ec.t) : ''; tg.hide = !tg.text; if (S.play && Math.abs(t - seen) > 2) { seen = t; drawSig(); } return true;
      }
      function drawSig() { const e = END(), nm = names(), E = G.echoes.filter(q => q.t <= e && nm(q.t) && q.amp > .012), done = new Set(); cc.caption('What the coil hears', S.rel ? 'with relaxation of white matter' : 'without relaxation'); cc.set({ x: { label: 'ms', min: 0, max: e, unit: 'ms', name: 'Time' }, y: { label: 'signal', min: 0, max: 1.05 }, series: [{ name: 'Signal', color: 'var(--wax)', width: 2, area: .12, pts: sig }], marks: [{ x: t, color: 'var(--ink)', fade: true }], points: E.filter(q => { const k = nm(q.t); if (done.has(k)) return false; done.add(k); return true; }).map((q, i) => ({ x: q.t, y: Math.max(.05, (sig[Math.round(q.t / .5)] || [0, 0])[1]), text: nm(q.t).replace('echo of ', '').replace('stimulated echo', 'stimulated').replace('the echo', 'echo again'), color: 'var(--c1)' })), legend: false, hover: false }); }
      // ---------- steady states ----------
      const V = () => VIEW[S.view], rel = k => mr.relax(T[id[k]], S.B0), sigOf = (k, o = {}) => { const q = epg.steady({ kind: S.kind, TR: S.TR, TE: Math.min(S.TE, S.TR * .9), FA: S.FA, ...rel(k), ...o }); return Math.hypot(...q) * T[id[k]].pd; }; let pic = null;
      const go = c.live(async (draft, stale) => { if (!is('fam')) return; const v = V(), k = IL.mrx.ax(v.z, v.fov, 256, 0, v.cy); film.busy(null); const r = await c.run('mrx.gre', { g: k, opts: { region: v.reg }, kind: S.kind, B0: S.B0, TR: S.TR, TE: Math.min(S.TE, S.TR * .9), FA: S.FA, shim: [S.shim, S.shim * .45], fov: v.map, thick: 5, inflow: S.view === 'heart' && S.kind !== 'balanced', noise: .0032 * 1.5 / S.B0, seed: 4 }); if (stale() && draft) return; pic = r; show(); c.touch(); });
      function show() { if (!pic || !is('fam')) return; const top = IL.quantile(pic.img, .996, 3); film.set({ a: pic.img, w: 256, h: 256, mm: V().fov / 256, wc: top / 2, ww: top, key: 'f' + S.kind + S.view + S.B0 }); film.caption(epg.KIND[S.kind].full, `${V().n}, TR ${fmt(S.TR, 1)}, TE ${fmt(Math.min(S.TE, S.TR * .9), 1)} ms, ${fmt(S.FA)}°`); film.corner('bl', 'R'); film.marks([]); }
      function drawFam() {
        const K = V().t; cb.caption('Signal by flip angle', 'click to choose an angle'); cb.set({ x: { label: 'Flip angle (degrees)', min: 0, max: 90, unit: '°', name: 'Flip' }, y: { label: 'signal', min: 0 }, series: K.map(k => ({ name: NAME[k], color: COL[k], width: 2, pts: Array.from({ length: 31 }, (_, i) => [i * 3, i ? sigOf(k, { FA: i * 3 }) : 0]) })), marks: [{ x: S.FA, color: 'var(--wax)' }] });
        if (S.low === 'band') { const per = 1000 / S.TR, bal = S.kind === 'balanced' || S.kind === 'ciss'; cc.caption('Signal where the field is off', bal ? `dark every ${fmt(per)} Hz` : 'this family has no bands'); cc.set({ x: { label: 'Field error (Hz)', min: -1.5 * per, max: 1.5 * per, unit: 'Hz', name: 'Error' }, y: { label: 'signal', min: 0 }, series: K.map(k => ({ name: NAME[k], color: COL[k], width: 2, pts: Array.from({ length: 121 }, (_, i) => { const hz = (i / 60 - 1) * 1.5 * per; return [hz, bal ? sigOf(k, { hz }) : sigOf(k)]; }) })) }); }
        if (S.low === 'start') { const n = Math.min(400, Math.ceil(3000 / S.TR)); cc.caption('The way to the steady state', 'first pulses after rest'); cc.set({ x: { label: 'Seconds', min: 0, max: n * S.TR / 1000, unit: 's', name: 'Time' }, y: { label: 'signal', min: 0 }, series: K.map(k => ({ name: NAME[k], color: COL[k], width: 1.8, pts: epg.approach({ kind: S.kind === 'ciss' ? 'balanced' : S.kind, TR: S.TR, FA: S.FA, ...rel(k), n, half: true }).map((v, i) => [i * S.TR / 1000, v * T[id[k]].pd]) })) }); }
      }
      function paintSeq(g, w, h) {
        const f = FAM[S.kind], L0 = 72, W = w - L0 - 16, top = 34, rh = (h - top - 48) / 5, X = u => L0 + u * W, row = i => top + rh * (i + .5), cl = ['#dd5c86', '#9880ee', '#1fa08f', '#3e97ea', '#ffe14d']; ['Pulse', 'Slice', 'Phase', 'Readout', 'Signal'].forEach((s, i) => { pen.text(g, s, 10, row(i), { size: 12.5, base: 'middle' }); pen.line(g, [[L0, row(i)], [L0 + W, row(i)]], { color: '#3a5877', width: 1 }); });
        const bar = (i, a, b, v, hot) => { const y = row(i); g.fillStyle = hot ? '#ffb02e' : cl[i]; g.globalAlpha = hot ? .95 : .7; g.fillRect(X(a), y - Math.max(0, v) * rh * .42, X(b) - X(a), Math.abs(v) * rh * .42); g.globalAlpha = 1; }, sinc = (u, s) => pen.line(g, Array.from({ length: 41 }, (_, i) => { const q = i / 20 - 1, z = q * 6; return [X(u + q * .045), row(0) - rh * .42 * s * (Math.abs(z) < .01 ? 1 : Math.sin(z) / z)]; }), { color: cl[0], width: 1.8 }); sinc(.06, .8); sinc(.96, S.kind === 'balanced' || S.kind === 'ciss' ? -.8 : .8); bar(1, .015, .105, .55); bar(1, .12, .2, -.38); bar(1, .915, 1, .55); const bal = f.x === 'balance';
        const y = row(2), steps = (a, b, s, hot) => { for (let i = -3; i <= 3; i++) pen.line(g, [[X(a), y], [X(a) + 3, y - s * i / 3 * rh * .4], [X(b) - 3, y - s * i / 3 * rh * .4], [X(b), y]], { color: hot ? '#ffb02e' : cl[2], width: 1 }); }; steps(.13, .23, 1); steps(.76, .86, -1, true); if (f.fid) { bar(3, .13, .25, -.42); bar(3, .3, .66, .34); } if (bal) { bar(3, .72, .84, -.42, true); bar(1, .8, .9, -.38, true); } if (f.x === 'spoil') { bar(1, .74, .9, .95, true); bar(3, .66, .84, .8, true); } if (f.fid !== 1) { bar(3, f.fid ? .7 : .4, f.fid ? .9 : .76, .34); if (f.fid) bar(3, .66, .7, .34); }
        const echo = (m, s, c_, a) => pen.line(g, Array.from({ length: 61 }, (_, i) => { const q = i / 30 - 1; return [X(m + q * a), row(4) - rh * .42 * s * Math.exp(-q * q * 4) * Math.cos(q * 24)]; }), { color: c_, width: 1.5 }); if (f.fid) echo(.48, .85, cl[4], .16); if (f.fid !== 1) echo(f.fid ? .8 : .6, .7, '#7fd0ff', .1); const words = f.w.split(' '), lines = ['']; g.font = '12px "Inter","Segoe UI Variable Text","Segoe UI",sans-serif'; for (const q of words) { const s = lines[lines.length - 1] + (lines[lines.length - 1] ? ' ' : '') + q; if (g.measureText(s).width > w - 24) lines.push(q); else lines[lines.length - 1] = s; } lines.slice(0, 2).forEach((s, i) => pen.text(g, s, 12, h - 27 + i * 16, { size: 12, color: DIM, base: 'middle' }));
      }
      // ---------- long trains ----------
      let tr = null; const angles = () => S.ramp ? epg.design({ n: S.n, esp: S.esp, T1: 940, T2: 100, level: S.lev, drop: 6 }) : new Array(S.n).fill(180), at = () => clamp(Math.round(S.at), 1, S.n);
      const goT = c.live(async (draft, stale) => {
        if (!is('train')) return; const A = angles(), K = {}; for (const k of ['wm', 'gm', 'csf', 'fat']) K[k] = epg.train({ angles: A, esp: S.esp, ...rel(k) }); tr = { A, K }; drawTrain(); if (draft) return; const n = T.length, e = at() - 1, W = new Float32Array(n), F = new Float32Array(n), Fi = new Float32Array(n), memo = new Map(), one = r => { const q = r.T1.toFixed(0) + r.T2.toFixed(1); if (!memo.has(q)) memo.set(q, epg.train({ angles: A.slice(0, e + 1), esp: S.esp, ...r })[e]); return memo.get(q); }; for (const q of T) if (q.pd) { W[q.i] = q.pd * (1 - q.ff) * one(mr.relax(q, S.B0)); F[q.i] = q.pd * q.ff * K.fat[e]; } const r = await App.sim.mrScan(c, { plane: 'ax', at: 1672, fov: 230, cy: -1, region: 'head', seq: { seq: 'SE', TR: 4000, TE: 100, B0: S.B0 }, tab: { W, F, Fi, df: mr.GAMMA * S.B0 * mr.FAT_PPM }, thick: 1.5, noise: .0045, seed: 5 }); if (stale()) return; const top = IL.quantile(r.img, .997, 3); film.set({ a: r.img, w: 256, h: 256, mm: 230 / 256, wc: top / 2, ww: top, key: 'train' }); film.caption(S.ramp ? '3D turbo spin echo, changing angles' : 'Turbo spin echo, 180° pulses', `echo ${at()} fills the centre, ${fmt(at() * S.esp)} ms`); film.corner('bl', 'R'); film.marks([]); c.touch();
      });
      const energy = () => tr ? tr.A.reduce((s, a) => s + a * a, 0) / (S.n * 180 * 180) : 1, same = () => tr ? epg.contrastTE({ angles: tr.A, esp: S.esp, T1: 940, T2: 100 }, at()) : 0;
      function drawTrain() { if (!tr) return; cb.caption('Refocusing angles', S.ramp ? 'chosen so that grey matter stays level' : 'the classic train'); cb.set({ x: { label: 'Echo number', min: 1, max: S.n, name: 'Echo' }, y: { label: 'degrees', min: 0, max: 190 }, series: [{ name: 'Angle', color: 'var(--c4)', width: 2.4, pts: tr.A.map((a, i) => [i + 1, a]) }], marks: [{ x: at(), text: 'centre of k-space', color: 'var(--wax)' }], legend: false }); cc.caption('Height of each echo', 'the picture takes its contrast at the yellow line'); cc.set({ x: { label: 'Echo number', min: 1, max: S.n, name: 'Echo' }, y: { label: 'signal', min: 0, max: 1 }, series: ['csf', 'gm', 'wm', 'fat'].map(k => ({ name: NAME[k], color: COL[k], width: 2, pts: tr.K[k].map((v, i) => [i + 1, v]) })), marks: [{ x: at(), color: 'var(--wax)' }] }); }
      // ---------- controls ----------
      const e_ = () => is('echo'), f_ = () => is('fam'), t_ = () => is('train');
      c.console(ui.group('Look at', ui.seg('mode', null, [['echo', 'Echo maker'], ['fam', 'Steady states'], ['train', 'Long trains']]), ui.toggle('play', 'Running', { when: e_ }), ui.toggle('rel', 'With relaxation', { when: e_ }), ui.seg('B0', 'Field', [[1.5, '1.5 T'], [3, '3 T']], { when: () => !e_() })),
        ui.group('Pulses', ui.slider('a1', 'First angle', 0, 180, 5, { unit: '°', when: e_ }), ui.slider('a2', 'Second angle', 0, 180, 5, { unit: '°', when: e_ }), ui.slider('a3', 'Third angle', 0, 180, 5, { unit: '°', when: e_ }), ui.seg('kind', 'Family', Object.keys(FAM).map(k => [k, epg.KIND[k].name]), { when: f_ }), ui.toggle('ramp', 'Changing angles', { when: t_ }), ui.slider('lev', 'Level to hold', .12, .5, .01, { fmt: v => fmt(100 * v) + ' %', when: () => t_() && S.ramp }), ui.slider('n', 'Echoes in the train', 16, 200, 4, { when: t_ }), ui.slider('esp', 'Between echoes', 2.5, 12, .5, { unit: 'ms', when: t_ }), ui.slider('at', 'Centre of k-space at echo', 1, 200, 1, { when: t_ })),
        ui.group('Timing', ui.slider('t2', 'Second pulse at', 10, 100, 1, { unit: 'ms', when: e_ }), ui.slider('t3', 'Third pulse at', 20, 140, 1, { unit: 'ms', when: e_ }), ui.slider('TR', 'Repetition, TR', 2.5, 60, .1, { unit: 'ms', log: true, when: f_ }), ui.slider('TE', 'Echo, TE', 1, 30, .1, { unit: 'ms', log: true, when: f_ }), ui.slider('FA', 'Flip angle', 2, 90, 1, { unit: '°', when: f_ }), ui.slider('shim', 'Uneven field', 0, 160, 5, { fmt: v => fmt(v) + ' Hz per 10 cm', when: f_ })),
        ui.group('Show', ui.seg('view', 'Body part', Object.entries(VIEW).map(([k, v]) => [k, v.n]), { when: f_ }), ui.seg('low', 'Below', [['seq', 'Diagram'], ['band', 'Field error'], ['start', 'First pulses']], { when: f_ }), ui.read(() => { if (e_()) { const nm = names(), o = new Map(); for (const q of G ? G.echoes : []) { const k = nm(q.t); if (k) o.set(k, [q.t, Math.max(q.amp, (o.get(k) || [0, 0])[1])]); } const L = [...o].filter(q => q[1][1] > .012).sort((a, b) => a[1][0] - b[1][0]); return [['Echoes', L.length + ''], ...L.map(([k, [q, a]]) => [k[0].toUpperCase() + k.slice(1), `${fmt(q)} ms, ${fmt(100 * a)} %`])]; } if (f_()) return [['Weighting', epg.KIND[S.kind].weight], ['Names', epg.KIND[S.kind].vendors], ['Water against fat', fmt(sigOf('csf') / Math.max(1e-6, sigOf('fat')), 1) + ' to 1'], ...(S.kind === 'balanced' || S.kind === 'ciss' ? [['Bands every', fmt(1000 / S.TR) + ' Hz']] : [])]; return [['Energy against 180° pulses', fmt(100 * energy()) + ' %', energy() < .3 ? 'ok' : energy() > .8 ? 'warn' : undefined], ['Echo time on paper', fmt(at() * S.esp) + ' ms'], ['Looks like a spin echo with', fmt(same()) + ' ms'], ['Length of the train', fmt(S.n * S.esp) + ' ms']]; })));
      const vis = (L, v) => L.forEach(q => { q.el.style.display = q === v ? '' : 'none'; });
      return {
        update(d) {
          if (d.has('kind') && !d.first) { const f = FAM[S.kind]; S.TR = f.TR; S.TE = f.TE; S.FA = f.FA; } if (S.t3 < S.t2 + 10) { if (d.has('t2')) S.t3 = Math.min(140, S.t2 + 10); else S.t2 = S.t3 - 10; } if (S.at > S.n) S.at = S.n;
          vis([sc, film], e_() ? sc : film); vis([graph, cb], e_() ? graph : cb); vis([cc, seq], f_() && S.low === 'seq' ? seq : cc);
          if (e_()) { if (!S.play || App.still.matches) t = S.t3 + S.t2; solve(); graph.redraw(); drawSig(); sc.invalidate(); } if (f_()) { drawFam(); seq.redraw(); if (d.first || ['mode', 'kind', 'view', 'B0', 'TR', 'TE', 'FA', 'shim'].some(k => d.has(k))) go(); } if (t_()) goT();
        },
        values: () => { const nm = names(), st = e_() && G ? G.echoes.filter(q => nm(q.t) === 'stimulated echo').reduce((m, q) => Math.max(m, q.amp), 0) : 0; return { ste: st, en: energy(), enp: fmt(100 * energy()) + ' %', same: fmt(same()) + ' ms', per: fmt(1000 / S.TR) + ' Hz', ernst: fmt(Math.acos(Math.exp(-S.TR / 1000 * 1)) / D) + '°', wf: sigOf('csf') / Math.max(1e-6, sigOf('fat')) }; },
        close() { geo.dispose(); eg.dispose(); },
      };
    },
  });
  const R_ = String.raw;
  App.text.steady = {
    read: R_`
## Why care about extra echoes
Every sequence with many pulses makes more echoes than you ordered. They are used on purpose, or they spoil the picture. [[Three pulses|mode=echo;a1=90;a2=60;a3=60]] give up to five echoes. The most useful one is the **stimulated echo**: its magnetisation waited along the field between pulses 2 and 3, where it fades with the slow T1 and not with T2.

Where you meet it: spectroscopy (STEAM), diffusion with long waiting times, heart tagging, and every turbo spin echo.

## The gradient echo families
| Family | Siemens / GE / Philips | Looks like | Used for |
| [[Spoiled\|kind=spoiled;view=head]] | FLASH / SPGR / T1-FFE | T1 | Dynamic liver and breast, angiography, 3D brain |
| [[Rewound\|kind=rewound;view=head]] | FISP / GRASS / FFE | T2* and T1, fluid bright | Joints, angiography, spine |
| [[Reverse echo\|kind=reverse;view=head]] | PSIF / SSFP / T2-FFE | T2 | Seldom now; diffusion of nerves |
| [[Balanced\|kind=balanced;view=heart]] | TrueFISP / FIESTA / bFFE | T2 divided by T1: fluid and fat bright | Moving heart, fetus, bowel, vessels without contrast |
| [[Two echoes\|kind=dess;view=head]] | DESS / MENSA | Fluid very bright | Cartilage |
| [[Without bands\|kind=ciss;view=head]] | CISS / FIESTA-C | Fluid against nerves | Inner ear, cranial nerves |

! Bright blood and bright fluid with a TR below 6 ms: think balanced.

## The dark bands
Balanced sequences need the field to be right within a few parts per million. [[Uneven field|kind=balanced;view=belly;shim=120;low=band]]: black lines cross the picture.
= Distance between two bands | per
Remedies: [[shorter TR|kind=balanced;view=belly;TR=3;shim=120;low=band]], better shim, two scans with shifted bands.

The thin black line round organs that lie in fat is something else: water and fat share a pixel there and cancel each other.

## Long trains
[[Changing angles|mode=train;ramp=true]] let one pulse be followed by a hundred echoes, enough for thin 3D slices that you can turn in any direction (SPACE, CUBE, VISTA). The energy is a fraction of that of [[180° pulses|mode=train;ramp=false]], which matters at 3 T.
> The echo time on such a scan is not what you think. Part of the signal waited along the field, so 300 ms on paper can look like 100 ms.`,
    physics: R_`
## Every pulse splits the magnetisation in three
A pulse of angle $\alpha$ meets spins that are fanned out:
| Part | Share | What happens |
| goes on | $\cos^2(\alpha/2)$ | fans out further |
| turned over | $\sin^2(\alpha/2)$ | runs back and will make an echo |
| stored | the rest, as a ripple of height $\sin\alpha$ | waits along the field |

Drawn against time this gives a tree of paths, the {{phase graph}}. Whenever a path crosses the line "in step", there is an echo. After the pulse number $n$ up to $(3^{n-1}-1)/2$ echoes follow: one after the second, four after the third, thirteen after the fourth.

## Three pulses
$$ \text{spin echo of 1 and 2} = \sin\alpha_1 \sin^2\tfrac{\alpha_2}{2} \qquad \text{stimulated echo} = \tfrac{1}{2} \sin\alpha_1 \sin\alpha_2 \sin\alpha_3 $$
[[Three pulses of 90°|mode=echo;a1=90;a2=90;a3=90]] make the strongest stimulated echo: half of everything. Imperfect 180° pulses make it too, which is why the second echo of a multi-echo scan is often brighter than the first.

## Spoiled
$$ S = M_0 \sin\alpha \, \frac{1 - E_1}{1 - E_1\cos\alpha}\, e^{-TE/T_2^*} \qquad E_1 = e^{-TR/T_1} \qquad \cos\alpha_{Ernst} = E_1 $$
Gradients alone do not destroy the old signal, because its echoes come back. The phase of the pulse is changed in growing steps (117° is a common choice, 50° another).

## Balanced
$$ S \approx \frac{M_0}{2} \sqrt{\frac{T_2}{T_1}} \qquad \text{at} \quad \cos\alpha = \frac{T_1/T_2 - 1}{T_1/T_2 + 1} $$
Half of all magnetisation at every readout, for tissue with $T_1 = T_2$. No other fast sequence comes close. The price: if a spin turns by 180° between two pulses, its signal vanishes. That happens every $1/TR$.
= At your TR | per

## Trains
If all pulses were 180°, echo $n$ would fall with $e^{-n\,ESP/T_2}$. With smaller angles part of the magnetisation is stored and decays with $T_1$. The angles are found one by one: after each echo, search the angle that puts the next one on the wanted level.
= Energy against 180° pulses | enp
= Looks like a spin echo with | same`,
    build: R_`
## A phase graph in thirty lines
The whole idea fits into three arrays: states that fan out, states that run back, states that wait.
${'```'}python
import numpy as np

def rf(a, ph):
    """Mixing matrix of a pulse with angle a and phase ph (radians) for (F+, F-, Z)."""
    c, s, e = np.cos(a / 2) ** 2, np.sin(a / 2) ** 2, np.exp(1j * ph)
    return np.array([[c, e**2 * s, -1j * e * np.sin(a)],
                     [np.conj(e)**2 * s, c, 1j * np.conj(e) * np.sin(a)],
                     [-0.5j * np.conj(e) * np.sin(a), 0.5j * e * np.sin(a), np.cos(a)]])

def spoiled(alpha, tr, t1, t2, n=300, step=117.0, K=60):
    """Signal after every pulse of an RF-spoiled gradient echo."""
    Q = np.zeros((3, K), complex); Q[2, 0] = 1
    E1, E2, ph, inc, out = np.exp(-tr / t1), np.exp(-tr / t2), 0.0, 0.0, []
    for _ in range(n):
        inc += np.deg2rad(step); ph += inc
        Q = rf(np.deg2rad(alpha), ph) @ Q
        out.append(abs(Q[0, 0]))
        Q[:2] *= E2; Q[2] *= E1; Q[2, 0] += 1 - E1        # relaxation
        Q[0, 1:] = Q[0, :-1].copy()                        # the gradient fans out one more turn
        Q[1, :-1] = Q[1, 1:].copy(); Q[1, -1] = 0
        Q[0, 0] = np.conj(Q[1, 0])
    return np.array(out)

e1 = np.exp(-25 / 900); a = np.deg2rad(30)
print(spoiled(30, 25, 900, 80)[-24:].mean(), np.sin(a) * (1 - e1) / (1 - np.cos(a) * e1))   # nearly equal
${'```'}

## Which family is this file?
| Tag | Read it as |
| (0018,0020) ScanningSequence | SE, IR, GR, EP |
| (0018,0021) SequenceVariant | SP = spoiled, SS = steady state, TRSS = time reversed (reverse echo), SK = segmented k-space, MP = prepared, OSP = oversampled |
| (0018,0024) SequenceName | Vendor's own name, for example ${'`*tfi2d1`'} for balanced or ${'`*fl3d1`'} for spoiled |

${'```'}python
import re

def family(ds):
    v = set(np.atleast_1d(ds.get("SequenceVariant", "")).tolist())
    n = str(ds.get("SequenceName", "")).lower()
    if re.search(r"tfi|fiesta|bffe", n) or ("SS" in v and "SP" not in v and float(ds.RepetitionTime) < 7):
        return "balanced"
    if "TRSS" in v: return "reverse echo"
    if "SP" in v:   return "spoiled"
    return "rewound" if "SS" in v else "other"
${'```'}
Names differ between vendors and software versions. For sorting large archives, combine such rules with TR, TE and flip angle, and check a random sample by eye.

## Fingerprinting
If you know the physics this well, you can turn it round. Play a train with angles that change all the time, so that every tissue sings its own melody. Compute the melody for thousands of pairs of T1 and T2 with code like the one above, and look up each pixel in this dictionary: **MR fingerprinting** gives T1 and T2 maps from one scan.`,
    try: [['Make the strongest possible stimulated echo', (S, v) => S.mode === 'echo' && v.ste > .48], ['Bring black bands into the belly, then push them out with a shorter TR', S => S.mode === 'fam' && S.kind === 'balanced' && S.view === 'belly' && S.TR <= 3.2 && S.shim >= 80], ['Choose the sequence for the nerves of the inner ear', S => S.mode === 'fam' && S.kind === 'ciss'], ['Build a train of at least 100 echoes with less than a fifth of the energy of 180° pulses', (S, v) => S.mode === 'train' && S.n >= 100 && v.en < .2], ['Compare the first pulses of a balanced sequence with its steady state', S => S.mode === 'fam' && S.kind === 'balanced' && S.low === 'start']],
  };
})();
