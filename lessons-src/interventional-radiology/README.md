# IR atlas: build tools

The course itself lives in `site/interventional-radiology/`: `js/modules/` holds the 12 modules, `js/content.js` the texts, `js/study.js` questions and cards, `js/sources.js` the sources, `js/dsa.js` and `js/dsa_sim.js` the run simulator, `js/room.js` its 3D room, `js/anatomy3d.js` the vessel tree. The 3D devices are shared with the whole site (`lessons-src/MODELS.md`).

The tools here rebuild the anatomy and check the physics:

| File | What it does |
|---|---|
| `tools/build_anat.py` | Builds `js/anatomy_meshes.js` from BodyParts3D STL meshes: puts the meshes in a cm frame, warps the hand-built vessel tree onto them with a thin-plate-spline fit, then decimates and quantizes the meshes. |
| `tools/stlio.py` | Small STL reader used by `build_anat.py`. |
| `tools/want.txt` | The BodyParts3D structures to include (file, FMA id, name). |
| `tools/dumpv.js` | Dumps the vessel tree from `js/anatomy3d.js` for the warp step. |
| `tools/test_dsa_core.js` | Checks the DSA simulator's physics core: contrast conservation, dispersion, stenosis flow and the catheter table. Run `node lessons-src/interventional-radiology/tools/test_dsa_core.js`. |

Pictures of the modules: `node lessons-src/site-tools/course-pics.mjs`. The simulator in a real browser: `check-sim.mjs`.

An earlier, private study version of this course quoted a textbook. Nothing of it belongs here: no book pages, figures, quotes or page numbers. Every fact has a source of its own in `js/sources.js`.

You only need `build_anat.py` if you change vessel coordinates in `js/anatomy3d.js`. Python packages: numpy, scipy, fast-simplification (venv in `C:\venvs\Radyssey`).

BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan.
