// From gray to sievert: one exposure and its many doses, organs and weights, examinations compared, reference levels.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen, h, inline } = App, { dose: DO, xray: X, V, clamp, lerp, TAU } = IL, INK = '#dce8f3', DIM = 'rgba(220,232,243,.66)', WAX = '#ffe14d', HOT = '#ff9a3c';
  const TIS = { mar: ['Bone marrow', 'Red bone marrow'], col: ['Colon', 'Colon'], lun: ['Lungs', 'Lung'], sto: ['Stomach', 'Stomach'], bre: ['Breast', 'Breast'], rem: ['All the rest', 'Remainder tissues'], gon: ['Gonads', 'Gonads'], bla: ['Bladder', 'Bladder'], oes: ['Oesophagus', 'Oesophagus'], liv: ['Liver', 'Liver'], thy: ['Thyroid', 'Thyroid'], bsu: ['Bone surface', 'Bone surface'], bra: ['Brain', 'Brain'], sal: ['Salivary glands', 'Salivary glands'], ski: ['Skin', 'Skin'] }, KEYS = Object.keys(TIS), W = k => DO.WT[TIS[k][1]];
  // absorbed dose in mGy. CT: organ doses of HPA-CRCE-028, the smaller ones estimated. Tracers: ICRP 128, times the usual activity
  const PAT = { ctc: ['CT of the chest', { mar: 5, col: .5, lun: 13.8, sto: 8, bre: 10.6, rem: 7, gon: .1, bla: .1, oes: 12, liv: 8, thy: 10, bsu: 8, bra: .3, sal: 1, ski: 3 }], cth: ['CT of the head', { mar: 3, lun: .1, rem: 1.6, oes: .1, thy: .6, bsu: 12, bra: 45, sal: 10, ski: 3 }], fdg: ['FDG PET, tracer only', { mar: 2.7, col: 3.2, lun: 4.9, sto: 2.7, bre: 2.2, rem: 3.6, gon: 3, bla: 32, oes: 2.9, liv: 5.1, thy: 2.5, bsu: 2.7, bra: 9.3, sal: 2.9, ski: 1.9 }], bone: ['Bone scan', { mar: 5.5, col: 3.8, lun: .8, sto: .7, bre: .4, rem: 1.5, gon: 1.8, bla: 29, oes: .6, liv: .7, thy: .8, bsu: 38, bra: 1, sal: .8, ski: .6 }] };
  // name, mSv, [number on the screen, unit], older UK survey. X-ray and CT at the national reference level (December 2025) times HPA or ICRP factors
  const k = (n, v, u, f, old) => [n, v * f, [v, u], old], EX = {
    x: [['Knee', .0002], ['Shoulder', .011], k('Chest, PA', .077, 'Gy cm²', .16, .014), k('Neck, 2 views', .24, 'Gy cm²', .13, .03), ['Skull', .068], ['Hip', .19], k('Pelvis', 1.6, 'Gy cm²', .14, .28), k('Abdomen', 1.7, 'Gy cm²', .18, .43), k('Chest spine', 2, 'Gy cm²', .13, .38), k('Lumbar spine', 3.9, 'Gy cm²', .14, .6), ['Small bowel, barium', 1.3], ['Barium swallow', 1.5], ['Barium enema', 2.2], ['Leg arteries', 2.3], ['Heart arteries', 3.9]],
    ct: [['Lungs, thin slices', 1.2], k('Head', 790, 'mGy cm', .0021, 1.4), k('Heart arteries', 170, 'mGy cm', .014), k('Sinuses', 160, 'mGy cm', .0021), k('Neck spine', 400, 'mGy cm', .0059), k('Chest', 290, 'mGy cm', .014, 6.6), k('Lung arteries', 310, 'mGy cm', .014), k('Kidney stones', 290, 'mGy cm', .015), k('Abdomen, pelvis', 530, 'mGy cm', .015, 6.7), k('Chest, abdo., pelvis', 660, 'mGy cm', .015, 10), k('Colon', 690, 'mGy cm', .015), k('Kidneys and ureters', 890, 'mGy cm', .015)],
    nm: DO.SCANS.map(s => [s[0].replace('Lung ventilation, ', 'Lungs, ').replace('Thyroid, pertechnetate', 'Thyroid').replace('Infection, ', '').replace('Heart, stress tetrofosmin', 'Heart, tetrofosmin').replace('FDG PET, whole body', 'FDG PET').replace('Brain perfusion, ', 'Brain, ').replace('Parathyroid, sestamibi', 'Parathyroid').replace('Dopamine transporter', 'Dopamine').replace('Thyroid cancer survey', 'Thyroid cancer'), s[3], [s[2], 'MBq'], null, s]) };
  for (const g in EX) EX[g].sort((a, b) => a[1] - b[1]);
  const Q = [
    ['air', 'Air kerma', 'The energy the beam gives to a kilogram of air, measured without a patient. It tells what the tube puts out. Physicists test tubes with it.'],
    ['dap', 'Dose area product', 'Air kerma times the size of the field. It is the same at every distance: the beam weakens just as fast as it spreads. Every X-ray room shows it, and the reference levels use it.'],
    ['esd', 'Entrance dose', 'At the skin, with what scatters back out of the body: a third more than in free air. It decides about skin burns.'],
    ['org', 'Organ dose', 'Energy per kilogram, averaged over one organ. This is what the cancer risk of that organ depends on.'],
    ['eff', 'Effective dose', 'One number for the whole person: all organ doses, each weighted for its sensitivity. For comparing examinations, not for the risk of one patient.'],
    ['det', 'Detector dose', 'What makes the picture. A thousandth of the skin dose. The exposure index is 100 times this number in µGy.'],
    ['amb', 'Dose in the room', 'Ambient dose equivalent, H*(10): what a survey meter shows where nobody stands. Walls and screens are planned with it.'],
    ['per', 'Badge', 'Personal dose equivalent, Hp(10), at a depth of 10 mm in the person who wears it. Hp(3) is for the lens of the eye, Hp(0.07) for the skin.'],
  ];
  const LV = { cap: ['CT chest, abdomen, pelvis', 660, 'mGy cm'], head: ['CT head', 790, 'mGy cm'], ctpa: ['CT lung arteries', 310, 'mGy cm'], cxr: ['Chest film, PA', .077, 'Gy cm²'], abd: ['Abdomen film', 1.7, 'Gy cm²'] };
  const WHY = { ok: ['No action', 'The median is below the national level, and heavier patients get more. That is how it should be.'], fixed: ['Same dose for everyone', 'The dose does not follow the weight: automatic exposure control is switched off. Switch it on. Thin patients profit most.'], twice: ['Some scanned twice', 'Two groups of dots: a third of the patients got about double. Look for a second phase nobody asked for, or for repeats.'], low: ['Far too low', 'A very low dose is no success by itself. Look at the pictures first. If they are good, the other rooms can learn from this one.'], heavy: ['Only heavy patients', 'The dose follows the weight correctly, but the sample is not standard. Take patients of 50 to 90 kg, or compare within size groups.'] };
  App.station({
    id: 'dose', title: 'From gray to sievert', nav: 'Dose and its many names', find: 'absorbed dose equivalent dose effective dose gray sievert weighting factor tissue radiation ICRP 103 air kerma KAP DAP entrance surface dose ESD organ dose ambient dose personal dose Hp(10) committed collective dose diagnostic reference level DRL NDRL audit median DLP',
    lede: 'One exposure has many doses. Each has its own place, its own unit and its own use. Mixing them up is the commonest mistake.',
    state: { mode: 'names', q: 'esd', kV: 78, aec: true, mAs: 30, sid: 110, fld: 100, th: 21, dep: 8, st: 1.5, apron: true, pat: 'own', on: ['thy'], D: 100, wr: 'x', En: 1, grp: 'nm', ex: 11, fac: 1, time: 1, lv: 'cap', room: 0 },
    build(c) {
      const { S, ui } = c, is = (...m) => m.includes(S.mode); let wv = null, shots = 0, laid = '';
      const sc = c.scene('a', { eye: [620, -2050, 1430], at: [0, 0, 1195], min: 300, max: 6000, fov: 32, hint: 'Click an organ to put it in the beam' }), lad = c.graphic('a', { cap: 'What the scans give', paint: (g, w, H) => is('drl') ? paintRooms(g, w, H) : paintList(g, w, H), onPick(x, y, ph) { if (ph !== 'down') return; if (is('drl')) { const i = Math.floor((y - ROOM0()) / ROOMH()); if (i >= 0 && i < 4) S.room = i; } else { const L = EX[S.grp], i = Math.floor((y - 44) / rowH()); if (L[i]) S.ex = i; } }, cursor: 'pointer' });
      const cb = c.chart('b', { cap: 'Dose', onPick(x) { if (is('names')) S.dep = clamp(x, 1, S.th - 1); else if (is('scans')) S.fac = clamp(x / 100, .25, 2); } }), tis = c.graphic('b', { cap: 'Organs and their weight', paint: paintTis, onPick(x, y, ph) { if (ph === 'down' && S.pat === 'own') { const i = Math.floor((y - 46) / ((tis.h - 52) / 15)); if (KEYS[i]) flip(KEYS[i]); } }, cursor: 'pointer' });
      const pan = c.panel('c'), flow = c.graphic('c', { cap: 'Step by step', paint: paintFlow }); pan.classList.add('faultbox');

      // ---------- one exposure: abdomen on the table ----------
      const E = App.EXAMS.abdomen, SLAB = 669.6, AXIS = 1855, OFF = 37, beam = () => X.beam({ kVp: S.kV, filter: { Al: 3 } }), deep = new Map();
      const T = d => { const b = beam(), key = S.kV; let t = deep.get(key); if (!t) { t = new Float32Array(90); let k0 = 0; const q = []; for (let e = 6; e < b.N.length; e++) { const w = b.N[e] * e * IL.muEnRho('air', e); k0 += w; q.push([w, IL.muRho('soft', e)]); } for (let i = 0; i < 90; i++) t[i] = q.reduce((a, [w, m]) => a + w * Math.exp(-m * i * .5 * .95), 0) / k0; deep.set(key, t); } return Math.exp(lerp(Math.log(t[Math.floor(d * 2)]), Math.log(t[Math.min(89, Math.floor(d * 2) + 1)]), d * 2 % 1)); }, build = d => 1 + (.35 + 1.15 * (1 - Math.exp(-d / 3)) + .09 * d) * (.35 + .65 * S.fld / 100);
      function one() {
        const b = beam(), f = S.fld / 100, area = E.w * E.h / 100 * f * f, d1 = X.dose({ beam: b, mAs: 1, SID: S.sid, thick: S.th, area, exam: 'abdomen' }), per = b.kerma * (100 / S.sid) ** 2 * T(S.th) * .8 * .7 * 1.4, mAs = S.aec ? 3 / per : S.mAs, esak = d1.esak * mAs, at = d => esak * (d1.ssd / (d1.ssd + d)) ** 2 * T(d) * build(d) * 1.06, skin = area * (d1.ssd / S.sid) ** 2, amb = esak * 1e-3 * skin / 400 / S.st ** 2 * 1.5; return { mAs, esak, at, esd: at(0), org: at(S.dep), exit: at(S.th), det: per * mAs, dap: d1.dap * mAs, eff: d1.eff * mAs, amb, per: amb * (S.apron ? .05 : 1), ssd: d1.ssd };
      }
      const mg = v => v >= 1000 ? sig(v / 1000, 2) + ' mGy' : sig(v, 2) + ' µGy', val = (o, q) => ({ air: () => mg(o.esak), dap: () => sig(o.dap, 2) + ' Gy cm²', esd: () => mg(o.esd), org: () => mg(o.org), eff: () => sig(o.eff, 2) + ' mSv', det: () => sig(o.det, 2) + ' µGy', amb: () => sig(o.amb, 2) + ' µSv', per: () => sig(o.per, 2) + ' µSv' })[q]();
      let root, man, cone, plate, dot, st = null; const Mx = new T3.Matrix4(), at3 = p => new T3.Vector3(...p).applyMatrix4(Mx).toArray();
      function roomView() {
        if (wv) return; wv = c.machine('a', { parts: { xr: { solid: ['base', 'cabinet'] } }, frames: { op: { axis: 'y' } }, extra: K => App.crew(K, { frame: 'op' }), floor: 0, light: [-.6, 1.3, 1], view: { dir: [.16, .24, 1], fill: .98, list: ['xr.tube', 'xr.yoke', 'xr.top', 'xr.base', 'lab.apron'] }, set: { see: true, names: false }, hint: 'Click a part. Drag to walk around', tick(now, dt) { return st && st.step(App.still.matches ? 0 : dt) > 0 ? 1 : 0; }, info: { 'xr.dap': () => ({ d: [['This exposure', val(one(), 'dap')]] }), 'xr.tdet': () => ({ d: [['Dose at the detector', val(one(), 'det')]] }), 'xr.taec': () => ({ d: [['It stops at', '3 µGy']] }), 'lab.badge': () => ({ d: [['It would read', val(one(), 'per')]] }), 'lab.apron': () => ({ d: [['In front of it', val(one(), 'amb')], ['Behind it', val(one(), 'per')]] }) } });
        if (!wv.ok) return; root = new T3.Group(); root.matrixAutoUpdate = false; wv.add(root); const stage = { add: o => root.add(...wv.own(o)), get gone() { return wv.gone; }, set dirty(v) { wv.invalidate(); } }; man = new T3.Group(); root.add(man); App.patient3d({ add: o => man.add(...wv.own(o)), get gone() { return wv.gone; }, set dirty(v) { wv.invalidate(); } }, { pose: 'down', organs: ['bone', 'liver', 'kidney', 'gut'], region: 'all', s: 3 }); cone = Sh.cone([0, 0, 0], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 0xffe9a0, .06); root.add(...wv.own(cone)); dot = new T3.Mesh(new T3.SphereGeometry(1, 20, 14), new T3.MeshBasicMaterial({ color: WAX, toneMapped: false, depthTest: false, transparent: true, opacity: .95 })); dot.renderOrder = 20; wv.add(dot); st = App.streaks(420); wv.add(st.obj); App.crewBody(9).then(m => { if (c.alive) { wv.ride('op', m); wv.invalidate(); } });
      }
      let P = null; function place3() {
        if (!wv || !wv.ok) return; const o = one(), B = wv.B; P = App.placeExam(E, S.sid, 0); Mx.set(0, 0, -1, E.c[2], 0, -1, 0, SLAB + P.c[1], -1, 0, 0, 0, 0, 0, 0, 1); root.matrix.copy(Mx); root.matrixWorldNeedsUpdate = true; const s = at3(P.S), px = s[0], py = s[1] + OFF, f = S.fld / 100, z = S.th / 21; man.scale.set(1, z, 1); man.position.y = 105 * (1 - z);
        wv.again('xr', ['column', 'hvcables', 'lift'], { arm: py, tx: px, ang: 0, rise: 0 }); B.turn('xr:head', 0); B.shift('xr:head', [px, py - AXIS, 0]); B.shift('xr.yoke', [px, py - AXIS, 0]); B.shift(['xr.bridge', 'xr.carriage', 'xr.balancer', 'xr.column'], [px, 0, 0]); const a = [S.st * 1000 * .97, 0, S.st * 1000 * .24]; B.shift('op', a); B.turn('op', 90);
        B.set({ hide: new Set(['wstand', 'wcarr', 'wdet', 'waec', 'wgrid', 'wcover', 'grips'].map(i => 'xr.' + i).concat(S.apron ? [] : ['lab.apron', 'lab.collar'])) }); const co = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => V.mad(V.mad(P.c, E.ax, u * E.w / 2 * f), E.ay, v * E.h / 2 * f)); Sh.setCone(cone, P.S, co); const top = 105 - S.th * 10, on = { air: [0, top - 170, E.c[2]], dap: [0, P.S[1] + 330, E.c[2]], esd: [0, top, E.c[2]], org: [0, top + S.dep * 10, E.c[2]], eff: [0, 0, 1400], det: [0, 198, E.c[2]] }[S.q]; const p = on ? at3(on) : S.q === 'amb' ? [a[0] * .62, 1150, a[2]] : [a[0] - 130, 1400, a[2] + 60]; dot.position.set(...p); dot.scale.setScalar(S.q === 'det' ? 22 : 17); wv.clearTags(); wv.tag(`${Q.find(q => q[0] === S.q)[1]}: ${val(o, S.q)}`, p); wv.fresh(); wv.invalidate(true);
      }
      function shoot() { if (!wv || !wv.ok || !P) return; const r = IL.rng(++shots * 17), o = one(), f = S.fld / 100, a = at3(P.S), op = [S.st * 970, 1200, S.st * 240]; for (let i = 0; i < 300; i++) { const t = V.mad(V.mad(P.c, E.ax, (r() - .5) * E.w * f), E.ay, (r() - .5) * E.h * f), b = at3(t), through = i % 60 === 0, d = through ? 1 : clamp((o.ssd - Math.log(r()) * 5.5) / S.sid, 0, .93), q = V.add(V.mul(a, 1 - d), V.mul(b, d)); setTimeout(() => { if (!c.alive || !wv) return; st.add(a, q, [1, .88, .45], { v: 5200, tail: 240, done: () => { if (through || i % 3) return; const u = r() * TAU, z = r() * 1.6 - .6, m = Math.sqrt(Math.max(0, 1 - z * z)), to = i % 15 === 0 ? V.add(op, [r() * 160 - 80, r() * 700 - 400, r() * 160 - 80]) : V.mad(q, [m * Math.cos(u), z, m * Math.sin(u)], 1300); st.add(q, to, [1, .55, .3], { v: 4200, tail: 190 }); } }); wv.invalidate(true); }, r() * 500); } }

      // ---------- organs ----------
      const body = Sh.group(), org = {}; sc.add(body); let built = false; const RAMP = [[0, '#4a7aa8'], [.35, '#b5552a'], [.7, '#ff9326'], [1, '#fff0b0']].map(([t, col]) => [t, new T3.Color(col)]), ramp = t => { for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) return RAMP[i - 1][1].clone().lerp(RAMP[i][1], (t - RAMP[i - 1][0]) / (RAMP[i][0] - RAMP[i - 1][0])); return RAMP[3][1].clone(); };
      function dress() {
        if (built) return; built = true; const g = App.patient3d({ add: o => { body.add(o); return o; }, get gone() { return sc.gone; }, set dirty(v) { sc.invalidate(); } }, { pose: 'down', region: 'all', s: 3.4, organs: ['bone', 'lung', 'liver', 'gut', 'urine', 'brain', 'heart', 'kidney', 'spleen', 'panc'] }), KEY = { bone: 'mar', lung: 'lun', liver: 'liv', gut: 'col', urine: 'bla', brain: 'bra', heart: 'rem', kidney: 'rem', spleen: 'rem', panc: 'rem' }; g.ready.then(() => { if (!c.alive) return; for (const n in KEY) if (g.parts[n]) { g.parts[n].userData.k = KEY[n]; (org[KEY[n]] = org[KEY[n]] || []).push(g.parts[n]); } paint3(); });
        const gh = () => App.ghost('#4a7aa8', { base: .1, rim: .5, glow: .6 }), ball = (key, p, r) => { const m = Sh.ball(1, gh(), p, r); m.userData.k = key; body.add(m); (org[key] = org[key] || []).push(m); }; for (const s of [-1, 1]) { ball('thy', [s * 15, -22, 1462], [9, 9, 21]); ball('bre', [s * 76, -92, 1296], [44, 17, 40]); ball('gon', [s * 15, -72, 846], [12, 11, 18]); ball('sal', [s * 59, -4, 1590], [9, 15, 22]); ball('sal', [s * 30, -46, 1560], [9, 14, 9]); } ball('sto', [58, -9, 1180], [30, 32, 50]); const oe = Sh.wire([[0, 8, 1470], [2, 22, 1400], [6, 24, 1320], [18, 12, 1250], [34, 2, 1222]], 7, gh()); oe.userData.k = 'oes'; body.add(oe); org.oes = [oe];
      }
      const doses = () => S.pat === 'own' ? Object.fromEntries(KEYS.map(q => [q, S.on.includes(q) ? S.D : 0])) : Object.fromEntries(KEYS.map(q => [q, PAT[S.pat][1][q] || 0])), wr = () => S.pat !== 'own' ? 1 : S.wr === 'x' ? 1 : S.wr === 'p' ? 2 : S.wr === 'a' ? 20 : DO.wrNeutron(S.En), eff = () => { const d = doses(); return KEYS.reduce((a, q) => a + d[q] * W(q), 0) * wr(); };
      function paint3() { const d = doses(), top = Math.max(1e-9, ...Object.values(d)); for (const q in org) { const t = d[q] > 0 ? S.pat === 'own' ? .72 : clamp(1 + Math.log10(d[q] / top) / 2.1, .06, 1) : 0, col = ramp(t); for (const m of org[q]) { const u = m.material.uniforms; u.color.value.copy(q === 'mar' && !t ? new T3.Color('#9aa8b4') : col); u.base.value = .05 + .52 * t; u.rim.value = .3 + .5 * t; if (u.glow) u.glow.value = .35 + .8 * t; } } sc.invalidate(); }
      function flip(q) { S.on = S.on.includes(q) ? S.on.filter(z => z !== q) : [...S.on, q]; }
      let dn = null; sc.el.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }); sc.el.addEventListener('click', e => { if (!is('one') || S.pat !== 'own' || !dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 5) return; const p = sc.hit(e, Object.values(org).flat()); if (p) { let o = p.object; while (o && !o.userData.k) o = o.parent; if (o) flip(o.userData.k); } });
      function paintTis(g, w, H) { const d = doses(), f = wr(), E1 = eff(), row = (H - 52) / 15, x0 = 104, x1 = w - 58; KEYS.forEach((q, i) => { const y = 46 + (i + .5) * row, on = d[q] > 0, L = (x1 - x0) * W(q) / .12, hh = Math.min(6, row * .36), part = E1 ? d[q] * f * W(q) / E1 : 0; g.fillStyle = 'rgba(130,160,195,.26)'; g.fillRect(x0, y - hh, L, 2 * hh); if (on) { g.fillStyle = S.pat === 'own' ? HOT : '#' + ramp(clamp(1 + Math.log10(d[q] / Math.max(...Object.values(d))) / 2.1, .06, 1)).getHexString(); g.fillRect(x0, y - hh, S.pat === 'own' ? L : Math.max(2, (x1 - x0) * part), 2 * hh); } pen.text(g, TIS[q][0], 8, y, { size: Math.min(12.5, row * .82), color: on ? '#ffffff' : DIM, bold: on && S.pat === 'own' }); pen.text(g, on ? sig(d[q] * f * W(q), 2) : '·', w - 8, y, { size: Math.min(12.5, row * .82), color: on ? WAX : DIM, align: 'right' }); }); }
      const boxes = (g, w, H, L) => { const y = 54, n = L.length, bh = Math.min(58, (H - y - 12 - (n - 1) * 26) / n); L.forEach(([t, v, sub, col], i) => { const y0 = y + i * (bh + 26); g.fillStyle = 'rgba(130,160,195,.12)'; g.fillRect(12, y0, w - 24, bh); pen.text(g, t, 24, y0 + bh * .33, { size: 12.5, color: DIM }); pen.text(g, v, 24, y0 + bh * .7, { size: Math.min(20, bh * .38), bold: true, color: col || '#ffffff' }); if (sub && i < n - 1) { pen.arrow(g, 40, y0 + bh + 3, 40, y0 + bh + 23, { color: WAX, width: 2, head: 7 }); pen.text(g, sub, 56, y0 + bh + 13, { size: 12.5, color: WAX }); } }); };
      const big = v => v >= 1000 ? sig(v / 1000, 3) + ' ' : sig(v, 3) + ' m';
      function paintFlow(g, w, H) {
        if (is('one')) { const d = doses(), E1 = eff(), n = KEYS.filter(q => d[q] > 0).length, ws = KEYS.reduce((a, q) => a + (d[q] > 0 ? W(q) : 0), 0), f = wr(); if (S.pat === 'own') boxes(g, w, H, [['Absorbed dose in each organ', n ? big(S.D) + 'Gy' : 'none', `× ${sig(f, 2)} for the radiation`], ['Equivalent dose in each organ', n ? big(S.D * f) + 'Sv' : 'none', `× ${sig(ws, 2)} for ${n === 1 ? 'this organ' : n + ' organs'}`], ['Effective dose of the person', n ? big(E1) + 'Sv' : 'none', '', WAX]]); else { const top = KEYS.reduce((a, q) => d[q] > d[a] ? q : a), most = KEYS.reduce((a, q) => d[q] * W(q) > d[a] * W(a) ? q : a); boxes(g, w, H, [['Highest organ dose', `${TIS[top][0]}, ${sig(d[top], 2)} mGy`, 'each organ × its weight, then add'], ['Adds most to the sum', `${TIS[most][0]}, ${sig(d[most] * W(most), 2)} mSv`, 'all 15 together'], ['Effective dose', sig(E1, 2) + ' mSv', '', WAX]]); } }
        if (is('scans')) { const q = cur(), E1 = q[1] * S.fac; boxes(g, w, H, q[2] ? [[S.grp === 'nm' ? 'Activity you inject' : S.grp === 'ct' ? 'Dose length product on the screen' : 'Dose area product on the screen', `${sig(q[2][0] * S.fac, 3)} ${q[2][1]}`, `× ${sig(q[1] / q[2][0], 2)} mSv for each ${q[2][1]}`], ['Effective dose', sig(E1, 2) + ' mSv', '÷ 2.6 mSv a year'], ['Average UK radiation for', E1 / 2.6 < .1 ? sig(E1 / 2.6 * 365, 2) + ' days' : E1 < 2.6 ? sig(E1 / 2.6 * 12, 2) + ' months' : sig(E1 / 2.6, 2) + ' years', '', WAX]] : [['UK survey of typical doses', sig(E1, 2) + ' mSv', '÷ 2.6 mSv a year'], ['Average UK radiation for', E1 / 2.6 < .1 ? (E1 / 2.6 * 365 < 1 ? sig(E1 / 2.6 * 365 * 24, 2) + ' hours' : sig(E1 / 2.6 * 365, 2) + ' days') : sig(E1 / 2.6 * 12, 2) + ' months', '', WAX]]); }
      }

      // ---------- examinations ----------
      const cur = () => EX[S.grp][clamp(S.ex, 0, EX[S.grp].length - 1)], rowH = () => (lad.h - 78) / EX[S.grp].length;
      function paintList(g, w, H) { const L = EX[S.grp], row = Math.min(24, rowH()), x0 = Math.min(150, w * .46), x1 = w - 46, lo = S.grp === 'x' ? 1e-4 : .01, X1 = v => x0 + Math.log(clamp(v, lo, 100) / lo) / Math.log(100 / lo) * (x1 - x0), yb = 44 + row * L.length; for (let e = Math.log10(lo); e <= 2; e++) { const x = X1(10 ** e); pen.line(g, [[x, 42], [x, yb + 2]], { color: 'rgba(130,160,195,.25)', width: 1 }); if (S.grp !== 'x' || e % 2 === 0) pen.text(g, e < 0 ? String(+(10 ** e).toFixed(4)) : fmt(10 ** e), x, yb + 13, { size: 11, align: 'center', color: DIM }); } pen.line(g, [[X1(2.6), 42], [X1(2.6), yb + 2]], { color: '#5cd0bd', width: 1.4, dash: [4, 3] }); L.forEach((q, i) => { const y = 44 + (i + .5) * row, s = i === S.ex, v = q[1] * (s ? S.fac : 1); if (s) { g.fillStyle = 'rgba(255,225,77,.13)'; g.fillRect(4, y - row / 2, w - 8, row); } g.fillStyle = s ? WAX : S.grp === 'x' ? '#d8861c' : S.grp === 'ct' ? '#dd5c86' : '#7fa52a'; g.fillRect(x0, y - Math.min(5, row * .3), Math.max(2, X1(v) - x0), 2 * Math.min(5, row * .3)); pen.text(g, q[0], x0 - 6, y, { size: Math.min(12.5, row * .8), align: 'right', color: s ? '#ffffff' : INK, bold: s }); pen.text(g, sig(v, 2), X1(v) + 5, y, { size: Math.min(12, row * .78), color: s ? WAX : INK, halo: '#122138' }); }); pen.text(g, 'dashed: a year in the UK, 2.6 mSv', w - 8, yb + 27, { size: 11, align: 'right', color: '#5cd0bd' }); }

      // ---------- audit ----------
      let seed = 3, rooms = [], solved = {}, nat = []; const lvl = () => LV[S.lv];
      function audit() { const r = IL.rng(seed * 71 + S.lv.length * 13), G = IL.gaussian(r), kinds = ['ok', 'fixed', 'twice', 'low', 'heavy']; for (let i = 4; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; } const D = lvl()[1]; rooms = kinds.slice(0, 4).map(t => { const L = Array.from({ length: 32 }, () => { const w = clamp((t === 'heavy' ? 99 : 71) + G() * (t === 'heavy' ? 9 : 12), 45, 130), f = t === 'fixed' ? 1.36 : (t === 'low' ? .3 : .76) * Math.exp(.018 * (w - 71)) * (t === 'twice' && r() < .42 ? 2.05 : 1); return [w, D * f * Math.exp(.1 * G())]; }), q = L.map(z => z[1]).sort((a, b) => a - b); return { t, L, med: (q[15] + q[16]) / 2 }; }); nat = Array.from({ length: 150 }, () => D / Math.exp(.6745 * .34) * Math.exp(.34 * G())); solved = {}; }
      const ROOMH = () => (lad.h - 58 - lad.h * .24 - 26) / 4, ROOM0 = () => 58 + lad.h * .24, xD = v => { const D = lvl()[1]; return 14 + clamp(Math.log(v / (D * .16)) / Math.log(4.2 / .16), 0, 1) * (lad.w - 28); };
      function paintRooms(g, w, H) { const D = lvl()[1], u = lvl()[2], bins = new Array(26).fill(0), y0 = ROOM0() - 14, rh = ROOMH(); for (const v of nat) bins[clamp(Math.floor((xD(v) - 14) / (w - 28) * 26), 0, 25)]++; const top = Math.max(...bins); bins.forEach((n, i) => { const bh = n / top * (y0 - 78), x = 14 + i * (w - 28) / 26; g.fillStyle = x + (w - 28) / 52 > xD(D) ? 'rgba(221,92,134,.75)' : 'rgba(62,151,234,.6)'; g.fillRect(x + .5, y0 - bh, (w - 28) / 26 - 1, bh); }); pen.text(g, '150 hospitals', 14, 62, { size: 11.5, color: DIM }); pen.line(g, [[xD(D), 44], [xD(D), H - 22]], { color: WAX, width: 1.8, dash: [5, 4] }); pen.text(g, 'national level ' + sig(D, 2), Math.min(xD(D) + 5, w - 120), 62, { size: 11.5, color: WAX, halo: '#122138' }); rooms.forEach((q, i) => { const y = ROOM0() + (i + .5) * rh, s = i === S.room; if (s) { g.fillStyle = 'rgba(255,225,77,.1)'; g.fillRect(6, y - rh / 2 + 1, w - 12, rh - 2); } pen.text(g, 'Room ' + (i + 1) + (solved[i] ? '  ✓' : ''), 12, y - rh / 2 + 11, { size: 12, bold: s, color: solved[i] ? '#8fd8a2' : s ? '#ffffff' : INK }); q.L.forEach(([, v], j) => { g.fillStyle = 'rgba(220,232,243,.62)'; g.beginPath(); g.arc(xD(v), y + 6 + ((j * 7) % 9 - 4) * Math.min(2.2, rh * .05), 2.3, 0, 7); g.fill(); }); pen.line(g, [[xD(q.med), y - rh * .3 + 8], [xD(q.med), y + rh * .42]], { color: q.med > D ? '#ff7a9c' : '#5fb2ff', width: 3 }); }); [.2, .5, 1, 2].forEach(f => pen.text(g, sig(D * f, 2), xD(D * f), H - 11, { size: 11, align: 'center', color: DIM })); pen.text(g, u, w - 8, H - 11, { size: 11, align: 'right', color: DIM }); }
      let said = null; function verdict(t) { const q = rooms[S.room]; said = [S.room, t, t === q.t]; if (t === q.t) { solved[S.room] = true; } board(); lad.redraw(); c.touch(); }
      function board() {
        if (is('names')) { const o = one(); pan.replaceChildren(h('ul.qty', null, Q.map(([key, n, t]) => h('li', null, h('button.opt' + (S.q === key ? '.on' : ''), { type: 'button', 'aria-pressed': S.q === key, onclick: () => { S.q = key; } }, h('span', null, n), h('b', null, val(o, key))), S.q === key ? h('p', { html: inline(t) }) : null)))); }
        if (is('drl')) { const q = rooms[S.room], n = Object.keys(solved).length, D = lvl()[1]; pan.replaceChildren(...[h('p.stem', null, `Room ${S.room + 1}: median ${sig(q.med, 2)} ${lvl()[2]}, ${q.med > D ? 'above' : 'below'} the national level. What do you do?`), h('ul.qty', null, Object.entries(WHY).map(([t, [n2]]) => h('li', null, h('button.opt' + (said && said[0] === S.room && said[1] === t ? '.on' : ''), { type: 'button', onclick: () => verdict(t) }, h('span', null, n2))))), said && said[0] === S.room ? h('p.verdict' + (said[2] ? '.ok' : '.no'), null, said[2] ? 'Right. ' + WHY[q.t][1] : 'Look at the chart above: does the dose follow the weight? Is there one group of dots or two?') : null, n === 4 ? h('p.verdict.ok', null, 'All four rooms are settled. Take a fresh audit for new ones.') : null].filter(Boolean)); }
      }
      function charts() {
        const m = S.mode; if (m !== laid) { laid = m; c.layout(m === 'names' ? '"a b" .66fr "a c" 1fr / minmax(0,1.02fr) minmax(0,1fr)' : '"a b" .92fr "a c" 1fr / minmax(0,1.02fr) minmax(0,1fr)'); } const vis = (e, on) => { if (e) e.style.display = on ? '' : 'none'; }; vis(sc.el, m === 'one'); vis(wv && wv.el, m === 'names'); vis(lad.el, is('scans', 'drl')); vis(cb.el, m !== 'one'); vis(tis.el, m === 'one'); vis(pan, is('names', 'drl')); vis(flow.el, is('one', 'scans'));
        if (m === 'names') { const o = one(), D = Array.from({ length: 61 }, (_, i) => i / 60 * S.th); cb.caption('Down through the body', 'dose in tissue, µGy'); const lo = Math.max(.01, o.det / 3); cb.set({ x: { label: 'Depth below the skin (cm)', min: 0, max: S.th + 6, name: 'Depth' }, y: { label: '', min: lo, max: o.esd * 2, log: true }, series: [{ name: 'Dose', color: 'var(--c1)', width: 2.6, area: .16, pts: D.map(d => [d, o.at(d)]) }], points: [{ x: 0, y: o.esd, text: 'skin' }, { x: S.dep, y: o.org, text: 'organ', color: 'var(--wax)' }, { x: S.th + 5, y: o.det, text: 'detector', color: 'var(--c0)' }], marks: [{ x: S.dep, text: sig(S.dep, 2) + ' cm' }], legend: false }); }
        if (m === 'one') { tis.caption('Organs and their weight', S.pat === 'own' ? 'bar: weight. Right: mSv it adds. Click to switch' : 'colour: share of the sum. Right: mSv it adds'); tis.redraw(); flow.redraw(); }
        lad.el.classList.toggle('long', m === 'scans'); tis.el.classList.toggle('long', m === 'one');      // many rows: a taller picture on a phone
        if (m === 'scans') { const q = cur(); lad.caption('Effective dose, mSv', { x: 'X-ray, adults', ct: 'CT, adults, one examination', nm: 'tracer only, adults' }[S.grp]); lad.redraw(); flow.redraw(); const F = Array.from({ length: 61 }, (_, i) => 20 + i * 3); cb.caption('Dose against noise', q[0]); cb.set({ x: { label: S.grp === 'nm' ? 'Activity (% of the usual)' : 'Dose (% of the usual)', min: 20, max: 200, name: 'Dose' }, y: { label: 'noise, usual = 1', min: 0, max: 2.4 }, series: [{ name: 'Noise', color: 'var(--c0)', width: 2.4, pts: F.map(f => [f, 1 / Math.sqrt(f / 100 * (S.grp === 'nm' ? S.time : 1))]) }], marks: [{ x: 100 * S.fac, text: fmt(100 * S.fac) + ' %' }], points: [{ x: 100 * S.fac, y: noise(), text: '× ' + fmt(noise(), 2) }], legend: false }); }
        if (m === 'drl') { const q = rooms[S.room], D = lvl()[1]; lad.caption(lvl()[0], `${lvl()[2]}, click a room`); lad.redraw(); cb.caption(`Room ${S.room + 1}, each dot a patient`, lvl()[2]); cb.set({ x: { label: 'Weight (kg)', min: 40, max: 130, name: 'Weight' }, y: { label: '', min: 0, max: Math.max(...q.L.map(z => z[1]), D) * 1.12 }, series: [{ name: 'Patients', color: 'var(--c1)', dots: true, pts: q.L }], marks: [{ y: D, text: 'national level' }], legend: false, hover: false }); }
        board();
      }
      const noise = () => 1 / Math.sqrt(S.fac * (S.grp === 'nm' ? S.time : 1)), k_ = (...m) => () => is(...m); audit();
      ui.only('q', Q.map(q => q[0]));
      c.console(
        ui.group('Look at', ui.seg('mode', null, [['names', 'One exposure'], ['one', 'Gray to sievert'], ['scans', 'Examinations'], ['drl', 'Reference levels']])),
        ui.group('Set it', ui.slider('kV', 'Tube voltage', 60, 120, 1, { unit: 'kV', when: k_('names') }), ui.toggle('aec', 'Automatic exposure', { when: k_('names') }), ui.slider('mAs', 'mAs', 1, 200, 1, { log: true, when: () => is('names') && !S.aec }), ui.slider('sid', 'Tube to detector', 90, 150, 1, { unit: 'cm', when: k_('names') }), ui.slider('fld', 'Field', 30, 100, 1, { unit: '%', when: k_('names') }), ui.slider('th', 'Patient, front to back', 15, 32, .5, { unit: 'cm', when: k_('names') }),
          ui.select('pat', 'Dose from', [['own', 'your own beam'], ...Object.entries(PAT).map(([q, p]) => [q, p[0]])], { when: k_('one') }), ui.slider('D', 'Absorbed dose', 1, 1000, 1, { log: true, unit: 'mGy', when: () => is('one') && S.pat === 'own' }), ui.seg('wr', 'Radiation', [['x', 'X, γ, β'], ['p', 'Protons'], ['n', 'Neutrons'], ['a', 'Alpha']], { when: () => is('one') && S.pat === 'own' }), ui.slider('En', 'Neutron energy', .001, 100, .001, { log: true, fmt: v => sig(v, 2) + ' MeV', when: () => is('one') && S.pat === 'own' && S.wr === 'n' }),
          ui.seg('grp', null, [['x', 'X-ray'], ['ct', 'CT'], ['nm', 'Nuclear']], { when: k_('scans') }), ui.select('ex', 'Examination', () => EX[S.grp].map((q, i) => [i, q[0]]), { when: k_('scans') }), ui.slider('fac', 'Dose or activity', .25, 2, .05, { fmt: v => fmt(100 * v) + ' % of usual', when: k_('scans') }), ui.slider('time', 'Scanning time', .5, 4, .1, { fmt: v => '× ' + fmt(v, 1), when: () => is('scans') && S.grp === 'nm' }),
          ui.select('lv', 'Examination', Object.entries(LV).map(([q, l]) => [q, l[0]]), { when: k_('drl') }), ui.seg('room', 'Room', [[0, '1'], [1, '2'], [2, '3'], [3, '4']], { when: k_('drl') })),
        ui.group('Do it', ui.row(ui.button('Expose', shoot, { go: true, when: k_('names') }), ui.button('Whole body', () => { S.on = [...KEYS]; }, { go: true, when: () => is('one') && S.pat === 'own' }), ui.button('Clear', () => { S.on = []; }, { when: () => is('one') && S.pat === 'own' }), ui.button('Fresh audit', () => { seed++; said = null; audit(); charts(); }, { go: true, when: k_('drl') })), ui.slider('dep', 'Organ depth', 1, 20, .5, { unit: 'cm', when: k_('names') }), ui.slider('st', 'Operator stands at', 1, 2.5, .1, { unit: 'm', when: k_('names') }), ui.toggle('apron', 'Apron', { when: k_('names') })),
        ui.group('Numbers', ui.read(() => { if (is('names')) { const o = one(); return [['mAs', sig(o.mAs, 2)], ['Skin against detector', '× ' + fmt(+(o.esd / o.det).toPrecision(2))], ['National level', '1.7 Gy cm²', o.dap > 1.7 ? 'warn' : 'ok'], ['Operator, one exposure', val(o, 'per')]]; } if (is('one')) { const e = eff(); return [['Radiation weighting', sig(wr(), 3)], ['Effective dose', big(e) + 'Sv'], ['Average UK radiation for', sig(e / 2.6, 2) + ' years']]; } if (is('scans')) { const q = cur(), s = q[4]; return [['Effective dose', sig(q[1] * S.fac, 2) + ' mSv'], ['Image noise', '× ' + fmt(noise(), 2), noise() > 1.15 ? 'warn' : 'ok'], ['Cancer risk, age 40', '1 in ' + fmt(+(100 / (DO.riskAt(q[1] * S.fac, 40, 'female') + DO.riskAt(q[1] * S.fac, 40, 'male')) * 2 / 100).toPrecision(1))], ...(q[3] ? [['UK survey, older', sig(q[3], 2) + ' mSv']] : []), ]; } const q = rooms[S.room]; return [['Median of 32', sig(q.med, 2) + ' ' + lvl()[2]], ['Against the level', fmt(100 * q.med / lvl()[1]) + ' %', q.med > lvl()[1] ? 'warn' : 'ok'], ['Patients above it', `${q.L.filter(z => z[1] > lvl()[1]).length} of 32`], ['Rooms settled', `${Object.keys(solved).length} of 4`]]; })));
      return {
        update(d) {
          if (d.has('grp') && !d.first) { S.ex = Math.min(S.ex, EX[S.grp].length - 1); S.time = 1; } if (d.has('lv') && !d.first) { said = null; audit(); } if (d.has('room') && !d.first) said = null; if (is('names')) { roomView(); } if (is('one')) { dress(); paint3(); } charts(); if (is('names')) place3();
        },
        values: () => { const o = one(); return { esd: mg(o.esd), dap: sig(o.dap, 2) + ' Gy cm²', effn: sig(o.eff, 2) + ' mSv', wt: sig(KEYS.reduce((a, q) => a + (S.on.includes(q) ? W(q) : 0), 0), 3), wr: sig(wr(), 3), e: big(eff()) + 'Sv', E: eff(), n: S.on.length, ratio: o.esd / o.det, esdN: o.esd, sum: sig(eff(), 2) + ' mSv', noise: noise(), done: Object.keys(solved).length }; },
      };
    },
  });
  const R = String.raw;
  App.text.dose = {
    read: R`
## One exposure, eight doses
[[Expose|mode=names;q=esd]] an abdomen. The same picture has eight numbers, each at its own place. Click them on the list.
| You want to know | Look at | Unit |
| Will the skin burn? | [[entrance dose\|mode=names;q=esd]] | mGy |
| Is my room as good as others? | [[dose area product\|mode=names;q=dap]], in CT CTDI and DLP | Gy cm², mGy cm |
| Is the picture good enough? | [[detector dose\|mode=names;q=det]] | µGy |
| Which scan is the bigger risk? | [[effective dose\|mode=names;q=eff]] | mSv |
| Is it safe to stand here? | [[dose in the room\|mode=names;q=amb]] | µSv |
| What did I get? | [[the badge\|mode=names;q=per]] | µSv |
Only one photon in a few hundred reaches the detector. The rest is dose without a picture.

## From gray to sievert
1. **Absorbed dose**, in {{gray}}: energy per kilogram.
2. Times the {{radiation weighting factor}}: **equivalent dose**, in {{sievert}}. 1 for X-rays, gamma and beta, 2 for protons, 20 for alpha particles, [[2.5 to 20 for neutrons|mode=one;pat=own;wr=n;En=1;on=lun;D=10]].
3. Times the {{tissue weighting factor}} of each organ, all added: **effective dose**, in sievert.
| Weight | Tissues |
| 0.12 | bone marrow, colon, lung, stomach, breast, all the rest together |
| 0.08 | gonads |
| 0.04 | bladder, oesophagus, liver, thyroid |
| 0.01 | bone surface, brain, salivary glands, skin |
[[100 mGy to the thyroid alone|mode=one;pat=own;wr=x;on=thy;D=100]] is an effective dose of 4 mSv. It carries the same total risk as 4 mSv to the whole body.

Look where the dose goes: [[CT of the chest|mode=one;pat=ctc]], [[CT of the head|mode=one;pat=cth]], [[FDG|mode=one;pat=fdg]], [[bone scan|mode=one;pat=bone]]. The brain gets 45 mGy in a head CT, but the effective dose is small, because the brain has a low weight.

## What effective dose is not for
> It is an average over all ages and both sexes. Use it to compare examinations and to plan. Do not use it for the risk of one patient, nor for skin burns, nor for therapy.

## Reference levels
A {{diagnostic reference level}} is set where three quarters of the hospitals stay below. Compare the **median of a group** of standard patients with it, [[room by room|mode=drl;lv=cap;room=0]]. One patient above it is no mistake. A room whose median lies above it needs a reason or a repair.
| UK level, December 2025 | |
| Chest PA | 0.077 Gy cm² |
| Abdomen, pelvis | 1.7 and 1.6 Gy cm² |
| CT head | 790 mGy cm |
| CT chest, abdomen and pelvis | 660 mGy cm |
| CT lung arteries | 310 mGy cm |
| Mammography | 2.5 mGy for a view |
All of them: [[Reference|@reference:]] and [[the official list|^https://www.gov.uk/government/publications/diagnostic-radiology-national-diagnostic-reference-levels-ndrls/ndrl]].`,
    physics: R`
## The definitions
$$ D = \frac{d\bar{\varepsilon}}{dm} \qquad H_T = \sum_R w_R\,D_{T,R} \qquad E = \sum_T w_T\,H_T $$
= Radiation weighting factor | wr
= Sum of the tissue weights now | wt
= Effective dose | e
$1\ \mathrm{Gy} = 1\ \mathrm{J/kg}$. It would warm the tissue by 0.0002 °C. The harm does not come from the heat. It comes from the way the energy arrives: in packets large enough to break bonds.

## Neutrons
$$ w_R = 2.5 + 18.2\,e^{-[\ln E]^2/6} \quad (E < 1\ \mathrm{MeV}) $$
The peak of 20 lies at 1 MeV. There a neutron hands most energy to the protons it hits.

## Kerma and dose
Kerma is the energy handed over to electrons. Dose is the energy that stays. At diagnostic energies the electrons stop within a millimetre, so both are equal.

## Entrance dose
$$ ESD = K_{air}(100\,\mathrm{cm}) \cdot \left(\frac{100}{SSD}\right)^2 \cdot BSF $$
= Now | esd
The back scatter factor (BSF) is 1.3 to 1.4 for a large field.

## Dose area product
$$ DAP = K_{air} \cdot A \qquad E \approx k \cdot DAP $$
= Now | dap
= Effective dose, k = 0.18 for the abdomen | effn
The factor $k$ comes from simulated photons in a model of the body. It is 0.16 for the chest and 0.003 for a foot, because there is little to harm in a foot.

## Other quantities
| Quantity | What it is |
| Committed dose | all the dose that a nuclide taken in will give over the next 50 years (children: to the age of 70) |
| Collective dose | sum over a population, in man Sv. UK diagnostics: about 27,000 a year |
| CTDI, DLP, SSDE | [[CT dose\|@ctdose:]] |
| Mean glandular dose | [[breast\|@mammo:]] |
| Ambient dose H*(10) | in a sphere of tissue, 10 mm deep |
| Personal dose Hp(10), Hp(3), Hp(0.07) | in the wearer: body, eye lens, skin |`,
    build: R`
## Effective dose from organ doses
${'```'}python
W_T = {"marrow": .12, "colon": .12, "lung": .12, "stomach": .12, "breast": .12, "remainder": .12,
       "gonads": .08, "bladder": .04, "oesophagus": .04, "liver": .04, "thyroid": .04,
       "bone surface": .01, "brain": .01, "salivary glands": .01, "skin": .01}
assert abs(sum(W_T.values()) - 1) < 1e-9          # the weights always add up to one

ct_chest = {"marrow": 5, "colon": .5, "lung": 13.8, "stomach": 8, "breast": 10.6, "remainder": 7,
            "gonads": .1, "bladder": .1, "oesophagus": 12, "liver": 8, "thyroid": 10,
            "bone surface": 8, "brain": .3, "salivary glands": 1, "skin": 3}      # mGy

E = sum(W_T[t] * ct_chest.get(t, 0) for t in W_T)
print(f"{E:.1f} mSv")
assert 6 < E < 7.2
${'```'}

## An audit that does not fool you
${'```'}python
import numpy as np

rng = np.random.default_rng(4)
kg = np.clip(rng.normal(74, 15, 300), 45, 130)
dlp = 520 * np.exp(0.018 * (kg - 71)) * np.exp(rng.normal(0, .12, 300))

standard = dlp[(kg > 50) & (kg < 90)]                   # the national level is meant for standard patients
boot = [np.median(rng.choice(standard, len(standard))) for _ in range(2000)]
lo, hi = np.percentile(boot, [2.5, 97.5])
print(f"median {np.median(standard):.0f} mGy cm, 95 % interval {lo:.0f} to {hi:.0f}, level 660")
print("slope with weight:", round(np.polyfit(kg, np.log(dlp), 1)[0], 3), "per kg (0 means: no automatic exposure)")
assert np.median(standard) < 660
${'```'}
Use the median, not the mean: a few very heavy patients pull the mean up.

## Where the numbers are in a file
| Number | Place in the {{RDSR}} |
| DAP, total | 113722, Dose Area Product Total |
| Air kerma at the reference point | 113725, Dose (RP) Total |
| CTDIvol, DLP | 113830 Mean CTDIvol, 113838 DLP |
| Mean glandular dose | 111631 Average Glandular Dose |
| Activity | 113507 Administered activity |
Watch the units. DAP comes in Gy·m² in DICOM reports, in µGy·m², mGy·cm² or cGy·cm² on screens. A factor of 10,000 between two rooms is nearly always a unit.

## Organ doses for real patients
Tables hold for one standard body. Newer software finds the organs in the CT itself, with a segmentation network, and then sends simulated photons through that body. That gives organ doses for the patient on the table. The effective dose stays a quantity for a reference person, so report the organ doses.`,
    try: [['Halve the entrance dose with the picture unchanged', (S, v) => S.mode === 'names' && S.aec && S.th === 21 && v.esdN < 1070], ['Give all organs the same dose. Compare effective and absorbed dose', (S, v) => S.mode === 'one' && S.pat === 'own' && v.n === 15], ['Find one organ where 100 mGy of X-rays gives only 1 mSv', (S, v) => S.mode === 'one' && S.pat === 'own' && S.wr === 'x' && v.n === 1 && S.D === 100 && Math.abs(v.E - 1) < .01], ['Halve the activity of a bone scan and keep the noise the same', (S, v) => S.mode === 'scans' && S.grp === 'nm' && EX.nm[S.ex][0] === 'Bone scan' && S.fac <= .5 && v.noise < 1.03], ['Settle all four rooms of an audit', (S, v) => S.mode === 'drl' && v.done === 4]],
  };
})();
