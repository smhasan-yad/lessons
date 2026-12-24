/* Scan it: a hip in 3D under a probe that you move, beside the ultrasound picture that this probe would show.
   Practice: a hip of a known type, the three landmarks are checked while you scan.
   New baby: an unknown hip under its skin. Find the plane, freeze, draw the lines, name the type. Then the hip opens and shows what is right.
   Picture, landmarks and angles are computed from the shapes in ../assets/bench/models/_hip.js; nothing here is a stored picture. */
(function () {
  "use strict";
  const G = window.GRAF, { $, h, Film, handles, COL, TYPES, classify, angles } = G;
  const LIST = [["Ia", "Ia"], ["Ib", "Ib"], ["IIa+", "IIa+"], ["IIa-", "IIa\u2212"], ["IIb", "IIb"], ["IIc", "IIc"], ["D", "D"], ["III", "III"], ["IV", "IV"]], ANSWERS = Object.keys(TYPES);
  const side = (v, a, b, unit, zero) => Math.abs(v) < .1 ? zero : `${Math.abs(v).toFixed(v % 1 ? 1 : 0)}${unit} ${v > 0 ? a : b}`;
  /** The four ways to move a probe: range, step, name, what the number means. */
  const MOVES = {
    slide: [12, .5, "Slide front to back", v => side(v, "to the front", "to the back", " mm", "0")], up: [9, .5, "Slide along the body", v => side(v, "to the head", "to the feet", " mm", "0")],
    turn: [30, 1, "Turn", v => side(v, "head end to the front", "head end to the back", "°", "0")], tilt: [18, 1, "Tilt", v => side(v, "looking to the front", "looking to the back", "°", "0")],
  };
  const rnd = (a, b) => a + (b - a) * Math.random(), pick = L => L[Math.floor(Math.random() * L.length)], sign = () => Math.random() < .5 ? -1 : 1;

  /** An unknown hip: its shape, its age, and what is right. Angles stay clear of the borders between the types, so that the answer is never a matter of one degree. */
  function newBaby(last) {
    for (let n = 0; n < 40; n++) {
      const kind = pick(["Ia", "Ia", "Ib", "Ib", "IIa", "IIa", "IIa", "IIb", "IIb", "IIc", "IIc", "D", "D", "III", "IV"]); if (kind === last && n < 6) continue;
      const age = kind === "IIb" ? pick([16, 18, 20, 24]) : kind === "IIa" ? pick([3, 5, 6, 7, 8, 9, 10]) : pick([2, 4, 6, 7, 8, 10, 11, 16, 18]), nuc = age >= 16 ? rnd(1.3, 2.2) : age >= 11 && Math.random() < .4 ? rnd(.8, 1.2) : 0;
      const [a, b] = { Ia: () => [rnd(62, 69), rnd(46, 52)], Ib: () => [rnd(61.5, 66), rnd(59, 67)], IIa: () => [rnd(51.5, 57.5), rnd(62, 74)], IIb: () => [rnd(51.5, 57.5), rnd(62, 74)], IIc: () => [rnd(45, 47.5), rnd(66, 73)], D: () => [rnd(45, 47.5), rnd(82, 92)], III: () => [rnd(35.5, 40.5), rnd(108, 118)], IV: () => [rnd(33, 39), 100] }[kind]();
      const P = Object.assign(HIP.from(a, b, kind === "IV" ? { cx: -11.4 + rnd(-.5, .5), cy: 11.6, cz: -4.4, down: 1, up: 0 } : {}), { age, nuc }), e = HIP.look(HIP.make(P), HIP.plane({})), down = kind === "IV";
      if (!e.good || classify(e.a, down ? 0 : e.b, age, down) !== kind || [43, 50, 60].some(x => Math.abs(e.a - x) < 1)) continue; if (kind === "IIc" && e.b > 75 || kind === "D" && e.b < 79.5 || kind === "Ia" && e.b > 53.5 || kind === "Ib" && e.b < 56.5) continue;
      let start; do start = { slide: sign() * rnd(3, 7), up: rnd(-3, 3), turn: sign() * rnd(7, 18), tilt: sign() * rnd(4, 9) }; while (HIP.look(HIP.make(P), HIP.plane({ slide: start.slide / HIP.MM, up: start.up / HIP.MM, turn: start.turn, tilt: start.tilt })).good);      // never by chance in the standard plane
      return { kind, age, P, a: e.a, b: e.b, down, start };
    }
    return newBaby();
  }
  G.newBaby = newBaby;      // the self-test and the check use it too

  G.room("scan", async el => {
    await RdyBench.engine(); await RdyBench.model("hip");
    const M = MACHINES.hip, MM = HIP.MM, W = WORDS.hip.p, three = $(".three", el), panel = $(".panel", el), PROBE = { case: "slide", lens: "slide", mark: "turn", cable: "tilt" };
    const PART = { ilium: "ilium", pelvis: "ischium", shaft: "shaft", nuc: "nucleus", lab: "labrum", head: "head", cart: "roof", tri: "tri", cap: "capsule", fold: "fold", ligt: "ligament", pulv: "pulvinar", min: "minimus", med: "medius", fat: "subcutis", skin: "skin", gel: "gel" };
    const kinds = part => HIP.names.map((n, i) => n && PART[n] === part ? i : 0).filter(Boolean);
    const S = { mode: "practice", stage: "find", type: "Ia", q: { slide: 5, up: 0, turn: 12, tilt: 0 }, base: null, baby: null, lines: false, names: false, sel: null, P: null, answer: null, see: null, r: null }; let B = null, cam = null, n = 0, fineAt = 0, timer = 0, raf = 0, ride = 0;
    const known = () => S.mode === "practice" || S.stage === "result" || S.solved, named = () => S.names && known() && S.stage !== "measure", hip = () => S.mode === "baby" ? S.baby.P : S.type, base = () => S.mode === "baby" ? S.baby.start : null, real = () => { const b = base(), q = {}; for (const k in MOVES) q[k] = S.q[k] + (b ? b[k] : 0); return q; };
    /** In units of the model, for the scanner. */
    const plane = () => { const q = real(); return { slide: q.slide / MM, up: q.up / MM, turn: q.turn, tilt: q.tilt }; };

    // ---------- the picture ----------
    const film = new Film($(".film", el), { label: "Live ultrasound picture of the hip", draw });
    function shot(fine) { if (!cam) return; cam.snap({ key: ++n, hip: hip(), q: plane(), W: fine ? 400 : 216, H: fine ? 400 : 216, wide: M.WIDE, depth: M.DEEP, seed: n % 97, fine }); }
    function got(r) { S.see = r.see; S.r = r; film.show(r); if (!r.fine) { clearTimeout(timer); timer = setTimeout(() => shot(true), 130); } live(); }
    /** The probe or the hip has changed. */
    function moved() { shot(false); if (!raf) raf = requestAnimationFrame(() => { raf = 0; model(); }); }

    /** Graf's eight landmarks and the lower limb, where they lie in this picture. */
    function marks() {
      const r = S.r, e = S.see; if (!r || !e) return []; const u = film.A / r.W, L = [], put = (n, part, t, p) => p && L.push({ n, part, t, p }), all = {}; for (let j = 0; j < r.H; j += 2) for (let i = 0; i < r.W; i += 2) { const k = r.id[j * r.W + i]; (all[k] = all[k] || []).push([i, j]); }
      const id = k => all[HIP.names.indexOf(k)] || [], mean = P => P.length > 12 ? [P.reduce((a, p) => a + p[0], 0) / P.length * u, P.reduce((a, p) => a + p[1], 0) / P.length * u] : null, head = mean(id("head")), H = HIP.names.indexOf("head"), edge = id("shaft").filter(([i, j]) => j > 8 && r.id[(j - 8) * r.W + i] === H), cap = head ? id("cap").filter(p => p[1] * u < head[1] && p[0] * u > (e.lab ? e.lab[0] + 3 : 0)) : [];
      put(1, "shaft", "Chondro-osseous border", mean(edge)); put(2, "head", "Femoral head", head); put(3, "fold", "Synovial fold", mean(id("fold"))); put(4, "capsule", "Joint capsule", cap.length > 8 ? cap.sort((a, b) => a[0] - b[0])[cap.length >> 1].map(v => v * u) : null); put(5, "labrum", "Labrum", e.lab); if (e.rim && e.lab) put(6, "roof", "Cartilage roof", [(e.rim[0] + e.lab[0]) / 2, (e.rim[1] + e.lab[1]) / 2]);
      if (e.rim && e.ll && e.contour) { const m = (e.rim[0] + e.ll[0]) / 2; put(7, "ilium", "Bony roof", e.contour.reduce((a, p) => Math.abs(p[0] - m) < Math.abs(a[0] - m) ? p : a)); put(8, "ilium", "Bony rim", e.rim); if (e.ok.limb) put("L", "ilium", "Lower limb of the ilium", e.ll); } return L;
    }
    const truth = () => { const e = S.see; return e && e.wing && e.rim && e.ll && e.lab ? { b1: [1, e.wing.b + e.wing.k], b2: [12, e.wing.b + 12 * e.wing.k], ll: e.ll, rim: e.rim, lab: e.lab } : null; };
    function draw(f) {
      f.compass(MM); if (!f.r) return;
      if (S.stage === "find") { if (S.lines && known() && truth()) { if (S.see.good) f.lines(truth()); else f.text([f.w / 2, f.h - 26 * f.px], "No angles outside the standard plane", "#ff9f94", { at: "middle", b: 1, film: true }); } if (named()) numbers(f); }
      else { if (S.stage === "result") { const T = truth(); if (T) f.lines(T, { dash: [3, 7], col: "#ffffff" }); } f.lines(S.P); if (S.stage === "measure") handles(f, S.P, () => { f.redraw(); live(); model(); }); else for (const k of ["ll", "rim", "lab"]) f.spot(S.P[k], COL[k === "lab" ? "cart" : "roof"], 3.4); if (named()) numbers(f); }
    }
    function numbers(f) { for (const m of marks()) { f.spot(m.p, S.sel === m.part ? "#ffe14d" : "#e6eff7", 9.5); f.text(m.p, String(m.n), "#0b1622", { at: "middle", dy: 4.6, size: 13, b: 1 }).setAttribute("style", `font:700 ${13 * f.px}px var(--rdy-font)`); } }
    // the picture answers: point at something and it says what it is
    const tip = h("div.tip", { hidden: true }); film.el.append(tip); const what = e => { const p = film.at(e), k = HIP.names[film.kind(p)]; return k ? PART[k] || null : null; };
    film.svg.addEventListener("pointermove", e => { if (e.pointerType === "touch" || !known() || S.stage === "measure" || film.held) { tip.hidden = true; return; } const id = what(e), b = film.el.getBoundingClientRect(); tip.hidden = !id; if (id) { tip.textContent = W[id].n; const x = e.clientX - b.left, right = x > b.width - 170; tip.style.left = right ? "" : x + 14 + "px"; tip.style.right = right ? b.width - x + 10 + "px" : ""; tip.style.top = Math.max(4, e.clientY - b.top - 30) + "px"; } if (B && B.S.hover !== id) B.hover(id); });
    film.svg.addEventListener("pointerleave", () => { tip.hidden = true; if (B) B.hover(null); }); film.svg.addEventListener("click", e => { if (known() && S.stage !== "measure") choose(what(e)); });
    /** Show one part in both pictures and say what it is. */
    function choose(id) { S.sel = id && W[id] ? id : null; film.mark(S.sel ? kinds(S.sel) : null); if (B) B.set({ sel: S.sel }); word(); }

    // ---------- the 3D side ----------
    const inside = ["bone", "gris", "joint", "minimus", "medius", "subcutis"];
    function model() {
      if (!B) return; const q = real(), T = S.stage === "measure" || S.stage === "result" ? S.P : null, lines = known() && (S.lines || S.stage !== "find") ? 5.5 : 4, drawn = T && S.stage === "measure" ? { base: [T.b1, T.b2], roof: [T.rim, T.ll], cart: [T.rim, T.lab] } : null;
      B.play(lines, { type: hip(), ...q, drawn });
    }
    function cover() { if (B) B.set({ hide: new Set(known() ? [] : inside), cut: known() && S.cut !== false ? "half" : "", sel: S.sel }); $(".cutb", el).disabled = !known(); $(".cutb", el).setAttribute("aria-pressed", known() && S.cut !== false); $(".cover", el).hidden = known(); }
    function aim(ms) { if (!B) return; const c = new THREE.Vector3(...(known() ? [-27, 4, 0] : [-34, 4, 0])), s = known() ? [100, 60, 34] : [96, 66, 46], dir = new THREE.Vector3(...(known() ? [-.34, .24, 1] : [-.95, .42, 1])).normalize(), d = B.dist(new THREE.Box3().setFromCenterAndSize(c, new THREE.Vector3(...s)), dir, .96); B.auto = false; B.go(c.clone().addScaledVector(dir, d), c, ms); }
    function open3d() {
      RdyBench.close(); three.replaceChildren(); const b = new Bench(three, { name: id => (W[id] || { n: id }).n, onPick: id => known() && S.stage !== "measure" && choose(id), onHover: id => { if (known()) film.mark(id ? kinds(id) : S.sel ? kinds(S.sel) : null); } });
      if (!b.r) { three.innerHTML = '<p class="sorry">The 3D view needs WebGL. The ultrasound picture works without it.</p>'; return; } B = b; Bench.theme({ accent: "#ffe14d", hover: "#dce8f3", floor: getComputedStyle(three).getPropertyValue("--floor").trim() || "#6f8aa6" }); B.load(M); cover(); model(); aim(0);
    }
    /** Take hold of the probe itself: its front slides it, its marker turns it, its back end tilts it. The point under the finger stays under the finger. */
    three.addEventListener("pointerdown", e => {
      if (!B || S.stage !== "find" || e.button) return; const r = B.cv.getBoundingClientRect(), a = B.pick(e.clientX - r.left, e.clientY - r.top), on = d => { const p = HIP.plane(plane(), { wide: M.WIDE, depth: M.DEEP }), v = new THREE.Vector3(...[0, 1, 2].map(i => p.at[i] - p.v[i] * d)).project(B.cam); return [(v.x + 1) / 2 * r.width, (1 - v.y) / 2 * r.height]; }; let how = a && PROBE[a.id]; if (!how) return; if (a.id === "case") { const p = on(0), q = on(74), w = [q[0] - p[0], q[1] - p[1]], t = ((e.clientX - r.left - p[0]) * w[0] + (e.clientY - r.top - p[1]) * w[1]) / (w[0] * w[0] + w[1] * w[1]); if (t > .46) how = "tilt"; } e.stopPropagation(); e.preventDefault(); $(".hold", el).classList.add("gone"); stop();
      const grip = how === "turn" ? [-23.6, -10] : how === "tilt" ? [0, -64] : [0, -14], at = d => { const q = plane(); for (const k in d) q[k] += d[k]; const p = HIP.plane(q, { wide: M.WIDE, depth: M.DEEP }), v = new THREE.Vector3(...[0, 1, 2].map(i => p.at[i] + p.u[i] * grip[0] + p.v[i] * grip[1])).project(B.cam); return [(v.x + 1) / 2 * r.width, (1 - v.y) / 2 * r.height]; }; let x = e.clientX, y = e.clientY;
      const go = m => {
        const dx = m.clientX - x, dy = m.clientY - y; x = m.clientX; y = m.clientY; const o = at({}), D = (k, s) => { const p = at({ [k]: s }); return [(p[0] - o[0]) / s, (p[1] - o[1]) / s]; };
        if (how === "slide") { const f = D("slide", 1), g = D("up", 1), a1 = f[0] * f[0] + f[1] * f[1] + 2, b1 = f[0] * g[0] + f[1] * g[1], c1 = g[0] * g[0] + g[1] * g[1] + 2, p = f[0] * dx + f[1] * dy, q = g[0] * dx + g[1] * dy, det = a1 * c1 - b1 * b1; put("slide", S.q.slide + (c1 * p - b1 * q) / det * MM); put("up", S.q.up + (a1 * q - b1 * p) / det * MM); }
        else { const f = D(how, 1), l = f[0] * f[0] + f[1] * f[1]; put(how, S.q[how] + Math.max(-4, Math.min(4, (f[0] * dx + f[1] * dy) / (l + .5)))); } moved(); }, end = () => { removeEventListener("pointermove", go); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); }; addEventListener("pointermove", go); addEventListener("pointerup", end); addEventListener("pointercancel", end);
    }, true);
    const put = (k, v) => { const m = MOVES[k][0]; S.q[k] = Math.max(-m, Math.min(m, v)); const i = $(`input[data-k="${k}"]`, panel); if (i) { i.value = S.q[k]; bar(i); } };
    const bar = i => { const k = i.dataset.k, m = MOVES[k][0], p = (S.q[k] + m) / (2 * m) * 100; i.style.setProperty("--p", Math.max(p, 50) + "%"); i.style.setProperty("--p0", Math.min(p, 50) + "%"); const o = i.parentElement.querySelector("output"); if (o) o.textContent = MOVES[k][3](Math.round(S.q[k] / MOVES[k][1]) * MOVES[k][1]); };

    // ---------- the panel ----------
    const btn = (t, f, c = "", o = {}) => h("button.rbtn" + c, { type: "button", onclick: f, ...o }, t), chips = (L, on, f, label) => h("div.chips", { role: "group", "aria-label": label }, L.map(([k, t]) => h("button", { type: "button", "aria-pressed": String(on(k)), onclick: () => f(k) }, t)));
    function panelNow() {
      const P = []; P.push(h("div.seg", { role: "group", "aria-label": "Which hip" }, [["practice", "Practice"], ["baby", "New baby"]].map(([k, t]) => h("button", { type: "button", "aria-pressed": String(S.mode === k), onclick: () => mode(k) }, t))));
      if (S.stage === "find") {
        if (S.solved) P.push(h("h3", null, `This baby: ${S.baby.age} weeks, type ${S.baby.kind}`), h("p.say", null, TYPES[S.baby.kind][0] + ". The probe is on its way to the standard plane. Move it from there and watch the angles."));
        else if (S.mode === "practice") P.push(h("h3", null, "The hip is type"), chips(LIST, k => k === S.type, k => type(k), "Type of the hip"), h("p.say", null, HIP.TYPES[S.type].t + "."));
        else P.push(h("h3", null, `A baby of ${S.baby.age} weeks`), h("p.say", null, "You see only the skin and the picture. Move the probe until lower limb, straight wing and labrum are all there, then freeze."));
        if (known()) P.push(h("ul.checks", { "aria-live": "polite" }, [["limb", "Lower limb of the ilium"], ["wing", "Wing of the ilium"], ["lab", "Labrum"]].map(([k, t]) => h("li", { "data-c": k }, h("i", { "aria-hidden": "true" }), h("b", null, t), h("span")))));
        P.push(h("div.moves", null, Object.entries(MOVES).map(([k, [m, s, t]]) => { const i = h("input", { type: "range", min: String(-m), max: String(m), step: String(s), "data-k": k, "aria-label": t, oninput: () => { stop(); S.q[k] = +i.value; bar(i); moved(); } }); i.value = S.q[k]; return h("label", null, h("span", null, t), h("output"), i); })));
        P.push(h("div.go", null, S.solved ? btn("Next baby", () => mode("baby", true), ".primary") : btn("Freeze and measure", freeze, ".primary"), S.solved && btn("Practise this type", drill), S.mode === "practice" && btn("Show me how", ridealong), S.mode === "practice" && btn("Start elsewhere", elsewhere)));
      } else if (S.stage === "measure") {
        P.push(h("h3", null, "Draw the three lines"), h("ol.how", null, h("li.base", null, h("b", null, "Base line. "), "Both blue rings on the straight wall of the ilium."), h("li.roof", null, h("b", null, "Bony roof line. "), "One yellow ring on the lower limb, the other at the bony rim, so that the line just touches the roof."), h("li.cart", null, h("b", null, "Cartilage roof line. "), "The pink ring in the middle of the labrum. The line comes from the bony rim.")), h("p.ab", { "aria-live": "off" }, h("span.a"), h("span.b")));
        if (S.mode === "baby") P.push(h("h3", null, `The baby is ${S.baby.age} weeks old. Which type?`), chips(ANSWERS.map(k => [k, k]), k => k === S.answer, k => { S.answer = k; panelNow(); live(); const b = $('.chips button[aria-pressed="true"]', panel); if (b) b.focus({ preventScroll: true }); }, "Your answer"));
        P.push(h("div.go", null, btn("Check", check, ".primary", { disabled: S.mode === "baby" && !S.answer }), btn("Back to the probe", () => stage("find"))));
      } else P.push(...result());
      const s = G.load().babies; if (S.mode === "baby" && s && s.n && S.stage !== "result") P.push(h("p.fine", null, `So far: ${s.n} ${s.n === 1 ? "baby" : "babies"}, type right in ${s.ok}.`));
      P.push(h("div.word", { "aria-live": "polite" })); panel.replaceChildren(...P); panel.querySelectorAll("input[data-k]").forEach(bar); word(); $(".tools .names", el).disabled = !known() || S.stage === "measure"; $(".tools .lines", el).disabled = !known() || S.stage !== "find"; $(".tools .names", el).setAttribute("aria-pressed", named()); $(".tools .lines", el).setAttribute("aria-pressed", S.lines && known() && S.stage === "find");
    }
    function word() { const w = $(".word", panel); if (!w) return; const i = S.sel && known() && W[S.sel], L = named() ? marks() : []; w.replaceChildren(...[i && h("div.card", null, h("h3", null, i.n), h("p", null, i.w + " " + (i.h || "").replace(/\*\*|\[\[|\]\]/g, "")), h("p.row", null, h("a", { href: `#open?open=1&part=${S.sel}` }, "See it in the open model"), h("button", { type: "button", onclick: () => choose(null) }, "Close"))), L.length && h("ol.legend", null, L.map(m => h("li", null, h("button", { type: "button", "aria-pressed": String(S.sel === m.part), onclick: () => choose(m.part) }, h("i", null, String(m.n)), m.t))))].filter(Boolean)); }
    /** What changes while the probe moves. */
    function live() {
      const e = S.see, q = real(); if (!e) return; const say = (k, ok, t) => { const li = $(`li[data-c="${k}"]`, panel); if (!li) return; li.className = ok ? "ok" : "no"; $("span", li).textContent = t; };
      if (S.stage === "find" && known()) {
        const mm = e.off === undefined ? 0 : e.off * MM; say("limb", e.ok.limb, e.ok.limb ? "in the picture" : e.ll && Math.abs(mm) >= 1.4 ? `missed by ${Math.abs(mm).toFixed(0)} mm: ${Math.abs(q.tilt) > 4 && Math.sign(q.tilt) === Math.sign(mm) && Math.abs(q.slide) < 2.5 ? "tilt" : "slide"} ${mm > 0 ? "back" : "forward"}` : "cut off: slide to the feet");
        say("wing", e.ok.wing, e.ok.wing ? "straight" : !e.wing ? "not seen" : `leans ${e.wing.slope > 0 ? "towards" : "away from"} the probe: ${Math.abs(q.turn) > 3 ? `turn the head end ${q.turn > 0 ? "back" : "forward"}` : "find the lower limb first"}`); say("lab", e.ok.lab, e.ok.lab ? "in the picture" : "not in this plane");
        const b = $(".go .primary", panel); if (b) b.classList.toggle("ready", !!e.good); if (S.names) word();
      }
      if (S.stage === "measure") { const { a, b } = angles(S.P); $(".ab .a", panel).textContent = `α ${Math.round(a)}°`; $(".ab .b", panel).textContent = `β ${Math.round(b)}°`; }
    }

    // ---------- the way through ----------
    function freeze() { stop(); shot(true); S.P = { b1: [4, 22], b2: [13, 22], rim: [17, 24], ll: [24, 29.5], lab: [24, 18] }; S.answer = null; stage("measure"); }
    function stage(s) { S.stage = s; if (s === "measure") choose(null); cover(); panelNow(); model(); film.redraw(); live(); el.dataset.stage = s; }
    function check() { S.at = { good: S.see && S.see.good, ok: S.see && S.see.ok, a: S.see && S.see.a, b: S.see && S.see.b }; if (S.mode === "baby") { const s = G.load().babies || { n: 0, ok: 0 }; G.save({ babies: { n: s.n + 1, ok: s.ok + (S.answer === S.baby.kind ? 1 : 0) } }); } stage("result"); if (S.mode === "baby") aim(1200); }
    function result() {
      const mine = angles(S.P), baby = S.baby, std = S.mode === "baby" ? baby : (() => { const e = HIP.look(HIP.make(S.type), HIP.plane({})); return { a: e.a, b: e.b, down: S.type === "IV", kind: S.type.replace(/[+-]/, ""), age: HIP.TYPES[S.type].age }; })(), at = S.at, out = [], row = (ok, t, x) => h("li", { class: ok ? "ok" : "no" }, h("i", { "aria-hidden": "true" }), h("b", null, t), h("span", null, x)), off = v => Math.abs(v) <= 4, noB = std.kind === "III" || std.kind === "IV";
      const miss = at.ok ? [!at.ok.limb && "the lower limb", !at.ok.wing && "a straight wing", !at.ok.lab && "the labrum"].filter(Boolean) : ["every landmark"];
      if (S.mode === "baby") out.push(h("h3" + (S.answer === baby.kind ? ".yes" : ".nope"), null, S.answer === baby.kind ? `Right, type ${baby.kind}` : `This is type ${baby.kind}, you said ${S.answer}`), h("p.say", null, TYPES[baby.kind][0] + "." + (baby.kind === "IIa" && baby.age >= 6 ? ` At ${baby.age} weeks α should have reached ${G.need(baby.age)}°. This hip has ${Math.round(baby.a)}°: IIa${G.sign(baby.a, baby.age)}, ${G.sign(baby.a, baby.age) === "+" ? "on time" : "behind for its age"}.` : "")));
      else out.push(h("h3", null, "Your lines beside the right ones"));
      out.push(h("ul.checks", null, row(at.good, "Plane", at.good ? "all three landmarks were there" : `without ${miss.join(" and ")}: such a picture is not measured`), row(off(mine.a - std.a), "α", `you ${Math.round(mine.a)}°, this hip ${Math.round(std.a)}°`), noB ? h("li.ok", null, h("i", { "aria-hidden": "true" }), h("b", null, "β"), h("span", null, "not used below 43°, the roof of cartilage decides")) : row(off(mine.b - std.b), "β", `you ${Math.round(mine.b)}°, this hip ${Math.round(std.b)}°`)));
      if (!at.good && at.a && Math.abs(at.a - std.a) >= 3) out.push(h("p.say", null, `The plane alone moved α from ${Math.round(std.a)}° to ${Math.round(at.a)}°. No careful line can repair that.`)); out.push(h("p.fine", null, (truth() ? "White dashes: the lines as they lie in the shapes. " : "This plane shows too little for the right lines. ") + "Good means within 4°.")); if (S.mode === "baby" && !noB) { const g = classify(mine.a, mine.b, baby.age); if (g !== S.answer && !(mine.a < 43)) out.push(h("p.fine", null, `Your own angles would give ${g} at this age.`)); }
      out.push(h("div.go", null, S.mode === "baby" ? btn("Next baby", () => mode("baby", true), ".primary") : btn("Back to the probe", () => stage("find"), ".primary"), S.mode === "baby" ? btn(at.good ? "Look around in this hip" : "Show the right plane", () => { S.solved = S.lines = true; stage("find"); ridealong(); }) : btn("Try a new baby", () => mode("baby", true)), S.mode === "baby" && btn("Practise this type", drill))); const s = G.load().babies; if (S.mode === "baby" && s) out.push(h("p.fine", null, `So far: ${s.n} ${s.n === 1 ? "baby" : "babies"}, type right in ${s.ok}.`)); return out;
    }
    const drill = () => { const b = S.baby; S.mode = "practice"; S.solved = false; type(b.kind === "IIa" ? G.sign(b.a, b.age) === "\u2212" ? "IIa-" : "IIa+" : b.kind, true); };
    function mode(m, fresh) { stop(); if (m === S.mode && !fresh) return; S.mode = m; S.solved = false; S.sel = null; film.mark(null); if (m === "baby") { S.baby = newBaby(S.baby && S.baby.kind); S.see = S.r = null; M.bring(S.baby.P); S.q = { slide: 0, up: 0, turn: 0, tilt: 0 }; } else S.q = start(); stage("find"); moved(); aim(900); }
    function type(k, fresh) { stop(); S.type = k; if (fresh) S.q = start(); S.sel = null; film.mark(null); stage("find"); moved(); if (fresh) aim(900); }
    const start = () => ({ slide: Math.round(sign() * rnd(3, 7)), up: 0, turn: Math.round(sign() * rnd(8, 17)), tilt: Math.round(sign() * rnd(4, 8)) });
    function elsewhere() { stop(); S.q = start(); for (const k in S.q) put(k, S.q[k]); moved(); }
    /** The same way every time: lower limb, wing, labrum. */
    function ridealong() { stop(); const me = ++ride, t0 = performance.now(), q0 = { ...S.q }, z = base() || { slide: 0, up: 0, turn: 0, tilt: 0 }, L = [["slide", 0, 1500], ["up", 0, 1500], ["turn", 1800, 1500], ["tilt", 3600, 1300]], e = x => x * x * (3 - 2 * x); if (G.still()) { for (const k in q0) put(k, -z[k]); return moved(); } (function go(now) { if (me !== ride || S.stage !== "find") return; for (const [k, a, d] of L) put(k, -z[k] + (q0[k] + z[k]) * (1 - e(Math.max(0, Math.min(1, (now - t0 - a) / d))))); moved(); if (now - t0 < 5000) requestAnimationFrame(go); })(t0); }
    const stop = () => { ride++; };

    // ---------- buttons on the pictures ----------
    $(".tools .names", el).onclick = () => { S.names = !S.names; panelNow(); film.redraw(); live(); }; $(".tools .lines", el).onclick = () => { S.lines = !S.lines; panelNow(); film.redraw(); model(); live(); };
    $(".cutb", el).onclick = () => { S.cut = S.cut === false; cover(); }; $(".homeb", el).onclick = () => aim(700); $(".swap", el).onclick = () => { el.classList.toggle("big3"); requestAnimationFrame(() => aim(0)); };
    return {
      async enter(q, fresh) { const t = q.type && LIST.find(([k]) => k === q.type || k === q.type.replace("\u2212", "-")) || q.type === "IIa" && LIST[2]; if (!cam) cam = HIP.camera(got); if (fresh) open3d(); if (t) { S.mode = "practice"; S.type = t[0]; S.q = { slide: 0, up: 0, turn: 0, tilt: 0 }; S.lines = true; stage("find"); } else if (q.baby !== undefined) mode("baby", true); else if (fresh) stage(S.stage); moved(); },
      leave() { stop(); clearTimeout(timer); if (cam) { cam.close(); cam = null; } if (B) { B.dispose(); B = null; } three.replaceChildren(); }, state: S, get bench() { return B; }, film, put: (q) => { for (const k in q) put(k, q[k]); moved(); }, marks,
    };
  });
})();
