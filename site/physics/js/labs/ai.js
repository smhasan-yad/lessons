// A small network that learns to find liver lesions in front of your eyes; what overlap numbers hide; how many cases a study needs.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig, pen, h, MAPS } = App, { clamp, net: N } = IL, Z = 1.96;
  const SHIFT = { same: ['Same scanner', {}], dose: ['A quarter of the dose', { mAs: .25 }], kernel: ['Sharp kernel', { kernel: 'bone' }], thick: ['Slices of 8 mm', { slice: 8 }], small: ['Smaller lesions', { d: .6 }], faint: ['Fainter lesions', { hu: .6 }] };
  const wilson = (p, n) => { const k = 1 + Z * Z / n, c = (p + Z * Z / (2 * n)) / k, w = Z / k * Math.sqrt(p * (1 - p) / n + Z * Z / (4 * n * n)); return [c - w, c + w]; };
  App.station({
    id: 'ai', title: 'Train, test, doubt', nav: 'AI: train, test, doubt', find: 'artificial intelligence neural network CNN deep learning training loss ROC AUC sensitivity specificity PPV NPV prevalence threshold calibration domain shift overfitting Dice Hausdorff segmentation sample size Wilson 510k validation occlusion saliency',
    lede: 'A network with 4,000 weights learns to see liver lesions in a few seconds. Then change the scanner and watch it fail.',
    state: { view: 'train', hu: 14, dmin: 3, dmax: 7, mAs: 80, n: 600, ep: 12, decay: false, shift: 'same', thr: 0, prev: 5, me: false, pick: 0, r: 12, dx: 1, grow: 0, miss: false, extra: false, hole: false, se: 92, goal: 80, power: 80 },
    build(c) {
      const { S, ui } = c, LT = '"g g r" 1.12fr "l s p" 1fr / 1fr 1fr 1fr', LM = '"f k" 1fr "f u" 1fr / minmax(0,1.1fr) minmax(0,1fr)', LS = '"q v" 1fr / 1fr 1fr'; c.layout(LT);
      const gr = c.graphic('g', { cap: 'Test cases', paint: grid, onPick: click }), ro = c.chart('r', { cap: 'ROC curve', onPick: x => rocPick(x) }), lc = c.chart('l', { cap: 'Learning' }), hs = c.chart('s', { cap: 'Scores of all test cases', onPick: x => { S.thr = clamp(x, -8, 8); } }), pk = c.graphic('p', { cap: 'One case', paint: one }), mf = c.film('f', { cap: 'Expert and algorithm', window: false }), mk = c.chart('k', { cap: 'What each number sees' }), mu = c.chart('u', { cap: 'The same border error in lesions of every size' }), sq = c.chart('q', { cap: 'How sure is the sensitivity?' }), sv = c.chart('v', { cap: 'What a positive result is worth' });
      let W = null, test = null, score = null, tmpl = null, roc = null, rocT = null, hist = [], busy = false, wait = 0, occ = null, mine = new Set(), cells = [], ov = null, tset = null, tkey = ''; const base = () => ({ hu: -S.hu, d: [S.dmin, Math.max(S.dmin + .5, S.dmax)], mAs: S.mAs, slice: 3, kernel: 'soft' });
      const shifted = () => { const b = base(), q = SHIFT[S.shift][1]; return { ...b, mAs: b.mAs * (q.mAs || 1), slice: q.slice || b.slice, kernel: q.kernel || b.kernel, d: q.d ? b.d.map(v => v * q.d) : b.d, hu: b.hu * (q.hu || 1) }; };
      const live = c.live(async (draft, stale) => { const D = await c.run('net.patches', { ...shifted(), n: 600, seed: 77 }); if (stale() && draft) return; test = D; occ = null; mine.clear(); await judge(); }, { single: true });
      async function judge() { if (!test) return; const D = test, a = N.template(D, (S.dmin + S.dmax) / 2); tmpl = a; rocT = N.roc(a, D.y); if (W) { const s = await c.run('net.predict', { W, D }); if (D !== test || !c.alive) return; score = s; roc = N.roc(s, D.y); } else { score = null; roc = null; } drawAll(); look(); }
      async function train() {
        if (busy) return; busy = true; hist = []; W = null; score = null; roc = null; drawAll(); c.touch(); const key = JSON.stringify([base(), S.n]); if (key !== tkey) { [tset] = await Promise.all([Promise.all([c.run('net.patches', { ...base(), n: S.n, seed: 1 }), c.run('net.patches', { ...base(), n: 400, seed: 2 })])]); tkey = key; } let queue = Promise.resolve();
        try { const r = await c.run('net.train', { train: tset[0], val: tset[1], epochs: S.ep, batch: Math.min(32, Math.max(8, S.n >> 3)), lr: .003, decay: S.decay ? .02 : 1e-5, seed: 3 }, { progress: q => { if (!c.alive || !q.W) return; W = q.W; hist.push(q); curves(); if (!wait) { wait = 1; queue = judge().finally(() => { wait = 0; }); } c.touch(); } }); await queue; if (!c.alive) return; W = r.W; await judge(); } catch (e) { if (!(e && e.stale)) throw e; } finally { busy = false; if (c.alive) { drawAll(); c.touch(); } }
      }
      const conf = () => score && N.confusion(score, test.y, S.thr);
      function curves() { lc.caption('Learning', hist.length ? 'loss per round, lower is better' : 'press Train'); const E = hist.map(q => q.epoch); lc.set({ x: { label: 'Round through all cases', min: 1, max: Math.max(2, S.ep), name: 'Round' }, y: { label: 'loss', min: 0, max: Math.max(.8, ...hist.map(q => Math.max(q.loss, q.val))) * 1.02 }, series: [{ name: 'training cases', color: 'var(--c0)', pts: hist.map(q => [q.epoch, q.loss]) }, { name: 'new cases', color: 'var(--c1)', pts: hist.map(q => [q.epoch, q.val]) }], legend: E.length > 0 }); }
      function rocPick(x) { if (!roc) return; let best = 0, d = 9; for (const p of roc.pts) if (Math.abs(p[0] - x) < d && isFinite(p[2])) { d = Math.abs(p[0] - x); best = p[2]; } S.thr = clamp(+best.toFixed(2), -8, 8); }
      function drawAll() {
        if (S.view !== 'train') return; const q = conf(); const line = r => r.pts.map(p => [p[0], p[1]]); ro.set({ x: { label: 'false alarms (1 - specificity)', min: 0, max: 1, name: 'False alarms' }, y: { label: 'lesions found', min: 0, max: 1.01 }, series: [...(roc ? [{ name: 'network', color: 'var(--c0)', pts: line(roc) }] : []), ...(rocT ? [{ name: 'template', color: 'var(--c1)', pts: line(rocT) }] : []), { name: 'guessing', color: '#7f97ae', dash: true, width: 1.2, pts: [[0, 0], [1, 1]] }], points: q ? [{ x: 1 - q.sp, y: q.se }] : [] }); ro.caption('ROC curve', roc ? `area ${fmt(roc.auc, 3)}, 95 % interval ${fmt(roc.lo, 2)} to ${fmt(roc.hi, 2)}` : 'template only, network not trained');
        const K = 32, lo = -6, hi = 6, a = new Float32Array(K), b = new Float32Array(K); if (score) score.forEach((v, i) => { const k = clamp(Math.floor((v - lo) / (hi - lo) * K), 0, K - 1); (test.y[i] ? a : b)[k]++; }); const st = u => { const p = []; for (let k = 0; k < K; k++) p.push([lo + (k + .5) * (hi - lo) / K, u[k]]); return p; }; hs.set({ x: { label: 'score', min: lo, max: hi, name: 'Score' }, y: { label: 'cases', min: 0, max: Math.max(10, ...a, ...b) * 1.08 }, series: score ? [{ name: 'no lesion', color: 'var(--c2)', area: .28, pts: st(b) }, { name: 'lesion', color: 'var(--c1)', area: .28, pts: st(a) }] : [], marks: [{ x: clamp(S.thr, lo, hi), text: 'threshold', row: 1 }], legend: !!score }); gr.redraw(); pk.redraw(); curves();
      }
      // ---------- cases ----------
      function tile(g, D, k, x, y, s) { const n = D.S, cv = document.createElement('canvas'); cv.width = cv.height = n; const q = cv.getContext('2d'), d = q.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = clamp((D.X[k * n * n + i] * 20 + 45) / 90, 0, 1) * 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } q.putImageData(d, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(cv, x, y, s, s); }
      function grid(g, w, hh) {
        if (!test) return; const top = 44, W2 = w - 12, H = hh - top - 6; let s = 60; while (Math.floor(W2 / s) * Math.floor(H / s) < 36 && s > 24) s--; const nx = Math.floor(W2 / s), ny = Math.max(1, Math.floor(H / s)), n = Math.min(nx * ny, 60); cells = []; const ox = 6 + (W2 - nx * s) / 2; let me = [0, 0, 0, 0], ai = [0, 0, 0, 0];
        for (let k = 0; k < n; k++) { const x = ox + (k % nx) * s, y = top + Math.floor(k / nx) * s, t = test.y[k], p = score ? score[k] >= S.thr : null, m = mine.has(k); cells.push([x, y, s, k]); tile(g, test, k, x + 1.5, y + 1.5, s - 3); me[(t ? 0 : 2) + (m === !!t ? 0 : 1)]++; if (p !== null) ai[(t ? 0 : 2) + (p === !!t ? 0 : 1)]++; if (k === S.pick) { g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.strokeRect(x + 1.5, y + 1.5, s - 3, s - 3); } if (S.me) { if (m) { g.strokeStyle = '#ffe14d'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(x + s / 2, y + s / 2, s * .33, s * .3, .2, 0, 7); g.stroke(); } } else { if (t) { g.fillStyle = '#f0a848'; g.beginPath(); g.arc(x + 8, y + 8, 3.4, 0, 7); g.fill(); } if (p !== null && p !== !!t) { g.strokeStyle = '#ff7f6b'; g.lineWidth = 2; const a = x + s - 13, b = y + 5; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 8, b + 8); g.moveTo(a + 8, b); g.lineTo(a, b + 8); g.stroke(); } } }
        const pc = (a, b) => a + b ? Math.round(100 * a / (a + b)) + ' %' : '…'; gr.caption(S.me ? 'Read them yourself' : 'Test cases', S.me ? `Click every case with a dark lesion, then switch "Hide the truth" off. ${mine.size} marked` : mine.size ? `You: found ${pc(me[0], me[1])}, healthy recognised ${pc(me[2], me[3])}. Network: ${pc(ai[0], ai[1])} and ${pc(ai[2], ai[3])}` : 'orange dot: lesion present. Red cross: network wrong');
      }
      function click(x, y, ph) { const q = cells.find(([a, b, s]) => x >= a && x < a + s && y >= b && y < b + s); gr.cv.style.cursor = q ? 'pointer' : 'default'; if (ph !== 'down' || !q) return; S.pick = q[3]; if (S.me) { mine.has(q[3]) ? mine.delete(q[3]) : mine.add(q[3]); gr.redraw(); } else look(); }
      async function look() { if (!W || !test || S.view !== 'train') { pk.redraw(); return; } const k = S.pick, D = test, r = await c.run('net.occlusion', { W, D: { X: D.X.slice(k * 576, (k + 1) * 576), S: D.S, n: 1 }, k: 0 }); if (!c.alive || D !== test || k !== S.pick) return; occ = r; pk.redraw(); c.touch(); }
      function one(g, w, hh) { if (!test) return; const s = Math.min((w - 26) / 2, hh - 74), y = 48; tile(g, test, S.pick, 10, y, s); pk.caption('One case', S.me ? 'truth hidden' : test.y[S.pick] ? `lesion of ${fmt(test.dia[S.pick], 1)} mm` : 'no lesion'); if (occ && !S.me) { const n = 24, cv = document.createElement('canvas'); cv.width = cv.height = n; const q = cv.getContext('2d'), d = q.createImageData(n, n), m = Math.max(.5, ...occ.map.map(Math.abs)); for (let i = 0; i < n * n; i++) { const e = (clamp(.5 + occ.map[i] / m / 2, 0, 1) * 255 | 0) * 3; d.data[i * 4] = MAPS.diff[e]; d.data[i * 4 + 1] = MAPS.diff[e + 1]; d.data[i * 4 + 2] = MAPS.diff[e + 2]; d.data[i * 4 + 3] = 255; } q.putImageData(d, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(cv, 16 + s, y, s, s); pen.text(g, `score ${fmt(occ.base, 1)}`, 10, y + s + 13, { size: 12.4 }); pen.text(g, 'speaks for a lesion', 16 + s, y + s + 13, { size: 12.4 }); } else pen.text(g, W ? '' : 'train first', 16 + s, y + 14, { size: 12.4 }); }
      // ---------- outlines ----------
      function masks() {
        const n = 220, mm = .35, a = new Uint8Array(n * n), b = new Uint8Array(n * n), R = S.r, cx = 34, cy = 40, blob = (x, y, r0) => { const t = Math.atan2(y, x); return Math.hypot(x, y) < r0 * (1 + .1 * Math.sin(3 * t + .4) + .05 * Math.sin(5 * t)); }; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * mm - cx, y = j * mm - cy, p = j * n + i, sat = Math.hypot(x - 24, y + 20) < 3; if (blob(x, y, R) || sat) a[p] = 1; const u = x - S.dx, t = Math.atan2(y, u), g = Math.hypot(u, y) < Math.max(.4, R * (1 + .1 * Math.sin(3 * t + .4) + .05 * Math.sin(5 * t)) + S.grow); if ((g && !(S.hole && Math.hypot(x, y) < R * .3)) || (sat && !S.miss) || (S.extra && Math.hypot(x - 30, y - 28) < 1.2)) b[p] = 1; }
        ov = N.overlap(a, b, n, n, mm); const r = IL.gaussian(IL.rng(5)), im = new Float32Array(n * n); for (let i = 0; i < n * n; i++) im[i] = (a[i] ? 38 : 92) + 22 * r(); const f = IL.blur2(im, n, n, 1.6), o = new Uint8ClampedArray(n * n * 4); for (let i = 0; i < n * n; i++) { const A = a[i], B = b[i]; if (!A && !B) continue; const col = A && B ? [62, 151, 234] : A ? [240, 168, 72] : [221, 92, 134]; o[i * 4] = col[0]; o[i * 4 + 1] = col[1]; o[i * 4 + 2] = col[2]; o[i * 4 + 3] = 255; } mf.set({ a: f, w: n, h: n, mm, wc: 70, ww: 150, win: false, key: 'mask', over: { a: o, k: .42 } }); mf.caption('Expert and algorithm', 'blue: both. Orange: missed. Pink: too much'); mf.corner('bl', '');
        const q = [['Dice', ov.dice * 100], ['Overlap (IoU)', ov.iou * 100], ['Hausdorff (mm)', ov.hd], ['95 % Hausdorff', ov.hd95], ['Mean distance (mm)', ov.asd], ['Volume error (%)', Math.abs(ov.volB / ov.volA - 1) * 100]]; mk.set({ x: { min: .4, max: 2.6, ticks: [[1, 'Dice'], [2, 'IoU']], label: 'Overlap', name: '', fmt: v => q[Math.round(v) - 1] ? q[Math.round(v) - 1][0] : '' }, y: { label: '%', min: 0, max: 100 }, series: [{ name: 'per cent', color: 'var(--c0)', bars: true, barWidth: .5, pts: [[1, ov.dice * 100], [2, ov.iou * 100]] }], points: [{ x: 1, y: ov.dice * 100, text: fmt(ov.dice * 100, 1) + ' %', bare: true }, { x: 2, y: ov.iou * 100, text: fmt(ov.iou * 100, 1) + ' %', bare: true }], legend: false });
        const cur = e => { const p = []; for (let d = 3; d <= 60; d += .5) { const q2 = d / 2; p.push([d, 100 * 2 * q2 ** 3 / (q2 ** 3 + (q2 + e) ** 3)]); } return p; }; mu.set({ x: { label: 'Diameter of the lesion (mm)', min: 3, max: 60, log: true, ticks: [3, 5, 10, 20, 40, 60], name: 'Diameter' }, y: { label: 'Dice %', min: 0, max: 100 }, series: [{ name: '1 mm too large', color: 'var(--c0)', pts: cur(1) }, { name: '2 mm too large', color: 'var(--c1)', pts: cur(2) }], marks: [{ x: S.r * 2, text: 'this lesion' }] }); c.touch();
      }
      // ---------- study ----------
      const pow = (n, p, g) => { const k0 = (() => { for (let k = Math.ceil(n * g); k <= n; k++) if (wilson(k / n, n)[0] >= g) return k; return n + 1; })(); if (k0 > n) return 0; let s = 0; const lf = x => { let a = 0; for (let i = 2; i <= x; i++) a += Math.log(i); return a; }, L = lf(n); for (let k = k0; k <= n; k++) s += Math.exp(L - lf(k) - lf(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p + 1e-12)); return s; };
      let need = null; function study() { const p = S.se / 100, g = S.goal / 100, A = [], B = []; for (let n = 10; n <= 600; n += 5) { const [l, u] = wilson(p, n); A.push([n, l * 100]); B.push([n, u * 100]); } need = null; if (p > g + .005) for (let n = 10; n <= 4000; n += n < 200 ? 1 : n < 800 ? 5 : 20) if (pow(n, p, g) >= S.power / 100) { need = n; break; } sq.set({ x: { label: 'Patients who have the disease', min: 10, max: 600, name: 'Diseased' }, y: { label: 'sensitivity %', min: Math.min(60, S.goal - 8), max: 100 }, series: [{ name: 'upper end', color: 'var(--c2)', pts: B }, { name: 'lower end', color: 'var(--c0)', pts: A }], marks: [{ y: S.goal, text: 'must be above' }, ...(need && need < 600 ? [{ x: need, text: `${need} needed` }] : [])] }); const q = conf(), se = q ? q.se : p, sp = q ? q.sp : .9, P1 = [], P2 = []; for (let e = -3; e <= -.3; e += .05) { const v = 10 ** e; P1.push([v * 100, 100 * N.ppv(se, sp, v)]); P2.push([v * 100, 100 * N.npv(se, sp, v)]); } sv.set({ x: { label: 'Patients with the disease (%)', min: .1, max: 50, log: true, ticks: [.1, 1, 10, 50], name: 'Prevalence' }, y: { label: '%', min: 0, max: 101 }, series: [{ name: 'alarm is right (PPV)', color: 'var(--c1)', pts: P1 }, { name: 'silence is right (NPV)', color: 'var(--c0)', pts: P2 }], marks: [{ x: S.prev }] }); sv.caption('What a positive result is worth', `at ${fmt(se * 100)} % sensitivity and ${fmt(sp * 100)} % specificity${q ? ' (your network)' : ''}`); c.touch(); }
      const V = { train: [gr, ro, lc, hs, pk], mask: [mf, mk, mu], study: [sq, sv] }; function views() { c.layout(S.view === 'train' ? LT : S.view === 'mask' ? LM : LS); for (const k in V) for (const v of V[k]) v.el.style.display = k === S.view ? '' : 'none'; for (const v of V[S.view]) v.resized(); if (S.view === 'train') { drawAll(); } else if (S.view === 'mask') masks(); else study(); }
      const T = () => S.view === 'train', M = () => S.view === 'mask', Q = () => S.view === 'study';
      c.console(ui.group('Show', ui.seg('view', null, [['train', 'Train a network'], ['mask', 'Outlines'], ['study', 'Plan a study']])), ui.group('Lesions', ui.slider('hu', 'Darker by', 4, 40, 1, { unit: 'HU', when: T }), ui.slider('dmin', 'Smallest', 2, 10, .5, { unit: 'mm', when: T }), ui.slider('dmax', 'Largest', 3, 16, .5, { unit: 'mm', when: T }), ui.slider('mAs', 'Tube load', 20, 400, 10, { unit: 'mAs', when: T })), ui.group('Learning', ui.slider('n', 'Training cases', 20, 3000, 10, { log: true, when: T }), ui.slider('ep', 'Rounds', 2, 60, 1, { when: T }), ui.toggle('decay', 'Hold weights small', { when: T }), ui.button('Train', train, { go: true, when: T })), ui.group('Test on', ui.seg('shift', null, Object.entries(SHIFT).map(([k, v]) => [k, v[0]]), { when: T }), ui.slider('thr', 'Threshold', -6, 6, .05, { when: T }), ui.toggle('me', 'Hide the truth', { when: T })),
        ui.group('Outline', ui.slider('r', 'Radius', 1.5, 20, .5, { unit: 'mm', when: M }), ui.slider('dx', 'Shifted', 0, 10, .25, { unit: 'mm', when: M }), ui.slider('grow', 'Border', -4, 4, .25, { unit: 'mm', when: M })), ui.group('Mistakes', ui.toggle('miss', 'Second lesion missed', { when: M }), ui.toggle('extra', 'Speck far away', { when: M }), ui.toggle('hole', 'Hole in the middle', { when: M })), ui.group('Study', ui.slider('se', 'Expected sensitivity', 50, 99, 1, { unit: '%', when: Q }), ui.slider('goal', 'Must be above', 40, 97, 1, { unit: '%', when: Q }), ui.slider('power', 'Chance to succeed', 50, 95, 5, { unit: '%', when: Q })), ui.group('Patients', ui.slider('prev', 'With the disease', .1, 50, .1, { unit: '%', log: true, when: () => !M() })),
        ui.group('Result', ui.read(() => { if (M()) return ov ? [['Dice', fmt(ov.dice, 3), ov.dice > .85 ? 'ok' : ov.dice < .7 ? 'warn' : ''], ['IoU', fmt(ov.iou, 3)], ['Hausdorff', fmt(ov.hd, 1) + ' mm', ov.hd > 8 ? 'warn' : ''], ['95 % Hausdorff', fmt(ov.hd95, 1) + ' mm'], ['Mean distance', fmt(ov.asd, 2) + ' mm'], ['Area expert', fmt(ov.volA) + ' mm²'], ['Area algorithm', fmt(ov.volB) + ' mm²', Math.abs(ov.volB / ov.volA - 1) > .1 ? 'warn' : 'ok']] : []; if (Q()) return [['Diseased patients needed', need ? fmt(need) : 'not possible'], ['All patients at this prevalence', need ? fmt(Math.ceil(need / (S.prev / 100))) : '…']]; const q = conf(); if (!q) return [['Network', busy ? `round ${hist.length} of ${S.ep}` : 'not trained yet'], ['Template', rocT ? 'area ' + fmt(rocT.auc, 3) : '…']]; const p = S.prev / 100; return [['Area under the curve', fmt(roc.auc, 3)], ['Template', fmt(rocT.auc, 3)], ['Lesions found', fmt(q.se * 100) + ' %', q.se > .85 ? 'ok' : q.se < .7 ? 'warn' : ''], ['Healthy recognised', fmt(q.sp * 100) + ' %', q.sp > .85 ? 'ok' : q.sp < .7 ? 'warn' : ''], ['An alarm is right', fmt(N.ppv(q.se, q.sp, p) * 100) + ' %'], ['Silence is right', fmt(N.npv(q.se, q.sp, p) * 100, 1) + ' %'], ['Alarms per 100 patients', fmt(100 * (q.se * p + (1 - q.sp) * (1 - p)))]]; })));
      views(); return {
        update(d) { if (d.has('view')) views(); if (d.first || ['hu', 'dmin', 'dmax', 'mAs', 'shift'].some(k => d.has(k))) live(); if (d.first) return; if (d.has('thr') || d.has('me')) drawAll(); if (d.has('pick')) { gr.redraw(); pk.redraw(); } if (M()) masks(); if (Q()) study(); }, actions: { train },
        values: () => { const q = conf(); return { auc: roc ? fmt(roc.auc, 3) : 'not trained', AUC: roc ? roc.auc : 0, se: q ? q.se : 0, sp: q ? q.sp : 0, dice: ov ? fmt(ov.dice, 2) : '…', DICE: ov ? ov.dice : 0, HD: ov ? ov.hd : 0, need: need || 0, mine: mine.size, gap: hist.length ? hist[hist.length - 1].val - hist[hist.length - 1].loss : 0 }; },
      };
    },
  });
  const R = String.raw;
  App.text.ai = {
    read: R`
## How to use this lab
1. [[Hide the truth|view=train;me=true]] and mark the lesions yourself. Then show the truth: how good were you?
2. Press [[Train|!train]]. The curve bends away from the diagonal while the network learns.
3. Now test it on [[a quarter of the dose|shift=dose]], on [[a sharp kernel|shift=kernel]] and on [[smaller lesions|shift=small]]. Nothing in the network has changed, only the scanner.
4. Move the threshold along the curve. More lesions found always means more false alarms.
5. Train with [[only 40 cases for 60 rounds|n=40;ep=60]]. The training loss falls to zero while the loss for new cases rises: it learned the cases by heart.

! A network does not know that it is outside the world it was trained in. It gives an answer anyway, often with high confidence.

## Ten questions before you trust an algorithm
| Question | Why |
| What exactly does it claim? | "Finds bleeds" and "sorts the list" are different products |
| On which scanners, kernels, slice thickness? | See step 3 |
| How many patients, from how many hospitals? | One hospital proves nothing for yours |
| Who made the reference, and how? | One reader, three readers, or surgery |
| Were patients split, not slices? | Slices of one patient in both sets inflate every number |
| What did the test set contain? | Only clear cases make every method look good |
| Sensitivity **and** specificity at the threshold in use? | The area under the curve is not used on any patient |
| How wide is the interval? | 46 of 50 is [[81 to 97 %|@code:ex=wilson]] |
| What happens with metal, motion, children, after surgery? | Excluded cases still arrive at night |
| Who notices when it gets worse? | Scanner updates change pictures without warning |

## Prevalence decides what an alarm means
An algorithm with 90 % sensitivity and 90 % specificity:
| Setting | With the disease | An alarm is right in |
| Stroke unit | 30 % | 79 % |
| Emergency head CT | 10 % | 50 % |
| Outpatients | 1 % | 8 % |
| Screening | 0.5 % | 4 % |
The algorithm is the same in all four lines. [[Draw the curve|view=study]].

## Shortcuts that networks have learned
- The hospital instead of the pneumonia (its marker on the film)
- The chest drain instead of the pneumothorax
- The portable machine instead of the severe disease
- The ruler beside the skin lesion
Test for them: compare groups, look at [[what speaks for a lesion|view=train]], cover the suspicious part and ask again.

## Outlines: one number is never enough
| Error | Dice | Hausdorff | Volume |
| [[Border 1 mm too large|view=mask;r=12;dx=0;grow=1;miss=false;extra=false;hole=false]] | falls a little | small | too large |
| [[Same error, small lesion|view=mask;r=3;dx=0;grow=1;miss=false;extra=false;hole=false]] | falls a lot | small | far too large |
| [[Second lesion missed|view=mask;r=12;dx=0;grow=0;miss=true;extra=false;hole=false]] | hardly moves | very large | nearly right |
| [[Speck far away|view=mask;r=12;dx=0;grow=0;miss=false;extra=true;hole=false]] | hardly moves | very large, 95 % version calm | nearly right |
| [[Shifted|view=mask;r=12;dx=4;grow=0;miss=false;extra=false;hole=false]] | falls | medium | **exactly right** |
A missed second lesion changes the treatment. Dice does not see it. Count lesions as well.`,
    physics: R`
## What the network computes
Input 24 × 24 pixels. Six filters of 5 × 5, rectifier, take the largest of each 2 × 2. Twelve filters of 3 × 3, again rectifier and largest. Sixteen neurons. One score s.
$$ y_{ij} = \max\left(0, \; b + \sum_{u,v} w_{uv} \, x_{i+u,\,j+v}\right) $$
$$ p = \frac{1}{1 + e^{-s}} $$

## How it learns
Loss for one case with truth y (0 or 1):
$$ L = -\left[ y \ln p + (1 - y) \ln(1 - p) \right] $$
A wrong answer given with confidence costs most. The chain rule carries the error back to every weight:
$$ \frac{\partial L}{\partial s} = p - y $$
$$ w \leftarrow w - \eta \, \frac{\partial L}{\partial w} $$
The lab uses Adam, which adapts the step $\eta$ for each weight. All of this is written out by hand in the source of this page, no library.

## The area under the curve
$$ AUC = P(\text{score of a diseased} > \text{score of a healthy case}) $$
= Network now | auc
It does not depend on threshold or prevalence. That is its strength for comparing and its weakness for the clinic.

## Why the template is so good here
For a lesion of known shape in noise, no method can beat a matched filter (the ideal observer). The network has to discover it. It wins where shapes vary and the background is busy, which is almost everywhere in real life.

## Overlap
$$ Dice = \frac{2 |A \cap B|}{|A| + |B|} \qquad IoU = \frac{Dice}{2 - Dice} $$
$$ HD = \max\left( \max_a \min_b d(a,b), \; \max_b \min_a d(a,b) \right) $$
For a ball of radius r drawn e too large: $Dice = 2 r^3 / (r^3 + (r+e)^3)$. With 1 mm too much a 5 mm lesion reaches 53 %, a 50 mm lesion 94 %.

## Positive predictive value
$$ PPV = \frac{Se \cdot P}{Se \cdot P + (1 - Sp)(1 - P)} $$

## How many patients?
To show that the sensitivity is above a goal, the **lower end** of its interval must be above it. The lab adds up the chance of every possible result and looks for the smallest number that succeeds often enough. [[92 % expected, 80 % required|view=study;se=92;goal=80;power=80]].

## Calibration
Of all cases with p = 0.8, eight in ten should have the disease. Networks are usually too sure. Dividing the score by one number T, fitted on new cases, repairs most of it (temperature scaling).`,
    build: R`
## The same network in PyTorch
${'```'}python
import torch, torch.nn as nn

net = nn.Sequential(
    nn.Conv2d(1, 6, 5), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(6, 12, 3), nn.ReLU(), nn.MaxPool2d(2),
    nn.Flatten(), nn.Linear(12 * 4 * 4, 16), nn.ReLU(), nn.Linear(16, 1))
opt = torch.optim.AdamW(net.parameters(), lr=3e-3)
loss = nn.BCEWithLogitsLoss()

for epoch in range(12):
    net.train()
    for x, y in train_loader:
        opt.zero_grad()
        loss(net(x).squeeze(1), y.float()).backward()
        opt.step()
    net.eval()
    with torch.no_grad():
        val = sum(loss(net(x).squeeze(1), y.float()).item() for x, y in val_loader)
${'```'}

## Split by patient, always
${'```'}python
from sklearn.model_selection import GroupShuffleSplit
split = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=0)
train, test = next(split.split(X, y, groups=patient_id))
assert not set(patient_id[train]) & set(patient_id[test])
${'```'}

## An interval for everything, by drawing patients again
${'```'}python
import numpy as np
from sklearn.metrics import roc_auc_score

def interval(y, score, patient, f=roc_auc_score, n=2000, seed=0):
    rng, ids = np.random.default_rng(seed), np.unique(patient)
    rows = {p: np.flatnonzero(patient == p) for p in ids}
    out = []
    for _ in range(n):
        i = np.concatenate([rows[p] for p in rng.choice(ids, len(ids))])
        if len(np.unique(y[i])) == 2:
            out.append(f(y[i], score[i]))
    return np.percentile(out, [2.5, 97.5])
${'```'}
Draw **patients**, not lesions or slices: lesions of one patient resemble each other.

## Segmentation in practice
- Start with **nnU-Net**. It sets spacing, patch size and depth from your data and is hard to beat.
- Loss: Dice plus cross-entropy. Dice alone is unstable for empty slices.
- Train at a fixed voxel size, give the result back on the original grid.
- Report Dice, 95 % Hausdorff **and** lesions found per patient. The guide "Metrics Reloaded" helps to choose.

## From notebook to product
| Step | What it needs |
| Frozen data | A list of study identifiers with checksums, never "the folder" |
| Frozen model | Version, weights checksum, library versions, random seed |
| Input guard | [[Refuse|@chain]] wrong modality, thickness, kernel, missing slices |
| Reading study | Readers with and without help, same cases, weeks apart |
| Monitoring | Alarm rate per scanner per week, kernel and thickness statistics, a fixed test set after every update |
| Changes | A plan agreed in advance (PCCP) which updates are allowed |

## Reporting guides
CLAIM (imaging AI), STARD-AI (diagnostic accuracy), TRIPOD+AI (prediction models), DECIDE-AI (first clinical use), CONSORT-AI (trials). Reading one before you collect data costs an hour and saves a paper.`,
    try: [['Train a network to an area above 0.85', (S, v) => v.AUC > .85], ['Read at least five cases yourself', (S, v) => v.mine >= 5], ['Break it with another scanner setting', (S, v) => S.shift !== 'same' && v.AUC > 0 && (v.se < .7 || v.sp < .7)], ['Make it learn by heart', (S, v) => v.gap > .35], ['Find an outline with Dice above 0.9 and Hausdorff above 10 mm', (S, v) => S.view === 'mask' && v.DICE > .9 && v.HD > 10]],
  };
})();
