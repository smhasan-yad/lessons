# How this site is made

`site/` is what you edit. `node lessons-src/site-tools/build.mjs` makes `site/_site` from it, which is what gets published. It needs Node 22 and nothing else. A push to `main` runs the same command and publishes the result (`.github/workflows/publish.yml`).

To look at it, open `site/_site/index.html`; no server is needed.

| Folder | Content |
|---|---|
| `site/index.html`, `about.html`, `progress/` | Start page, about, progress |
| `site/interventional-radiology/` | Course with 12 modules, run simulator, 3D anatomy. Notes: `interventional-radiology/README.md` |
| `site/physics/` | Radiology physics: 48 labs, 7 machine chapters, syllabus, questions. Notes: `physics/README.md` |
| `site/mri-physics/` | MRI: scanner, labs, questions. Notes: `mri-physics/README.md` |
| `site/graf-hip-ultrasound/` | Ultrasound of the infant hip: 3D hip and probe, live scan, test |
| `site/take-apart/` | All 3D models. Format and rules: `MODELS.md` |
| `site/assets/` | Design, header, search, 3D engine. Rules: `LAYOUT.md` (pages, steps of a lab, type), `DESIGN.md` (colours, words) |
| `lessons-src/site-tools/` | Build, checks, pictures. The first lines of each file say how to run it |
| `lessons-src/site-tools/addresses.txt` | Addresses that have been public. The build stops if one of them would disappear |

## Checks

Build first. All of them drive an installed Chrome or Edge and need no packages. No more than five browsers run at a time.

| Command (`node lessons-src/site-tools/...`) | Looks at | About |
|---|---|---|
| `check-site.mjs` | every page as published: menu, search, light, progress, links | 1 min |
| `check-look.mjs [site] [ir] [topics] [models] [mri] [physics] [graf]` | text cut off, overlapping, too small, too pale, wider than the phone, notation left in a text; dark and light, desktop and phone | 1 to 4 min each |
| `check-models.mjs [ids]` | 3D models: words, closed solids, every part visible and reachable from the list, every step of the use with every choice in both directions, links | 1 min each |
| `check-quiz.mjs [ids]` | "Find the part" played on every model | 2 min |
| `check-physics.mjs [start] [labs] [machines] [phone]`, `check-mri.mjs [start] [labs] [scanner] [phone]`, `check-graf.mjs`, `check-sim.mjs` | the lessons and the simulator, used like a reader would | 1 to 2 min |
| `check-steps.mjs [physics] [mri] [--only ids]` | the steps of every lab: no task is solved before it is tried, "Show me" solves it, its explanation exists | 5 min |
| `check-hammer.mjs [--seed n]` | random presses on every page, leaving pages while they load | 4 min |
| `node lessons-src/interventional-radiology/tools/test_dsa_core.js` | physics of the simulator | seconds |

`RDY_SITE=<folder>` lets the checks run on another copy of the built site. A new check must be seen failing once: plant the fault in a copy.

## A new lesson

1. A folder `site/<name>/` with `index.html` and relative paths. The empty markers `<!--rdy-hdr--><!--/rdy-hdr-->` and `<!--rdy-ftr--><!--/rdy-ftr-->` get the header and footer from the build.
2. A card on `site/index.html`, its address in `addresses.txt`, its topics in `site-tools/search.mjs`, a picture for sharing with `cards.mjs`.
3. Only original or openly licensed material: this repository is public. No patient data.
4. Build, run the checks, look at it in both lights and on a phone, have the content read by someone qualified.
