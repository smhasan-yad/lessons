// One bank for the practice exam: the questions of this course and those of its MRI chapter.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const M = window.MRI_QUIZ || { q: [], tf: [] }; App.quiz.push(...PHY_QUIZ.q, ...M.q); App.tf.push(...PHY_QUIZ.tf, ...M.tf);
})();
