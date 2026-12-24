/* Graf hip ultrasound: what the four rooms of the lesson share.
   GRAF.Film      a film: one ultrasound picture with drawings above it, as on the screen or as Graf draws it
   GRAF.room(...) scan.js, read.js and test.js add their rooms; the address says which one is open: #open  #scan?type=IIc  #read?step=7  #test
   Progress stays in this browser under "radyssey:graf": { room, step, quiz, score, answered, total, babies }.
   The hip and the scanner come from ../assets/bench/models/_hip.js. */
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)], KEY = "radyssey:graf";
  const h = (tag, props, ...kids) => { const [t, ...c] = tag.split("."), e = document.createElement(t); if (c.length) e.className = c.join(" "); for (const k in props || {}) { const v = props[k]; if (v === null || v === undefined || v === false) continue; if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "html") e.innerHTML = v; else if (k in e && k !== "list" && typeof v !== "string") e[k] = v; else e.setAttribute(k, v === true ? "" : v); } e.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== false)); return e; };
  const sv = (tag, at, to) => { const e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const k in at) e.setAttribute(k, at[k]); if (to) to.append(e); return e; };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, save = p => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign(load(), p))); } catch (e) { /* private window: nothing is kept */ } };
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- the method in numbers: Omeroglu 2014, Table 1 ----------
  const COL = { base: "#7cc4ff", roof: "#ffd54a", cart: "#ff8fb0" };
  /** Type from the angles, the age in weeks and, below 43 degrees, from where the cartilage roof went. */
  const classify = (a, b, week = 6, down = false) => a >= 60 ? b <= 55 ? "Ia" : "Ib" : a >= 50 ? week > 12 ? "IIb" : "IIa" : a >= 43 ? b <= 77 ? "IIc" : "D" : down ? "IV" : "III";
  /** What α should have reached by then: 55 degrees at six weeks, rising evenly to 60 at twelve (Bilgili 2018, Fig. 1). Plus: on time. Minus: behind. Before six weeks nobody tells them apart. */
  const need = week => Math.round(55 + (Math.min(12, Math.max(6, week)) - 6) * 5 / 6), sign = (a, week) => week < 6 ? "" : Math.round(a) >= need(week) ? "+" : "\u2212";
  const TYPES = {
    Ia: ["Mature hip", "60° or more", "55° or less", "any age"], Ib: ["Mature hip, the cartilage roof reaches less far over the head", "60° or more", "over 55°", "any age"],
    IIa: ["Immature: normal at this age as long as α keeps up with it", "50 to 59°", "over 55°", "up to 3 months"], IIb: ["Late ossification: the same angle is no longer normal", "50 to 59°", "over 55°", "over 3 months"],
    IIc: ["Critical: the socket is shallow, the head is still centred", "43 to 49°", "under 77°", "any age"], D: ["The head begins to leave the socket", "43 to 49°", "over 77°", "any age"],
    III: ["Dislocated, the cartilage roof is pushed up", "under 43°", "not used", "any age"], IV: ["Dislocated, the cartilage roof is pushed down", "under 43°", "not used", "any age"],
  };
  const nrm = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); }, sub = (a, b) => [a[0] - b[0], a[1] - b[1]], dot = (a, b) => a[0] * b[0] + a[1] * b[1], deg = c => Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
  /** Alpha and beta from the five points b1, b2 (wall of the ilium), ll (lower limb), rim (bony rim), lab (middle of the labrum). */
  const angles = P => { let u = nrm(sub(P.b2, P.b1)); if (dot(u, sub(P.ll, P.b1)) < 0) u = [-u[0], -u[1]]; return { u, a: deg(dot(u, nrm(sub(P.ll, P.rim)))), b: deg(dot(u, nrm(sub(P.lab, P.rim)))) }; };

  // ---------- one film ----------
  const films = new Set();
  let view = load().view === "graf" ? "graf" : "screen";
  /** A picture is A units long (along the probe, from the head end) and D units deep; points are [along, deep]. o.draw(film) is called whenever the picture, the size or the view changes. */
  class Film {
    constructor(el, o = {}) {
      this.el = el; this.A = (o.size || [42, 42])[0]; this.D = (o.size || [42, 42])[1]; this.o = o; el.classList.add("film"); this.cv = h("canvas", { width: 10, height: 10, "aria-hidden": "true" }); this.svg = sv("svg", { role: "img", "aria-label": o.label || "Ultrasound picture" }); el.append(this.cv, this.svg);
      this.src = document.createElement("canvas"); this.wash = null; this.r = null; films.add(this); this.shape(); this.ro = new ResizeObserver(() => this.paint()); this.ro.observe(el);
    }
    get graf() { return this.o.view ? this.o.view === "graf" : view === "graf"; }
    shape() { this.w = this.graf ? this.D : this.A; this.h = this.graf ? this.A : this.D; this.svg.setAttribute("viewBox", `0 0 ${this.w} ${this.h}`); this.el.style.setProperty("--r", (this.w / this.h).toFixed(4)); }
    /** From the picture to the film: the Graf view swaps the two directions, and mirrors a left hip. */
    T(p) { return this.graf ? [this.left ? this.D - p[1] : p[1], p[0]] : p; }
    /** And back. */
    I(q) { return this.graf ? [q[1], this.left ? this.D - q[0] : q[0]] : q; }
    /** How many units one screen pixel is. */
    get px() { return this.w / (this.el.clientWidth || 400); }
    show(r) { this.r = r; const c = this.src; c.width = r.W; c.height = r.H; const g = c.getContext("2d"), im = g.createImageData(r.W, r.H), D = im.data; for (let i = 0; i < r.px.length; i++) { D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = r.px[i]; D[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); this.mark(this.what); }
    /** A photograph that lies as Graf draws it: head up, probe on the left. */
    photo(img) { const c = this.src; c.width = img.naturalHeight; c.height = img.naturalWidth; const g = c.getContext("2d"); g.setTransform(0, 1, 1, 0, 0, 0); g.drawImage(img, 0, 0); this.r = {}; this.paint(); }
    /** Colour everything of one kind (numbers in HIP.names). */
    mark(ids) { this.what = ids; this.wash = null; const r = this.r; if (ids && ids.length && r && r.id) { const c = this.wash = document.createElement("canvas"); c.width = r.W; c.height = r.H; const g = c.getContext("2d"), im = g.createImageData(r.W, r.H); for (let i = 0; i < r.id.length; i++) if (ids.includes(r.id[i])) { im.data[i * 4] = 255; im.data[i * 4 + 1] = 214; im.data[i * 4 + 2] = 64; im.data[i * 4 + 3] = 92; } g.putImageData(im, 0, 0); } this.paint(); }
    paint() {
      this.shape(); const w = this.el.clientWidth; if (!w) return; const d = Math.min(2, window.devicePixelRatio || 1), n = Math.round(w * d), m = Math.round(w * d * this.h / this.w); if (this.cv.width !== n || this.cv.height !== m) { this.cv.width = n; this.cv.height = m; } const g = this.cv.getContext("2d"), k = n / this.w;
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#000"; g.fillRect(0, 0, n, m); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; if (!this.graf) g.setTransform(k, 0, 0, k, 0, 0); else if (this.left) g.setTransform(0, k, -k, 0, n, 0); else g.setTransform(0, k, k, 0, 0, 0); if (this.r) g.drawImage(this.src, 0, 0, this.A, this.D); if (this.wash) g.drawImage(this.wash, 0, 0, this.A, this.D); this.redraw();
    }
    redraw() { if (!this.o.draw || !this.el.clientWidth) return; const f = document.activeElement && this.svg.contains(document.activeElement) ? document.activeElement.dataset.h : null; this.svg.replaceChildren(); this.o.draw(this); if (f) { const e = this.svg.querySelector(`[data-h="${f}"]`); if (e) e.focus({ preventScroll: true }); } }
    /** The point of the picture under the pointer. */
    at(e) { const b = this.cv.getBoundingClientRect(); return this.I([(e.clientX - b.left) / b.width * this.w, (e.clientY - b.top) / b.height * this.h]); }
    kind(p) { const r = this.r; if (!r || !r.id || p[0] < 0 || p[1] < 0 || p[0] >= this.A || p[1] >= this.D) return 0; return r.id[Math.floor(p[1] / this.D * r.H) * r.W + Math.floor(p[0] / this.A * r.W)]; }
    // drawing, in picture units
    line(a, b, col, o = {}) { const A = this.T(a), B = this.T(b); return sv("line", { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: col, "stroke-width": (o.w || 2) * this.px, "stroke-linecap": "round", "stroke-dasharray": o.dash ? o.dash.map(v => v * this.px).join(" ") : "none", opacity: o.o || 1 }, this.svg); }
    /** A line through two points, from edge to edge of the picture. */
    through(a, b, col, o) { const d = nrm(sub(b, a)), S = [this.A, this.D], t = []; for (const i of [0, 1]) if (Math.abs(d[i]) > 1e-6) for (const e of [0, S[i]]) { const k = (e - a[i]) / d[i], q = a[1 - i] + d[1 - i] * k; if (q >= -.01 && q <= S[1 - i] + .01) t.push(k); } if (t.length < 2) return null; const p = k => [a[0] + d[0] * k, a[1] + d[1] * k]; return this.line(p(Math.min(...t)), p(Math.max(...t)), col, o); }
    path(P, at) { return sv("path", { d: "M" + P.map(p => this.T(p).map(x => x.toFixed(2)).join(" ")).join("L") + (at.open ? "" : "Z"), fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round", ...at, open: "" }, this.svg); }
    /** The angle at c between two directions; gives back where its number goes. */
    angle(c, u, v, r, col) { const s = Math.sign(u[0] * v[1] - u[1] * v[0]) || 1, n = 18, t = deg(dot(u, v)) * Math.PI / 180, P = [c]; for (let i = 0; i <= n; i++) { const w = t * i / n * s; P.push([c[0] + (u[0] * Math.cos(w) - u[1] * Math.sin(w)) * r, c[1] + (u[0] * Math.sin(w) + u[1] * Math.cos(w)) * r]); } this.path(P, { fill: col, "fill-opacity": .24, stroke: col, "stroke-width": 1.2 * this.px }); const m = t / 2 * s, q = r + 13 * this.px; return [c[0] + (u[0] * Math.cos(m) - u[1] * Math.sin(m)) * q, c[1] + (u[0] * Math.sin(m) + u[1] * Math.cos(m)) * q]; }
    spot(p, col, r = 4) { const q = this.T(p); return sv("circle", { cx: q[0], cy: q[1], r: r * this.px, fill: col, stroke: "#071019", "stroke-width": 1.5 * this.px }, this.svg); }
    ring(p, col, r = 14, o = {}) { const q = this.T(p); return sv("circle", { cx: q[0], cy: q[1], r: r * this.px, fill: "none", stroke: col, "stroke-width": 2 * this.px, ...o }, this.svg); }
    /** Text at a point of the picture; at: start, middle, end; dx, dy in pixels. Stays inside the film. */
    text(p, s, col = "#e2edf6", o = {}) {
      const u = this.px, q = o.film ? p : this.T(p), size = (o.size || 14) * u, t = sv("text", { x: q[0] + (o.dx || 0) * u, y: q[1] + (o.dy || 0) * u, fill: col, "text-anchor": o.at || "start", style: `font:${o.b ? 600 : 500} ${size}px var(--rdy-font);paint-order:stroke;stroke:#05090e;stroke-width:${3.4 * u}px;stroke-linejoin:round` }, this.svg); t.textContent = s;
      const w = t.getComputedTextLength(), x = +t.getAttribute("x"), l = o.at === "end" ? x - w : o.at === "middle" ? x - w / 2 : x, m = 5 * u, over = Math.max(m - l, 0) || Math.min(this.w - m - (l + w), 0); if (over) t.setAttribute("x", x + over); return t;
    }
    /** The three lines and their angles. o.dash for the solution beside your own; o.beta false leaves out the third line, o.alpha false the second. */
    lines(P, o = {}) {
      const { u, a, b } = angles(P), w = o.w || (o.dash ? 1.6 : 2.2), c = o.col ? { base: o.col, roof: o.col, cart: o.col } : COL; this.through(P.b1, P.b2, c.base, { w, dash: o.dash }); if (o.alpha === false) return; this.through(P.ll, P.rim, c.roof, { w, dash: o.dash }); if (o.beta !== false) { const d = nrm(sub(P.lab, P.rim)), e = this.A * .36, k = this.A * .09; this.line([P.rim[0] - d[0] * k, P.rim[1] - d[1] * k], [P.rim[0] + d[0] * e, P.rim[1] + d[1] * e], c.cart, { w, dash: o.dash }); }
      if (!o.dash) { const r = (o.r || 42) * this.px, A = this.angle(P.rim, u, nrm(sub(P.ll, P.rim)), r, c.roof); this.text(A, `α ${Math.round(a)}°`, c.roof, { b: 1, at: "middle", dy: 5, size: o.size || 15 }); if (o.beta !== false) { const B = this.angle(P.rim, u, nrm(sub(P.lab, P.rim)), r * .8, c.cart); this.text(B, `β ${Math.round(b)}°`, c.cart, { b: 1, at: "middle", dy: 5, size: o.size || 15 }); } }
    }
    /** Which way is which, and a scale (mm: millimetres of one unit). */
    compass(mm) {
      const W = this.w, H = this.h, u = this.px, g = "#9db3c8", put = (x, y, t, at) => this.text([x, y], t, g, { size: 12.6, at, film: true }), L = this.left ? ["Midline", "Probe"] : ["Probe", "Midline"]; put(W / 2, 16 * u, this.graf ? "Head" : "Probe", "middle"); put(W / 2, H - 7 * u, this.graf ? "Feet" : "Deep", "middle"); put(7 * u, H / 2, this.graf ? L[0] : "Head", "start"); put(W - 7 * u, H / 2, this.graf ? L[1] : "Feet", "end");
      if (mm) for (let i = 1; i * 5 / mm < this.D; i++) { const d = i * 5 / mm, l = (i % 2 ? 5 : 9) * u, a = this.T([this.A, d]), b = this.T([this.A - l, d]); sv("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: g, "stroke-width": 1.2 * u }, this.svg); }
    }
    close() { this.ro.disconnect(); films.delete(this); }
  }

  /** Five points that can be dragged, or moved with the arrow keys. */
  const NAMES = { b1: "Base line, upper point", b2: "Base line, lower point", ll: "Lower limb of the ilium", rim: "Bony rim", lab: "Middle of the labrum" }, OF = { b1: "base", b2: "base", ll: "roof", rim: "roof", lab: "cart" };
  function handles(film, P, moved, which = Object.keys(NAMES)) {
    const u = film.px, touch = matchMedia("(pointer: coarse)").matches, r = touch ? 10 : 7;
    for (const k of which) {
      const q = film.T(P[k]), g = sv("g", { class: "handle", tabindex: 0, role: "button", "data-h": k, "aria-label": NAMES[k] + ". Drag it, or move it with the arrow keys." }, film.svg); sv("circle", { cx: q[0], cy: q[1], r: 24 * u, fill: "transparent" }, g); sv("circle", { class: "dot", cx: q[0], cy: q[1], r: r * u, fill: "none", stroke: COL[OF[k]], "stroke-width": 2.4 * u }, g); sv("circle", { cx: q[0], cy: q[1], r: 1.6 * u, fill: COL[OF[k]] }, g);
      g.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); g.focus({ preventScroll: true }); const p0 = film.at(e), v0 = P[k].slice(), go = m => { const p = film.at(m), c = (v, m) => Math.max(m * .01, Math.min(m * .99, v)); P[k] = [c(v0[0] + p[0] - p0[0], film.A), c(v0[1] + p[1] - p0[1], film.D)]; film.held = k; moved(k); }, end = () => { removeEventListener("pointermove", go); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); film.held = null; film.redraw(); }; addEventListener("pointermove", go); addEventListener("pointerup", end); addEventListener("pointercancel", end); film.held = k; film.redraw(); });
      g.addEventListener("keydown", e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const s = (e.shiftKey ? .02 : .004) * film.A, q = film.T(P[k]); P[k] = film.I([q[0] + d[0] * s, q[1] + d[1] * s]); moved(k); });
    }
    if (film.held) film.text(P[film.held], NAMES[film.held], COL[OF[film.held]], { dx: 16, dy: -16, b: 1 });
  }

  // ---------- the rooms ----------
  const rooms = {}, G = window.GRAF = { $, $$, h, sv, load, save, still, COL, TYPES, classify, need, sign, angles, Film, handles, rooms, get view() { return view; }, room(id, make) { rooms[id] = { make, api: null }; }, setView, go: s => { location.hash = s; } };
  function setView(v) { view = v; save({ view }); $$(".way button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === view)); for (const f of films) f.paint(); for (const k in rooms) if (rooms[k].api && rooms[k].api.view) rooms[k].api.view(view); }
  let now = null, busy = 0;
  async function route() {
    const [id0, q0] = location.hash.slice(1).split("?"), q = Object.fromEntries(new URLSearchParams(q0 || "")), old = new URLSearchParams(location.search); let id = id0;
    if (id && !rooms[id]) { if (!now) { await enter(first(old), {}); const t = document.getElementById(id); if (t) t.scrollIntoView(); } return; }      // #table, #sources and the like
    if (!id) id = first(old); await enter(id, q);
  }
  /** Old addresses (?step=7, ?sima=45, ?graf, ?left) belong to the real picture; otherwise where the reader was last. */
  function first(old) { if (["step", "sima", "graf", "left"].some(k => old.has(k))) return "read"; const s = load(); return rooms[s.room] ? s.room : s.step > 0 ? "read" : "open"; }
  async function enter(id, q) {
    const my = ++busy, r = rooms[id]; if (now && now !== id && rooms[now].api && rooms[now].api.leave) rooms[now].api.leave(); const change = now !== id; now = id;
    $$(".lesson .tabs a").forEach(a => a.dataset.room === id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")); $$(".room").forEach(e => { e.hidden = e.dataset.room !== id; }); $(".way").hidden = id === "open"; save({ room: id }); if (change && scrollY > 60) window.scrollTo(0, 0);
    const el = $(`.room[data-room="${id}"]`); try { if (!r.api) { r.api = await r.make(el); if (my !== busy) { if (r.api.leave && now !== id) r.api.leave(); if (now !== id) return; } } if (r.api.enter) await r.api.enter(q, change); } catch (e) { console.error(e); if (my === busy) el.append(h("p.sorry", { role: "alert" }, "This part could not be loaded. Check the connection and reload the page.")); }
  }

  // ---------- Open it: the model on its bench ----------
  G.room("open", el => ({ async enter(q, fresh) { const v = $(".view", el); if (!fresh && v.children.length) return; const s = RdyBench.parse(new URLSearchParams(q).toString()); await RdyBench.open(v, Object.assign({ id: "hip", flow: true, use: Object.keys(q).length ? null : 0 }, s)); }, leave() { RdyBench.close(); $(".view", el).replaceChildren(); $(".view", el).className = "view"; } }));

  // ---------- the table of types, each with its picture ----------
  function table() {
    const list = $(".types"); if (!list) return; const items = $$("li[data-type]", list), F = new Map(); let cam = null;
    const go = async () => {
      await RdyBench.engine(); await RdyBench.model("hip"); const M = MACHINES.hip, work = items.map(li => li.dataset.type); cam = HIP.camera(r => { F.get(r.key).show(r); next(); });
      for (const li of items) { const k = li.dataset.type, box = $(".pic", li); F.set(k, new Film(box, { label: `Type ${k}, computed picture with the three lines`, draw(f) { if (!f.r) return; const e = f.r.see; if (!e.good) return; f.lines({ b1: [1, e.wing.b + e.wing.k], b2: [12, e.wing.b + 12 * e.wing.k], ll: e.ll, rim: e.rim, lab: e.lab }, { size: 12.5, w: 1.6, beta: k === "III" || k === "IV" ? false : undefined }); } })); }
      const next = () => { const k = work.shift(); if (k) cam.snap({ key: k, hip: k === "IIa" ? "IIa+" : k, q: {}, W: 256, H: 256, wide: M.WIDE, depth: M.DEEP }); else cam.close(); }; next();
    };
    const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); go().catch(console.error); } }, { rootMargin: "300px" }); io.observe(list);
  }

  G.start = () => { $$(".way button").forEach(b => { b.setAttribute("aria-pressed", b.dataset.v === view); b.onclick = () => setView(b.dataset.v); }); addEventListener("hashchange", route); route(); table(); };
})();
