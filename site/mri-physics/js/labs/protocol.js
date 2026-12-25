// Planning a protocol: the scanner's exam card with its picture, its timeline and the goals a real exam has to meet.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, pen } = App, { mr, id, clamp } = IL, DIM = '#93a9c0', OK = '#7fd48a', BAD = '#f0a08c';
  const TYPE = { tse2: '2D turbo spin echo', gre2: '2D gradient echo', gre3: '3D gradient echo', tse3: '3D turbo spin echo' };
  const EX = {
    ms: { n: 'Brain, MS control', region: 'head', c: [0, -1, 1662], H: [1, 0, 0], V: [0, 1, 0], nrm: [0, 0, 1], body: [166, 212], dirs: ['R–L', 'A–P'], mark: 'R', findings: ['plaques'], see: ['plaque', 'wm'], words: ['plaque', 'white matter'], coil: 1, at: 26, goal: { thick: 3, px: 1, cover: 140, time: 240, snr: 15, cnr: 14 },
      start: { type: 'tse2', B0: 1.5, TR: 3000, TE: 100, etl: 8, ref: 150, nx: 192, ny: 192, fov: 240, fovp: 100, over: 0, thick: 5, gap: 20, N: 22, nex: 3, bw: 130, pf: false, R: 1, mb: 1, pd: 'H', fs: false, at: 16 } },
    spine: { n: 'Lumbar spine, T2', region: 'trunk', c: [0, 20, 1085], H: [0, 1, 0], V: [0, 0, -1], nrm: [1, 0, 0], body: [212, 520], dirs: ['A–P', 'H–F'], mark: 'A', findings: [], see: ['csf', 'cord'], words: ['fluid', 'cord'], coil: .8, sens: [90, 95], goal: { thick: 4, px: .9, cover: 56, time: 240, snr: 15, cnr: 25 },
      start: { type: 'tse2', B0: 1.5, TR: 3500, TE: 100, etl: 16, ref: 150, nx: 320, ny: 320, fov: 280, fovp: 100, over: 0, thick: 4, gap: 10, N: 13, nex: 2, bw: 130, pf: false, R: 1, mb: 1, pd: 'V', fs: false, at: 7 } },
    liver: { n: 'Liver, one breath', region: 'trunk', c: [0, 0, 1165], H: [1, 0, 0], V: [0, 1, 0], nrm: [0, 0, 1], body: [312, 212], dirs: ['R–L', 'A–P'], mark: 'R', findings: ['metastases'], see: ['liver', 'met'], words: ['liver', 'metastasis'], coil: .8, still: 18, move: [9, 4], goal: { thick: 4, px: 1.6, cover: 180, time: 18, snr: 18, cnr: 2 },
      start: { type: 'gre3', B0: 1.5, tr: 4.6, te: 2.1, FA: 10, nx: 256, ny: 256, fov: 380, fovp: 80, over: 0, thick: 3.5, gap: 0, N: 56, nex: 1, bw: 400, pf: false, R: 1, mb: 1, pd: 'V', fs: true, at: 24 } },
    child: { n: 'Child that will not lie still', region: 'head', c: [0, -1, 1662], H: [1, 0, 0], V: [0, 1, 0], nrm: [0, 0, 1], body: [166, 212], dirs: ['R–L', 'A–P'], mark: 'R', findings: [], see: ['gm', 'wm'], words: ['grey', 'white matter'], coil: 1, still: 25, move: [4, 9], goal: { thick: 5, px: 1.3, cover: 130, time: 25, snr: 8, cnr: 3 },
      start: { type: 'tse2', B0: 1.5, TR: 4000, TE: 100, etl: 16, ref: 150, nx: 192, ny: 192, fov: 230, fovp: 100, over: 0, thick: 5, gap: 10, N: 24, nex: 1, bw: 200, pf: false, R: 1, mb: 1, pd: 'H', fs: false, at: 16 } },
  };
  const GR = { 1: 1, 2: 1.08, 3: 1.3, 4: 1.75 }, GMID = { 1: 1, 2: 1.15, 3: 1.7, 4: 2.6 }, GM = { 1: 1, 2: 1.04, 3: 1.12, 4: 1.25 };
  /** Everything that follows from a card. */
  function card(q) {
    const E = EX[q.ex], d3 = q.type === 'gre3' || q.type === 'tse3', tse = q.type[0] === 't', dx = q.fov / q.nx, dy = q.fov / q.ny, show = q.fov * q.fovp / 100, P = show * (1 + q.over / 100), all = Math.max(8, Math.round(P / dy)), lines = Math.max(4, Math.ceil(all * (q.pf ? .625 : 1) / q.R)), read = 1000 / q.bw, fs = q.fs ? 12 : 0, o = { d3, tse, dx, dy, show, P, all, lines, read, packs: 1, slots: 1, etl: 1, one: false };
    if (q.type === 'tse2') { o.esp = read + 4; o.etl = Math.min(q.etl, lines); o.block = Math.max(o.etl * o.esp, q.TE + o.esp / 2) + 14 + fs; o.shots = Math.ceil(lines / o.etl); o.base = Math.ceil(q.N / q.mb); o.one = o.shots * q.nex === 1; if (o.one) { o.TR = 2e4; o.slots = o.base; o.time = o.base * o.block / 1000; } else { o.TR = Math.max(q.TR, o.block); o.slots = Math.floor(o.TR / o.block); o.packs = Math.ceil(o.base / o.slots); o.time = o.TR * o.shots * q.nex * o.packs / 1000; } o.TE = Math.max(q.TE, o.esp); }
    else if (q.type === 'gre2') { o.block = q.te + read / 2 + 5 + fs; o.shots = lines; o.base = Math.ceil(q.N / q.mb); o.TR = Math.max(q.TR, o.block); o.slots = Math.floor(o.TR / o.block); o.packs = Math.ceil(o.base / o.slots); o.time = o.TR * lines * q.nex * o.packs / 1000; o.TE = q.te; }
    else if (q.type === 'gre3') { o.nz = Math.ceil(q.N * 1.1); o.TR = Math.max(q.tr, q.te + read / 2 + 1.4); o.block = o.TR; o.shots = lines * o.nz; o.time = o.TR * o.shots * q.nex / 1000; o.TE = q.te; }
    else { o.nz = Math.ceil(q.N * 1.1); o.esp = read + 2; o.etl = q.et3; o.shots = Math.ceil(lines * o.nz / o.etl); o.block = o.etl * o.esp + 20 + fs; o.TR = Math.max(q.TR, o.block + 200); o.time = o.TR * o.shots * q.nex / 1000; o.TE = q.TE; }
    o.seq = tse ? { seq: 'SE', TR: o.TR, TE: o.TE, B0: q.B0, fatsat: q.fs } : { seq: 'GRE', TR: o.TR, TE: o.TE, FA: q.FA, B0: q.B0, fatsat: q.fs, gd: q.ex === 'liver' ? 1 : 0 };
    o.unit = 21.6 * E.coil * q.B0 / 1.5 * dx * dy * q.thick * Math.sqrt(lines * q.nex * (d3 ? o.nz : 1) / q.bw) / GR[q.R] / GM[q.mb]; const tab = mr.table(o.seq), s = k => tab.W[id[k]] + tab.F[id[k]]; o.tab = tab; o.snr = s(E.see[1] === 'met' ? 'liver' : E.see[1]) * o.unit; o.cnr = Math.abs(s(E.see[0]) - s(E.see[1])) * o.unit;
    o.cover = q.N * q.thick * (d3 ? 1 : 1 + q.gap / 100); o.train = tse ? o.etl * o.esp : 0; o.blur = tse ? dy * Math.hypot(1, o.train / (Math.PI * (d3 ? 260 : 80))) : dy; o.px = Math.max(dx, dy); const need = E.body[q.pd === 'H' ? 0 : 1]; o.need = need; o.wrap = Math.max(0, 1 - P / need); o.vox = dx * dy * q.thick;
    o.sar = tse ? mr.sar({ B0: q.B0, pulses: o.etl + .25, FA: d3 ? 60 : q.ref, slices: d3 ? 1 : Math.min(o.base, o.slots) * q.mb, TR: o.one ? o.time * 1000 : o.TR, tau: d3 ? .6 : 3 }) : mr.sar({ B0: q.B0, pulses: 1, FA: q.FA, slices: d3 ? 1 : Math.min(o.base, o.slots) * q.mb, TR: o.TR, tau: 1.5 }); return o;
  }
  const secs = s => s < 90 ? fmt(s, s < 10 ? 1 : 0) + ' s' : fmt(s / 60, 1) + ' min';
  function goals(q, C = card(q)) {
    const g = EX[q.ex].goal, L = [['thick', 'Slice', q.thick, g.thick, 1, v => fmt(v, 1) + ' mm'], ['px', 'Pixel', C.px, g.px, 1, v => fmt(v, 2) + ' mm'], ['cover', 'Covered', C.cover, g.cover, -1, v => fmt(v) + ' mm'], ['time', 'Time', C.time, g.time, 1, secs], ['snr', 'Signal to noise', C.snr, g.snr, -1, v => fmt(v)], ['cnr', 'Contrast to noise', C.cnr, g.cnr, -1, v => fmt(v)], ['sar', 'Heating', C.sar, 3.2, 1, v => fmt(v, 1) + ' W/kg'], ['wrap', 'Phase field', C.P, C.need, -1, v => fmt(v) + ' mm']];
    return L.map(([k, n, v, goal, dir, f]) => ({ k, n, v, goal, dir, txt: f(v), lim: (dir > 0 ? 'max ' : 'min ') + f(goal), ok: dir > 0 ? v <= goal * 1.005 : v >= goal * .995 }));
  }
  const cost = q => goals(q).reduce((s, g) => { const r = g.dir > 0 ? g.v / g.goal : g.goal / g.v, over = Math.max(0, Math.log(r)); return s + (g.ok ? 0 : .35 + 4 * over) + .012 * Math.max(-1, Math.log(r)); }, 0);
  // single changes: name, the key it touches, and the new value
  const next = (L, v, d) => { if (d > 0) return L.find(x => x > v * 1.001); return [...L].reverse().find(x => x < v * .999); }, LIN = [96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 448, 512], TRAIN = [1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 48, 64, 80, 100, 130, 160, 200], WIDE = [80, 100, 130, 160, 200, 260, 320, 400, 500, 650, 800];
  const NAME = { nex: 'Averages', etl: 'Echoes per train', et3: 'Echoes per train', ny: 'Lines', nx: 'Pixels along the readout', thick: 'Slice', N: 'Slices', TR: 'TR', tr: 'TR', R: 'Parallel imaging', mb: 'Slices at once', bw: 'Bandwidth', fovp: 'Phase field', over: 'Oversampling', gap: 'Gap', ref: 'Refocusing angle', pf: 'Half Fourier', pd: 'Phase direction', fov: 'Field of view' };
  function moves(q) {
    const d3 = q.type === 'gre3' || q.type === 'tse3', tse = q.type[0] === 't', M = [], add = (k, v) => { if (v !== undefined && v !== q[k]) M.push({ [k]: v }); }, thin = v => { if (v !== q.thick) M.push({ thick: v, N: clamp(Math.ceil(q.N * q.thick / v), 2, 120) }); };
    for (const d of [1, -1]) { add('nex', clamp(q.nex + d, 1, 8)); add('ny', next(LIN, q.ny, d)); add('nx', next(LIN, q.nx, d)); thin(clamp(q.thick + d * .5, 1, 10)); add('N', clamp(q.N + d * 2, 2, 120)); add('bw', next(WIDE, q.bw, d)); add('R', clamp(q.R + d, 1, 4)); add('fovp', clamp(q.fovp + d * 5, 50, 100)); add('over', clamp(q.over + d * 20, 0, 120)); if (!d3) { add('mb', clamp(q.mb + d, 1, 4)); add('gap', clamp(q.gap + d * 5, 0, 100)); } if (q.type === 'tse2') { add('etl', next(TRAIN, q.etl, d)); add('ref', clamp(q.ref + d * 30, 90, 180)); } if (q.type === 'tse3') add('et3', clamp(q.et3 + d * 40, 40, 240)); if (q.type === 'gre3') add('tr', clamp(q.tr + d * .5, 3, 20)); else add('TR', clamp(Math.round(q.TR * (d > 0 ? 1.25 : .8) / 100) * 100, 100, 12000)); } if (tse || d3) add('pf', !q.pf); return M;
  }
  /** The change that helps most, looking two moves ahead; null when nothing does. */
  function advise(q) {
    const now = cost(q) - 1e-3, first = moves(q).map(m => ({ m, q: { ...q, ...m } })).map(o => ({ ...o, c: cost(o.q) })).sort((a, b) => a.c - b.c); if (!first.length) return null; let best = first[0].c < now ? first[0] : null, bc = best ? best.c : now;
    for (const f of first.slice(0, 24)) { let b = 1e9; for (const m of moves(f.q)) b = Math.min(b, cost({ ...f.q, ...m })); if (b < bc - .02) { bc = b; best = f; } } return best && best.m;
  }
  const show_ = (k, v) => k === 'pf' ? v ? 'on' : 'off' : k === 'TR' || k === 'tr' ? fmt(v, k === 'tr' ? 1 : 0) + ' ms' : k === 'thick' ? fmt(v, 1) + ' mm' : k === 'fovp' || k === 'over' || k === 'gap' ? v + ' %' : k === 'ref' ? v + '°' : k === 'bw' ? v + ' Hz' : String(v);
  const TWICE = [['Averages × 2', q => ({ nex: q.nex * 2 })], ['Lines × 2', q => ({ ny: q.ny * 2 })], ['Readout pixels × 2', q => ({ nx: q.nx * 2 })], ['Slice half as thick', q => ({ thick: q.thick / 2 })], ['Field of view × 1.25', q => ({ fov: q.fov * 1.25 })], ['Bandwidth × 2', q => ({ bw: q.bw * 2 })], ['TR × 2', q => q.type === 'gre3' ? { tr: q.tr * 2 } : { TR: q.TR * 2 }], ['Train × 2', q => q.type === 'tse2' ? { etl: q.etl * 2 } : q.type === 'tse3' ? { et3: q.et3 * 2 } : null], ['Half Fourier', q => ({ pf: true })], ['Parallel factor 2', q => ({ R: 2 })], ['Two slices at once', q => q.type === 'gre3' || q.type === 'tse3' ? null : { mb: 2 }], ['3 T', q => ({ B0: 3 })]];
  const hue = t => { const A = [62, 151, 234], M = [31, 176, 143], Z = [255, 214, 90], f = t < .5 ? t * 2 : t * 2 - 1, a = t < .5 ? A : M, b = t < .5 ? M : Z; return a.map((v, i) => Math.round(v + (b[i] - v) * f)); };
  /** Package and place in the TR of every slice: neighbours never follow each other. */
  function order(q, C) { const L = []; if (C.d3) return Array.from({ length: q.N }, (_, i) => ({ pack: 0, slot: 0, t: i / q.N })); for (let i = 0; i < q.N; i++) { const b = i % C.base, p = b % C.packs, k = (b - p) / C.packs, n = Math.ceil((C.base - p) / C.packs), s = k % 2 ? Math.ceil(n / 2) + (k - 1) / 2 : k / 2; L.push({ pack: p, slot: s, t: n > 1 ? s / (n - 1) : 0, n }); } return L; }

  App.protocol = { EX, card, goals, advise };   // for the tests
  App.station({
    id: 'protocol', title: 'Planning a protocol', nav: 'Planning a protocol', find: 'protocol optimisation trade-off SNR CNR resolution scan time coverage slices per TR packages concatenations rectangular field of view phase oversampling averages NEX NSA bandwidth parallel imaging multiband simultaneous multislice SMS CAIPIRINHA single shot HASTE SSFSE half Fourier 3D partition voxel matrix',
    lede: 'Fill in the scanner’s exam card and watch the price of every change. Four real exams, eight goals each.',
    state: { ex: 'ms', ...EX.ms.start, tr: 5, te: 5, FA: 25, et3: 160, low: 'goal', move: true },
    preset(o) { return o.ex && EX[o.ex] ? { ...EX[o.ex].start, ...o } : o; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.05fr "c d" 1fr / minmax(0,1fr) minmax(0,1fr)'); let ready = false, W = null, C = card(S), O = order(S, C);
      const sc = c.scene('a', { eye: [-420, -640, 1790], at: [0, 0, 1660], up: [0, 0, 1], min: 200, max: 2600, fov: 28, hint: 'Colour: place in the repetition' }), film = c.film('b', { cap: 'Picture', window: false }), tl = c.graphic('c', { cap: 'Where the time goes', paint: timeline, onPick: pickSlot }), gl = c.graphic('d', { cap: 'Goals', paint: (g, w, h) => S.low === 'goal' ? drawGoals(g, w, h) : drawTrade(g, w, h), onPick: (x, y, ph) => { if (ph !== 'down' || S.low !== 'trade') return; const r = TR_.find(q => y >= q.y && y < q.y + q.h); if (r && r.ch) apply(r.ch, r.n); } });
      // ---------- the slices on the patient ----------
      const G = {}, body = r => { if (!G[r]) { const g = G[r] = new T3.Group(); sc.add(g); App.patient3d({ add: o => g.add(o), get gone() { return sc.gone; }, set dirty(v) { sc.dirty = true; } }, r === 'head' ? { pose: 'up', organs: ['brain'], region: 'head', s: 2.4, look: { skin: { base: .02, rim: .4 }, brain: { base: .02, rim: .16 } } } : { pose: 'up', organs: ['bone', 'liver', 'kidney', 'csf'], region: 'trunk', s: 3, look: { skin: { base: .02, rim: .34 }, bone: { base: .02, rim: .16 }, liver: { base: .05, rim: .25 }, kidney: { base: .03, rim: .2 }, csf: { base: .1, rim: .4 } } }); } for (const k in G) G[k].visible = k === r; };
      const fill = new T3.Mesh(new T3.BufferGeometry(), new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .1, side: T3.DoubleSide, depthWrite: false })), rim = new T3.LineSegments(new T3.BufferGeometry(), new T3.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .8 })), box = Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, .9), pic = Sh.screen(256, 256), arr = Sh.arrow(new T3.MeshBasicMaterial({ color: '#ffe14d' }), 3), red = [0, 1].map(() => new T3.Mesh(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ color: '#ff5a3c', transparent: true, opacity: .16, depthWrite: false }))); [fill, rim, box, pic, arr, ...red].forEach(o => { o.frustumCulled = false; sc.add(o); }); pic.renderOrder = 5; let at = [0, 0, 0]; const tg = sc.tag('', () => at);
      const V = { add: (a, b, k = 1) => a.map((v, i) => v + b[i] * k) }, off = i => (i - (S.N - 1) / 2) * S.thick * (C.d3 ? 1 : 1 + S.gap / 100);
      function stack() {
        const E = EX[S.ex], w = S.pd === 'H' ? C.show : S.fov, h = S.pd === 'H' ? S.fov : C.show, pf = [], cf = [], pl = [], cl = []; for (let i = 0; i < S.N; i++) { const m = V.add(E.c, E.nrm, off(i)), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => V.add(V.add(m, E.H, a * w / 2), E.V, b * h / 2)), k = hue(C.d3 ? .2 : O[i].t).map(v => (v / 255) ** 2.2 * (C.packs > 1 && O[i].pack % 2 ? .4 : 1)); if (i < S.at - 1) for (const j of [0, 1, 2, 0, 2, 3]) { pf.push(...q[j]); cf.push(...k); } for (const j of [0, 1, 1, 2, 2, 3, 3, 0]) { pl.push(...q[j]); cl.push(...k); } } const put = (o, p, k) => { o.geometry.dispose(); o.geometry = new T3.BufferGeometry(); o.geometry.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); o.geometry.setAttribute('color', new T3.Float32BufferAttribute(k, 3)); }; put(fill, pf, cf); put(rim, pl, cl);
        const D = S.pd === 'H' ? E.H : E.V, Rr = S.pd === 'H' ? E.V : E.H, m = V.add(E.c, E.nrm, off(S.at - 1)), P = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => V.add(V.add(m, D, a * C.P / 2), Rr, b * S.fov / 2)); Sh.setLine(box, P); box.visible = S.over > 0; const s0 = V.add(V.add(m, Rr, -S.fov / 2 - 16), D, -C.show / 2), s1 = V.add(s0, D, C.show); arr.to(s0, s1); at = V.add(s1, D, 16); tg.text = 'Phase ' + E.dirs[S.pd === 'H' ? 0 : 1];
        const ov = Math.max(0, Math.min(C.need, S.ex === 'spine' && S.pd === 'V' ? S.fov + 180 : 1e9) - C.P) / 2; red.forEach((r, i) => { r.visible = ov > 1; if (!r.visible) return; const s = i ? 1 : -1, p = V.add(m, D, s * (C.P / 2 + ov / 2)), z = [0, 1, 2].map(k => Math.abs(D[k]) * ov + Math.abs(Rr[k]) * S.fov + Math.abs(E.nrm[k]) * Math.max(2, C.cover)); r.position.set(...V.add(p, E.nrm, off((S.N - 1) / 2) - off(S.at - 1))); r.scale.set(...z); }); fill.material.opacity = clamp(1.5 / S.N, .015, .1); sc.invalidate();
      }
      function onto() { if (!W) return; const E = EX[S.ex], g = pic.g, k = document.createElement('canvas'); k.width = W.w; k.height = W.h; const q = k.getContext('2d'), im = q.createImageData(W.w, W.h); for (let p = 0; p < W.img.length; p++) { const v = clamp(W.img[p] / (W.top * 1.1) * 255, 0, 255); im.data[p * 4] = im.data[p * 4 + 1] = im.data[p * 4 + 2] = v; im.data[p * 4 + 3] = v < 10 ? 60 : 235; } q.putImageData(im, 0, 0); g.clearRect(0, 0, 256, 256); g.drawImage(k, 0, 0, 256, 256); pic.flush(); const w = W.w * W.mm, h = W.h * W.mm, m = V.add(E.c, E.nrm, off(S.at - 1)); pic.place(V.add(V.add(m, E.H, -w / 2), E.V, -h / 2), E.H.map(v => v * w), E.V.map(v => v * h)); sc.invalidate(); }
      // ---------- the picture ----------
      const go = c.live(async (draft, stale) => {
        const E = EX[S.ex], q = O[S.at - 1] || O[0], k = C.tse && !C.d3, own = C.one ? q.slot * C.block / 1000 : q.pack * C.TR * C.shots * S.nex / 1000 + q.slot * C.block / 1000, V_ = S.pd === 'V' && S.ex === 'spine';
        const mv = E.still && S.move ? { still: E.still - own, amp: E.move[0], per: E.move[1], lines: C.all, shots: k ? C.shots : C.d3 && C.tse ? C.shots : C.all, tr: C.d3 ? C.time / S.nex / (C.tse ? C.shots : C.all) : C.TR / 1000 * (k ? 1 : C.lines / C.all), nex: S.nex } : null; if (mv && C.one) mv.tr = 0;
        const r = await c.run('mrx.proto', { c: V.add(E.c, E.nrm, off(S.at - 1)), H: E.H, V: E.V, n: E.nrm, ph: S.pd, fov: S.fov, P: C.P, show: C.show, dx: C.dx, dy: C.dy, thick: S.thick, sub: draft || S.thick <= 2 ? 1 : S.thick <= 4 ? 2 : 3, tab: { W: C.tab.W, F: C.tab.F }, B0: S.B0, noise: 1 / C.unit, gmax: GMID[S.R], train: C.tse && !C.d3 ? { etl: C.etl, esp: C.esp, te: C.TE } : null, move: mv, fall: V_ ? [S.fov / 2 + 10, 90] : null, sens: E.sens, region: E.region, findings: E.findings, fine: !draft, seed: 5 + S.at }, { pri: draft ? 2 : 1 }); if (stale() && draft) return; W = r; W.ex = stale() ? '' : S.ex; film.set({ a: r.img, w: r.w, h: r.h, mm: r.mm, wc: r.top * .55, ww: r.top * 1.1, key: S.ex, win: false }); film.caption(E.n, `slice ${S.at} of ${S.N}, ${secs(C.time)}`); film.corner('bl', S.ex === 'spine' ? 'A' : 'R'); onto(); c.touch();
      });
      // ---------- one repetition, one block, the whole scan ----------
      let slots = []; function pickSlot(x, y, ph) { if (ph !== 'down') return; const s = slots.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (s) S.at = s.i + 1; }
      function timeline(g, w, h) {
        const L = 14, B = w - 28, k = h / 250, me = O[S.at - 1] || O[0]; slots = []; let y = 40; const bh = Math.max(18, 27 * k), head = (t, u, yy) => { pen.text(g, t, L, yy, { size: 12, color: '#c5d5e4' }); if (u) pen.text(g, u, w - L, yy, { size: 12, color: DIM, align: 'right' }); };
        if (!C.d3) {
          const T0 = C.one ? C.base * C.block : C.TR, ww = B * C.block / T0; head(C.one ? 'One pass, no repetition' : `One TR of ${fmt(C.TR)} ms`, C.one ? `${C.base} blocks` : S.mb > 1 ? `${S.mb} slices in each block: room for ${C.slots * S.mb}` : `room for ${C.slots}, needed ${S.N}`, y); y += 12; g.strokeStyle = '#34506f'; g.strokeRect(L, y, B, bh); for (let i = 0; i < S.N; i++) { const o = O[i]; if (o.pack !== me.pack || i >= C.base) continue; const x = L + o.slot * ww, q = hue(o.t), on = o.slot === me.slot; g.fillStyle = `rgba(${q},${on ? 1 : .62})`; g.fillRect(x + .5, y + 1, Math.max(1, ww - 1), bh - 2); slots.push({ x, y, w: ww, h: bh, i }); if (ww > 16) pen.text(g, String(i + 1), x + ww / 2, y + bh / 2, { size: 11, align: 'center', color: '#08131f' }); if (on) { g.strokeStyle = '#ffe14d'; g.lineWidth = 2; g.strokeRect(x, y, ww, bh); g.lineWidth = 1; } }
          y += bh + 19;
        } else { head(`Every TR of ${fmt(C.TR, C.tse ? 0 : 1)} ms covers the whole block`, `${C.nz} partitions`, y); y += 12; g.strokeStyle = '#34506f'; g.strokeRect(L, y, B, bh); const n = Math.min(S.N, 60); for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${hue(.2)},${Math.abs(i / n - (S.at - 1) / S.N) < .5 / n ? 1 : .42})`; g.fillRect(L + i * B / n + .5, y + 1, B / n - 1, bh - 2); } y += bh + 19; }
        // the block of one slice
        const T2 = C.d3 ? 260 : 80, eh = Math.max(24, 40 * k), base = y + 12 + eh; if (C.tse) { head(`Train of ${C.etl} echoes, ${fmt(C.train)} ms`, 'yellow: middle of k-space', y); const n = C.etl, dx = B / Math.max(n, C.TE / C.esp + 1), mid = Math.round(C.TE / C.esp) - 1; if (n <= 60) for (let i = 0; i < n; i++) { const x = L + (i + .5) * dx, a = eh * Math.exp(-(i + 1) * C.esp / T2 / 1.2), P = []; for (let q = -1; q <= 1; q += .1) P.push([x + q * dx * .42, base - a * Math.exp(-q * q * 5)]); pen.line(g, P, { color: i === mid ? '#ffe14d' : '#1fb08f', width: i === mid ? 2.2 : 1.3 }); } else { const P = [[L, base]]; for (let i = 0; i <= 60; i++) P.push([L + i / 60 * n * dx, base - eh * Math.exp(-i / 60 * C.train / T2 / 1.2)]); P.push([L + n * dx, base]); pen.line(g, P, { close: true, fill: 'rgba(31,176,143,.35)', color: '#1fb08f' }); const x = L + mid * dx; pen.line(g, [[x, base], [x, base - eh]], { color: '#ffe14d', width: 2 }); } } else { head('One line for each pulse', `TE ${fmt(C.TE, 1)} ms`, y); const x = L + B * .2, x1 = x + B * .6 * clamp(C.TE / C.TR, .1, .8), P = []; for (let q = -1; q <= 1; q += .04) P.push([x1 + q * B * .1, base - eh * .7 * Math.exp(-q * q * 6) * Math.abs(Math.cos(q * 14))]); g.fillStyle = '#dd5c86'; g.fillRect(x - 4, base - eh * .5, 8, eh * .5); pen.line(g, P, { color: '#ffe14d', width: 1.8 }); }
        pen.line(g, [[L, base], [L + B, base]], { color: '#34506f', width: 1 }); y = base + 17;
        // the whole scan
        const E = EX[S.ex], Tm = Math.max(C.time, E.still || 0, E.goal.time) * 1.02, X = t => L + t / Tm * B, n = C.packs * S.nex; head('The whole scan', secs(C.time), y); y += 11; for (let i = 0; i < n; i++) { const a = X(i * C.time / n), b = X((i + 1) * C.time / n); g.fillStyle = Math.floor(i / S.nex) % 2 ? '#2f6ea6' : '#3e97ea'; g.fillRect(a + .5, y, Math.max(1, b - a - 1), bh * .7); } const x = X(E.goal.time); pen.line(g, [[x, y - 3], [x, y + bh * .7 + 3]], { color: '#ffe14d', width: 2 }); if (E.still && S.move && C.time > E.still) { g.fillStyle = 'rgba(255,90,60,.4)'; g.fillRect(X(E.still), y, X(C.time) - X(E.still), bh * .7); } y += bh * .7 + 13;
        const fml = C.one ? `${C.base} × ${fmt(C.block)} ms` : C.d3 ? C.tse ? `${C.shots} trains × ${fmt(C.TR)} ms` : `${C.lines} lines × ${C.nz} × ${fmt(C.TR, 1)} ms` : `${C.shots} ${C.tse ? 'trains' : 'lines'} × ${fmt(C.TR / 1000, 1)} s` + (S.nex > 1 ? ` × ${S.nex} averages` : '') + (C.packs > 1 ? ` × ${C.packs} packages` : ''); if (y < h - 4) pen.text(g, fml, L, y, { size: 12, color: C.packs > 1 ? '#ffe14d' : DIM });
      }
      // ---------- goals and the price list ----------
      let TR_ = []; function drawGoals(g, w, h) {
        const Q = goals(S, C), top = 47, rh = (h - top - 6) / Q.length, x0 = Math.min(116, w * .3), x1 = w - 74, X = r => x0 + clamp(r, 0, 2) / 2 * (x1 - x0); Q.forEach((q, i) => { const y = top + rh * (i + .5), r = q.k === 'wrap' ? q.v / q.goal : q.v / q.goal, on = q.k === 'wrap' && W ? q.ok || W.wrap < .004 : q.ok; pen.text(g, q.n, 12, y, { size: 12, color: '#c5d5e4' }); g.fillStyle = '#1b2f48'; g.fillRect(x0, y - rh * .2, x1 - x0, rh * .4); g.fillStyle = on ? 'rgba(127,212,138,.75)' : 'rgba(240,120,90,.85)'; g.fillRect(x0, y - rh * .2, X(r) - x0, rh * .4); pen.line(g, [[X(1), y - rh * .34], [X(1), y + rh * .34]], { color: '#ffe14d', width: 2 }); pen.text(g, q.txt, w - 10, y - (rh > 25 ? 6 : 0), { size: 12, color: on ? OK : BAD, align: 'right', bold: !on }); if (rh > 25) pen.text(g, q.lim, w - 10, y + 7, { size: 10.5, color: DIM, align: 'right' }); });
      }
      function drawTrade(g, w, h) {
        TR_ = []; const col = [w * .5, w * .64, w * .78, w * .93], top = 46, rows = TWICE.map(([n, f]) => [n, f(S)]).filter(r => r[1]), rh = (h - top - 4) / rows.length; ['Signal', 'Detail', 'Time', 'Heat'].forEach((t, i) => pen.text(g, t, col[i], 37, { size: 11.5, color: DIM, align: 'right' })); rows.forEach(([n, f], i) => { const y = top + rh * (i + .5), D = card({ ...S, ...f }), R = [D.snr / C.snr, C.vox / D.vox, D.time / C.time, D.sar / C.sar], good = [1, 1, -1, -1]; if (i % 2 === 0) { g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(6, y - rh / 2, w - 12, rh); } pen.text(g, n, 12, y, { size: 12, color: '#9cc9f5' }); R.forEach((r, j) => { const s = Math.log(r) * good[j], c_ = Math.abs(s) < .03 ? DIM : s > 0 ? OK : BAD; pen.text(g, Math.abs(Math.log(r)) < .03 ? '–' : '× ' + fmt(r, 2), col[j], y, { size: 12, color: c_, align: 'right' }); }); TR_.push({ y: y - rh / 2, h: rh, ch: f, n }); });
      }
      const LIMS = { nex: [1, 8], ny: [96, 512], nx: [96, 512], thick: [1, 10], fov: [120, 480], bw: [80, 800], TR: [100, 12000], tr: [3, 20], etl: [1, 200], et3: [40, 240] }, STEP = { thick: .5, tr: .1, bw: 10, fov: 10, TR: 100, ny: 32, nx: 32 }; function apply(ch, n) { for (const k in ch) { let v = ch[k]; if (LIMS[k]) v = clamp(STEP[k] ? Math.round(v / STEP[k]) * STEP[k] : v, ...LIMS[k]); S[k] = v; } App.toast(n); }
      function suggest() { const m = advise({ ...S }); if (!m) { App.toast(goals(S).every(g => g.ok) ? 'All goals are met. No single step makes it better.' : 'No single step helps. Try another sequence.'); return; } App.toast(Object.keys(m).map(k => `${NAME[k]}: ${show_(k, S[k])} → ${show_(k, m[k])}`).join(', ')); Object.assign(S, m); }
      // ---------- controls ----------
      const D2 = () => S.type === 'tse2' || S.type === 'gre2', TS = () => S.type[0] === 't';
      c.console(ui.group('Exam', ui.seg('ex', null, Object.entries(EX).map(([k, v]) => [k, v.n])), ui.row(ui.button('Suggest one step', suggest, { go: true }), ui.button('Start again', () => Object.assign(S, EX[S.ex].start), { small: true })), ui.seg('low', 'Below', [['goal', 'Goals'], ['trade', 'Price list']]), ui.toggle('move', 'Patient moves in the end', { when: () => !!EX[S.ex].still })),
        ui.group('Sequence', ui.select('type', null, Object.entries(TYPE)), ui.seg('B0', 'Field', [[1.5, '1.5 T'], [3, '3 T']]), ui.slider('TR', 'Repetition, TR', 100, 12000, 100, { unit: 'ms', log: true, when: () => S.type !== 'gre3' }), ui.slider('tr', 'Repetition, TR', 3, 20, .1, { unit: 'ms', dec: 1, when: () => S.type === 'gre3' }), ui.slider('TE', 'Echo time, TE', 10, 250, 5, { unit: 'ms', when: TS }), ui.slider('te', 'Echo time, TE', 1, 30, .1, { unit: 'ms', dec: 1, when: () => !TS() }), ui.slider('FA', 'Flip angle', 3, 90, 1, { unit: '°', when: () => !TS() }), ui.slider('etl', 'Echoes per train', 1, 200, 1, { log: true, when: () => S.type === 'tse2' }), ui.slider('et3', 'Echoes per train', 40, 240, 5, { when: () => S.type === 'tse3' }), ui.slider('ref', 'Refocusing angle', 90, 180, 5, { unit: '°', when: () => S.type === 'tse2' }), ui.toggle('fs', 'Fat suppression')),
        ui.group('Body', ui.slider('at', 'Slice shown', 1, 120, 1, { fmt: v => Math.min(v, S.N) + ' of ' + S.N }), ui.slider('N', 'Slices', 2, 120, 1), ui.slider('thick', 'Thickness', 1, 10, .5, { unit: 'mm', dec: 1 }), ui.slider('gap', 'Gap', 0, 100, 5, { unit: '%', when: D2 }), ui.slider('fov', 'Field of view', 120, 480, 10, { unit: 'mm' }), ui.slider('fovp', 'Phase field', 50, 100, 5, { unit: '%' }), ui.slider('over', 'Oversampling', 0, 120, 10, { unit: '%' }), ui.seg('pd', 'Phase direction', () => [['H', EX[S.ex].dirs[0]], ['V', EX[S.ex].dirs[1]]])),
        ui.group('Detail and speed', ui.slider('nx', 'Pixels along the readout', 96, 512, 32), ui.slider('ny', 'Lines', 96, 512, 32), ui.slider('nex', 'Averages', 1, 8, 1), ui.slider('bw', 'Bandwidth', 80, 800, 10, { unit: 'Hz/pixel', log: true }), ui.toggle('pf', 'Half Fourier'), ui.seg('R', 'Parallel imaging', [[1, 'Off'], [2, '2'], [3, '3'], [4, '4']]), ui.seg('mb', 'Slices at once', [[1, '1'], [2, '2'], [3, '3'], [4, '4']], { when: D2 })),
        ui.group('Consequences', ui.read(() => { const E = EX[S.ex], o = goals(S, C).filter(g => !g.ok).length, L = [['Goals still open', o ? String(o) : 'none', o ? 'warn' : 'ok'], ['Voxel', `${fmt(C.dx, 2)} × ${fmt(C.dy, 2)} × ${fmt(S.thick, 1)} mm`], ['Lines measured', String(C.lines)]]; if (!C.d3) L.push(['Slices per TR', C.one ? 'one pass' : String(C.slots * S.mb)], ['Packages', String(C.packs), C.packs > 1 ? 'warn' : undefined]); if (C.tse && !C.d3) L.push(['Pixel with blur', fmt(C.blur, 2) + ' mm', C.blur > 1.6 * C.dy ? 'warn' : undefined]); L.push(['Signal of ' + E.words[E.see[1] === 'met' ? 0 : 1], fmt(C.snr) + ' × noise']); if (W && W.wrap > .004) L.push(['Folded in', fmt(100 * W.wrap) + ' %', 'warn']); return L; })));
      ready = true; const EYE = { head: [[-370, -560, 2010], [0, 0, 1650]], trunk: [[-720, -1130, 1760], [0, 6, 1130]] };
      const val = () => { const Q = goals(S, C); return { open: Q.filter(g => !g.ok).length, time: C.time, packs: C.packs, clean: !!W && W.ex === S.ex && W.wrap < .004, lines: String(C.lines), per: C.one ? 'one pass' : C.d3 ? 'the whole block at once' : `${C.slots * S.mb}`, snr: fmt(C.snr), T: secs(C.time), blur: fmt(C.blur, 2) + ' mm', px: fmt(C.dy, 2) + ' mm' }; };
      return {
        update(d) {
          if (d.has('ex') && !d.first) Object.assign(S, EX[S.ex].start); if (d.has('type') && !d.first) { if (S.type === 'gre2') { S.TR = Math.min(S.TR, 400); S.te = 5; S.FA = 60; } if (S.type === 'gre3') { S.tr = 5; S.te = 2.1; S.FA = 10; S.gap = 0; S.bw = Math.max(S.bw, 260); } if (S.type === 'tse3') { S.bw = Math.max(S.bw, 500); S.gap = 0; S.TR = 3000; } if (S.type === 'tse2') S.TR = Math.max(S.TR, 2500); } if (S.at > S.N) S.at = S.N;
          C = card(S); O = order(S, C); if (d.first || d.has('ex')) { const r = EX[S.ex].region; body(r); sc.look(...EYE[r], d.first ? 0 : 700); } gl.caption(S.low === 'goal' ? 'Goals' : 'Price list', S.low === 'goal' ? 'yellow line: what the exam needs' : 'click a line to do it'); stack(); if (d.first || [...d].some(k => k !== 'low')) go(); tl.redraw(); gl.redraw();
        },
        values: val, close() { [fill, rim].forEach(o => o.geometry.dispose()); },
      };
    },
  });

  const R = String.raw;
  App.text.protocol = {
    read: R`
## Decide in this order
1. **What must the picture show?** This sets the contrast: TR, TE, fat suppression. Do not trade it away later.
2. **How much body?** Slices × (thickness + gap).
3. **How small is the thing you look for?** At least two pixels must fit across it.
4. **How long can this patient lie still?**
5. Then repair the signal with the time that is left.

Pick an exam and close the goals one by one: [[MS control|ex=ms]], [[lumbar spine|ex=spine]], [[liver in one breath|ex=liver]], [[restless child|ex=child]].
= Goals still open | open

## When something is wrong
| Problem | First try | Price |
| Too noisy | Thicker slice, lower bandwidth, averages, better coil | Detail, chemical shift, time |
| Too slow | Longer train, parallel imaging, half Fourier | Blur, noise |
| Too few slices in one TR | Longer TR, shorter train, two slices at once | Time, heating |
| [[Body folds in\|ex=spine]] | Oversampling, other phase direction | Time |
| Too hot | Smaller refocusing angle, longer TR, fewer slices | Contrast, time |
| [[Patient moves\|ex=child]] | One single shot per slice | Noise, blur |

! Averages are the most expensive way to a better signal-to-noise ratio: twice the time for 1.4 times as much.

## Three ways to a fast scan
- **Single shot** (HASTE, SSFSE): [[all lines of a slice in one train|ex=child;etl=200;pf=true;bw=500;fovp=80;TE=90]]. Every slice is frozen, but blurred along the phase direction.
- **Simultaneous multislice** (SMS, multiband, HyperBand): [[two or three slices with one pulse|ex=ms;mb=2;N=44;thick=3;gap=10;etl=16;TR=5000;nex=1;nx=256;ny=256;fovp=80]]. The coils separate them. Up to eight are used for functional MRI of the brain. Ideal when a long TR is needed anyway: diffusion, T2, functional MRI.
- **3D** (VIBE, LAVA, THRIVE; SPACE, CUBE, VISTA): [[every pulse serves the whole block|ex=liver]]. Thin slices without gaps, to be cut in any direction. One movement spoils all of it.

## The other fields of the card
| Field | Why |
| Rectangular field | A head is narrower than long: fewer lines, same pixel |
| Oversampling | Measures more body than it shows, so nothing folds in |
| Gap | Slice edges are not sharp. Without a gap neighbours disturb each other |
| Phase direction | Decides where ghosts of flow, breathing and swallowing go |`,
    physics: R`
## Signal and noise
$$ SNR \propto B_0 \cdot \Delta x\, \Delta y\, \Delta z \cdot \sqrt{\frac{N_{lines} \cdot N_{averages} \cdot N_{partitions}}{BW}} \cdot \frac{1}{g} $$
Under the root stands the time during which the receiver listens. Outside it are the field, the size of the voxel and the price of parallel imaging, $g$.
= Lines measured | lines
= Signal to noise now | snr

Halve the pixel in both directions at the same bandwidth per pixel, and the voxel is a quarter. Twice as many lines win back a factor of 1.4. The rest, 2.8, takes 8 averages, and 8 averages of twice the lines make the scan **sixteen** times as long. See [[the price list|low=trade]]; a click carries the change out.

## How many slices fit
$$ N_{slices} = \frac{TR}{ETL \cdot ESP + t_{extra}} \cdot MB $$
rounded down. $ESP$: time from echo to echo, $MB$: slices at once.
= Slices per TR | per
One slice too many starts a second package and **doubles** the scan time. Look for this jump first when a scan takes too long.

## The whole time
$$ T = TR \cdot \frac{N_{lines}}{ETL} \cdot N_{averages} \cdot N_{packages} \qquad T_{3D} = TR \cdot \frac{N_{lines} \cdot N_{partitions}}{ETL} \cdot N_{averages} $$
= Now | T

## Parallel imaging is not multislice
| | Parallel imaging, $R$ | Slices at once, $MB$ |
| Leaves out | Lines | Nothing |
| Signal | $1/(g \sqrt{R})$ | $1/g$ |
| Speeds up | Every scan | Only scans with a TR full of slices |
| Limited by | Number of coil elements in the phase direction | Coil elements along the slices, heating |

Slices at once are shifted against each other (CAIPIRINHA), so that the coils tell them apart more easily.

## Blur of a long train
Late echoes are weak. The lines they fill are damped, and a damped k-space means a wide point:
$$ \Delta y' = \Delta y \sqrt{1 + \left( \frac{ETL \cdot ESP}{\pi\, T_2} \right)^2} $$
= Pixel on the card | px
= Pixel with blur | blur
Tissue with a short T2, such as muscle and white matter, blurs most. Fluid stays sharp. Refocusing pulses with changing angles keep the signal of a 3D train alive for much longer: see [[echo trains|@steady:mode=train]].`,
    build: R`
## A card that fills itself in
With formulas for time and signal, a protocol is an optimisation problem. Few choices per field: try them all.
${'```'}python
import numpy as np
from itertools import product

def card(ny, nex, etl, R, thick, bw=130, tr=5000, fov=240, phase=0.8, cover=140, gap=0.1, b0=1.5):
    lines = int(np.ceil(ny * phase / R))
    esp = 1000 / bw + 4                                  # ms
    block = etl * esp + 14                               # ms for one slice
    slices = int(np.ceil(cover / (thick * (1 + gap))))
    packs = int(np.ceil(slices / (tr // block)))
    seconds = tr / 1000 * np.ceil(lines / etl) * nex * packs
    g = {1: 1.0, 2: 1.08, 3: 1.3}[R]
    voxel = (fov / ny) ** 2 * thick
    snr = 21.6 * 0.2 * b0 / 1.5 * voxel * np.sqrt(lines * nex / bw) / g
    blur = fov / ny * np.hypot(1, etl * esp / (np.pi * 80))
    return seconds, snr, blur, slices, packs

best = None
for ny, nex, etl, R in product((192, 256, 320), (1, 2, 3, 4), (8, 12, 16, 20, 24, 32), (1, 2, 3)):
    s, snr, blur, n, p = card(ny, nex, etl, R, thick=3)
    if s <= 240 and 240 / ny <= 1.0 and blur <= 1.3 and (best is None or snr > best[0]):
        best = (snr, s, ny, nex, etl, R, n, p)
print("SNR %.0f in %.0f s: matrix %d, %d averages, train %d, R %d, %d slices in %d packages" % best)
${'```'}
The button **Suggest one step** does the same more cheaply: it tries every single change, looks one change further, and takes the best start. Such a search finds the nearest good card, not always the best one.

## Read the real resolution
| Tag | Field |
| (0028,0030) PixelSpacing | Size of the *stored* pixel, often interpolated |
| (0018,1310) AcquisitionMatrix | Pixels and lines as measured |
| (0018,0093) PercentSampling | Lines measured, as a share of full resolution |
| (0018,0094) PercentPhaseFieldOfView | Rectangular field |
| (0018,0083) NumberOfAverages | Averages |
| (0018,9069) ParallelReductionFactorInPlane | $R$, enhanced MR |
| (0018,9073) AcquisitionDuration | Seconds |

A picture stored with 0.47 mm may have been measured with 0.94 mm. For radiomics, for training a network and for super-resolution studies, compute the measured size and keep it next to the stored one.

## Pitfalls for software
- Slices at once have no standard field in classic MR headers. The makers hide the factor in private tags. The acquisition times give it away: slices with the **same time** were excited together.
- Slice timing matters for functional MRI: a package may lie a whole TR after its neighbour.
- Compare protocols by voxel, time and contrast, not by the name of the sequence. The same name means different things on two scanners.`,
    try: [['Meet every goal of the MS control', (S, v) => S.ex === 'ms' && v.open === 0], ['Fit the liver into one breath with every goal met', (S, v) => S.ex === 'liver' && v.open === 0], ['Scan the restless child before it moves, with every goal met', (S, v) => S.ex === 'child' && v.open === 0], ['Stop the body from folding into the spine picture', (S, v) => S.ex === 'spine' && S.pd === 'V' && v.clean], ['Use two slices at once to get a brain of 40 slices or more into one package', (S, v) => S.mb >= 2 && S.N >= 40 && v.packs === 1 && S.ex === 'ms']],
  };
})();
