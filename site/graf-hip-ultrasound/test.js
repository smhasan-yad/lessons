/* Test it: questions, half of them on pictures that the scanner computes while the page is open.
   The first eight are those of the first version of this lesson, in the same order, so that saved answers still fit. Append new ones at the end. */
(function () {
  "use strict";
  const G = window.GRAF, { $, h, Film, load, save } = G;
  const Q = [
    { q: "You see a dark, speckled ball under a bright line. What is the ball?", o: ["Femoral head", "Bladder", "Labrum"], a: 0, w: "In a baby the femoral head is cartilage, so it is dark and lets sound through.", s: "o" },
    { q: "On the screen, as you scan, the top of the picture is", o: ["medial", "lateral, where the probe lies", "cranial"], a: 1, w: "The probe lies on the outside of the hip, so the top of the picture is lateral.", s: "k" },
    { q: "The wing of the ilium on your frozen picture is curved. What do you do?", o: ["Measure anyway", "Scan again", "Use only β"], a: 1, w: "The slice does not lie in the standard plane. Turn the probe until the wing is straight.", s: "o" },
    { q: "α 62°, β 50°. Which type?", o: ["Ia", "IIa", "D"], a: 0, w: "α of 60° or more with β of 55° or less is type Ia, a mature hip.", s: "o" },
    { q: "α 56° at 6 weeks. Which type?", o: ["IIa", "IIb", "IIc"], a: 0, w: "50 to 59° up to three months is type IIa. With 55° or more at six weeks it is IIa+, on time.", s: "ob" },
    { q: "α 56° at 18 weeks. Which type?", o: ["IIa", "IIb", "III"], a: 1, w: "The same angle after three months is late ossification, type IIb.", s: "o" },
    { q: "α 46°, β 82°. Which type?", o: ["IIc", "D", "Ib"], a: 1, w: "α of 43 to 49° with β over 77° is type D: the head begins to leave the socket.", s: "o" },
    { q: "The socket gets shallower and the head moves out. What happens to the labrum?", o: ["It is pushed up and out, so β rises", "It is pulled in, so β falls", "Nothing"], a: 0, w: "The head lifts the labrum. The cartilage roof line turns with it and β rises.", s: "o" },
    { q: "Which landmark is missing here?", p: { hip: "Ia", q: { slide: 6 } }, o: ["Lower limb of the ilium", "Labrum", "Femoral head"], a: 0, w: "The slice lies about 6 mm too far forward and misses the lower limb. The angles mean nothing.", s: "o" },
    { q: "Why must this picture not be measured?", p: { hip: "Ia", q: { turn: 17 } }, o: ["The wing of the ilium is not straight", "The head is too dark", "The labrum is missing"], a: 0, w: "The head end of the probe is turned to the front, so the wing leans towards the probe instead of running parallel to it.", s: "o" },
    { q: "What is wrong with the yellow line?", p: { hip: "IIa+", q: {}, lines: "bone" }, o: ["It runs through the bone instead of touching it", "It begins at the lower limb", "It should pass through the labrum"], a: 0, w: "The line leaves the lower limb and must just touch the bony roof. In a review of 131 studies, 26 drew α lines wrongly, mostly into the bone.", s: "w" },
    { q: "Which type is this?", p: { hip: "D", q: {}, lines: "right" }, o: ["IIc", "D", "III"], a: 1, w: "α lies between 43 and 49° and β over 77°. The head begins to leave the socket.", s: "o" },
    { q: "The head has left the socket. Which type?", p: { hip: "III", q: {} }, o: ["III", "IV", "IIc"], a: 0, w: "The head has pushed the cartilage roof up, so it lies above the head. That is type III.", s: "ok" },
    { q: "And this one?", p: { hip: "IV", q: {} }, o: ["III", "IV", "D"], a: 1, w: "The cartilage roof is pressed down between head and socket. That is type IV.", s: "ok" },
    { q: "What is the bright spot in the middle of the head?", p: { hip: "IIb", q: {} }, o: ["The bony centre of the head", "A vessel", "A loose body"], a: 0, w: "On ultrasound it appears at two to three months in girls and three to four months in boys. It throws a shadow.", s: "y" },
    { q: "The bony centre has grown large. Which landmark may its shadow hide?", o: ["The lower limb of the ilium", "The labrum", "The wing of the ilium"], a: 0, w: "The lower limb lies behind the head, seen from the probe. If it is hidden, the picture is not measured.", s: "o" },
    { q: "A dislocated hip does not show all landmarks in one slice. What goes into the report?", o: ["What you see, without angles", "Angles from the best slice", "The angles of the other hip"], a: 0, w: "A dislocated hip may be described outside the standard plane, but it is not measured there.", s: "o" },
    { q: "α 56° at 11 weeks. What does it mean?", o: ["IIa+, on time", "IIa\u2212, behind for its age", "IIb"], a: 1, w: "The bar rises from 55° at six weeks to 60° at twelve. At eleven weeks α should have reached 59°, so this hip is behind.", s: "b" },
  ];
  const SRC = { o: ["Ömeroğlu 2014", "https://doi.org/10.1007/s11832-014-0561-8"], w: ["Walter 2022", "https://doi.org/10.3389/fped.2022.990806"], k: ["Kilsdonk 2021", "https://doi.org/10.15557/JoU.2021.0024"], y: ["Yan 2023", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9816717/"], b: ["Bilgili 2018", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6251377/"] };
  const from = i => { const L = [...Q[i].s].map(k => h("a", { href: SRC[k][1], target: "_blank", rel: "noopener" }, SRC[k][0])), mail = "mailto:smhasan.yad@gmail.com?subject=" + encodeURIComponent(`Error report: hip question ${i + 1}`) + "&body=" + encodeURIComponent(`Question: ${Q[i].q}\n\nWhat is wrong, and what is the right fact (with a source if you have one)?\n`); return h("small.from", null, L.length > 1 ? "Sources: " : "Source: ", L[0], L[1] ? ", " : "", L[1] || "", ". ", h("a", { href: mail }, "Report an error")); };
  G.questions = Q;

  G.room("test", async el => {
    const box = $(".quiz", el), saved = load().quiz || [], A = Q.map((_, i) => Number.isInteger(saved[i]) ? saved[i] : null), head = h("p.score", { "aria-live": "polite" }), cards = [];
    const keep = () => { const n = A.filter(a => a !== null).length, ok = A.filter((a, i) => a === Q[i].a).length; save({ quiz: A, score: ok, answered: n, total: Q.length }); };
    const score = () => { const n = A.filter(a => a !== null).length, ok = A.filter((a, i) => a === Q[i].a).length; head.replaceChildren(h("span", null, n ? `${ok} of ${n} right${n < Q.length ? `, ${Q.length - n} still open` : ". All answered"}.` : `${Q.length} questions, nine of them on pictures.`.replace("nine", ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][Q.filter(q => q.p).length])), n ? h("button.rbtn.small", { type: "button", onclick: () => { A.fill(null); keep(); Q.forEach((_, i) => paint(i)); score(); } }, "Start over") : ""); };
    const paint = i => { const c = cards[i], a = A[i], q = Q[i]; c.o.querySelectorAll("button").forEach((b, k) => { b.disabled = a !== null; b.className = a === null ? "" : k === q.a ? "right" : k === a ? "wrong" : "off"; }); c.f.hidden = a === null; c.f.replaceChildren(h("b", null, a === q.a ? "Right. " : "No. "), q.w, a === null ? "" : from(i)); };
    Q.forEach((q, i) => {
      const o = h("div.opts", null, q.o.map((t, k) => h("button", { type: "button", onclick: () => { if (A[i] !== null) return; A[i] = k; keep(); paint(i); score(); } }, t))), f = h("p.fb", { "aria-live": "polite", hidden: true }), pic = q.p ? h("div.pic") : null, d = h("li" + (q.p ? ".with" : ""), null, pic, h("div", null, h("h3", null, q.q), o, f)); cards.push({ d, o, f, pic }); if (q.p) q.el = pic;
    });
    box.replaceChildren(head, h("ol", null, cards.map(c => c.d))); Q.forEach((_, i) => paint(i)); score();
    // the pictures
    await RdyBench.engine(); await RdyBench.model("hip"); const M = MACHINES.hip, F = new Map(), work = Q.map((q, i) => q.p ? i : -1).filter(i => i >= 0);
    const right = e => ({ b1: [1, e.wing.b + e.wing.k], b2: [12, e.wing.b + 12 * e.wing.k], ll: e.ll, rim: e.rim, lab: e.lab });
    for (const i of work) F.set(i, new Film(Q[i].el, { label: "Computed ultrasound picture for this question", draw(f) { f.compass(HIP.MM); const e = f.r && f.r.see, l = Q[i].p.lines; if (!e || !l) return; const P = right(e); if (l === "right") f.lines(P, { size: 13.5 }); else { f.through(P.b1, P.b2, G.COL.base, { w: 2 }); f.through(P.ll, [P.rim[0] - 2.6, P.rim[1] + 1.2], G.COL.roof, { w: 2 }); } } }));
    const cam = HIP.camera(r => { F.get(r.key).show(r); next(); }), next = () => { const i = work.shift(); if (i === undefined) return cam.close(); cam.snap({ key: i, hip: Q[i].p.hip, q: Q[i].p.q, W: 320, H: 320, wide: M.WIDE, depth: M.DEEP, seed: i }); }; next();
    return { enter() { } };
  });
})();
