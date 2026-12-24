// Machines from ../assets/bench at work inside a lab.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const ALIAS = {xrcarm:"carm",usprobe:"probe",usstack:"stack"}, by = o => new Proxy(o, { get: (t, k) => t[ALIAS[k] || k], has: (t, k) => (ALIAS[k] || k) in t });
  App.siteId = m => ALIAS[m] || m; App.asm = by(window.MACHINES); App.parts = by(window.WORDS); App.partInfo = (asm, id) => ((App.parts[asm] || {}).p || {})[id] || { n: id, w: '' };
  class BenchView extends App.View {
    constructor(o) { super('bench', { label: '3D model. Drag to turn, scroll to zoom, click a part for its description.' }); this.B = new Bench(this.el, o); }
    size() { this.B.set({ quality: App.quality }); this.B.resize(); }
    remove() { this.B.dispose(); super.remove(); }
  }

  App.BenchView = BenchView;
})();
// A machine at work: the detailed model of a machine inside a lab, together with what the lab adds to it (photons, field lines, a patient).
//   c.machine(area, {
//     parts:  { xrtube: { at, rot, only: [ids], skip: [ids], whole: [ids], solid: [ids], set: { sizes for its build } }, xrcoll: { at } }   one machine or several; whole: never cut; solid: never made of glass
//             { ct2: { of: 'ct', later: true } }   a second copy, built only when bring('ct2') is called; flows: ['x']: flows it brings along, then named 'machine.x'
//     frames: { own frames }, extra(K): parts of the lab's own (part ids 'lab.x', described in info)
//     world:  { at: [x, y, z], rot: [degrees] }   where the lab's own axes sit in the model
//     view, floor, cut, light, ao, dot            as in App.asm
//     set:    { cut: 'half', hide: Set, ... }     first state of the bench
//     names:  ['xrtube.track', ...]               parts that carry a name
//     info:   { 'lab.x': { n, w }, xrtube: id => ({ ... }), 'xrtube.track': () => ({ d }) }   words laid over those of the machine, hint, tick(t, dt) -> 0 nothing moved, 1 something of the lab moved, 2 a part moved (shadows are drawn again) })
(function () {
  'use strict';
  const { h, s, inline } = App, T3 = App.THREE, D = Math.PI / 180, ray = new T3.Raycaster();

  /** Put a machine, or some of its parts, on a bench that holds several. Part ids become 'machine.part'. */
  App.put = (K, m, q = {}) => { const d = App.asm[q.of || m], k = Object.create(K), old = {}; k.part = (id, o, fn) => (q.only && !q.only.includes(id)) || (q.skip && q.skip.includes(id)) ? null : K.part(m + '.' + id, { ...o, frame: m + ':' + (o.frame && d.frames && d.frames[o.frame] ? o.frame : 'base'), sys: m + '.' + o.sys, group: m, lay: false, nest: undefined, ...(q.whole && q.whole.includes(id) ? { cut: false } : {}), ...(q.solid && q.solid.includes(id) ? { shell: false } : {}), ...q.o }, fn); k.flow = f => q.flows && q.flows.includes(f.id) && K.flow({ ...f, id: m + '.' + f.id, frame: m + ':' + (f.frame || 'base'), parts: (f.parts || []).map(p => m + '.' + p), look: undefined, paths: f.paths && f.paths.map(L => L.frame ? { ...L, frame: m + ':' + L.frame } : L) }); k.beam = () => ({}); for (const n in q.set) { old[n] = d[n]; d[n] = q.set[n]; } try { d.build.call(d, k); } finally { Object.assign(d, old); } };
  App.mix = o => { const frames = { ...o.frames }; for (const m in o.parts) { const q = o.parts[m], f = App.asm[q.of || m].frames || {}; frames[m + ':base'] = { at: q.at, rot: q.rot }; for (const n in f) frames[m + ':' + n] = { ...f[n], at: q.at, rot: q.rot }; } return { id: 'work', unit: 1, floor: null, systems: [], ...o, frames, build(K) { for (const m in o.parts) if (!o.parts[m].later) App.put(K, m, o.parts[m]); if (o.extra) o.extra(K); } }; };
  // App.labOf: the chapter in which a machine can be taken apart, given by js/course.js

  App.WorkView = class extends App.BenchView {
    constructor(o) {
      super({ name: id => this.info(id).n, columns: [o.top || 32, o.bottom || 36], onPick: id => this.card(id), onPlace: () => this.placeMarks(), tick: (t, dt) => o.tick && !this.gone ? o.tick(t, dt) : 0 }); this.job = o; this.marks = []; this.el.classList.add('work'); this.world = new T3.Group();
      const B = this.B; if (!B.r) { this.message('This browser cannot open a 3D view (WebGL is off or unavailable). The films and charts still work.'); return; }
      B.load(this.def = App.mix(o)); const w = o.world || {}; if (w.at) this.world.position.set(...w.at); if (w.rot) this.world.rotation.set(...w.rot.map(v => v * D)); B.root.add(this.world); B.root.updateMatrixWorld(true); B.set({ names: o.names || false, ...o.set }, true); B.home(0); if (o.hint) this.el.append(this.hint = h('div.hint', null, o.hint));
      // Dragging something of the lab: grab(e) answers { move(e), up() }, or nothing if the pointer is not on it. A press that does not move stays a click.
      const E = this.el; let d = null; const end = e => { if (!d) return; const q = d; d = null; B.ctl.enabled = true; if (q.on && q.g.up) q.g.up(e); };
      E.addEventListener('pointerdown', e => { const g = this.grab && e.target === B.cv && !e.button && this.grab(e); if (!g) return; d = { g, x: e.clientX, y: e.clientY }; B.ctl.enabled = false; B.cv.setPointerCapture(e.pointerId); }, true);
      E.addEventListener('pointermove', e => { if (!d || !d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return; d.on = true; d.g.move(e); }); E.addEventListener('pointerup', end); E.addEventListener('pointercancel', end);
    }
    info(id) { const [m, p] = id.split('.'), q = this.job.parts[m], I = this.job.info || {}, f = x => typeof x === 'function' ? x(p) : x; return { ...(q ? App.partInfo(q.of || m, p) : { n: id, w: '' }), ...f(I[m]), ...f(I[id]) }; }
    /** Build parts of a machine again with other sizes, or parts of the lab's own (m = 'lab'). */
    again(m, ids, set) { if (!this.ok) return; const q = this.job.parts[m]; if (q) q.set = { ...q.set, ...set }; this.B.rebuild(ids ? ids.map(i => m + '.' + i) : [...this.B.by.keys()].filter(i => i.startsWith(m + '.')), k => q ? App.put(k, m, q) : this.job.extra(k)); }
    /** Build a machine that was left out at first. */
    bring(m) { const q = this.job.parts[m]; if (!this.ok || !q.later) return; q.later = false; this.B.grow(k => App.put(k, m, q)); }
    // what labs written for the plain stage expect
    get ok() { return !!this.B.r; } get scene() { return this.world; } set dirty(v) { this.B.touch(false); } get dirty() { return false; }
    invalidate(shade) { if (this.ok) this.B.touch(!!shade); }
    own(...L) { L.forEach(x => x.traverse(k => { if (k.material) k.userData.own = true; k.layers.set(0); })); return L; }
    /** Things of the lab, in the lab's own axes. */
    add(...o) { const L = o.flat().filter(Boolean); if (L.length) this.world.add(...this.own(...L)); this.invalidate(); return L[0]; }
    /** The same, but fixed to a frame or a part of the machine and in its axes. */
    ride(on, ...o) { if (this.ok) (this.B.frames[on] || this.B.by.get(on)).g.add(...this.own(...o)); return o[0]; }
    /** Hold a machine (or one frame of it, 'machine:frame') in another place: M carries its axes into those of the lab. */
    carry(m, M) { if (!this.ok) return; const p = new T3.Vector3(), q = new T3.Quaternion(), k = new T3.Vector3(); this.world.updateMatrix(); new T3.Matrix4().multiplyMatrices(this.world.matrix, M).decompose(p, q, k); for (const n in this.B.frames) if (n === m || n.startsWith(m + ':')) { const f = this.B.frames[n]; f.at.copy(p); f.base.copy(q); f.g.position.copy(p); f.g.quaternion.copy(q); } this.B.touch(true); }
    /** The ray under the pointer, in the axes of the lab. */
    aim(e) { const r = this.B.cv.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, this.B.cam); this.world.updateWorldMatrix(true, false); return ray.ray.clone().applyMatrix4(new T3.Matrix4().copy(this.world.matrixWorld).invert()); }
    /** What the pointer meets first among some objects of the lab; its point is in the axes of the lab. */
    hit(e, objs) { this.aim(e); const k = ray.intersectObjects([].concat(objs), true)[0]; if (k) k.point = this.world.worldToLocal(k.point.clone()); return k; }
    /** Where the pointer meets a plane, and how far along a line it points. */
    onPlane(e, p, n) { const r = this.aim(e), N = new T3.Vector3(...n), q = r.direction.dot(N); if (Math.abs(q) < 1e-6) return null; const t = new T3.Vector3(...p).sub(r.origin).dot(N) / q; return t > 0 ? r.at(t, new T3.Vector3()).toArray() : null; }
    along(e, p, a) { const r = this.aim(e), A = new T3.Vector3(...a).normalize(), w = new T3.Vector3(...p).sub(r.origin), b = A.dot(r.direction), c = 1 - b * b; return Math.abs(c) < 1e-6 ? 0 : (b * r.direction.dot(w) - A.dot(w)) / c; }
    /** The id of the part under the pointer. */
    under(e) { const r = this.B.cv.getBoundingClientRect(), a = this.B.pick(e.clientX - r.left, e.clientY - r.top); return a ? a.id : ''; }
    look(eye, at, ms = 700) { if (!this.ok) return; const f = p => this.world.localToWorld(new T3.Vector3(...p)).toArray(); this.B.look(f(eye), f(at), ms); }
    /** Words that follow a point of the lab's axes. pos: [x, y, z] or a function that returns it, or null to hide them. */
    tag(text, pos, o = {}) { const e = h('div.tag3.wm', null, text), t = { e, pos, on: o.on, hide: false, set text(v) { if (e.textContent !== v) { e.textContent = v; t.w = 0; } } }; this.el.append(e); this.marks.push(t); return t; }
    clearTags() { this.marks.forEach(t => t.e.remove()); this.marks = []; }
    placeMarks() { const B = this.B, put = [], v = new T3.Vector3(); for (const t of this.marks) { const p = t.hide ? null : typeof t.pos === 'function' ? t.pos() : t.pos; if (!p) { t.e.style.visibility = 'hidden'; continue; } (t.on || this.world).localToWorld(v.set(...p)); v.project(B.cam); if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) { t.e.style.visibility = 'hidden'; continue; } if (!t.w) t.w = t.e.offsetWidth; const x = Math.max(t.w / 2 + 4, Math.min(B.w - t.w / 2 - 4, (v.x + 1) / 2 * B.w)); let y = (1 - v.y) / 2 * B.h; for (let n = 0; n < 5; n++) { const q = put.find(r => Math.abs(r[0] - x) < (r[2] + t.w) / 2 + 3 && Math.abs(r[1] - y) < 20); if (!q) break; y = q[1] + (y >= q[1] ? 21 : -21); } put.push([x, y, t.w]); t.e.style.visibility = ''; t.e.style.transform = `translate(${(x - t.w / 2).toFixed(1)}px,${(y - 10).toFixed(1)}px)`; } }
    /** A part was clicked: say what it is, and offer to go to it in the lab where the machine comes apart. */
    card(id, again) {
      const B = this.B; if (this.cd) { this.cd.remove(); this.cd = null; } if (this.hint) this.hint.classList.add('gone'); if (!id || id === B.S.sel && !again) { B.set({ sel: null }); return; } B.set({ sel: id }); const i = this.info(id), [g, p] = id.split('.'), q = this.job.parts[g], m = q && (q.of || g), lab = m && App.labOf(m), shut = () => this.card(null);
      this.el.append(this.cd = h('div.wcard', { role: 'status' }, h('button.x', { type: 'button', 'aria-label': 'Close', onclick: shut }, s('svg', { viewBox: '0 0 16 16', width: 13, height: 13, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round' }, s('path', { d: 'M3 3l10 10M13 3L3 13' }))), h('b', null, i.n), h('p', { html: inline(i.w || '') }), i.d ? h('table', null, h('tbody', null, i.d.slice(0, 2).map(([a, b]) => h('tr', null, h('th', { scope: 'row', html: inline(a) }), h('td', { html: inline(b) }))))) : null, lab ? h('button.btn.sm', { type: 'button', onclick: () => App.go(lab, `m=${App.siteId(m)}&open=1&part=${p}`) }, 'Take it apart') : null));
    }
    /** Settings have changed: write the open card again. */
    fresh() { if (this.cd && this.B.S.sel) this.card(this.B.S.sel, true); }
    remove() { this.gone = true; super.remove(); }
  };
})();
