// The 3D stage of the labs. Loaded after three.min.js and orbit.js.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
// The 3D stage. One renderer is shared by all stations. Worlds are in millimetres in patient axes: +x patient's left, +y back, +z head.
(function () {
  'use strict';
  const { h, View } = App, { clamp } = IL, T3 = window.THREE; let ren = null, env = null, owner = null, failed = false, scale = 1, slow = 0, fast = 0;
  function renderer() {
    if (ren || failed) return ren;
    try { ren = new T3.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { failed = true; return null; }
    ren.outputEncoding = T3.sRGBEncoding; ren.toneMapping = T3.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02; ren.localClippingEnabled = true; ren.setClearColor(0, 0);
    // light boxes of a reading room, blurred into reflections for the metal parts
    const s = new T3.Scene(), box = (x, y, z, w, d, k, c, i) => { const m = new T3.Mesh(new T3.BoxGeometry(w, d, k), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m); };
    const room = new T3.Mesh(new T3.BoxGeometry(20, 20, 20), new T3.MeshBasicMaterial({ color: 0x2b3d52, side: T3.BackSide })); s.add(room); box(0, 0, 9, 9, 9, .2, 0xffffff, 4.2); box(-9, -3, 2, .2, 7, 5, 0xcfe4ff, 3.2); box(9, 4, 1, .2, 5, 7, 0xffe9cf, 1.5); box(0, -9, 0, 12, .2, 1.6, 0xdcecff, 2.2);
    const g = new T3.PMREMGenerator(ren); env = g.fromScene(s, .03).texture; g.dispose(); return ren;
  }

  // ---------- materials ----------
  const lib = new Map(), once = (k, f) => { if (!lib.has(k)) lib.set(k, f()); return lib.get(k); };
  const lin = c => new T3.Color(c).convertSRGBToLinear();
  const std = (c, o = {}) => { const { color, emissive, ...r } = o; return new T3.MeshStandardMaterial(Object.assign({ color: lin(color === undefined ? c : color), roughness: .55, metalness: 0, envMap: env, envMapIntensity: .55, side: T3.DoubleSide }, emissive === undefined ? {} : { emissive: lin(emissive) }, r)); };
  const MAT = {
    shell: () => std(0xe8eef3, { roughness: .42 }), shell2: () => std(0xb9c8d6, { roughness: .5 }), dark: () => std(0x2b3947, { roughness: .6 }), steel: () => std(0xaeb9c4, { roughness: .28, metalness: .92 }), copper: () => std(0xd07a45, { roughness: .32, metalness: .9 }), tungsten: () => std(0x8d97a3, { roughness: .22, metalness: 1 }), moly: () => std(0x6d7681, { roughness: .4, metalness: .85 }), graphite: () => std(0x30353b, { roughness: .85 }), lead: () => std(0x59636e, { roughness: .7, metalness: .4 }),
    pad: () => std(0x33506b, { roughness: .9 }), glass: () => std(0xbfe0ff, { roughness: .05, metalness: 0, transparent: true, opacity: .16, depthWrite: false }), oil: () => std(0xe0b050, { roughness: .1, transparent: true, opacity: .13, depthWrite: false }), helium: () => std(0x6fd0ff, { roughness: .1, transparent: true, opacity: .28, depthWrite: false }), crystal: () => std(0x9fe6cf, { roughness: .15, transparent: true, opacity: .75, emissive: 0x0d5c49, emissiveIntensity: .5 }), rubber: () => std(0x4a5561, { roughness: .95 }), white: () => std(0xffffff, { roughness: .6 }), blue: () => std(0x3e97ea, { roughness: .5 }), orange: () => std(0xd8861c, { roughness: .5 }), rose: () => std(0xdd5c86, { roughness: .5 }), violet: () => std(0x9880ee, { roughness: .5 }), teal: () => std(0x1fa08f, { roughness: .5 }), olive: () => std(0x7a9f2b, { roughness: .5 }), wax: () => std(0xffe14d, { roughness: .5 }),
  };
  /** Shared material by name, or a new one when options are given: mat('steel', { clip: [planes] }). */
  function mat(n, o) { renderer(); if (!o) return once(n, MAT[n]); const m = MAT[n](), { clip, color, emissive, ...r } = o; m.setValues(r); if (color !== undefined) m.color.copy(lin(color)); if (emissive !== undefined) m.emissive.copy(lin(emissive)); if (clip) m.clippingPlanes = clip; return m; }
  // see-through tissue: bright where the surface turns away from the viewer, like a radiograph of a thin shell
  const GV = `varying vec3 vN, vP; varying float vZ; uniform float swell;
#include <clipping_planes_pars_vertex>
void main() { vec3 q = position + normal * swell, n = normal;
#ifdef USE_INSTANCING
q = (instanceMatrix * vec4(q, 1.)).xyz; n = mat3(instanceMatrix) * n;
#endif
vec4 mvPosition = modelViewMatrix * vec4(q, 1.); vN = normalize(normalMatrix * n); vP = -mvPosition.xyz; gl_Position = projectionMatrix * mvPosition; vZ = position.z;
#include <clipping_planes_vertex>
}`, GF = `uniform vec3 color; uniform float base, rim, pow_, glow; varying vec3 vN, vP;
#include <clipping_planes_pars_fragment>
void main() {
#include <clipping_planes_fragment>
float f = 1. - abs(dot(normalize(vN), normalize(vP))); float a = base + rim * pow(f, pow_); gl_FragColor = vec4(color * (glow + .75 * f), clamp(a, 0., 1.)); }`;
  function ghost(color, o = {}) { const m = new T3.ShaderMaterial({ uniforms: { color: { value: new T3.Color(color) }, base: { value: o.base === undefined ? .05 : o.base }, rim: { value: o.rim === undefined ? .55 : o.rim }, pow_: { value: o.pow || 2.4 }, glow: { value: o.glow === undefined ? .55 : o.glow }, swell: { value: o.swell || 0 } }, vertexShader: GV, fragmentShader: GF, transparent: true, depthWrite: !!o.solid, side: o.solid ? T3.FrontSide : T3.DoubleSide, blending: o.add ? T3.AdditiveBlending : T3.NormalBlending, clipping: true }); if (o.clip) m.clippingPlanes = o.clip; return m; }
  const beam = (color, a = .16, o = {}) => new T3.MeshBasicMaterial(Object.assign({ color, transparent: true, opacity: a, depthWrite: false, side: T3.DoubleSide, blending: T3.AdditiveBlending, toneMapped: false }, o));
  const lineMat = (color, a = 1) => new T3.LineBasicMaterial({ color, transparent: a < 1, opacity: a, toneMapped: false });

  // ---------- shapes ----------
  const mesh = (g, m, p, r) => { const o = new T3.Mesh(g, typeof m === 'string' ? mat(m) : m); if (p) o.position.set(...p); if (r) o.rotation.set(...r); return o; };
  const X90 = Math.PI / 2;
  const shape = {
    mesh, group: (...k) => { const g = new T3.Group(), c = k.flat().filter(Boolean); if (c.length) g.add(...c); return g; },
    box: (w, d, z, m, p, r) => mesh(new T3.BoxGeometry(w, d, z), m, p, r),
    /** Box with rounded vertical edges, extruded along z. */
    slab: (w, d, z, rad, m, p, r) => { const s = new T3.Shape(), a = w / 2, b = d / 2, q = Math.min(rad, a, b); s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b); const be = Math.min(rad * .35, z * .2, 8), g = new T3.ExtrudeGeometry(s, { depth: z - 2 * be, bevelEnabled: true, bevelSize: be, bevelThickness: be, bevelOffset: -be, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -z / 2 + be); return mesh(g, m, p, r); },
    /** Cylinder along z between radii r0 (inner, may be 0) and r1, from angle a0 through a. */
    tube: (r0, r1, z, m, p, r, a0 = 0, a = Math.PI * 2, seg = 72) => { const n = Math.max(6, Math.round(seg * a / (Math.PI * 2))), pts = r0 > 0 ? [[r0, -z / 2], [r1, -z / 2], [r1, z / 2], [r0, z / 2], [r0, -z / 2]] : [[0, -z / 2], [r1, -z / 2], [r1, z / 2], [0, z / 2]]; return shape.spin(pts, m, p, r, a0, a, n); },
    /** Profile [[radius, z], ...] turned about z. */
    spin: (pts, m, p, r, a0 = 0, a = Math.PI * 2, n = 72) => { const v = []; pts.forEach((q, i) => { v.push(new T3.Vector2(q[0], q[1])); if (i > 0 && i < pts.length - 1) v.push(new T3.Vector2(q[0] + 1e-4, q[1])); }); const g = new T3.LatheGeometry(v, n, a0, a).toNonIndexed(); g.rotateX(X90); g.computeVertexNormals(); return mesh(soft(g), m, p, r); },
    wire: (pts, rad, m, closed = false, seg) => mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map(q => new T3.Vector3(...q)), closed, 'catmullrom', .5), seg || Math.max(16, pts.length * 4), rad, 8, closed), m),
    /** Straight or polyline tube that keeps its corners. */
    /** Arrow that can be moved each frame: a.to(from, tip). */
    arrow(m, r = 3) { const g = new T3.Group(), mt = typeof m === 'string' ? mat(m) : m, sh = new T3.Mesh(new T3.CylinderGeometry(r, r, 1, 14), mt), tp = new T3.Mesh(new T3.ConeGeometry(r * 2.5, r * 7, 20), mt), up = new T3.Vector3(0, 1, 0), d = new T3.Vector3(); g.add(sh, tp); g.to = (a, b) => { d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length(), hl = Math.min(r * 7, L * .6); g.visible = L > r * .4; if (!g.visible) return g; sh.scale.y = L - hl; sh.position.y = (L - hl) / 2; tp.scale.setScalar(hl / (r * 7)); tp.position.y = L - hl / 2; g.position.set(a[0], a[1], a[2]); g.quaternion.setFromUnitVectors(up, d.divideScalar(L)); return g; }; return g; },
    pipe: (pts, rad, m) => shape.group(pts.slice(1).map((b, i) => shape.rod(pts[i], b, rad, m))),
    rod: (a, b, rad, m, r2) => { const A = new T3.Vector3(...a), B = new T3.Vector3(...b), d = B.clone().sub(A), o = mesh(new T3.CylinderGeometry(r2 === undefined ? rad : r2, rad, d.length(), 20), m); o.position.copy(A).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), d.normalize()); return o; },
    ball: (rad, m, p, s) => { const o = mesh(new T3.SphereGeometry(rad, 32, 20), m, p); if (s) o.scale.set(...s); return o; },
    line: (pts, color, a = 1) => new T3.Line(new T3.BufferGeometry().setFromPoints(pts.map(q => new T3.Vector3(...q))), lineMat(color, a)),
    segs: (pts, color, a = 1) => new T3.LineSegments(new T3.BufferGeometry().setFromPoints(pts.map(q => new T3.Vector3(...q))), lineMat(color, a)),
    /** Pyramid of a beam from a point to four corners. */
    cone: (s, c, color, a) => { const f = []; for (let i = 0; i < 4; i++) f.push(...s, ...c[i], ...c[(i + 1) % 4]); const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(f, 3)); return new T3.Mesh(g, beam(color, a)); },
    /** Flat picture in space: corner p, edges u and v (mm). draw(g, w, h) paints it. */
    screen: (w, hgt) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = hgt; const t = new T3.CanvasTexture(cv); t.encoding = T3.sRGBEncoding; t.minFilter = T3.LinearFilter; t.generateMipmaps = false; const g = new T3.PlaneGeometry(1, 1), m = new T3.Mesh(g, new T3.MeshBasicMaterial({ map: t, side: T3.DoubleSide, toneMapped: false, transparent: true })); m.cv = cv; m.g = cv.getContext('2d'); m.flush = () => { t.needsUpdate = true; }; m.place = (p, u, v) => Sh_quad(m, p, u, v); m.frustumCulled = false; return m; },
    quad: (m, p, u, v) => { const g = m.geometry; const a = g.attributes.position; [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(([s, q], i) => { const k = 1 - q; a.setXYZ(i, p[0] + u[0] * s + v[0] * k, p[1] + u[1] * s + v[1] * k, p[2] + u[2] * s + v[2] * k); }); a.needsUpdate = true; g.computeBoundingSphere(); },
    /** Move every vertex of line or cone geometry. */
    setLine(o, pts) { const n = pts.length, a = o.geometry.attributes.position; if (a.count !== n) { o.geometry.dispose(); o.geometry = new T3.BufferGeometry().setFromPoints(pts.map(q => new T3.Vector3(...q))); return; } pts.forEach((q, i) => a.setXYZ(i, ...q)); a.needsUpdate = true; o.geometry.computeBoundingSphere(); },
    setCone(o, s, c) { const f = []; for (let i = 0; i < 4; i++) f.push(...s, ...c[i], ...c[(i + 1) % 4]); o.geometry.attributes.position.array.set(f); o.geometry.attributes.position.needsUpdate = true; o.geometry.computeBoundingSphere(); },
  };
  const Sh_quad = (...a) => shape.quad(...a);
  /** Normals shared across faces that meet at less than 35 degrees, so rims stay crisp and barrels stay round. */
  function soft(g) { const p = g.attributes.position, n = g.attributes.normal, map = new Map(), key = i => `${Math.round(p.getX(i) * 50)},${Math.round(p.getY(i) * 50)},${Math.round(p.getZ(i) * 50)}`; for (let i = 0; i < p.count; i++) { const k = key(i); if (!map.has(k)) map.set(k, []); map.get(k).push(i); } const out = new Float32Array(n.count * 3); for (const L of map.values()) for (const i of L) { let x = 0, y = 0, z = 0; for (const j of L) { const d = n.getX(i) * n.getX(j) + n.getY(i) * n.getY(j) + n.getZ(i) * n.getZ(j); if (d > .82) { x += n.getX(j); y += n.getY(j); z += n.getZ(j); } } const l = Math.hypot(x, y, z) || 1; out[i * 3] = x / l; out[i * 3 + 1] = y / l; out[i * 3 + 2] = z / l; } g.setAttribute('normal', new T3.BufferAttribute(out, 3)); return g; }

  // ---------- the view ----------
  /** o: { eye, at, up, fov, tall (width/height below which the view widens, 1.15), min, max (mm), hint, tick(t, dt) returns true to keep moving, onPick(hit, phase) } */
  class Stage3D extends View {
    constructor(o = {}) {
      super('scene', o); const r = renderer(); this.scene = new T3.Scene(); this.cam = new T3.PerspectiveCamera(o.fov || 32, 1, 10, 30000); this.cam.up.set(...(o.up || [0, 0, 1])); this.cam.position.set(...(o.eye || [900, -2600, 1500])); this.tags = []; this.dirty = true; this.home = [o.eye, o.at]; this.ray = new T3.Raycaster();
      this.scene.add(this.hemi = new T3.HemisphereLight(0xdcecff, 0x1a2c40, .5)); const up = this.cam.up, key = new T3.DirectionalLight(0xffffff, 1.5); key.position.set(-900, -1600, 1800); if (o.up && o.up[1] < 0) key.position.set(-900, -2200, 900); this.scene.add(key); const fill = new T3.DirectionalLight(0x9cc7ff, .5); fill.position.set(1500, 700, 300); this.scene.add(fill); this.scene.environment = env;
      if (!r) { this.message('This browser cannot open a 3D view (WebGL is off or unavailable). The films and charts still work.'); return; }
      if (owner && owner !== this) owner.release(); owner = this; this.el.prepend(ren.domElement); ren.domElement.style.touchAction = 'none'; this.ctl = new T3.OrbitControls(this.cam, ren.domElement); this.ctl.enableDamping = !App.still.matches; this.ctl.dampingFactor = .12; this.ctl.target.set(...(o.at || [0, 0, 1100])); this.ctl.minDistance = o.min || 200; this.ctl.maxDistance = o.max || 9000; this.ctl.zoomSpeed = .7; this.ctl.rotateSpeed = .8; if (o.pan === false) this.ctl.enablePan = false; this.ctl.update(); this.ctl.addEventListener('change', () => { this.dirty = true; });
      if (o.hint) this.el.append(h('div.hint', null, o.hint)); this.loop = this.loop.bind(this); this.last = performance.now(); this.raf = requestAnimationFrame(this.loop);
      const E = this.el; let drag = null; E.addEventListener('pointerdown', e => { if (e.target.closest('.tag3.hot')) return; const g = this.grab && this.grab(e); if (g) { drag = g; this.ctl.enabled = false; E.setPointerCapture(e.pointerId); e.preventDefault(); } }, true); E.addEventListener('pointermove', e => { if (drag) { drag.move(e); this.dirty = true; } else if (this.over) this.over(e); }); const up_ = () => { if (drag) { if (drag.up) drag.up(); drag = null; this.ctl.enabled = true; } }; E.addEventListener('pointerup', up_); E.addEventListener('pointercancel', up_);
      E.addEventListener('dblclick', () => this.look(...this.home));
    }
    add(...o) { this.scene.add(...o.flat().filter(Boolean)); this.dirty = true; return o[0]; }
    /** Text that follows a point. pos: [x,y,z] or function; click makes it a button. */
    tag(text, pos, o = {}) { const e = h('div.tag3' + (o.click ? '.hot' : ''), o.click ? { role: 'button', tabindex: 0, onclick: o.click, onkeydown: ev => { if (ev.key === 'Enter') o.click(); } } : null, text), t = { e, pos, parent: o.on, side: o.side, hide: false, set text(v) { e.textContent = v; } }; this.el.append(e); this.tags.push(t); this.dirty = true; return t; }
    clearTags() { this.tags.forEach(t => t.e.remove()); this.tags = []; }
    invalidate() { this.dirty = true; }
    size() { if (!this.ctl) return; const k = Math.min(this.dpr, 2) * (App.quality === 'low' ? .6 : App.quality === 'high' ? 1 : scale); ren.setPixelRatio(k); ren.setSize(this.w, this.h, false); ren.domElement.style.width = this.w + 'px'; ren.domElement.style.height = this.h + 'px'; const a = this.w / this.h, f = this.o.fov || 32; this.cam.aspect = a; const need = this.o.tall || 1.15; this.cam.fov = a < need ? 2 * Math.atan(Math.tan(f * Math.PI / 360) * need / a) * 180 / Math.PI : f; this.cam.updateProjectionMatrix(); this.dirty = true; }
    /** Fly the camera to a new place. */
    look(eye, at, ms = 700) { if (!eye || !this.ctl) return; const a = this.cam.position.clone(), b = new T3.Vector3(...eye), c = this.ctl.target.clone(), d = new T3.Vector3(...(at || c.toArray())); if (App.still.matches || !ms) { this.cam.position.copy(b); this.ctl.target.copy(d); this.dirty = true; return; } this.fly = { t0: performance.now(), ms, a, b, c, d }; }
    loop(now) {
      if (this.gone) return; this.raf = requestAnimationFrame(this.loop); if (!this.w || document.hidden) { this.last = now; return; } const dt = Math.min(.1, (now - this.last) / 1000), raw = now - this.last; this.last = now;
      if (this.fly) { const f = this.fly, u = clamp((now - f.t0) / f.ms, 0, 1), k = u * u * (3 - 2 * u); this.ctl.target.lerpVectors(f.c, f.d, k); const v0 = f.a.clone().sub(f.c), v1 = f.b.clone().sub(f.d), l = v0.length() * (1 - k) + v1.length() * k; this.cam.position.copy(v0.lerp(v1, k).setLength(l).add(this.ctl.target)); this.dirty = true; if (u >= 1) this.fly = null; }
      this.ctl.update(); const moving = this.o.tick && this.o.tick(now / 1000, dt); if (moving) this.dirty = true; if (!this.dirty) { slow = 0; return; } this.dirty = false; ren.render(this.scene, this.cam); this.place();
      // keep it smooth: trade resolution for speed when frames run long, and give it back when there is room
      if (App.quality === 'auto' || !App.quality) { if (raw > 30 && raw < 250) { slow++; fast = 0; } else { fast++; slow = Math.max(0, slow - .5); } if (slow > 24 && scale > .55) { scale = Math.max(.55, scale - .15); slow = 0; this.size(); } else if (fast > 900 && scale < 1) { scale = Math.min(1, scale + .1); fast = 0; this.size(); } }
    }
    place() {
      const v = new T3.Vector3(), show = []; for (const t of this.tags) { const p = t.hide ? null : typeof t.pos === 'function' ? t.pos() : t.pos; if (!p) { t.e.style.visibility = 'hidden'; continue; } v.set(...p); if (t.parent) t.parent.localToWorld(v); v.project(this.cam); if (!(v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1)) { t.e.style.visibility = 'hidden'; continue; } t.x = (v.x + 1) / 2 * this.w; t.y = (1 - v.y) / 2 * this.h; if (!t.tw) t.tw = t.e.offsetWidth; t.e.style.visibility = ''; show.push(t); }
      const plate = this.o.plate && this.w > 420; if (plate !== this.plated) { this.plated = plate; this.tags.forEach(t => { t.e.classList.toggle('plate', plate); t.tw = 0; }); if (!plate && this.lead) this.lead.replaceChildren(); }
      if (!plate) { const put = []; for (const t of show) { const tw = t.tw || (t.tw = t.e.offsetWidth), a = t.side === 'left' ? tw : t.side === 'right' ? 0 : tw / 2, x = clamp(t.x, Math.min(a + 4, this.w / 2), Math.max(this.w - (tw - a) - 4, this.w / 2)); const Y = v => clamp(v, 14, Math.max(14, this.h - 14)); let y = Y(t.y); for (let n = 0; n < 6; n++) { const o = put.find(q => x - a < q[0] + q[2] + 3 && x - a + tw > q[0] - 3 && Math.abs(y - q[1]) < 20); if (!o) break; y = o[1] + (t.y >= o[1] || o[1] < 36 ? 21 : -21); } y = Y(y); put.push([x - a, y, tw]); t.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${t.side === 'left' ? '-100%' : t.side === 'right' ? '0' : '-50%'},-50%)`; } return; }
      // names stand in two columns at the edges, each with a line to its part, as on an anatomy plate
      if (!this.lead) this.el.append(this.lead = App.s('svg', { class: 'lead' })); show.sort((a, b) => a.x - b.x); const m = Math.ceil(show.length / 2), out = []; [show.slice(0, m), show.slice(m)].forEach((L, side) => { L.sort((a, b) => a.y - b.y); const gap = Math.min(24, (this.h - 60) / Math.max(1, L.length)); let y = 30; for (const t of L) { t.ly = Math.max(y, t.y); y = t.ly + gap; } let lim = this.h - 34; for (let i = L.length - 1; i >= 0; i--) { L[i].ly = Math.min(L[i].ly, lim); lim = L[i].ly - gap; } for (const t of L) { const tw = t.tw || (t.tw = t.e.offsetWidth), lx = side ? this.w - 10 - tw : 10; t.e.style.transform = `translate(${lx.toFixed(1)}px,${t.ly.toFixed(1)}px) translate(0,-50%)`; const x0 = side ? lx - 4 : lx + tw + 4, k = side ? -16 : 16; out.push(App.s('path', { d: `M${x0.toFixed(1)} ${t.ly.toFixed(1)}h${k}L${t.x.toFixed(1)} ${t.y.toFixed(1)}` }), App.s('circle', { cx: t.x.toFixed(1), cy: t.y.toFixed(1), r: 2 })); } }); this.lead.replaceChildren(...out);
    }
    /** Ray under the pointer. */
    aim(e) { const p = this.local(e); this.ray.setFromCamera(new T3.Vector2(p[0] / this.w * 2 - 1, 1 - p[1] / this.h * 2), this.cam); return this.ray; }
    hit(e, objs) { return this.aim(e).intersectObjects([].concat(objs), true)[0]; }
    /** Where the pointer meets a plane: point p, normal n. */
    onPlane(e, p, n) { const r = this.aim(e).ray, N = new T3.Vector3(...n), d = N.dot(r.direction); if (Math.abs(d) < 1e-4) return null; const t = N.dot(new T3.Vector3(...p).sub(r.origin)) / d; return t > 0 ? r.at(t, new T3.Vector3()).toArray() : null; }
    /** Parameter along the line p + t d closest to the pointer ray. */
    along(e, p, d) { const r = this.aim(e).ray, u = new T3.Vector3(...d).normalize(), w = new T3.Vector3(...p).sub(r.origin), b = u.dot(r.direction), q = 1 - b * b; return q < 1e-4 ? null : (b * r.direction.dot(w) - u.dot(w)) / q; }
    release() { if (this.ctl) { this.ctl.dispose(); this.ctl = null; } cancelAnimationFrame(this.raf); }
    remove() { super.remove(); this.release(); if (owner === this) owner = null; this.scene.traverse(o => { if (o.geometry && !o.geometry.keep) o.geometry.dispose(); if (o.isMesh && o.material && o.material.isShaderMaterial && !o.material.keep) o.material.dispose(); if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); } }); if (ren) ren.renderLists.dispose(); }
  }

  // ---------- the patient's surfaces ----------
  const geos = new Map(), toGeo = m => { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new T3.BufferAttribute(m.nor, 3)); g.setIndex(new T3.BufferAttribute(m.idx, 1)); g.keep = true; return g; };
  const once3 = (key, f) => { if (!geos.has(key)) { const p = f(); geos.set(key, p); p.catch(() => geos.delete(key)); } return geos.get(key); };
  const BOX = { trunk: [-205, 205, -118, 125, 848, 1500], head: [-84, 84, -112, 108, 1480, 1752], all: [-205, 205, -118, 125, 848, 1752] };
  const body = {
    skin: (pose = 'down', s = 7) => once3('skin' + pose + s, () => App.pool.run('mesh.skin', { pose, s }, { pri: 3 }).then(toGeo)),
    /** Surfaces of up to four sets of organs: [['liver'], ['bone']], ... resolves to geometries in the same order. */
    organs: (sets, o = {}) => { const s = o.s || 3, box = o.box || BOX[o.region || 'trunk'], opts = { findings: (o.findings || []).slice().sort(), region: o.region || 'trunk' }; return once3(JSON.stringify([sets, s, box, opts]), () => App.pool.run('mesh.groups', { sets, box, s, opts: o.region === 'all' ? { findings: opts.findings } : opts, relax: 1 }, { pri: 1 }).then(r => r.map(toGeo))); },
  };
  const LOOK = { skin: ['#9cc4e6', { base: .035, rim: .5, pow: 2.6 }], bone: ['#f2ead6', { base: .3, rim: .6, pow: 1.4 }], lung: ['#9fc6d8', { base: .05, rim: .4 }], heart: ['#e0605a', { base: .28, rim: .6 }], art: ['#ff5f57', { base: .6, rim: .5 }], vein: ['#5c8dff', { base: .5, rim: .5 }], portal: ['#a07cff', { base: .5, rim: .5 }], pulm: ['#7f9dff', { base: .4, rim: .5 }], liver: ['#c8704f', { base: .2, rim: .6 }], kidney: ['#d8736a', { base: .3, rim: .6 }], spleen: ['#a85a86', { base: .25, rim: .6 }], panc: ['#e8b45f', { base: .35, rim: .5 }], gut: ['#d79a78', { base: .1, rim: .4 }], urine: ['#ffe27a', { base: .3, rim: .5 }], bile: ['#8fd05c', { base: .5, rim: .5 }], brain: ['#d9b7b0', { base: .2, rim: .6 }], csf: ['#7fd4ff', { base: .2, rim: .5 }], muscle: ['#b4544c', { base: .1, rim: .4 }], airway: ['#c9f0ff', { base: .2, rim: .5 }], metal: ['#e8f0f7', { base: .9, rim: .4 }], prost: ['#e5a0c0', { base: .4, rim: .5 }] };
  /** Add the see-through patient to a stage. o: { pose, skin, organs: ['bone', ...], region, findings, clip, opacity } Returns a group with .parts */
  function patient(stage, o = {}) {
    const g = new T3.Group(); g.parts = {}; const put = (k, geo, order) => { if (stage.gone) return; const [c, q] = LOOK[k] || LOOK.skin, m = new T3.Mesh(geo, ghost(c, Object.assign({ clip: o.clip }, q, o.look && o.look[k]))); m.renderOrder = order; g.add(m); g.parts[k] = m; stage.dirty = true; };
    const jobs = []; if (o.skin !== false) jobs.push(body.skin(o.pose || 'down', o.skinS || 7).then(geo => put('skin', geo, 9))); const L = o.organs || []; for (let i = 0; i < L.length; i += 4) { const part = L.slice(i, i + 4); jobs.push(body.organs(part.map(k => [k]), o).then(gs => gs.forEach((geo, j) => put(part[j], geo, 3 + (part[j] === 'lung' ? 2 : 0))))); } g.ready = Promise.all(jobs); g.ready.catch(e => { if (e !== App.STALE) console.error(e); }); stage.add(g); return g;
  }
  Object.assign(App, { Stage3D, THREE: T3, mat, ghost, beam, shape, body, patient3d: patient, LOOK, get renderer() { return ren; }, get resolution() { return scale; }, quality: App.store.get('quality', 'auto') });
})();
