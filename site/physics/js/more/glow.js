// The patient as a source: activity drawn as a cloud of light, and photons as short streaks.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3 } = App, { tracer: R, clamp } = IL; let dot = null;
  const sprite = () => { if (dot) return dot; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); dot = new T3.CanvasTexture(cv); return dot; };
  /**
   * Cloud of activity in patient millimetres. o: options of tracer.cloud and { size, rgb, gain }
   * .points (add it to a group), .load(o) builds the points anew, .set(conc) colours them (activity per ml by organ), .pick(rnd) a decay chosen as often as it happens, .vol(organ) in ml
   */
  App.glow = (run, o = {}) => {
    const geo = new T3.BufferGeometry(), m = new T3.PointsMaterial({ size: o.size || 13, map: sprite(), vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, blending: T3.AdditiveBlending }), points = new T3.Points(geo, m), G = { points, data: null, conc: null, own: () => m }; points.frustumCulled = false; points.renderOrder = 7; let from = [], num = [], cum = [], sum = 0, key = '';
    G.load = async (q = {}) => { const k = JSON.stringify([q.pose, q.findings, q.spots, q.extra]); if (k === key && G.data) return G; key = k; const d = await run('tracer.cloud', { s: 4, per: 2600, ...o, ...q, size: undefined, rgb: undefined, gain: undefined }); if (k !== key) return G; G.data = d; from = new Array(R.ORG.length).fill(0); num = new Array(R.ORG.length).fill(0); for (let i = d.n - 1; i >= 0; i--) { from[d.org[i]] = i; num[d.org[i]]++; } geo.setAttribute('position', new T3.BufferAttribute(d.pos, 3)); geo.setAttribute('color', new T3.BufferAttribute(new Float32Array(d.n * 3), 3)); if (G.conc) G.set(G.conc); return G; };
    G.vol = k => { const i = R.org[k]; return G.data ? G.data.ml[i] * num[i] : 0; };
    G.set = conc => {
      G.conc = conc; const d = G.data; if (!d) return; const L = []; let top = 1e-12; sum = 0; cum = []; R.ORG.forEach((k, i) => { const v = d.ml[i] * num[i], c = conc[i] || 0; if (v && v > 4) top = Math.max(top, c * Math.min(4, Math.cbrt(v))); sum += v * c; cum.push(sum); L.push(c * d.ml[i]); });      // brightness of one square centimetre goes with its activity
      const f = (o.gain || 1) * 5 / top, C = geo.attributes.color.array, [r, g, b] = o.rgb || [1, .56, .2]; for (let i = 0; i < d.n; i++) { const v = Math.min(2.2, L[d.org[i]] * f); C[i * 3] = r * v; C[i * 3 + 1] = g * v; C[i * 3 + 2] = b * v; } geo.attributes.color.needsUpdate = true;
    };
    G.pick = rnd => { if (!G.data || !sum) return null; const u = rnd() * sum; let q = 0; while (q < cum.length - 1 && cum[q] < u) q++; const i = from[q] + Math.floor(rnd() * num[q]), p = G.data.pos; return [p[i * 3], p[i * 3 + 1], p[i * 3 + 2], q]; };
    return G;
  };
  /** Streaks of light that run from a to b. add(a, b, rgb, { v (mm/s), tail (mm), done }) */
  App.streaks = (max = 220) => {
    const pos = new Float32Array(max * 6), col = new Float32Array(max * 6), geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.BufferAttribute(pos, 3)); geo.setAttribute('color', new T3.BufferAttribute(col, 3)); const obj = new T3.LineSegments(geo, new T3.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, blending: T3.AdditiveBlending })); obj.frustumCulled = false; obj.renderOrder = 9; geo.setDrawRange(0, 0); const L = [];
    return { obj, list: L, clear() { L.length = 0; geo.setDrawRange(0, 0); }, add(a, b, rgb, q = {}) { if (L.length >= max) return; L.push({ a, b, rgb, v: q.v || 700, tail: q.tail || 90, done: q.done, L: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, s: 0 }); },
      step(dt) { let n = 0; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; q.s += q.v * dt; if (q.s >= q.L && q.done) { q.done(q); q.done = null; } if (q.s - q.tail > q.L) { L.splice(i, 1); continue; } const u = clamp((q.s - q.tail) / q.L, 0, 1), v = clamp(q.s / q.L, 0, 1); for (let k = 0; k < 3; k++) { pos[n * 6 + k] = q.a[k] + (q.b[k] - q.a[k]) * u; pos[n * 6 + 3 + k] = q.a[k] + (q.b[k] - q.a[k]) * v; col[n * 6 + k] = q.rgb[k] * .12; col[n * 6 + 3 + k] = q.rgb[k]; } n++; } geo.setDrawRange(0, n * 2); geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; return n; } };
  };
  /** Lines that stay for a while and fade. add(a, b, rgb, life in seconds) */
  App.trails = (max = 60) => {
    const pos = new Float32Array(max * 6), col = new Float32Array(max * 6), geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.BufferAttribute(pos, 3)); geo.setAttribute('color', new T3.BufferAttribute(col, 3)); const obj = new T3.LineSegments(geo, new T3.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, blending: T3.AdditiveBlending })); obj.frustumCulled = false; obj.renderOrder = 10; geo.setDrawRange(0, 0); const L = [];
    return { obj, list: L, clear() { L.length = 0; geo.setDrawRange(0, 0); }, add(a, b, rgb, life = 1.6) { if (L.length >= max) L.shift(); L.push({ a, b, rgb, life, t: 0 }); },
      step(dt) { let n = 0; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; q.t += dt; if (q.t > q.life) { L.splice(i, 1); continue; } const f = Math.min(1, (q.life - q.t) / (q.life * .55)); for (let k = 0; k < 3; k++) { pos[n * 6 + k] = q.a[k]; pos[n * 6 + 3 + k] = q.b[k]; col[n * 6 + k] = col[n * 6 + 3 + k] = q.rgb[k] * f; } n++; } geo.setDrawRange(0, n * 2); geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; return n; } };
  };
})();
