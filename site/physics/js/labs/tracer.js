// Where tracers go, and how a planar camera shows it: whole body, a kidney over time, a beating heart.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, fmt, sig } = App, { tracer: R, nuc: N, nuclab: Q, NUC, clamp, TAU } = IL, org = R.org, ORG = R.ORG;
  const WORD = { blood: 'Blood', soft: 'Soft tissue', trab: 'Bone', kidR: 'Kidneys', blad: 'Bladder', liver: 'Liver', lesion: 'Finding', tumour: 'Tumour', thyr: 'Thyroid', saliv: 'Salivary glands', stom: 'Stomach', lung: 'Lung', heart: 'Heart', spleen: 'Spleen', gall: 'Gallbladder', bowel: 'Bowel' };
  // region in mm from the feet, views in degrees (0 from the front, 180 from the back), curves to draw, findings
  const BONE = R.SPOTS, LUNG = [[-112, 26, 1290, 40, 'cold'], [96, 44, 1220, 36, 'cold'], [104, -18, 1385, 32, 'cold'], [-96, -30, 1230, 26, 'cold']], RML = [[-20, -46, 1258, 10], [-88, 30, 1330, 11], [70, 30, 1300, 10], [96, 20, 1380, 9], [-60, 50, 1210, 10], [24, -34, 1425, 11]].map(q => [...q, 'lesion']);
  // blood in the ascending colon and round the bend under the liver, along the patient's own colon
  const BLED = [[-90, -8, 992, 15], [-94, -6, 1008, 16], [-97, -4, 1024, 16], [-100, -2, 1040, 16], [-99, 0, 1056, 16], [-98, 2, 1070, 15], [-95, -4, 1082, 15], [-87, -20, 1082, 15], [-79, -35, 1080, 14], [-68, -46, 1074, 14], [-54, -51, 1066, 13], [-40, -55, 1059, 12]].map(p => [...p, 'lesion']);
  const AG = {
    mdp: { z: [0, 1752], ang: [0, 180], show: ['trab', 'blood', 'soft', 'kidR'], cases: { none: ['No finding'], mets: ['Metastases', { spots: BONE }], fr: ['Hip fracture', { extra: [[-96, 0, 902, 21, 'lesion']] }], sup: ['Superscan', { change: { trab: 1.9, cort: 1.6, marr: 1.6, kidR: .05, kidL: .05, pelR: .05, pelL: .05, blad: .06, soft: .25 } }] } },
    wbc: { z: [0, 1752], ang: [0, 180], show: ['spleen', 'liver', 'trab', 'blood', 'lesion'], cases: { none: ['No finding'], pus: ['Abscess', { extra: [[-84, -34, 985, 21, 'lesion']] }] } },
    mibg: { z: [0, 1752], ang: [0, 180], show: ['liver', 'saliv', 'heart', 'tumour', 'soft'], cases: { none: ['No finding'], phaeo: ['Tumour of the adrenal gland', { extra: [[56, 26, 1176, 17, 'tumour']] }] } },
    i131: { z: [0, 1752], ang: [0, 180], show: ['thyr', 'lesion', 'stom', 'blad', 'liver'], cases: { none: ['Thyroid remnant', { change: { thyr: .35 } }], mets: ['Metastases in the lungs', { change: { thyr: .08 }, extra: RML }] } },
    dmsa: { x: 190, z: [930, 1290], ang: [180, 0], show: ['kidR', 'liver', 'blood'], cases: { none: ['No finding'], scar: ['Scar', { extra: [[74, 40, 1158, 17, 'cold'], [80, 34, 1112, 9, 'cold']] }] } },
    hida: { x: 190, z: [900, 1300], ang: [0], show: ['liver', 'gall', 'bowel', 'blood', 'kidR'], cases: { none: ['No finding'], acute: ['Blocked cystic duct', { change: { gall: 0 } }] } },
    rbc: { x: 205, z: [830, 1500], ang: [0], show: ['blood', 'spleen', 'liver', 'lesion'], cases: { bleed: ['Bleeding into the colon', { extra: BLED }], none: ['No finding'] } },
    maa: { x: 205, z: [1090, 1500], ang: [0, 180], show: ['lung', 'liver', 'blood'], cases: { none: ['No finding'], pe: ['Pulmonary embolism', { extra: LUNG }], copd: ['Emphysema', { extra: LUNG }] } },
    gas: { x: 205, z: [1090, 1500], ang: [0, 180], show: ['lung'], cases: { none: ['No finding'], pe: ['Pulmonary embolism', {}], copd: ['Emphysema', { extra: LUNG }] } },
    tco4: { x: 120, z: [1340, 1660], ang: [0], show: ['thyr', 'saliv', 'blood', 'stom'], cases: { none: ['No finding'], cold: ['Cold nodule', { extra: [[13, -24, 1458, 8, 'cold']] }], hot: ['Hot nodule', { change: { thyr: .16 }, extra: [[-13, -24, 1460, 9, 'lesion']], lesion: 95 }], graves: ['Graves disease', { change: { thyr: 3.4 } }] } },
    mibi: { x: 120, z: [1290, 1600], ang: [0], show: ['thyr', 'tumour', 'blood', 'heart'], name: 'Parathyroid', drug: 'Tc-99m sestamibi', why: 'Both glands take it up. The thyroid lets it go within two hours, an overactive parathyroid holds on.', cases: { aden: ['Parathyroid adenoma', { extra: [[-15, -12, 1438, 6.5, 'tumour']] }], none: ['No finding'] } },
  };
  const COL = { 'Tc-99m': 'LEHR', 'I-123': 'LEHR', 'In-111': 'ME', 'I-131': 'HE', 'Kr-81m': 'LEAP' };
  const RENO = { normal: ['Normal', { right: .5, left: .5 }], baggy: ['Wide but open', { right: .47, left: .53, drainR: 14 }, 1], blocked: ['Blocked', { right: .34, left: .66, transR: 5, drainR: 70, respR: .06 }, 1], artery: ['Narrow renal artery', { right: .66, left: .34, transL: 8.5 }], poor: ['Little function', { right: .07, left: .93 }] };
  const ROI0 = { R: [-57, 1093, 40, 66], L: [57, 1106, 40, 66], b: [-82, 1004, 24, 15], c: [82, 1018, 24, 15] };
  const caseOf = (ag, fd) => (AG[ag].cases[fd] || AG[ag].cases[Object.keys(AG[ag].cases)[0]])[1] || {}, isWhole = ag => AG[ag].z[1] - AG[ag].z[0] > 900;
  /** What the camera has to see for one tracer and one patient. */
  const asks = (ag, fd) => { const n = R.AGENT[ag].nuc, z = AG[ag].z, f = caseOf(ag, fd); return AG[ag].ang.map(angle => ({ s: isWhole(ag) ? 3 : 2.5, pose: 'down', E: n === 'In-111' ? 200 : R.energy(ag), y: n === 'In-111' ? 1.85 : R.yieldOf(ag, R.energy(ag)), col: COL[n], angle, gap: 25, z0: z[0], z1: z[1], spots: f.spots, extra: f.extra, seed: 0 })); };
  /** Counts of all views, side by side for the whole body and below each other for a region. v: kBq per ml by organ */
  function compose(ag, P, v, secs) {
    const px = P[0].px, pics = P.map((p, i) => R.expose({ S: p, conc: v, time: secs, sf: R.AGENT[ag].nuc === 'I-131' ? .45 : .33, seed: 5 + i })), many = P.length > 1, gap = many ? Math.round(12 / px) : 0, W = P[0].w, H0 = P[0].h, X = AG[ag].x, cw = X ? Math.min(W, 2 * Math.round(X / px)) : W, cx = (W - cw) >> 1, side = isWhole(ag), w = side && many ? 2 * cw + gap : cw, h = !side && many ? 2 * H0 + gap : H0, A = new Float32Array(w * h); let total = 0;
    pics.forEach((q, i) => { const x0 = side ? i * (cw + gap) : 0, y0 = side ? 0 : i * (H0 + gap); if (ag === 'i131') q = Q.star(q, W, H0, px, .12); for (let j = 0; j < H0; j++) for (let k = 0; k < cw; k++) { const n = q[j * W + k + cx]; A[(j + y0) * w + x0 + k] = n; total += n; } }); return { A, w, h, total };
  }
  const level = (A, whole) => { const s = Array.from(A).filter(v => v > 0).sort((p, q) => p - q); return s.length ? s[Math.floor(s.length * (whole ? .992 : .985))] : 1; };
  App.TRACER = { AG, WORD, COL, RENO, caseOf };
  /** A finished picture for the question bank: one tracer, one patient, the usual time and activity. */
  App.tracerPic = async (c, ag, fd, pri = 1) => { const G = R.AGENT[ag], f = caseOf(ag, fd), P = await Promise.all(asks(ag, fd).map(o => c.run('tracer.seen', o, { pri }))), v = R.curve(ag, G.t, f.change), U = R.unit(ag, G.A, G.t), all = isWhole(ag); if (f.lesion) v[org.lesion] = f.lesion; for (let i = 0; i < v.length; i++) v[i] *= U; const r = compose(ag, P, v, 300), t = level(r.A, all); return { a: IL.blur2(r.A, r.w, r.h, all ? .75 : .9), w: r.w, h: r.h, mm: P[0].px, wc: t / 2, ww: t, map: 'inv', win: false }; };
  App.station({
    id: 'tracer', title: 'Where the tracer goes', find: 'radiopharmaceutical bone scan DMSA MAG3 renogram whole body planar dynamic gated MUGA ejection fraction regions of interest time activity curve biodistribution MAA krypton pertechnetate sestamibi mIBG iodine white cells HIDA thyroid parathyroid phase amplitude',
    lede: 'The patient shines, the camera only watches. What you see is where a molecule went, and when you look decides what you see.',
    state: { mode: 'body', ag: 'mdp', fd: 'mets', t: 3, A: 600, speed: 10, min: 4, plot: 'suv', reno: 'normal', frus: 20, m: 3, rois: true, sub: true, ef: 60, fr: 16, spread: 0, gmin: 6, pic: 'cine', akin: false, play: true },
    preset(o, S) { const q = {}; if (o.ag && AG[o.ag]) { q.mode = 'body'; q.t = R.AGENT[o.ag].t || .02; q.A = R.AGENT[o.ag].A; if (!o.fd) q.fd = Object.keys(AG[o.ag].cases)[0]; } if (o.reno) q.mode = 'reno'; return { ...q, ...o }; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1.12fr "c b" 1fr / minmax(0,1.08fr) minmax(0,1fr)');
      const body = () => S.mode === 'body', reno = () => S.mode === 'reno', gate = () => S.mode === 'gate', a = () => AG[S.ag], ag = () => R.AGENT[S.ag], fd = () => (a().cases[S.fd] || a().cases[Object.keys(a().cases)[0]])[1] || {}, whole = () => a().z[1] - a().z[0] > 900;
      const YC = 14, ZH = 330, MID = 875, HEADS = ['gc.head1', 'gc.head2', 'gc.col1', 'gc.col2', 'gc.pads'], BED = ['gc.pallet', 'gc.mattress'];
      const sc = c.machine('a', { parts: { gc: { only: [...HEADS, ...BED].map(k => k.slice(3)) } }, world: { at: [0, YC, ZH], rot: [180, 0, 0] }, floor: null, light: [-.55, 1.2, 1], view: { dir: [1, .3, .42], fill: 1, list: ['gc.pallet'], list2: ['gc.pallet'] }, hint: 'One photon in 10,000 passes the lead and is counted', tick }), film = c.film('b', { cap: 'Camera picture', window: true, onPick: grab }), ch = c.chart('c', { cap: 'Uptake', onPick: (x, y, ph) => { if (body()) S.t = clamp(+x.toPrecision(2), .02, 120); else if (reno()) { S.play = false; S.m = Math.round(clamp(x, 0, 40) * 2) / 2; } } });
      const mover = new T3.Group(); sc.add(mover); const own = { add: o => mover.add(...sc.own(o)), get gone() { return sc.gone; }, set dirty(v) { sc.invalidate(); } }, person = App.patient3d(own, { pose: 'down', organs: ['bone'], region: 'all', s: 3.8, look: { skin: { base: .035, rim: .42 }, bone: { base: .035, rim: .1 } } });
      const run = (f, q, o) => c.run(f, q, o), glow = App.glow(run, { size: 14 }), beams = App.streaks(200), flash = [0, 1].map(i => { const m = new T3.Mesh(new T3.SphereGeometry(1, 16, 12), App.beam('#fff2a8', .9)); m.visible = false; m.renderOrder = 10; return m; }); mover.add(...sc.own(glow.points)); sc.add(beams.obj, ...flash);
      // ---------- 3D: decays in all directions, a few of them seen ----------
      const rnd = IL.rng(12), g = IL.gaussian(rnd); let built = false, zc = 1200, scan = 1, clock = 0, hits = 0, now = 0, going = false;
      const conc = () => reno() ? renoConc(now) : gate() ? (() => { const v = new Float32Array(ORG.length); v[org.blood] = 12; v[org.heart] = 3; v[org.liver] = 4; v[org.spleen] = 6; v[org.soft] = .5; v[org.kidR] = v[org.kidL] = 3; v[org.lung] = .8; return v; })() : R.curve(S.ag, S.t, change());
      const change = () => fd().change || {}, table = () => clamp(zc, 100, 1660);
      function place() { mover.position.z = -MID; if (sc.ok) { sc.B.set({ only: ['gc.pallet', 'gc.mattress', 'gc.col1', 'gc.col2'] }); sc.B.shift(BED, [0, 0, MID - 1750]); sc.B.shift(HEADS, [0, 0, MID - table()]); sc.B.turn('gc:rot', gate() ? -45 : 0); } }
      function tick(t, dt) {
        if (App.still.matches || !S.play) return 0; clock += dt * 46; let k = 0; const L0 = -MID, off = table() - MID; while (clock > 1) { clock--; if (++k > 6) continue; const p = glow.pick(rnd); if (!p) break; const c0 = 2 * rnd() - 1, f = TAU * rnd(), s = Math.sqrt(1 - c0 * c0), d = [s * Math.cos(f), s * Math.sin(f), c0], path = -Math.log(1 - rnd()) * 68, from = [p[0], p[1], p[2] + L0], far = path < 110 ? path : 520 + rnd() * 300; beams.add(from, [0, 1, 2].map(i => from[i] + d[i] * far), [.95, .55, .2], { v: 900, tail: 80 }); }
        hits += dt * 5; if (hits > 1) { hits = 0; for (let i = 0; i < 30; i++) { const p = glow.pick(rnd); if (!p) break; const z = p[2] + L0; if (Math.abs(z - off) > 190 || Math.abs(p[0]) > 260) continue; const up = rnd() < .5 ? -1 : 1, an = gate() ? 45 * Math.PI / 180 : 0, dir = [Math.sin(an) * -up, Math.cos(an) * up, 0], q = 262 - (p[0] * dir[0] + (p[1]) * dir[1]), to = [p[0] + dir[0] * q, p[1] + dir[1] * q, z]; beams.add([p[0], p[1], z], to, [1, .92, .45], { v: 1000, tail: 120, done: () => { const m = flash[up > 0 ? 0 : 1]; m.position.set(...to); m.scale.setScalar(15); m.visible = true; m.k = 1; } }); break; } }
        flash.forEach(m => { if (!m.visible) return; m.k -= dt * 3; if (m.k <= 0) m.visible = false; else m.scale.setScalar(8 + 16 * (1 - m.k)); }); beams.step(dt); return going ? 2 : 1;
      }
      // ---------- whole body and spot views ----------
      let P = null, V = null, cum = null, total = 0; const keep = new Map();
      const views = async q => { const out = []; for (const o of q) { const k = JSON.stringify(o); if (!keep.has(k)) { const p = c.run('tracer.seen', o, { pri: 1 }); keep.set(k, p); p.catch(() => keep.delete(k)); while (keep.size > 8) keep.delete(keep.keys().next().value); } out.push(keep.get(k)); } return Promise.all(out); };
      const go = c.live(async (draft, stale) => { if (draft) return; film.busy(.3); const r = await views(asks(S.ag, S.fd)); if (stale()) return; film.busy(null); P = r; picture(); c.touch(); });
      const secs = () => whole() ? 387 / (S.speed * 10) * 60 : S.min * 60;
      function doses() { const v = conc(), U = R.unit(S.ag, S.A, S.t); if (fd().lesion) v[org.lesion] = fd().lesion; for (let i = 0; i < v.length; i++) v[i] *= U; return v; }
      function picture() {
        if (!P || !body()) return; V = compose(S.ag, P, doses(), secs()); total = V.total; reveal(true);
      }
      function reveal(fresh) {
        if (!V) return; const { A, w, h } = V; let a1 = A; if (scan < 1 && whole()) { a1 = A.slice(); const cut = Math.max(0, h * (1 - scan)) | 0; if (cut) for (let j = 0; j < cut; j++) a1.fill(0, j * w, (j + 1) * w); a1 = flipUp(a1); }
        const lvl = level(A, whole()); film.set({ a: IL.blur2(a1, w, h, whole() ? .75 : .9), w, h, mm: P[0].px, wc: lvl * .5, ww: lvl, map: 'inv', key: S.ag + S.fd + S.A + S.speed + S.min + S.t, unit: 'counts' }); const L = a().ang, T = q => q ? 'L  from the back  R' : 'R  from the front  L'; film.corner('bl', whole() || L.length < 2 ? T(L[0]) : T(L[1])).corner('tr', L.length > 1 ? T(whole() ? L[1] : L[0]) : '').corner('tl', ''); film.marks([]); film.caption(a().name || ag().name, `${a().drug || ag().drug}, ${when()} after the injection`);
      }
      const flipUp = x => x, when = () => S.t < 1 ? fmt(S.t * 60) + ' min' : fmt(S.t, S.t < 10 ? 1 : 0) + ' h';
      /** Near enough to see the patient between the heads. */
      function aim(ms) { if (!sc.ok) return; const cam = sc.B.cam, k = Math.tan(cam.fov * Math.PI / 360), all = body() && whole(), W = all ? 1960 : 1060, H = all ? 900 : 800, at = [0, 0, all ? 0 : (body() ? (a().z[0] + a().z[1]) / 2 : reno() ? 1085 : 1262) - MID], r = Math.max(W / 2 / k / cam.aspect, H / 2 / k), d = all ? [.86, -.36, -.36] : [.8, -.3, -.52], l = Math.hypot(...d); sc.look(d.map((v, i) => at[i] + v / l * r), at, ms); }
      function start() { aim(built ? 700 : 0); built = true; if (!body() || !whole() || App.still.matches || !S.play) { scan = 1; going = false; zc = body() ? (a().z[0] + a().z[1]) / 2 : reno() ? 1085 : 1262; place(); return; } scan = 0; going = true; }
      // ---------- kidneys over time ----------
      let K = null, rg = null, curves = null, roi = JSON.parse(JSON.stringify(ROI0)), held = null; const HUE = { R: '#ffb14d', L: '#5fb4ff' }, NEED = ['kidR', 'kidL', 'pelR', 'pelL', 'blad', 'blood', 'soft', 'liver', 'spleen', 'heart'], wideR = () => RENO[S.reno][2] ? [[-40, 34, 1084, 19, 'pelR']] : undefined;
      const renoConc = m => { const v = new Float32Array(ORG.length); if (!rg || !glow.data) return v; const i = clamp(Math.round(m * 6), 0, rg.t.length - 1), put = (k, pc) => { v[org[k]] = 1e3 * 100 * pc / 100 / Math.max(3, glow.vol(k)); }; put('kidR', rg.kR[i]); put('kidL', rg.kL[i]); put('pelR', rg.pR[i]); put('pelL', rg.pL[i]); put('blad', rg.blad[i]); const b = rg.blood[i], cb = 1e3 * b / 100 * 100 * .3 / 5200; v[org.blood] = cb; v[org.heart] = cb * .6; v[org.soft] = 1e3 * 100 * b / 100 * .55 / 44000; v[org.liver] = v[org.spleen] = cb * .32; v[org.lung] = cb * .15; v[org.trab] = cb * .1; return v; };
      const goK = c.live(async (draft, stale) => { if (draft) return; const o = RENO[S.reno]; film.busy(.3); const [r] = await views([{ s: 3, pose: 'down', E: 140.5, y: .89, col: 'LEAP', angle: 180, gap: 25, z0: 880, z1: 1260, organs: NEED, extra: wideR() }]); await glow.load({ extra: wideR() }); if (stale()) return; film.busy(null); K = r; rg = R.renogram({ ...o[1], frus: S.frus }); measure(); frameK(); chart(); c.touch(); });
      const inR = (q, x, z) => ((x - q[0]) / q[2]) ** 2 + ((z - q[1]) / q[3]) ** 2 < 1, KW = () => 2 * Math.round(170 / K.px), KX = () => (K.w - KW()) >> 1, xz = (u, v) => [((K.w - 1) / 2 - u) * K.px, K.z1 - (v + .5) * K.px], uv = (x, z) => [(K.w - 1) / 2 - x / K.px - KX(), (K.z1 - z) / K.px - .5];
      function measure() {
        if (!K || !rg) return; const sum = {}, area = {}; for (const k in roi) { sum[k] = {}; area[k] = 0; for (const o in K.img) sum[k][o] = 0; } for (let v = 0, p = 0; v < K.h; v++) for (let u = 0; u < K.w; u++, p++) { const [x, z] = xz(u, v); for (const k in roi) if (inR(roi[k], x, z)) { area[k]++; for (const o in K.img) sum[k][o] += K.img[o][p]; } }
        const rr = IL.rng(4), gg = IL.gaussian(rr), step = 20, out = { R: [], L: [] }, sf = 1.35; for (let m = 0; m <= 40; m += step / 60) { const v = renoConc(m), n = {}; for (const k in roi) { let q = 0; for (const o in K.img) q += sum[k][o] * v[org[o]]; n[k] = IL.poisson(q * sf * step, rr, gg) / step; } for (const [k, b] of [['R', 'b'], ['L', 'c']]) out[k].push([m, Math.max(0, n[k] - (S.sub ? n[b] * area[k] / Math.max(1, area[b]) : 0))]); }
        const A = k => out[k].filter(q => q[0] >= 1 && q[0] <= 2.4).reduce((s, q) => s + q[1], 0), sm = k => out[k].map((q, i, L) => [q[0], (L[Math.max(0, i - 1)][1] + q[1] + L[Math.min(L.length - 1, i + 1)][1]) / 3]), top = k => sm(k).reduce((b, q) => q[1] > b[1] ? q : b, [0, 0]), half = k => { const L = sm(k), i = L.findIndex(q => q[0] >= S.frus + 1), v = L[i][1]; const j = L.findIndex((q, n) => n > i && q[1] < v / 2); return j < 0 ? null : L[j][0] - L[i][0]; }; const at = (k, m) => { const L = sm(k), i = Math.round(m * 60 / step); return L[i][1]; };
        curves = { out, rel: 100 * A('R') / Math.max(1e-9, A('R') + A('L')), top: { R: top('R')[0], L: top('L')[0] }, half: { R: half('R'), L: half('L') }, left: { R: at('R', 20) / Math.max(1e-9, top('R')[1]), L: at('L', 20) / Math.max(1e-9, top('L')[1]) } };
      }
      function frameK() { if (!K || !reno()) return; const v = renoConc(now), a1 = R.expose({ S: K, conc: v, time: 60, sf: .3, seed: 3 + Math.round(now) }), KK = 0; let m = KK; const late = R.expose({ S: K, conc: renoConc(4), time: 60, sf: .3, noise: false }); for (const q of late) if (q > m) m = q; const cut = new Float32Array(KW() * K.h), all = IL.blur2(a1, K.w, K.h, .9); for (let j = 0; j < K.h; j++) cut.set(all.subarray(j * K.w + KX(), j * K.w + KX() + KW()), j * KW()); film.set({ a: cut, w: KW(), h: K.h, mm: K.px, wc: m * .5, ww: m, map: 'inv', key: 'reno' + S.reno, unit: 'counts' }); film.caption('One minute of the renogram', `from the back, minute ${fmt(now, 0)}`); film.corner('bl', 'L').corner('tr', 'R').corner('tl', ''); roisOn(); }
      function roisOn() { if (!K) return; film.marks(!S.rois ? [] : Object.entries(roi).map(([k, q]) => { const [u, v] = uv(q[0], q[1]); return { ring: [u, v, q[2] / K.px, q[3] / K.px], exact: true, thin: true, color: k === 'R' || k === 'b' ? HUE.R : HUE.L, text: k === 'R' ? 'right' : k === 'L' ? 'left' : k === 'b' ? 'background' : '' }; })); }
      function grab(u, v, ph) { if (!reno() || !K || !S.rois) return; const [x, z] = xz(u + KX(), v); if (ph === 'down') { held = null; let b = 1.3; for (const k in roi) { const q = roi[k], d = Math.hypot((x - q[0]) / q[2], (z - q[1]) / q[3]); if (d < b) { b = d; held = [k, x - q[0], z - q[1]]; } } } if (!held) return; roi[held[0]][0] = x - held[1]; roi[held[0]][1] = z - held[2]; roisOn(); measure(); chart(); c.touch(); if (ph === 'up') held = null; }
      // ---------- the beating heart ----------
      let H = null, beat = 0, hk = ''; const goH = c.live(async (draft, stale) => { const r = await c.run('nuclab.gated', { frames: +S.fr, ef: S.ef, spread: S.spread / 100, minutes: S.gmin, akin: S.akin ? 1 : 0, seed: 8 }, { pri: 1 }); if (stale()) return; H = r; heart(); frameH(true); chart(); c.touch(); });
      const LVR = [22.3, 22, 29.7, 51.3, -.5], BGR = [59, 6, 7, 24, -.5], inE = (q, x, y) => { const co = Math.cos(q[4]), si = Math.sin(q[4]), a1 = x - q[0], b1 = y - q[1]; return ((a1 * co + b1 * si) / q[2]) ** 2 + ((-a1 * si + b1 * co) / q[3]) ** 2 < 1; };
      function heart() { const { n, px, frames } = H, L = [], c0 = (n - 1) / 2; let na = 0, nb = 0; for (const f of frames) { let s = 0, b = 0; na = nb = 0; for (let j = 0, p = 0; j < n; j++) for (let i = 0; i < n; i++, p++) { const x = (i - c0) * px, y = (j - c0) * px; if (inE(LVR, x, y)) { s += f[p]; na++; } if (inE(BGR, x, y)) { b += f[p]; nb++; } } L.push(s - b * na / nb); } const hi = Math.max(...L), lo = Math.min(...L); H.lv = L; H.found = 100 * (hi - lo) / hi; const C = new Float32Array(n * n), D = new Float32Array(n * n), M = new Float32Array(n * n), k = frames.length, sm = frames.map(f => IL.blur2(f, n, n, .9)); sm.forEach((f, i) => { const co = Math.cos(TAU * i / k), si = Math.sin(TAU * i / k); for (let p = 0; p < f.length; p++) { C[p] += f[p] * co; D[p] += f[p] * si; M[p] += f[p]; } }); const am = C.map((v, p) => Math.hypot(v, D[p]) * 2 / k), top = Math.max(...am); H.amp = am; H.ph = C.map((v, p) => am[p] > top * .16 ? (Math.atan2(D[p], v) / TAU * 360 + 360) % 360 : NaN); H.sm = sm; H.mx = Math.max(...sm[0]); }
      function frameH(force) { if (!H || !gate()) return; const i = Math.floor(beat * H.frames.length) % H.frames.length, k = S.pic + i; if (!force && k === hk) return; hk = k; const n = H.n; if (S.pic === 'cine') film.set({ a: H.sm[i], w: n, h: n, mm: H.px, wc: H.mx * .5, ww: H.mx, map: 'inv', key: 'cine', win: false }); else if (S.pic === 'amp') { const t = Math.max(...H.amp); film.set({ a: H.amp, w: n, h: n, mm: H.px, wc: t / 2, ww: t, map: 'hot', key: 'amp', win: false }); } else film.set({ a: H.ph, w: n, h: n, mm: H.px, wc: 180, ww: 360, map: 'field', key: 'ph', win: false }); film.caption({ cine: 'Blood pool, all beats added', amp: 'Amplitude: how much each point changes', phase: 'Phase: when each point changes' }[S.pic], '45° from the left front'); film.corner('bl', 'R').corner('tr', S.pic === 'cine' ? `frame ${i + 1} of ${H.frames.length}` : '').corner('tl', ''); const c0 = (n - 1) / 2, el = (q, col, text) => ({ line: Array.from({ length: 41 }, (_, t) => { const f = t / 40 * TAU, u = Math.cos(f) * q[2], v = Math.sin(f) * q[3], co = Math.cos(q[4]), si = Math.sin(q[4]); return [(q[0] + u * co - v * si) / H.px + c0, (q[1] + u * si + v * co) / H.px + c0]; }), color: col, width: 1.3, text, at: [(q[0] + q[2]) / H.px + c0 + 1, (q[1] - q[3] * .8) / H.px + c0] }); film.marks([el(LVR, '#ffe14d', 'left ventricle'), el(BGR, '#8fc0ff')]); }
      // ---------- chart ----------
      function chart() {
        if (body()) { const A = ag(), T = NUC[A.nuc].T / 3600, dec = S.plot === 'cnt', tx = Array.from({ length: 90 }, (_, i) => .02 * (120 / .02) ** (i / 89)), ks = [...a().show, ...(fd().spots || (fd().extra || []).some(q => q[4] === 'lesion') ? ['lesion'] : [])].filter((k, i, L) => L.indexOf(k) === i).slice(0, 5), f = (k, t) => { const v = k === 'lesion' && fd().lesion ? fd().lesion : R.curve(S.ag, t, change())[org[k]]; return v * (dec ? 2 ** (-t / T) : 1); }; let m = 0; const ser = ks.map((k, i) => ({ name: WORD[k] || k, color: `var(--c${[5, 4, 0, 1, 3][i]})`, width: 2, pts: tx.map(t => { const v = f(k, t); m = Math.max(m, v); return [t, v]; }) })); ch.caption(dec ? 'What is left to count' : 'Uptake, decay left out', dec ? `half-life ${T > 48 ? fmt(T / 24, 1) + ' days' : T > .5 ? fmt(T, 1) + ' h' : fmt(T * 3600) + ' s'}` : 'times the body average'); ch.set({ x: { label: 'Time after injection (hours)', min: .02, max: 120, log: true, ticks: [[.05, '3 min'], [.25, '15 min'], [1, '1'], [4, '4'], [24, '24'], [96, '96']], unit: 'h', name: 'Time' }, y: { label: dec ? 'Relative counts' : 'Uptake', min: 0, max: Math.min(m * 1.08, 90) }, series: ser, marks: [{ x: S.t, text: 'picture' }] }); }
        else if (reno()) { if (!curves) return; ch.caption('Counts in each region', S.sub ? 'background taken away' : 'background still in'); ch.set({ x: { label: 'Minutes after injection', min: 0, max: 40, unit: 'min', name: 'Time' }, y: { label: 'Counts per second', min: 0 }, series: [{ name: 'Right kidney', color: 'var(--c1)', pts: curves.out.R }, { name: 'Left kidney', color: 'var(--c0)', pts: curves.out.L }], marks: [{ x: S.frus, text: 'furosemide', fade: true }, { x: now, color: 'var(--wax)' }] }); }
        else { if (!H) return; const top = Math.max(...H.lv), V0 = Math.max(...H.vol.map(q => q[1])), k = H.frames.length; ch.caption('Left ventricle over one beat', 'counts, and the true volume of the model'); ch.set({ x: { label: 'Part of the beat, from one R wave to the next', min: 0, max: 1, name: 'Part' }, y: { label: '% of the fullest', min: 0, max: 110 }, series: [{ name: 'Measured from counts', color: 'var(--c5)', dots: true, r: 4, pts: H.lv.map((v, i) => [(i + .5) / k, 100 * v / top]) }, { name: 'True volume', color: 'var(--c0)', dash: true, pts: H.vol.map(q => [q[0], 100 * q[1] / V0]) }], marks: [{ x: beat, color: 'var(--wax)' }] }); }
      }
      const B_ = s => s.mode === 'body', K_ = s => s.mode === 'reno', G_ = s => s.mode === 'gate', cases = () => Object.entries(a().cases).map(([k, v]) => [k, v[0]]);
      c.console(ui.group('Study', ui.seg('mode', null, [['body', 'Pictures'], ['reno', 'Kidneys over time'], ['gate', 'Beating heart']]), ui.toggle('play', 'Run')),
        ui.group('Tracer', ui.select('ag', null, Object.keys(AG).map(k => [k, AG[k].name || R.AGENT[k].name]), { when: B_ }), ui.seg('fd', 'Patient', cases, { when: B_ }), ui.seg('reno', 'Patient', Object.entries(RENO).map(([k, v]) => [k, v[0]]), { when: K_ }), ui.slider('ef', 'True ejection fraction', 15, 75, 1, { unit: '%', when: G_ }), ui.slider('spread', 'Beats differ in length by', 0, 40, 5, { unit: '%', when: G_ }), ui.toggle('akin', 'Scar at the tip', { when: G_ })),
        ui.group('Taking the picture', ui.slider('t', 'Time after injection', .02, 120, .01, { log: true, when: B_, fmt: () => when() }), ui.slider('A', 'Activity', 5, 6000, 5, { unit: 'MBq', log: true, when: B_ }), ui.slider('speed', 'Table speed', 4, 40, 1, { unit: 'cm/min', when: s => B_(s) && whole() }), ui.slider('min', 'Time per view', .5, 15, .5, { unit: 'min', when: s => B_(s) && !whole() }), ui.button('Scan again', () => { start(); }, { when: s => B_(s) && whole() }), ui.slider('frus', 'Furosemide at', 5, 30, 1, { unit: 'min', when: K_ }), ui.slider('m', 'Minute shown', 0, 40, .5, { unit: 'min', when: K_ }), ui.toggle('rois', 'Regions', { when: K_ }), ui.toggle('sub', 'Subtract background', { when: K_ }), ui.seg('fr', 'Parts per beat', [[8, '8'], [16, '16'], [24, '24'], [32, '32']], { when: G_ }), ui.slider('gmin', 'Minutes', 1, 15, 1, { unit: 'min', when: G_ })),
        ui.group('Show', ui.seg('plot', 'Chart', [['suv', 'Uptake'], ['cnt', 'Counts']], { when: B_ }), ui.seg('pic', 'Picture', [['cine', 'Film'], ['amp', 'Amplitude'], ['phase', 'Phase']], { when: G_ })),
        ui.group('Readings', ui.read(() => body() ? [['Collimator', COL[ag().nuc] === 'HE' ? 'high energy' : COL[ag().nuc] === 'ME' ? 'medium energy' : COL[ag().nuc] === 'LEAP' ? 'all purpose' : 'high resolution'], ['Time per point', secs() < 90 ? fmt(secs()) + ' s' : fmt(secs() / 60, 1) + ' min'], ['Counts', total ? sig(total, 2) : '…'], ['Left in the body', fmt(S.A * 2 ** (-S.t * 3600 / NUC[ag().nuc].T)) + ' MBq']] : reno() ? curves ? [['Share of the right kidney', fmt(curves.rel) + ' %', curves.rel < 45 || curves.rel > 55 ? 'warn' : 'ok'], ['Right: peak at', fmt(curves.top.R, 1) + ' min'], ['Left: peak at', fmt(curves.top.L, 1) + ' min'], ['Right: half-time after furosemide', curves.half.R === null ? 'not reached' : fmt(curves.half.R, 1) + ' min', curves.half.R === null || curves.half.R > 20 ? 'warn' : 'ok'], ['Right: left at 20 min', fmt(100 * curves.left.R) + ' % of the peak']] : [['Share of the right kidney', '…']] : H ? [['Ejection fraction found', fmt(H.found) + ' %', Math.abs(H.found - S.ef) < 7 ? 'ok' : 'warn'], ['True value', S.ef + ' %'], ['Counts per picture', sig(H.total / H.frames.length, 2)], ['Beats added', fmt(S.gmin * 70)]] : [['Ejection fraction found', '…']])));
      let acc = 0;
      return {
        update(d) {
          const m = d.first || d.has('mode'); if (d.has('ag') && !d.first) { const A = ag(); S.t = A.t || .02; S.A = A.A; if (!a().cases[S.fd]) S.fd = Object.keys(a().cases)[0]; } if (!a().cases[S.fd]) S.fd = Object.keys(a().cases)[0];
          if (m && sc.hint) sc.hint.textContent = reno() ? 'The lower head looks at the kidneys from behind' : gate() ? 'The heads look along the wall between the chambers' : 'One photon in 10,000 passes the lead and is counted';
          if (body()) { if (m || d.has('ag') || d.has('fd')) { P = V = null; glow.load({ spots: fd().spots, extra: fd().extra }).then(() => { if (!c.alive || !body()) return; tint(); sc.invalidate(); }, () => {}); start(); go(); } else if (['t', 'A', 'speed', 'min'].some(k => d.has(k))) picture(); tint(); }
          if (reno()) { if (m || d.has('reno')) { K = null; curves = null; roi = JSON.parse(JSON.stringify(ROI0)); start(); goK(); } else if (d.has('frus') || d.has('sub')) { rg = R.renogram({ ...RENO[S.reno][1], frus: S.frus }); measure(); } if (d.has('m') || !S.play || App.still.matches) now = S.m; if (d.has('m')) S.play = false; tint(); if (K) frameK(); }
          if (gate()) { if (m) { start(); glow.load({}).then(() => { if (c.alive) { tint(); sc.invalidate(); } }, () => {}); } if (m || ['ef', 'fr', 'spread', 'gmin', 'akin'].some(k => d.has(k))) goH(); else frameH(true); tint(); }
          chart();
        },
        frame(t, dt) {
          if (body() && going) { scan = Math.min(1, scan + dt / 9); const z = a().z; zc = z[1] - (z[1] - z[0]) * scan; place(); if (scan >= 1) going = false; acc += dt; if (acc > .12 || !going) { acc = 0; sweep(); } }
          if (!S.play || App.still.matches) return; if (reno() && rg) { now += dt * 1.6; if (now > 40) now = 0; acc += dt; if (acc > .3) { acc = 0; tint(); frameK(); chart(); } } if (gate() && H) { beat = (beat + dt * 1.1) % 1; frameH(); acc += dt; if (acc > .15) { acc = 0; chart(); } }
        },
        values: () => ({ n: total ? sig(total, 2) : '…', cnt: total, rel: curves ? curves.rel : 50, half: curves ? curves.half.R : null, found: H ? H.found : 0, z: whole(), bol: when() }),
      };
      function tint() { glow.set(body() ? (() => { const v = conc(); if (fd().lesion) v[org.lesion] = fd().lesion; return v; })() : conc()); sc.invalidate(); }
      /** While the table moves, only the part that has passed under the heads is on the film. */
      function sweep() { if (!V || !P || !body()) return; const { A, w, h } = V, z = a().z, y = clamp(Math.round((scan * (z[1] - z[0]) + 190) / P[0].px), 0, h), b = A.slice(0, y * w), B = new Float32Array(w * h); B.set(b); const s = film.im; if (!s) return; film.set({ a: IL.blur2(scan >= 1 ? A : B, w, h, .75), w, h, mm: P[0].px, map: 'inv', key: S.ag + S.fd + S.A + S.speed + S.min + S.t, wc: film.wc, ww: film.ww, unit: 'counts' }); }
    },
  });
  const R_ = String.raw;
  App.text.tracer = {
    read: R_`
## The method in one breath
Attach a gamma-emitting atom to a molecule whose behaviour you know. Give it to the patient. Wait until it has gone where it goes and has left the blood. Then take the picture. The picture shows **function**: blood flow, bone building, working kidney cells, trapped iodine.

## The studies in this lab
| Study | Tracer | It shows |
| [[Bone scan\|ag=mdp;fd=mets]] | Tc-99m diphosphonate, 3 h | New bone and blood flow |
| [[Kidney cortex\|ag=dmsa;fd=scar]] | Tc-99m DMSA, 3 h | Working tubules. Scars are cold |
| [[Renogram\|mode=reno;reno=normal]] | Tc-99m MAG3 | Uptake, transit and drainage |
| [[Lung perfusion\|ag=maa;fd=pe]] and [[ventilation\|ag=gas;fd=pe]] | Tc-99m particles, krypton | Blood and air |
| [[Thyroid\|ag=tco4;fd=hot]] | Tc-99m pertechnetate, 20 min | The iodine pump |
| [[Parathyroid\|ag=mibi;fd=aden]] | Tc-99m sestamibi, early and late | Cells rich in mitochondria |
| [[Bile\|ag=hida;fd=none]] | Tc-99m iminodiacetic acid | Liver cells and ducts |
| [[Bleeding into the bowel\|ag=rbc;fd=bleed;t=4]] | Tc-99m red cells, minutes to hours | Blood that has left the vessels |
| [[Infection\|ag=wbc;fd=pus]] | In-111 white cells, 24 h | Where white cells gather |
| [[Adrenal medulla\|ag=mibg;fd=phaeo]] | I-123 mIBG, 24 h | Storage of noradrenaline |
| [[Thyroid cancer\|ag=i131;fd=mets]] | I-131 iodide, days | Tissue that still takes iodine |

## Read it like a radiologist
- **Bone scan.** Compare left and right. A [[superscan|ag=mdp;fd=sup]] looks beautiful, but the kidneys have vanished: the diseased skeleton has taken everything. Cold spots count too: myeloma and some kidney cancers.
- **Perfusion and ventilation.** Pulmonary embolism: blood is missing where [[air still moves|ag=gas;fd=pe]]. That is a mismatch. In [[emphysema|ag=gas;fd=copd]] both are missing in the same place.
- **Parathyroid.** Look [[after 15 minutes|ag=mibi;fd=aden;t=0.25]] and again [[after 2.5 hours|ag=mibi;fd=aden;t=2.5]]. The thyroid fades, the adenoma stays.
- **Gallbladder.** [[Not visible after an hour|ag=hida;fd=acute;t=1]], although the bowel is bright? Look again after 3 to 4 hours, or give morphine and wait 30 minutes ([[guideline|^https://jnm.snmjournals.org/content/jnumed/38/10/1654.full.pdf]]). Still nothing: the cystic duct is blocked.
- **Bleeding.** Red cells stay in the vessels, so a dark spot that is new, grows and moves along the bowel is blood outside them. Compare [[one hour|ag=rbc;fd=bleed;t=1]] with [[four hours|ag=rbc;fd=bleed;t=4]]. Here it fills the ascending colon and the bend under the liver. Take pictures often: in a late picture the blood may already be far from where it came out.

## The renogram in three questions
1. **How much does each kidney do?** The share of uptake between minute 1 and 2.5, before anything leaves. Normal: 45 to 55 % on each side.
2. **How long does it take?** The curve should peak within about 5 minutes. A [[narrow renal artery|mode=reno;reno=artery]] delays it.
3. **Does it drain?** If not, give furosemide. A [[wide but open|mode=reno;reno=baggy]] system empties, a [[blocked|mode=reno;reno=blocked]] one does not. Half-time below 10 minutes is normal, above 20 suggests obstruction.

Drag the regions on the picture. Put one in the wrong place and see how the result changes.

## The beating heart
[[Red cells labelled with technetium|mode=gate]] fill the heart with light. The ECG sorts every photon into one of 16 parts of the beat. Hundreds of beats are added.
$$ \text{EF} = \frac{C_{full} - C_{empty}}{C_{full} - B} $$
$B$ is the background in front of and behind the chamber. It is estimated from the blue region beside it, which is why the result reads a few points low. The counts are proportional to volume, whatever the shape of the chamber. That is why this method repeats so well, for example during chemotherapy. [[Uneven beats|mode=gate;spread=40]] smear the curve and make the result too low.`,
    physics: R_`
## Uptake number
$$ \text{SUV} = \frac{\text{activity per gram of tissue}}{\text{activity given} / \text{body weight}} $$
1 means: as much as if the tracer had spread evenly. A bone reaches about 7, a DMSA kidney more than 100.

## When to look
Two clocks run. The tracer leaves the background, and the nuclide decays. The best moment lies where contrast has grown and enough counts are left. Compare [[uptake|plot=suv]] with [[counts|plot=cnt]].

Effective half-life joins both:
$$ \frac1{T_e} = \frac1{T_p} + \frac1{T_b} $$

## How long to look
A point of the body gives counts only while it is in front of the crystal. With a field $H$ long and table speed $v$ it is $t = H/v$. At 10 cm/min and 38.7 cm that is nearly 4 minutes.
= Counts in the pictures now | n
Relative noise is $1/\sqrt N$. Half the speed or twice the activity: noise falls by a factor of 1.4.

## Two heads, one number
Kidneys lie at different depths. The deeper one looks weaker. The **geometric mean** of the front and back view cancels most of this:
$$ \sqrt{A \cdot P} \;\propto\; e^{-\mu D/2} $$
$D$ is the thickness of the body. The depth has dropped out.

## Gating
More parts per beat follow the motion better, but every part has fewer counts. With 16 parts and 70 beats per minute, one part lasts 54 ms. For filling rates use 24 to 32.

**Phase picture.** Take the time curve of every pixel and fit one cosine wave. Its size is the [[amplitude|mode=gate;pic=amp]], its delay the [[phase|mode=gate;pic=phase]]. Both ventricles should share one phase. The atria come half a beat later. A [[scar|mode=gate;akin=true;pic=amp]] has almost no amplitude.`,
    build: R_`
## A renogram from the DICOM file
${'```'}python
import numpy as np, pydicom

d = pydicom.dcmread("renogram.dcm")                     # ImageType contains DYNAMIC
f = d.pixel_array.astype(float)                         # (frames, rows, columns)
phase = np.atleast_1d(d.PhaseVector)
dt = np.array([float(d.PhaseInformationSequence[p - 1].ActualFrameDuration) / 1000 for p in phase])
t = (np.cumsum(dt) - dt / 2) / 60                       # minutes, middle of each frame

def ellipse(cy, cx, ry, rx):
    y, x = np.indices(f.shape[1:])
    return ((y - cy) / ry) ** 2 + ((x - cx) / rx) ** 2 <= 1

def curve(roi, bg):
    c = f[:, roi].sum(1) / dt
    b = f[:, bg].sum(1) / dt
    return c - b * roi.sum() / bg.sum()                 # scaled to the same area

L, R = curve(roi_l, bg_l), curve(roi_r, bg_r)
w = (t >= 1) & (t <= 2.5)
print("right kidney:", round(100 * R[w].sum() / (R[w].sum() + L[w].sum())), "%")
${'```'}
Two details cause most errors: frames of different length (divide by time) and regions of different size (scale the background).

## Phase and amplitude in three lines
${'```'}python
import numpy as np
F = np.fft.fft(gated, axis=0)[1] * 2 / gated.shape[0]   # gated: (parts of the beat, rows, columns)
amplitude, phase = np.abs(F), np.degrees(np.angle(F)) % 360
${'```'}

## DICOM of nuclear medicine
| What | Element |
| Kind of study | (0008,0008) Image Type: STATIC, DYNAMIC, GATED, WHOLE BODY, TOMO |
| What each frame is | (0028,0009) Frame Increment Pointer names the vectors |
| Time phases | (0054,0030) Phase Vector, (0054,0032) Phase Information Sequence |
| Beats | (0054,0062) Gated Information Sequence |
| Tracer and activity | (0054,0016), (0018,1074) |
Many viewers show an NM file as one odd film, because they ignore the vectors. Your software should read (0028,0009) first.

## Where a model could help
- Finding the kidneys and drawing the regions: solved well by small networks, worth checking on ectopic and transplanted kidneys.
- Bone scan index: the share of the skeleton with abnormal uptake, as a number for follow-up.
- Quality first: a script that finds extravasation at the injection site, a full bladder over the sacrum or a patient who moved gives more value on Monday morning than another classifier.`,
    try: [['Take a parathyroid picture early and late, and tell which spot stays', S => S.mode === 'body' && S.ag === 'mibi' && S.t >= 2], ['Find the mismatch: a lung without blood but with air', S => S.ag === 'gas' && S.fd === 'pe'], ['Show that a wide kidney is not blocked', (S, v) => S.mode === 'reno' && S.reno === 'baggy' && v.half !== null && v.half < 15], ['Make the ejection fraction come out at least 10 points too low', (S, v) => S.mode === 'gate' && v.found > 0 && S.ef - v.found >= 10], ['Get more than 2 million counts in a bone scan', (S, v) => S.mode === 'body' && S.ag === 'mdp' && v.cnt > 2e6]],
  };
})();
