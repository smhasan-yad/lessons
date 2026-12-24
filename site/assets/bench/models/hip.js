// An infant hip under the ultrasound probe: pelvis, cartilage, joint and muscles of a baby of about six weeks, with a linear probe and its scan plane.
// All shapes come from _hip.js, which also computes the ultrasound picture. Sizes and sources are listed there and in hip.words.js.
// Right hip seen from the front: +x to the midline, +y to the head, +z to the front. The cut at z = 0 is Graf's standard plane.
(function () {
  'use strict';
  const H = window.HIP, MM = H.MM, S = H.SKIN, X0 = S - .4, WIDE = 42, DEEP = 42;
  const A = [0, .5], B = [.12, .6], C = [.24, .74], E = [.36, .86], F = [.46, 1];
  // ---------- solids, made once for each type of hip ----------
  Kit.surfaces.gelx = ['#cfe8f2', .08, 0, 'none', 1, 0, 0, 0, { clear: .3 }];
  const store = {}, waits = {}, keyOf = t => typeof t === 'object' ? JSON.stringify(t) : t || 'Ia', put = (t, s) => { const old = Object.keys(store).filter(k => k !== 'Ia' && k !== keyOf(MACHINES.hip.type)); if (old.length > 3) delete store[old[0]]; s.h = H.make(t); return store[keyOf(t)] = s; };
  /** The nets of a hip, made now (the page waits) or fetched before with bring. */
  const solids = t => { const s = store[keyOf(t)]; if (s) return s; const P = H.parts(t), o = {}; for (const k in P) o[k] = P[k] && Kit.G.field(P[k][0], P[k][1], { box: P[k][2] }); return put(t, o); };
  /** Make them beside the page, so that it stays smooth. */
  const bring = t => store[keyOf(t)] ? Promise.resolve() : waits[keyOf(t)] || (waits[keyOf(t)] = H.nets(t, Kit.G.field).then(s => { put(t, s); delete waits[keyOf(t)]; }));
  // ---------- where the probe is at moment u ----------
  const leg = Bench.leg, state = (u, s) => {
    const on = leg(u, .1, 1), q = { slide: 7.5 * (1 - leg(u, 1.1, 1.95)) + (s.slide || 0) / MM, up: (s.up || 0) / MM, turn: -17 * (1 - leg(u, 2.1, 2.95)) + (s.turn || 0), tilt: -5 * (1 - leg(u, 3.1, 3.9)) * leg(u, 1.95, 2.6) + (s.tilt || 0) }, h = H.make(s.type || 'Ia'), pl = H.plane(q, { wide: WIDE, depth: DEEP }), see = H.look(h, pl);
    return { u, on, q, h, pl, see, lines: leg(u, 4.1, 4.9), off: 17 * (1 - on), type: s.type || 'Ia' };
  };
  const mapped = (pl, off) => { const { at, u, v } = pl, n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return (x, y, z, o) => { const a = 5 - y, d = x - X0 - off; for (let i = 0; i < 3; i++) o[i] = at[i] + u[i] * a + v[i] * d + n[i] * z; }; };
  /** Points of the picture (mm along the probe, mm deep) in the model. */
  const inBody = (pl, p) => { const a = p[0] - pl.wide / 2; return [0, 1, 2].map(i => pl.at[i] + pl.u[i] * a + pl.v[i] * p[1]); };
  const linesOf = st => {
    const e = st.see, L = {}; if (!e.wing || !e.ll || !e.rim) return L; const K = e.wing.k, B0 = e.wing.b, at = a => [a, K * a + B0]; const dir = (p, q, l) => { const t = l / Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
    L.base = [at(Math.max(1, e.wing.from)), at(Math.min(st.pl.wide - 2, e.ll[0] + 9))]; L.roof = [dir(e.rim, e.ll, 15), dir(e.ll, e.rim, Math.hypot(e.ll[0] - e.rim[0], e.ll[1] - e.rim[1]) + 9)]; if (e.lab) L.cart = [dir(e.lab, e.rim, Math.hypot(e.lab[0] - e.rim[0], e.lab[1] - e.rim[1]) + 5), dir(e.rim, e.lab, 15)]; return L;
  };

  // ---------- the picture on the monitor ----------
  const memo = { cv: document.createElement('canvas') }; const COL = { base: '#7cc4ff', roof: '#ffd54a', cart: '#ff8fb0' };
  const develop = (cv, r) => { cv.width = r.W; cv.height = r.H; const c = cv.getContext('2d'), im = c.createImageData(r.W, r.H); for (let i = 0; i < r.px.length; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = r.px[i]; im.data[i * 4 + 3] = 255; } c.putImageData(im, 0, 0); };
  const paint = st => (g, w, h, seed, Bn, Mn) => {
    const W = Math.min(320, w), Hh = Math.round(W * h / w), q = st.pl.q, key = [keyOf(st.type), q.slide, q.up, q.turn, q.tilt].map(v => typeof v === 'number' ? v.toFixed(2) : v).join() + W; memo.bench = Bn; memo.mon = Mn;
    if (memo.key !== key) { memo.key = key; memo.cam = memo.cam || H.camera(r => { develop(memo.cv, r); if (memo.mon) memo.mon.fresh = true; if (memo.bench) memo.bench.touch(true); }); memo.cam.snap({ hip: st.type, q, W, H: Hh, wide: WIDE, depth: DEEP }); }
    g.imageSmoothingEnabled = true; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalAlpha = st.on; g.drawImage(memo.cv, 0, 0, w, h); g.globalAlpha = 1;
    if (st.lines > .02) { const L = linesOf(st), sx = w / st.pl.wide, sy = h / st.pl.depth; g.lineWidth = w / 190; g.lineCap = 'round'; Object.keys(L).forEach((k, i) => { const t = Math.min(1, Math.max(0, st.lines * 3 - i)); if (!t) return; const [a, b] = L[k]; g.strokeStyle = COL[k]; g.beginPath(); g.moveTo(a[0] * sx, a[1] * sy); g.lineTo((a[0] + (b[0] - a[0]) * t) * sx, (a[1] + (b[1] - a[1]) * t) * sy); g.stroke(); }); }
  };
  const KINDS = [['Ia', 'Ia'], ['Ib', 'Ib'], ['IIa+', 'IIa+'], ['IIa-', 'IIa\u2212'], ['IIb', 'IIb'], ['IIc', 'IIc'], ['D', 'D'], ['III', 'III'], ['IV', 'IV']], CHANGE = ['ilium', 'crest', 'pubis', 'ischium', 'tri', 'shaft', 'head', 'nucleus', 'labrum', 'roof', 'ligament', 'pulvinar', 'capsule', 'fold', 'minimus', 'medius', 'subcutis', 'skin', 'gel'];
  const SCAN = ['case', 'lens', 'mark', 'cable'], PLANE = ['plane', 'base', 'bony', 'cartl'];

  MACHINES.hip = {
    id: 'hip', ready: s => bring(s && s.type || 'Ia'), unit: MM, floor: -53, ao: .02, dot: .3, type: 'Ia', solids, bring, state, linesOf, inBody, KINDS, CHANGE, COL, WIDE, DEEP, develop,
    view: { dir: [-.62, .3, 1], open: [-.42, .3, 1], laid: [.02, 1, .5], cut: [-.05, .08, 1], list: ['ilium', 'crest', 'pubis', 'ischium', 'shaft', 'head', 'medius', 'subcutis'], list2: ['ilium', 'pubis', 'ischium', 'shaft', 'head', 'roof', 'capsule', 'minimus', 'medius', 'subcutis', 'skin'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 12 },
    systems: [['bone', 'Bone'], ['gris', 'Cartilage'], ['joint', 'Joint'], ['wrap', 'Muscle and skin'], ['scan', 'Probe']],
    build(K) {
      const s = solids(this.type), [cx, cy, cz] = s.h.C, L = s.h.L, P = (id, o, m, g) => K.part(id, o, p => { if (g) p.put(m, g); else p.ball(m, .01, [cx, cy, cz], { n: 6 }); });
      P('ilium', { cut: true, sys: 'bone', t: C, to: [10, 22, 0], pin: [-.4, 24, 6], look: [-.8, .3, 1] }, 'bone', s.ilium);
      P('crest', { cut: true, sys: 'gris', t: C, to: [10, 34, 0], pin: [-2, 37.5, 4], look: [-.6, .5, 1] }, 'cartilage#a9c7dc', s.crest);
      P('pubis', { cut: true, sys: 'bone', t: C, to: [24, -4, 14], pin: [22, 0, 17], look: [.2, .3, 1] }, 'bone', s.pubis);
      P('ischium', { cut: true, sys: 'bone', t: C, to: [22, -20, -14], pin: [14, -20, -7], look: [-.4, .1, 1] }, 'bone', s.ischium);
      P('tri', { cut: true, sys: 'gris', t: C, to: [30, 8, 0], pin: [13, 6, 3], look: [-.4, .3, 1] }, 'cartilage#8fb8d4', s.tri);
      P('roof', { cut: true, sys: 'gris', t: C, to: [-9, 4, 0], pin: [-2, L[1] + 1.6, 3], look: [-1, .4, .7] }, 'cartilage#b9d6e6', s.roof);
      P('labrum', { cut: true, sys: 'gris', t: C, to: [-19, 5, 0], pin: [L[0], L[1], 1], look: [-1, .4, .7] }, 'cartilage#e3ecd9', s.labrum);
      P('pulvinar', { cut: true, sys: 'joint', t: C, to: [2, -6, 16], pin: [8, -5, 1], look: [-1, .1, .6] }, 'fat#e8c86a', s.fat);
      P('ligament', { cut: true, sys: 'joint', t: C, to: [-14, -8, 14], pin: [cx + 8, cy - 6, cz + 1], look: [-.8, .1, 1] }, 'fascia#e9e2cf', s.lig);
      P('head', { cut: true, sys: 'gris', t: B, to: [-33, 0, 0], pin: [cx - 5, cy + 5, cz + 5], look: [-.7, .3, 1] }, 'cartilage#a5cbe0', s.head);
      P('shaft', { cut: true, sys: 'bone', t: B, to: [-33, -16, 0], pin: [cx - 9, cy - 33, cz + 4], look: [-.7, .1, 1] }, 'bone', s.shaft);
      P('nucleus', { cut: true, sys: 'bone', t: B, to: [-33, 0, 14], pin: [cx, cy + .8, cz + 1.5], look: [-.3, .2, 1] }, 'spongy', s.nuc);
      P('fold', { cut: true, sys: 'joint', t: B, to: [-46, -2, 8], pin: [cx - 10, cy - 3.4, cz + 1], look: [-.9, .1, .8] }, 'mucosa#d98a86', s.fold);
      P('capsule', { cut: true, sys: 'joint', t: A, to: [-52, 4, 0], pin: [cx - 9, cy + 4, cz + 4], look: [-1, .2, .7] }, 'fascia#d9c4ae', s.capsule);
      P('minimus', { cut: true, sys: 'wrap', t: A, to: [-70, 6, 0], pin: [-6, 16, 4], look: [-1, .2, .6] }, 'muscle', s.min);
      P('medius', { cut: true, sys: 'wrap', t: A, to: [-88, 8, 0], pin: [-14, 16, 5], look: [-1, .2, .6] }, 'muscle#8f3a34', s.med);
      P('subcutis', { cut: true, sys: 'wrap', t: A, to: [-108, 8, 0], pin: [-21, 20, 8], look: [-1, .2, .6] }, 'fat', s.sub);
      P('skin', { cut: true, sys: 'wrap', t: A, to: [-126, 8, 0], pin: [-25, 22, 10], look: [-1, .2, .6] }, 'skin', s.skin);
      P('gel', { sys: 'scan', cut: false, t: A, to: [-131, 4, 0], pin: [X0 + .4, 20, 3], look: [-1, .2, .6] }, 'gelx', s.gel);
      // ---------- the probe, built where it stands in the standard plane ----------
      const G = Kit.G, at = [X0, 5, 0], put = (p, fn) => p.in(at, [0, 0, 90], fn);                              // inside: +y points away from the body, x along the probe
      K.part('lens', { sys: 'scan', cut: false, t: A, to: [-136, 0, 0], pin: [X0 - 1, 14, 5], look: [.6, .2, 1] }, p => put(p, () => { p.box('silicone#8fa3b0', [WIDE + 1.6, 2.2, 8.6], [0, 1.1, 0], { r: 1 }); }));
      K.part('case', { sys: 'scan', cut: false, t: A, to: [-146, 0, 0], pin: [X0 - 30, 10, 7], look: [-.2, .2, 1] }, p => put(p, () => { p.loft('plastic#c7ced3', [[1.5, 23.4, 6.4, 6], [6, 23.8, 6.9, 5.5], [15, 23.2, 7.4, 4.6], [24, 19, 8, 3.8], [34, 14.6, 8.6, 3.2], [48, 13, 8.8, 2.9], [62, 12.2, 8.6, 2.7], [70, 9.6, 7.4, 2.4], [74, 6.4, 6, 2]].map(([y, a, b, n]) => [y, a, b, n]), { seg: 72, steps: 8 }); p.torus('rubber#59636c', 13.4, .5, [0, 44, 0], { ax: 'y' }); p.decal(Kit.label.text('L12-5', { px: 60, c: '#5b6a76', weight: 600 }), 13, [0, 30, 8.75], { rot: [-4, 0, 0] }); }));
      K.part('mark', { sys: 'scan', cut: false, t: A, to: [-146, 0, 0], pin: [X0 - 9, 29, 0], look: [-.2, .5, 1] }, p => put(p, () => { p.box('plastic#2fb7a3', [1.6, 7, 2.6], [23.6, 10, 0], { r: .7 }); }));
      K.part('cable', { sys: 'scan', cut: false, t: A, to: [-152, 0, 0], pin: [X0 - 88, 4, 0], look: [-.2, .2, 1] }, p => put(p, () => { p.lathe('rubber#3a4147', [[3.2, 73], [5.8, 73], [5.4, 78], [4.2, 90], [3.5, 99], [3.2, 99]], null, { ax: 'y', seg: 40 }); for (let i = 0; i < 6; i++) p.torus('rubber#2c3238', 5.2 - i * .28, .45, [0, 76 + i * 3.4, 0], { ax: 'y' }); p.pipe('pvc#3f474e', [[0, 92, 0], [0, 108, 0], [-4, 122, 2], [-16, 134, 6], [-34, 140, 10]], 3, { n: 60, seg: 18 }); }));
      // ---------- only while it is used ----------
      const flat = (p, m, a, b, y0, y1, t = .16) => p.box(m, [a, b, t], [X0 + a / 2, (y0 + y1) / 2, 0], { r: 0 });
      K.part('plane', { sys: 'scan', cut: false, film: false, pin: [X0 + 38, 22, 0], look: [-.4, .2, 1] }, p => { for (const [a, b, c, d] of [[X0, 26, X0 + DEEP, 26], [X0 + DEEP, 26, X0 + DEEP, -16], [X0 + DEEP, -16, X0, -16], [X0, -16, X0, 26]]) p.pipe('plastic#54d9c4', [[a, b, 0], [(a + c) / 2, (b + d) / 2, 0], [c, d, 0]], .22, { n: 40, seg: 8 }); for (let i = 1; i < 12; i++) p.pipe('plastic#54d9c4', [[X0 + .5, 26 - i * 3.5, 0], [X0 + 20, 26 - i * 3.5, 0], [X0 + DEEP, 26 - i * 3.5, 0]], .05, { n: 24, seg: 5 }); });
      const rod = (id, col, pin) => K.part(id, { sys: 'scan', cut: false, film: false, pin, look: [-.1, .1, 1] }, p => p.cyl('plastic' + col, .28, 1, [0, 0, 0], { ax: 'x', b: 0, seg: 12 }));
      rod('base', COL.base, [0, 0, 0]); rod('bony', COL.roof, [0, 0, 0]); rod('cartl', COL.cart, [0, 0, 0]);
    },
    monitor: { kind: 'own', name: 'Ultrasound', fps: 0, draw: (...a) => paint({ ...state(6, { type: MACHINES.hip.type }), lines: 0 })(...a) },
    use: {
      legs: 6, cut: 'half', floor: null, only: ['nucleus', ...PLANE], without: [],
      secs: [2.2, 2.6, 2.6, 2.6, 2, 2],
      set: [{ k: 'type', t: 'The hip is type', v: 'Ia', list: KINDS }, { k: 'slide', t: 'Probe forward', v: 0, min: -8, max: 8, step: .5, unit: 'mm' }, { k: 'turn', t: 'Turn', v: 0, min: -25, max: 25, step: 1, unit: '°' }, { k: 'tilt', t: 'Tilt', v: 0, min: -12, max: 12, step: 1, unit: '°' }],
      view: { box: [[-10, 4, 0], [74, 56, 34]], dir: [-.34, .24, 1] },
      look: [{ box: [[-22, 4, 0], [96, 60, 34]], dir: [-.2, .2, 1] }, { box: [[-10, 4, 0], [74, 56, 34]], dir: [-.34, .24, 1] }, null, null, { box: [[-4, 6, 0], [48, 46, 20]], dir: [-.1, .1, 1] }, null, null],
      at(Bn, u, s) {
        const st = state(u, s), def = MACHINES.hip, id = keyOf(st.type); this.wants = id; if (keyOf(def.type) !== id) { if (store[id]) { def.type = st.type; Bn.rebuild(CHANGE, k => def.build(k)); } else bring(st.type).then(() => { if (this.wants === id && Bn.def === def && !Bn.gone) Bn.play(u, s); }); }
        const { pl } = st, q = pl.q, key = [q.slide, q.up, q.turn, q.tilt, st.off].map(v => v.toFixed(2)).join();
        for (const id of SCAN) Bn.morph(id, mapped(pl, st.off), key); Bn.away('gel', st.on < .98 || q.slide || q.up || q.turn || q.tilt);
        { const { at, u, v } = pl, n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; Object.assign(def.cut, { a: n, at }); Bn.slice(); }      // the model is cut where the probe looks
        Bn.morph('plane', mapped(pl, 0), key); Bn.away('plane', st.on < .98);
        const L = s.drawn || linesOf(st), ends = { base: L.base, bony: L.roof, cartl: L.cart }; let i = 0;
        for (const id in ends) { const e = ends[id], t = Math.min(1, Math.max(0, st.lines * 3 - i++)); Bn.away(id, !e || t < .02); if (!e || t < .02) continue; const a = inBody(pl, e[0]), b = inBody(pl, e[1]), d = [0, 1, 2].map(k => (b[k] - a[k]) * t), l = Math.hypot(...d), v = d.map(c => c / l), w = Math.abs(v[2]) > .9 ? [1, 0, 0] : [0, 0, 1], n = [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]], nl = Math.hypot(...n), n1 = n.map(c => c / nl), n2 = [v[1] * n1[2] - v[2] * n1[1], v[2] * n1[0] - v[0] * n1[2], v[0] * n1[1] - v[1] * n1[0]]; Bn.morph(id, (x, y, z, o) => { for (let k = 0; k < 3; k++) o[k] = a[k] + d[k] * (x + .5) + n1[k] * y + n2[k] * z; }, key + keyOf(st.type) + t.toFixed(2) + (s.drawn ? e.join() : '')); }
        Bn.away('nucleus', !st.h.P.nuc); Bn.away('fold', false);
      },
      off(Bn) { Object.assign(MACHINES.hip.cut, { a: [0, 0, 1], at: [0, 0, 0] }); Bn.slice(); },
      read(u, s) {
        const st = state(u, s), e = st.see, R = []; if (st.on < .98) return [['Probe', 'on its way to the skin']];
        R.push(['Lower limb of the ilium', e.ok.limb ? 'in the picture' : e.off !== undefined ? `missed by ${Math.max(1, Math.round(Math.abs(e.off) * MM))} mm` : 'not seen', e.ok.limb ? 'good' : 'warn']);
        R.push(['Wing of the ilium', !e.wing ? 'not seen' : e.ok.wing ? 'straight' : 'not straight', e.ok.wing ? 'good' : 'warn']); R.push(['Labrum', e.ok.lab ? 'seen' : 'not seen', e.ok.lab ? 'good' : 'warn']);
        if (u > 4.5) { if (e.good && e.a) { R.push(['Bony roof angle α', `${Math.round(e.a)}°`]); const down = st.type === 'IV'; R.push(['Cartilage roof angle β', down ? 'not measured' : `${Math.round(e.b)}°`]); } else R.push(['Angles', 'not to be measured here', 'warn']); }
        return R;
      },
      rest: { kind: 'own', name: 'Ultrasound', draw: (...a) => paint({ ...state(6, { type: MACHINES.hip.type }), lines: 0 })(...a), text: 'what the probe would show in the standard plane' },
      watch: (u, s) => { const st = state(u, s), e = st.see; return { kind: 'own', name: 'Ultrasound', draw: paint(st), text: st.on < .98 ? 'no contact yet' : e.good ? 'standard plane: all three landmarks' : !e.ok.limb ? 'lower limb not in the plane' : 'wing not straight' }; },
    },
  };
})();
