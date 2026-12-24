// What radiation does: tracks through one nucleus, dishes of cells, a patch of skin over a year, ten thousand people.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, shape: Sh, fmt, sig, pen } = App, { dose: DO, V, clamp, lerp, TAU, smoothstep } = IL, INK = '#dce8f3', DIM = 'rgba(220,232,243,.66)', WAX = '#ffe14d', lin = (r, g, b) => new T3.Color((r / 255) ** 2.2, (g / 255) ** 2.2, (b / 255) ** 2.2);
  // LET in keV/um, breaks of both strands per gray, how they are mended [share, half-time h], share of the harm through radicals in water
  const RAD = { x: { t: 'X-rays', L: 2, dsb: 35, fix: [[.76, .4], [.22, 4], [.02, 1e9]], rad: 65, col: [1, .86, .35] }, p: { t: 'Protons', L: 10, dsb: 37, fix: [[.7, .45], [.26, 4.5], [.04, 1e9]], rad: 55, col: [.5, .95, .75] }, a: { t: 'Alpha', L: 100, dsb: 50, fix: [[.38, .6], [.42, 7], [.2, 1e9]], rad: 15, col: [1, .5, .28] } };
  const A = .2, B = .03, D10 = (-A + Math.sqrt(A * A + 4 * B * Math.LN10)) / 2 / B, alphaOf = L => { const d = D10 / DO.rbe(L), b = B * Math.exp(-L / 40); return [(Math.LN10 - b * d * d) / d, b]; }, cell = (D, L, o2) => { const [a, b] = alphaOf(L), d = o2 ? D : D / DO.oer(L); return Math.exp(-a * d - b * d * d); };
  const TUM = [.3, .03], NOR = [.15, .05];
  // effect, dose in Gy, weeks from, weeks to (skin after one exposure; ICRP 118 and Balter 2010)
  const SKIN = [['Early redness', 2, .012, .4], ['Hair gone', 3, 3, 16], ['Main redness', 6, 1.4, 6], ['Fine red vessels', 10, 45, 104], ['Dry peeling', 14, 4, 9], ['Moist peeling', 18, 4, 12], ['Ulcer', 24, 6, 104]], BODY = [['Fewer sperm', .15, 3, 9], ['Low blood counts', .5, .5, 6], ['Cataract', .5, 52, 104], ['Women sterile', 3, 1, 104], ['Half die, no care', 4, 4.3, 8.6], ['Gut fails', 6, .9, 1.3], ['Men sterile', 6, 3, 104], ['Brain fails', 15, .05, .7]];
  const EXAM = [[.005, 'Chest film, CT head'], [.03, 'CT lung arteries'], [.3, 'Lung perfusion scan'], [3, 'Bone scan'], [8, 'CT abdomen'], [25, 'CT pelvis']];
  App.station({
    id: 'cells', title: 'What radiation does', nav: 'From cell to cancer', find: 'radiobiology DNA double-strand break repair LET RBE OER oxygen linear quadratic fractionation alpha beta cell cycle deterministic stochastic tissue reaction threshold erythema epilation cataract cancer risk linear no-threshold latency',
    lede: 'One gray always brings the same energy. What it does depends on how tightly the energy is packed, how fast it comes, and who gets it.',
    state: { mode: 'hit', rad: 'x', D: 1, o2: true, h: 0, play: false, tot: 6, n: 1, hyp: 0, hrs: 0, sk: 6, wk: 3, where: 'skin', mSv: 10, age: 30, sex: 'female', plot: 'models', week: 10, fd: 8 },
    build(c) {
      const { S, ui } = c, is = (...m) => m.includes(S.mode), G0 = {}; let seed = 1, clock = 99, ready = false;
      const sc = c.scene('a', { eye: [70, -225, 70], at: [0, 0, 0], min: 40, max: 900, fov: 34, tick });
      const cb = c.chart('b', { cap: 'Damage', onPick(x) { if (is('kill')) S.tot = clamp(Math.round(x), 2, 60); else if (is('risk')) S.age = clamp(Math.round(x), 0, 80); } }), cc = c.chart('c', { cap: 'Repair', onPick(x) { if (is('hit')) S.h = clamp(x, 0, 24); else if (is('burn')) S.sk = clamp(x, .1, 40); else if (is('risk') && S.plot === 'models') S.mSv = clamp(x, .1, 200); } }), gantt = c.graphic('b', { cap: 'What shows, and when', paint: paintGantt, onPick(x, y, ph, v) { if (ph !== 'hover') { S.play = false; S.wk = wkAt(x, v.w); } }, cursor: 'ew-resize' }), wheel = c.graphic('c', { cap: 'The cell cycle', paint: paintWheel });
      const wide = '"a b" 1.1fr "a c" 1fr / minmax(0,1.08fr) minmax(0,1fr)';

      // ---------- one nucleus: 4 um are 60 units ----------
      const K = 15, R0 = 60; function nucleus() {
        const g = Sh.group(), r = IL.rng(12), pts = [], ball = (q, m) => { const a = r() * TAU, z = 2 * r() - 1, s = Math.sqrt(1 - z * z), u = q * Math.cbrt(r()); return [m[0] + u * s * Math.cos(a), m[1] + u * s * Math.sin(a), m[2] + u * z]; };
        for (let k = 0; k < 23; k++) { const mid = ball(42, [0, 0, 0]), P = [ball(8, mid)]; let d = V.norm([r() - .5, r() - .5, r() - .5]); while (P.length < 58) { const p = P[P.length - 1], back = V.sub(mid, p), far = V.len(back) / 17; d = V.norm(V.add(V.mul(d, .75), V.add(V.mul(V.norm([r() - .5, r() - .5, r() - .5]), .85), V.mul(V.norm(back), far * far * .9)))); let q = V.mad(p, d, 5); if (V.len(q) > 55) q = V.mul(q, 55 / V.len(q)); P.push(q); } const col = new T3.Color().setHSL(.5 + .28 * k / 23, .6, .13 + .07 * r()), w = Sh.wire(P, 1.15, new T3.MeshStandardMaterial({ color: col, roughness: .55 }), false, 210); g.add(w); const cv = new T3.CatmullRomCurve3(P.map(q => new T3.Vector3(...q))); for (let i = 0; i < 150; i++) { const q = cv.getPoint(i / 149); pts.push([q.x, q.y, q.z]); } }
        const env = Sh.ball(R0, App.ghost('#9cc4ff', { base: .03, rim: .55, pow: 2.4 }), [0, 0, 0], [1, 1, 1]); env.renderOrder = 9; g.add(env);
        const geo = new T3.BufferGeometry(), mat = new T3.ShaderMaterial({ transparent: true, depthWrite: false, blending: T3.AdditiveBlending, uniforms: { uT: { value: 99 }, uC: { value: new T3.Color(1, .86, .35) }, uK: { value: 420 }, uS: { value: 3 }, uA: { value: 1 } }, vertexShader: 'attribute float aT; varying float vF; varying float vV; uniform float uT; uniform float uK; uniform float uS; void main(){ float a = uT - aT; vV = step(0., a); vF = exp(-max(a,0.)*4.5); vec4 p = modelViewMatrix*vec4(position,1.); gl_PointSize = vV*(uS + 5.5*vF)*uK/-p.z; gl_Position = projectionMatrix*p; }', fragmentShader: 'varying float vF; varying float vV; uniform vec3 uC; uniform float uA; void main(){ if (vV < .5) discard; float r = length(gl_PointCoord-.5)*2.; float s = pow(max(0.,1.-r),1.7); gl_FragColor = vec4(mix(uC, vec3(1.), vF*.7), s*(.85+.4*vF)*uA); }' }), dots = new T3.Points(geo, mat); dots.frustumCulled = false; dots.renderOrder = 11; g.add(dots);
        const br = new T3.InstancedMesh(new T3.SphereGeometry(1, 12, 9), new T3.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 420); br.setColorAt(0, new T3.Color(1, 0, 0)); br.count = 0; br.frustumCulled = false; br.renderOrder = 12; g.add(br); return { g, pts, geo, mat, br, list: [], n: 0 };
      }
      function fire(anim) {
        const N = G0.hit, q = RAD[S.rad], r = IL.rng(seed * 131 + S.rad.charCodeAt(0)), G = IL.gaussian(r), mean = S.D / (.1602 * q.L) * Math.PI * 16, n = IL.poisson(mean, r, G), P = [], T = [], step = S.rad === 'a' ? .12 : .25, per = q.L * 30.3 * step / 40, wob = S.rad === 'x' ? .17 : S.rad === 'p' ? .02 : 0, off = S.rad === 'x' ? .16 : S.rad === 'p' ? .07 : .035;
        for (let i = 0; i < n; i++) { const z = 2 * r() - 1, a = r() * TAU, s = Math.sqrt(1 - z * z); let d = [s * Math.cos(a), s * Math.sin(a), z]; const u = V.norm(Math.abs(d[2]) < .9 ? V.cross(d, [0, 0, 1]) : V.cross(d, [1, 0, 0])), v = V.cross(d, u), b = 4 * Math.sqrt(r()), f = r() * TAU, e = V.add(V.mul(u, b * Math.cos(f)), V.mul(v, b * Math.sin(f))), half = Math.sqrt(16 - b * b); let p = V.mad(e, d, -half), t = r() * 1.5, far = 0; while (far < 40) { const m = IL.poisson(per, r, G); for (let j = 0; j < m; j++) { const h = r() * step, w = S.rad === 'a' && r() < .12 ? .16 : off; P.push((p[0] + d[0] * h + w * G()) * K, (p[1] + d[1] * h + w * G()) * K, (p[2] + d[2] * h + w * G()) * K); T.push(t + far * .045 + r() * .02); } p = V.mad(p, d, step); far += step; if (wob) d = V.norm([d[0] + wob * G(), d[1] + wob * G(), d[2] + wob * G()]); if (V.len(p) > 4) break; } }
        N.geo.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); N.geo.setAttribute('aT', new T3.Float32BufferAttribute(T, 1)); N.geo.setDrawRange(0, T.length); N.mat.uniforms.uC.value.setRGB(...q.col); N.mat.uniforms.uS.value = S.rad === 'a' ? 2.1 : 3.4; N.n = n; N.mean = mean; N.list = []; const m = T.length ? Math.min(400, IL.poisson(q.dsb * S.D, r, G)) : 0;
        for (let i = 0; i < m; i++) { const k = Math.floor(r() * T.length) * 3, at = [P[k], P[k + 1], P[k + 2]]; let b = 0, bd = 1e9; for (let j = 0; j < N.pts.length; j++) { const w = N.pts[j], e = (w[0] - at[0]) ** 2 + (w[1] - at[1]) ** 2 + (w[2] - at[2]) ** 2; if (e < bd) { bd = e; b = j; } } let u = r(), hl = 1e9; for (const [s, h] of q.fix) { if ((u -= s) <= 0) { hl = h; break; } } N.list.push({ p: N.pts[b], born: T[k / 3], end: hl > 1e8 ? 1e9 : -Math.log(1 - r()) / Math.LN2 * hl }); }
        clock = anim && !App.still.matches ? 0 : 99; breaks();
      }
      function breaks() { const N = G0.hit, M = new T3.Matrix4(), c0 = new T3.Color(); let k = 0; for (const b of N.list) { if (clock < b.born) continue; const left = b.end - S.h, s = left > 0 ? 2.1 + 3 * Math.exp(-(clock - b.born) * 4) : left > -1.2 ? 1.7 * (1 + left / 1.2) : 0; if (s <= 0) continue; M.makeScale(s, s, s); M.setPosition(...b.p); N.br.setMatrixAt(k, M); N.br.setColorAt(k++, left <= 0 ? c0.setRGB(.25, .95, .5) : b.end > 1e8 && S.h > 12 ? c0.setRGB(.95, .3, 1) : c0.setRGB(1, .13, .1)); } N.br.count = k; N.br.instanceMatrix.needsUpdate = true; if (N.br.instanceColor) N.br.instanceColor.needsUpdate = true; N.mat.uniforms.uA.value = S.h > 0 ? .25 : 1; sc.invalidate(); }
      const left = () => G0.hit ? G0.hit.list.filter(b => b.end > S.h).length : 0, curve = (q, h) => q.dsb * S.D * q.fix.reduce((a, [s, t]) => a + s * .5 ** (h / t), 0);

      // ---------- two dishes ----------
      const NC = 260; function dishes() {
        const g = Sh.group(), out = { g, cols: [] }; [[70, '#8f4c06', 5], [-70, '#0b5d52', 9]].forEach(([y, col, sd]) => { const d = Sh.group(); d.position.set(0, y, 0); g.add(d); const r = IL.rng(sd), glass = App.ghost('#cfe6ff', { base: .05, rim: .55, pow: 2 }); d.add(Sh.tube(62, 64, 18, glass, [0, 0, 9])); const fl = Sh.tube(0, 62, 1.4, new T3.MeshBasicMaterial({ color: '#3b1c2c', toneMapped: false }), [0, 0, .4]); d.add(fl); const med = Sh.tube(0, 61.5, 8, App.ghost('#ff6a90', { base: .06, rim: .1 }), [0, 0, 5]); med.renderOrder = 6; d.add(med); const m = new T3.InstancedMesh(new T3.SphereGeometry(1, 16, 10), new T3.MeshStandardMaterial({ color: col, roughness: .5 }), NC); m.frustumCulled = false; d.add(m); const c = Array.from({ length: NC }, () => { const a = r() * TAU, q = 57 * Math.sqrt(r()); return { x: q * Math.cos(a), y: q * Math.sin(a), u: r(), s: 1.6 + 2 * r() }; }); out.cols.push({ m, c }); }); out.t = [sc.tag('', () => is('kill') ? [0, 0, -14] : null, {}), sc.tag('', () => is('kill') ? [0, -140, -14] : null, {})]; return out;
      }
      const surv = (q, D, n) => DO.survive(D, q[0], q[1], n, S.hrs), tumour = (D, n) => (1 - S.hyp) * surv(TUM, D, n) + S.hyp * surv(TUM, D / DO.oer(2), n); let grow = 1; function culture() { const D = G0.kill, SF = [tumour(S.tot, S.n), surv(NOR, S.tot, S.n)], M = new T3.Matrix4(); D.cols.forEach(({ m, c: L }, k) => { L.forEach((q, i) => { const live = q.u < SF[k], s = live ? lerp(.8, q.s, grow) : .55; M.makeScale(s, s, live ? s * .42 : .3); M.setPosition(q.x, q.y, 1.4); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; D.t[k].text = `${['Tumour', 'Normal tissue'][k]}: ${L.filter(q => q.u < SF[k]).length} of ${NC} live`; D.t[k].tw = 0; }); sc.invalidate(); }
      const single = () => { const e = -Math.log(tumour(S.tot, S.n)); let a = 0, b = 200; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (-Math.log(tumour(m, 1)) < e) a = m; else b = m; } return a; }, gain = () => surv(NOR, S.tot, S.n) / surv(NOR, single(), 1);
      // the cycle: G1, S, G2, M
      const PH = (() => { let a = 0; return DO.CYCLE.map(([n, s, f]) => { const q = { n, a, b: a + s, f }; a += s; return q; }); })(), ph = p => PH.find(q => p < q.b) || PH[3], cyc = []; let cycT = 0; const cr = IL.rng(77); for (let i = 0; i < 120; i++) cyc.push({ p: cr(), r: cr(), dead: 0 });
      function dosePulse() { const d = S.tot / S.n; for (const q of cyc) if (!q.dead && cr() > Math.exp(-(TUM[0] * ph(q.p).f * d + TUM[1] * d * d))) q.dead = .001; }
      function turn(dt) { cycT += dt; for (let i = cyc.length - 1; i >= 0; i--) { const q = cyc[i]; if (q.dead) { q.dead += dt * .7; if (q.dead > 1) cyc.splice(i, 1); continue; } q.p += dt / 15 * (.85 + .3 * q.r); if (q.p >= 1) { q.p -= 1; if (cyc.length < 130) cyc.push({ p: q.p, r: cr(), dead: 0 }); } } if (cyc.length < 3) cyc.push({ p: cr(), r: cr(), dead: 0 }); }

      // ---------- a patch of skin ----------
      const SW = 300, SH = 200; let nz = null; function skin() {
        const g = Sh.group(), n = IL.noise3, W = 200, H = 134; nz = [0, 1, 2].map(k => { const f = [.02, .055, .13][k], a = new Float32Array(SW * SH); for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) a[j * SW + i] = clamp(.5 + .55 * n(i * f, j * f, 7 + k * 5) + .28 * n(i * f * 2.1, j * f * 2.1, 3 + k * 5), 0, 1); return a; });
        const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const tex = new T3.CanvasTexture(cv); tex.encoding = T3.sRGBEncoding; const geo = new T3.PlaneGeometry(W, H, 90, 60), mat = new T3.MeshStandardMaterial({ map: tex, roughness: .7, color: '#98918c' }), top = new T3.Mesh(geo, mat); g.add(top);
        const side = (w, seed2) => { const k = document.createElement('canvas'); k.width = 420; k.height = 160; const c2 = k.getContext('2d'), r = IL.rng(seed2); c2.fillStyle = '#c88b72'; c2.fillRect(0, 0, 420, 160); const gr = c2.createLinearGradient(0, 6, 0, 62); gr.addColorStop(0, '#d98f8a'); gr.addColorStop(1, '#a9525a'); c2.fillStyle = gr; c2.fillRect(0, 7, 420, 56); c2.strokeStyle = 'rgba(255,220,214,.22)'; for (let i = 0; i < 90; i++) { const x = r() * 420, y = 10 + r() * 48; c2.beginPath(); c2.moveTo(x, y); c2.quadraticCurveTo(x + 16, y + (r() - .5) * 14, x + 34, y + (r() - .5) * 8); c2.stroke(); } c2.fillStyle = '#c79a3c'; c2.fillRect(0, 62, 420, 98); for (let i = 0; i < 260; i++) { const x = r() * 420, y = 66 + r() * 96, q = 5 + 5 * r(); c2.beginPath(); c2.arc(x, y, q, 0, 7); c2.fillStyle = r() < .5 ? '#e0b65a' : '#d3a747'; c2.fill(); c2.strokeStyle = 'rgba(120,80,20,.45)'; c2.stroke(); } [['#a01f2a', 56, 3.2], ['#3b4f9e', 60, 4]].forEach(([col, y, lw], j) => { c2.strokeStyle = col; c2.lineWidth = lw; c2.beginPath(); for (let x = 0; x <= 420; x += 10) c2.lineTo(x, y + 4 * Math.sin(x * .03 + j * 2)); c2.stroke(); c2.lineWidth = 1.3; for (let i = 0; i < 16; i++) { const x = 12 + i * 26 + j * 9; c2.beginPath(); c2.moveTo(x, y); c2.quadraticCurveTo(x + 5, 30, x + (r() - .5) * 14, 14); c2.stroke(); } }); c2.strokeStyle = '#4a2b1c'; c2.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = 24 + i * 46; c2.beginPath(); c2.moveTo(x, 0); c2.lineTo(x - 7, 44); c2.stroke(); c2.beginPath(); c2.arc(x - 7, 46, 3.4, 0, 7); c2.fillStyle = '#5a3524'; c2.fill(); } const t = new T3.CanvasTexture(k); t.encoding = T3.sRGBEncoding; return new T3.Mesh(new T3.PlaneGeometry(w, 74), new T3.MeshStandardMaterial({ map: t, roughness: .9, color: '#b5aeaa' })); };
        const f = side(W, 3), e = side(H, 4); f.rotation.x = Math.PI / 2; f.position.set(0, -H / 2, -37); e.rotation.set(Math.PI / 2, Math.PI / 2, 0); e.position.set(W / 2, 0, -37); g.add(f, e); const bk = Sh.box(W - .6, H - .6, 48, new T3.MeshStandardMaterial({ color: '#7d5a2c', roughness: 1 }), [0, 0, -50]); g.add(bk);
        const hg = new T3.TubeGeometry(new T3.CatmullRomCurve3([[0, 0, -2], [1.5, .4, 9], [5, 1, 19], [11, 1.6, 27]].map(p => new T3.Vector3(...p))), 9, .42, 5), hair = new T3.InstancedMesh(hg, new T3.MeshStandardMaterial({ color: '#2c1a12', roughness: .6 }), 150), r = IL.rng(21), pos = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 15; i++) pos.push([(i + .5 + (r() - .5) * .7) / 15 * W - W / 2, (j + .5 + (r() - .5) * .7) / 10 * H - H / 2, r() * .8 - .4 + .4, .7 + .5 * r(), r()]); hair.frustumCulled = false; g.add(hair); return { g, cv, tex, mat, geo, hair, pos, W, H, z0: Float32Array.from(geo.attributes.position.array) };
      }
      const inField = (u, v) => smoothstep(.31, .29, Math.abs(u - .5)) * smoothstep(.34, .32, Math.abs(v - .5)), win = (w, a, b, d, e) => clamp(smoothstep(a, b, w) * (e ? 1 - smoothstep(d, e, w) : 1), 0, 1), amp = (D, t) => D < t ? 0 : clamp(.45 + 1.1 * (D / t - 1), 0, 1);
      function look(D, w) { return { red: Math.max(amp(D, 2) * .5 * win(w, .008, .05, .15, .4), amp(D, 6) * win(w, 1.2, 2.2, D >= 14 ? 9 : 4, D >= 14 ? 15 : 7), amp(D, 15) * .8 * win(w, 7, 10, 20, 34)), hair: 1 - amp(D, 3) * 1.3 * win(w, 2.4, 3.4, D >= 7 ? 1e6 : 10, D >= 7 ? 2e6 : 20), tan: amp(D, 6) * .8 * win(w, 5, 8, 60, 140), dry: amp(D, 14) * win(w, 3.6, 4.6, 6, 9), wet: amp(D, 18) * win(w, 3.8, 5, 8, 13), pit: amp(D, 24) * win(w, 5.5, 9, 60, 200), pale: amp(D, 10) * win(w, 12, 30, 1e6, 2e6), web: amp(D, 10) * win(w, 38, 70, 1e6, 2e6) }; }
      function paintSkin() {
        const K2 = G0.burn, g = K2.cv.getContext('2d'), im = g.createImageData(SW, SH), q = look(S.sk, S.wk), d = im.data, [a, b, e] = nz, mix = (c1, c2, t) => { c1[0] += (c2[0] - c1[0]) * t; c1[1] += (c2[1] - c1[1]) * t; c1[2] += (c2[2] - c1[2]) * t; };
        for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) { const k = j * SW + i, m = inField(i / SW, j / SH), l = .9 + .13 * e[k] + .05 * a[k], p = [219 * l, 164 * l, 134 * l]; if (m > 0) { mix(p, [236, 200, 184], q.pale * .7 * m); mix(p, [198, 52, 46], clamp(q.red * (.55 + .7 * b[k]), 0, .92) * m); mix(p, [116, 70, 46], clamp(q.tan * (.3 + .8 * a[k]), 0, .75) * m); if (q.dry > 0) { const f = Math.abs(b[k] - .5) < .05 ? .85 : e[k] > .58 ? .5 : 0; mix(p, [242, 222, 206], f * q.dry * m); } if (q.wet > 0) { const f = smoothstep(.82 - .55 * q.wet, .9 - .55 * q.wet, .55 * b[k] + .45 * a[k]); mix(p, [150, 18, 24], f * m); if (e[k] > .66) mix(p, [214, 172, 92], f * .75 * m); } if (q.pit > 0) { const r = Math.hypot((i / SW - .5) * 1.5, j / SH - .5) / (.23 * (.8 + .5 * a[k])); mix(p, [150, 26, 30], smoothstep(1.25, .95, r) * q.pit); mix(p, [196, 166, 96], smoothstep(.95, .75, r) * q.pit * (e[k] > .45 ? .9 : .4)); mix(p, [38, 10, 12], smoothstep(.6, .3, r) * q.pit * .9); } } d[k * 4] = p[0]; d[k * 4 + 1] = p[1]; d[k * 4 + 2] = p[2]; d[k * 4 + 3] = 255; }
        g.putImageData(im, 0, 0); if (q.web > 0) { const r = IL.rng(8); g.lineCap = 'round'; for (let i = 0; i < 46; i++) { let x = SW * (.24 + .52 * r()), y = SH * (.21 + .58 * r()), t = r() * TAU; g.strokeStyle = `rgba(176,22,40,${.75 * q.web})`; g.lineWidth = .7 + .7 * r(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { t += (r() - .5) * 1.1; x += 3 * Math.cos(t); y += 3 * Math.sin(t); if (inField(x / SW, y / SH) < .5) break; g.lineTo(x, y); } g.stroke(); } }
        K2.tex.needsUpdate = true; K2.mat.roughness = .72 - .5 * q.wet; const P = K2.geo.attributes.position, z = K2.z0; for (let i = 0; i < P.count; i++) { const u = z[i * 3] / K2.W + .5, v = .5 - z[i * 3 + 1] / K2.H, m = inField(u, v), r = Math.hypot((u - .5) * 1.5, v - .5) / .23, k = clamp(Math.floor(v * SH), 0, SH - 1) * SW + clamp(Math.floor(u * SW), 0, SW - 1); P.array[i * 3 + 2] = .8 * nz[1][k] + 3.2 * m * Math.max(q.red, q.wet) - 15 * q.pit * smoothstep(1.15, .3, r); } P.needsUpdate = true; K2.geo.computeVertexNormals();
        const M = new T3.Matrix4(), E = new T3.Euler(), Q = new T3.Quaternion(); K2.pos.forEach(([x, y, t, s, u], i) => { const m = inField(x / K2.W + .5, .5 - y / K2.H), l = m > .5 ? clamp((q.hair - .55 * u) / .45, 0, 1) : 1; Q.setFromEuler(E.set(0, .1, t)); M.compose(new T3.Vector3(x, y, 0), Q, new T3.Vector3(s, s, Math.max(.001, s * l))); if (l < .02) M.makeScale(0, 0, 0); K2.hair.setMatrixAt(i, M); }); K2.hair.instanceMatrix.needsUpdate = true; sc.invalidate();
      }
      // the whole body: which organs react
      function person() { const g = Sh.group(); g.scale.setScalar(.112); g.position.z = -98; const man = App.patient3d({ add: o => { g.add(o); return o; }, get gone() { return sc.gone; }, set dirty(v) { sc.invalidate(); } }, { pose: 'down', organs: ['bone', 'brain', 'gut'], region: 'all', s: 4, look: { gut: { base: .3, rim: .6, glow: .8 }, brain: { base: .3, rim: .6, glow: .8 } } }); man.ready.then(() => { if (c.alive && is('burn')) glow(); }); const at = { 'Cataract': [4, -11, 183], 'Low blood counts': [7, 0, 131], 'Gut fails': [-4, -9, 112], 'Men sterile': [0, -7, 92], 'Brain fails': [-6, -2, 188] }; const tags = Object.entries(at).map(([t, p]) => { const q = [p[0] * 1.12, p[1] * 1.12, p[2] * 1.12 - 98], n = sc.tag(t, () => is('burn') && S.where === 'body' && S.sk >= BODY.find(b => b[0] === t)[1] ? q : null, { side: t === 'Low blood counts' || t === 'Cataract' ? 'right' : 'left' }); return n; }); return { g, man, tags }; }
      function glow() { const m = G0.body && G0.body.man.parts; if (!m) return; const set = (k, thr) => { if (!m[k]) return; const f = S.sk < thr ? 0 : clamp(.45 + .5 * (S.sk / thr - 1), 0, 1); m[k].material.uniforms.color.value.set(f ? '#ff5a3c' : k === 'bone' ? '#e8e2d2' : '#7fa8c9'); m[k].material.uniforms.base.value = .1 + .5 * f; }; set('bone', .5); set('gut', 6); set('brain', 15); sc.invalidate(); }

      // ---------- ten thousand people ----------
      function crowd() { const g = Sh.group(), body = new T3.CylinderGeometry(.55, .95, 3.3, 6, 1).toNonIndexed(), head = new T3.IcosahedronGeometry(.72, 0); body.translate(0, 1.65, 0); head.translate(0, 4.1, 0); const pos = [...body.attributes.position.array, ...head.attributes.position.array], geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); geo.rotateX(Math.PI / 2); const m = new T3.InstancedMesh(geo, new T3.MeshStandardMaterial({ color: '#ffffff', roughness: .8 }), 1e4), M = new T3.Matrix4(), r = IL.rng(44), at = []; for (let i = 0; i < 1e4; i++) { const b = Math.floor(i / 1000), k = i % 1000, bx = b % 2 - .5, by = Math.floor(b / 2) - 2; at.push([bx * 104 + (k % 40 - 19.5) * 2.4 + (r() - .5) * .5, by * 60 + (Math.floor(k / 40) - 12) * 2.15 + (r() - .5) * .4, 0]); } const ord = Array.from({ length: 1e4 }, (_, i) => i); for (let i = 9999; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; } m.setColorAt(0, new T3.Color(1, 1, 1)); m.frustumCulled = false; const lamp = new T3.InstancedMesh(new T3.CylinderGeometry(.7, 1.5, 16, 8, 1, true).rotateX(Math.PI / 2), new T3.MeshBasicMaterial({ color: '#ff2d55', transparent: true, opacity: .55, depthWrite: false, toneMapped: false, side: T3.DoubleSide }), 2000); lamp.frustumCulled = false; lamp.renderOrder = 5; const fl = Sh.box(212, 300, 1, new T3.MeshBasicMaterial({ color: '#13202f', toneMapped: false }), [0, 0, -1]); g.add(m, lamp, fl); return { g, m, lamp, at, ord, M }; }
      const extra = (mSv = S.mSv) => 1e4 * DO.riskAt(mSv, S.age, S.sex); function gather() { const C = G0.risk, e = Math.min(4000, Math.round(extra())), col = new T3.Color(), M = C.M, base = lin(150, 104, 34), rest = lin(46, 70, 102), hot = lin(255, 40, 80); let k = 0; C.ord.forEach((i, j) => { const add = j >= 5000 && j < 5000 + e, s = add ? 1.35 : 1; M.makeScale(s, s, s); M.setPosition(...C.at[i]); C.m.setMatrixAt(i, M); C.m.setColorAt(i, col.copy(j < 5000 ? base : add ? hot : rest)); if (add && k < 2000) { M.makeScale(1, 1, 1); M.setPosition(C.at[i][0], C.at[i][1], 12); C.lamp.setMatrixAt(k++, M); } }); C.lamp.count = k; C.lamp.material.opacity = k > 400 ? .2 : .62; C.lamp.instanceMatrix.needsUpdate = C.m.instanceMatrix.needsUpdate = C.m.instanceColor.needsUpdate = true; sc.invalidate(); }

      // ---------- charts and graphics ----------
      const LOGH = [.0059, 104], tW = w => Math.log(w / LOGH[0]) / Math.log(LOGH[1] / LOGH[0]), wkAt = (x, w) => clamp(LOGH[0] * Math.exp(clamp((x - 108) / (w - 122), 0, 1) * Math.log(LOGH[1] / LOGH[0])), .01, 104), wks = w => w < .143 ? sig(w * 168, 2) + ' h' : w < 2 ? sig(w * 7, 2) + ' days' : w < 26 ? sig(w, 2) + ' weeks' : sig(w / 4.35, 2) + ' months';
      function paintGantt(g, w, h) { const L = S.where === 'skin' ? SKIN : BODY, x0 = 108, X = t => x0 + clamp(tW(t), 0, 1) * (w - 122), top = 50, row = (h - top - 26) / L.length; [[1 / 168, 'hour'], [1 / 7, 'day'], [1, 'week'], [4.35, 'month'], [52, 'year']].forEach(([t, n]) => { const x = X(t); pen.line(g, [[x, top - 4], [x, h - 24]], { color: 'rgba(130,160,195,.28)', width: 1 }); pen.text(g, n, x, h - 11, { size: 11, align: 'center', color: DIM }); }); L.forEach(([t, thr, a, b], i) => { const y = top + (i + .5) * row, on = S.sk >= thr, end = t === 'Hair gone' && S.sk >= 7 ? 104 : t === 'Main redness' && S.sk >= 14 ? 12 : b; g.fillStyle = on ? '#ff6b4a' : 'rgba(130,160,195,.2)'; g.beginPath(); const xa = X(a), xb = Math.max(xa + 5, X(end)), k = Math.min(9, row * .36); g.rect(xa, y - k, xb - xa, 2 * k); g.fill(); pen.text(g, t, 8, y, { size: 12, color: on ? '#ffffff' : DIM, bold: on }); if (!on) pen.text(g, `from ${thr} Gy`, xa - 5 > x0 + 58 ? xa - 6 : xb + 6, y, { size: 11, color: DIM, align: xa - 5 > x0 + 58 ? 'right' : 'left' }); }); const x = X(S.wk); pen.line(g, [[x, top - 6], [x, h - 24]], { color: WAX, width: 1.8, dash: [4, 3] }); pen.text(g, wks(S.wk), clamp(x, x0 + 26, w - 34), top - 13, { size: 12, bold: true, align: 'center', color: WAX }); }
      function paintWheel(g, w, h) { const x = w * .5, y = h * .54, R = Math.min(w * .3, h * .36), col = { G1: '#3e97ea', S: '#1fa08f', G2: '#d8861c', M: '#ff5a3c' }; for (const q of PH) { g.strokeStyle = col[q.n]; g.lineWidth = 15; g.globalAlpha = .32; g.beginPath(); g.arc(x, y, R, q.a * TAU - Math.PI / 2 + .02, q.b * TAU - Math.PI / 2 - .02); g.stroke(); g.globalAlpha = 1; const m = (q.a + q.b) / 2 * TAU - Math.PI / 2; pen.text(g, q.n, x + (R + 21) * Math.cos(m), y + (R + 19) * Math.sin(m), { size: 13, bold: true, align: 'center', color: col[q.n] }); } let live = 0, s = 0; for (const q of cyc) { const a = q.p * TAU - Math.PI / 2, r = R + (q.r - .5) * 13 - (q.dead ? q.dead * R * .5 : 0); g.globalAlpha = q.dead ? 1 - q.dead : 1; g.fillStyle = q.dead ? '#8796a8' : '#ffffff'; g.beginPath(); g.arc(x + r * Math.cos(a), y + r * Math.sin(a), 2.5, 0, 7); g.fill(); if (!q.dead) { live++; if (ph(q.p).n === 'S') s++; } } g.globalAlpha = 1; pen.text(g, `${live} cells`, x, y - 8, { size: 13, bold: true, align: 'center', color: INK }); pen.text(g, `${fmt(live ? 100 * s / live : 0)} % in S`, x, y + 10, { size: 12, align: 'center', color: '#5cd0bd' }); }
      function charts() {
        const m = S.mode, vis = (v, on) => { v.el.style.display = on ? '' : 'none'; }; vis(cb, m !== 'burn'); vis(gantt, m === 'burn'); vis(cc, m !== 'kill'); vis(wheel, m === 'kill');
        if (m === 'hit') { const L = Array.from({ length: 90 }, (_, i) => .2 * 10 ** (i / 89 * 3.7)), q = RAD[S.rad]; cb.caption('How tightly the energy is packed', 'linear energy transfer (LET)'); cb.set({ x: { label: 'LET (keV per µm)', min: .2, max: 1000, log: true, ticks: [1, 10, 100, 1000], name: 'LET' }, y: { label: '', min: 0, max: 4 }, series: [{ name: 'Effect per gray (RBE)', color: 'var(--c1)', width: 2.4, pts: L.map(l => [l, DO.rbe(l)]) }, { name: 'Help from oxygen (OER)', color: 'var(--c0)', width: 2.4, pts: L.map(l => [l, DO.oer(l)]) }], marks: [{ x: q.L, text: q.t }] }); const H = Array.from({ length: 97 }, (_, i) => i / 4); cc.caption('Broken double strands left', 'the cell mends them, some never'); cc.set({ x: { label: 'Hours after the dose', min: 0, max: 24, ticks: [0, 6, 12, 18, 24], name: 'Hours' }, y: { label: 'breaks', min: 0 }, series: Object.entries(RAD).map(([k, r], i) => ({ name: r.t, color: ['var(--wax)', 'var(--c2)', 'var(--c1)'][i], width: k === S.rad ? 2.8 : 1.4, fade: k === S.rad ? null : .6, pts: H.map(h => [h, curve(r, h)]) })), marks: [{ x: S.h, text: sig(S.h, 2) + ' h' }] }); }
        if (m === 'kill') { const X = Array.from({ length: 121 }, (_, i) => i / 2), f = q => X.map(x => [x, Math.max(1e-9, q(x))]); cb.caption('Cells that survive', 'click to set the dose'); cb.set({ x: { label: 'Total dose (Gy)', min: 0, max: 60, name: 'Dose' }, y: { label: '', min: 1e-8, max: 1, log: true, ticks: [[1, 'all'], [1e-2, '1 in 100'], [1e-4, '1 in 10⁴'], [1e-6, '1 in 10⁶'], [1e-8, '1 in 10⁸']] }, series: [{ name: 'Tumour', color: 'var(--c1)', width: 2.4, pts: f(x => tumour(x, S.n)) }, { name: 'Normal', color: 'var(--c2)', width: 2.4, pts: f(x => surv(NOR, x, S.n)) }, { name: 'Normal, in one go', color: 'var(--c2)', dash: true, width: 1.3, pts: f(x => surv(NOR, x, 1)) }], marks: [{ x: S.tot, text: S.tot + ' Gy' }] }); wheel.redraw(); }
        if (m === 'burn') { gantt.redraw(); const L = S.where === 'skin' ? SKIN.filter(q => [2, 6, 18].includes(q[1])) : BODY.filter(q => ['Cataract', 'Half die, no care', 'Brain fails'].includes(q[0])), X = Array.from({ length: 101 }, (_, i) => .1 * 400 ** (i / 100)); cc.caption('How many people show it', 'steep, and nothing below the threshold'); cc.set({ x: { label: 'Dose in one go (Gy)', min: .1, max: 40, log: true, ticks: [.1, .3, 1, 3, 10, 30], name: 'Dose' }, y: { label: '% of people', min: 0, max: 104 }, series: L.map((q, i) => ({ name: q[0], color: `var(--c${[1, 4, 3][i]})`, width: 2.2, pts: X.map(x => [x, 100 * DO.reacts(x, q[1])]) })), marks: [{ x: S.sk, text: sig(S.sk, 2) + ' Gy' }] }); }
        if (m === 'risk') { const X = Array.from({ length: 81 }, (_, i) => i); cb.caption('Added risk by age', `${sig(S.mSv, 2)} mSv, cancers in 10,000 people`); cb.set({ x: { label: 'Age at the scan', min: 0, max: 80, name: 'Age' }, y: { label: 'cancers', min: 0 }, series: [['female', 'Women', 'var(--c4)'], ['male', 'Men', 'var(--c0)']].map(([k, t, col]) => ({ name: t, color: col, width: k === S.sex ? 2.8 : 1.4, pts: X.map(a => [a, 1e4 * DO.riskAt(S.mSv, a, k)]) })), marks: [{ x: S.age, text: S.age + ' years' }], points: [{ x: S.age, y: extra(), text: sig(extra(), 2) }] }); if (S.plot === 'models') { const k = 1, X2 = Array.from({ length: 101 }, (_, i) => i * 2), top = extra(200), z = x => x / 200 * top; cc.caption('What happens below 100 mSv?', 'nobody can measure it'); cc.set({ x: { label: 'Dose (mSv)', min: 0, max: 200, name: 'Dose' }, y: { label: 'added cancers', min: -.18 * top, max: top * 1.25 }, series: [{ name: 'Straight line (used)', color: 'var(--wax)', width: 2.6, pts: X2.map(x => [x, z(x)]) }, { name: 'Threshold', color: 'var(--c0)', dash: true, pts: X2.map(x => [x, x < 60 ? 0 : (x - 60) / 140 * top]) }, { name: 'A little helps', color: 'var(--c2)', dash: true, pts: X2.map(x => [x, z(x) - .32 * top * Math.sin(Math.PI * clamp(x / 130, 0, 1)) * (x < 130 ? 1 : 0)]) }, { name: 'Steeper at first', color: 'var(--c4)', dash: true, pts: X2.map(x => [x, top * Math.sqrt(x / 200)]) }], marks: [{ x: 0, x2: 100, text: 'too small to measure', color: '#9880ee', fade: .16 }, { x: Math.min(200, S.mSv), text: sig(S.mSv, 2), row: 1 }] }); } else { const Y = Array.from({ length: 101 }, (_, i) => i / 2), leu = y => y < 2 ? 0 : 100 * Math.exp(-((Math.log((y - 1) / 6.5)) ** 2) / .62), sol = y => y < 6 ? 0 : 88 * (1 - Math.exp(-(((y - 6) / 20) ** 1.5))); cc.caption('How long it takes', 'shape only, not to scale'); cc.set({ x: { label: 'Years after the dose', min: 0, max: 50, name: 'Years' }, y: { label: 'added risk', min: 0, max: 110, ticks: [] }, series: [{ name: 'Leukaemia', color: 'var(--c4)', width: 2.4, area: .18, pts: Y.map(y => [y, leu(y)]) }, { name: 'Solid cancers', color: 'var(--c1)', width: 2.4, area: .14, pts: Y.map(y => [y, sol(y)]) }], marks: [], hover: false }); } }
      }

      // ---------- run ----------
      const VIEW = { hit: [[70, -205, 66], [0, 0, 0]], kill: [[0, -238, 212], [0, -12, 0]], burn: [[118, -196, 150], [2, 0, -18]], body: [[56, -268, 38], [0, 0, 3]], risk: [[0, -345, 300], [0, -12, 0]] }; let shown = ''; function stage(first) { const k = S.mode === 'burn' && S.where === 'body' ? 'body' : S.mode; if (k === shown) return; shown = k; G0[k] = G0[k] || (n => { sc.add(n.g); return n; })({ hit: nucleus, kill: dishes, burn: skin, body: person, risk: crowd }[k]()); for (const q in G0) G0[q].g.visible = q === k; sc.look(...VIEW[k], first ? 0 : 500); }
      function tick(t, dt) { if (!ready) return false; let mv = false; if (is('hit')) { if (clock < 4) { clock += Math.min(dt, .05); G0.hit.mat.uniforms.uT.value = clock; breaks(); mv = true; } else if (G0.hit.mat.uniforms.uT.value !== 99) { G0.hit.mat.uniforms.uT.value = 99; mv = true; } if (S.play && !App.still.matches) { G0.hit.g.rotation.z += dt * .15; mv = true; } } if (is('kill') && grow < 1) { grow = Math.min(1, grow + dt * 1.1); culture(); mv = true; } return mv; }
      const k_ = (...m) => () => is(...m); c.console(
        ui.group('Look at', ui.seg('mode', null, [['hit', 'One cell'], ['kill', 'Many cells'], ['burn', 'Tissue'], ['risk', 'Cancer risk']])),
        ui.group('Set it', ui.seg('rad', 'Radiation', Object.entries(RAD).map(([k, r]) => [k, r.t]), { when: k_('hit') }), ui.slider('D', 'Dose to the nucleus', .01, 5, .01, { log: true, unit: 'Gy', when: k_('hit') }), ui.slider('h', 'Time to repair', 0, 24, .1, { fmt: v => sig(v, 2) + ' h', when: k_('hit') }), ui.toggle('o2', 'Oxygen in the cell', { when: k_('hit') }), ui.slider('tot', 'Total dose', 2, 60, 1, { unit: 'Gy', when: k_('kill') }), ui.slider('n', 'Split into', 1, 30, 1, { fmt: v => v === 1 ? 'one dose' : v + ' doses', when: k_('kill') }), ui.slider('hyp', 'Tumour cells without oxygen', 0, .3, .01, { fmt: v => fmt(100 * v) + ' %', when: k_('kill') }), ui.slider('hrs', 'Each dose takes', 0, 8, .1, { fmt: v => v ? sig(v, 2) + ' h' : 'a moment', when: k_('kill') }), ui.seg('where', 'Where', [['skin', 'Patch of skin'], ['body', 'Whole body']], { when: k_('burn') }), ui.slider('sk', 'Dose in one go', .1, 40, .1, { log: true, unit: 'Gy', when: k_('burn') }), ui.slider('wk', 'Time after', .01, 104, .001, { log: true, fmt: wks, when: k_('burn') }), ui.slider('mSv', 'Dose for each person', .1, 1000, .1, { log: true, unit: 'mSv', when: k_('risk') }), ui.slider('age', 'Age', 0, 80, 1, { when: k_('risk') }), ui.seg('sex', null, [['female', 'Women'], ['male', 'Men']], { when: k_('risk') }), ui.seg('plot', 'Second chart', [['models', 'Low doses'], ['delay', 'Delay']], { when: k_('risk') }),),
        ui.group('Do it', ui.row(ui.button('Fire', () => { seed++; S.h = 0; fire(true); c.touch(); }, { go: true, when: k_('hit') }), ui.button('Give one dose', () => { dosePulse(); grow = 0; culture(); }, { go: true, when: k_('kill') }), ui.button('Run the year', () => { S.wk = .02; S.play = true; }, { go: true, when: () => is('burn') && !S.play }), ui.button('Stop', () => { S.play = false; }, { go: true, when: () => is('burn') && S.play }), ui.button('Go closer', () => sc.look([34, -196, 26], [10, -110, 4], 1600), { when: k_('risk') }), ui.button('See all', () => sc.look(...VIEW.risk, 1200), { when: k_('risk') })), ui.toggle('play', 'Let it mend', { when: k_('hit') })),
        ui.group('Numbers', ui.read(() => {
          if (is('hit')) { const q = RAD[S.rad], N = G0.hit || { n: 0, mean: 0, list: [] }; return [['Tracks through it', `${fmt(N.n)}, mean ${sig(N.mean, 2)}`], ['Nuclei with no track', N.mean > 8 ? 'none' : sig(100 * Math.exp(-N.mean), 2) + ' %'], ['Double breaks', `${left()} of ${N.list.length} left`, S.h > 12 && left() < 3 ? 'ok' : ''], ['Damage through water', 'about ' + q.rad + ' %'], ['Can still divide', sig(100 * cell(S.D, q.L, S.o2), 2) + ' %']]; }
          if (is('kill')) { const t = tumour(S.tot, S.n), n = surv(NOR, S.tot, S.n), o = v => v < .001 ? '1 in ' + (v > 1e-7 ? fmt(+(1 / v).toPrecision(2)) : '10' + String(Math.round(-Math.log10(v))).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])) : sig(100 * v, 2) + ' %'; return [['Each dose', sig(S.tot / S.n, 2) + ' Gy'], ['Tumour cells left', o(t), t <= .001 ? 'ok' : ''], ['Normal cells left', o(n)], ['Normal cells saved', '× ' + sig(gain(), 2), gain() >= 10 ? 'ok' : ''], ['Same effect in 2 Gy doses', sig(DO.eqd2(S.tot, S.n, 3), 2) + ' Gy']]; }
          if (is('burn')) { const L = (S.where === 'skin' ? SKIN : BODY).filter(q => S.sk >= q[1]), now = L.filter(q => S.wk >= q[2] && S.wk <= (q[0] === 'Hair gone' && S.sk >= 7 ? 1e9 : q[0] === 'Main redness' && S.sk >= 14 ? 12 : q[3])), w = L[L.length - 1]; return [['Now', now.length ? now[now.length - 1][0] : 'nothing to see', now.length ? 'warn' : 'ok'], ['Worst to come', w ? w[0] : 'nothing'], S.where === 'skin' ? ['Fluoroscopy, 20 mGy/min', S.sk * 50 < 90 ? fmt(S.sk * 50) + ' min' : fmt(S.sk * 50 / 60, 1) + ' h'] : ['CT scans, 10 mGy each', fmt(S.sk * 100)]]; }
          if (is('risk')) { const e = extra(); return [['Cancers anyway', '5,000 of 10,000'], ['Added by the dose', sig(e, 2)], ['Risk for one person', '1 in ' + fmt(+(1e4 / e).toPrecision(2))], ['Same as UK background of', S.mSv < 2.6 ? fmt(S.mSv / 2.6 * 12, 1) + ' months' : fmt(S.mSv / 2.6, 1) + ' years']]; }
          return []; })));
      ready = true;
      return {
        update(d) {
          c.layout(wide); stage(d.first); if (is('hit') && (d.first || ['mode', 'rad', 'D'].some(k => d.has(k)))) fire(!d.first && !d.has('mode')); else if (is('hit')) breaks(); if (is('kill')) { if (!d.first && ['tot', 'n', 'hyp', 'hrs'].some(k => d.has(k))) grow = Math.max(grow, .999); culture(); } if (is('burn')) { if (S.where === 'skin') paintSkin(); else glow(); } if (is('risk')) gather(); if (d.has('mode') && !d.first) S.play = false; charts();
        },
        frame(t, dt) { if (is('kill') && !App.still.matches) { turn(Math.min(dt, .05)); wheel.draw(t); } if (!S.play) return; if (is('hit')) { S.h = S.h + dt * 2.2 > 24 ? 24 : S.h + dt * 2.2; if (S.h >= 24) S.play = false; } else if (is('burn')) { S.wk = Math.min(104, S.wk * Math.exp(Math.min(dt, .05) * .9)); if (S.wk >= 104) S.play = false; } },
        values: () => ({ miss: G0.hit ? Math.exp(-G0.hit.mean) : 0, tracks: G0.hit ? sig(G0.hit.mean, 3) : '', left: left(), sf: sig(100 * cell(S.D, RAD[S.rad].L, S.o2), 2) + ' %', rbe: sig(DO.rbe(RAD[S.rad].L), 2), oer: sig(DO.oer(RAD[S.rad].L), 2), t: tumour(S.tot, S.n), gain: gain(), bedt: sig(DO.bed(S.tot, S.n, 10), 3) + ' Gy', bedn: sig(DO.bed(S.tot, S.n, 3), 3) + ' Gy', extra: sig(extra(), 3), add: extra(), icrp: sig(1e4 * .055 * S.mSv / 1000, 3), child: child() ? '1 in ' + fmt(+(1e4 / child()).toPrecision(2)) : 'very small' }),
      };
    },
  });
  const R = String.raw;
  App.text.cells = {
    read: R`
## One cell
A nucleus is 8 µm wide. [[X-rays of 1 Gy|mode=hit;rad=x;D=1;h=0]] send some 160 electrons through it. Each leaves a thin trail. [[Alpha particles of 1 Gy|mode=hit;rad=a;D=1;h=0]] need only three tracks, each a dense column.

One gray of X-rays breaks one strand of the DNA about 1,000 times and both strands about 35 times. The cell [[mends nearly all of it|mode=hit;rad=x;D=1;h=0;play=true]] within a day. What is left, or joined wrongly, kills the cell or changes it.
| | X-rays | Alpha particles |
| Energy per µm ({{LET}}) | 2 keV | 100 keV |
| Damage | thin, mostly through water radicals | dense, mostly direct |
| Repair | good | poor |
| Oxygen | makes it 3 times worse | matters little |
| {{Radiation weighting factor}} | 1 | 20 |

## Two kinds of harm
| | {{Tissue reaction}} | {{Stochastic effect}} |
| Cause | many cells die | one cell survives, changed |
| Threshold | yes | none assumed |
| More dose means | worse | more likely |
| Examples | skin burn, cataract, sterility | cancer, harm to descendants |

## Skin: the harm you can cause yourself
Thresholds for one exposure. Look at them [[over a year|mode=burn;where=skin;sk=20;wk=0.02;play=true]].
| Dose | Effect | When |
| 2 Gy | [[early redness\|mode=burn;where=skin;sk=2.5;wk=0.1;play=false]] | hours |
| 3 Gy | [[hair falls out for a time\|mode=burn;where=skin;sk=4;wk=6;play=false]] | 3 weeks |
| 6 Gy | [[main redness\|mode=burn;where=skin;sk=8;wk=3;play=false]] | 10 days to 4 weeks |
| 7 Gy | hair lost for good | 3 weeks |
| 10 Gy | fine red vessels | a year |
| 14 to 18 Gy | [[peeling, first dry, then moist\|mode=burn;where=skin;sk=20;wk=6;play=false]] | 4 weeks |
| 24 Gy | [[ulcer\|mode=burn;where=skin;sk=30;wk=12;play=false]] | 6 weeks |
> After 3 to 5 Gy to the skin, tell the patient and look again after two to four weeks. The burn shows on the back, long after the procedure, and is easily taken for something else.

Other thresholds: [[eye lens 0.5 Gy, blood count 0.5 Gy, death of half without care 4 Gy|mode=burn;where=body;sk=4;wk=5]]. Diagnostic scans give organs some 10 to 30 mGy. That is far below all of them.

## Cancer: a matter of chance
[[Ten thousand women of 30|mode=risk;mSv=10;age=30;sex=female]], each with 10 mSv. Half of them get cancer at some time in life anyway. The dose adds about eight.
- Rule of thumb for all ages, counting deaths: **5 % for each sievert**. For 10 mSv that is 1 in 2,000, or five of the ten thousand ([[ICRP|^https://www.icrp.org]]).
- [[Children|mode=risk;mSv=10;age=5;sex=female]] are twice as sensitive as adults of 30. At 75 the risk is a quarter ([[UK tables|^https://www.gov.uk/government/publications/medical-x-rays-radiation-risks-by-age-and-sex-of-patient]]).
- Leukaemia can come after 2 years, [[solid cancers after 10 or more|mode=risk;plot=delay]].
- Below 100 mSv [[nobody can measure the effect|mode=risk;plot=models;mSv=20]]. The straight line is a careful assumption, called {{linear no-threshold}}.`,
    physics: R`
## Dose from tracks
$$ D\,[\mathrm{Gy}] = 0.16\;L\,[\mathrm{keV/\mu m}]\;\Phi\,[\mathrm{\mu m^{-2}}] $$
$\Phi$ is the number of tracks per area. A nucleus with a cross-section of 50 µm² gets on average:
= Tracks through the nucleus now | tracks
At low dose many nuclei get none. For alpha particles this is so below about 0.3 Gy.

## Survival
$$ S = e^{-(\alpha D + \beta D^2)} $$
$\alpha D$: one track breaks enough by itself. $\beta D^2$: two tracks act together, unless the cell mends the first damage in time.
= Cells that can still divide | sf

With $n$ equal doses and full repair between them, the {{biologically effective dose}} is
$$ BED = D\left(1 + \frac{D/n}{\alpha/\beta}\right) $$
= Tumour, α/β = 10 Gy | bedt
= Late reacting tissue, α/β = 3 Gy | bedn
Many [[small doses|mode=kill;tot=60;n=30]] spare normal tissue, because it gains most from repair.

## How good is a radiation at killing?
$$ RBE = \frac{D_{X}}{D_{test}} \qquad OER = \frac{D_{no\;oxygen}}{D_{oxygen}} $$
(both for the same effect)
= RBE of this radiation | rbe
= OER of this radiation | oer
The RBE is highest near 100 keV/µm. There the distance between two ionisations equals the width of the DNA. Above that, energy is wasted on cells that are dead already.

## The four Rs of splitting the dose
| | Between two doses |
| Repair | normal tissue mends itself |
| Redistribution | [[survivors move\|mode=kill;tot=20;n=10]] from the hard phase (late S) into sensitive ones (G2, M) |
| Reoxygenation | [[tumour cells without oxygen\|mode=kill;tot=20;n=1;hyp=0.2]] get some again |
| Repopulation | cells grow back; speaks against long pauses |

## Risk
$$ \text{added cancers} = N \cdot E \cdot 0.055\;\mathrm{Sv^{-1}} $$
= ICRP average, in 10,000 | icrp
= By age and sex (UK tables) | extra
The first is an average over a whole population, weighted for harm. The second counts new cancers for one age and sex. Do not use either to predict the fate of one patient.

## Children before birth
$$ \text{risk of cancer before 15} \approx \frac{D}{13{,}000\ \mathrm{mGy}} $$
= At this dose | child`,
    build: R`
## Fit a survival curve
${'```'}python
import numpy as np

dose = np.array([0, 1, 2, 4, 6, 8.0])
surv = np.array([1, .72, .48, .185, .055, .0135])        # colonies counted / cells plated x efficiency

# ln S = -(a D + b D^2): linear in a and b, so ordinary least squares is enough
A = np.c_[dose, dose ** 2][1:]
a, b = np.linalg.lstsq(A, -np.log(surv[1:]), rcond=None)[0]
print(f"alpha {a:.3f} /Gy, beta {b:.4f} /Gy2, alpha/beta {a / b:.1f} Gy")

def eqd2(total, n, ab):
    return total * (total / n + ab) / (2 + ab)

print("5 x 5.2 Gy on late tissue equals", round(eqd2(26, 5, 3), 1), "Gy in 2 Gy doses")
assert 3 < a / b < 20
${'```'}

## Peak skin dose from the dose report
The {{RDSR}} of an angiography room lists every run. Software adds them on a model of the patient's back:
$$ D_{skin} = \sum_i K_{a,r,i}\;\left(\frac{d_{ref}}{d_{skin,i}}\right)^2 \cdot BSF_i \cdot f \cdot T_{table,i} $$
| Factor | What | Typical |
| $K_{a,r}$ | air kerma at the reference point, code 113738 | from the report |
| $BSF$ | scatter that comes back from the patient | 1.3 to 1.4 |
| $f$ | tissue against air | 1.06 |
| $T_{table}$ | what the table and mattress let through | 0.7 to 0.8 |
The hard part is not the sum. It is where the beams overlap: angles ${'`Positioner Primary Angle (0018,1510)`'}, table position and field size must all be right.
| Follow-up level | Value |
| Air kerma at the reference point | 5 Gy |
| Dose area product | 500 Gy·cm² |
| Fluoroscopy time | 60 min |

## Do not train on a hidden dose
If sicker patients got more scans, a model that predicts cancer from dose learns who was ill, not what the dose did. This is called confounding by indication. Studies of CT in children fight with it: a scan may have been done because of an early sign of the tumour. The usual remedy is to ignore cancers in the first 2 to 10 years after the scan.`,
    try: [['Give alpha particles at a dose that misses most nuclei', (S, v) => S.mode === 'hit' && S.rad === 'a' && v.miss > .5], ['Kill 99.9 % of the tumour and save ten times more normal cells than one single dose', (S, v) => S.mode === 'kill' && v.t <= .001 && v.gain >= 10], ['Show the skin with its hair gone but no redness', S => S.mode === 'burn' && S.where === 'skin' && S.sk >= 3.5 && S.sk < 6 && S.wk >= 4 && S.wk <= 10], ['Find the dose that adds one cancer in 1,000 women of 30', (S, v) => S.mode === 'risk' && S.sex === 'female' && S.age === 30 && v.add > 9 && v.add < 11]],
  };
})();
