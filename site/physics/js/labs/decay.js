// Radioactive decay as chance: a crowd of atoms, two clocks in a patient, counting noise, and the background we live in.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen } = App, { nuc: N, NUC, V, clamp, lerp, TAU } = IL, INK = '#dce8f3', DIM = 'rgba(220,232,243,.66)', WAX = '#ffe14d', HOT = '#ff9a3c';
  const hrs = h => { if (!isFinite(h)) return 'never'; const a = Math.abs(h); return a < 1 / 60 ? sig(h * 3600, 2) + ' s' : a < 2 ? sig(h * 60, 3) + ' min' : a < 48 ? sig(h, 3) + ' h' : a < 24 * 730 ? sig(h / 24, 3) + ' days' : sig(h / 24 / 365.25, 3) + ' years'; }, half = n => NUC[n].T / 3600;
  // where a tracer sits and how fast the body gets rid of it (hours; typical values)
  const BODY = { thy: ['Iodine in the thyroid', 'I-131', 1920, 'I-131, I-123', [0, -22, 1462], 26], kid: ['DMSA in the kidneys', 'Tc-99m', 1e5, 'Tc-99m', null, 0], bone: ['Bone scan, the bones', 'Tc-99m', 1e5, 'Tc-99m', null, 0], lung: ['Krypton in the lungs', 'Kr-81m', 1 / 120, 'Kr-81m', null, 0], brain: ['FDG in the brain', 'F-18', 1e5, 'F-18', null, 0], bile: ['HIDA in the liver', 'Tc-99m', .33, 'Tc-99m', null, 0] }, PART = { kid: 'kidney', bone: 'bone', lung: 'lung', brain: 'brain', bile: 'liver' };
  // UKHSA, June 2025: average doses in mSv a year; radon in Cornwall and single exposures from the same agency
  const PLACE = { uk: ['UK average', 1.2], corn: ['Cornwall', 6.9], low: ['Little radon', .3] }, SRC = [['radon', 'Radon, home and work', '#9880ee'], ['ground', 'Ground, walls', '#d8861c'], ['food', 'Food, own body', '#1fa08f'], ['sky', 'Sky', '#3e97ea'], ['med', 'Scans', '#dd5c86']], SCAN = { cxr: ['Chest film', .014], head: ['CT head', 1.4], bone: ['Bone scan', 2.9], pet: ['FDG PET', 4.7], chest: ['CT chest', 6.6], spine: ['CT spine', 10] };
  const DISC = [[-28, -22, 8, .5], [4, -22, 4, .5], [30, -22, 1.8, .5], [-28, 18, 10, .1], [4, 18, 6, .1], [30, 18, 3, .1]];
  App.station({
    id: 'decay', title: 'Random, yet on time', nav: 'Half-life and chance', find: 'radioactive decay half-life activity becquerel curie decay constant effective half-life biological half-life cumulated activity mean life Poisson counting statistics noise square root background radiation radon cosmic natural dose UK',
    lede: 'No atom knows when its turn comes. Yet a crowd of them keeps time so well that a whole department runs by it.',
    state: { mode: 'crowd', iso: 'Tc-99m', t: 0, play: false, org: 'thy', tb: 1920, at: 0, n: 60, bg: 0, place: 'uk', fly: 2, scans: [], big: false },
    build(c) {
      const { S, ui } = c, is = m => S.mode === m; let rnd = IL.rng(4); const G = IL.gaussian(IL.rng(8)), M = 400;
      const sc = c.scene('a', { eye: [118, -262, 116], at: [0, 0, 6], min: 90, max: 6000, fov: 34, tick, hint: 'Click an atom to follow it' }), ch = c.chart('b', { cap: 'Atoms left', onPick(x) { if (is('crowd')) { S.play = false; S.t = clamp(Math.round(x * 100) / 100, 0, 6); } else if (is('body')) S.at = clamp(x / span(), 0, 1); } }), film = c.film('b', { cap: 'Six spots, warmer than the rest', window: false }), bar = c.graphic('c', { cap: 'Every line is one decay', paint: paintBar }), tank = c.graphic('c', { cap: 'Two ways out', paint: paintTank }), hist = c.chart('c', { cap: 'Counts in one pixel' });
      c.layout('"a b" 1.15fr "a c" 1fr / minmax(0,1fr) minmax(0,1.05fr)');

      // ---------- a vial with 400 atoms ----------
      const vial = Sh.group(), ballG = new T3.SphereGeometry(1, 16, 11), lin = (r, g, b) => new T3.Color(r ** 2.2, g ** 2.2, b ** 2.2), ON = lin(1, .47, .1), OFF = lin(.24, .33, .44), FL = lin(1, .97, .7), atoms = new T3.InstancedMesh(ballG, new T3.MeshStandardMaterial({ color: '#ffffff', roughness: .4 }), M), O3 = new T3.Object3D(); atoms.setColorAt(0, ON); atoms.frustumCulled = false; vial.add(atoms); sc.add(vial);
      const spot = []; (() => { const r = IL.rng(31); let guard = 0; while (spot.length < M && guard++ < 2e5) { const a = r() * TAU, q = 44 * Math.sqrt(r()), p = [q * Math.cos(a), q * Math.sin(a), -58 + 96 * r()]; if (spot.every(s => (s[0] - p[0]) ** 2 + (s[1] - p[1]) ** 2 + (s[2] - p[2]) ** 2 > 74 - guard / 4000)) spot.push(p); } while (spot.length < M) spot.push([0, 0, 0]); })();
      const glass = new T3.Mesh(new T3.LatheGeometry([[0, -66], [50, -66], [53, -63], [53, 58], [40, 72], [28, 78], [28, 92], [32, 94], [32, 98], [26, 98]].map(p => new T3.Vector2(...p)), 64), App.ghost('#bfe0ff', { base: .05, rim: .5, pow: 2.6 })); glass.geometry.rotateX(Math.PI / 2); glass.renderOrder = 8; vial.add(glass); const water = Sh.tube(0, 50, 104, App.ghost('#5fb2ff', { base: .05, rim: .12 }), [0, 0, -8]); water.renderOrder = 7; vial.add(water); const cap = Sh.tube(0, 31, 13, new T3.MeshStandardMaterial({ color: '#9fb1c2', metalness: .7, roughness: .35 }), [0, 0, 104]); vial.add(cap);
      const ring = new T3.Mesh(new T3.TorusGeometry(7, .9, 10, 40), new T3.MeshBasicMaterial({ color: WAX, toneMapped: false })); ring.visible = false; ring.renderOrder = 12; vial.add(ring); const st = App.streaks(240); sc.add(st.obj);
      let life = [], order = [], who = -1; const flash = new Map();
      function seed() { life = Float32Array.from({ length: M }, () => -Math.log(1 - rnd()) / Math.LN2); order = Array.from(life.keys()).sort((a, b) => life[a] - life[b]); who = -1; flash.clear(); draw3(); }
      const alive = t => { let a = 0, b = M; while (a < b) { const m = a + b >> 1; if (life[order[m]] > t) b = m; else a = m + 1; } return M - a; };
      function draw3() { const col = new T3.Color(); for (let i = 0; i < M; i++) { const p = spot[i], on = life[i] > S.t, f = flash.get(i) || 0; O3.position.set(...p); O3.scale.setScalar(3.1 * (on ? 1 : .8) * (1 + f * .9)); O3.updateMatrix(); atoms.setMatrixAt(i, O3.matrix); col.copy(on ? ON : OFF); if (f) col.lerp(FL, f); atoms.setColorAt(i, col); } atoms.instanceMatrix.needsUpdate = atoms.instanceColor.needsUpdate = true; ring.visible = is('crowd') && who >= 0; if (ring.visible) { ring.position.set(...spot[who]); } sc.invalidate(); }
      function go(t0, t1) { let k = 0; for (const i of order) { if (life[i] <= t0) continue; if (life[i] > t1) break; flash.set(i, 1); if (k++ < 26) { const a = rnd() * TAU, z = rnd() * 2 - 1, q = Math.sqrt(1 - z * z), d = [q * Math.cos(a), q * Math.sin(a), z]; st.add(spot[i], V.mad(spot[i], d, 340), [1, .85, .35], { v: 620, tail: 46 }); } } }
      sc.grab = e => { if (!is('crowd')) return null; const p = sc.local(e), v = new T3.Vector3(); let b = -1, m = 13; for (let i = 0; i < M; i++) { v.set(...spot[i]).project(sc.cam); const d = Math.hypot((v.x + 1) / 2 * sc.w - p[0], (1 - v.y) / 2 * sc.h - p[1]) + v.z * 4; if (d < m) { m = d; b = i; } } if (b < 0) return null; who = b; draw3(); bar.redraw(); c.touch(); return { move() {} }; };

      // ---------- the patient with a glowing organ ----------
      let man = null, manOf = ''; const body = Sh.group(); sc.add(body); const wrap = g => ({ add: o => { g.add(o); return o; }, get gone() { return sc.gone; }, set dirty(v) { sc.invalidate(); } });
      const gland = Sh.group(Sh.ball(1, App.ghost('#ffb040', { base: .5, rim: .7, glow: 1.2 }), [-15, -22, 1462], [9, 9, 21]), Sh.ball(1, App.ghost('#ffb040', { base: .5, rim: .7, glow: 1.2 }), [15, -22, 1462], [9, 9, 21]), Sh.ball(1, App.ghost('#ffb040', { base: .5, rim: .7, glow: 1.2 }), [0, -25, 1455], [11, 6, 7])); body.add(gland); const halo = new T3.Sprite(new T3.SpriteMaterial({ map: soft(), color: '#ffa030', transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: T3.AdditiveBlending, toneMapped: false })); halo.renderOrder = 14; body.add(halo);
      function soft() { const cv = document.createElement('canvas'); cv.width = cv.height = 96; const g = cv.getContext('2d'), k = g.createRadialGradient(48, 48, 2, 48, 48, 48); k.addColorStop(0, 'rgba(255,255,255,.95)'); k.addColorStop(.35, 'rgba(255,255,255,.35)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 96, 96); return new T3.CanvasTexture(cv); }
      const CEN = { thy: [0, -22, 1462, 170], kid: [0, 36, 1108, 330], bone: [0, 40, 1180, 620], lung: [0, 0, 1310, 430], brain: [0, 0, 1665, 270], bile: [-54, -16, 1173, 330] };
      function dress() { const key = is('back') ? 'back' : S.org, p = PART[S.org]; if (manOf === key || !is('body') && !is('back')) return; manOf = key; if (man) { body.remove(man); } const organs = is('back') ? ['bone', 'lung'] : S.org === 'thy' ? ['bone', 'airway'] : p === 'bone' ? ['bone'] : ['bone', p], look = p && !is('back') ? { [p]: { base: .5, rim: .8, glow: 1 } } : {}; if (S.org === 'brain' && is('body')) organs.splice(0, 1); man = App.patient3d(wrap(body), { pose: is('back') || S.org === 'thy' ? 'down' : 'up', organs, region: S.org === 'brain' && is('body') ? 'head' : 'all', s: 4, look }); const m = man; m.ready.then(() => { if (m !== man || !c.alive) return; const o = !is('back') && p && m.parts[p]; if (o) o.material.uniforms.color.value.set('#ff9a2e'); shine(); }); }
      function shine() { const f = is('body') ? part(S.at) : 0, p = PART[S.org], o = man && man.parts[p]; gland.visible = is('body') && S.org === 'thy'; if (o && is('body')) { o.material.uniforms.base.value = .04 + .62 * f; o.material.uniforms.rim.value = .25 + .65 * f; o.material.uniforms.glow.value = .3 + 1.1 * f; } gland.children.forEach(g => { g.material.uniforms.base.value = .06 + .8 * f; g.material.uniforms.glow.value = .3 + 1.2 * f; }); const q = CEN[S.org]; halo.visible = is('body'); halo.position.set(q[0], q[1], q[2]); halo.scale.setScalar(q[3]); halo.material.opacity = .75 * f; sc.invalidate(); }
      const Tp = () => half(BODY[S.org][1] === 'I-131' ? thyIso() : BODY[S.org][1]), thyIso = () => S.iso === 'I-123' ? 'I-123' : 'I-131', Te = () => N.effT(Tp(), S.tb), span = () => 4 * Math.min(Tp(), S.tb * 3), part = u => N.left(u * span(), Te());

      // ---------- the background ----------
      const ground = Sh.tube(0, 900, 10, new T3.MeshBasicMaterial({ color: '#1c3044', toneMapped: false }), [0, 0, -6]); body.add(ground); const tagsB = SRC.map(([k, t], i) => { const at = [[470, 0, 1340], [-560, 0, 60], [-440, 0, 1010], [-380, 0, 1990], [470, -200, 1010]][i], g = sc.tag(t, () => is('back') ? at : null, {}); g.k = k; return g; });
      const dose = () => { const m = S.scans.reduce((a, k) => a + SCAN[k][1], 0); return { radon: PLACE[S.place][1], ground: .36, food: .27, sky: .34 + .08 * S.fly, med: m }; }, total = () => Object.values(dose()).reduce((a, b) => a + b, 0);
      function rain(dt) { const D = dose(), tot = total(), rate = clamp(tot * 13, 8, 130); due += dt * rate; const hex = k => { const q = new T3.Color(SRC.find(s => s[0] === k)[2]); return [q.r * 1.25, q.g * 1.25, q.b * 1.25]; }; while (due > 1) { due--; let s = rnd() * tot, k = 'radon'; for (const q in D) { if ((s -= D[q]) <= 0) { k = q; break; } } const x = (rnd() - .5) * 260, y = (rnd() - .5) * 130, z = 100 + rnd() * 1550; if (k === 'sky') st.add([x + (rnd() - .5) * 700, y + (rnd() - .5) * 500, 2350], [x, y, z], hex(k), { v: 2600, tail: 260 }); else if (k === 'ground') { const a = rnd() * TAU; st.add([Math.cos(a) * 780 * rnd(), Math.sin(a) * 780 * rnd(), 0], [x, y, z * .7], hex(k), { v: 2000, tail: 170 }); } else if (k === 'med') st.add([x + 30, -1250, z * .3 + 900], [x, y + 300, z * .3 + 900], hex(k), { v: 2600, tail: 260 }); else if (k === 'radon') { const side = rnd() < .5 ? -1 : 1, p = [side * (40 + rnd() * 60), (rnd() - .5) * 90, 1210 + rnd() * 190], a = rnd() * TAU, e = rnd() * 2 - 1, q = Math.sqrt(1 - e * e); st.add(p, V.mad(p, [q * Math.cos(a), q * Math.sin(a), e], 80), hex(k), { v: 420, tail: 60 }); } else { const a = rnd() * TAU, e = rnd() * 2 - 1, q = Math.sqrt(1 - e * e), p = [x * .5, y * .5, z]; st.add(p, V.mad(p, [q * Math.cos(a), q * Math.sin(a), e], 520), hex(k), { v: 1300, tail: 130 }); } } }

      // ---------- counting ----------
      const P = 96; let pic = null; function expose() {
        const a = new Float32Array(P * P), truth = new Float32Array(P * P), n = S.n, b = n * S.bg; for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) { let m = n; for (const [x, y, r, k] of DISC) { const d = Math.hypot(i - P / 2 - x * .92, j - P / 2 - y * .92); m += n * k * clamp(r + .5 - d, 0, 1); } truth[j * P + i] = m + b; } for (let i = 0; i < a.length; i++) a[i] = IL.poisson(truth[i], rnd, G); const flat = []; for (let j = 3; j < P - 3; j++) for (let i = 3; i < P - 3; i++) if (DISC.every(([x, y, r]) => Math.hypot(i - P / 2 - x * .92, j - P / 2 - y * .92) > r + 1.5)) flat.push(a[j * P + i]); const st_ = IL.stats(flat); pic = { a, flat, mean: st_.mean, sd: st_.sd };
        const m = n + b; film.set({ a, w: P, h: P, mm: 4, wc: m + n * .16, ww: Math.max(4, n * 1.1 + 3 * Math.sqrt(m)), key: 'cnt', win: false, sharp: true, map: 'inv', unit: 'counts' }); film.caption('Six spots, warmer than the rest', `${fmt(S.n)} counts for each pixel${S.bg ? ', and background' : ''}`); film.marks(DISC.map(([x, y, r, k]) => ({ text: seen(r, k) ? 'seen' : '', at: [P / 2 + x * .92, P / 2 + y * .92 + r + 5], color: '#8fd8a2' })).filter(q => q.text));
      }
      const snr = (r, k) => S.n * k * Math.sqrt(Math.PI * r * r) / Math.sqrt(S.n * (1 + S.bg)), seen = (r, k) => snr(r, k) > 5, found = () => DISC.filter(q => seen(q[2], q[3])).length;

      // ---------- charts and graphics ----------
      function charts() {
        const m = S.mode, vis = (v, on) => { v.el.style.display = on ? '' : 'none'; }; vis(ch, m !== 'count'); vis(film, m === 'count'); vis(bar, m === 'crowd'); vis(tank, m === 'body'); vis(hist, m === 'count' || m === 'back');
        if (m === 'crowd') { const T = half(S.iso), pts = [[0, M]]; let k = M; for (const i of order) { if (life[i] > S.t) break; pts.push([life[i], k], [life[i], --k]); } pts.push([S.t, k]); const law = Array.from({ length: 121 }, (_, i) => [i / 20, M * .5 ** (i / 20)]); ch.caption('Atoms left', 'click or drag along the curve'); ch.set({ x: { label: 'Time (half-lives)', min: 0, max: 6, name: 'Time' }, y: { label: 'atoms', min: 0, max: M * 1.04 }, series: [{ name: 'The law', color: 'var(--c0)', dash: true, pts: law }, { name: 'These 400', color: 'var(--c1)', width: 2.2, pts }], marks: [{ x: S.t, text: hrs(S.t * T) }] }); bar.redraw(); }
        if (m === 'body') { const X = span(), u = X > 72 ? [24, 'days'] : X > 3 ? [1, 'h'] : X > .05 ? [1 / 60, 'min'] : [1 / 3600, 's'], f = T => Array.from({ length: 81 }, (_, i) => [i / 80 * X / u[0], 100 * N.left(i / 80 * X, T)]); ch.caption('Activity in the organ', 'the filled area is the number of decays'); ch.set({ x: { label: `Time after uptake (${u[1]})`, min: 0, max: X / u[0], name: 'Time' }, y: { label: '% of the start', min: 0, max: 104 }, series: [{ name: 'Decay alone', color: 'var(--c0)', dash: true, pts: f(Tp()) }, { name: 'Body alone', color: 'var(--c2)', dash: true, pts: f(S.tb) }, { name: 'Both', color: 'var(--c1)', width: 2.4, area: .22, pts: f(Te()) }], marks: [{ x: S.at * X / u[0], text: fmt(100 * part(S.at)) + ' %' }] }); tank.redraw(); }
        if (m === 'count' && pic) { const mu = S.n * (1 + S.bg), sd = Math.sqrt(mu), lo = Math.max(0, Math.floor(mu - 4.2 * sd)), hi = Math.ceil(mu + 4.2 * sd), w = Math.max(1, Math.round((hi - lo) / 34)), H = new Map(); for (const v of pic.flat) { const b = Math.floor((v - lo) / w); H.set(b, (H.get(b) || 0) + 1); } const pts = [...H].filter(q => q[0] >= 0).map(([b, n]) => [lo + (b + .5) * w - .5, 100 * n / pic.flat.length / w]).sort((a, b) => a[0] - b[0]), ln = v => { let s = 0; for (let i = 2; i <= v; i++) s += Math.log(i); return s; }, law = []; for (let v = lo; v <= hi; v += Math.max(1, Math.round((hi - lo) / 70))) law.push([v, 100 * (mu < 160 ? Math.exp(v * Math.log(mu) - mu - ln(v)) : Math.exp(-((v - mu) ** 2) / 2 / mu) / Math.sqrt(TAU * mu))]); hist.caption('Counts in one pixel', 'where the picture should be even'); hist.set({ x: { label: 'Counts', min: lo - 1, max: hi + 1, name: 'Counts' }, y: { label: '% of pixels', min: 0, max: 48 / Math.sqrt(mu) }, series: [{ name: 'Counted', color: 'var(--c1)', bars: true, pts }, { name: 'Poisson', color: 'var(--wax)', pts: law }], marks: [{ x: mu, dash: false }, { x: mu - sd, x2: mu + sd, color: 'var(--c0)', fade: .2, text: 'two thirds of the pixels' }], points: [], hover: false }); }
        if (m === 'back') { const D = dose(), L = SRC.map(([k, t, col], i) => ({ name: t, color: col, bars: true, barWidth: .68, pts: [[i + 1, D[k]]] })), top = Math.max(...Object.values(D)); ch.caption('Your year', 'effective dose in mSv'); ch.set({ x: { label: '', min: .4, max: 5.6, ticks: SRC.map((s, i) => [i + 1, ['Radon', 'Ground', 'Food', 'Sky', 'Scans'][i]]) }, y: { label: 'mSv', min: 0, max: top * 1.16 }, series: L, marks: [], points: SRC.map(([k], i) => ({ x: i + 1, y: D[k], text: sig(D[k], 2), bare: true, color: 'var(--ink)' })), legend: false, hover: false }); const tot = total(), B = [['UK average', 2.6], ['You', tot], ['Cornwall', 8.3], ['Staff limit', 20]]; hist.caption('Compared', 'mSv in a year'); hist.set({ x: { label: '', min: .4, max: 4.6, ticks: B.map((b, i) => [i + 1, b[0]]) }, y: { label: 'mSv', min: 0, max: Math.max(23, tot * 1.15) }, series: B.map((b, i) => ({ name: b[0], color: i === 1 ? 'var(--wax)' : 'var(--c0)', bars: true, barWidth: .62, pts: [[i + 1, b[1]]] })), points: B.map((b, i) => ({ x: i + 1, y: b[1], text: sig(b[1], 2), bare: true, color: 'var(--ink)' })), marks: [], legend: false, hover: false }); }
      }
      function paintBar(g, w, h) {
        const x0 = 14, x1 = w - 14, y0 = 40, y1 = Math.max(74, h * .48), X = t => x0 + t / 6 * (x1 - x0); g.fillStyle = 'rgba(8,17,29,.65)'; g.fillRect(x0, y0, x1 - x0, y1 - y0); for (const i of order) { const t = life[i]; if (t > S.t || t > 6) break; g.strokeStyle = i === who ? WAX : 'rgba(255,154,60,.72)'; g.lineWidth = i === who ? 3 : 1; g.beginPath(); g.moveTo(X(t), y0); g.lineTo(X(t), y1); g.stroke(); } pen.line(g, [[X(S.t), y0 - 3], [X(S.t), y1 + 3]], { color: WAX, width: 1.6 }); for (let k = 0; k <= 6; k++) pen.text(g, String(k), X(k), y1 + 11, { size: 11, align: 'center', color: DIM });
        const T = half(S.iso), y = y1 + 36; if (who < 0) { pen.text(g, 'Click an atom in the vial to follow it.', x0, y, { size: 13, color: INK }); return; } if (life[who] > S.t) { pen.text(g, `It has lived ${sig(S.t, 2)} half-lives (${hrs(S.t * T)}).`, x0, y, { size: 13, color: INK }); pen.text(g, `Chance to decay in the next ${hrs(T)}: 50 %`, x0, y + 22, { size: 15, bold: true, color: WAX }); pen.text(g, 'It was the same when it was new.', x0, y + 43, { size: 12.5, color: DIM }); } else { pen.text(g, `Decayed after ${hrs(life[who] * T)}, or ${sig(life[who], 2)} half-lives.`, x0, y, { size: 13, color: INK }); pen.text(g, 'Nothing in it changed before that.', x0, y + 21, { size: 12.5, color: DIM }); }
      }
      function paintTank(g, w, h) {
        const f = part(S.at), x = w * .5, W = Math.min(118, w * .36), top = 44, bot = h * .62, lev = lerp(bot - 3, top + 6, f), lp = 1 / Tp(), lb = 1 / S.tb, s = lp + lb, wide = q => 3 + 23 * q / s; g.fillStyle = 'rgba(255,154,60,.75)'; g.fillRect(x - W / 2, lev, W, bot - lev); pen.line(g, [[x - W / 2, top], [x - W / 2, bot], [x + W / 2, bot], [x + W / 2, top]], { color: INK, width: 2 }); pen.text(g, fmt(100 * f) + ' %', x, (top + bot) / 2, { size: 17, bold: true, align: 'center', color: '#ffffff', halo: '#122138' });
        [[-1, lp, 'Decay', Tp(), '#5fa8f0'], [1, lb, 'Body', S.tb, '#35c4ae']].forEach(([d, q, t, T, col]) => { const px = x + d * W * .3, b = wide(q); g.fillStyle = 'rgba(220,232,243,.22)'; g.fillRect(px - b / 2 - 2, bot, b + 4, 12); g.fillStyle = col; g.globalAlpha = .35 + .6 * Math.sqrt(f); g.fillRect(px - b / 2, bot, b, 10 + 34 * Math.sqrt(f)); g.globalAlpha = 1; pen.text(g, t, x + d * (W * .3 + 24), bot + 16, { size: 12.5, bold: true, color: col, align: d < 0 ? 'right' : 'left' }); pen.text(g, T > 5e4 && d > 0 ? 'stays' : 'half in ' + hrs(T), x + d * (W * .3 + 24), bot + 32, { size: 12, color: INK, align: d < 0 ? 'right' : 'left' }); }); pen.text(g, `Together: half in ${hrs(Te())}`, x, h - 13, { size: 13.5, bold: true, align: 'center', color: WAX });
      }

      let due = 0, wasMode = ''; function place(first) {
        if (wasMode === S.mode) return; wasMode = S.mode; const man_ = is('body') || is('back'); vial.visible = !man_; body.visible = man_; ground.visible = is('back'); st.clear(); const t = first ? 0 : 500; if (is('crowd') || is('count')) sc.look([118, -262, 116], [0, 0, 14], t); else if (is('body')) aimBody(t); else sc.look([1250, -2900, 1500], [0, 0, 990], t); const tip = sc.el.querySelector('.hint'); if (tip) tip.style.display = is('crowd') ? '' : 'none';
      }
      function aimBody(t) { const q = CEN[S.org], d = clamp(q[3] * 3.4, 900, 2600); sc.look([q[0] * .4 + d * .42 * (S.org === 'kid' ? .7 : 1), S.org === 'kid' ? d * .95 : -d * .95, q[2] + d * .18], [0, 0, q[2] - q[3] * .12], t); }
      function tick(t, dt) {
        const still = App.still.matches; let move = false; if (is('crowd')) { if (flash.size) { for (const [i, f] of flash) { const n = f - dt * 3; if (n <= 0 || still) flash.delete(i); else flash.set(i, n); } draw3(); move = true; } if (ring.visible) ring.quaternion.copy(sc.cam.quaternion); }
        if (is('count') && !still) { due += dt * clamp(S.n, 4, 60); while (due > 1) { due--; const i = Math.floor(rnd() * M), a = rnd() * TAU, z = rnd() * 2 - 1, q = Math.sqrt(1 - z * z); flash.set(i, 1); st.add(spot[i], V.mad(spot[i], [q * Math.cos(a), q * Math.sin(a), z], 340), [1, .85, .35], { v: 620, tail: 46 }); } for (const [i, f] of flash) { const n = f - dt * 3; if (n <= 0) flash.delete(i); else flash.set(i, n); } draw3(); move = true; }
        if (is('back') && !still) { rain(dt); move = true; } return st.step(still ? 0 : dt) > 0 || move;
      }
      const k_ = m => () => is(m); c.console(
        ui.group('Look at', ui.seg('mode', null, [['crowd', 'A crowd of atoms'], ['body', 'In the patient'], ['count', 'Counting'], ['back', 'Background']])),
        ui.group('Set it', ui.seg('iso', 'Nuclide', [['Tc-99m', 'Tc-99m'], ['F-18', 'F-18'], ['I-131', 'I-131'], ['Rb-82', 'Rb-82'], ['C-14', 'C-14']], { when: k_('crowd') }), ui.slider('t', 'Time', 0, 6, .01, { fmt: v => hrs(v * half(S.iso)), when: k_('crowd') }), ui.select('org', 'Drug and organ', Object.entries(BODY).map(([k, b]) => [k, b[0]]), { when: k_('body') }), ui.seg('iso', 'Iodine', [['I-131', 'I-131'], ['I-123', 'I-123']], { off: true, any: true, when: () => is('body') && S.org === 'thy' }), ui.slider('tb', 'The body removes half in', .005, 1e5, .001, { log: true, fmt: v => v > 5e4 ? 'never' : hrs(v), when: k_('body') }), ui.slider('at', 'Time', 0, 1, .002, { fmt: v => hrs(v * span()), when: k_('body') }), ui.slider('n', 'Counts for each pixel', 1, 10000, 1, { log: true, when: k_('count') }), ui.slider('bg', 'Background', 0, 5, .1, { fmt: v => v ? fmt(v, 1) + ' × signal' : 'none', when: k_('count') }), ui.seg('place', 'You live in', [['low', 'Low radon'], ['uk', 'UK average'], ['corn', 'Cornwall']], { when: k_('back') }), ui.slider('fly', 'Flights over the Atlantic', 0, 60, 1, { when: k_('back') }), ui.seg('scans', 'Scans this year', Object.entries(SCAN).map(([k, s]) => [k, s[0]]), { multi: true, when: k_('back') })),
        ui.group('Do it', ui.row(ui.button('Run the clock', () => { if (S.t >= 6) { S.t = 0; seed(); } S.play = !S.play; }, { go: true, when: () => is('crowd') && !S.play }), ui.button('Stop the clock', () => { S.play = false; }, { go: true, when: () => is('crowd') && S.play }), ui.button('Fresh atoms', () => { seed(); S.play = false; S.t = 0; charts(); }, { when: k_('crowd') }), ui.button('Count again', () => { expose(); charts(); }, { go: true, when: k_('count') })), ui.toggle('play', 'Let time run', { when: k_('body') })),
        ui.group('Numbers', ui.read(() => { if (is('crowd')) { const T = half(S.iso); return [['Half-life', hrs(T)], ['Atoms left', `${alive(S.t)} of ${M}`], ['The law says', sig(M * .5 ** S.t, 3)], ['Activity now', fmt(100 * .5 ** S.t, S.t > 3 ? 1 : 0) + ' % of the start']]; } if (is('body')) return [['Physical half-life', hrs(Tp())], ['Biological', S.tb > 5e4 ? 'stays' : hrs(S.tb)], ['Effective', hrs(Te()), 'ok'], ['Mean stay', hrs(1.443 * Te())], ['Decays from 1 MBq', big(1e6 * 3600 * 1.443 * Te())]]; if (is('count')) return [['Expected scatter, √N', sig(Math.sqrt(S.n * (1 + S.bg)), 3)], ['Measured', pic ? sig(pic.sd, 3) : '…'], ['Relative noise', sig(100 * Math.sqrt(1 + S.bg) / Math.sqrt(S.n), 2) + ' %'], ['Spots you can trust', `${found()} of 6`]]; const t = total(); return [['Your year', sig(t, 3) + ' mSv'], ['From nature', fmt(100 * (t - dose().med - .08 * S.fly) / t) + ' %'], ['Compared with the average', '× ' + fmt(t / 2.6, 1)]]; })));
      const big = v => { const k = Math.floor(Math.log10(v)); return `${sig(v / 10 ** k, 2)} × 10${String(k).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])}`; }; seed();
      return {
        update(d) {
          if (d.has('org') && !d.first) { S.tb = BODY[S.org][2]; S.at = 0; if (S.org === 'thy' && !/^I-/.test(S.iso)) S.iso = 'I-131'; } if (d.has('mode') && !d.first && is('crowd') && S.iso === 'I-123') S.iso = 'I-131'; if (d.has('t') && !S.play && is('crowd')) flash.clear(); place(d.first); if (is('body') && d.has('org') && !d.first) aimBody(500); dress(); if (is('body')) shine(); if (is('crowd')) draw3(); if (is('count') && (d.first || d.has('mode') || d.has('n') || d.has('bg') || !pic)) expose(); charts();
        },
        frame(t, dt) { if (!S.play) return; if (is('crowd')) { const a = S.t, b = Math.min(6, a + dt / 2.6); go(a, b); if (b >= 6) S.play = false; S.t = b; } else if (is('body')) { S.at = S.at + dt / 9 > 1 ? 0 : S.at + dt / 9; } else S.play = false; },
        values: () => ({ left: alive(S.t), run: S.play, who: who >= 0 && life[who] > S.t, te: hrs(Te()), tp: hrs(Tp()), ratio: Te() / Tp(), mean: hrs(1.443 * Te()), cum: big(1e6 * 3600 * 1.443 * Te()), rel: sig(100 * Math.sqrt(1 + S.bg) / Math.sqrt(S.n), 2) + ' %', found: found(), need: fmt(Math.ceil((5 / (.1 * Math.sqrt(Math.PI * 9))) ** 2 * (1 + S.bg))), tot: total(), year: sig(total(), 3) + ' mSv', med: dose().med, lam: sig(Math.LN2 / half(S.iso) / 3600, 3) + ' per second', day: sig(100 * .5 ** (24 / half(S.iso)), 2) + ' %' }),
      };
    },
  });
  const R = String.raw;
  App.text.decay = {
    read: R`
## An atom does not age
[[Run the clock|mode=crowd;iso=Tc-99m;t=0;play=true]] and watch 400 atoms. Each one flashes at a random moment. Click one that is still there. However long it has lived, its chance to decay within the next half-life is 50 %.

Many of them together keep to a law. The {{half-life}} is the time after which half is left:
| Half-lives | 1 | 2 | 3 | 4 | 7 | 10 |
| Left | 50 % | 25 % | 12.5 % | 6 % | 1 % | 0.1 % |
Tc-99m has 6 hours. After a day 6 % is left, after two and a half days 0.1 %. Waste is stored until it is harmless.

{{Activity}} is the number of decays each second. The unit is the {{becquerel}} (Bq). A bone scan needs 600 MBq: 600 million decays each second.

## Two clocks in the patient
The nuclide decays, and the body gets rid of the drug. Both at once are faster than either alone: the {{effective half-life}}.
| Drug and organ | Physical | Biological | Together |
| [[Iodine-131 in the thyroid\|mode=body;org=thy;tb=1920;iso=I-131;at=0.2]] | 8 days | 80 days | 7.3 days |
| [[DMSA in the kidneys\|mode=body;org=kid;tb=100000;at=0.2]] | 6 h | stays | 6 h |
| [[HIDA in the liver\|mode=body;org=bile;tb=0.33;at=0.2]] | 6 h | 20 min | 19 min |
| [[Krypton in the lungs\|mode=body;org=lung;tb=0.00833;at=0.2]] | 13 s | 30 s | 9 s |
The dose depends on the filled area under the curve, not on the peak. So drinking and emptying the bladder lowers the dose.

## Why nuclear medicine is grainy
Decays come at random, so two equal pixels never show the same number. With $N$ counts the scatter is $\sqrt{N}$.
| Counts | 100 | 1,000 | 10,000 |
| Scatter | 10 % | 3 % | 1 % |
[[Few counts|mode=count;n=12]] hide small or pale spots. [[Ten times more|mode=count;n=120]] bring them out. For half the noise you need four times the counts: four times the activity or four times the time.

## You are radioactive too
About 4,000 atoms of potassium-40 decay in you every second. With [[everything around you|mode=back;place=uk;fly=2;scans=]] the average person in the UK gets 2.6 mSv a year. The largest part is {{radon}}, a gas from the ground.
- In [[Cornwall|mode=back;place=corn;fly=0;scans=]] radon alone gives 6.9 mSv a year.
- A flight over the Atlantic gives 0.08 mSv, a chest film 0.014 mSv.
- [[A CT of the chest|mode=back;place=uk;fly=0;scans=chest]] gives 6.6 mSv, two and a half average years.`,
    physics: R`
## The law
$$ A = \lambda N \qquad N(t) = N_0\,e^{-\lambda t} = N_0\,2^{-t/T} \qquad \lambda = \frac{\ln 2}{T} $$
= Decay constant | lam
= Left after a day | day
$\lambda$ is the chance that one atom decays in the next second. It never changes: not with age, heat, pressure or chemistry.

## Both clocks
Chances add, so the inverse half-lives add:
$$ \frac{1}{T_{eff}} = \frac{1}{T_{phys}} + \frac{1}{T_{bio}} $$
= Effective half-life | te
The effective half-life is always shorter than the shorter of the two.

## Number of decays
$$ \tilde{A} = \int_0^\infty A\,dt = 1.44\;T_{eff}\;A_0 $$
= Mean stay of an atom | mean
= Decays from 1 MBq | cum
This {{cumulated activity}} times the energy that stays in an organ, divided by its mass, is the dose: [[more|@dose:]].

## Counting
The chance to count $n$ when $\mu$ is expected:
$$ P(n) = \frac{\mu^n e^{-\mu}}{n!} \qquad \sigma = \sqrt{\mu} $$
= Relative noise now | rel
Noise does not subtract. For a sample with background:
$$ \sigma_{net} = \sqrt{G + B} $$
$G$ is the gross count, $B$ the background in the same time. If you have a fixed time in total, split it by $\sqrt{G/B}$.

## Seeing a spot
A spot with contrast $C$ over $n$ pixels stands out by
$$ SNR = C\,\sqrt{\frac{n N}{1 + b}} $$
($b$ = background compared with the signal). About 5 is needed to trust it. This is {{Rose}}'s rule. It holds for X-rays, CT and nuclear medicine alike.
= Counts a pixel for the smallest pale spot | need`,
    build: R`
## Decay with random numbers
${'```'}python
import numpy as np

rng = np.random.default_rng(1)
T = 6.007                                   # hours, Tc-99m
life = rng.exponential(T / np.log(2), 400)  # the moment at which each atom decays

for t in (0, 6, 12, 18, 24):
    print(f"{t:3} h  {np.sum(life > t):4} left, the law says {400 * 0.5 ** (t / T):5.1f}")

# no memory: those that survived 24 h behave like new ones
old = rng.exponential(T / np.log(2), 2_000_000)
old = old[old > 24] - 24
print(f"half of the survivors are gone after {np.median(old):.2f} h")
assert abs(np.median(old) - T) < 0.1
${'```'}

## A true low-dose picture from a full one
For training a denoising network you need pairs of pictures: much dose and little dose. Do not add Gaussian noise. If every count is kept with a chance of a quarter, the result **is** a Poisson picture with a quarter of the dose. No model needed.
${'```'}python
import numpy as np

rng = np.random.default_rng(2)
full = rng.poisson(200, (256, 256))         # counts, not corrected or scaled values
low = rng.binomial(full, 0.25)              # keep one count in four
print(low.mean(), low.var())                # both near 50, as for real counts
assert abs(low.var() / low.mean() - 1) < 0.03
${'```'}
It only works on raw counts. A finished PET picture has been scaled, corrected and smoothed, and its noise is no longer Poisson.

## Which time does the file mean?
Activities in a PET file are often corrected to one moment. Look at ${'`Decay Correction (0054,1102)`'}: START means the start of the scan, ADMIN the injection, NONE nothing. ${'`Decay Factor (0054,1321)`'} holds what was applied to each slice. If you correct a second time, the SUV comes out 46 % too high after an hour with F-18.

## Clocks
Half of the F-18 is gone after 110 minutes. If the clock of the activity meter is 10 minutes off from the scanner, all SUVs are off by 6 %. Every department should set all clocks from one time server.`,
    try: [['Stop the clock when one eighth of the atoms is left', (S, v) => S.mode === 'crowd' && !v.run && v.left >= 44 && v.left <= 56], ['Click an atom that has survived three half-lives', (S, v) => S.mode === 'crowd' && S.t >= 3 && v.who], ['Make the effective half-life exactly half of the physical one', (S, v) => S.mode === 'body' && Math.abs(v.ratio - .5) < .012], ['Count until all six spots can be trusted', (S, v) => S.mode === 'count' && v.found === 6], ['Build a year with more dose from scans than from nature', (S, v) => S.mode === 'back' && v.med > v.tot / 2]],
  };
})();
