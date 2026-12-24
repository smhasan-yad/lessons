// The small probe on the page of the patient, and one mesh repeated many times. The machines themselves are in src/machines. Millimetres.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { THREE: T3, mat, shape: S } = App, TAU = Math.PI * 2, D = Math.PI / 180;
  const named = (g, parts, at) => { g.parts = parts; g.at = at || {}; return g; };
  const instanced = (geo, m, list) => { const o = new T3.InstancedMesh(geo, typeof m === 'string' ? mat(m) : m, list.length), q = new T3.Object3D(); list.forEach((p, i) => { q.position.set(p[0], p[1], p[2]); q.rotation.set(p[3] || 0, p[4] || 0, p[5] || 0); q.scale.setScalar(p[6] || 1); q.updateMatrix(); o.setMatrixAt(i, q.matrix); }); o.frustumCulled = false; return o; };

  const X90 = Math.PI / 2;

  /**
   * Ultrasound probe. Face centre at the origin, beam along -z, element row along x. e: how far the layers are pulled apart (0..1).
   * kind: curved, linear, phased
   */
  function probe(kind, o = {}) {
    const g = S.group(), P = {}, PR = IL.us.PROBES[kind], R = PR.R || 0, n = o.n || (kind === 'phased' ? 48 : 96), half = PR.R ? PR.half * (PR.half > 3 ? D : 1) : 0, w = PR.R ? 2 * R * Math.sin(half) : PR.w || PR.elem * PR.pitch, el = kind === 'linear' ? 5 : kind === 'phased' ? 13 : 13;
    const place = (i, m, dz) => { const u = (i + .5) / m - .5; if (!R) return [u * w, 0, dz]; const a = u * 2 * half; return [Math.sin(a) * (R + -dz), 0, R - Math.cos(a) * (R - dz), 0, 0, 0, a]; };
    // layers as bent or flat plates: [name, thickness, material, z of the outer face]
    const plate = (t, m, extra = 1) => { const s = new T3.Shape(), k = 40, pt = (u, d) => R ? [Math.sin(u * 2 * half * extra) * (R - d), R - Math.cos(u * 2 * half * extra) * (R - d)] : [u * w * extra, d]; for (let i = 0; i <= k; i++) { const q = pt(i / k - .5, 0); i ? s.lineTo(...q) : s.moveTo(...q); } for (let i = k; i >= 0; i--) s.lineTo(...pt(i / k - .5, t)); const e = new T3.ExtrudeGeometry(s, { depth: el * extra, bevelEnabled: false }); e.translate(0, 0, -el * extra / 2); e.rotateX(X90); return S.mesh(e, m); };
    P.lens = plate(1.2, App.mat('blue', { transparent: true, opacity: .55 }), 1.03); P.match = S.group(plate(.5, 'teal'), (() => { const q = plate(.5, 'olive'); q.position.z = .5; return q; })()); const pit = (R ? 2 * half * R : w) / n; P.elems = instanced(new T3.BoxGeometry(pit * .78, el * .96, 1.5), 'wax', Array.from({ length: n }, (_, i) => { const u = (i + .5) / n - .5; if (!R) return [u * w, 0, 0]; const a = u * 2 * half; return [Math.sin(a) * (R - .8), 0, R - Math.cos(a) * (R - .8), 0, -a * 1, 0]; })); P.back = plate(R ? 11 : 12, 'dark'); P.flex = S.group(...[-1, 1].map(s => S.box(w * .8, .6, 34, 'copper', [0, s * (el / 2 + 1), 30])));
    const grip = (kw, kh, z0, z1, top) => { const prof = [[1, 1, z0], [1.0, 1.02, z0 + (z1 - z0) * .16], [.86, .98, z0 + (z1 - z0) * .4], [.62, .95, z0 + (z1 - z0) * .66], [.55, .9, z1 - 6], [.34, .55, z1]], m = 48, pos = [], idx = []; prof.forEach(([a, b, z]) => { for (let i = 0; i <= m; i++) { const t = i / m * TAU, c = Math.cos(t), s = Math.sin(t), q = 2 / 3.4; pos.push(Math.sign(c) * Math.pow(Math.abs(c), q) * kw * a, Math.sign(s) * Math.pow(Math.abs(s), q) * kh * b, z); } }); for (let r = 0; r < prof.length - 1; r++) for (let i = 0; i < m; i++) { const p = r * (m + 1) + i; idx.push(p, p + 1, p + m + 1, p + 1, p + m + 2, p + m + 1); } const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return S.mesh(geo, App.mat('shell', { clip: o.cut ? [new T3.Plane(new T3.Vector3(0, 1, 0), 0)] : null })); };
    const rise = R ? R - Math.cos(half) * R : 0; P.shell = S.group(grip(w / 2 + 4, el / 2 + 5.5, rise + 1.5, 118)); P.cable = S.wire([[0, 0, 116], [0, 0, 150], [14, 8, 200], [70, 20, 250]], 4.2, 'rubber'); P.mark = S.ball(2.2, App.mat('wax', { emissive: 0xffe14d, emissiveIntensity: .7 }), [w / 2 + 2.5, 0, rise + 20]); P.shell.add(P.mark); g.add(P.lens, P.match, P.elems, P.back, P.flex, P.shell, P.cable);
    g.explode = e => { P.lens.position.z = -e * 22; P.match.position.z = 1.2 - e * 10; P.elems.position.z = 2.2 + e * 4; P.back.position.z = 3.8 + e * 20; P.flex.position.z = e * 34; P.shell.position.z = e * 62; P.cable.position.z = e * 62; }; g.explode(0); g.w = w; g.el = el; return named(g, P, {});
  }

  App.models = { probe, instanced };
})();
