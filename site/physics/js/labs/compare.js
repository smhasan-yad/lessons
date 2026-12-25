// One finding, six machines: the same patient scanned by all of them, with and without the finding.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, h, store } = App, { us, patient, V, T, id, mr } = IL, W = App.WINDOWS, sd = patient.skinWhole('up'), MC = { x: ['X-ray', 'var(--c1)'], c: ['CT', 'var(--c4)'], m: ['MRI', 'var(--c3)'], u: ['Ultrasound', 'var(--c2)'], g: ['Gamma camera', '#7fa52a'], p: ['PET', '#b7c94a'] };
  const DWI = (b, B0 = 3) => ({ seq: 'DWI', TR: 6000, TE: 80, B0, fatsat: true, b }), u = (probe, d, f, F, from, aim, roll = 0) => ({ probe, d, f, F, from, aim, roll }), TW = (s, aim) => u('phased', 150, 2, 80, [s * 300, aim[1] - 2, aim[2]], aim, 0);
  const C = {
    gallstone: { n: 'Gallstones', r: 20, pair: ['gstone', 'bile'], first: 'u', q: '42 years old, cramps under the right ribs after a rich meal, no fever.', w: 'Ultrasound finds about 95 of 100 gallstones, shows a thick wall and lets you press where it hurts.', x: ['abdomen', 1, 'only 10 to 20 % contain enough calcium'], c: ['abdomen', 1, 'one in four has the density of bile'], m: ['t2', 2, 'T2: black stones in white bile'], u: [u('curved', 130, 4, 70, [-52, -300, 1106], [-52, 0, 1106]), 3, 'bright front, clean shadow'], g: ['hida', 1, 'sees no stone. An empty gallbladder means a blocked duct', { t: 1, change: { gall: 0 } }], p: ['fdg', 0, 'stones burn no sugar'] },
    kidneystone: { n: 'Kidney stone', r: 11, pair: ['kstone', 'urine'], first: 'c', q: '35 years old, sudden colic in the right flank, blood in the urine.', w: 'CT without contrast at low dose finds nearly every stone, its size and its place. In children start with ultrasound.', x: ['abdomen', 1, 'about half of all stones'], c: ['abdomen', 3, 'nearly all stones, no contrast'], m: ['t2', 1, 'a dark gap in bright urine, if large'], u: [u('curved', 150, 3.5, 85, [-300, 20, 1090], [-50, 34, 1086]), 2, 'no radiation, misses small ones'], g: ['dmsa', 0, 'sees cortex, not stones. A renogram shows whether the kidney drains'], p: ['fdg', 1, 'a small cold gap, easily lost in hot urine'] },
    steatosis: { n: 'Fatty liver', r: 0, pair: ['fliver', 'liver'], first: 'u', q: '50 years old, overweight, liver enzymes slightly raised.', w: 'Ultrasound is enough to see it. To measure the fat, MRI (fat fraction) is the reference.', x: ['abdomen', 0, 'soft tissue all looks alike'], c: ['liver', 2, 'liver darker than spleen: 28 against 48 HU'], m: [{ seq: 'GRE', TR: 150, TE: 2.3, FA: 70, B0: 1.5 }, 2, 'opposed phase: liver turns dark. Measures fat', 'mrartifacts:a=india'], u: [u('curved', 150, 3.5, 80, [-300, 20, 1112], [-60, 36, 1108]), 3, 'liver brighter than kidney'], g: ['hida', 0, 'fatty liver cells still work', { t: .2 }], p: ['fdg', 0, 'nothing to see'] },
    cyst: { n: 'Liver cyst', r: 19, pair: ['cyst', 'liver'], first: 'u', q: 'A CT of the chest shows a 1 cm dark spot at the edge of the liver, too small to measure.', w: 'Black, thin wall, bright behind: ultrasound closes the case in one minute.', x: ['abdomen', 0, 'water in water-like tissue'], c: ['liver', 2, '0 to 20 HU, never enhances'], m: ['t2', 2, 'T2: white as cerebrospinal fluid'], u: [u('curved', 150, 3.5, 72, [-300, 60, 1160], [-84, 10, 1180], 90), 3, 'black, bright tissue behind it'], g: ['hida', 1, 'a cold spot, if larger than 2 cm', { t: .2 }], p: ['fdg', 1, 'a cold hole. It does not say what it is'] },
    haemangioma: { n: 'Haemangioma', r: 21, pair: ['haem', 'liver'], first: 'm', q: '38 years old, healthy. Ultrasound by chance: a bright 2 cm nodule in the liver. What is it?', w: 'MRI proves it: very bright on heavy T2 and knots of contrast filling from the edge.', x: ['abdomen', 0, 'soft tissue all looks alike'], c: ['liver', 2, 'needs three phases to be sure'], m: [{ seq: 'SE', TR: 4000, TE: 160, B0: 1.5 }, 3, 'stays bright on heavy T2', 'contrast:proto=t2;TE=160;view=liver;pos=1150;find=haemangioma'], u: [u('curved', 160, 3.5, 100, [-300, 0, 1150], [-96, 34, 1150]), 2, 'bright, but so are other lesions'], g: ['rbc', 2, 'labelled red cells pool in it', { t: 2 }], p: ['fdg', 0, 'looks like healthy liver'] },
    metastases: { n: 'Liver metastases', r: 42, pair: ['met', 'liver'], first: 'c', q: '63 years old, new colon cancer. Stage it before surgery.', w: 'CT in the portal phase covers liver, lungs and nodes in one visit. MRI with diffusion finds more small ones and is added before liver surgery.', x: ['abdomen', 0, 'soft tissue all looks alike'], c: ['liver', 3, 'portal phase: darker than liver', 'port'], m: [DWI(600, 1.5), 2, 'diffusion: finds the smallest ones'], u: [u('curved', 160, 3.5, 90, [-300, -40, 1150], [-100, -12, 1150]), 1, 'misses many without contrast'], g: ['hida', 1, 'cold holes in the liver. Not used any more', { t: .2 }], p: ['fdg', 2, 'hot from about 1 cm, here and in the rest of the body'] },
    nodule: { n: 'Lung nodule', r: 15, pair: ['nodule', 'lung'], first: 'c', q: 'Smoker, 60 years old. A spot on a chest film. Is it real, and how large?', w: 'CT measures it, finds others and shows its edge. No contrast needed.', x: ['chestpa', 1, 'easily missed below 1 cm'], c: ['lung', 3, 'finds 3 mm and more'], m: ['stir', 1, 'little water, much air, movement'], u: [u('curved', 150, 3.5, 90, [-82, -300, 1352], [-82, 12, 1352]), 0, 'air sends all sound back'], g: ['mdp', 0, 'lung takes up no bone tracer'], p: ['fdg', 2, 'says whether it is active. Small and slow ones stay cold'] },
    pneumonia: { n: 'Pneumonia', r: 42, pair: ['consol', 'lung'], first: 'x', q: 'Fever, cough and crackles on the right side since three days.', w: 'A chest film answers the question for about 0.014 mSv. CT if the film is unclear or treatment fails.', x: ['chestpa', 3, 'white area with air-filled bronchi'], c: ['lung', 2, 'sees more, for 300 times the dose'], m: ['t2', 1, 'fluid is bright, detail is poor'], u: [u('curved', 150, 3.5, 70, [-300, 150, 1222], [-88, 34, 1222]), 2, 'only where it touches the pleura'], g: ['maa', 1, 'a hole in blood flow and in air flow'], p: ['fdg', 1, 'very hot, but so is cancer'] },
    effusion: { n: 'Pleural effusion', r: 48, pair: ['effus', 'lung'], first: 'u', q: 'The left lower chest is dull to percussion. The ward wants to drain fluid today.', w: 'Ultrasound proves fluid from 20 ml on, shows walls inside it and guides the needle.', x: ['chestpa', 2, 'erect: from about 200 ml'], c: ['mediastinum', 2, 'shows fluid and its cause'], m: ['t2', 2, 'white, rarely needed'], u: [u('curved', 150, 3.5, 80, [300, 100, 1195], [60, 45, 1205]), 3, 'black above the diaphragm'], g: ['maa', 1, 'a hole in blood flow, for any reason'], p: ['fdg', 0, 'as cold as the lung. Hot only with inflammation or tumour'] },
    pneumothorax: { n: 'Pneumothorax', r: 52, pair: ['gas', 'lung'], first: 'x', q: 'Tall man, 22 years old, sudden pain on the right when breathing. Stable.', w: 'An erect chest film shows the thin line of the lung edge. In a lying trauma patient ultrasound is better than the film.', x: ['chestpa', 3, 'thin white line, no vessels outside'], c: ['lung', 2, 'finds the smallest ones'], m: ['t2', 0, 'black beside black'], u: [u('linear', 60, 7, 29, [-45, -300, 1300], [-45, 10, 1300]), 2, 'pleura does not slide. Needs a moving picture', [0, 29, 8]], g: ['gas', 1, 'breathed-in gas does not get there'], p: ['fdg', 0, 'cold beside cold'] },
    freeair: { n: 'Free gas', r: 45, pair: ['gas', 'liver'], first: 'c', q: 'Sudden violent pain, abdomen hard as a board.', w: 'CT finds the smallest bubble and often the hole. An erect chest film is quick and shows larger amounts under the diaphragm.', x: ['chestpa', 2, 'erect: a crescent under the diaphragm'], c: ['lung', 3, 'single bubbles. Use a lung window'], m: ['t2', 0, 'black, and too slow'], u: [u('curved', 130, 3.5, 60, [-50, -300, 1190], [-50, 0, 1190]), 1, 'bright line with echoes below it'], g: ['rbc', 0, 'no tracer for this'], p: ['fdg', 0, 'far too slow'] },
    fracture: { n: 'Hip fracture', r: 32, pair: ['medem', 'spong'], first: 'x', q: '81 years old, fell at home. The right leg is short and turned outwards.', w: 'Two films are enough in most cases. If they are normal and the pain stays: MRI, or CT if MRI is not possible.', x: ['pelvis', 3, 'step in the neck of the femur'], c: ['bone', 2, 'if the film is unclear'], m: ['stir', 2, 'finds hidden fractures: bright marrow'], u: [u('curved', 130, 3.5, 60, [-108, -300, 900], [-108, 0, 900]), 0, 'sees only the surface of bone'], g: ['mdp', 2, 'hot from the second or third day', { extra: [[-104, 2, 897, 15, 24]] }], p: ['naf', 2, 'as the bone scan, only sharper', { extra: [[-104, 2, 897, 13, 30]] }] },
    ich: { n: 'Brain haemorrhage', r: 24, head: 1, pair: ['clot', 'wm'], first: 'c', q: 'Collapsed half an hour ago, does not speak, blood pressure 210.', w: 'CT: fresh blood is bright at once, the scan takes seconds, and any patient fits in.', x: ['skullpa', 0, 'the skull hides everything'], c: ['brain', 3, '60 to 80 HU, in seconds'], m: ['t2s', 2, 'T2*: a dark rim at first, black later. As sensitive as CT'], u: [TW(1, [28, -2, 1662]), 0, 'bone sends the sound back'], g: ['hmpao', 1, 'a hole without a reason, and too slow'], p: ['fdg', 1, 'a cold hole of unknown cause, and too slow'] },
    subdural: { n: 'Subdural haematoma', r: 40, head: 1, pair: ['clot', 'gm'], first: 'c', q: '78 years old, takes a blood thinner, fell yesterday, now confused.', w: 'CT without contrast. Use a wide window (75, 215), or a thin layer hides beside the bone.', x: ['skullpa', 0, 'may show a fracture, never the blood'], c: ['subdural', 3, 'white crescent. Use a wide window'], m: ['flair', 2, 'sees thin and old layers better'], u: [TW(1, [58, 8, 1690]), 0, 'bone sends the sound back'], g: ['hmpao', 0, 'too thin, and too slow'], p: ['fdg', 1, 'the cortex is pushed in. Easily missed'] },
    infarct: { n: 'Acute stroke', r: 36, head: 1, pair: ['infarct', 'gm'], first: 'c', q: 'Left arm weak since 50 minutes. Treatment can start as soon as bleeding is excluded.', w: 'CT with CT angiography: it excludes blood and finds the blocked vessel. The early infarct itself may be invisible. MRI with diffusion proves it within minutes.', x: ['skullpa', 0, 'the skull hides everything'], c: ['stroke', 1, 'normal in the first hours, or slightly dark'], m: [DWI(1000), 3, 'diffusion: bright within minutes'], u: [TW(-1, [-44, 6, 1672]), 0, 'only flow in the large vessels'], g: ['hmpao', 1, 'flow is gone at once, but the scan is too slow'], p: ['fdg', 1, 'a cold area. For research'] },
    tumour: { n: 'Brain tumour', r: 30, head: 1, pair: ['tumour', 'wm'], first: 'm', q: 'First epileptic seizure at 54. CT shows a dark area, nothing else.', w: 'MRI with contrast shows the ring, the extent and the spread. Diffusion and perfusion help to name it.', x: ['skullpa', 0, 'the skull hides everything'], c: ['brain', 1, 'swelling and mass effect'], m: [{ ...App.MRP.t1, gd: 1 }, 3, 'bright ring after gadolinium', 'contrast:proto=t1;gd=true;view=headax;pos=1686;find=tumour'], u: [TW(-1, [-34, 34, 1686]), 0, 'bone sends the sound back'], g: ['mibi', 1, 'hot if active, detail is poor', { t: .5 }], p: ['fdg', 2, 'active tumour is hot, but so is grey matter. Amino acid tracers do better'] },
    plaques: { n: 'MS plaques', r: 28, head: 1, pair: ['plaque', 'wm'], first: 'm', q: '29 years old, blurred vision for a week, tingling legs last year.', w: 'Only MRI shows them. Lesions in typical places and of different age make the diagnosis.', x: ['skullpa', 0, 'the skull hides everything'], c: ['brain', 0, 'nearly always normal'], m: ['flair', 3, 'FLAIR: bright beside the ventricles'], u: [TW(1, [15, 26, 1692]), 0, 'bone sends the sound back'], g: ['hmpao', 0, 'too small'], p: ['fdg', 0, 'too small'] },
    aneurysm: { n: 'Aneurysm', r: 11, head: 1, pair: ['bart', 'csf'], first: 'c', q: 'Worst headache of a lifetime. CT shows blood around the brainstem. Where from?', w: 'CT angiography at once, in the same visit: above 95 % for aneurysms over 3 mm. Catheter angiography if it is negative.', x: ['skullpa', 0, 'the skull hides everything'], c: ['angio', 3, 'CT angiography: a berry on the artery', 'art'], m: ['t2', 2, 'flow void. Better with time-of-flight'], u: [TW(1, [37, -4, 1636]), 0, 'too small, and behind bone'], g: ['rbc', 0, 'too small for this camera'], p: ['fdg', 0, 'too small'] },
  };
  App.CASES = C; const KEYS = Object.keys(C), F = k => patient.FINDINGS.find(f => f.key === k), DOSE = { ml: 100, conc: 350, rate: 4.5, weight: 75, co: 6.2, end: 240 }, PH = { art: 26, port: 72 };
  /** The gamma camera (g) or PET (p) scan of one finding, present or not. The test reads it too. */
  function nuclear(f, k, on) {
    const q = C[f], at = F(f).at, cy = q.head ? 4 : 0, [ag, , , o = {}] = q[k], A = IL.tracer.AGENT[ag], m = k === 'p' ? 100 : 96, px = (q.head ? 240 : 400) / m, src = { agent: ag, t: o.t === undefined ? A.t : o.t, z: at[2], cy, n: m, px, findings: on ? [f] : [], extra: on ? o.extra : undefined, change: on ? o.change : undefined, seed: 5 };
    return { m, px, at: [(at[0] / (m * px) + .5) * m, ((at[1] - cy) / (m * px) + .5) * m, q.r / px], ...(k === 'p' ? { fn: 'tracer.pet', arg: { ...src, tof: 400, time: 150, iter: 3, subsets: 12, post: q.head ? 3.5 : 5 } } : { fn: 'tracer.spect', arg: { ...src, col: App.TRACER.COL[A.nuc], views: 60, arc: 360, start: 0, time: 30, radius: q.head ? 140 : 230, algo: 'osem', iter: 4, subsets: 6, ac: true, sc: true, rr: true, post: 8 } }) };
  }
  App.COMPARE = { C, nuclear };
  App.station({
    id: 'compare', title: 'One finding, six pictures', nav: 'Compare the machines', find: 'compare modalities which test first appropriateness X-ray CT MRI ultrasound SPECT PET nuclear medicine gallstone stroke haemorrhage pneumothorax nodule fracture choose modality sensitivity',
    lede: 'The same patient on all six machines, in the same minute. Switch the finding off and on: what changes is what the machine can see.',
    state: { f: 'gallstone', on: true, ring: true, blink: false, guess: false, ans: '' },
    build(c) {
      const { S, ui } = c; c.layout('"x c m" 1fr "u g p" 1fr / 1fr 1fr 1fr'); const film = {}; for (const k in MC) film[k] = c.film(k, { cap: MC[k][0], window: k !== 'u', fmt: k === 'x' ? v => fmt(v * 100) + ' %' : undefined }); const done = new Map(), TOP = {}; let tok = 0, phase = 0, shown = '';
      const Q = () => C[S.f], hide = () => S.guess && !S.ans, want = () => S.on && !(S.blink && phase), keyOf = (f, on) => f + (on ? '+' : '-');
      const solved = () => new Set(store.get('cmp.ok', []));
      function show() { const q = Q(), P = done.get(keyOf(S.f, want())); for (const k in MC) { const v = film[k], r = P && P[k]; v.el.classList.toggle('veil', hide()); v.caption(MC[k][0], hide() ? '' : (q[k][1] === 3 ? 'First choice: ' : '') + q[k][2]); if (r) { v.set(r.set); v.marks(S.ring && S.on && !hide() && r.at && q.r && q[k][1] > 0 ? [{ ring: r.at }] : []); } } shown = S.f; }
      const store1 = (f, on, k, r) => { const q = keyOf(f, on); if (!done.has(q)) { if (done.size > 5) done.delete(done.keys().next().value); done.set(q, {}); } done.get(q)[k] = r; if (c.alive && f === S.f && on === want()) show(); };
      async function shoot(f, on, me, pri) {
        const q = C[f], at = F(f).at, find = on ? [f] : [], region = q.head ? 'head' : 'trunk', ok = () => c.alive && me === tok, z = at[2], fov = q.head ? 230 : 380, cy = q.head ? 4 : 0, n = 256, jobs = [];
        // CT
        const ph = q.c[3], conc = ph ? IL.kin.labels(App.sim.kinetics(DOSE), PH[ph]) : null, lung = q.c[0] === 'lung' || q.c[0] === 'bone', [wc, ww] = W[q.c[0]]; jobs.push(App.sim.ctScan(c, { z, fov, cy, bow: q.head ? 'head' : 'body', opts: { findings: find, region }, conc, concKey: ph || '', slice: 3, sub: [-.75, .75], kVp: 120, mAs: q.head ? 300 : 160, kernel: q.head ? 'brain' : lung ? 'lung' : 'soft', pri }).then(r => ok() && store1(f, on, 'c', { set: { a: r.img, w: r.n, h: r.n, mm: r.fov / r.n, wc, ww, unit: 'HU', key: f, win: false }, at: [((at[0]) / r.fov + .5) * r.n, ((at[1] - r.cy) / r.fov + .5) * r.n, q.r / r.fov * r.n, q.r / r.fov * r.n] })));
        // MRI
        const cor = f === 'fracture', ms = typeof q.m[0] === 'string' ? App.MRP[q.m[0]] : q.m[0], g = { plane: cor ? 'cor' : 'ax', at: cor ? at[1] : z, fov, cx: 0, cy, cz: cor ? 930 : 0 }; jobs.push(App.sim.mrScan(c, { ...g, seq: { B0: q.head ? 3 : 1.5, flow: ms.seq === 'SE' || ms.seq === 'IR' ? 'void' : ms.seq === 'GRE' ? 'inflow' : null, ...ms }, findings: find, region: cor ? 'trunk' : region, nex: 2, pri, seed: 6 }).then(r => { if (!ok()) return; const w = App.sim.mrWindow(r.img, q.head ? .985 : .975), k = n / fov; store1(f, on, 'm', { set: { a: r.img, w: n, h: n, mm: fov / n, ...w, unit: '', key: f, win: false }, at: cor ? [(at[0] / fov + .5) * n, ((930 - at[2]) / fov + .5) * n, q.r * k, q.r * k] : [(at[0] / fov + .5) * n, ((at[1] - cy) / fov + .5) * n, q.r * k, q.r * k] }); }));
        // ultrasound
        const e = q.u[0], s = us.skinAt(e.from, e.aim, sd), pose = us.poseOn(s.p, V.norm(V.sub(e.from, e.aim)), e.roll, 0, 0); jobs.push(c.run('us.bmode', { probe: us.PROBES[e.probe], depth: e.d, f: e.f, focus: e.F, pose, opts: { erect: false, region: q.head ? 'head' : 'trunk', findings: find }, gain: 0, dr: 60, tgc: [0, 0, 0, 0, 0, 0, 0, 0], harmonic: false, compound: 3, W: 420, H: 420, noise: .5, seed: 3 }, { pri }).then(r => { if (!ok()) return; const d = V.sub(at, pose.o), a = V.dot(d, pose.lat), b = V.dot(d, pose.dir), off = Math.abs(V.dot(d, V.cross(pose.lat, pose.dir))); store1(f, on, 'u', { set: { a: r.img, w: r.W, h: r.H, mm: r.view.mm, wc: 128, ww: 256, key: f + 'u', win: false }, at: q.u[3] ? [(q.u[3][0] - r.view.x0) / r.view.mm, (q.u[3][1] - r.view.y0) / r.view.mm, q.u[3][2] / r.view.mm, q.u[3][2] / r.view.mm] : off < q.r + 8 ? [(a - r.view.x0) / r.view.mm, (b - r.view.y0) / r.view.mm, q.r / r.view.mm, q.r / r.view.mm] : null }); }));
        // gamma camera and PET: the same slice, from the tracer that would be chosen
        for (const k of ['g', 'p']) { const { fn, arg, m, px } = nuclear(f, k, on); jobs.push(c.run(fn, arg, { pri }).then(r => { if (!ok()) return; const a = r.img.map(v => v / r.unit), K = f + k; if (!TOP[K]) TOP[K] = Math.max(1, IL.quantile(a, .997, 1)); const top = Math.min(k === 'p' && !q.head ? 7 : 99, TOP[K]); store1(f, on, k, { set: { a, w: m, h: m, mm: px, wc: top / 2, ww: top, map: 'inv', key: K, unit: 'SUV', dec: 1, win: false }, at: [(at[0] / (m * px) + .5) * m, ((at[1] - cy) / (m * px) + .5) * m, q.r / px, q.r / px] }); })); }
        // X-ray, last: it needs the whole volume
        jobs.push(App.sim.film(c, { exam: q.x[0], find, ok, pri }).then(r => { if (!r || !ok()) return; const [pu, pv] = r.P.project(at), k = 1.1 / r.mm; store1(f, on, 'x', { set: { a: r.img, w: r.w, h: r.h, mm: r.mm, wc: .5, ww: 1, key: f + 'x', frame: true, win: false }, at: [pu * r.w, pv * r.h, q.r * k, q.r * k] }); }));
        await Promise.all(jobs.map(j => j.catch(er => { if (!(er && er.stale)) console.warn(er); })));
      }
      async function run() { const me = ++tok, f = S.f; for (const k in MC) { const r = done.get(keyOf(f, true)); film[k].busy(r && r[k] ? null : .3); if (!(r && r[k]) && shown !== f) { film[k].marks([]); } } show(); const full = on => { const r = done.get(keyOf(f, on)); return r && Object.keys(MC).every(k => r[k]); }; if (!full(true)) await shoot(f, true, me, 4); if (me !== tok || !c.alive) return; for (const k in MC) film[k].busy(null); if (!full(false)) await shoot(f, false, me, 1); if (me === tok && c.alive) c.touch(); }
      // ---------- decide first ----------
      const box = h('div.decide'); function decide() { const q = Q(), a = S.ans; box.replaceChildren(h('p', null, q.q), h('div.row', null, Object.keys(MC).map(k => h('button.btn.sm' + (a ? (k === q.first ? '.right' : k === a ? '.wrong' : '') : ''), { type: 'button', disabled: !!a, onclick: () => { S.ans = k; if (k === q.first) { const s = solved(); s.add(S.f); store.set('cmp.ok', [...s]); } } }, MC[k][0]))), a ? h('p', null, h('strong', null, a === q.first ? 'Right. ' : MC[q.first][0] + ' first. '), q.w) : '', a ? h('button.btn.sm.go', { type: 'button', onclick: () => { const L = KEYS.filter(k => k !== S.f && !solved().has(k)), P = L.length ? L : KEYS; Object.assign(S, { f: P[Math.random() * P.length | 0], ans: '' }); } }, 'Next patient') : ''); }
      const gd = ui.group('Which machine first?!', box), T1 = (t, B0) => mr.relax(t, B0), rel = (a, b) => `${a} against ${b}`;
      const open = { x: () => App.go('radiograph', `exam=${Q().x[0]};find=${S.f};marks=true`), c: () => App.go('hu', `z=${F(S.f).at[2]};find=${S.f};x=${F(S.f).at[0]};y=${F(S.f).at[1]};wc=${W[Q().c[0]][0]};ww=${W[Q().c[0]][1]}`), m: () => App.go(...(Q().m[3] ? Q().m[3].split(/:(.*)/s).slice(0, 2) : typeof Q().m[0] === 'string' ? ['contrast', `proto=${Q().m[0]};view=${Q().head ? 'headax' : S.f === 'fracture' ? 'hips' : 'liver'};pos=${S.f === 'fracture' ? F(S.f).at[1] : F(S.f).at[2]};find=${S.f}`] : Q().head ? ['diffusion', `z=${F(S.f).at[2]};find=${S.f}`] : ['contrast', `view=liver;pos=${F(S.f).at[2]};find=${S.f}`])), u: () => { const e = Object.entries(App.SCANS).find(([, v]) => v.find && v.find.includes(S.f)); App.go('scan', `pre=${e ? e[0] : S.f === 'kidneystone' ? 'rk' : Q().head ? 'gb' : 'liver'};find=${S.f}`); }, g: () => { const a = Q().g[0]; if (a === 'hmpao') App.go('spect'); else App.go('tracer', `mode=body;ag=${a}`); }, p: () => App.go('petimg', 'mode=body') };
      c.console(ui.group('Finding!', ui.seg('f', null, KEYS.map(k => [k, C[k].n]), { when: s => !s.guess })), gd, ui.group('Look', ui.toggle('guess', 'Decide first, then see'), ui.toggle('on', 'Finding present'), ui.toggle('blink', 'Blink with and without', { when: s => s.on }), ui.toggle('ring', 'Circle it')),
        ui.group('What differs', ui.read(() => { if (hide()) return [['Pictures', 'after your choice']]; const [a, b] = Q().pair.map(k => T[id[k]]), B0 = Q().head ? 3 : 1.5, ra = a.gas ? null : T1(a, B0), rb = b.gas ? null : T1(b, B0), Z = t => (t.rho || .001) * (t.c || 343) / 1000, R = ((Z(b) - Z(a)) / (Z(b) + Z(a))) ** 2; return [[Q().n, 'against ' + b.name.toLowerCase()], ['Density', rel(fmt(a.rho / 1000, 2), fmt(b.rho / 1000, 2)) + ' g/ml'], ['CT number', rel(fmt(IL.huAt(a, 70)), fmt(IL.huAt(b, 70))) + ' HU'], ['T1', ra && rb ? rel(fmt(ra.T1), fmt(rb.T1)) + ' ms' : 'no signal in gas'], ['T2', ra && rb ? rel(fmt(ra.T2), fmt(rb.T2)) + ' ms' : 'no signal in gas'], ['Echo at the border', R > .001 ? fmt(R * 100, R > .1 ? 0 : 1) + ' % of the sound' : 'below 0.1 %']]; })), ui.group('Open the lab', ui.row(ui.button('X-ray', open.x), ui.button('CT', open.c)), ui.row(ui.button('MRI', open.m), ui.button('Ultrasound', open.u)), ui.row(ui.button('Gamma camera', open.g), ui.button('PET', open.p))));
      let tt = 0; decide(); return { update(d) { if (d.has('f') && !d.first) { if (S.guess && !d.has('ans')) S.ans = ''; S.on = true; } if (d.has('guess') && !d.first) S.ans = ''; gd.hidden = !S.guess; decide(); if (d.first || d.has('f')) run(); else show(); }, frame(t, dt) { if (!S.blink) { if (phase) { phase = 0; show(); } return; } tt += dt; if (tt > .7) { tt = 0; phase ^= 1; show(); } }, values: () => ({ ok: solved().size }) };
    },
  });
  const R = String.raw;
  App.text.compare = {
    read: R`
## How to use this lab
1. Choose a finding. All six machines scan the same patient at the same place.
2. Press [[Blink|blink=true]]. What flickers is all the information the machine has about this finding.
3. Turn on [[Decide first|guess=true;ans=]] and choose the machine from the story, as on the phone at night.

## Which machine first?
| Question | First | Then |
| [[Gallstones|f=gallstone]] | Ultrasound | MRI of the bile ducts |
| [[Kidney stone|f=kidneystone]] | CT without contrast | Ultrasound in children |
| [[Liver spot by chance|f=haemangioma]] | MRI with contrast | Contrast ultrasound, CT in phases |
| [[Staging of a cancer|f=metastases]] | CT with contrast | PET/CT, MRI of the liver |
| [[Cough and fever|f=pneumonia]] | Chest film | CT |
| [[Pneumothorax|f=pneumothorax]] | Chest film, in trauma ultrasound | CT |
| [[Pleural fluid|f=effusion]] | Ultrasound | CT |
| [[Acute abdomen, free gas|f=freeair]] | CT | Erect film if CT is far |
| [[Fall, hip pain|f=fracture]] | Film | MRI if the film is normal |
| [[Head injury, collapse|f=ich]] | CT | MRI for small and old bleeds |
| [[Acute stroke|f=infarct]] | CT with angiography | MRI with diffusion |
| [[Seizure, tumour|f=tumour]] | MRI with contrast | CT in an emergency |
| [[Multiple sclerosis|f=plaques]] | MRI | Nothing replaces it |
Local rules come first. The best test is the one you can get in time.

## Six machines on one page
| | Measures | Sharpness | Time | Dose | Fails at |
| **X-ray** | Shadow | 0.1 to 0.2 mm | Milliseconds | 0.01 to 1 mSv | Overlap |
| **CT** | Shadow from all sides | 0.3 to 0.5 mm | Seconds | 1 to 10 mSv | Small differences |
| **MRI** | Hydrogen and its surroundings | 0.5 to 1 mm | 10 to 45 min | None | Movement, metal, implants |
| **Ultrasound** | Echoes | 0.2 to 2 mm | Live | None | Bone, gas, depth |
| **Gamma camera** | Where a molecule went | 8 to 15 mm | 10 to 40 min, often hours later | 1 to 10 mSv | Small things, anatomy |
| **PET** | Where a molecule went, in numbers | 4 to 6 mm | 10 to 20 min, one hour later | 5 to 8 mSv, plus CT | Small and slow lesions, inflammation |
The first four show form. The last two show **function**, and need CT or MRI to say where.

! No machine sees disease. Each sees one physical property. A finding is visible only if disease changes that property.`,
    physics: R`
## What creates contrast
| Machine | Property | Range in the body | Fat, water and muscle differ by |
| X-ray, CT | Attenuation $\mu$ | Air to bone: 1 to 2,000 | 5 to 10 % |
| MRI, T1 | Recovery time | 250 to 4,300 ms | A factor of 4 to 10 |
| MRI, T2 | Decay time | 1 to 2,000 ms | A factor of 10 to 40 |
| MRI, diffusion | Movement of water | 0 to 3 · 10⁻³ mm²/s | A factor of 3 |
| Ultrasound | Density times speed | Air to bone: 1 to 18,000 | 5 to 20 % |
| Gamma camera, PET | Concentration of a tracer | 0 to 100 times the mean | Whatever the molecule is made for |
MRI wins in soft tissue because its properties differ by factors, not by per cent. Tracers win in contrast: a tumour can hold ten times more sugar than its surroundings. They lose in sharpness.

## Why sound stops at gas and bone
$$ R = \left( \frac{Z_2 - Z_1}{Z_2 + Z_1} \right)^2 $$
| Border | Reflected |
| Fat to muscle | about 1 % |
| Soft tissue to bone | about 40 % |
| Soft tissue to gas | 99.9 % |
[[Look at the brain|f=ich]] and [[at the lung|f=nodule]] with ultrasound: below the first border there is nothing true.

## Why X-rays need thickness or atomic number
A soft lesion of thickness d inside other soft tissue changes the film by
$$ C = 1 - e^{-(\mu_1 - \mu_2)\, d} $$
With 5 % difference and 1 cm that is about 1 %. The eye needs 2 to 3 %, and ribs cross the picture. CT removes the overlap, so 0.3 % is enough.

## Visible is not the same as present
Three questions decide:
- **Contrast:** does the property change?
- **Noise:** is the change larger than the grain? [[Small spots need more|@detector]].
- **Overlap:** does something else lie in front of it? This limits films, not slices.`,
    build: R`
## Bring two scans onto one grid
Every DICOM slice knows where it lies: position, two directions, spacing. For pixel (column c, row r):
$$ \vec{x} = \vec{p} + c \, \Delta_c \, \vec{u} + r \, \Delta_r \, \vec{v} $$
Two series with the same Frame of Reference UID share one coordinate system. If the UIDs differ, you must register first.
${'```'}python
import SimpleITK as sitk

ct = sitk.ReadImage("ct.nii.gz", sitk.sitkFloat32)
mr = sitk.ReadImage("mr.nii.gz", sitk.sitkFloat32)

reg = sitk.ImageRegistrationMethod()
reg.SetMetricAsMattesMutualInformation(50)          # works across machines
reg.SetMetricSamplingStrategy(reg.RANDOM)
reg.SetMetricSamplingPercentage(0.05, seed=1)
reg.SetInterpolator(sitk.sitkLinear)
reg.SetOptimizerAsRegularStepGradientDescent(1.0, 1e-4, 200)
reg.SetOptimizerScalesFromPhysicalShift()
reg.SetShrinkFactorsPerLevel([4, 2, 1])
reg.SetSmoothingSigmasPerLevel([2, 1, 0])
reg.SetInitialTransform(sitk.CenteredTransformInitializer(
    ct, mr, sitk.Euler3DTransform(), sitk.CenteredTransformInitializerFilter.GEOMETRY))
T = reg.Execute(ct, mr)
mr_on_ct = sitk.Resample(mr, ct, T, sitk.sitkLinear, 0.0)
${'```'}
**Mutual information** asks only that the same tissue has the same brightness everywhere in one picture, not that both pictures look alike. That is why it works for CT with MRI. Differences of brightness do not.

## Three rules for fusion
- Labels: nearest neighbour. Pictures: linear. Never the other way round.
- Resample **once**. Every step blurs. Combine transforms first.
- Show the result with a moving border or a checkerboard. A number does not show a shift of 3 mm.

## What a viewer must keep apart
| | CT | MRI | PET | Ultrasound | Film |
| Pixel means | HU, absolute | Arbitrary, per series | Bq/ml, or SUV | Processed grey | Processed grey |
| Window | Presets | From the histogram | SUV 0 to 5 or 7 | None | From the file |
| Measure in mm | Yes | Yes | Yes, but edges are soft | From the region tags | Only at the detector plane |
| Same patient again | Subtract directly | Normalise first | Same scanner, same waiting time | Not comparable | Compare by eye |`,
    try: [['Blink a finding that one machine cannot see', S => S.blink], ['Choose the right machine for three patients', (S, v) => v.ok >= 3], ['Choose it for ten patients', (S, v) => v.ok >= 10], ['Choose it for all eighteen', (S, v) => v.ok >= 18]],
  };
})();
