// A complete radiographic exposure of the virtual patient.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig } = App, { xray: X, V, patient, clamp } = IL;
  // dir: from tube to detector. face: from the middle of the patient to the detector, mm: half the body plus what the wall stand (41 mm) or the table (80 mm)
  // puts in between. ax: image right, ay: image down (patient axes).
  const EX = App.EXAMS = {
    chestpa: { name: 'Chest PA', region: 'trunk', c: [0, 0, 1278], dir: [0, -1, 0], face: 151, ax: [1, 0, 0], ay: [0, 0, -1], w: 430, h: 430, thick: 24, erect: true, conv: 'chest', dr: 250, def: { target: 2.5, kVp: 120, sid: 180, grid: 12, det: 'csi' } },
    chestlat: { name: 'Chest lateral', region: 'trunk', c: [0, 0, 1278], dir: [1, 0, 0], face: 267, pose: 'up', ax: [0, 1, 0], ay: [0, 0, -1], w: 350, h: 430, thick: 34, erect: true, conv: 'chestlat', dr: 250, def: { target: 2.5, kVp: 125, sid: 180, grid: 12, det: 'csi' } },
    chestap: { name: 'Chest AP, at the bedside', region: 'trunk', c: [0, 0, 1278], dir: [0, 1, 0], face: 128, bed: true, ax: [1, 0, 0], ay: [0, 0, -1], w: 430, h: 430, thick: 24, erect: false, conv: 'chest', dr: 250, def: { target: 2.5, kVp: 90, sid: 110, grid: 0, det: 'csi' } },
    abdomen: { name: 'Abdomen AP', region: 'trunk', c: [0, 0, 1060], dir: [0, 1, 0], face: 198, ax: [1, 0, 0], ay: [0, 0, -1], w: 380, h: 430, thick: 23, erect: false, conv: 'abdomen', dr: 300, def: { target: 3, kVp: 78, sid: 110, grid: 12, det: 'csi' } },
    pelvis: { name: 'Pelvis AP', region: 'trunk', c: [0, 0, 978], dir: [0, 1, 0], face: 198, ax: [1, 0, 0], ay: [0, 0, -1], w: 430, h: 310, thick: 22, erect: false, conv: 'pelvis', dr: 300, def: { target: 3, kVp: 75, sid: 110, grid: 12, det: 'csi' } },
    skullpa: { name: 'Skull PA', region: 'head', c: [0, 0, 1636], dir: [0, -1, 0], face: 152, ax: [1, 0, 0], ay: [0, 0, -1], w: 240, h: 300, thick: 19, erect: true, conv: 'skull', dr: 300, def: { target: 3, kVp: 75, sid: 115, grid: 12, det: 'csi' } },
    skulllat: { name: 'Skull lateral', region: 'head', c: [0, 0, 1632], dir: [1, 0, 0], face: 126, pose: 'turned', ax: [0, 1, 0], ay: [0, 0, -1], w: 300, h: 260, thick: 15, erect: true, conv: 'skull', dr: 300, def: { target: 3, kVp: 70, sid: 115, grid: 12, det: 'csi' } },
  };
  /** Source, detector corner and edges for an exam. */
  function place(e, sid, gap, tilt = 0) { const c = V.mad(e.c, e.dir, e.face + gap * 10), S = V.mad(c, e.dir, -sid * 10), D0 = V.mad(V.mad(c, e.ax, -e.w / 2), e.ay, -e.h / 2); return { S, c, D0, Du: V.mul(e.ax, e.w), Dv: V.mul(e.ay, e.h), project(p) { const d = V.sub(p, S), n = e.dir, t = V.dot(V.sub(c, S), n) / V.dot(d, n), q = V.sub(V.mad(S, d, t), D0); return [V.dot(q, e.ax) / e.w, V.dot(q, e.ay) / e.h]; } }; }
  App.placeExam = place;
  const RING = { gallstone: 24, kidneystone: 12, nodule: 16, pneumonia: 45, effusion: 55, pneumothorax: 55, freeair: 45, aorticcalc: 45, hip: 60, fracture: 32, steatosis: 0, cyst: 0, haemangioma: 0, metastases: 0, ich: 0, subdural: 0, infarct: 0, tumour: 0, plaques: 0, aneurysm: 0 };
  const FT = ['pneumonia', 'nodule', 'effusion', 'pneumothorax', 'freeair', 'aorticcalc', 'gallstone', 'kidneystone', 'hip', 'fracture'];
  App.station({
    id: 'radiograph', title: 'Take a radiograph', find: 'dual energy subtraction bone soft tissue chest abdomen pelvis skull exposure index AEC grid collimation SID magnification DAP entrance dose',
    lede: 'Choose the examination, set the generator and expose. The film is computed from the beam, the patient, the scatter and the detector.',
    state: { exam: 'chestpa', find: [], aec: true, target: 2.5, mAs: 2, kVp: 120, sid: 180, gap: 0, grid: 12, det: 'csi', focus: 1.2, field: 100, extra: 0, edge: .7, invert: false, marks: false, two: 'off', drift: 0 },
    preset(o) { return o.exam && EX[o.exam] ? { gap: 0, field: 100, ...EX[o.exam].def, ...o } : o; },
    build(c) {
      const { S, ui } = c; c.layout('"a b" 1fr / minmax(0,1fr) minmax(0,1fr)');
      // the room from "Take it apart", in millimetres: floor at y = 0, table along x, wall stand at the right
      const exam = () => EX[S.exam], WALL = 1660, SLAB = 669.6, AXIS = 1855, OFF = 37, size = () => fmt(exam().w / 10 * S.field / 100) + ' × ' + fmt(exam().h / 10 * S.field / 100) + ' cm';
      const setting = () => ({ d: [['Setting', S.kVp + ' kVp, ' + (out ? sig(out.mAs) : sig(S.mAs)) + ' mAs'], ['Focal spot', S.focus + ' mm']] }), grid = () => ({ d: [['Ratio', S.grid + ':1'], ['Scatter to primary behind it', out ? fmt(out.spr, 2) : 'expose first']] }), aec = () => ({ d: [['Automatic exposure', S.aec ? 'on: stops at ' + sig(S.target) + ' µGy' : 'off: the mAs are set by hand']] }), plateI = () => ({ d: [['Exposure index', out ? fmt(out.ei) : 'expose first'], ['Image', size()]] });
      const sc = c.machine('a', { parts: { xr: { solid: ['base', 'cabinet'] } }, floor: 0, light: [-.6, 1.3, 1], view: { dir: [-.34, .13, 1], fill: .95 }, set: { see: true }, hint: 'Click a part. Drag to walk around', extra,
        info: { 'xr.tube': setting, 'xr.wgrid': grid, 'xr.tgrid': grid, 'xr.waec': aec, 'xr.taec': aec, 'xr.wdet': plateI, 'xr.tdet': plateI, 'xr.collimator': () => ({ d: [['Field at the detector', size()]] }), 'xr.dap': () => ({ d: [['This exposure', out ? sig(dose().dap) + ' Gy cm²' : 'expose first']] }), 'lab.bed': { n: 'Trolley', w: 'Patients who cannot stand get their chest film lying down. The detector slides under the back, without a grid and at a shorter distance. On a ward a mobile unit does this job.' } } }), film = c.film('b', { fmt: v => fmt(v * 100) + ' %', window: true });
      function extra(K) { K.part('lab.bed', { sys: 'lab', cut: false, pin: [1200, 660, 380] }, p => { const X = 403; p.box('pad#3f6d8a', [2010, 124, 800], [X, 602, 0], { r: 30, sm: 4 }); p.box('zinc', [1980, 8, 700], [X, 536, 0], { r: 2 }); p.box('cover#d5dbe0', [760, 250, 430], [X, 390, 0], { r: 40, sm: 4 }); p.box('cover', [1500, 70, 470], [X, 190, 0], { r: 30, sm: 4 }); for (const s of [-1, 1]) { p.box('alux', [2040, 44, 30], [X, 512, s * 370], { r: 6 }); p.box('cover', [36, 400, 800], [X + s * 1046, 640, 0], { r: 16, sm: 3 }); p.pipe('chrome', [[X + s * 1064, 760, -240], [X + s * 1100, 770, -230], [X + s * 1100, 770, 230], [X + s * 1064, 760, 240]], 11, { bend: 24 }); for (const z of [-1, 1]) p.in([X + s * 700, 0, z * 270], null, () => { p.cyl('rubber', 70, 34, [0, 71, 0], { ax: 'z', b: 9 }); p.cyl('plastic#93a3b2', 46, 38, [0, 71, 0], { ax: 'z', b: 3 }); p.box('dark', [34, 90, 60], [0, 130, 0], { r: 8 }); }); } p.pipe('chrome', [[X - 560, 540, -410], [X - 560, 800, -410], [X + 420, 800, -410], [X + 420, 540, -410]], 10, { bend: 50 }); for (let i = 1; i < 6; i++) p.pipe('chrome', [[X - 560 + i * 163, 540, -410], [X - 560 + i * 163, 800, -410]], 7, { raw: true }); }); }
      const root = new T3.Group(); root.matrixAutoUpdate = false; sc.add(root); const cone = Sh.cone([0, 0, 0], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 0xffe9a0, .055), plate = Sh.screen(64, 64), disp = Sh.screen(512, 222); root.add(...sc.own(cone, plate)); plate.renderOrder = 2; disp.rotation.x = -14 * Math.PI / 180; disp.position.set(0, 1875.4, 172.6); disp.scale.set(228, 99, 1); sc.ride('xr.handle', disp);
      let out = null, pair = null, P = null, pathKey = '', paths = null, seen = ''; const people = {}, stage = { add: o => root.add(...sc.own(o)), get gone() { return sc.gone; }, set dirty(v) { sc.invalidate(); } };
      /** The patient, once for every way of standing. For a side view of the skull the body faces the stand and only the head is turned. */
      function person(k) { if (!people[k]) { const g = people[k] = App.patient3d(stage, { pose: k === 'up' ? 'up' : 'down', organs: ['bone', 'lung', 'heart'], region: 'all', s: 3 }); if (k === 'turned') { g.visible = false; g.ready.then(() => { for (const n in g.parts) { const m = g.parts[n], o = m.geometry.clone(); for (const [at, y0] of [['position', 10], ['normal', 0]]) { const p = o.attributes[at], z = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const t = clamp((z.getZ(i) - 1430) / 100, 0, 1), a = 1.36 * (1 - t * t * (3 - 2 * t)), x = p.getX(i), y = p.getY(i) - y0; p.setXY(i, x * Math.cos(a) - y * Math.sin(a), y0 + x * Math.sin(a) + y * Math.cos(a)); } } m.geometry = o; } g.visible = (exam().pose || 'down') === k; sc.invalidate(); }).catch(() => {}); } } for (const n in people) people[n].visible = n === k && (n !== 'turned' || people[n].parts.skin !== undefined); return people[k]; }
      function show3d() { const g = disp.g; g.fillStyle = '#08131f'; g.fillRect(0, 0, 512, 222); [['Distance', S.sid + ' cm'], ['Angle', exam().erect ? '90°' : '0°'], ['Field', size()]].forEach(([a, b], i) => { g.fillStyle = '#7fb4dd'; g.font = '600 34px Bahnschrift'; g.textAlign = 'left'; g.fillText(a, 24, 54 + i * 66); g.fillStyle = i === 2 ? '#ffe14d' : '#fff'; g.font = '700 46px Bahnschrift'; g.textAlign = 'right'; g.fillText(b, 490, 58 + i * 66); }); disp.flush(); }
      /** Bring tube, detector and patient into the places the exam asks for. */
      function room() {
        const e = exam(), f = S.field / 100; P = place(e, S.sid, S.gap); const M = new T3.Matrix4(), at = p => new T3.Vector3(...p).applyMatrix4(M).toArray();
        if (e.erect) M.set(e.dir[0], e.dir[1], 0, WALL - V.dot(P.c, e.dir), 0, 0, 1, 0, e.dir[1], -e.dir[0], 0, 0, 0, 0, 0, 1); else M.set(0, 0, -1, e.c[2], 0, -1, 0, SLAB + P.c[1], -1, 0, 0, 0, 0, 0, 0, 1);
        root.matrix.copy(M); root.matrixWorldNeedsUpdate = true; const s = at(P.S), ang = e.erect ? 90 : 0, px = e.erect ? s[0] - OFF : s[0], py = e.erect ? s[1] : s[1] + OFF; person(e.pose || 'down');
        const co = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => V.mad(V.mad(P.c, e.ax, a * e.w / 2 * f), e.ay, b * e.h / 2 * f)); Sh.setCone(cone, P.S, co); plate.place(V.mad(P.D0, e.dir, -26), P.Du, P.Dv); show3d();
        if (sc.ok) {
          const B = sc.B, rise = e.erect || e.bed ? 0 : S.gap * 10, hide = e.bed ? ['top', 'float', 'lift', 'base', 'pedals', 'tbucky', 'taec', 'tgrid'].map(i => 'xr.' + i) : ['lab.bed']; if (!S.grid) hide.push('xr.wgrid', 'xr.tgrid');
          sc.again('xr', ['column', 'hvcables', 'lift'], { arm: py, tx: px, ang, rise }); B.turn('xr:head', ang); B.shift('xr:head', e.erect ? [px + AXIS, py, 0] : [px, py - AXIS, 0]); B.shift('xr.yoke', [px, py - AXIS, 0]); B.shift(['xr.bridge', 'xr.carriage', 'xr.balancer', 'xr.column'], [px, 0, 0]);
          B.shift(['xr.wcarr', 'xr.wdet', 'xr.waec', 'xr.wgrid', 'xr.wcover', 'xr.grips'], [0, e.erect ? e.c[2] - 1350 : 0, 0]); B.shift(['xr.top'], [e.erect ? -Math.max(0, S.gap - 20) * 14 : 0, rise, 0]); B.shift(['xr.float'], [0, rise, 0]);
          B.set({ hide: new Set(hide), names: ['xr.tube', 'xr.collimator', ...(e.erect ? ['xr.wgrid', 'xr.wdet'] : e.bed ? ['xr.tdet', 'lab.bed'] : ['xr.tgrid', 'xr.tdet'])] }); sc.def.view = e.erect ? { dir: [-.34, .13, 1], fill: .97, list: ['xr.tube', 'xr.handle', 'xr.wstand', 'xr.wcover'] } : { dir: [.42, .3, 1], fill: .97, list: ['xr.tube', 'xr.yoke', e.bed ? 'lab.bed' : 'xr.top', e.bed ? 'xr.tdet' : 'xr.base'] };
          const k = (e.erect ? 'e' : e.bed ? 'b' : 't'); if (k !== seen) { B.home(seen ? 800 : 0); seen = k; } sc.fresh();
        }
        sc.invalidate(true);
      }
      const shoot = c.live(async (draft, stale) => {
        const e = exam(), w = draft ? 300 : 620, h = Math.round(w * e.h / e.w), opts = { findings: S.find, erect: e.erect, focus: e.c[2] }; const vol = App.gpu.volume(e.region, { ...opts, progress: p => { if (c.alive) film.busy(p); }, onSlab: () => { if (c.alive && !shown) shoot(); } }); let shown = false; if (App.gpu.vols[e.region].done === 0) await vol; else shown = true;
        const pk = JSON.stringify([S.exam, S.find, S.sid, S.gap, w, App.gpu.vols[e.region].done]); if (pk !== pathKey) { paths = App.gpu.paths({ region: e.region, S: P.S, D0: P.D0, Du: P.Du, Dv: P.Dv, w, h }); pathKey = pk; } if (stale()) return;
        const f = S.field / 100, coll = f < 1 ? new Float32Array(w * h) : null; if (coll) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) coll[j * w + i] = Math.abs((i + .5) / w - .5) < f / 2 && Math.abs((j + .5) / h - .5) < f / 2 ? 1 : 0; const beam = X.beam({ kVp: S.kVp, filter: { Al: 3 } }), det = X.DETECTORS[S.det], area = e.w * e.h / 100 * f * f, oid = e.face + S.gap * 10, geo = S.focus * oid / (S.sid * 10 - oid) / 2.35;
        const r = await c.run('jobs.radiograph', { Lw: paths.Lw, Lb: paths.Lb, nx: w, ny: h, px: e.w / w, beam: { N: beam.N, kVp: beam.kVp, kerma: beam.kerma, mean: beam.mean }, mAs: S.mAs, aec: S.aec ? S.target : 0, SID: S.sid, det, grid: { ratio: S.grid }, area, gap: S.gap, extra: S.extra, blur: geo, edge: S.det === 'film' ? 0 : S.edge, film: S.det === 'film', coll, seed: 3, p0: .012, p1: .993 }, { pri: 5 });
        if (stale() && draft) { /* still show it: motion matters more than the last digit */ } out = Object.assign(r, { beam, area, w, h, geo }); pair = null; if (S.two !== 'off' && S.det !== 'film' && !(draft && stale())) { const B2 = [X.beam({ kVp: 60, filter: { Al: 3 } }), X.beam({ kVp: 120, filter: { Al: 3, Cu: .2 } })], want = S.aec ? S.target : Math.max(.3, out.ei / 100); const t = await c.run('jobs.twin', { Lw: paths.Lw, Lb: paths.Lb, nx: w, ny: h, px: e.w / w, beams: B2.map(b => ({ N: b.N, kVp: b.kVp, kerma: b.kerma, mean: b.mean })), dose: [want * .2, want], SID: S.sid, det, grid: { ratio: S.grid }, area, gap: S.gap, extra: S.extra, blur: geo, coll, seed: 3, move: S.drift * w / e.w }, { pri: 5 }); if (stale() && draft) return; pair = Object.assign(t, { beams: B2, w, h }); } show();
      });
      function show() { if (!out) return; const e = exam(), two = S.two !== 'off' && pair && pair.w === out.w; film.set({ a: two ? pair[S.two] : out.img, w: out.w, h: out.h, mm: e.w / out.w, wc: .5, ww: 1, map: S.invert ? 'inv' : 'grey', key: S.exam, frame: true }); film.corner('tl', 'R').corner('tr', e.name + (e.erect ? '\nerect' : '\nsupine')).corner('bl', two ? `60 and 120 kVp\n${S.two === 'soft' ? 'soft tissue, bone taken away' : 'bone, soft tissue taken away'}` : `${S.kVp} kVp  ${sig(out.mAs)} mAs\nEI ${fmt(out.ei)}`); mark(); const g = plate.g; plate.cv.width = film.off.width || out.w; plate.cv.height = film.off.height || out.h; requestAnimationFrame(() => { if (!c.alive) return; plate.cv.width = film.off.width; plate.cv.height = film.off.height; plate.g.drawImage(film.off, 0, 0); plate.flush(); sc.invalidate(); }); sc.fresh(); c.touch(); }
      function mark() { if (!S.marks || !out) { film.marks([]); return; } const e = exam(); film.marks(patient.FINDINGS.filter(q => S.find.includes(q.key) && RING[q.key]).map(q => { const [u, v] = P.project(q.at), k = out.w / e.w, m = 1.1; return { ring: [u * out.w, v * out.h, RING[q.key] * k * m], text: q.name }; })); }
      const dose = () => { const e = exam(), one = (beam, mAs) => X.dose({ beam, mAs, SID: S.sid, thick: e.thick + S.gap + S.extra, area: out.area, exam: e.conv }); if (S.two === 'off' || !pair) return one(out.beam, out.mAs); const [a, b] = pair.beams.map((q, i) => one(q, pair.mAs[i])); return { ...a, esak: a.esak + b.esak, esd: a.esd + b.esd, dap: a.dap + b.dap, eff: a.eff + b.eff }; };
      c.console(ui.group('Examination', ui.select('exam', 'Projection', Object.entries(EX).map(([k, e]) => [k, e.name])), ui.slider('extra', 'Extra thickness', 0, 14, 1, { unit: 'cm' }), ui.slider('field', 'Collimation', 30, 100, 5, { unit: '% of film' })), ui.group('Findings', ui.seg('find', null, FT.map(k => [k, patient.FINDINGS.find(f => f.key === k).name]), { multi: true, when: s => EX[s.exam].region === 'trunk' }), ui.toggle('marks', 'Circle them')),
        ui.group('Exposure', ui.slider('kVp', 'Tube voltage', 45, 150, 1, { unit: 'kVp' }), ui.toggle('aec', 'Automatic exposure'), ui.slider('target', 'Detector dose', .4, 20, .1, { unit: 'µGy', log: true, when: s => s.aec }), ui.slider('mAs', 'mAs', .1, 200, .1, { log: true, fmt: v => sig(v), when: s => !s.aec }), ui.seg('two', 'Two energies', [['off', 'Off'], ['soft', 'Soft tissue'], ['bone', 'Bone']], { when: s => s.det !== 'film' }), ui.slider('drift', 'Moved between the shots', 0, 5, .5, { unit: 'mm', dec: 1, when: s => s.two !== 'off' && s.det !== 'film' })), ui.group('Geometry', ui.slider('sid', 'Tube to detector', 80, 200, 5, { unit: 'cm' }), ui.slider('gap', 'Air gap', 0, 40, 1, { unit: 'cm' }), ui.seg('focus', 'Focal spot', [[.6, '0.6 mm'], [1.2, '1.2 mm']])),
        ui.group('Detector', ui.select('det', 'Type', [['csi', 'Flat panel, CsI'], ['gos', 'Flat panel, powder'], ['cr', 'CR plate'], ['film', 'Film-screen']]), ui.seg('grid', 'Grid', [[0, 'None'], [8, '8:1'], [12, '12:1'], [16, '16:1']]), ui.slider('edge', 'Edge enhancement', 0, 2.5, .1, { when: s => s.det !== 'film' }), ui.toggle('invert', 'Invert')),
        ui.group('Result', ui.read(() => { if (!out) return [['Status', 'exposing']]; const d = dose(), e = exam(), di = 10 * Math.log10(out.ei / e.dr); return [S.two !== 'off' && pair ? ['mAs, soft and hard beam', pair.mAs.map(v => sig(v, 2)).join(' + ')] : ['mAs', sig(out.mAs)], ['Exposure index', fmt(out.ei)], ['Deviation index', (di > 0 ? '+' : '') + fmt(di, 1), Math.abs(di) > 3 ? 'warn' : 'ok'], ['Scatter to primary', fmt(out.spr, 2)], ['Entrance air kerma', sig(d.esak / 1000) + ' mGy'], ['Dose-area product', sig(d.dap) + ' Gy cm²'], ['Effective dose', sig(d.eff) + ' mSv'], ['Same as background', sig(d.eff / 2.4 * 365, 2) + ' days']]; })));
      c.acts(ui.button('Save as DICOM', () => { if (!out) return; const e = exam(), img = new Int16Array(out.img.length); for (let i = 0; i < img.length; i++) img[i] = Math.round(out.img[i] * 4095); App.save(`sim_${S.exam}.dcm`, IL.dicom.image({ mod: 'DX', img, rows: out.h, cols: out.w, spacing: [e.w / out.w, e.w / out.w], wc: 2048, ww: 4096, desc: e.name + ' (simulated)', series: 'Simulated radiograph' })); }));
      return {
        update(d) { if (d.has('exam') && !d.first) { const q = exam().def; for (const k in q) if (!d.has(k)) S[k] = q[k]; if (!d.has('gap')) S.gap = 0; if (!d.has('field')) S.field = 100; } if (!exam().erect && S.sid > 150) { S.sid = 150; if (d.has('sid')) App.toast('Above a table the ceiling ends the ride at 150 cm. Longer distances need the wall stand.'); } if (d.first || ['exam', 'sid', 'gap', 'field', 'grid'].some(k => d.has(k))) room(); else if (d.has('focus') || d.has('aec')) sc.fresh(); if (d.has('invert') || d.has('marks')) show(); if (d.first || [...d].some(k => !['invert', 'marks'].includes(k)) && !(d.size === 1 && d.has('two') && S.two !== 'off' && pair)) shoot(); else if (d.has('two')) show(); },
        values: () => { if (!out) return {}; const d = dose(), e = exam(), oid = e.face / 10 + S.gap, m = S.sid / (S.sid - oid); return { mas: sig(out.mAs) + ' mAs', ei: fmt(out.ei), di: fmt(10 * Math.log10(out.ei / e.dr), 1), esak: sig(d.esak / 1000) + ' mGy', dap: sig(d.dap) + ' Gy cm²', eff: sig(d.eff) + ' mSv', mag: fmt(m, 2) + ' ×', blur: sig(S.focus * (m - 1), 2) + ' mm', isq: fmt((S.sid / 100) ** 2, 2) + ' × the mAs at 100 cm', spr: fmt(out.spr, 2), din: 10 * Math.log10(out.ei / e.dr), dose: d }; },
      };
    },
  });
  const R = String.raw;
  App.text.radiograph = {
    read: R`
## Set up an exposure in five decisions
1. **Projection.** PA chest puts the heart near the detector and the breasts away from the tube. [[Compare with AP at the bedside|exam=chestap]]: shorter distance, larger heart. And because the patient lies, an effusion spreads as a veil instead of a meniscus.
2. **kVp.** High (110 to 130) for the chest, so ribs fade and lung behind the heart shows. Moderate (70 to 80) for bone and abdomen, where contrast matters more. [[Chest at 60 kVp|exam=chestpa;kVp=60]] against [[125 kVp|exam=chestpa;kVp=125]].
3. **mAs.** Left to automatic exposure control, or set by hand. [[Switch AEC off and give 0.3 mAs|aec=false;mAs=0.3]]: noisy but not dark, because processing hides the error. Do the same with [[film-screen|aec=false;mAs=0.3;det=film]] and the film is white.
4. **Scatter control.** Grid for parts over about 10 to 12 cm. [[Abdomen without a grid|exam=abdomen;grid=0]], [[with a 12:1 grid|exam=abdomen;grid=12]].
5. **Collimation.** [[Close to 60 %|field=60]]. The dose-area product falls with the area.

## Findings to try
[[Pneumonia|exam=chestpa;find=pneumonia;marks=true]], [[nodule|exam=chestpa;find=nodule;marks=true]], [[effusion upright|exam=chestpa;find=effusion;marks=true]] and [[supine|exam=chestap;find=effusion;marks=true]], [[pneumothorax|exam=chestpa;find=pneumothorax;marks=true]], [[gas under the diaphragm|exam=chestpa;find=freeair;marks=true]], [[renal stone|exam=abdomen;find=kidneystone;marks=true]], [[hip replacement|exam=pelvis;find=hip]].
Most gallstones are not visible on a film because they are mainly cholesterol. [[This one is calcified at the rim|exam=abdomen;find=gallstone;marks=true]].

## Two energies, two pictures
Bone stops soft X-rays far better than hard ones. Two exposures within a fifth of a second, one at 60 kVp and one at 120 kVp, are enough to tell bone from soft tissue. Take [[bone away|exam=chestpa;find=nodule;two=soft]] and a nodule behind a rib stands free. Take [[soft tissue away|exam=chestpa;find=aorticcalc,fracture;two=bone]] and only bone and calcium stay: a nodule that shows here is calcified, so it is most likely harmless.
The price: more noise, more dose (compare the numbers under *Result*), and edges wherever something [[moved between the shots|two=soft;drift=3]], above all along the heart and the diaphragm. Some detectors do it in one shot, with two layers and a sheet of copper between them. They cannot blur, but the two energies lie closer together.

## Is the exposure right?
The {{exposure index}} (EI) is proportional to the dose at the detector. The {{deviation index}} (DI) compares it with the target for that view.
| DI | Meaning | Action |
| −0.5 to +0.5 | On target | None |
| Below −3 | Half the dose or less | Look for noise in the thick parts, repeat only if it hides the answer |
| +1 to +3 | 25 to 100 % too much | Do not repeat. Find out why |
| Above +3 | More than double | Report and correct |
! Dose creep: noisy images draw complaints and clean ones do not, so exposures drift upward over the years. The deviation index is how you catch it.

## Typical adult doses
| Examination | Entrance air kerma | Effective dose |
| Chest PA | 0.1 mGy | 0.014 mSv |
| Chest lateral | 0.4 mGy | 0.04 mSv |
| Abdomen AP | 3 to 4 mGy | 0.4 mSv |
| Pelvis AP | 3 to 4 mGy | 0.3 mSv |
| Skull | 1.5 to 2 mGy | 0.07 mSv |`,
    physics: R`
## Inverse square law
$$ I_2 = I_1 \left(\frac{d_1}{d_2}\right)^2 $$
= This distance needs | isq

## Magnification and geometric blur
$$ M = \frac{SID}{SID - OID} \qquad U_g = f\,(M - 1) $$
= Magnification in the middle of the patient | mag
= Penumbra from the focal spot | blur
[[Move the detector 30 cm away|gap=30]] and watch both. Magnification views use the small spot for this reason.

## The 15 % rule
Raising kVp by 15 % gives about the same detector dose with half the mAs, less skin dose and less contrast. With AEC on, note the mAs at [[80|kVp=80]] and at [[92 kVp|kVp=92]].
= mAs now | mas

## Dose quantities
$$ K_{a,e} = K_{1m}\,mAs \left(\frac{100}{SSD}\right)^2 \qquad DAP = K_a \cdot A $$
= Entrance air kerma, no backscatter | esak
= Dose-area product | dap
= Effective dose estimate | eff
The dose-area product does not depend on distance: as the beam spreads, the dose falls exactly as fast as the area grows. Entrance skin dose is the air kerma times a backscatter factor of 1.3 to 1.4.

## Dual energy subtraction
The logarithm of each picture is a sum of soft tissue and bone, with different weights at the two energies:
$$ S_{soft} = \ln I_{H} - w_s \ln I_{L}, \qquad w_s = \frac{\mu_b(H)}{\mu_b(L)} $$
With this weight bone cancels. With the ratio for water instead, soft tissue cancels and bone stays. The weights hold for one thickness only, because the beam hardens on its way. Thick and thin parts therefore keep a faint shadow of what should be gone.

## Exposure index
$$ EI = 100 \times K_{det}\,(\mu Gy) \qquad DI = 10\,\log_{10}\frac{EI}{EI_T} $$
= EI | ei
= DI | di
A DI of +3 means twice the target, −3 half.

## Beer's law with three materials
For every detector pixel the graphics card adds up water-like, bone-like and iodine mass along the ray. The signal is then
$$ S = \int \Phi(E)\,\eta(E)\,E\; e^{-\mu_w L_w - \mu_b L_b - \mu_I L_I}\,dE $$
plus scatter (a wide blur scaled by the scatter ratio from the Monte Carlo), then photon noise, blur and processing.`,
    build: R`
## From raw signal to the picture you report
1. **Flat field.** Divide by an exposure without a patient. Removes heel effect, pixel gain and dust.
2. **Dead pixels** are filled from their neighbours.
3. **Logarithm.** Turns transmission into thickness, so a rib adds the same step in lung and in mediastinum.
4. **Multi-scale enhancement.** Split into frequency bands, boost the weak ones, add them again.
5. **Look-up table.** A sigmoid that imitates film. Stored in the DICOM header as window and level or as a VOI LUT.
${'```'}python
import numpy as np
from scipy.ndimage import gaussian_filter as g

def display(raw, flat, edge=0.7):
    t = np.clip(raw / flat, 1e-6, None)
    a = -np.log(t)                       # 2, 3: thickness image
    fine, wide = a - g(a, 1.2), g(a, 1.2) - g(a, 9)
    a = a + edge * (0.8 * fine + 0.55 * wide)
    lo, hi = np.percentile(a, (2, 98.5))
    return 1 / (1 + np.exp(-4.8 * (a - (lo + hi) / 2) / (hi - lo)))
${'```'}
Try [[edge enhancement at 2.5|edge=2.5]]: crisp edges, but also a dark halo around the ribs and louder noise. A halo around metal can be mistaken for loosening.

## For processing or for presentation
Radiography systems can send two objects: *For Processing* (linear, for CAD and AI) and *For Presentation* (after step 5). A model trained on one behaves badly on the other. Check *PresentationIntentType* (0008,0068) before you feed an image to an algorithm. The same applies to pixel polarity: *MONOCHROME1* means that zero is white.

## AI on chest films: what breaks it
- The scanner, the hospital's text marker or a chest drain can become the feature the model learns.
- AP bedside films come from sicker patients, so projection alone predicts disease.
- Labels taken from reports contain what the radiologist chose to mention.
See the AI station for how a model's score changes when the machine changes.`,
    try: [['Take a chest film with a deviation index within ±1 using manual exposure', (S, v) => !S.aec && S.exam === 'chestpa' && Math.abs(v.din) < 1], ['Make the heart look larger without changing the patient', S => S.exam === 'chestap' || (S.exam === 'chestpa' && (S.gap >= 25 || S.sid <= 100))], ['Bring the abdomen below 1 Gy cm² and keep the deviation index above −3', (S, v) => S.exam === 'abdomen' && v.dose.dap < 1 && v.din > -3], ['Free the lung nodule from the ribs', S => S.exam === 'chestpa' && S.find.includes('nodule') && S.two === 'soft'], ['Show that film-screen fails where the flat panel copes', S => S.det === 'film' && !S.aec && (S.mAs < .7 || S.mAs > 8)]],
  };
})();
