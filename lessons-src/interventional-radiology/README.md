# IR atlas: build tools

The lesson itself lives in `site/interventional-radiology/`. These tools rebuild its data.

| File | What it does |
|---|---|
| `tools/build_anat.py` | Builds `js/anatomy_meshes.js` from BodyParts3D STL meshes: puts the meshes in a cm frame, warps the hand-built vessel tree onto them with a thin-plate-spline fit, then decimates and quantizes the meshes. |
| `tools/stlio.py` | Small STL reader used by `build_anat.py`. |
| `tools/want.txt` | The BodyParts3D structures to include (file, FMA id, name). |
| `tools/dumpv.js` | Dumps the vessel tree from `js/anatomy3d.js` for the warp step. |
| `tools/test_dsa_core.js` | Checks the DSA simulator's physics core: contrast conservation, dispersion, stenosis flow and the catheter table. Run `node tools/test_dsa_core.js`. |

You only need `build_anat.py` if you change vessel coordinates in `js/anatomy3d.js`. Python packages: numpy, scipy, fast-simplification (venv in `C:\venvs\Radyssey`).

BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan.
