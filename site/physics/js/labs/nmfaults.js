// Faults of the gamma camera and the PET scanner: what the picture shows, what the daily check shows, and where in the machine it sits.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, h } = App, { tracer: R, nuclab: Q, clamp, TAU } = IL, org = R.org, D = Math.PI / 180, FW = 84, FH = 60, FP = 6.4;
  // see: what you see, why, act: what to do, m: a fault of the machine, only: parts that stay solid, view: best view, z: middle of the spot view, log: uniformity on day d
  const F = {
    ok: { n: 'Everything in order', m: 1, z: 1250, see: 'An even flood. Both views fit each other.', why: 'This is what you compare with.', act: 'Sign the check and start work.', only: null },
    tube: { n: 'Dead photomultiplier', m: 1, z: 1250, see: 'Spot view: a cold disc as wide as one tube. Whole body: a pale stripe down the front view.', why: 'Flashes under the dead tube are placed beside it. During a whole-body scan the disc is dragged along the patient.', act: 'Stop. Service changes the tube, then new correction maps.', only: ['gchead.pmts', 'gchead.pmt2'], log: d => d > 28 ? 1 : 0 },
    gain: { n: 'Drifting tube', m: 1, z: 1250, see: 'A soft pale patch. Easy to miss in the patient, clear in the flood.', why: 'The gain of the tube has changed, so its events fall partly outside the energy window.', act: 'Tune the tubes. If it comes back, change the tube.', only: ['gchead.pmts', 'gchead.pmt2', 'gchead.bases'], log: d => clamp((d - 12) / 18, 0, 1) },
    peak: { n: 'Window off the peak', m: 1, z: 1250, see: 'The pattern of all tubes shines through. Few counts.', why: 'High voltage or window set wrongly, or still set for another nuclide.', act: 'Peak the camera again, then repeat the flood.', only: ['gchead.hv'], log: d => d > 28 ? 1 : 0 },
    crack: { n: 'Cracked crystal', m: 1, z: 1250, see: 'A dark or pale line with bright edges, always at the same place of the head.', why: 'Light is reflected at the crack and placed to both sides. A knock or a quick change of temperature: never more than a few degrees in an hour.', act: 'Stop. The crystal must be replaced.', only: ['gchead.crystal'], log: d => d > 27 ? 1 : 0 },
    damp: { n: 'Water in the crystal', m: 1, z: 1250, see: 'Many small spots, more every month.', why: 'Sodium iodide takes water from the air. If the seal leaks, yellow spots grow and swallow light.', act: 'Service. Often seen first in a flood with the window set a little high.', only: ['gchead.crystal', 'gchead.window'], log: d => clamp((d - 4) / 26, 0, 1) ** 1.6 },
    dent: { n: 'Dented collimator', m: 1, z: 1250, see: 'A small cold spot. It is there with the collimator, and gone without it.', why: 'Lead is soft. One knock with the trolley bends the walls, and the holes no longer look straight ahead.', act: 'Compare floods with and without collimator. Replace the collimator.', only: ['gchead.collimator'], log: d => d > 20 ? 1 : 0 },
    spill: { n: 'Activity on the collimator', m: 1, z: 1250, see: 'Spot view: a hot point where nothing should be. Whole body: a hot line from head to foot.', why: 'A drop of urine or tracer sticks to the head and travels with it.', act: 'Turn the patient away: if the spot stays, it is on the camera. Clean it, check with a monitor.', only: ['gchead.collimator'], log: d => d > 29 ? 1 : 0 },
    wrongcol: { n: 'Wrong collimator', m: 1, z: 1420, ag: 'i131', see: 'Six-pointed stars and a veil over everything.', why: 'Photons of 364 keV pass through the thin walls of a low-energy collimator. The star follows the hexagon of the holes.', act: 'Repeat with the high-energy collimator. Give the camera a lock between protocol and collimator.', only: ['gchead.collimator'] },
    cor: { n: 'Axis of rotation is off', m: 1, z: 1068, tomo: 1, see: 'Planar pictures are perfect. In SPECT, points turn into rings and everything becomes soft.', why: 'The computer turns the views about another axis than the camera does. Half a pixel is enough to hurt.', act: 'Weekly test with a point source. New calibration.', only: null },
    block: { n: 'Dead PET block', m: 1, z: 1150, pet: 1, see: 'The slice is only a little uneven: easy to miss. The sinogram shows a dark diagonal band.', why: 'Every line that ends in this block is missing. One block sees the whole field, so the band crosses all angles.', act: 'Daily check with the germanium source shows it. Service, then a new normalisation.', only: null, log: d => d > 28 ? 1 : 0 },
    early: { n: 'Scanned too early', z: 1000, see: 'Soft tissue as dark as bone, kidneys and blood still visible.', why: 'At 40 minutes much of the tracer is still in blood and tissue. Weak kidneys do the same at 3 hours.', act: 'Wait until 2 to 4 hours, let the patient drink.' },
    arm: { n: 'Dose beside the vein', z: 1100, see: 'A very hot spot at the elbow, often a hot node in the armpit. Everything else is pale.', why: 'Part of the dose lies in the tissue of the arm and is let go slowly. In PET, every SUV reads too low.', act: 'Picture of the arm. Repeat if the scan cannot be read. Many departments record it as an incident.', at: [-214, 0, 1100] },
    free: { n: 'Free pertechnetate', z: 1420, see: 'Thyroid, salivary glands and stomach in a bone scan.', why: 'The label has come off, or never stuck: air in the vial, too old, wrong order of mixing.', act: 'Ask the radiopharmacy for the purity test of this batch. Should be at least 95 % bound.', at: [0, -40, 1462] },
    urine: { n: 'Urine on the skin', z: 900, see: 'Hot spots beside the bladder that fit no bone.', why: 'Most of a bone tracer leaves with the urine, and a drop is enough.', act: 'Change clothes, wash, repeat the picture or take a side view.', at: [20, -122, 850] },
    metal: { n: 'Metal in front', z: 1330, see: 'A cold shape with sharp, straight edges in the front view only.', why: 'A pacemaker, a buckle or a coin stops the photons on their way. Nature rarely draws straight lines.', act: 'Take it off or note it. The other view shows what lies behind.', at: [62, -118, 1392] },
    move: { n: 'Patient has moved', z: 1600, see: 'A step in the whole-body picture, or two outlines of the same head.', why: 'The scan takes 10 to 20 minutes. Everything after the movement lies at another place.', act: 'Repeat this part. Make the patient comfortable first.', at: [0, -110, 1640] },
  };
  const KEYS = Object.keys(F), LIM = 5;

  // ---------- pictures with a fault, also for the fault finder and the question bank ----------
  Object.defineProperty(F, 'okI', { value: { ag: 'i131', z: 1420 }, enumerable: false }); const SPOT = [112, 40], CRACK = [[-210, -190], [-120, -96], [-60, -40], [40, 10], [96, 96], [180, 150]], DAMP = [70, -30, 130], DENT = [-96, 70, 34]; let TB = null;
  const tubes = () => { if (!TB) { const TUBES = [...App.asm.gchead.tubes.map(q => [...q, 76]), ...App.asm.gchead.small.map(q => [...q, 50])]; TB = { TUBES, BAD: TUBES.reduce((b, q, i) => Math.hypot(q[0] + 76, q[1] - 33) < Math.hypot(TUBES[b][0] + 76, TUBES[b][1] - 33) ? i : b, 0) }; } return TB; };
    const mapOf = (k, o = {}) => Q.flood({ w: o.w || FW, h: o.h || FH, px: o.px || FP, P: tubes().TUBES, n: o.n || 5200, noise: o.noise, seed: 4, gain: tubes().TUBES.map((_, i) => [i, 1 + .011 * Math.sin(i * 12.9 + 1)]).concat(k === 'gain' ? [[tubes().BAD, .8]] : []), dead: k === 'tube' ? tubes().BAD : undefined, peak: k === 'peak' ? .085 : undefined, crack: k === 'crack' ? CRACK : undefined, damp: k === 'damp' ? DAMP : undefined, dent: k === 'dent' ? DENT : undefined });
  const extras = k => k === 'arm' ? [[-216, 12, 1096, 17, 900, 'tumour'], [-128, 4, 1402, 7, 30, 'tumour']] : k === 'urine' ? [[20, -124, 850, 15, 900, 'tumour'], [44, -104, 792, 8, 900, 'tumour']] : undefined;
  const lbm = k => F[k].ag || 'mdp';
  function conc(k) { const a = lbm(k), v = R.curve(a, a === 'i131' ? 96 : k === 'early' ? .65 : 3); if (k === 'free') { v[org.thyr] = 34; v[org.saliv] = 13; v[org.stom] = 7; v[org.blood] += 1; v[org.soft] += .3; } if (k === 'arm') { for (let i = 0; i < v.length; i++) v[i] *= .45; v[org.tumour] = 420; } if (k === 'urine') v[org.tumour] = 75; if (a === 'i131') v[org.lesion] = 60; return v; }
  const seen = new Map(), views = (c, k) => { const a = lbm(k), e = a === 'i131' ? 364.5 : 140.5, col = a === 'i131' ? (k === 'wrongcol' ? 'LEHR' : 'HE') : 'LEHR', ex = extras(k); return Promise.all([0, 180].map(angle => { const o = { s: 3, pose: 'down', E: e, y: a === 'i131' ? .81 : .89, col, angle, gap: 25, z0: 0, z1: 1760, spots: R.SPOTS, extra: ex && ex.map(q => [q[0], q[1], q[2], q[3], q[5]]) }, id = JSON.stringify(o); if (!seen.has(id)) { const p = c.run('tracer.seen', o, { pri: 1 }); seen.set(id, p); p.catch(() => seen.delete(id)); while (seen.size > 8) seen.delete(seen.keys().next().value); } return seen.get(id); })); };
  /** Both views of a planar scan with one fault built in. o: { whole: whole body or spot views, z: middle of the spot view } */
  function plane(P, k, { whole = true, z = 1250 } = {}) {
      const a = lbm(k), v = conc(k), unit = R.unit(a, R.AGENT[a].A, a === 'i131' ? 96 : 3); for (let i = 0; i < v.length; i++) v[i] *= unit; const px = P[0].px, r = IL.rng(6), g = IL.gaussian(r), W = P[0].w, H = P[0].h, hw = Math.min(W, 2 * Math.round(533 / px / 2)), hh = 2 * Math.round(387 / px / 2), cw = whole ? 2 * Math.round(480 / px / 2) : hw, rows = whole ? H : hh, top = whole ? 0 : clamp(Math.round((P[0].z1 - z) / px - hh / 2), 0, H - hh), M = mapOf(k, { w: hw, h: hh, px, n: 1, noise: false }), col = Float32Array.from({ length: hw }, (_, x) => { let s = 0; for (let y = 0; y < hh; y++) s += M[y * hw + x]; return s / hh; }), pics = [];
      P.forEach((p, n) => { let e = R.expose({ S: p, conc: v, time: whole ? 232 : 240, sf: a === 'i131' ? .45 : k === 'early' ? .38 : .33, noise: false }); if (a === 'i131') e = Q.star(e, W, H, px, k === 'wrongcol' ? .72 : .12, k === 'wrongcol' ? 60 : 34); if (k === 'arm') e = Q.star(e, W, H, px, .05, 60);
        if (k === 'metal' && !n) { const m = new Float32Array(W * H).fill(1), cx = (W - 1) / 2 + 62 / px, cy = (P[0].z1 - 1392) / px, bx = 27 / px, by = 23 / px; for (let j = Math.floor(cy - by); j <= cy + by; j++) for (let i = Math.floor(cx - bx); i <= cx + bx; i++) m[j * W + i] = .16; const b = IL.blur2(m, W, H, 1); for (let i = 0; i < e.length; i++) e[i] *= b[i]; }
        if (k === 'move') { const s = Math.round(24 / px), y1 = Math.round((P[0].z1 - 1540) / px), o = e.slice(); const sh = (x, y) => { const X = x - (n ? -s : s) - Math.round((y1 - y) * .06) * (n ? -1 : 1); return X < 0 || X >= W ? 0 : o[y * W + X]; }; for (let j = 0; j < y1; j++) for (let i = 0; i < W; i++) e[j * W + i] = whole ? sh(i, j) : .5 * o[j * W + i] + .5 * sh(i, j); }
        const q = new Float32Array(cw * rows), x0 = (W - cw) >> 1, m0 = (hw - cw) >> 1; for (let j = 0; j < rows; j++) for (let i = 0; i < cw; i++) { let u = e[(j + top) * W + x0 + i]; if (!n) { u *= whole ? col[i + m0] : M[j * hw + i + m0]; if (k === 'peak') u *= .62; if (k === 'spill') { const x = (i - (cw - 1) / 2) * px - SPOT[0], y = (j - (rows - 1) / 2) * px - SPOT[1]; u += whole ? 16 * Math.exp(-x * x / 40) : 260 * Math.exp(-(x * x + y * y) / 40); } } q[j * cw + i] = IL.poisson(u, r, g); } pics.push(q); });
      const gap = Math.round(12 / px), w = whole ? 2 * cw + gap : cw, H2 = whole ? rows : 2 * rows + gap, A = new Float32Array(w * H2); pics.forEach((q, n) => { for (let j = 0; j < rows; j++) for (let i = 0; i < cw; i++) A[(whole ? j : j + n * (rows + gap)) * w + (whole ? n * (cw + gap) : 0) + i] = q[j * cw + i]; });
      const s = Array.from(pics[1]).filter(q => q > 0).sort((p, q) => p - q), lvl = s.length ? s[Math.floor(s.length * (whole ? .99 : .985))] * (k === 'arm' ? .8 : 1) : 1;
    return { A: IL.blur2(A, w, H2, .8), w, h: H2, px, lvl, cw, rows, gap, top, a };
  }
  const tomo = (c, k, pri = 1) => c.run('tracer.spect', { agent: 'mdp', t: 3, z: 1068, cy: 0, n: 96, px: 4, views: 60, arc: 360, start: 0, time: 40, radius: 230, algo: 'osem', iter: 4, subsets: 6, ac: true, sc: true, off: k === 'cor' ? 2 : 0, spots: R.SPOTS, seed: 7 }, { pri });
  /** A finished picture for other labs, with the fault k or without it. */
  App.nmPic = async (c, k, good, pri = 1) => { if (F[k].tomo) { const r = await tomo(c, good ? 'ok' : k, pri), t = IL.quantile(r.img, .997, 3); return { a: r.img, w: 96, h: 96, mm: 4, wc: t / 2, ww: t, map: 'inv', win: false }; } const q = good ? F[k].ag === 'i131' ? 'okI' : 'ok' : k, r = plane(await views(c, q), q); return { a: r.A, w: r.w, h: r.h, mm: r.px, wc: r.lvl / 2, ww: r.lvl, map: 'inv', win: false }; };
  App.NMFAULTS = F;
  App.station({
    id: 'nmfaults', title: 'When the picture lies', nav: 'Faults and daily checks', find: 'quality control uniformity flood daily check integral uniformity photomultiplier failure cracked crystal hydration collimator damage centre of rotation septal penetration star contamination extravasation free pertechnetate normalisation PET detector block sinogram control chart',
    lede: 'Is it the patient or the machine? Look at the scan, then at the morning check. Together they nearly always tell.',
    state: { f: 'tube', view: 'whole', good: false, quiz: 0, ans: '', inner: .95 },
    build(c) {
      const { S, ui } = c; c.layout('"a b b" 1.15fr "a c d" 1fr / minmax(0,.95fr) minmax(0,1fr) minmax(0,1fr)');
      const pic = c.film('a', { cap: 'The patient' }), qc = c.film('c', { cap: 'Morning check', window: false }), ch = c.chart('d', { cap: 'The last 30 mornings' });
      const { TUBES, BAD } = tubes(), order = KEYS.filter(k => k !== 'ok'), rnd0 = IL.rng(Math.round(performance.now()) % 9973); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd0() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } const won = new Set();
      const key = () => S.quiz ? order[(S.quiz - 1) % order.length] : S.f, f = () => F[key()], solved = () => !S.quiz || !!S.ans, K = () => S.good ? 'ok' : key();
      // ---------- the head and the patient in space ----------
      const sc = c.machine('b', { parts: { gchead: { solid: ['collimator'] }, gc: { only: ['head1', 'head2', 'col1', 'col2', 'ring', 'pallet', 'mattress'], later: true }, pt: { only: ['crystals', 'cassettes'], later: true } }, floor: null, light: [-.55, 1.2, 1], view: { dir: [.7, .6, 1], fill: 1, list: ['gchead.crystal'] }, hint: '', tick });
      const mover = new T3.Group(), flaw = new T3.Group(); mover.rotation.x = -Math.PI / 2; mover.position.y = -1000; sc.add(mover, flaw); const own = { add: o => mover.add(...sc.own(o)), get gone() { return sc.gone; }, set dirty(v) { sc.invalidate(); } }; let body = null, glow = null, tag = null, came = ''; const RED = App.beam('#ff5636', .6);
      const has = new Set(['gchead']), need = m => { if (!has.has(m) && sc.ok) { has.add(m); sc.bring(m); } };
      function person() { if (body) return; body = App.patient3d(own, { pose: 'down', organs: ['bone'], region: 'all', s: 3.8, look: { skin: { base: .04, rim: .45 }, bone: { base: .035, rim: .12 } } }); glow = App.glow((g, q, o) => c.run(g, q, o), { size: 13 }); mover.add(...sc.own(glow.points)); }
      const rod = (a, b, r, mat = RED) => { const A = new T3.Vector3(...a), d = new T3.Vector3(...b).sub(A), m = new T3.Mesh(new T3.CylinderGeometry(r, r, d.length(), 10), mat); m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), d.normalize()); m.renderOrder = 8; return m; };
      const cyl = (r, H, x, y, z, mat = RED) => { const m = new T3.Mesh(new T3.CylinderGeometry(r, r, H, 40), mat); m.position.set(x, y, z); m.renderOrder = 8; return m; };
      function room() {
        if (!sc.ok) return; const k = K(), q = F[k], tell = solved(), what = q.tomo ? 'gc' : q.pet ? 'pt' : q.m ? 'gchead' : 'patient', id = what + k + tell; if (came === id) return; const jump = !came; came = id; if (what !== 'patient' && what !== 'gchead') need(what); if (what === 'patient') person();
        const all = sc.B.parts.map(p => p.id); sc.B.set({ hide: new Set(all.filter(i => i.split('.')[0] !== what)), only: tell && q.only ? q.only : null, names: false, open: 0 }); if (what === 'gchead') sc.B.set({ hide: new Set([...all.filter(i => i.split('.')[0] !== 'gchead'), 'gchead.cover', 'gchead.shield', 'gchead.latch', 'gchead.fans']), only: tell && q.only ? q.only : null }); mover.visible = what === 'patient'; flaw.clear(); if (tag) { sc.clearTags(); tag = null; }
        if (tell && !S.good) { const T = TUBES[BAD]; if (k === 'tube' || k === 'gain') flaw.add(cyl(T[2] / 2 + 1, 132, T[0], 88, T[1], k === 'tube' ? RED : App.beam('#ffb02e', .45))); if (k === 'crack') for (let i = 1; i < CRACK.length; i++) flaw.add(rod([CRACK[i - 1][0], 13, CRACK[i - 1][1]], [CRACK[i][0], 13, CRACK[i][1]], 4)); if (k === 'damp') { const r = IL.rng(4); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * DAMP[2]; flaw.add(cyl(4 + 6 * r(), 1.4, DAMP[0] + d * Math.cos(a), 13, DAMP[1] + d * Math.sin(a), App.beam('#ffd23a', .8))); } } if (k === 'dent') flaw.add(cyl(DENT[2] / 2, 76, DENT[0], -76, DENT[1])); if (k === 'spill') { const m = new T3.Mesh(new T3.SphereGeometry(11, 24, 16), App.beam('#b6ff4a', .95)); m.position.set(SPOT[0], -117, SPOT[1]); m.renderOrder = 8; flaw.add(m); }
          if (k === 'wrongcol') for (let i = 0; i < 7; i++) flaw.add(rod([-190 + i * 55, -330, -20], [-120 + i * 55, 6, 10], 2.2, App.beam('#ffb02e', .8)));
          if (k === 'cor') flaw.add(rod([0, 0, -700], [0, 0, 760], 5, App.beam('#ffffff', .85)), rod([44, 0, -700], [44, 0, 760], 5));
          if (k === 'block') { for (let j = -2; j <= 2; j++) { const a = (12 + j * 2.2) * D, m = new T3.Mesh(new T3.BoxGeometry(16, 34, 266), RED); m.position.set(430 * Math.cos(a), 430 * Math.sin(a), 0); m.rotation.z = a - Math.PI / 2; m.renderOrder = 8; flaw.add(m); } for (let i = -4; i <= 4; i++) { const a = 12 * D, b = a + Math.PI + i * 9 * D; flaw.add(rod([408 * Math.cos(a), 408 * Math.sin(a), 0], [408 * Math.cos(b), 408 * Math.sin(b), 0], 2, App.beam('#ff5636', .4))); } }
          if (q.at) { const p = [q.at[0], q.at[2] - 1000, -q.at[1]]; tag = sc.tag(q.n, p); } }
        flaw.traverse(o => { if (o.isMesh || o.isLine) sc.own(o); }); if (what === 'patient') { const x = extras(k); glow.load({ extra: x }).then(() => { if (!c.alive) return; const v = conc(k); for (let i = 0; i < v.length; i++) v[i] = Math.min(v[i], 40); glow.set(v); sc.invalidate(); }, () => {}); }
        const cam = sc.B.cam, t = Math.tan(cam.fov * Math.PI / 360), low = k === 'dent' || k === 'spill' || k === 'wrongcol' || k === 'cor', [W, H1, at, d] = { gchead: [720, low ? 470 : 420, [0, low ? 0 : 60, 0], low ? [.55, -.62, 1] : [.5, .95, .9]], gc: [1500, 1250, [0, 0, 120], [.8, .35, 1.1]], pt: [1150, 1080, [0, 0, 0], [.6, .3, 1]], patient: [700, q.at ? 620 : 1500, q.at ? [q.at[0] * .4, q.at[2] - 1000, 0] : [0, -60, 0], [.45, .12, 1]] }[what], r = Math.max(W / 2 / t / cam.aspect, H1 / 2 / t), l = Math.hypot(...d); sc.look(d.map((v, i) => at[i] + v / l * r), at, jump ? 0 : 650); sc.fresh(); sc.invalidate();
      }
      let spin = 0; function tick(t, dt) { if (App.still.matches) return 0; if (F[K()].tomo && has.has('gc')) { spin = (spin + dt * 24) % 360; sc.B.turn('gc:rot', -spin); return 2; } flaw.children.forEach(m => { if (m.material === RED) m.material.opacity = .42 + .22 * Math.sin(t * 3.2); }); return flaw.children.length ? 1 : 0; }
      // ---------- the morning check ----------
      let U = { integral: 2.4, differential: 1.5 }, ring = null;
      const check = c.live(async (draft, stale) => {
        const k = K(), q = F[k]; if (q.tomo) { const [r] = await Promise.all([c.run('tracer.spect', { phantom: [[0, 0, 2.2, 2.2, 900, 0], [62, 0, 2.2, 2.2, 900, 0]], agent: 'mdp', E: 140.5, y: .89, sf: 0, n: 96, px: 2.4, views: 60, arc: 360, start: 0, time: 25, radius: 150, algo: 'fbp', cut: .12, off: S.good ? 0 : 3.4, seed: 5 })]); if (stale()) return; const top = IL.quantile(r.img, .9995, 3); qc.set({ a: r.img, w: 96, h: 96, mm: 2.4, wc: top / 2, ww: top, key: 'pt', win: false }); qc.caption('Weekly check: two points in SPECT', S.good ? 'points stay points' : 'the axis is 8 mm wrong'); qc.marks([]); ring = r; log(); return; }
        if (q.pet || k === 'ok' && key() === 'block') { const w = 180, H = 180, a = new Float32Array(w * H), g = IL.rng(6), G = IL.gaussian(g); for (let j = 0; j < H; j++) for (let i = 0; i < w; i++) { const s = (i - w / 2) * 2.2, r = 100, L = Math.abs(s) < r ? 2 * Math.sqrt(r * r - s * s) : 0; let v = 14 + L * 1.1 * Math.exp(-L * .0096) * 1.4; if (k === 'block' && R.hitsBlock(Math.PI * j / H, s, [12, 11])) v = 0; a[j * w + i] = IL.poisson(v, g, G); } const b = IL.blur2(a, w, H, .7); qc.set({ a: b, w, h: H, mm: 1, wc: 60, ww: 120, map: 'grey', key: 'sin', win: false }); qc.caption('Daily check: sinogram of the germanium source', S.good || k === 'ok' ? 'all angles filled' : 'one dark band across'); qc.marks([]); U = { integral: k === 'block' && !S.good ? 42 : 2.2, differential: 0 }; log(); c.touch(); return; }
        const a = mapOf(k); if (k === 'spill') for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) { const x = (i - (FW - 1) / 2) * FP, y = (j - (FH - 1) / 2) * FP; a[j * FW + i] += 9000 * Math.exp(-((x - SPOT[0]) ** 2 + (y - SPOT[1]) ** 2) / 2 / 36); } if (k === 'peak') for (let i = 0; i < a.length; i++) a[i] *= .62;
        U = Q.uniformity(a, FW, FH, S.inner); const m = IL.quantile(a, .5, 1), s = IL.blur2(a, FW, FH, .55); qc.set({ a: s, w: FW, h: FH, mm: FP, wc: m * .92, ww: m * .62, map: 'inv', key: 'fl', win: false }); qc.caption('Daily check: even source', `${fmt(a.reduce((p, v) => p + v, 0) / 1e6)} million counts, ${k === 'dent' || k === 'spill' ? 'with' : 'without'} the collimator`); const b = [(FW - 1) / 2, (FH - 1) / 2], e = S.inner; qc.marks([{ line: [[b[0] - b[0] * e, b[1] - b[1] * e], [b[0] + b[0] * e, b[1] - b[1] * e], [b[0] + b[0] * e, b[1] + b[1] * e], [b[0] - b[0] * e, b[1] + b[1] * e]], closed: true, exact: true, thin: true, color: '#3e97ea' }]); log(); c.touch();
      });
      function log() { const k = K(), q = F[k], g = IL.gaussian(IL.rng(11)), base = Array.from({ length: 30 }, (_, i) => 2.5 + .28 * g()), hi = clamp(U.integral, 0, 99), u = q.log && !S.good ? base.map((v, i) => v + (hi - v) * q.log(i + 1)) : base, m = base.slice(0, 10).reduce((s, v) => s + v, 0) / 10, sd = Math.sqrt(base.slice(0, 10).reduce((s, v) => s + (v - m) ** 2, 0) / 9), first = u.findIndex(v => v > LIM), early = u.findIndex(v => v > m + 3 * sd); const top = Math.max(8, Math.min(60, Math.max(...u) * 1.15)); ch.caption('The last 30 mornings', q.pet ? 'spread between the detector blocks, %' : 'integral uniformity, %'); ch.set({ x: { label: 'Morning', min: 1, max: 30, name: 'Morning' }, y: { label: '%', min: 0, max: top }, series: [{ name: 'Uniformity', color: 'var(--c5)', dots: true, width: 1.6, pts: u.map((v, i) => [i + 1, v]) }], marks: [{ y: LIM, text: 'stop', color: 'var(--c4)' }, { y: m + 3 * sd, text: top > 14 ? '' : 'look', color: 'var(--c1)', fade: true }], legend: false }); L = { first: first + 1, early: early + 1 }; } let L = { first: 0, early: 0 };
      // ---------- the patient ----------
      const scan = c.live(async (draft, stale) => {
        if (draft) return; const k = K(), q = F[k], base = key() === 'wrongcol' && k === 'ok' ? 'i131' : null; pic.busy(.3);
        if (F[key()].tomo) { const r = await tomo(c, S.good ? 'ok' : k); if (stale()) return; pic.busy(null); const top = IL.quantile(r.img, .997, 3); pic.set({ a: r.img, w: 96, h: 96, mm: 4, wc: top / 2, ww: top, map: 'inv', key: 'cor' }); pic.caption('SPECT slice through L3', S.good ? 'axis right' : 'axis wrong by 8 mm'); pic.corner('bl', 'R').corner('tr', 'L'); pic.marks([]); c.touch(); return; }
        if (F[key()].pet) { const r = await c.run('tracer.pet', { agent: 'fdg', t: 1, z: 1150, n: 100, px: 4, tof: 0, time: 180, iter: 3, subsets: 12, post: 6, seed: 4, block: k === 'block' ? [12, 11] : undefined }, { pri: 1 }); if (stale()) return; pic.busy(null); pic.set({ a: r.img.map(v => v / r.unit), w: 100, h: 100, mm: 4, wc: 2.2, ww: 4.4, map: 'inv', key: 'pb', unit: 'SUV', dec: 1 }); pic.caption('PET slice through the liver', S.good ? 'all blocks work' : 'one block is silent'); pic.corner('bl', 'R').corner('tr', 'L'); pic.marks([]); c.touch(); return; }
        const kk = base ? 'okI' : k, P = await views(c, kk); if (stale()) return; pic.busy(null); draw(P, kk); c.touch();
      });
      function draw(P, k) {
        const whole = S.view === 'whole', r = plane(P, k, { whole, z: F[key()].z }), { w, h: H2, px, lvl, cw, rows, gap, top, a } = r; pic.set({ a: r.A, w, h: H2, mm: px, wc: lvl * .5, ww: lvl, map: 'inv', key: 'p' + key() + S.view, unit: 'counts' }); pic.caption(a === 'i131' ? 'I-131 whole body, 4 days' : 'Bone scan', whole ? 'front and back at the same time' : 'front above, back below'); pic.corner('bl', whole ? 'R  front  L' : 'L  back  R').corner('tr', whole ? 'L  back  R' : 'R  front  L');
        const mk = []; if (solved() && !S.good) { const pt = (x, z, n) => [(whole ? n * (cw + gap) : 0) + (cw - 1) / 2 + (n ? -x : x) / px, (whole ? 0 : n * (rows + gap)) + (P[0].z1 - z) / px - top]; const T = TUBES[BAD]; if (k === 'tube' || k === 'gain') { if (whole) { const x = (cw - 1) / 2 + T[0] / px; mk.push({ line: [[x - 13, 4], [x - 13, rows - 5]], thin: true, exact: true, dash: true }, { line: [[x + 13, 4], [x + 13, rows - 5]], thin: true, exact: true, dash: true, text: 'stripe', at: [x + 16, rows * .86] }); } else mk.push({ ring: [(cw - 1) / 2 + T[0] / px, (rows - 1) / 2 + T[1] / px, 15, 15], text: 'cold disc' }); } if (F[k].at && k !== 'move') { const [x, , z] = F[k].at, [u, y] = pt(x, z, 0); if (y > 0 && y < (whole ? H2 : rows)) mk.push({ ring: [u, y, 13, 13] }); } if (k === 'free') for (const [x, z] of [[60, 1600], [55, 1180]]) { const [u, y] = pt(x, z, 0); if (y > 0 && y < (whole ? H2 : rows)) mk.push({ ring: [u, y, 12, 12], thin: true }); } if (k === 'spill') mk.push(whole ? { text: 'hot line', at: [(cw - 1) / 2 + SPOT[0] / px + 5, rows * .9] } : { ring: [(cw - 1) / 2 + SPOT[0] / px, (rows - 1) / 2 + SPOT[1] / px, 9, 9], text: 'always here' }); if (k === 'move' && whole) { const [, y] = pt(0, 1540, 0); mk.push({ arrow: [cw - 10, y - 26, (cw - 1) / 2 + 40, y], text: 'step', at: [cw - 26, y - 32] }); } } pic.marks(mk);
      }
      // ---------- words ----------
      const note = h('div.txt', { style: { display: 'grid', gap: '6px', 'line-height': 1.45, 'max-width': '64ch' } }), say = () => { const q = f(), P = (a, b) => h('div', null, h('strong', null, a + ' '), b); if (S.quiz && !S.ans) { note.replaceChildren(P('Hidden case.', 'Look at the scan and at the morning check. Then choose what is wrong.')); return; } const L_ = []; if (S.quiz) { const ok = S.ans === key(); L_.push(P(ok ? 'Right.' : 'No. It is this:', q.n + '.')); } L_.push(P('You see:', q.see), P('Why:', q.why), P('What to do:', q.act)); note.replaceChildren(...L_); };
      const names = KEYS.map(k => [k, F[k].n]);
      c.console(ui.group('What is wrong', ui.select('f', null, names, { when: s => !s.quiz }), ui.select('ans', null, () => [['', 'Choose what is wrong'], ...names], { when: s => !!s.quiz && !s.ans }), ui.row(ui.button('Hidden case', () => { S.ans = ''; S.quiz = S.quiz % order.length + 1; }), ui.button('Stop guessing', () => { const k = key(); S.quiz = 0; S.ans = ''; S.f = k; }, { when: s => !!s.quiz })), ui.seg('view', 'Scan', [['whole', 'Whole body'], ['spot', 'Spot view']], { when: () => !F[key()].tomo && !F[key()].pet }), ui.toggle('good', 'Without the fault', { when: () => solved() })),
        ui.group('What happened!', note), ui.group('Morning check', ui.slider('inner', 'Part of the field that counts', .5, .95, .05, { fmt: v => fmt(100 * v) + ' %' }), ui.read(() => { const q = F[K()]; return q.tomo ? [['Axis off by', S.good ? '0 mm' : '8 mm', S.good ? 'ok' : 'warn'], ['Limit', 'half a pixel, about 2 mm']] : [[q.pet ? 'Spread of the blocks' : 'Integral uniformity', fmt(U.integral, 1) + ' %', U.integral > LIM ? 'warn' : 'ok'], ...(q.pet ? [] : [['Differential uniformity', fmt(U.differential, 1) + ' %', U.differential > 3.5 ? 'warn' : 'ok']]), ['The check says', U.integral > LIM ? 'do not scan' : 'the camera is fine', U.integral > LIM ? 'warn' : 'ok'], ...(L.early && solved() ? [['Could have been seen', L.early < L.first ? `${L.first - L.early} mornings earlier` : 'not earlier']] : [])]; }), ui.read(() => won.size ? [['Hidden cases solved', won.size + ' of ' + order.length]] : [])));
      return {
        update(d) {
          if (d.has('ans') && S.quiz && S.ans === key()) won.add(key()); if (sc.hint) { const q = F[K()]; sc.hint.textContent = !solved() ? 'The place of the fault is shown after your answer' : S.good ? 'Without the fault' : q.m ? q.n : 'The camera is fine: ' + q.n.toLowerCase(); sc.hint.classList.remove('gone'); }
          say(); room(); if (d.first || ['f', 'good', 'quiz', 'inner', 'ans'].some(k => d.has(k))) check(); if (d.first || ['f', 'good', 'quiz', 'view', 'ans'].some(k => d.has(k))) scan();
        },
        values: () => ({ u: U.integral, won: won.size, lim: LIM + ' %', uni: fmt(U.integral, 1) + ' %', warn: L.early, bad: L.first }),
      };
    },
  });
  const R_ = String.raw;
  App.text.nmfaults = {
    read: R_`
## Patient or machine? Four questions
1. **Is it in both views?** The two heads are two cameras. A fault of one head shows in one view.
2. **Does it move with the patient or with the camera?** Turn the patient a little and take another picture. What stays at the same place of the frame belongs to the camera.
3. **Does it have a shape that nature does not draw?** [[A disc as wide as a tube|f=tube;view=spot]], [[a straight edge|f=metal;view=spot]], [[a six-pointed star|f=wrongcol;view=whole]], [[a line from head to foot|f=spill;view=whole]].
4. **What did the morning check show?** If the flood is even, look at [[the patient|f=urine;view=whole]], [[the injection|f=arm;view=whole]] and [[the drug|f=free;view=whole]].

! A cold spot in one view only is a fault of the camera or something in front of the patient until proven otherwise.

## Machine
| You see | Think of |
| [[Cold disc, pale stripe in the whole-body scan\|f=tube;view=whole]] | Dead photomultiplier |
| [[Soft pale patch\|f=gain;view=spot]] | Tube has drifted |
| [[Pattern of all tubes\|f=peak;view=spot]] | Energy window off the peak |
| [[Line with bright edges\|f=crack;view=spot]] | Cracked crystal |
| [[Many small spots\|f=damp;view=spot]] | Water in the crystal |
| [[Small cold spot, gone without collimator\|f=dent;view=spot]] | Dented collimator |
| [[Points become blurs or small rings, only in SPECT\|f=cor]] | Centre of rotation |
| Large rings around the axis, only in SPECT | Uneven field, or an old correction map |
| [[Streaks in PET, dark band in the sinogram\|f=block]] | Dead detector block |

## Patient and drug
| You see | Think of |
| [[Too much soft tissue\|f=early;view=whole]] | Too early, or weak kidneys |
| [[Hot elbow, hot node in the armpit\|f=arm;view=whole]] | Dose beside the vein |
| [[Thyroid, salivary glands, stomach\|f=free;view=whole]] | Free pertechnetate |
| [[Hot spot that fits no bone\|f=urine;view=whole]] | Urine on skin or clothes |
| [[Step or double outline\|f=move;view=whole]] | Movement |

## Test yourself
Press **Hidden case** and decide before you look at the 3D view.`,
    physics: R_`
## The flood
Light the whole crystal evenly and take a picture. **Intrinsic:** without collimator, a point source far away. **Extrinsic:** with collimator, a sheet of cobalt-57 on top. Compare both and you know whether the crystal or the collimator is to blame.

$$ \text{integral uniformity} = 100\,\frac{max - min}{max + min} \qquad \text{after a gentle smoothing} $$
= Now | uni
The **differential** value uses the same formula inside any five neighbouring pixels: it finds sharp steps. Values of 2 to 3 % are usual, 5 % is a common limit to stop at.

## Counts first
With $N$ counts in a pixel the noise is $100/\sqrt{N}$ per cent. To see 1 % you need 10,000 counts in each pixel. A daily check takes 3 to 10 million counts in the whole field, a correction map for SPECT 100 million or more.

## Why SPECT is so sensitive
A small fault $\varepsilon$ in one place of the head is smeared into a **ring** when the head walks round. At the distance $r$ from the axis, with the path $P$ through the patient and the pixel $\Delta s$:
$$ \frac{\Delta}{\text{mean}} \approx 0.18 \, \varepsilon \, \frac{P}{\sqrt{r \, \Delta s}} $$
In a cylinder of 20 cm, 5 % too much at 4 cm from the axis make a ring of 13 % (4 mm pixels). Near the axis the ring is smallest and strongest. More views do not help, because the fault is in every one of them, and more counts lower only the noise. That is why uniformity that is good enough for planar pictures may not be for SPECT.

## The stripe
In a whole-body scan the head slides along the patient. A dead tube of 76 mm covers only a fifth of the length of the field, so each point is missing for only a fifth of the time. The stripe is [[pale, not white|f=tube;view=whole]].

## The dark band in PET
A line of response is given by its angle $\varphi$ and its distance $s$ from the centre. All lines that end in one block at the ring angle $\alpha$ obey
$$ s = R \cos(\varphi - \alpha) $$
Near the middle this is a straight diagonal: [[the band in the sinogram|f=block]].`,
    build: R_`
## Uniformity in Python
${'```'}python
import numpy as np
from scipy.ndimage import convolve

K = np.array([[1, 2, 1], [2, 4, 2], [1, 2, 1]]) / 16

def uniformity(flood, share=0.95):
    """NEMA NU 1 style: smooth once, look at the useful field, integral and differential in per cent."""
    s = convolve(flood.astype(float), K, mode="nearest")
    h, w = s.shape
    y, x = int(np.ceil(h * (1 - share) / 2)), int(np.ceil(w * (1 - share) / 2))
    s = s[y:h - y, x:w - x]
    integral = 100 * (s.max() - s.min()) / (s.max() + s.min())
    worst = 0.0
    for a in (s, s.T):
        win = np.lib.stride_tricks.sliding_window_view(a, 5, axis=1)
        hi, lo = win.max(-1), win.min(-1)
        worst = max(worst, (100 * (hi - lo) / (hi + lo)).max())
    return integral, worst
${'```'}
Pixels at the edge with less than 75 % of the mean count must be left out first. Bring the matrix to about 6.4 mm pixels.

## A control chart finds drift before the limit does
${'```'}python
def alarms(values, learn=20, stop=5.0):
    """Shewhart limits from the first days, plus the rule 'seven in a row above the mean'."""
    v = np.asarray(values, float)
    m, sd = v[:learn].mean(), v[:learn].std(ddof=1)
    run = np.convolve(v > m, np.ones(7), "full")[: len(v)] == 7
    return {"stop": np.flatnonzero(v > stop), "look": np.flatnonzero(v > m + 3 * sd), "trend": np.flatnonzero(run)}
${'```'}
Choose [[the drifting tube|f=gain]] and see how many mornings earlier the chart would have told you.

## Make it run by itself
- The camera can send its flood as a DICOM *NM* image. A small receiver takes it, calculates both values, stores them with camera, head, nuclide and date, and writes to the physicist when a rule breaks.
- Useful tags: (0018,1000) device serial number, (0054,0220) view code, (0018,0070) counts accumulated, (0054,0013) energy window range.
- IAEA has a free plug-in set for ImageJ with test pictures for nuclear medicine checks. Good for testing your own code.
- A network that finds faults in floods is easy to train: simulate faults as this lab does. The hard part is the rare fault that nobody simulated. Keep the simple limits next to it.

## How often
| Check | How often |
| Energy peak, background, flood | Every working day |
| Look at collimators for damage | Every change |
| Centre of rotation, resolution and lines with a bar phantom | Weekly to monthly |
| Sensitivity, SPECT phantom, correction maps with many counts | Monthly to every 3 months |
| PET: germanium source or built-in check | Daily |
| PET: calibration of the SUV with a phantom of known activity, clocks | Every 3 months and after service |

Your physicist sets the exact plan. Limits for all machines: [[equipment testing|@testing]].`,
    try: [['See how a dead tube looks in a whole-body scan: a stripe', S => S.f === 'tube' && S.view === 'whole' && !S.quiz], ['Find a fault that the daily flood cannot show', (S, v) => !S.quiz && S.f === 'cor'], ['Look at the drifting tube and read how early the chart warns', S => S.f === 'gain' && !S.quiz], ['Compare a damaged picture with the same picture without the fault', S => S.good && S.f !== 'ok'], ['Solve three hidden cases', (S, v) => v.won >= 3]],
  };
})();
