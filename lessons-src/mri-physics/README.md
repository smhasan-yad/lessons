# Inside the magnet (MRI hardware and physics)

The lesson lives in `site/mri-physics/`: a start page with a live picture, the scanner in seven 3D models, 16 labs, 95 questions and 17 true or false stems, a page with numbers and words.

| File in `site/mri-physics/` | What it is | Change it |
|---|---|---|
| `index.html`, `css/lesson.css`, `css/labs.css` | page, reading column, dark stage of the labs | by hand |
| `js/mri.js` | contents, addresses, start page, scanner, frame of a lab, questions, reference | by hand |
| `js/lesson.js` | order of the chapters, texts on the scanner, sets of questions | by hand |
| `js/sources.js` | sources of each chapter | by hand |
| `js/core.js, app.js, stage3d.js, work.js, gpu.js, index.js, quiz.js, words.js, slice.js, labs/*.js` | physics, workbench and labs | never here: they are made from the atlas by `lessons-src/site-tools/mri.mjs`; changes and corrections go in `lessons-src/mri/edits.mjs` |
| `img/*.webp` | pictures of the chapters | `node lessons-src/site-tools/mri-pics.mjs [labs]` |

The 3D models of the scanner are shared with the whole site: `site/assets/bench/models/`, see `lessons-src/MODELS.md`.

- **Take over a newer atlas:** `node lessons-src/site-tools/mri.mjs <copy of the atlas folder>`. The atlas is a private project of the author. The script stops at every sentence it cannot find any more and at physics that was not taken along.
- **Check:** `node lessons-src/site-tools/check-mri.mjs` after a build: every link in every lab, the models, the questions, old addresses, the phone. About half a minute.
- **Kept in the reader's browser:** `radyssey:mri-labs` (opened chapters, things tried, answers) and `radyssey:mri-physics` (best score of each set of questions; the same name as in the first edition).
- **Left out on purpose:** the safety rules of an MR unit and doses of contrast media, until a qualified person has read them.

The first edition (one bundled file, November 2026) is in the history of this repository, commit 9e0e1f1.
