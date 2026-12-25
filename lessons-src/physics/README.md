# Radiology physics

One topic is taught in one place. How a machine makes the picture, and dose, stand here. What is done to a patient stands in the IR course. MRI is a chapter of this course with its own address (`site/mri-physics/`). 3D models stand once, in `site/take-apart/`.

## Where things come from

The labs are generated from the atlas "One Patient, Six Machines" (its folder is named in `lessons-src/atlas-path.txt`, which only exists on the author's computer or can be set there).

| File | What it is |
|---|---|
| `lessons-src/site-tools/physics.mjs` | the generator: writes `site/physics/js/{core,app,stage3d,work,gpu,quiz,words,syllabus,index}.js`, `js/labs`, `js/more`, `css/more.css`. Do not edit those by hand |
| `lessons-src/physics/edits.mjs` | what is changed or left out on the way. Every edit must match exactly, otherwise the generator stops |
| `site/physics/index.html`, `js/lesson.js`, `js/course.js`, `js/sources.js`, `css/physics.css` | written by hand: order of the chapters, start page, tables, sources of each lab |
| `site/assets/labs/` | the page around a lab, shared with MRI |
| `lessons-src/site-tools/physics-pics.mjs` | pictures of the labs and of the plane on the start page |

The steps of the labs (controls, hints, "Show me") stand in `site/physics/js/guide.js` and `site/mri-physics/js/guide.js`, written by hand; fields: `guide()` in `site/assets/labs/shell.js`.

After a change: `physics.mjs`, `build.mjs`, `check-physics.mjs`, `check-steps.mjs`. The build itself does not need the atlas.

## Held back

MR safety, doses of contrast media, advice in pregnancy and radiation law are not published until somebody qualified has read them. `GUARD` in `edits.mjs` stops the generator when a word of these topics gets through. No physicist has read the rest; the start page and every lab say so.
