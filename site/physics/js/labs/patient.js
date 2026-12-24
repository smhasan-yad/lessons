// The opening page: one patient, one plane, six machines looking at it at the same time.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, models, fmt, h, store } = App, { us, patient, V, clamp } = IL, WIN = App.WINDOWS, HOT = App.MAPS.hot, sd = patient.skinWhole('down'); let linked = false;   // a link chose what to show: no tour then
  const LV = [['1672', 'Brain'], ['1630', 'Eyes'], ['1478', 'Neck'], ['1262', 'Heart'], ['1150', 'Liver'], ['1106', 'Kidneys'], ['905', 'Hips']].map(([z, n]) => [+z, n]);
  const PLACE = [[1700, 'Top of the brain'], [1652, 'Brain, at the ventricles'], [1605, 'Eyes and brain stem'], [1560, 'Base of the skull'], [1510, 'Mouth and throat'], [1440, 'Neck'], [1385, 'Tops of the lungs'], [1310, 'Great vessels and windpipe'], [1238, 'Heart'], [1185, 'Domes of the diaphragm'], [1128, 'Liver, stomach, spleen'], [1060, 'Kidneys and pancreas'], [985, 'Bowel, below the kidneys'], [935, 'Pelvis'], [880, 'Bladder and hips'], [0, 'Upper thighs']];
  const VERT = [['C2', 1552], ['C3', 1532], ['C4', 1514], ['C5', 1497], ['C6', 1480], ['C7', 1462], ...Array.from({ length: 12 }, (_, i) => ['T' + (i + 1), 1441 - i * 24]), ['L1', 1147], ['L2', 1114], ['L3', 1080], ['L4', 1045], ['L5', 1010]];
  const where = z => PLACE.find(p => z >= p[0])[1], bone = z => z > 1565 || z < 995 ? '' : VERT.reduce((a, b) => Math.abs(b[1] - z) < Math.abs(a[1] - z) ? b : a)[0];
  /** Where a sonographer would put the probe to look at this level, held across the body. */
  const probeAt = z => z > 1560 ? { n: 'Through the temple. Bone lets little pass', p: 'phased', d: 150, f: 2, F: 80, from: [300, -8, z], aim: [0, 0, z], roll: 90 } : z > 1440 ? { n: 'Neck, left artery and vein', p: 'linear', d: 45, f: 9, F: 22, from: [110, -160, z], aim: [26, -20, z], roll: 90 } : z > 1245 ? { n: z > 1330 ? 'Beside the breastbone. Lung lets nothing pass' : 'Heart, across', p: 'phased', d: 150, f: 2.5, F: 80, from: [44, -300, z], aim: [36, -30, z], roll: 90 } : { n: z > 1060 ? 'Upper abdomen, across' : z > 935 ? 'Lower abdomen, across' : 'Bladder, across', p: 'curved', d: 160, f: 3.5, F: 80, from: [z > 1060 ? -26 : 0, -300, z], aim: [z > 1060 ? -18 : 0, 0, z], roll: 90 };
  const winAt = z => z > 1500 ? WIN.brain : z > 1440 ? WIN.abdomen : z > 1255 ? WIN.lung : z > 1240 ? WIN.mediastinum : WIN.abdomen;

  App.station({
    id: 'patient', title: 'One body, six pictures', find: 'home start overview begin learning path progress finding surprise six machines', lede: 'Drag the yellow frame through the patient. All six pictures are computed as you move, from the same body.',
    state: { z: 1150, mr: 't2', io: false, f: '', nm: 'ct' },
    preset(o) { linked = true; const f = o.f && patient.FINDINGS.find(q => q.key === o.f); return f && o.z === undefined ? { ...o, z: Math.round(f.at[2]) } : o; },
    build(c) {
      const { S, ui } = c; c.layout('"p x c u" 1fr "p m g t" 1fr / minmax(0,1.08fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)');
      const sc = c.scene('p', { eye: [-760, -1680, 2010], at: [0, 0, 1285], up: [0, 0, 1], min: 500, max: 4200, fov: 30, tall: .43, hint: 'Drag the frame. Drag beside it to turn.' }), step = d => { user(); S.z = clamp(S.z - d * 6, 860, 1735); return true; };
      const fx = c.film('x', { cap: 'X-ray', window: false, onWheel: step, onPick(x, y) { if (!SC) return; user(); S.z = Math.round(clamp(top - (y + .5) * SC.px, 860, 1735)); } }), fc = c.film('c', { cap: 'CT', onWheel: step }), fu = c.film('u', { cap: 'Ultrasound', window: false, onWheel: step }), fm = c.film('m', { cap: 'MRI', onWheel: step }), fg = c.film('g', { cap: 'Gamma camera', window: false, onWheel: step }), ft = c.film('t', { cap: 'PET', window: false, onWheel: step });
      const door = (v, text, col, to) => v.el.append(h('button.door', { type: 'button', style: { '--col': col }, onclick: e => { e.stopPropagation(); App.go(to); }, onpointerdown: e => e.stopPropagation() }, text)); door(fx, 'X-ray labs', 'var(--c1)', 'tube'); door(fc, 'CT labs', 'var(--c4)', 'gantry'); door(fu, 'Ultrasound labs', 'var(--c2)', 'probe'); door(fm, 'MRI labs', 'var(--c3)', 'magnet'); door(fg, 'Camera labs', '#7fa52a', 'gamma'); door(ft, 'PET labs', '#b7c94a', 'pet');
      const cut = App.slicer(sc, { pose: 'down', organs: ['bone', 'lung', 'heart', 'art', 'liver', 'kidney', 'spleen', 'brain', 'urine'], s: 3.2, lo: 860, hi: 1735, get: () => S.z, set: z => { user(); S.z = Math.round(z); } });
      const fan = Sh.line([[0, 0, 0], [0, 0, 1]], 0x35c9b5, .95), PR = {}; fan.renderOrder = 11; sc.add(fan); let SC = null, top = 0, pose = null, glide = !App.still.matches && !store.get('homeseen', false) && !linked, t0 = 0, gz = S.z;
      const user = () => { glide = false; }; for (const e of ['pointerdown', 'wheel', 'keydown']) c.stage.addEventListener(e, user, { capture: true, passive: true });
      const F = () => S.f && patient.FINDINGS.find(q => q.key === S.f), finds = () => S.f ? [S.f] : [], fov = z => z > 1510 ? [250, 0, 4] : z > 1456 ? [250, 0, 6] : [430, 0, 0];

      // ---------- X-ray: a window of the whole-body scout that moves with the plane ----------
      let want = ''; async function scout() { const k = S.f; want = k; fx.busy(.02); const r = await App.sim.scout({ px: 1.5, findings: finds(), progress: p => c.alive && fx.busy(Math.min(.98, p)) }); if (!c.alive || want !== k) return; fx.busy(null); SC = r; film(); }
      function film() { if (!SC) return; const n = SC.w, half = n / 2, mid = Math.round((SC.Z1 - S.z) / SC.px), y0 = clamp(Math.round(mid - half), 0, SC.h - n); top = SC.Z1 - y0 * SC.px; fx.set({ a: SC.img.subarray(y0 * n, (y0 + n) * n), w: n, h: n, mm: SC.px, wc: .5, ww: 1, key: 'x', win: false, fmt: v => fmt(v * 100) + ' % grey' }); const y = mid - y0; fx.marks([{ line: [[0, y], [n, y]], color: '#ffe14d', exact: true, width: 1.4 }]); fx.corner('tl', 'R'); }

      // ---------- CT and MRI ----------
      let iodine = null; const conc = () => iodine || (iodine = IL.kin.labels(App.sim.kinetics({ ml: 100, conc: 350, rate: 4, weight: 75, co: 6.2, end: 120 }), 72));
      // ---------- gamma camera and PET: where the tracer sits, blurred and with counting noise while you move, properly measured once you stop ----------
      const NN = 96, USUAL = { g: { body: ['mdp', 3, 6], head: ['hmpao', undefined, 4.2] }, p: { body: ['fdg', 1, 5], head: ['fdg', 1, 9] } }, NAME = { mdp: 'bone tracer', hmpao: 'blood flow tracer', fdg: 'sugar, FDG', dmsa: 'kidney cortex tracer', hida: 'bile tracer', rbc: 'labelled red cells', maa: 'lung perfusion tracer', gas: 'breathed-in gas', mibi: 'cell tracer, MIBI', naf: 'fluoride' }, TOP = {}, got = {}; let CTa = null, turn = 0;
      const dose = k => { const q = S.f && App.CASES[S.f], u = USUAL[k][S.z > 1510 ? 'head' : 'body']; if (!q) return { ag: u[0], t: u[1], top: u[2] }; const [ag, , , o = {}] = q[k]; return { ag, t: o.t, extra: o.extra, change: o.change, top: ag === u[0] ? u[2] : 0 }; };
      const job = (k, q, z, w, cy) => ({ agent: q.ag, t: q.t === undefined ? IL.tracer.AGENT[q.ag].t : q.t, z, cy, n: NN, px: w / NN, findings: finds(), extra: q.extra, change: q.change, seed: 5 });
      const measure = (k, q, z, w, cy) => { const head = z > 1510, A = IL.tracer.AGENT[q.ag]; return k === 'p' ? c.run('tracer.pet', { ...job(k, q, z, w, cy), tof: 400, time: 150, iter: 3, subsets: 12, post: head ? 3.5 : 5 }, { pri: 1 }) : c.run('tracer.spect', { ...job(k, q, z, w, cy), col: App.TRACER.COL[A.nuc], views: 60, arc: 360, start: 0, time: 30, radius: head ? 140 : 230, algo: 'osem', iter: 4, subsets: 6, ac: true, sc: true, rr: true, post: 8 }, { pri: 1 }); };
      /** Truth to picture in a millisecond: the blur of the machine and the noise of its counts. */
      const rough = (k, r, w) => { const px = w / NN, s = (k === 'p' ? 6 : 13) / 2.355 / px, G = IL.gaussian(IL.rng(Math.random() * 1e6 | 0)), a = IL.blur2(Float32Array.from(r.act, v => v / r.unit), NN, NN, s), e = IL.blur2(Float32Array.from({ length: NN * NN }, () => G()), NN, NN, s), g = 3.5 * s * (k === 'p' ? .1 : .16); return a.map((v, i) => Math.max(0, v + e[i] * g * Math.sqrt(Math.max(0, v) + .04))); };
      function hot(k) {
        const v = k === 'g' ? fg : ft, P = got[k]; if (!P || !CTa) return; const { a, w, q, z } = P, top = P.top; v.caption(k === 'g' ? 'Gamma camera' : 'PET', NAME[q.ag] || '');
        if (S.nm === 'own' || CTa.z !== z) v.set({ a, w: NN, h: NN, mm: w / NN, wc: top / 2, ww: top, map: 'inv', key: k + 'own' + q.ag, win: false, fmt: x => 'SUV ' + fmt(x, 1) });
        else { const o = new Uint8ClampedArray(256 * 256 * 4); for (let j = 0, i4 = 0; j < 256; j++) for (let i = 0; i < 256; i++, i4 += 4) { const s = clamp(IL.bilinear(a, NN, NN, (i + .5) / 256 * NN - .5, (j + .5) / 256 * NN - .5) / top, 0, 1), m = (s * 255 | 0) * 3; o[i4] = HOT[m]; o[i4 + 1] = HOT[m + 1]; o[i4 + 2] = HOT[m + 2]; o[i4 + 3] = 235 * Math.min(1, s * 2.2); } const h0 = z > 1510; v.set({ a: CTa.a, w: 256, h: 256, mm: w / 256, wc: h0 ? 40 : 30, ww: h0 ? 130 : 520, over: { a: o }, key: k + 'ct', win: false, fmt: (x, X, Y) => 'SUV ' + fmt(IL.bilinear(a, NN, NN, (X + .5) / 256 * NN - .5, (Y + .5) / 256 * NN - .5), 1) }); }
        v.corner('tl', 'R'); v.marks(P.ring && P.ring.map(m => ({ ring: S.nm === 'own' || CTa.z !== z ? m.ring.map(x => x * NN / 256) : m.ring })) || []);
      }
      const slices = c.live(async (draft, stale) => {
        const z = S.z, [w, cx, cy] = fov(z), me = ++turn, g = App.sim.mrGrid({ plane: 'ax', at: z, fov: w, cx, cy }), Q = { g: dose('g'), p: dose('p') }, [r, ...N] = await Promise.all([c.run('jobs.quick', { g, opts: { findings: finds(), region: 'all' }, kinds: ['ct', 'mr'], mr: { ...App.MRP[S.mr], B0: 1.5, flow: 'void' }, conc: S.io ? conc() : null, sd: z > 1510 ? 9 : 26 }, { pri: 3 }), ...['g', 'p'].map(k => c.run('tracer.slice', { ...job(k, Q[k], z, w, cy), sub: 1, E: k === 'p' ? 511 : 140 }, { pri: 3 }))]); if (!c.alive) return;
        const [wc, ww] = S.io && z < 1510 && z > 1255 ? WIN.mediastinum : winAt(z), k = 'k' + wc + ww; fc.set({ a: r.ct, w: 256, h: 256, mm: w / 256, wc, ww, unit: 'HU', key: k }); fm.set({ a: r.mr, w: 256, h: 256, mm: w / 256, ...App.sim.mrWindow(r.mr, z > 1510 ? .985 : .95), key: 'm' + S.mr + w, win: false, fmt: v => fmt(v * 1000) }); fc.corner('tl', 'R'); fm.corner('tl', 'R');
        cut.move(z, w, cx, cy); cut.show(fc); const f = F(), on = f && Math.abs(f.at[2] - z) < 9 && f.key !== 'steatosis' ? [{ ring: [(f.at[0] - cx) / w * 256 + 128, (f.at[1] - cy) / w * 256 + 128, w > 300 ? 17 : 22, w > 300 ? 17 : 22] }] : []; fc.marks(on); fm.marks(on); CTa = { a: r.ct, z };
        const put = (k, a) => { const q = Q[k], T = q.ag + (z > 1510); if (!q.top && !TOP[T]) TOP[T] = clamp(IL.quantile(a, .997, 1), 1, 30); got[k] = { a, z, w, q, ring: on, top: q.top || TOP[T] }; hot(k); }; put('g', rough('g', N[0], w)); put('p', rough('p', N[1], w)); c.touch();
        if (!draft) for (const k of ['g', 'p']) measure(k, Q[k], z, w, cy).then(m => { if (c.alive && me === turn) { put(k, m.img.map(v => v / m.unit)); c.touch(); } }).catch(e => { if (e !== App.STALE) console.error(e); });
      });

      // ---------- ultrasound ----------
      function hold() {
        const e = F() && Object.values(App.SCANS).find(q => q.find.includes(S.f)), q = e && Math.abs(F().at[2] - S.z) < 9 ? { n: e.n, p: e.p, d: e.d, f: e.f, F: e.F, from: e.from, aim: e.aim, roll: e.roll } : probeAt(S.z), s = us.skinAt(q.from, q.aim, sd); pose = { q, o: us.poseOn(s.p, V.norm(V.sub(q.from, q.aim)), q.roll, 0, 0) }; const o = pose.o, P = us.PROBES[q.p];
        for (const k in PR) PR[k].visible = k === q.p; if (!PR[q.p]) { PR[q.p] = models.probe(q.p, { cut: false }); sc.add(PR[q.p]); } const m = PR[q.p], z = V.mul(o.dir, -1), y = V.cross(z, o.lat); m.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(new T3.Vector3(...o.lat), new T3.Vector3(...y), new T3.Vector3(...z))); m.position.set(...o.o);
        const half = P.half * Math.PI / 180, pt = (a, r) => V.add(o.o, V.add(V.mul(o.lat, a), V.mul(o.dir, r))), L = []; if (q.p === 'linear') L.push(pt(-P.w / 2, 0), pt(-P.w / 2, q.d), pt(P.w / 2, q.d), pt(P.w / 2, 0)); else { const at = (a, r) => pt(Math.sin(a) * (P.R + r), Math.cos(a) * (P.R + r) - P.R); L.push(at(-half, 0)); for (let i = 0; i <= 20; i++) L.push(at(-half + 2 * half * i / 20, q.d)); L.push(at(half, 0)); } Sh.setLine(fan, L); sc.invalidate();
      }
      const echo = c.live(async draft => { const { q, o } = pose, b = us.PROBES[q.p], W = draft ? 260 : 400, r = await c.run('us.bmode', { probe: { ...b, lines: draft ? 96 : 160 }, depth: q.d, f: q.f, focus: q.F, pose: o, opts: { erect: false, region: 'all', findings: finds() }, gain: 0, dr: 60, tgc: Array(8).fill(0), harmonic: false, compound: 1, W, H: W, noise: .5, seed: draft ? Math.random() * 900 | 0 : 3, gd: draft ? .7 : undefined }, { pri: 2 }); if (!c.alive) return; fu.set({ a: r.img, w: W, h: W, mm: r.view.mm, wc: 127.5, ww: 255, key: 'u' + q.p, win: false, fmt: v => fmt(v / 2.55) + ' % grey' }); fu.caption('Ultrasound', q.n); });

      // ---------- controls ----------
      const tell = h('p.tell'), say = () => { const f = F(); tell.replaceChildren(...(f ? [h('strong', null, f.name + '. '), App.CASES[S.f] ? h('span.do', { role: 'button', tabindex: 0, 'data-do': '@compare:f=' + S.f }, 'Which machine shows it best?') : 'Look inside the yellow ring.', ' ', h('span.do', { role: 'button', tabindex: 0, 'data-do': 'f=' }, 'Make healthy again')] : ['Puts one of ' + patient.FINDINGS.length + ' diseases into the patient.'])); };
      const surprise = () => { user(); const L = patient.FINDINGS.filter(f => f.key !== S.f), f = L[Math.random() * L.length | 0]; Object.assign(S, { f: f.key, z: Math.round(f.at[2]) }); }, pr = App.progress(), last = null;
      c.console(ui.group('Go to!', ui.seg('z', null, LV)), ui.group('Slice', ui.slider('z', 'Height', 860, 1735, 1, { unit: 'mm' }), ui.toggle('io', 'Contrast medium for CT')), ui.group('MRI weighting', ui.seg('mr', null, [['t1', 'T1'], ['t2', 'T2'], ['flair', 'FLAIR'], ['stir', 'STIR']])), ui.group('Tracer', ui.seg('nm', null, [['ct', 'On the CT'], ['own', 'Alone']])), h('section.cgrp', null, h('h3', null, 'Something abnormal'), h('div.row', null, ui.button('Show me a finding', surprise, { go: true })), tell), h('section.cgrp', null, h('h3', null, last ? 'Carry on' : 'First lab'), h('div.row', null, h('button.btn', { type: 'button', onclick: () => App.go(last ? pr.last : 'atom') }, last ? last.title : App.stations.get('atom').title)), h('p.tell', null, last ? `${pr.seen} of ${pr.of} labs visited, ${pr.done} finished. ` : `${pr.of} labs. Begin where you like, or follow `, h('span.do', { role: 'button', tabindex: 0, 'data-do': '@syllabus' }, last ? 'The syllabus' : 'the syllabus'), last ? '' : '.')));
      return { update(d) {
        if (glide && !d.first && (d.has('f') || d.has('mr') || d.has('io') || d.has('nm') || S.z !== gz)) glide = false; if (d.has('nm') && !d.first) { hot('g'); hot('p'); if (d.size === 1) return; } if (d.first || d.has('f')) { scout(); say(); } if (d.first || d.has('z') || d.has('f')) { const [w, cx, cy] = fov(S.z); cut.move(S.z, w, cx, cy); film(); hold(); echo(); fx.caption('X-ray', where(S.z) + (bone(S.z) ? ', at ' + bone(S.z) : '')); } slices();
      }, frame(t) { if (!glide) return; if (!SC) { t0 = 0; return; } if (!t0) { t0 = t; store.set('homeseen', true); } const u = clamp((t - t0) / 9, 0, 1), e = u * u * (3 - 2 * u); S.z = gz = Math.round(1700 + (1150 - 1700) * e); if (u >= 1) glide = false; }, actions: { surprise }, values: () => ({ where: where(S.z), bone: bone(S.z) || 'none here', seen: pr.seen + ' of ' + pr.of }) };
    },
  });

  const R = String.raw, T = '`';
  App.text.patient = {
    read: R`
## Six questions to one body
| | It asks | Strong | Blind |
| [[X-ray\|@tube]] | How much do you stop along this line? | lungs, bones, tubes and lines, quick | what lies behind something dense |
| [[CT\|@gantry]] | How much do you stop at this point? | bleeding, stones, lungs, vessels, seconds for the whole body | small differences between soft tissues |
| [[Ultrasound\|@probe]] | Where do you change? | fluid, stones, vessels, movement, children, pregnancy | everything behind gas and bone |
| [[MRI\|@magnet]] | How do your protons behave after a push? | brain, cord, marrow, joints, liver lesions | gas, haste, some implants |
| [[Gamma camera\|@gamma]] | Where did the tracer go? | kidneys at work, bone turnover, blood flow in the lung and heart | anatomy, anything below 1 cm |
| [[PET\|@pet]] | The same, with two photons at a time | cancer, how it answers to treatment, infection, dementia | small things. Many different diseases look alike |
The first four see what a body **is**. The last two see what it **does**.

Yellow lines in the text do something. Try [[the brain with FLAIR|z=1672;mr=flair]], [[the neck|z=1478;mr=t2]], [[the heart|z=1262]], [[the liver with contrast medium|z=1150;io=true]], [[the hips with STIR|z=905;mr=stir]], [[the tracers alone|nm=own;z=1106]] or [[a random finding|!surprise]].

## Where to go from here
- Which test first? [[Compare the machines|@compare]] with 18 findings.
- Look inside: [[the X-ray room|@openx]], [[CT|@openct]], [[ultrasound|@openus]], [[MRI|@scanner]], [[the gamma camera|@opengc]], [[PET/CT|@openpet]].
- What went wrong with this picture? [[Find the fault|@faults]].
- [[The syllabus|@syllabus]] lists the topics of the First FRCR physics paper and opens each at the right spot.
`,
    physics: R`
## What happens when you move the plane
1. **Tissue.** The body is a set of about 300 shapes given by equations. For each of the 65,536 points of the slice the program asks which tissue is there. The answer is one of 63.
2. **CT.** Every tissue has a composition (hydrogen, carbon, oxygen, calcium, iodine and so on). Its attenuation follows from measured data:
$$ HU = 1000 \cdot \frac{\mu - \mu_{water}}{\mu_{water}}, \quad \mu = \rho \sum_i w_i \left( \frac{\mu}{\rho} \right)_i $$
3. **MRI.** The same tissue has T1, T2 and a proton density. A spin echo gives
$$ S = \rho_H \, (1 - e^{-TR/T_1}) \, e^{-TE/T_2} $$
4. **Ultrasound.** A probe is set on the skin. Each scan line runs through the tissue. Echoes come from changes of impedance and from fine scatterers, and get weaker by
$$ A = \alpha \cdot f \cdot 2 d $$
5. **X-ray.** All attenuation from front to back is added up along each ray:
$$ I = I_0 \, e^{-\int \mu \, dl} $$
6. **Gamma camera and PET.** Every organ has a curve of uptake for each tracer. The picture is that activity, blurred by the machine, with the noise of its counts:
$$ N \pm \sqrt{N} $$
When you stop, both are measured properly: photons are counted from 60 directions or as pairs, corrected with the CT and put together again.

This page takes short cuts to stay fast: the CT slice is not reconstructed and the MR slice does not pass through k-space. The labs do both: [[from sinogram to slice|@recon]], [[from k-space to picture|@kspace]].

## Checked against the real world
| What | Compared with | Result |
| Attenuation of tissues | NIST XCOM | within 0.1 % |
| Hardness of the X-ray beam | half-value layers in IEC 61267 | within 3 % |
| Scattered photons | own Monte Carlo with 200,000 photons | within 12 % |
| Water in CT | 0 HU by definition | within 1 HU |
| Inversion time for FLAIR and STIR | clinical protocols | 2,480 and 180 ms |
| Wave tank | speed of sound, echo from a border | within 2 % |
| Speeds in Doppler | speeds given to the blood | 12 of 12 vessels |
| Shear waves | $v = \sqrt{\mu / \rho}$ | within 3 % |
| DICOM files | read by pydicom | no errors |

`,
    try: [['Move the plane until both kidneys are cut', (S) => S.z > 1085 && S.z < 1130], ['Give contrast medium and find the aorta on CT', (S) => S.io && S.z < 1330], ['Look at the brain with FLAIR: the ventricles turn black', (S) => S.mr === 'flair' && S.z > 1650 && S.z < 1705], ['Ask for a finding and decide which machine shows it best', (S) => !!S.f]],
  };
})();
