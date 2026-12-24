# Design of the lessons

**The idea: a reading room.** Film-blue surroundings, black films, one yellow wax pencil. Everything that can be looked at or tried stands on a dark film; everything that can be read stands beside it. Each lesson runs in the same order: open the machine, run it, read the picture, test yourself.

All values are variables at the top of `site/assets/radyssey.css`. Use the variables, never the numbers.

## Colour

| For | Variables |
|---|---|
| Surroundings, panels, raised panels | `--rdy-film`, `--rdy-plate`, `--rdy-raise`; `--rdy-deep` behind them, `--rdy-hair` and `--rdy-hair2` for lines |
| Text: normal, strong, second, small print | `--rdy-ink`, `--rdy-strong`, `--rdy-slate`, `--rdy-mute` |
| The wax pencil: the one thing to press, the one thing to see | `--rdy-beam` as a surface with `--rdy-on-beam` on it, `--rdy-beam-ink` as text or line |
| Rooms: angiography, ultrasound, MRI | `--rdy-ir`, `--rdy-us`, `--rdy-mr`, on a page through `.room-ir`, `.room-us`, `.room-mr` and `--rdy-room` |
| Right and wrong | `--rdy-good`, `--rdy-bad` with their washes, always with a word beside them |
| Pictures and 3D scenes, the same in both lights | `--film`, `--film-ink`, `--bench`, `--glass`, `--on-glass` |

- Dark is the standard. "Room lights" in the header switches to light and is kept for the next visit. Every page must read well in both.
- A room colour marks where something belongs (dot, small label). It never decorates.
- One yellow button per view.

## Type

Headings and running text of the lessons use the reading face of the device (Sitka on Windows, Charter on Apple, Noto Serif on Android), controls and labels its interface face. Nothing is downloaded, so pages are quick and work offline. Sentence case everywhere, figures of one height, lines of text no longer than about 75 characters.

## Rules

- No capitals for labels, no small heading above a heading, no single coloured word in a headline, no arrows after the text of a button.
- No coloured bar on one side of a box. A box has a thin line all round or a wash.
- Numbers in front of things only where the order matters: steps, chapters.
- Corners 4 and 5 pixels. No shadows under panels; only what floats has one (menu, search, labels over a film).
- Movement answers the reader or explains something. With "reduce motion" everything still works.
- On a phone the film stays at the top and what one reads moves below it. The main controls are 40 pixels high, none is smaller than 24 (`check-look.mjs` measures it).
- Pictures are computed or drawn here, or openly licensed and credited on the page.

## Words

Short sentences that a tired resident understands at the first reading. Say why. British spelling. A button says what happens ("Next: close the blades"). Every page says that it is for education only and not clinical advice; every lesson lists its sources, what was checked and what was not.

## Pieces

| Piece | Where |
|---|---|
| Header, footer, menu, search, light switch | `lessons-src/parts/`, filled into every page by the build; `site/assets/theme.js`, `search.js` |
| 3D bench: use it, take it apart, cut, monitor, parts, tour, quiz | `site/assets/bench/`, format in `MODELS.md` |
| Course page with film and reading column | `site/interventional-radiology/css`, `site/mri-physics/css` |
| Pictures for sharing, posters of the models | `site-tools/cards.mjs`, `posters.mjs` |
