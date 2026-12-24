// One version of a true or false stem, for the practice exam.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  App.tfDraw = (q, r) => { const n = q.i.filter(x => !x[1]).length, W = [.05, .15, .42, .24, .12, .07].map((w, k) => k < n ? 0 : w); let t = r() * W.reduce((a, b) => a + b, 0), k = n; for (let i = n; i < 6; i++) { t -= W[i]; if (t <= 0) { k = i; break; } } const two = q.i.filter(x => x[1]); for (let i = two.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [two[i], two[j]] = [two[j], two[i]]; } const yes = new Set(two.slice(0, k - n)), L = q.i.map(x => !x[1] || yes.has(x) ? { t: x[0], ok: true, why: x[2] } : { t: x[1], ok: false, why: x[2] }); for (let i = L.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
})();
