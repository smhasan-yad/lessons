# The 3D devices

One model = two files in `site/assets/bench/models/`: `<id>.js` (shapes and how it is used) and `<id>.words.js` (everything one can read). The page around them, the camera, taking apart, cutting, the live monitor, tours and the quiz come from the engine in `site/assets/bench/`.

A model is good when a radiologist who uses the device every week recognises it, finds nothing wrong, and still learns something. It has two sides:

- **Take it apart**: closed, covers off, exploded, laid out, cut open. Every part can be clicked and explains itself.
- **Use it**: the procedure in 5 to 8 steps inside cut-open anatomy, with settings that change the outcome, live numbers, and a monitor that shows what fluoroscopy, DSA, CT or ultrasound would show at that very moment. The monitor is computed from the shapes. Nothing is painted.

## Read first

1. `site/assets/bench/models/balloon.js` and `balloon.words.js`: the worked example. Open its pictures: `node lessons-src/site-tools/look.mjs balloon`
2. The skill `interactive-3d-teardown`: `references/kit-api.md` (every shape function and surface), `references/machine-format.md` (parts, stages, frames, flows), `references/realism.md`, `references/pitfalls.md`
3. `site/assets/bench/models/_ir.js`: hollow tubes, luers, taps, wires, dials that several devices share
4. The heads of `tissue.js`, `flesh.js`, `acts.js`, `monitor.js`: a few lines each

## Rules

- **Facts first.** Write 8 to 15 real dimensions, pressures, times at the top of the shapes file, with where they come from: instructions for use (FDA, manufacturers), standards (ISO), society guidelines (CIRSE, SIR), papers on PMC. Look them up, do not trust memory. A number you cannot confirm is written as "about" and named in the note `s`.
- **Own words, own drawings.** No sentences copied from anywhere, no maker's drawing traced, no brand on the device (print "Radyssey ..."). Brand names may stand in the source list only. Never cite or use a textbook.
- **Public page.** No patient data, no names of people, nothing about the owner's work.
- **Medical care.** Doses, limits and indications only with a source, and never as an instruction for a patient. Where guidelines differ, say so.
- **Reviewed:** the field `rev` says honestly what was checked and that no radiologist has reviewed the model yet.
- **Change only your own files.** The engine, `_ir.js`, `balloon*`, the tools and other people's models are read-only for you. If the engine lacks something, work round it in your file (helpers of your own go to `_<name>.js` in the same folder and into `needs`) and report it at the end.
- No commits, no pushes, no servers. Stop only programs you started.

## Style of the words

Short sentences. Plain English that a tired resident understands at the first reading; the correct term is given once, in brackets if needed. Say why something is built like this, and what would happen without it. No exclamation marks, no sales talk, no "simply", "crucial", "leverage", "not only ... but also". No long dashes: use a colon, a comma or a new sentence. Ranges as "80 to 130 cm". Units with a space. British spelling as on the rest of the site (haemorrhage, tumour, catheterise), sentence case in titles. Numbers that matter for safety must agree everywhere in the model.

## The words file

```js
WORDS.balloon = {
  t: 'Angioplasty balloon', z: '6 × 40 mm, 5 F',            // name, size in a few words
  g: 'open', o: 1, needs: ['_ir'],                          // room of the gallery (in, open, close, divert, organ, stay, room, us, mr), place in it, helper files
  w: 'Presses a narrowed artery open to a known width.',    // one line for the gallery
  poster: 'open=0',                                         // view for its picture in the gallery
  x: 'Two short paragraphs: what it is, and the one idea behind it.',
  d: [['Guidewire', '0.035 in (0.89 mm)'], ...],            // 4 to 6 lines
  s: 'What is simplified or estimated in this model.', rev: 'What was checked and when.',
  src: [['Title', 'https://...', 'what it was used for'], ...],      // 3 to 8, primary sources, opened and read
  tour: [{ t, x, set: { open: 1, part: 'hub' }, focus: [...], dir: [x, y, z] }, ...],     // 4 to 6 steps through the device taken apart
  use: { t: 'open a narrowed thigh artery', s: 'note', steps: [{ t: 'Look first', x: 'what is done and why', m: 'what the monitor shows now', w: 'what to take care of' }, ...] },
  p: { hub: { n: 'Hub', w: 'its job in one sentence', h: 'how it works, why like this', d: [['Side branch', '32°']], f: 'what goes wrong and how one notices', e: 'for the engineer: a formula worked out with numbers, a design choice', l: [['Source', 'https://...']], s: 'simplified here', k: 'search words' }, ... },
};
```

Every part has `n`, `w`, `h`; most have `d` or `f`; at least a third have `e`. 50 to 100 words per part. Anatomy parts that only exist during use get words too.

## The shapes file

Millimetres everywhere, `unit: 1`. Long devices are built along x with the tip at x = 0 and the body towards -x, so that they can be threaded along a path. Real lengths of a metre are cut down to 150 to 250 mm, and the note says so.

```js
MACHINES.balloon = {
  id: 'balloon', unit: 1, floor: -26, ao: .014, dot: .34,
  view: { dir, open, laid, cut, list: [parts that decide the framing when closed], list2: [... when exploded] },
  cut: { a: [0, 0, 1], b: [1, 0, 0], at: [-32, 0, 0], range: 3 },      // the half in front of the plane is taken away
  systems: [['work', 'Balloon'], ...],                                  // up to 8 groups
  build(K) { K.part(id, { sys, t, to, ... }, p => {...}); K.flow({...}); },
  frames: { needle: { at, axis: 'z', rate: 0 } },                      // things that turn: B.turn(name, degrees)
  monitor: { kind: 'xray', at, size, plain: true },                    // what the monitor shows of the device on the table
  use: {
    legs: 6,                    // steps - 1. The moment u runs from 0 to legs; every whole number is a step of the words
    cut: 'half', floor: null,   // cut and floor while it is used (null: no floor)
    only: ['artery', ...],      // parts that exist only while it is used: anatomy, helpers
    without: ['sleeve', ...],   // parts that are away while it is used
    secs: [2.4, 3, ...],        // seconds each leg plays
    set: [{ k: 'lesion', t: 'The narrowing is', v: 'fibrous', list: [['soft', 'Soft'], ...] }, { k: 'p', t: 'Pressure', v: 10, min: 4, max: 20, step: 1, unit: 'atm' }],
    view: { box: [[centre], [size]], dir }, look: [null, null, { box: [[...], [...]], dir }, ...],      // camera; null: as before
    at(B, u, s) { ... },        // put everything where it belongs at moment u with settings s
    read(u, s) { return [['Pressure', '8.0 atm', 'warn'], ...]; },      // 3 to 6 live numbers, third entry 'warn' or 'good' if it needs a colour
    flow: (u, s) => 'blood',    // which flow runs, or ''
    rest: {...}, watch: (u, s) => ({ kind: 'dsa', at, size, ... }),     // monitor when lying on the table, and at moment u
  },
};
```

**`at(B, u, s)` must depend on u and s only.** The visitor drags the slider to and fro. Write one function `state(u, s)` that works out every number of the moment (positions, widths, pressures) and use it in `at`, `read` and `watch`, so that picture and numbers always agree. Physics belongs there: Poiseuille, Laplace, heat, spring force, geometry. `Bench.leg(u, 2, 3)` is 0 up to step 2 and 1 from step 3 on, soft at both ends.

| To do | Use |
|---|---|
| Move a device along a vessel | `B.thread(ids, track, s, { key, twist, pre, rigid })`. `track = Kit.track(points)`, `s` = where the tip is along it. `pre(x, y, z, o)` changes the shape before it is bent (balloon, folds). `rigid: x` keeps a hub or needle straight and only moves it |
| Change a shape | `B.morph(id, (x, y, z, o) => { o[0] = ...; }, key)`, from the shape as it was built |
| Move a part as it is | `B.shift(ids, [x, y, z])`; turn a frame: `B.turn(name, degrees)` |
| Take away, bring back | `B.away(ids, true or false)` |
| Turn to glass for a moment | `B.mist(ids, true or false)` |
| Colour (blood in a clot, heat in tissue) | `B.tint(id, '#hex', share)` or `B.tint(id, (x, y, z, rgb) => {...})` |
| Many small things (beads, bubbles, crumbs) | build `p.put(mat, Kit.G.swarm(n, r))` as the only solid of its surface, then `B.scatter(id, n, (i, o) => { o[0..2] = place; o[3] = size }, key)` |
| Dots that show a flow | `K.flow({ id, name, color, until: .1, r, speed, paths: [{ path: [[x, y, z], ...] }] })` |
| Make a coil, a loop, a pigtail unfold | build it straight along x and thread it onto a track that ends in the coiled shape; blend two tracks by building the points from u |

`key`: a text made of the numbers that matter. If it is the same as last time, nothing is computed. Always give one.

**Cutting.** Taken apart, all parts are cut. In use, the parts in `only` are cut and the device stays whole. `cut: false` keeps a part whole always, `cut: true` cuts it always (a port with the needle in it).

## Anatomy

`Kit.G.vessel(track, r(s, angle), wall, { n, seg })` is a single hollow vessel, `Kit.G.rod(track, r)` a solid of changing width, `Kit.G.blob` a simple organ. For anything that branches or is not round use `flesh.js`:

```js
const F = Kit.sdf;                                        // ball, egg, box, way (tube along a path), half; or(k, ...), and, cut, grow, shell, rough, put
const T = Kit.tree([{ way: [[0, 70, 0], [0, -70, 0]], r: 10 }, { way: [[0, 8, 0], [-20, 4, 2], [-44, -4, -8]], r: s => 2.8 - s }], { wall: 1.4, blend: 5 });
p.put('artery', Kit.G.field(T.wall, .75));                // cell .75 mm: a wall needs at least 1.8 cells or it gets holes
q.put('contrast', Kit.G.field(T.lumen, 1));               // what fills it, one solid, right for the monitor
p.put('kidney', Kit.G.field(F.rough(F.cut(6, F.egg([0, 0, 0], [17, 30, 14]), F.egg([19, 0, 0], [10, 13, 9])), .5, 14), 1.4));
```

A field costs about (surface in mm²) / cell² × 2 triangles and up to a second to make. Build each once, outside `build`, on first need: `let W; ... build(K) { W = W || Kit.G.field(...) }`. Anatomy that bends every moment must stay near 25,000 points in all; what stands still may have more.

Directions: +x patient left, +y head, +z front, unless a device lying along x is easier to see; then say in the note how the patient lies. The cut plane removes what lies towards +z, so put the interesting section at z = 0.

Sizes must be right: common femoral artery about 8 mm, infrarenal aorta about 18 mm, IVC about 20 to 22 mm, main portal vein about 12 mm, right hepatic vein about 9 mm, kidney 11 cm, liver 15 cm. Look them up.

## Surfaces

Tissue: skin fat muscle fascia artery intima vein veinin portal bone spongy cartilage marrow liver kidney medulla bowel mucosa bile lung plaque calcium clot tumour pus nerve brown (colon content) stone blooded veined (opaque blood for cut lumens). See-through: blood contrast saline urine air. Devices: nitinol cobalt platinum titanium steel gold ptfe eptfe nylon (clear) pebax hydro dacron silicone acrylic (clear) plastic rubber wirex. More in `kit-api.md`. Colours: `'pebax#2f6fb0'`.

Each surface also has physics for the monitor (table at the top of `monitor.js`). `film: false` keeps a part off the monitor, `film: 'steel'` gives it another surface's physics.

## The monitor

| Kind | Settings |
|---|---|
| `xray`, `dsa` | `at` middle of the picture, `size` its width in mm, `dir` [0, 0, 1] looks like the 3D view from the front, `iodine` strength of contrast (1 = 300 mg/ml, .5 = half), `gain`, `plain: true` without a patient round it |
| `ct` | `at` middle of the upper edge, `u` to the right, `v` downwards, `size`, `level`, `width` |
| `us` | `at` middle of the probe's face, `u` along the probe, `v` into the body, `wide`, `depth` mm, `mhz`, `radius` and `angle` for a curved probe, `steer`, `gain` |
| all | `name`, `text` (what is seen, a few words) |

For CT and ultrasound the plane cuts through the closed solids: everything the beam meets must be a solid, from the skin to the depth of the picture (skin, fat, muscle, vessel wall, blood, bone). The order in which overlapping solids win: metal, gas, bone, calcium, plastic, cartilage, wall, fluid, clot, lesion, organ, medulla, muscle, fat, skin. So a vessel may simply lie inside a block of muscle.
DSA shows contrast only as a difference. For a run, show the lumen filled with `contrast`; before contrast arrives, take it away.

## Budget

15 to 35 parts, 2 to 4 materials per part, 100 to 600 thousand triangles, under 300 drawing calls, one moment set in under 20 ms.

## Work like this

1. Facts, with sources. 2. All parts as plain solids in place, look. 3. Movement: opening, use, monitor; look at every step. 4. Detail: bevels, second and third material, print, screws, threads, seams; look again. 5. Words. 6. Check. 7. Look once more at every picture in full size and repair what disturbs you.

```
node lessons-src/site-tools/models.mjs                                   list the models (run it after adding one)
node lessons-src/site-tools/look.mjs stent                               all pictures and one sheet
node lessons-src/site-tools/look.mjs --only use,cut stent                only these
node lessons-src/site-tools/look.mjs --view 'stent?use=3&c=size:7' 'stent?open=1&part=hub'      single views
node lessons-src/site-tools/check-models.mjs stent                       must say PASS
```
Give `--out <a folder of your own>` so that pictures do not get mixed up. Look at them with the Read tool. The check cannot see a needle that goes through a bone, a stent outside its vessel or a picture that shows nothing: you can.

## Things that went wrong before

- **A device outside its vessel**: thread it along the path of the lumen, not of the wall, and look at the cut from the side and from the end.
- **Everything the same size on the picture**: use `look` to go near for the step that matters, and back out for the next.
- **Clear parts** (`nylon`, `acrylic`, `contrast`) have no cut face. What must show in a cut needs an opaque surface.
- **Open solids**: a tube made of a bare sleeve has no wall. Use `IR.tube`, `Kit.G.vessel`, `lathe` with a closed outline. Solids of one part must not run through each other, or the hatching and the monitor count twice.
- **An empty monitor**: `size` too large for a thin device, or `at` left at the origin.
- **Needles of gauges, arrows, scales** must show the same number as the panel.
- **Parts that nobody can click** because they lie inside others in every view: give them a way out (`to`).
- **Labels only inside `build`.** `Kit.label.text`, `.plate`, `.art` draw on a shared sheet.
- **`t`, `to`**: outer layers leave first and furthest; three overlapping windows; one part stays put.

## Engine notes

- **Work that finishes later** (loading, a scan, a worker) must check that its page, mode and bench still exist before it touches them (`B.gone`). Orderly tests miss this: `check-hammer.mjs` presses at random and found it five times.
- The quiz asks only for parts inside the picture once everything has come to rest: `check-quiz.mjs` plays it on every model.
- A monitor of kind `own` draws itself; set `monitor.fresh = true` when its picture arrives late. The CT monitor's `at` is the middle of its upper edge.
- `use.only` takes ids of parts: each of them is cut during use and gets no place on the table by its own name. `use.without` takes parts or whole groups. `cut: true` on a part keeps it cut during use. `view.box` and `look[].box` are [centre, size].
- Links: `#balloon?use=4&c=lesion:calcified,p:14`. Without `cut` a link shows what `use.cut` says, `cut=` keeps the body whole. `check-models.mjs` follows such links while the model is open.
- A part that is there only during use can be chosen from the list, from the search and by a link while the model lies apart: the page then goes to the first step that shows it and turns the camera to it if it lies outside the picture. `check-models.mjs` presses every line of the list in two window sizes.
- Texts take **bold**, *italic*, `code`, links and MathML. `$...$` is understood only in texts that come from the atlas: `from-atlas.mjs` turns it into MathML. `check-look.mjs` reports any notation that a reader would see (finding `raw`).
- MR safety rules and doses of contrast media stay out of the public texts until a qualified person has read them. Where an atlas text contains some, `SAY` in `from-atlas.mjs` replaces the sentence; the script stops if the sentence has changed.
- `Kit.sdf.or` and `Kit.tree` need at least two elements. Nets need a box that holds the whole body.
- `IR.rod` and `IR.tube` run along x only. `thread` flattens a tube when `up` is parallel to its path.
- An unknown surface name stops the model from loading; `air` is see-through. A tour `set` written as text breaks without a message.
- `bench.js`, `kit.js`, `orbit.js` and `three.min.js` are exact copies from the atlas: never edit them here.
