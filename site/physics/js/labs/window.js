// The energy window: throw away photons that changed direction, because they have lost energy.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, fmt, sig } = App, { nuc: N, nuclab: Q, clamp, TAU } = IL, { P2 } = Kit, TOP = -123, THICK = 22, BALL = 4 / 3 * Math.PI * 1.6 ** 3, WARM = 1 - 12 * BALL / (34 * 34 * THICK + 12 * BALL);   // the ball holds 12 times as much per ml as the tank
  const lines = (k, min = 50) => [...IL.NUC[k].g.map(l => [l[0], l[1]]), ...(IL.NUC[k].x || []).map(l => [l[1], l[2]])].filter(l => l[0] > min && l[0] < 740 && l[1] > .001);
  // each study: tracer A is the one we want to see, B (if any) is the other one in the body
  const ISO = {
    'Tc-99m': { t: '⁹⁹ᵐTc', a: 'Tc-99m', pk: [140.5], max: 200 }, 'I-123': { t: '¹²³I', a: 'I-123', pk: [159], max: 220 }, 'In-111': { t: '¹¹¹In', a: 'In-111', pk: [171.3, 245.4], max: 300 }, 'Tl-201': { t: '²⁰¹Tl', a: 'Tl-201', pk: [71], max: 200 }, 'I-131': { t: '¹³¹I', a: 'I-131', pk: [364.5], max: 420 },
    mix: { t: '²⁰¹Tl + ⁹⁹ᵐTc', a: 'Tl-201', b: 'Tc-99m', act: 4, pk: [71], max: 200 },
  };
  const around = (e, pc) => [Math.round(e * (1 - pc / 200) * 2) / 2, Math.round(e * (1 + pc / 200) * 2) / 2];
  App.WINDOW = { ISO, around };
  App.station({
    id: 'window', title: 'The energy window', find: 'photopeak pulse height analyser scatter rejection Compton energy resolution CZT sodium iodide dual isotope downscatter thallium indium triple energy window iodine escape peak multichannel',
    lede: 'A photon that bounced comes from the wrong place, and it lost energy on the way. Measure every energy, keep only the peak, and most of the fog is gone.',
    state: { iso: 'Tc-99m', cry: 'NaI', depth: 8, lo: 126.5, hi: 154.5, two: false, tew: false, play: true },
    preset(o, S) { const k = o.iso && ISO[o.iso]; if (!k) return o; const [lo, hi] = around(k.pk[0], 20); return { lo, hi, two: k.pk.length > 1, ...o }; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.18fr "c c" 1fr / minmax(0,1.12fr) minmax(0,1fr)');
      const K = () => ISO[S.iso], R = {}, resp = () => R[S.cry] || (R[S.cry] = Q.response(Q.CRYSTALS[S.cry])), pct = () => 200 * (S.hi - S.lo) / (S.hi + S.lo), second = () => K().pk[1] && S.two ? around(K().pk[1], pct()) : null;
      const HEAD = ['collimator', 'window', 'crystal', 'glass', 'pmts', 'pmt2'], yb = () => TOP - S.depth * 10;
      const extra = k => {
        k.part('lab.tank', { sys: 'lab', cut: false, shell: true, pin: [150, TOP - 60, 170], look: [.3, .2, 1] }, p => { p.obj(App.shape.mesh(new T3.BoxGeometry(340, THICK * 10, 340), App.ghost('#8fc4ea', { base: .045, rim: .16, pow: 1.4 }), [0, TOP - THICK * 5, 0])); });
        k.part('lab.ball', { sys: 'lab', cut: false, pin: [0, yb(), 16], look: [.3, .2, 1] }, p => { p.ball('glow#ffd35a', 16, [K().b ? -45 : 0, yb(), 0]); if (K().b) p.ball('glow#7fb8ff', 16, [45, yb(), 0]); });
      };
      const sc = c.machine('a', { parts: { gchead: { only: HEAD, solid: ['collimator'] } }, extra, floor: null, cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 260 }, set: { cut: 'half' }, ao: .014, light: [-.5, 1.1, 1], view: { dir: [.3, .16, 1], fill: .94, list: ['gchead.collimator', 'gchead.pmts', 'lab.tank'] }, names: ['gchead.collimator', 'gchead.crystal', 'gchead.pmts', 'lab.ball'], hint: 'Colour is energy: yellow is unchanged, red has bounced', tick,
        info: { 'lab.tank': { n: 'Body', w: 'Water, 22 cm deep. All of it is a little radioactive, as in a patient. The hot spot holds 12 times as much per millilitre.' }, 'lab.ball': () => ({ n: K().b ? 'Thallium (yellow), technetium (blue)' : 'Hot spot', w: 'A ball 3.2 cm wide that has taken up the tracer.' }) } });
      const film = c.film('b', { cap: 'Picture from this window', window: false, fmt: () => '' }), ch = c.chart('c', { cap: 'Pulse heights', onPick: drag });

      // ---------- photons that the camera sees, one by one ----------
      const NT = 60, pos = new Float32Array(NT * 9 * 6).fill(0), col = new Float32Array(NT * 9 * 6), geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.BufferAttribute(pos, 3)); geo.setAttribute('color', new T3.BufferAttribute(col, 3)); const rays = new T3.LineSegments(geo, new T3.LineBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: T3.AdditiveBlending })); rays.frustumCulled = false; rays.renderOrder = 9; const flash = new T3.InstancedMesh(new T3.SphereGeometry(1, 16, 12), App.beam('#ffffff', 1, { depthTest: false }), 30), fl = Array.from({ length: 30 }, () => ({ k: 0 })), M4 = new T3.Matrix4(), CC = new T3.Color(); flash.frustumCulled = false; flash.renderOrder = 10; const g3 = new T3.Group(); g3.add(rays, flash); sc.add(g3);
      const live = [], rnd = IL.rng(5), gs = IL.gaussian(rnd), mu = E => IL.muRho('water', E) / 10, tally = { ok: 0, no: 0 }; let clock = 0, seen = [];
      const tint = (E, E0) => { const u = clamp((E / E0 - .55) / .45, 0, 1); return [1, .22 + .62 * u, .12 + .16 * u * u]; };
      /** One detected photon, chosen as often as the camera would see it. */
      function photon() {
        for (let t = 0; t < 900; t++) {
          const useB = K().b && rnd() < .7, L = lines(useB ? K().b : K().a), sum = L.reduce((s, l) => s + l[1], 0); let u = rnd() * sum, li = 0; while (li < L.length - 1 && u > L[li][1]) u -= L[li++][1]; let E = L[li][0]; const E0 = E, warm = rnd() < .6; let p = warm ? [(rnd() - .5) * 330, TOP - rnd() * THICK * 10, (rnd() - .5) * 60] : [(K().b ? useB ? 45 : -45 : 0) + gs() * 7, yb() + gs() * 7, gs() * 5]; const path = [[...p, E]], c0 = 2 * rnd() - 1, f = rnd() < .5 ? 0 : Math.PI, s0 = Math.sqrt(1 - c0 * c0); let d = [s0 * Math.cos(f), c0, s0 * .18 * gs()];
          for (let k = 0; k < 5; k++) { const up = N.compton(E, d[1]), dep = TOP - p[1], w = (k ? N.kn(E, d[1]) / N.knSum(E) * 4 * Math.PI : 1) * Math.exp(-mu(k ? up : E) * dep) * 1.5; if ((k ? up : E) > 25 && rnd() < w) { const e = k ? up : E; path.push([p[0], 5.5, p[2], e]); return { path, E: e, E0, b: useB }; } const st = -Math.log(1 - rnd()) / mu(E), q = [p[0] + d[0] * st, p[1] + d[1] * st, p[2] + d[2] * st]; if (q[1] > TOP || q[1] < TOP - THICK * 10 || Math.abs(q[0]) > 168 || Math.abs(q[2]) > 150) break; const ct = N.turnBy(E, rnd), a = Math.atan2(d[0], d[1]) + (rnd() < .5 ? -1 : 1) * Math.acos(ct); E = N.compton(E, ct); d = [Math.sin(a), Math.cos(a), d[2] * .5]; p = q; path.push([...p, E]); if (E < 26) break; }
        }
        return null;
      }
      const inside = m => m >= S.lo && m <= S.hi || second() && m >= second()[0] && m <= second()[1];
      function tick(t, dt) {
        if (!S.play || App.still.matches) return 0; clock += dt * 5; while (clock > 1) { clock--; const q = live.length < 22 && photon(); if (q) { let L = 0; q.at = [0]; for (let i = 1; i < q.path.length; i++) { L += Math.hypot(q.path[i][0] - q.path[i - 1][0], q.path[i][1] - q.path[i - 1][1], q.path[i][2] - q.path[i - 1][2]); q.at.push(L); } q.L = L; q.s = 0; q.fade = 1; live.push(q); } } clock = Math.min(1, clock); const v = 300 * dt; let n = 0;
        const seg = (a, b, k, c0) => { for (let i = 0; i < 3; i++) { pos[n * 6 + i] = a[i]; pos[n * 6 + 3 + i] = b[i]; col[n * 6 + i] = c0[i] * k; col[n * 6 + 3 + i] = c0[i] * k; } n++; };
        for (let i = live.length - 1; i >= 0; i--) { const q = live[i]; q.s += v; if (q.s >= q.L && !q.done) { q.done = true; const cr = Q.CRYSTALS[S.cry], full = rnd() < N.peakShare(cr.m, q.E), m = full ? q.E + gs() * N.fwhmE(q.E, cr.res) / 2.355 : q.E * rnd() * .5; q.ok = inside(m); tally[q.ok ? 'ok' : 'no']++; seen.push([m, q.ok]); if (seen.length > 14) seen.shift(); const f = fl.reduce((a, b) => b.k < a.k ? b : a); f.k = 1; f.p = q.path[q.path.length - 1]; f.c = q.ok ? [.35, 1, .5] : [1, .25, .2]; } if (q.done) q.fade -= dt * (q.ok ? .8 : 1.4); if (q.fade <= 0) { live.splice(i, 1); continue; }
          for (let j = 1; j < q.path.length && n < NT * 9; j++) { if (q.at[j - 1] > q.s) break; const u = clamp((q.s - q.at[j - 1]) / Math.max(1e-6, q.at[j] - q.at[j - 1]), 0, 1), A = q.path[j - 1], B = q.path[j], P = [0, 1, 2].map(k => A[k] + (B[k] - A[k]) * u), c0 = q.b ? [.45, .7, 1] : tint(j === q.path.length - 1 ? q.E : A[3], q.E0); seg(A, P, q.fade * (q.done && !q.ok ? .5 : .95), c0); } }
        geo.setDrawRange(0, n * 2); geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; fl.forEach((f, i) => { f.k = Math.max(0, f.k - dt * 1.6); const r = f.k ? 5 + 9 * (1 - f.k) : 1e-4; M4.makeScale(r, r, r); if (f.p) M4.setPosition(f.p[0], f.p[1], f.p[2]); flash.setMatrixAt(i, M4); flash.setColorAt(i, f.k ? CC.setRGB(f.c[0] * f.k, f.c[1] * f.k, f.c[2] * f.k) : CC.setRGB(0, 0, 0)); }); flash.instanceMatrix.needsUpdate = flash.instanceColor.needsUpdate = true; return 1;
      }

      // ---------- the same with many photons: place and energy of each ----------
      let cu = null, spec = null, stat = null;
      const go = c.live(async (draft, stale) => {
        const k = K(), of = S.iso, z = S.depth, src = [{ lines: lines(k.a), act: 1, x: k.b ? -4.5 : 0, y: 0, z, r: 1.6, warm: WARM }]; if (k.b) src.push({ lines: lines(k.b), act: k.act, x: 4.5, y: 0, z, r: 1.6, warm: WARM }); let sum = null, m = 0;
        for (let b = 0; b < (draft ? 1 : 4); b++) { const all = await Promise.all([0, 1, 2].map(i => c.run('nuclab.cube', { src, thick: THICK, n: draft ? 7000 : 30000, nE: Math.ceil((Math.max(...src.flatMap(q => q.lines.map(l => l[0]))) + 6) / 3), seed: 1 + i + b * 3 + (draft ? 50 : 0) }, { pri: 1 }))); if (stale()) return; for (const q of all) { if (!sum) sum = q; else sum.part.forEach((a, i) => { const s = q.part[i]; for (let p = 0; p < a.length; p++) a[p] += s[p]; }); m++; } cu = sum; cu.k = 1 / m; cu.of = of; spec = null; picture(); chart(); c.touch(); }
      });
      function picture() {
        if (!cu || cu.of !== S.iso) return; const r = resp(), n = cu.N, two = second(), acc = Q.accept(r, S.lo, S.hi), sig2 = N.sysRes(N.COL[S.iso === 'I-131' ? 'HE' : S.iso === 'In-111' ? 'ME' : 'LEHR'], K().pk[0], S.depth * 10 + 10) / 2.355 / 6; if (two) Q.accept(r, two[0], two[1]).forEach((v, i) => { acc[i] += v; });
        const all = Q.accept(r, 0, r.nQ), P = Q.through(cu, 0, acc), Sc = Q.through(cu, 1, acc), P2_ = K().b ? Q.through(cu, 2, acc) : null, S2 = K().b ? Q.through(cu, 3, acc) : null, tot = a => a ? a.reduce((s, v) => s + v, 0) : 0, im = new Float32Array(n * n); for (let i = 0; i < im.length; i++) im[i] = P[i] + Sc[i] + (P2_ ? P2_[i] + S2[i] : 0);
        const sum = tot(im), before = tot(im); let est = 0; if (S.tew) { const w = 3, a = Q.accept(r, S.lo - w, S.lo), b = Q.accept(r, S.hi, S.hi + w), W = S.hi - S.lo; for (let j = 0; j < cu.part.length; j++) { const A = Q.through(cu, j, a), B = Q.through(cu, j, b); for (let i = 0; i < im.length; i++) { const e = (A[i] / w + B[i] / w) * W / 2; im[i] -= e; est += e; } } }
        const bl = IL.blur2(im, n, n, sig2), at = (x, y, rr) => { let s = 0, m = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (Math.hypot((i - n / 2 + .5) * .6 - x, (j - n / 2 + .5) * .6 - y) < rr) { s += bl[j * n + i]; m++; } return s / m; }, bg = (at(0, 11, 2.2) + at(0, -11, 2.2)) / 2, hot = at(K().b ? -4.5 : 0, 0, .8); const wrong = K().b ? at(4.5, 0, .8) : 0;
        // counting noise as in half a million counts
        const g = IL.rng(9), G = IL.gaussian(g), kk = 5e5 / Math.max(1e-12, before), a = Float32Array.from(IL.blur2(Float32Array.from(im, v => { const m = Math.max(0, v) * kk; return m + G() * Math.sqrt(Math.max(1, m + (S.tew ? 4 : 0))); }), n, n, Math.max(.6, sig2))), hi = hot * kk;
        const mx = Math.max(...a); film.set({ a, w: n, h: n, mm: 6, wc: mx * .5, ww: mx, map: 'hot', key: 'win', win: false }); film.marks(K().b ? [{ ring: [n / 2 - 7.5, n / 2 - .5, 3.4, 3.4], exact: true, thin: true, text: 'thallium', at: [n / 2 - 14, n / 2 - 9] }, { ring: [n / 2 + 7.5, n / 2 - .5, 3.4, 3.4], exact: true, thin: true, text: 'technetium', at: [n / 2 + 4, n / 2 + 10], color: '#8fc0ff' }] : [{ ring: [n / 2 - .5, n / 2 - .5, 3.6, 3.6], exact: true, thin: true, text: 'true size' }]); film.corner('bl', '34 × 34 cm').corner('tr', S.tew ? 'scatter taken away' : '');
        stat = { sc: tot(Sc) / Math.max(1e-12, tot(P) + tot(Sc)), left: S.tew ? (tot(Sc) - est) / Math.max(1e-12, sum - est) : null, keep: tot(P) / Math.max(1e-12, tot(Q.through(cu, 0, Q.accept(r, K().pk[0] * .8, r.nQ)))), con: (hot - bg) / Math.max(1e-12, bg), other: K().b ? (tot(P2_) + tot(S2)) / sum : 0, ghost: K().b ? (wrong - bg) / Math.max(1e-12, hot - bg) : 0 };
        film.caption('Picture from this window', `${fmt(S.lo, 1)} to ${fmt(S.hi, 1)} keV${two ? ' and the second peak' : ''}`);
      }
      function chart() {
        if (!cu || cu.of !== S.iso) return; const r = resp(), key = S.cry; if (!spec || spec.key !== key || spec.cu !== cu || spec.k !== cu.k) spec = { key, cu, k: cu.k, h: cu.part.map((_, i) => Q.heights(cu, i, r)) }; const top = K().max, H = spec.h, smooth = a => { const o = []; for (let e = 20; e <= top; e += 1) o.push([e, (a[e - 1] + 2 * a[e] + a[e + 1]) / 4]); return o; }, add = (...L) => L[0].map((_, i) => L.reduce((s, a) => s + a[i], 0)); let m = 0; const all = add(...H); for (let e = 40; e < top; e++) m = Math.max(m, all[e]); const nz = a => smooth(a).map(([x, y]) => [x, 100 * y / m]);
        const ser = K().b ? [{ name: 'All counts', color: 'var(--ink)', width: 1.4, pts: nz(all) }, { name: 'Thallium', color: 'var(--wax)', area: .2, pts: nz(add(H[0], H[1])) }, { name: 'Technetium', color: 'var(--c0)', area: .22, pts: nz(add(H[2], H[3])) }] : [{ name: 'All counts', color: 'var(--ink)', width: 1.4, pts: nz(all) }, { name: 'Straight from the tracer', color: 'var(--c5)', area: .3, pts: nz(H[0]) }, { name: 'Bounced in the body', color: 'var(--c1)', area: .24, pts: nz(H[1]) }];
        const two = second(), marks = [{ x: S.lo, x2: S.hi, text: `${fmt(pct())} % window` }, ...(two ? [{ x: two[0], x2: two[1], text: 'second window' }] : []), ...(S.tew ? [{ x: S.lo - 3, x2: S.lo, color: 'var(--c4)' }, { x: S.hi, x2: S.hi + 3, color: 'var(--c4)' }] : [])]; const w = K().pk.map(e => ({ x: e, text: fmt(e, 1) + ' keV', row: 1, fade: true })); ch.caption('Pulse heights', 'drag an edge of the window, or its middle'); ch.set({ x: { label: 'Energy measured by the crystal (keV)', min: 20, max: top, unit: 'keV', name: 'Energy', fmt: v => fmt(v) }, y: { label: 'Counts (% of the highest)', min: 0, max: 108 }, series: ser, marks: [...marks, ...w] });
      }
      let hold = null; function drag(x, y, ph) { if (ph === 'down') { const w = S.hi - S.lo; hold = x < S.lo + w * .25 ? 'lo' : x > S.hi - w * .25 ? 'hi' : [x, S.lo, S.hi]; } if (!hold) return; const top = K().max, r = v => Math.round(v * 2) / 2; if (hold === 'lo') S.lo = r(clamp(x, 25, S.hi - 3)); else if (hold === 'hi') S.hi = r(clamp(x, S.lo + 3, top)); else { const d = clamp(x - hold[0], 25 - hold[1], top - hold[2]); S.lo = r(hold[1] + d); S.hi = r(hold[2] + d); } if (ph === 'up') hold = null; }
      const wide = p => () => { const e = K().pk[0], [a, b] = around(e, p); S.lo = a; S.hi = b; };
      c.console(ui.group('Tracer in the body', ui.seg('iso', null, Object.entries(ISO).map(([k, v]) => [k, v.t])), ui.slider('depth', 'Depth of the hot spot', 2, 20, .5, { unit: 'cm' })), ui.group('Crystal', ui.seg('cry', null, [['NaI', 'NaI, 9.5 mm'], ['thick', 'NaI, 16 mm'], ['LaBr3', 'LaBr₃'], ['CZT', 'CZT']])),
        ui.group('Window', ui.slider('lo', 'Lower edge', 25, 400, .5, { unit: 'keV', dec: 1 }), ui.slider('hi', 'Upper edge', 30, 420, .5, { unit: 'keV', dec: 1 }), ui.row(ui.button('20 %', wide(20), { small: true }), ui.button('15 %', wide(15), { small: true }), ui.button('10 %', wide(10), { small: true })), ui.toggle('two', 'Use the second peak too', { when: () => !!K().pk[1] }), ui.toggle('tew', 'Subtract scatter (side windows)'), ui.toggle('play', 'Photons')),
        ui.group('Readings', ui.read(() => { const e = K().pk[0], a = S.lo < e ? N.angleAt(e, S.lo) : 0; return [['Window', `${fmt(S.lo, 1)}–${fmt(S.hi, 1)} keV`], ['Widest turn let in', a >= 179 ? 'any' : fmt(a) + '°'], ['Bounced photons in it', stat ? fmt(100 * stat.sc) + ' %' : '…', stat && stat.sc < .3 ? 'ok' : 'warn'], ...(stat && stat.left !== null ? [['Left after subtraction', fmt(100 * stat.left) + ' %']] : []), ['Good photons kept', stat ? fmt(100 * Math.min(1, stat.keep)) + ' %' : '…', stat && stat.keep > .6 ? 'ok' : 'warn'], ['Hot spot above background', stat ? fmt(100 * stat.con) + ' %' : '…'], ...(K().b ? [['Counts from technetium', stat ? fmt(100 * stat.other) + ' %' : '…', 'warn']] : [])]; })));
      return {
        update(d) { if (d.has('iso') && !d.first) { const [a, b] = around(K().pk[0], 20); S.lo = a; S.hi = b; S.two = !!K().pk[1]; } if (S.hi < S.lo + 3) S.hi = S.lo + 3; if (sc.ok && !d.first && (d.has('iso') || d.has('depth'))) { sc.again('lab', ['tank', 'ball']); sc.fresh(); live.length = 0; } if (d.first || d.has('iso') || d.has('depth')) go(); else { picture(); chart(); } },
        values: () => ({ turn: fmt(S.lo < K().pk[0] ? N.angleAt(K().pk[0], S.lo) : 0) + '°', sc: stat ? fmt(100 * stat.sc) + ' %' : '…', s: stat ? stat.sc : 1, k: stat ? stat.keep : 0, other: stat ? stat.other : 0, pc: pct(), fw: fmt(N.fwhmE(K().pk[0], Q.CRYSTALS[S.cry].res), 1) + ' keV' }),
      };
    },
  });
  const R = String.raw;
  App.text.window = {
    read: R`
## Why energy tells you about direction
In the body a photon of 140 keV has a good chance to bounce off an electron ({{Compton scatter}}). It flies on in a new direction, and it has less energy. If the camera counts it, the software puts it where it never came from. The whole picture gets a veil.

The crystal measures the energy of every photon. A **window** says which energies count. The rest is thrown away.

## The windows you will meet
| Tracer | Peak | Window |
| [[Technetium-99m\|iso=Tc-99m]] | 140 keV | 20 % or 15 %: about 126 to 154 keV |
| [[Iodine-123\|iso=I-123]] | 159 keV | 20 % or 15 % |
| [[Indium-111\|iso=In-111]] | 171 and 245 keV | Two windows, added together |
| [[Thallium-201\|iso=Tl-201]] | 71 keV (mercury X-rays) and 167 keV | 30 % on the low peak |
| [[Iodine-131\|iso=I-131]] | 364 keV | 20 % |

! A 20 % window still lets in photons that turned by up to about 53°. They lost only 14 keV, and the crystal cannot tell. Even with a perfect window, a quarter to a third of a clinical picture is scatter.

## What to look for
- **Large patients** scatter more and stop more. The picture gets both paler and foggier. Move [[the hot spot deeper|depth=16]].
- **Window beside the peak.** If it sits [[too low|iso=Tc-99m;lo=112;hi=138]], it takes scatter and drops good photons. The picture looks soft. Each tube can also show up as a spot, because its peak lies at a slightly different place. See [[faults|@nmfaults]].
- **Wrong tracer selected.** The window for cobalt-57 (122 keV) left on after the morning test gives a dull, noisy picture of technetium.

## Two tracers at once
In a [[stress and rest study with thallium and technetium|iso=mix]] the bounced technetium photons fall right into the thallium window. Technetium shines in the thallium picture. The rule: **take the picture of the lower energy first**, or give the tracer with the lower energy first.

## Better crystals
[[CZT|iso=Tc-99m;cry=CZT]] measures energy more sharply than [[sodium iodide|iso=Tc-99m;cry=NaI]]. The window can be narrower, and two tracers with neighbouring peaks, such as technetium and iodine-123, can be told apart.`,
    physics: R`
## Energy after a bounce
$$ E' = \frac{E}{1 + \dfrac{E}{511}\,(1 - \cos\theta)} $$
| Turn | Left of 140.5 keV | Left of 364.5 keV |
| 30° | 135 | 333 |
| 60° | 124 | 269 |
| 90° | 110 | 213 |
| 180° | 91 | 150 |
= Widest turn let in now | turn
At low energy a bounce costs little, so scatter is hard to reject for thallium. At 364 keV it costs much, and the window works well.

## How sharp is the peak?
The light of one flash is counted in electrons. If $N$ electrons are counted, the peak has a relative width of about $2.35/\sqrt N$. With light proportional to energy:
$$ \frac{\text{FWHM}}{E} \propto \frac{1}{\sqrt E} $$
= Width of the main peak | fw
Sodium iodide reaches 9 to 10 % at 140 keV. CZT turns the photon directly into charge, some 30,000 electrons instead of about 1,000, and reaches 4 to 6 %. Some charge gets stuck on its way, which gives its peak a tail to the left.

## Other bumps in a spectrum
- **Compton plateau:** the photon bounces inside the crystal and leaves. Only part of its energy is counted.
- **Iodine escape peak:** 28 keV below the main peak. An X-ray of iodine leaves the crystal. Clear for [[thallium|iso=Tl-201]], hardly visible at 140 keV.
- **Lead X-rays:** 73 to 88 keV, from the collimator. They fall into the thallium window. Not part of this model.
- **Sum peak:** two photons of one decay arrive together. Indium-111: 171 + 245 = 416 keV.

## Side windows
Take two narrow windows of width $w$ next to a main window of width $W$. Scatter under the peak is close to a trapezium between them:
$$ C_s = \left(\frac{C_1}{w} + \frac{C_2}{w}\right)\frac{W}{2} $$
[[Switch it on|iso=Tc-99m;tew=true]]. The mean is right, but the noise of three measurements is now in one picture.`,
    build: R`
## Side-window correction on real files
Many cameras store the side windows as extra frames.
${'```'}python
import numpy as np, pydicom

d = pydicom.dcmread("planar_tew.dcm")
a = d.pixel_array.astype(float)                          # (frames, rows, columns)
win = [int(v) - 1 for v in np.atleast_1d(d.EnergyWindowVector)]
rng = [s.EnergyWindowRangeSequence[0] for s in d.EnergyWindowInformationSequence]
lo = [float(r.EnergyWindowLowerLimit) for r in rng]
hi = [float(r.EnergyWindowUpperLimit) for r in rng]

view = {w: a[i] for i, w in enumerate(win)}              # one detector, one view
main = max(range(len(lo)), key=lambda i: hi[i] - lo[i])
sides = [i for i in range(len(lo)) if i != main]
per_keV = sum(view[i] / (hi[i] - lo[i]) for i in sides) / len(sides)
primary = np.clip(view[main] - per_keV * (hi[main] - lo[main]), 0, None)
${'```'}
Clipping at zero adds a small bias in cold areas. For SPECT, do not subtract: hand the estimate to the reconstruction as a term that is added to the expected counts. The noise stays honest.

## Windows in DICOM
| Element | Tag |
| Energy Window Information Sequence | (0054,0012) |
| Energy Window Range Sequence | (0054,0013) |
| Lower and upper limit in keV | (0054,0014), (0054,0015) |
| Energy window name | (0054,0018) |

## Ideas with a point
- **List mode** stores every photon with place, time and energy. You can choose the window after the scan. Files reach several hundred megabytes.
- **Scatter from the patient's own anatomy.** With a CT you can calculate the scatter with a Monte Carlo program. A network trained on such simulations gives nearly the same answer in a second.
- **Check the peak by software.** A spectrum is stored with many studies. A script that fits the peak and warns when it is more than 3 % away would have saved many repeats.`,
    try: [['Set the usual 20 % window for technetium', S => S.iso === 'Tc-99m' && Math.abs(S.lo - 126.5) <= 1 && Math.abs(S.hi - 154.5) <= 1], ['Less than 20 % bounced photons, and still at least 60 % of the good ones', (S, v) => S.iso === 'Tc-99m' && v.s < .2 && v.k >= .6], ['Find out why thallium should be imaged before technetium', S => S.iso === 'mix'], ['Add the second peak of indium-111', S => S.iso === 'In-111' && S.two], ['Remove scatter with the side windows', S => S.tew]],
  };
})();
