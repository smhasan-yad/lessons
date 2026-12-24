// Reading PET: the whole body in turning pictures, slices on CT, SUV and Deauville; small lesions; what CT correction can do wrong; the SUV and its errors.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig, MAPS } = App, { tracer: R, nuc: N, clamp, TAU } = IL, org = R.org;
  // extra: [x, y, z, radius mm, SUV, name]
  const LUNG = [[-82, 12, 1352, 12, 10, 'Lung cancer'], [-34, 2, 1322, 9, 7.5, 'Hilar node'], [14, -6, 1384, 8, 6.5, 'Node on the other side'], [-92, -14, 1150, 9, 9.5, 'Liver metastasis'], [0, 14, 1068, 10, 8, 'Bone metastasis, L3'], [38, 30, 1150, 9, 8, 'Adrenal metastasis']];
  const LYM = [[48, -6, 1520, 10, 9, 'Neck node'], [44, -2, 1496, 12, 11, 'Neck node'], [58, -4, 1462, 9, 8, 'Node above the clavicle'], [6, -34, 1372, 20, 12, 'Mediastinal mass'], [-16, -30, 1350, 16, 11, 'Mediastinal mass'], [128, 2, 1400, 10, 9, 'Axillary node'], [10, 10, 1080, 13, 10, 'Para-aortic node'], [-6, 12, 1060, 11, 9, 'Para-aortic node'], [-72, -46, 880, 10, 8, 'Inguinal node']];
  const BAT = [...[-1, 1].flatMap(s => [[62 * s, 10, 1470, 11, 8, 'Brown fat'], [85 * s, 14, 1452, 11, 9, 'Brown fat'], [108 * s, 16, 1440, 10, 7, 'Brown fat'], [28 * s, 52, 1400, 6, 5, 'Brown fat beside the spine'], [28 * s, 54, 1360, 6, 5, 'Brown fat beside the spine'], [28 * s, 54, 1320, 6, 4.5, 'Brown fat beside the spine']])];
  const less = (L, k) => L.map(e => [e[0], e[1], e[2], e[3], e[4] * k, e[5]]);
  const AG = {
    fdg: { n: 'FDG', cases: { none: ['No finding', {}, 'Brain, bladder and kidneys are always hot. The heart varies.'], lung: ['Lung cancer', { extra: LUNG, solid: 1 }, 'Six places. Which of them change the stage?'], lymph: ['Lymphoma', { extra: LYM, solid: 1 }, 'Nodes above and below the diaphragm: stage III'], after: ['Lymphoma, two cycles later', { extra: [[6, -34, 1372, 13, 3.1, 'Remaining mass']], solid: 1 }, 'A mass is still there on CT. Is it still alive?'], insulin: ['Insulin before the scan', { extra: less(LUNG, .6), solid: 1, change: { soft: 3.6, heart: 2.3, grey: .7, deep: .7, white: .7, liver: .75 } }, 'Insulin sends sugar, and FDG, into muscle. The tumour gets less'], sugar: ['High blood sugar', { extra: less(LUNG, .55), solid: 1, change: { grey: .4, deep: .4, white: .5, soft: 1.6, blood: 1.4 } }, 'Sugar competes with FDG. Brain and tumour fade'], metf: ['On metformin', { change: { bowel: 6 } }, 'The bowel wall lights up and can hide a tumour'], cold: ['Cold patient', { extra: BAT }, 'Brown fat burns sugar to make heat. On CT there is only fat'], gcsf: ['After growth factor', { change: { trab: 3.6, spleen: 2.2 } }, 'Busy marrow after treatment. Even, not patchy'] } },
    psma: { n: 'PSMA', cases: { mets: ['Prostate cancer', { extra: [[-14, 2, 880, 9, 22, 'Tumour in the prostate'], [-58, 8, 960, 7, 13, 'Pelvic node'], [18, 16, 1040, 7, 12, 'Para-aortic node'], [86, 0, 900, 10, 17, 'Bone metastasis, left femur']], solid: 0 }, 'Salivary glands, kidneys and bladder are normal'], none: ['No finding', {}, 'Salivary glands, kidneys, liver and bowel are normal'] } },
    dota: { n: 'DOTATATE', cases: { net: ['Neuroendocrine tumour', { extra: [[-42, -38, 985, 9, 24, 'Tumour in the small bowel'], [-14, -22, 1010, 12, 28, 'Mesenteric node'], [-100, -12, 1150, 14, 30, 'Liver metastasis'], [-24, -34, 1186, 10, 26, 'Liver metastasis'], [-30, -30, 1130, 9, 25, 'Liver metastasis']], solid: 0 }, 'High uptake here also means that lutetium therapy can work'], none: ['No finding', {}, 'The spleen is the hottest organ'] } },
    naf: { n: 'Fluoride', cases: { mets: ['Bone metastases', { spots: R.SPOTS }, 'A bone scan with the sharpness of PET'], none: ['No finding', {}, 'All bone takes up fluoride'] } },
    amy: { n: 'Amyloid', cases: { pos: ['Amyloid', { change: { grey: 2, deep: 1.3 } }, 'Grey matter as dark as white matter: the border is gone'], none: ['No amyloid', {}, 'Only the white matter: its fingers stay visible'] } },
  };
  const NAME = { blood: 'Blood', soft: 'Muscle and soft tissue', fat: 'Fat', trab: 'Bone', cort: 'Bone', marr: 'Bone', kidR: 'Kidney', kidL: 'Kidney', pelR: 'Urine in the kidney', pelL: 'Urine in the kidney', blad: 'Bladder', liver: 'Liver', gall: 'Gallbladder', spleen: 'Spleen', heart: 'Heart muscle', lung: 'Lung', grey: 'Brain, grey matter', white: 'Brain, white matter', deep: 'Brain, basal ganglia', thal: 'Brain, thalamus', thyr: 'Thyroid', saliv: 'Salivary gland', stom: 'Stomach', bowel: 'Bowel', panc: 'Pancreas', prost: 'Prostate', csf: 'Fluid', lesion: 'Finding', tumour: 'Tumour' };
  const DIA = [10, 13, 17, 22, 28, 37], TERM = [['crystal', 'Width of the crystal'], ['decode', 'Finding the crystal'], ['angle', 'Angle not quite 180°'], ['range', 'Way of the positron'], ['depth', 'Depth, off centre'], ['breath', 'Breathing'], ['post', 'Smoothing you add']];
  const rise = (t, T) => 1 - 2 ** (-t / T);
  // what a CT that does not fit does to the PET
  const CAS = {
    breath: { n: 'Deep breath during the CT', z: 1232, ctz: 34, extra: [[-60, -8, 1232, 9, 9.5, 'Liver metastasis']], ct: 'taken in deep breath: the liver has moved down', y: -8, acmap: { z: 1266 }, w: 'liver' },
    hip: { n: 'Metal hip', z: 905, f: ['hip'], ct: 'metal and its streaks look far too dense', y: -2, mu: [[-88, -2, 40, .21]], mark: [{ ring: [-88, -2, 40], text: 'far too dense', exact: true, thin: true }], w: 'metal' },
  };
  /** A finished PET picture for other labs. what: { cas, acm: 'ct' (as taken) | 'good' } for one slice, or { ag, fd } for the whole body from the front and from the side */
  App.petPic = async (c, what, pri = 1) => {
    if (what.cas) { const A = CAS[what.cas], r = await c.run('tracer.pet', { agent: 'fdg', t: 1, z: A.z, findings: A.f, extra: A.extra ? A.extra.map(e => e.slice(0, 5)) : undefined, n: 100, px: 4, tof: 0, time: 180, iter: 3, subsets: 12, post: 5, seed: 4, ...(what.acm === 'ct' ? { acmap: A.acmap, muEdit: A.mu } : {}) }, { pri }); return { a: r.img.map(v => v / r.unit), w: r.n, h: r.n, mm: r.px, wc: 3, ww: 6, map: 'inv', win: false }; }
    const G = AG[what.ag], f = G.cases[what.fd][1], amy = what.ag === 'amy', M = await c.run('tracer.spin', { s: amy ? 3 : 4, pose: 'up', agent: what.ag, t: R.AGENT[what.ag].t, time: 3, tof: 400, fwhm: 6, z0: amy ? 1500 : 640, z1: 1760, extra: f.extra ? f.extra.map(e => e.slice(0, 5)) : undefined, spots: f.spots, change: f.change, steps: 2, seed: 7 }, { pri }), g = 6, W = 2 * M.w + g, a = new Float32Array(W * M.h), top = { fdg: 7, psma: 14, dota: 20, naf: 14, amy: 3.4 }[what.ag]; for (let y = 0; y < M.h; y++) { a.set(M.frames[0].subarray(y * M.w, y * M.w + M.w), y * W); a.set(M.frames[1].subarray(y * M.w, y * M.w + M.w), y * W + M.w + g); } return { a, w: W, h: M.h, mm: M.px, wc: top / 2, ww: top, map: 'inv', win: false };
  }; App.PETCASES = AG;
  App.station({
    id: 'petimg', title: 'Reading a PET scan', nav: 'Reading a PET scan', find: 'SUV SUVmax SUVpeak SUL lean body mass Deauville metabolic tumour volume partial volume recovery coefficient NEMA phantom attenuation correction CT metal hip respiratory mismatch brown fat metformin insulin FDG PSMA DOTATATE fluoride amyloid harmonisation EARL maximum intensity projection fusion',
    lede: 'A dark spot is a number with a history. Find it, measure it, and learn what can bend the number.',
    state: { mode: 'body', ag: 'fdg', fd: 'lung', min: 60, bed: 2, tof: 400, x: -82, y: 12, z: 1352, turn: true, fuse: 'both', d: 4, r: 0, iso: 'F-18', post: 5, cnt: 1, resp: 0, cas: 'breath', acm: 'ct', inj: 280, kg: 70, cm: 170, sex: 'm', suv: 5, leak: 0, clock: 0, glu: 5.5, dia: 25 },
    preset(o, S) { const q = {}; if (o.fd && !o.ag && !(AG[S.ag] || AG.fdg).cases[o.fd]) { const k = Object.keys(AG).find(k => AG[k].cases[o.fd]); if (k) o = { ...o, ag: k }; } if (o.ag && AG[o.ag]) { q.mode = 'body'; if (!o.fd) q.fd = Object.keys(AG[o.ag].cases)[0]; q.min = Math.round(R.AGENT[o.ag].t * 60); } if ((o.ag || o.fd) && o.x === undefined) { const a = AG[o.ag || S.ag] || AG.fdg, f = a.cases[o.fd || q.fd || S.fd], e = f && f[1].extra; [q.x, q.y, q.z] = a === AG.amy ? [0, -20, 1690] : e ? e[0] : [-66, 8, 1172]; } return { ...q, ...o }; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.15fr "a c" 1fr / minmax(0,1.06fr) minmax(0,1fr)');
      const is = m => S.mode === m, ag = () => AG[S.ag], fd = () => ag().cases[S.fd] || ag().cases[Object.keys(ag().cases)[0]], head = () => S.ag === 'amy';
      const mipF = c.film('a', { cap: 'Whole body', onPick: turnOrPick }), one = c.film('a', { cap: 'Phantom', window: false, fmt: v => fmt(100 * v / 4) + ' %' }), pet = c.film('a', { cap: 'PET slice' }), time = c.chart('a', { cap: 'Uptake over time', onPick: x => { S.min = clamp(Math.round(x), 10, 180); } });
      const fus = c.film('b', { cap: 'Slice', window: false, onPick: probe, onWheel: d => { S.z = clamp(S.z - d * 4, 660, 1740); }, fmt: (v, x, y) => is('body') && V ? 'SUV ' + fmt(at(...world(x, y)), 1) : fmt(v) + ' HU' }), rec = c.chart('b', { cap: 'How much of the uptake is left' }), bars = c.graphic('b', { cap: 'Really there and reported', paint: paintBars });
      const scale = c.graphic('c', { cap: 'This spot', paint: paintScale }), blur = c.graphic('c', { cap: 'Where the blur comes from', paint: paintBlur }), prof = c.chart('c', { cap: 'Along the yellow line' }), chain = c.graphic('c', { cap: 'How the number is made', paint: paintChain });
      const show = () => { const on = { body: [mipF, fus, scale], size: [one, rec, blur], ac: [pet, fus, prof], suv: [time, bars, chain] }[S.mode]; for (const v of [mipF, one, pet, time, fus, rec, bars, scale, blur, prof, chain]) v.el.style.display = on.includes(v) ? '' : 'none'; };
      // ---------- whole body ----------
      let V = null, M = null, ang = 0, B = null, ref = null, spot = null, ct = null; const STEP = 7.5, zr = () => head() ? [1500, 1760] : [640, 1760];
      const go = c.live(async (draft, stale) => { if (draft) return; const f = fd()[1], [z0, z1] = zr(); mipF.busy(.3); const k = { s: head() ? 3 : 4, pose: 'up', agent: S.ag, t: S.min / 60, time: S.bed, tof: S.tof, fwhm: head() ? 5.5 : 6, z0, z1, extra: f.extra ? f.extra.map(e => e.slice(0, 5)) : undefined, spots: f.spots, change: f.change, steps: 24, seed: 7 }, r = await c.run('tracer.spin', k, { pri: 1 }); if (stale()) return; mipF.busy(null); M = r; V = r.V; refs(); mip(); find(); slice(); c.touch(); });
      const at = (x, y, z) => { if (!V) return 0; const i = Math.round((x - V.o[0]) / V.s), j = Math.round((y - V.o[1]) / V.s), k = Math.round((z - V.o[2]) / V.s); return i < 0 || j < 0 || k < 0 || i >= V.nx || j >= V.ny || k >= V.nz ? 0 : V.vol[(k * V.ny + j) * V.nx + i]; };
      function refs() { const mean = (p, r) => { let s = 0, n = 0; for (let z = -r; z <= r; z += V.s) for (let y = -r; y <= r; y += V.s) for (let x = -r; x <= r; x += V.s) if (x * x + y * y + z * z <= r * r) { s += at(p[0] + x, p[1] + y, p[2] + z); n++; } return s / n; }; ref = head() ? null : { liver: mean([-66, 8, 1172], 15), blood: aorta ? mean(aorta, 6) : 1.8 }; }
      let aorta = null; c.run('tracer.body', { s: 4, pose: 'up' }).then(b => { if (!c.alive) return; B = b; let X = 0, Y = 0, n = 0; const k = Math.round((1300 - b.o[2]) / b.s); for (let j = 0; j < b.ny; j++) for (let i = 0; i < b.nx; i++) { const x = b.o[0] + i * b.s, y = b.o[1] + j * b.s, l = b.lab[(k * b.ny + j) * b.nx + i]; if (l && y > 18 && R.organ(l, x, y, 1300) === org.blood) { X += x; Y += y; n++; } } if (n) aorta = [X / n, Y / n, 1300]; if (V) { refs(); find(); scale.redraw(); c.touch(); } });
      const deg = () => ((Math.round(ang / STEP) * STEP) % 360 + 360) % 360, shot = d => M.frames[Math.round(((d % 360 + 360) % 360) / STEP) % 48], WW = () => ({ fdg: 7, psma: 14, dota: 20, naf: 14, amy: 3.4 })[S.ag];
      function mip() { if (!M || !is('body')) return; const { w, h } = M, g = 6, W = 2 * w + g, a = new Float32Array(W * h), P = shot(deg()), Q = shot(deg() + 90); for (let j = 0; j < h; j++) { a.set(P.subarray(j * w, j * w + w), j * W); a.set(Q.subarray(j * w, j * w + w), j * W + w + g); } mipF.set({ a, w: W, h, mm: M.px, wc: WW() / 2, ww: WW(), map: 'inv', key: 'm' + S.ag + (head() ? 1 : 0), unit: 'SUV', dec: 1 }); mipF.caption(R.AGENT[S.ag].drug, fd()[2]); const d = deg(), nm = d === 0 ? 'from the front' : d === 180 ? 'from the back' : d === 90 || d === 270 ? 'from the side' : `turned ${fmt(d, d % 1 ? 1 : 0)}°`; mipF.corner('bl', d === 0 ? 'R' : d === 180 ? 'L' : '').corner('tr', nm); const y = (V.o[2] + (V.nz - 1) * V.s - S.z) / M.px, L = [{ line: [[0, y], [W - 1, y]], exact: true, thin: true, color: 'rgba(242,176,30,.75)' }]; [[d, 0], [d + 90, w + g]].forEach(([q, x0]) => { const r = q * Math.PI / 180, u = (S.x - V.o[0] - (V.nx - 1) / 2 * V.s) * Math.cos(r) + (S.y - V.o[1] - (V.ny - 1) / 2 * V.s) * Math.sin(r); L.push({ ring: [x0 + (w - 1) / 2 + u / M.px, y, 5, 5], exact: true, thin: true, color: '#d8861c' }); }); mipF.marks(L); }
      let grab = null; function turnOrPick(x, y, ph) {
        if (!M) return; if (ph === 'down') { grab = { x, a: ang, moved: false }; S.turn = false; return; } if (!grab) return; if (ph === 'move') { if (Math.abs(x - grab.x) > 3) grab.moved = true; if (grab.moved) { ang = grab.a + (grab.x - x) * 1.1; mip(); } return; }
        if (!grab.moved) { const { w } = M, second = x > w + 3, u = (second ? x - w - 6 : x) - (w - 1) / 2, r = (deg() + (second ? 90 : 0)) * Math.PI / 180, z = V.o[2] + (V.nz - 1 - y) * V.s; if (Math.abs(u) <= w / 2) { let b = 0, p = null; for (let t = -w / 2; t <= w / 2; t++) for (let e = -2; e <= 2; e++) for (let f = -2; f <= 2; f++) { const X = V.o[0] + ((V.nx - 1) / 2 + (u + e) * Math.cos(r) - t * Math.sin(r)) * V.s, Y = V.o[1] + ((V.ny - 1) / 2 + (u + e) * Math.sin(r) + t * Math.cos(r)) * V.s, v = at(X, Y, z + f * V.s); if (v > b) { b = v; p = [X, Y, z + f * V.s]; } } if (p) { S.x = Math.round(p[0]); S.y = Math.round(p[1]); S.z = clamp(Math.round(p[2]), ...zr()); } } } grab = null;
      }
      const F = () => head() ? 250 : 430, world = (x, y) => [(x - 127.5) * F() / 256, (y - 127.5) * F() / 256, S.z];
      function probe(x, y, ph) { if (!is('body') || !V || ph === 'up' || ph === 'hover') return; const [X, Y] = world(x, y); let b = 0, p = [X, Y]; for (let j = -8; j <= 8; j += 4) for (let i = -8; i <= 8; i += 4) { const v = at(X + i, Y + j, S.z); if (v > b) { b = v; p = [X + i, Y + j]; } } S.x = Math.round(p[0]); S.y = Math.round(p[1]); }
      /** Follow the spot under the cross: highest value nearby, 1 ml around it, and everything above 41 % of it. */
      function find() {
        if (!V) return; let m = -1, q = null; for (let k = -10; k <= 10; k += 2) for (let j = -10; j <= 10; j += 2) for (let i = -10; i <= 10; i += 2) if (i * i + j * j + k * k <= 100) { const v = at(S.x + i, S.y + j, S.z + k); if (v > m) { m = v; q = [S.x + i, S.y + j, S.z + k]; } }
        let s = 0, n = 0; for (let k = -6; k <= 6; k += 2) for (let j = -6; j <= 6; j += 2) for (let i = -6; i <= 6; i += 2) if (i * i + j * j + k * k <= 38) { s += at(q[0] + i, q[1] + j, q[2] + k); n++; }
        const I = [0, 1, 2].map(i => Math.round((q[i] - V.o[i]) / V.s)), sx = V.nx, sxy = V.nx * V.ny, seen = new Uint8Array(V.vol.length), st = [(I[2] * V.ny + I[1]) * V.nx + I[0]], lim = .41 * m; let vol = 0, tot = 0; seen[st[0]] = 1; while (st.length && vol < 40000) { const p = st.pop(); vol++; tot += V.vol[p]; for (const d of [1, -1, sx, -sx, sxy, -sxy]) { const r = p + d; if (r >= 0 && r < seen.length && !seen[r] && V.vol[r] >= lim) { seen[r] = 1; st.push(r); } } }
        const ml = V.s ** 3 / 1000, L = (fd()[1].extra || []).find(e => Math.hypot(e[0] - q[0], e[1] - q[1], e[2] - q[2]) < e[3] + 6), bone = (fd()[1].spots || []).find(e => Math.hypot(e[0] - q[0], e[1] - q[1], e[2] - q[2]) < e[3] + 4); let name = L ? L[5] : bone ? 'Bone metastasis' : ''; if (!name && B) { const i = Math.round((q[0] - B.o[0]) / B.s), j = Math.round((q[1] - B.o[1]) / B.s), k = Math.round((q[2] - B.o[2]) / B.s), l = B.lab[(k * B.ny + j) * B.nx + i]; name = l ? NAME[R.ORG[R.organ(l, ...q)]] || 'Tissue' : 'Air'; }
        spot = { max: m, peak: s / n, name, lesion: !!(L || bone), mtv: vol >= 40000 ? NaN : vol * ml, tlg: tot * ml, mean: tot / vol }; spot.dv = !ref ? 0 : m < ref.blood * .75 ? 1 : m <= ref.blood ? 2 : m <= ref.liver ? 3 : m <= ref.liver * 2 ? 4 : 5;
      }
      const slice = c.live(async (draft, stale) => {
        if (!is('body') && !is('ac')) return; const body = is('body'), A = body ? null : CAS[S.cas], z = body ? S.z : A.z + (S.acm === 'ct' && A.ctz || 0), f = body ? F() : 400, g = App.sim.mrGrid({ plane: 'ax', at: z, fov: f, cx: 0, cy: 0 }), key = [z, f, S.cas, S.mode, S.fd].join(); if (!ct || ct.key !== key) { const r = await c.run('jobs.quick', { g, opts: { findings: body ? [] : A.f || [], region: 'all' }, kinds: ['ct'], sd: z > 1510 ? 9 : 26 }, { pri: 3 }); if (stale() && draft) return; const ex = body ? fd()[1].solid ? fd()[1].extra : [] : A.extra && S.acm !== 'ct' ? A.extra : []; for (const e of ex || []) if (Math.abs(e[2] - z) < e[3]) { const q = Math.sqrt(e[3] ** 2 - (e[2] - z) ** 2) * 256 / f, u = e[0] * 256 / f + 127.5, v = e[1] * 256 / f + 127.5; for (let j = Math.floor(v - q); j <= v + q; j++) for (let i = Math.floor(u - q); i <= u + q; i++) if ((i - u) ** 2 + (j - v) ** 2 < q * q) { const p = j * 256 + i; if (r.ct[p] < 60) r.ct[p] = 38 + (r.ct[p] % 9); } } ct = { a: r.ct, key }; }
        if (!c.alive) return; drawSlice(f);
      });
      function drawSlice(f) {
        const body = is('body'), src = body ? V : ac; if (!ct || !src) return; const o = new Uint8ClampedArray(256 * 256 * 4), top = body ? WW() : 6, hot = MAPS.hot; if (S.fuse !== 'ct') for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const x = (i - 127.5) * f / 256, y = (j - 127.5) * f / 256; let v; if (body) { const X = (x - V.o[0]) / V.s, Y = (y - V.o[1]) / V.s, k = clamp(Math.round((S.z - V.o[2]) / V.s), 0, V.nz - 1), n = V.nx * V.ny; v = X < 0 || Y < 0 || X >= V.nx - 1 || Y >= V.ny - 1 ? 0 : IL.bilinear(V.vol.subarray(k * n, (k + 1) * n), V.nx, V.ny, X, Y); } else v = IL.bilinear(ac.img, ac.n, ac.n, x / ac.px + (ac.n - 1) / 2, y / ac.px + (ac.n - 1) / 2) / ac.unit; const q = clamp(v / top, 0, 1), e = (q * 255 | 0) * 3, p = (j * 256 + i) * 4; o[p] = hot[e]; o[p + 1] = hot[e + 1]; o[p + 2] = hot[e + 2]; o[p + 3] = S.fuse === 'pet' ? 255 : 255 * Math.min(.82, q * 1.7); }
        const lung = body ? S.z < 1500 && S.z > 1235 : S.cas === 'breath', head_ = body && S.z > 1530; fus.set({ a: ct.a, w: 256, h: 256, mm: f / 256, wc: head_ ? 40 : lung ? -300 : 40, ww: head_ ? 90 : lung ? 1300 : 400, over: S.fuse === 'ct' ? null : { a: o }, key: 'f', win: false, fmt: null }); fus.corner('tl', 'R').corner('tr', body ? `z ${fmt(S.z)} mm` : ''); if (body) { fus.caption(spot ? spot.name : 'Slice', { both: 'PET on CT', pet: 'PET', ct: 'CT' }[S.fuse]); fus.marks([{ ring: [S.x * 256 / f + 127.5, S.y * 256 / f + 127.5, 9, 9], exact: true, thin: true }]); } else { const A = CAS[S.cas]; fus.caption(S.acm === 'ct' ? 'CT that was used' : S.acm === 'no' ? 'CT, not used' : 'CT that fits', S.acm === 'ct' ? A.ct : 'with the PET on top'); fus.marks(A.mark && S.acm === 'ct' ? A.mark.map(m => ({ ...m, ring: [m.ring[0] * 256 / f + 127.5, m.ring[1] * 256 / f + 127.5, m.ring[2] * 256 / f, m.ring[2] * 256 / f] })) : []); }
      }
      function paintScale(g, w, h) {
        if (!spot) return; const label = spot.name.length > 17 ? 'This spot' : spot.name, rows = ref ? [['Blood in the aorta', ref.blood, '#3e97ea'], ['Liver', ref.liver, '#1fa08f'], [label, spot.max, '#f2b01e']] : [[label, spot.max, '#f2b01e']], top = Math.max(...rows.map(r => r[1])) * 1.12, L = Math.min(190, w * .36), bw = w - L - 62, rh = Math.min(38, (h - 118) / rows.length), y0 = 44;
        rows.forEach(([t, v, col], i) => { const y = y0 + i * rh; App.pen.text(g, t, L - 10, y + rh * .5, { size: 13, align: 'right', base: 'middle' }); g.fillStyle = col; g.fillRect(L, y + 5, Math.max(2, v / top * bw), rh - 12); App.pen.text(g, fmt(v, 1), L + v / top * bw + 8, y + rh * .5, { size: 13, bold: true, base: 'middle' }); });
        const y1 = y0 + rows.length * rh + 14; if (S.ag === 'fdg' && ref) { const T = ['none', 'up to blood', 'up to liver', 'above liver', 'far above'], cw = (w - 28) / 5; T.forEach((t, i) => { const on = spot.dv === i + 1; g.fillStyle = on ? '#f2b01e' : 'rgba(255,255,255,.07)'; g.beginPath(); g.roundRect(14 + i * cw + 2, y1, cw - 4, 42, 5); g.fill(); App.pen.text(g, String(i + 1), 14 + (i + .5) * cw, y1 + 14, { size: 15, bold: true, align: 'center', base: 'middle', color: on ? '#16263b' : undefined }); App.pen.text(g, t, 14 + (i + .5) * cw, y1 + 31, { size: Math.min(11.5, cw / 6.4), align: 'center', base: 'middle', color: on ? '#16263b' : 'rgba(220,232,243,.75)' }); }); if (h - y1 > 62) App.pen.text(g, 'Deauville score, for lymphoma under treatment', 16, y1 + 58, { size: 12, color: 'rgba(220,232,243,.75)' }); }
      }
      // ---------- small lesions ----------
      const terms = () => { const t = N.petTerms({ d: S.d, R: 820, r: S.r * 10, iso: S.iso }); return { ...Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v * 1.25])), breath: .83 * S.resp, post: S.post }; }, FW = () => Math.hypot(...Object.values(terms())), left = D => (1 + 3 * N.recovery(D, FW())) / 4;
      const ball = (r, D, f) => { const s = f / 2.35482, a = r / s, b = D / 2 / s; return a < .06 ? N.recovery(D, f) : .5 * (N.erf((b - a) / Math.SQRT2) + N.erf((b + a) / Math.SQRT2)) - (Math.exp(-((b - a) ** 2) / 2) - Math.exp(-((b + a) ** 2) / 2)) / (a * Math.sqrt(TAU)); };
      let bgn = 0; function phantom() {
        const W = 160, H = 130, px = 2, f = FW(), a = new Float32Array(W * H), rnd = IL.rng(12), g = IL.gaussian(rnd), nz = Float32Array.from(a, () => g()), sm = IL.blur2(nz, W, H, Math.max(.5, Math.hypot(S.post, 3.4) / px / 2.355)), sd = .5 / Math.sqrt(S.cnt), pos = DIA.map((d, i) => [57 * Math.cos((i * 60 - 90) * Math.PI / 180), 57 * Math.sin((i * 60 - 90) * Math.PI / 180)]); let s2 = 0, n2 = 0;
        const base = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i - 79.5) * px, y = (j - 64.5) * px, inside = y < 0 ? (x / 147) ** 2 + (y / 112) ** 2 < 1 : Math.abs(x) < 147 && (y < 40 ? 1 : ((Math.abs(x) - 77) / 70) ** 2 * (Math.abs(x) > 77 ? 1 : 0) + ((y - 40) / 70) ** 2 < 1); base[j * W + i] = inside && Math.hypot(x, y) > 22 ? 1 : 0; }
        const b = IL.blur2(base, W, H, f / 2.355 / px); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i - 79.5) * px, y = (j - 64.5) * px, p = j * W + i; let v = b[p]; pos.forEach((q, k) => { const r = Math.hypot(x - q[0], y - q[1]); if (r < DIA[k] / 2 + 2.2 * f) v += 3 * ball(r, DIA[k], f); }); const e = sm[p] * sd * Math.sqrt(Math.max(v, .05)); if (b[p] > .97 && v < 1.03) { s2 += e * e; n2++; } a[p] = Math.max(0, v + (b[p] > .02 ? e : 0)); }
        bgn = 100 * Math.sqrt(s2 / Math.max(1, n2)); one.set({ a, w: W, h: H, mm: px, wc: 2.2, ww: 4.4, map: 'inv', key: 'ph', win: false }); one.caption('Six balls with the same uptake', 'four times the surroundings, seen as the scanner sees them'); one.marks(pos.map((q, i) => ({ text: DIA[i] + ' mm', at: [q[0] * 1.72 / px + 79.5, q[1] * (q[1] < -50 ? 1.62 : 1.5) / px + 64.5], anchor: 'middle' })));
        const X = Array.from({ length: 71 }, (_, i) => 5 + i * .5); rec.set({ x: { label: 'Diameter (mm)', min: 5, max: 40, ticks: DIA, unit: 'mm', name: 'Diameter' }, y: { label: '% of the true uptake', min: 0, max: 110 }, series: [{ name: 'Middle of the ball', color: 'var(--c5)', width: 2.4, pts: X.map(d => [d, 100 * left(d)]) }], points: DIA.map(d => ({ x: d, y: 100 * left(d), color: 'var(--wax)', bare: true })), marks: [{ y: 100, fade: true }, { x: 2 * f, text: 'twice the blur', fade: true }], legend: false }); rec.caption('How much of the uptake is left', `blur ${fmt(f, 1)} mm in all`); blur.redraw();
      }
      function paintBlur(g, w, h) { const T = terms(), L = Math.min(190, w * .46), top = Math.max(6, ...Object.values(T)) * 1.12, rh = Math.min(28, (h - 66) / TERM.length); TERM.forEach(([k, t], i) => { const y = 42 + i * rh, v = T[k], bw = v / top * (w - L - 62); App.pen.text(g, t, L - 10, y + rh / 2, { size: 12.5, align: 'right', base: 'middle' }); g.fillStyle = k === 'post' ? '#9880ee' : k === 'breath' ? '#3e97ea' : '#7a9f2b'; g.fillRect(L, y + 4, Math.max(1.5, bw), rh - 9); App.pen.text(g, fmt(v, 1), L + bw + 8, y + rh / 2, { size: 12.5, base: 'middle' }); }); if (h - 42 - TERM.length * rh > 18) App.pen.text(g, `mm. Squares add up: ${fmt(FW(), 1)} mm in all`, L, h - 10, { size: 12, color: 'rgba(220,232,243,.8)' }); }
      // ---------- attenuation correction ----------
      let ac = null, good = null; const goAC = c.live(async (draft, stale) => {
        if (draft || !is('ac')) return; const A = CAS[S.cas]; pet.busy(.3); const b = { agent: 'fdg', t: 1, z: A.z, findings: A.f, extra: A.extra ? A.extra.map(e => e.slice(0, 5)) : undefined, n: 100, px: 4, tof: S.tof, time: 180, iter: 3, subsets: 12, post: 5, wantTruth: true, seed: 4 }, [r, t] = await Promise.all([c.run('tracer.pet', { ...b, ...(S.acm === 'no' ? { ac: false } : S.acm === 'ct' ? { acmap: A.acmap, muEdit: A.mu } : {}) }, { pri: 1 }), c.run('tracer.pet', { ...b, noise: false }, { pri: 1 })]); if (stale()) return; pet.busy(null); ac = r; good = t; drawAC(); slice(); c.touch();
      });
      function drawAC() {
        if (!ac || !is('ac')) return; const A = CAS[S.cas], U = ac.unit, a = ac.img.map(v => v / U), s = Float32Array.from(a).sort(), top = S.acm === 'no' ? s[Math.floor(s.length * .996)] : S.cas === 'hip' ? 3 : 6; pet.set({ a, w: 100, h: 100, mm: 4, wc: top / 2, ww: top, map: 'inv', key: 'ac' + S.cas + S.acm, unit: S.acm === 'no' ? '' : 'SUV', dec: 1 }); pet.caption({ no: 'Not corrected', ct: 'Corrected with the CT as taken', good: 'Corrected with a CT that fits' }[S.acm], S.acm === 'no' ? 'skin and lungs too dark, the middle too pale' : A.n); pet.corner('tl', 'R'); const y = A.y / 4 + 49.5; pet.marks([{ line: [[4, y], [95, y]], exact: true, thin: true }]);
        const row = (m, u) => { const o = []; for (let i = 8; i < 92; i++) { let v = 0; for (let e = -1; e <= 1; e++) v += m[(Math.round(y) + e) * 100 + i]; o.push([(i - 49.5) * 4, v / 3 / u]); } return o; }, k = S.acm === 'no' ? (() => { const p = row(good.img, U), q = row(ac.img, U), m = L => L.reduce((t, v) => t + v[1], 0); return m(p) / m(q); })() : 1, T = row(good.img, U), Q = row(ac.img, U).map(q => [q[0], q[1] * k]); prof.caption('Along the yellow line', S.acm === 'no' ? 'scaled to the same total' : 'SUV'); const tall = S.cas === 'hip' ? 3 : 1e9, cut = L => L.map(p => [p[0], Math.min(p[1], tall)]); prof.set({ x: { label: 'Position (mm), right to left', min: -170, max: 170, unit: 'mm', name: 'Position' }, y: { label: 'SUV', min: 0, max: Math.min(tall, Math.max(2.5, ...T.map(q => q[1]), ...Q.map(q => q[1])) * 1.12) }, series: [{ name: 'True', color: 'var(--c0)', dash: true, pts: cut(T) }, { name: 'This picture', color: 'var(--c5)', width: 2.2, pts: cut(Q) }], marks: S.cas === 'hip' ? [{ x: -45, x2: 45, text: 'bladder' }] : [] });
      }
      const inCase = m => { if (!m) return NaN; const A = CAS[S.cas]; let s = 0, n = 0, best = 0; const p = S.cas === 'hip' ? [-88, -2] : [-60, -8]; for (let j = 0; j < 100; j++) for (let i = 0; i < 100; i++) { const x = (i - 49.5) * 4, y = (j - 49.5) * 4, d = Math.hypot(x - p[0], y - p[1]); if (S.cas === 'hip' ? d > 26 && d < 40 : d < 9) { s += m.img[j * 100 + i]; n++; best = Math.max(best, m.img[j * 100 + i]); } } return (S.cas === 'hip' ? s / n : best) / m.unit; };
      // ---------- the number ----------
      const calc = () => { const T = 109.77, h = Math.max(0, 1 - S.leak / 100), up = rise(S.min / 60, .7) / rise(1, .7), g = 9.5 / (4.5 + S.glu) * 10 / 9.5, real = S.suv * up * g, dec = 2 ** (-S.min / T), inBody = S.inj * h * dec, kBq = real * inBody / S.kg, seen = kBq * N.recovery(S.dia, 6.5) + (1 - N.recovery(S.dia, 6.5)) * .8 * inBody / S.kg, ass = S.inj * 2 ** (-Math.max(0, S.min + S.clock) / T), rep = seen / (ass / S.kg), lbm = N.lbm(S.kg, S.cm, S.sex === 'm'); return { real, dec, inBody, kBq, seen, ass, rep, sul: rep * lbm / S.kg, lbm }; };
      function paintBars(g, w, h) { const q = calc(), R_ = [['Uptake of the tumour at 60 min', S.suv, '#1fa08f'], ['SUV in the report', q.rep, '#f2b01e'], ['SUL, for lean body mass', q.sul, '#9880ee']], top = Math.max(8, ...R_.map(r => r[1])) * 1.1, rh = (h - 52) / 3; R_.forEach(([t, v, col], i) => { const y = 40 + i * rh; App.pen.text(g, t, 16, y + 12, { size: 13 }); g.fillStyle = col; g.fillRect(16, y + 20, Math.max(2, v / top * (w - 84)), Math.min(26, rh - 32)); App.pen.text(g, fmt(v, 1), 24 + v / top * (w - 84), y + 20 + Math.min(26, rh - 32) / 2, { size: 15, bold: true, base: 'middle' }); }); }
      function paintChain(g, w, h) { const q = calc(), L = [['Injected', fmt(S.inj) + ' MBq'], ['In the body when the scan starts', fmt(q.inBody) + ' MBq'], ['If it were spread evenly', fmt(q.inBody / S.kg, 2) + ' kBq/ml'], [`Measured in a tumour of ${S.dia} mm`, fmt(q.seen, 1) + ' kBq/ml'], ['The scanner believes in the body', fmt(q.ass) + ' MBq'], ['Reported', 'SUV ' + fmt(q.rep, 1)]], rh = Math.min(34, (h - 46) / L.length); L.forEach(([a, b], i) => { const y = 38 + i * rh, last = i === L.length - 1, off = i === 4 && Math.abs(q.ass / q.inBody - 1) > .02; g.fillStyle = last ? 'rgba(242,176,30,.18)' : 'rgba(255,255,255,.045)'; g.beginPath(); g.roundRect(12, y, w - 24, rh - 5, 5); g.fill(); App.pen.text(g, a, 22, y + (rh - 5) / 2, { size: 13, base: 'middle' }); App.pen.text(g, b, w - 22, y + (rh - 5) / 2, { size: 13.5, bold: true, align: 'right', base: 'middle', color: off ? '#ff9a7a' : last ? '#ffd35a' : undefined }); }); }
      function clockChart() { const q = calc(), X = Array.from({ length: 86 }, (_, i) => 10 + i * 2), C = (k, t) => R.curve('fdg', t / 60)[org[k]], g = 10 / (4.5 + S.glu); time.caption('Uptake over time', 'the tumour climbs while blood and liver fall'); time.set({ x: { label: 'Minutes after the injection', min: 10, max: 180, unit: 'min', name: 'Time' }, y: { label: 'SUV', min: 0, max: Math.max(6, S.suv * 1.65) }, series: [{ name: 'Tumour', color: 'var(--wax)', width: 2.6, pts: X.map(t => [t, S.suv * rise(t / 60, .7) / rise(1, .7) * g]) }, { name: 'Liver', color: 'var(--c2)', pts: X.map(t => [t, C('liver', t)]) }, { name: 'Blood', color: 'var(--c0)', pts: X.map(t => [t, C('blood', t)]) }], marks: [{ x: 55, x2: 75, text: 'agreed time' }, { x: S.min, text: 'your scan', color: 'var(--c1)', row: 1 }] }); }
      // ---------- controls ----------
      const B_ = is.bind(null, 'body');
      c.console(ui.group('What', ui.seg('mode', null, [['body', 'Whole body'], ['size', 'Small lesions'], ['ac', 'CT correction'], ['suv', 'The SUV']])),
        ui.group('Study', ui.seg('ag', 'Tracer', Object.entries(AG).map(([k, a]) => [k, a.n]), { when: () => B_() }), ui.select('fd', null, () => Object.entries(ag().cases).map(([k, q]) => [k, q[0]]), { when: () => B_() }), ui.seg('cas', 'Case', Object.entries(CAS).map(([k, q]) => [k, q.n]), { when: () => is('ac') }), ui.seg('acm', 'Correction', [['no', 'Off'], ['ct', 'CT as taken'], ['good', 'CT that fits']], { when: () => is('ac') }), ui.seg('iso', 'Nuclide', [['F-18', 'F-18'], ['Ga-68', 'Ga-68'], ['Rb-82', 'Rb-82']], { when: () => is('size') }), ui.slider('d', 'Width of the crystal', 2, 7, .5, { unit: 'mm', when: () => is('size') }), ui.slider('inj', 'Injected', 100, 500, 10, { unit: 'MBq', when: () => is('suv') }), ui.slider('kg', 'Weight', 40, 160, 1, { unit: 'kg', when: () => is('suv') }), ui.slider('cm', 'Height', 145, 200, 1, { unit: 'cm', when: () => is('suv') }), ui.seg('sex', 'Lean body mass for', [['m', 'Man'], ['f', 'Woman']], { when: () => is('suv') })),
        ui.group('Scan', ui.slider('min', 'After the injection', 10, 180, 5, { unit: 'min', when: () => B_() || is('suv') }), ui.slider('bed', 'Time per bed position', .5, 6, .5, { unit: 'min', when: () => B_() }), ui.seg('tof', 'Time of flight', [[0, 'Off'], [600, '600 ps'], [400, '400 ps'], [210, '210 ps']], { when: () => B_() || is('ac') }), ui.slider('r', 'Distance from the centre', 0, 25, 1, { unit: 'cm', when: () => is('size') }), ui.slider('resp', 'Breathing movement', 0, 25, 1, { unit: 'mm', when: () => is('size') }), ui.slider('cnt', 'Counts', .25, 4, .05, { log: true, fmt: v => fmt(100 * v) + ' %', when: () => is('size') }), ui.slider('post', 'Smoothing filter', 0, 10, .5, { unit: 'mm', when: () => is('size') }), ui.slider('suv', 'True uptake (SUV)', 1, 12, .5, { when: () => is('suv') }), ui.slider('dia', 'Size of the tumour', 6, 40, 1, { unit: 'mm', when: () => is('suv') })),
        ui.group('Show', ui.seg('fuse', 'Slice', [['both', 'PET on CT'], ['pet', 'PET'], ['ct', 'CT']], { when: () => B_() || is('ac') }), ui.slider('z', 'Level', 660, 1740, 4, { unit: 'mm', when: () => B_() }), ui.toggle('turn', 'Turn the body', { when: () => B_() }), ui.slider('leak', 'Dose left in the arm or syringe', 0, 50, 1, { unit: '%', when: () => is('suv') }), ui.slider('clock', 'Clocks differ by', -30, 30, 1, { unit: 'min', when: () => is('suv') }), ui.slider('glu', 'Blood sugar', 3, 20, .5, { unit: 'mmol/l', when: () => is('suv') })),
        ui.group('Readings', ui.read(() => is('body') ? !spot ? [] : [['Place', spot.name, spot.lesion ? 'warn' : undefined], ['SUVmax', fmt(spot.max, 1)], ['SUVpeak, 1 ml', fmt(spot.peak, 1)], ['Above 41 % of the maximum', spot.mtv === spot.mtv ? fmt(spot.mtv, 1) + ' ml' : 'no clear edge'], ['Volume times mean', spot.mtv === spot.mtv ? fmt(spot.tlg) + ' g' : '–']] : is('size') ? [['Blur in all', fmt(FW(), 1) + ' mm'], ['10 mm ball shows', fmt(100 * left(10)) + ' %', left(10) > .9 ? 'ok' : left(10) < .6 ? 'warn' : undefined], ['17 mm ball shows', fmt(100 * left(17)) + ' %'], ['37 mm ball shows', fmt(100 * left(37)) + ' %'], ['Noise around them', fmt(bgn) + ' %']] : is('ac') ? [[S.cas === 'hip' ? 'Around the metal, true' : 'Metastasis, true', 'SUV ' + fmt(inCase(good), 1)], ['Shown', S.acm === 'no' ? 'no SUV without correction' : 'SUV ' + fmt(inCase(ac), 1), S.acm === 'ct' ? 'warn' : undefined]] : (() => { const q = calc(), e = 100 * (q.rep / S.suv - 1); return [['Reported SUV', fmt(q.rep, 1)], ['Error', (e > 0 ? '+' : '') + fmt(e) + ' %', Math.abs(e) > 10 ? 'warn' : 'ok'], ['SUL', fmt(q.sul, 1)], ['Lean body mass', fmt(q.lbm) + ' kg']]; })())));
      let last = 0; const RUN = ['ag', 'fd', 'min', 'bed', 'tof'];
      return {
        update(d) {
          if (d.has('ag') && !d.first) { if (!ag().cases[S.fd]) S.fd = Object.keys(ag().cases)[0]; S.min = Math.round(R.AGENT[S.ag].t * 60); const e = fd()[1].extra; if (S.ag === 'amy') { S.x = 0; S.y = -20; S.z = 1690; } else if (e) { S.x = e[0][0]; S.y = e[0][1]; S.z = e[0][2]; } else if (S.z > 1500) { S.x = -66; S.y = 8; S.z = 1172; } }
          if (d.has('fd') && !d.has('ag') && !d.first) { const e = fd()[1].extra; if (e && !e.some(q => Math.hypot(q[0] - S.x, q[1] - S.y, q[2] - S.z) < 20)) { S.x = e[0][0]; S.y = e[0][1]; S.z = e[0][2]; } }
          show(); if (is('body')) { if (!V || d.has('mode') && !d.first && !M || RUN.some(k => d.has(k)) && !(d.first && V)) go(); else { find(); mip(); slice(); scale.redraw(); } }
          else if (is('size')) phantom(); else if (is('ac')) { if (d.first || ['mode', 'cas', 'acm', 'tof'].some(k => d.has(k))) goAC(); else { drawAC(); slice(); } } else { clockChart(); bars.redraw(); chain.redraw(); }
        },
        frame(t, dt) { if (!is('body') || !M || !S.turn || App.still.matches) return; ang += dt * 38; const k = Math.round(ang / STEP); if (k !== last) { last = k; mip(); } },
        values: () => { const q = calc(); return { fw: FW(), r10: 100 * left(10), blurT: fmt(FW(), 1) + ' mm', dv: spot && is('body') ? spot.dv : 0, name: spot && is('body') ? spot.name : '', max: spot && is('body') ? spot.max : 0, err: 100 * (q.rep / S.suv - 1), rep: fmt(q.rep, 1), kbq: fmt(q.seen, 1) + ' kBq/ml', half: fmt(100 * q.dec) + ' %', liv: ref ? fmt(ref.liver, 1) : '–' }; },
      };
    },
  });
  const R_ = String.raw;
  App.text.petimg = {
    read: R_`
## Start with the whole body
Look at the turning picture first: it shows the pattern. Then go through the slices and click every spot. **Always hot:** brain, urine, often heart and bowel, slightly liver and spleen. Everything else needs a reason.

## Scans that are bent before they start
| Case | What you see | What to do |
| [[Insulin or a meal\|fd=insulin;mode=body;ag=fdg]] | Muscle and heart dark, tumour pale | Fast 4 to 6 h, no short-acting insulin before the injection |
| [[High blood sugar\|fd=sugar;mode=body;ag=fdg]] | Pale brain and tumour | Above about 11 mmol/l: correct first or accept a weaker scan |
| [[Metformin\|fd=metf;mode=body;ag=fdg]] | Dark bowel wall | Stop for 48 h if the abdomen is the question and the patient's doctor agrees |
| [[Brown fat\|fd=cold;mode=body;ag=fdg]] | Neck, shoulders, beside the spine, both sides alike | Keep warm. On CT there is only fat |
| [[Growth factor\|fd=gcsf;mode=body;ag=fdg]] | All marrow and the spleen | Even, not patchy. Wait two weeks or more after the last dose |

## Lymphoma: the Deauville score
The [[scan before treatment|ag=fdg;fd=lymph;mode=body]] shows where the disease was. The score is given later, [[after two cycles|ag=fdg;fd=after;mode=body;x=6;y=-34;z=1372]] and at the end: compare the hottest remaining spot with blood and liver in the same patient.

- 1 to 3: complete metabolic response in most settings, even if a mass is left on CT
- 4 and 5: still active. Any new lesion that fits lymphoma is also a 5.

## Small lesions read low
[[Six balls, all with the same uptake|mode=size]]. The 10 mm ball looks half as active. A nodule under 8 to 10 mm can be cancer and still look negative. [[Breathing|mode=size;resp=15]] makes it worse at the base of the lung.

## The CT can lie to the PET
- [[Metal|mode=ac;cas=hip;acm=ct]] looks too dense on CT, so the computer multiplies too much: a **false hot rim**. Prove it with the [[uncorrected picture|mode=ac;cas=hip;acm=no]].
- [[Deep breath during the CT|mode=ac;cas=breath;acm=ct]]: the dome of the liver is measured as lung and comes out too cold. A metastasis there may seem to lie in the lung.

## How good must this CT be?
| The CT serves as | UK reference level: CTDIvol, dose length product |
| Map for the correction only (SPECT of the heart) | 2.1 mGy, 36 mGy·cm |
| Map and location (PET, half body) | 4.3 mGy, 400 mGy·cm |
| Full diagnostic scan | As for the CT of that region, and with its own reason |
A map only has to tell fat, water and bone apart. Noise that would ruin a CT report hardly matters. Scan no longer than the PET needs.
Iodine and barium look like bone to the correction. In a vein or in the bowel they raise the uptake by a few per cent, in a dense bolus by more. If in doubt look at the uncorrected picture.

## Other tracers
[[PSMA|ag=psma]], [[DOTATATE|ag=dota]], [[fluoride|ag=naf]], [[amyloid|ag=amy]]. Learn the normal pattern of each first.`,
    physics: R_`
## The standardised uptake value
$$ SUV = \frac{\text{activity in the tissue (kBq/ml)}}{\text{injected activity (MBq)} / \text{weight (kg)}} $$
If the tracer spread evenly, every SUV would be 1. Both activities must belong to the same moment. After [[60 minutes|mode=suv]] of fluorine-18
= is still there | half
of what was injected.

## What bends it
| Cause | Direction | Try it |
| Dose left in the arm | Too low everywhere | [[25 %\|mode=suv;leak=25]] |
| Clocks disagree | 6 % for every 10 min | [[20 min\|mode=suv;clock=20]] |
| Scanned later than last time | Tumour higher, blood lower | [[90 min\|mode=suv;min=90]] |
| Heavy patient | Too high: fat takes up little | [[130 kg\|mode=suv;kg=130]] |
| Small tumour | Too low | [[10 mm\|mode=suv;dia=10]] |
| Sharper reconstruction | SUVmax higher | next section |

$$ SUL = SUV \cdot \frac{\text{lean body mass}}{\text{weight}} $$
SUVmax is one voxel: it goes up with noise and with sharper software. SUVpeak is the mean of 1 ml around it and steadier. A change of less than about 25 to 30 % can be chance.

## Blur
$$ FWHM = 1.25 \sqrt{\left(\tfrac{d}{2}\right)^2 + b^2 + (0.0022 D)^2 + r^2 + p^2} $$
$d$ width of the crystal, $b$ error in finding the crystal, $D$ diameter of the ring, $r$ way of the positron, $p$ depth in the crystal off centre. Squares add up, so the largest term rules.
= Now, with filter and breathing | blurT
- [[Off centre|mode=size;r=20]] photons enter the crystals at a slant.
- [[Rubidium-82|mode=size;iso=Rb-82]] sends its positrons far.

## Why small means pale
A ball blurred by a Gaussian keeps its total but spreads it. In its middle remains
$$ RC = \operatorname{erf}\!\left(\frac{u}{\sqrt2}\right) - \sqrt{\frac{2}{\pi}}\; u\, e^{-u^2/2}, \qquad u = \frac{R}{\sigma} $$
Rule of thumb: below two to three times the blur the uptake reads too low.

## Correction from the CT
The CT works at about 70 keV, PET at 511 keV. Water and lung scale in a straight line; bone, metal and contrast need their own slope, because at 70 keV the photoelectric effect counts and at 511 keV it does not. If software takes metal for very dense bone, it corrects too much.`,
    build: R_`
## SUV from a DICOM file
${'```'}python
import pydicom
from datetime import datetime

def when(day, clock):
    return datetime.strptime(day + clock.split(".")[0], "%Y%m%d%H%M%S")

def suv_factor(ds):
    """Multiply (pixel * slope + intercept) by this. Vendor-neutral case only."""
    assert ds.Units == "BQML", "other units need the maker's own rule"
    assert "ATTN" in ds.CorrectedImage and "DECY" in ds.CorrectedImage
    drug = ds.RadiopharmaceuticalInformationSequence[0]
    dose = float(drug.RadionuclideTotalDose)                     # Bq
    if ds.DecayCorrection == "START":                            # picture is corrected to the start of the series
        start = when(ds.SeriesDate, ds.SeriesTime)               # not Acquisition Time: that differs from bed to bed
        given = when(ds.SeriesDate, drug.RadiopharmaceuticalStartTime)
        dose *= 2 ** (-(start - given).total_seconds() / float(drug.RadionuclideHalfLife))
    elif ds.DecayCorrection != "ADMIN":
        raise ValueError("no usable decay correction")
    return float(ds.PatientWeight) * 1000 / dose                 # g / Bq
${'```'}
Traps: Series Time changes when a series is processed again. Weight is typed by hand (0010,1030). Some makers store the picture in counts and need a private scale factor. Check with a phantom of known activity.

## Segment and measure
${'```'}python
import numpy as np
from scipy import ndimage as ndi

def lesion(suv, seed, voxel_ml, share=0.41):
    """Everything connected to the seed above 41 % of its maximum. Returns SUVmax, volume in ml, total lesion glycolysis."""
    top = suv[tuple(slice(max(0, s - 3), s + 4) for s in seed)].max()
    parts, _ = ndi.label(suv >= share * top)
    mask = parts == parts[tuple(seed)]
    return top, mask.sum() * voxel_ml, suv[mask].mean() * mask.sum() * voxel_ml
${'```'}
The place you click must lie inside the lesion. If the lesion touches the bladder or the heart, the region runs into it: click [[the bladder|mode=body;ag=fdg;fd=none;x=0;y=-17;z=917]] and read the volume.

## One tumour, two scanners
The same tumour gives another SUVmax on another scanner. For trials, scanners are **harmonised**: everybody measures the phantom with balls and chooses the filter so that the recovery falls into an agreed band (EARL in Europe). Many sites reconstruct twice: once sharp for reading, once harmonised for the number.

## Artificial intelligence
- Networks that outline all lesions exist (the autoPET challenge has public FDG and PSMA data). Physiological uptake is their main source of false alarms: they must learn the bladder, not only the tumour.
- A model trained on 60-minute scans of one scanner meets another world at 90 minutes on another. Store uptake time, filter and scanner with every number.
- Networks that make CT-free attenuation maps can fail in patients with metal or one lung. Always keep the uncorrected picture.

## Tags to check in a quality tool
(0010,1030) weight, (0018,1074) dose, (0018,1078) start date and time, (0018,1075) half-life, (0054,1101) attenuation method, (0054,1103) reconstruction method, (0018,1210) filter.`,
    try: [['Find the liver metastasis of the patient with lung cancer and click it', (S, v) => S.mode === 'body' && S.fd === 'lung' && v.name === 'Liver metastasis'], ['Give the first lymphoma scan its Deauville score of 5', (S, v) => S.mode === 'body' && S.fd === 'lymph' && v.dv === 5], ['Bring the 10 mm ball above 90 % of its true uptake', (S, v) => S.mode === 'size' && v.r10 > 90], ['Prove that the hot rim at the metal hip is false', S => S.mode === 'ac' && S.cas === 'hip' && S.acm === 'no'], ['Make the reported SUV 25 % too low without touching the tumour', (S, v) => S.mode === 'suv' && S.suv === 5 && S.dia === 25 && v.err < -24.5]],
  };
})();
