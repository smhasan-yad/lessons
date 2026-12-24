// What a device does, on top of the bench (bench.js): bend and blow up parts, thread them along a path, stain them, take them away and bring them back.
// A model describes its use in MACHINES.x.use, the words are in WORDS.x.use:
//   use: {
//     legs: 6,                     steps - 1. The moment u runs from 0 to legs; every whole number is a step of the words
//     at(B, u, s) { ... },         put every part where it belongs at moment u with the settings s. Same u and s must give the same picture, whatever came before
//     set: [{ k, t, v, list: [[value, 'Name'], ...] } or { k, t, v, min, max, step, unit }],     what the visitor can choose
//     read(u, s) -> [['Pressure', '8 atm'], ...]     live numbers
//     cut: 'half', only: ['artery'], without: ['ruler'], secs: [2, 3, ...], look: [{ focus, dir }, ...], flow(u, s) -> id of a flow or ''
//   }
(function () {
  'use strict';
  const T3 = window.THREE, P = Bench.prototype, V = () => new T3.Vector3(), clamp = (v, a, b) => v < a ? a : v > b ? b : v, tc = new T3.Color();
  /** Share of the way from a to b at u, soft at both ends: B.leg(u, 2, 3) is 0 up to step 2 and 1 from step 3 on. */
  const leg = (u, a, b) => { const k = clamp((u - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const soft = P.leg = leg; Bench.leg = leg;

  const rest = a => a.rest || (a.rest = a.meshes.map(m => ({ p: m.geometry.attributes.position.array.slice(), n: m.geometry.attributes.normal.array.slice(), c: m.geometry.attributes.color ? m.geometry.attributes.color.array.slice() : null })));
  const seal = (B_, a, B, f) => { a.box = B; a.corners = [0, 1, 2, 3, 4, 5, 6, 7].map(k => V().set(k & 1 ? B.max.x : B.min.x, k & 2 ? B.max.y : B.min.y, k & 4 ? B.max.z : B.min.z)); if (!a.pin0) a.pin0 = a.pin.clone(); if (f) { const o = [0, 0, 0]; f(a.pin0.x, a.pin0.y, a.pin0.z, o); a.pin.set(o[0], o[1], o[2]); } else a.pin.copy(a.pin0); B_.touch(true); };
  const shut = (g, m, B) => { g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingBox(); g.boundingSphere = null; g.computeBoundingSphere(); if (g.boundingBox.min.x <= g.boundingBox.max.x) { m.updateMatrix(); B.union(g.boundingBox); } };
  /** Change the shape of a part. f(x, y, z, o): where the point x, y, z of the part, as it was built, goes; written to o[0..2]. f = null: back to the built shape. key: a text that names this shape; the same key again costs nothing. Give each solid enough steps along the way it bends. */
  P.morph = function (id, f, key) {
    const a = this.by.get(id); if (!a || key !== undefined && f && a.key_ === key) return; a.key_ = f ? key : undefined; const R = rest(a), o = [0, 0, 0], u = [0, 0, 0], w = [0, 0, 0], e = Math.max(a.size, 1e-6) * 2e-4, B = new T3.Box3().makeEmpty();
    a.meshes.forEach((m, i) => {
      const g = m.geometry, X = g.attributes.position.array, N = g.attributes.normal.array, p = R[i].p, n = R[i].n;
      if (!f) { X.set(p); N.set(n); } else for (let k = 0; k < p.length; k += 3) {
        const x = p[k], y = p[k + 1], z = p[k + 2], a1 = n[k], b1 = n[k + 1], c1 = n[k + 2]; f(x, y, z, o); const ox = o[0], oy = o[1], oz = o[2];
        // two directions in the surface, followed to where they go, give the new normal
        let tx, ty, tz; if (Math.abs(a1) < .7) { tx = 0; ty = c1; tz = -b1; } else { tx = -c1; ty = 0; tz = a1; } const l = e / (Math.hypot(tx, ty, tz) || 1); tx *= l; ty *= l; tz *= l; const sx = b1 * tz - c1 * ty, sy = c1 * tx - a1 * tz, sz = a1 * ty - b1 * tx;
        f(x + tx, y + ty, z + tz, u); f(x + sx, y + sy, z + sz, w); const ux = u[0] - ox, uy = u[1] - oy, uz = u[2] - oz, wx = w[0] - ox, wy = w[1] - oy, wz = w[2] - oz; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const q = Math.hypot(nx, ny, nz);
        X[k] = ox; X[k + 1] = oy; X[k + 2] = oz; if (q > 1e-20) { N[k] = nx / q; N[k + 1] = ny / q; N[k + 2] = nz / q; }
      }
      shut(g, m, B);
    });
    seal(this, a, B, f);
  };
  /** Put a long device on a path (Kit.track). The device is built along x with its tip at x = 0 and its body towards -x. s: where the tip is.
      o: twist (degrees), pre(x, y, z, o): its own change of shape before that, key: see morph, rigid: x of the point that rides on the path while the part stays stiff (hubs, needles) */
  P.thread = function (id, T, s, o = {}) {
    const q = new Array(12), tw = (o.twist || 0) * Math.PI / 180, C = Math.cos(tw), S = Math.sin(tw), pre = o.pre, stiff = o.rigid !== undefined, k = [0, 0, 0], k1 = [0, 0, 0], k2 = [0, 0, 0];
    const put = (x, y, z, r) => { if (pre) { pre(x, y, z, k); x = k[0]; y = k[1]; z = k[2]; } T.at(s + (stiff ? o.rigid : x), q); const d = stiff ? x - o.rigid : 0, v = y * C - z * S, w = y * S + z * C; r[0] = q[0] + q[9] * d + q[3] * v + q[6] * w; r[1] = q[1] + q[10] * d + q[4] * v + q[7] * w; r[2] = q[2] + q[11] * d + q[5] * v + q[8] * w; };
    for (const i of [].concat(id)) {
      const a = this.by.get(i); if (!a || o.key !== undefined && a.key_ === o.key) continue; a.key_ = o.key; const R = rest(a), e = Math.max(a.size, 1e-6) * 2e-4, B = new T3.Box3().makeEmpty();
      a.meshes.forEach((m, j) => {
        const g = m.geometry, X = g.attributes.position.array, N = g.attributes.normal.array, p = R[j].p, n = R[j].n; let last = NaN; if (stiff) T.at(s + o.rigid, q);
        for (let c = 0; c < p.length; c += 3) {
          let x = p[c], y = p[c + 1], z = p[c + 2], a1 = n[c], b1 = n[c + 1], c1 = n[c + 2];
          if (pre) {                                                                                  // its own shape first: normal from two directions in the surface
            let tx, ty, tz; if (Math.abs(a1) < .7) { tx = 0; ty = c1; tz = -b1; } else { tx = -c1; ty = 0; tz = a1; } const l = e / (Math.hypot(tx, ty, tz) || 1); tx *= l; ty *= l; tz *= l; const sx = b1 * tz - c1 * ty, sy = c1 * tx - a1 * tz, sz = a1 * ty - b1 * tx;
            pre(x, y, z, k); pre(x + tx, y + ty, z + tz, k1); pre(x + sx, y + sy, z + sz, k2); x = k[0]; y = k[1]; z = k[2]; const ux = k1[0] - x, uy = k1[1] - y, uz = k1[2] - z, wx = k2[0] - x, wy = k2[1] - y, wz = k2[2] - z, nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, h = Math.hypot(nx, ny, nz); if (h > 1e-20) { a1 = nx / h; b1 = ny / h; c1 = nz / h; }
          }
          let d = 0; if (stiff) d = x - o.rigid; else if (x !== last) { T.at(s + x, q); last = x; } const v = y * C - z * S, w = y * S + z * C, nv = b1 * C - c1 * S, nw = b1 * S + c1 * C;
          X[c] = q[0] + q[9] * d + q[3] * v + q[6] * w; X[c + 1] = q[1] + q[10] * d + q[4] * v + q[7] * w; X[c + 2] = q[2] + q[11] * d + q[5] * v + q[8] * w; N[c] = q[9] * a1 + q[3] * nv + q[6] * nw; N[c + 1] = q[10] * a1 + q[4] * nv + q[7] * nw; N[c + 2] = q[11] * a1 + q[5] * nv + q[8] * nw;
        }
        shut(g, m, B);
      });
      seal(this, a, B, put);
    }
  };
  /** Stain a part. c: a colour with a share k (0 to 1), or f(x, y, z, rgb) that changes rgb (linear, 0 to 1) in place. null: as built */
  P.tint = function (id, c, k = 1) {
    for (const i of [].concat(id)) { const a = this.by.get(i); if (!a) continue; const R = rest(a), t = [0, 0, 0]; if (typeof c === 'string') tc.set(c).convertSRGBToLinear(); const T = [tc.r, tc.g, tc.b];
      a.meshes.forEach((m, j) => { const A = m.geometry.attributes.color, q = R[j].c, p = R[j].p; if (!q) return; const X = A.array; if (!c) X.set(q); else if (typeof c === 'string') for (let v = 0; v < q.length; v++) X[v] = q[v] + (T[v % 3] - q[v]) * k; else for (let v = 0; v < q.length; v += 3) { t[0] = q[v]; t[1] = q[v + 1]; t[2] = q[v + 2]; c(p[v], p[v + 1], p[v + 2], t); X[v] = t[0]; X[v + 1] = t[1]; X[v + 2] = t[2]; } A.needsUpdate = true; }); } this.touch(false);
  };
  /** Take parts out of the scene, or bring them back. */
  P.away = function (ids, on = true) { const L = this.gone_ || (this.gone_ = new Set()); let c = false; for (const i of [].concat(ids)) if (on !== L.has(i)) { on ? L.add(i) : L.delete(i); c = true; } if (c && !this.hold_) this.states(); };
  /** Turn parts to glass for a moment of the use (skin over a needle). */
  P.mist = function (ids, on = true) { const L = this.mist_ || (this.mist_ = new Set()); let c = false; for (const i of [].concat(ids)) if (on !== L.has(i)) { on ? L.add(i) : L.delete(i); c = true; } if (c && !this.hold_) this.states(); };
  const states = P.states; P.states = function () {
    const h = this.S.hide, m = this.mist_; if (this.gone_ && this.gone_.size) this.S.hide = new Set([...h, ...this.gone_]);
    states.call(this); this.S.hide = h; if (!m || !m.size) return;
    for (const a of this.parts) if (m.has(a.id) && a.state === 'solid') { a.state = 'ghost'; for (const k of a.meshes) { k.visible = !k.userData.print; k.material = Kit.ghost(); k.castShadow = false; k.renderOrder = 5; if (k.userData.caps) for (const c of k.userData.caps) c.visible = false; } } this.touch(true);
  };
  const clear = P.clear; P.clear = function () { this.gone_ = this.mist_ = null; this.u = null; this.at_ = undefined; return clear.call(this); };
  // the monitor asks whether anything has moved
  const touch = P.touch; P.touch = function (shade) { if (shade) this.rev = (this.rev || 0) + 1; return touch.call(this, shade); };
  // parts that exist only while the device is used take no place on the table
  const index = P.index; P.index = function () { const u = this.def && this.def.use; if (u && u.only) for (const a of this.parts) if (u.only.includes(a.id)) a.o.lay = false; return index.call(this); };
  // glass is drawn twice, first the far side, then the near one; in one go the two would mix in the order of their triangles
  const load = P.load; P.load = function (def) { const r = this.r; if (r && !r.pair_) { r.pair_ = true; const g = r.getContext(), draw = g.drawElements.bind(g), direct = r.renderBufferDirect; let two = false; g.drawElements = (m, n, t, o) => { if (!two) return draw(m, n, t, o); g.enable(g.CULL_FACE); g.cullFace(g.FRONT); draw(m, n, t, o); g.cullFace(g.BACK); draw(m, n, t, o); g.disable(g.CULL_FACE); }; r.renderBufferDirect = (c, sc, ge, ma, ob, gr) => { two = ma.transparent && ma.side === T3.DoubleSide && ob.userData.clear === true; try { direct(c, sc, ge, ma, ob, gr); } finally { two = false; } }; } return load.call(this, def); };
  // a part that is built anew forgets its shape
  const rebuild = P.rebuild; P.rebuild = function (ids, fn) { const r = rebuild.call(this, ids, fn); for (const i of ids) { const a = this.by.get(i); if (a) { a.rest = null; a.pin0 = null; a.key_ = undefined; } } return r; };
  /** Speed of a flow, as a multiple of the built one; 0 stops it. */
  P.pour = function (flow, k) { for (const d of this.dots || []) if (d.f.id === flow) { if (d.v0 === undefined) d.v0 = d.speed; d.speed = d.v0 * k; } };

  /** While a device is used the body round it is cut open and the device stays whole; taken apart, the device itself is cut. A part that says cut: true or false keeps to that. */
  P.whole_ = function (on) { const d = this.def.use, only = d.only || []; for (const a of this.parts) { if (a.o.cut !== undefined || only.includes(a.id)) continue; const c = !on; if (a.cut === c) continue; a.cut = c; a.done = false; for (const m of a.meshes) { m.userData.mat = Kit.mat(m.userData.mat.name, c); m.customDepthMaterial = c ? Kit.depthMat() : undefined; } } this.recap(); };
  /** Show moment u of the use; u = null: the device as it lies on the bench. */
  P.play = function (u, s) {
    const d = this.def && this.def.use; if (!d) return; this.hold_ = true;
    if (u === null) { if (this.u !== null && this.u !== undefined) { this.u = null; this.mist_ = null; this.gone_ = new Set(d.only || []); for (const a of this.parts) { if (a.rest) { this.morph(a.id, null); this.tint(a.id, null); } if (a.slide) a.slide.set(0, 0, 0); } for (const n in this.frames) { const f = this.frames[n]; if (f.at0) { f.at.copy(f.at0); f.g.position.copy(f.at); } this.turn(n, 0); } if (d.off) d.off(this, s); this.pose(); } else if (!this.gone_) this.gone_ = new Set(d.only || []); }
    else { if (this.u === null || this.u === undefined) { this.gone_ = new Set(d.without || []); this.mist_ = new Set(); } this.u = u; d.at(this, u, s); this.pose(); }
    this.hold_ = false; this.states(); if (d.floor !== undefined && this.at_ !== (u !== null)) { if (!('floor0' in d)) d.floor0 = this.def.floor; this.def.floor = u === null ? d.floor0 : d.floor; } if (this.at_ !== (u !== null)) { this.at_ = u !== null; this.whole_(this.at_); this.states(); this.floorAt(); } this.placeTags && (this.retag = true); this.touch(true);
  };
})();
