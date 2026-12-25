# How the site is laid out, and how it teaches

Made in December 2026, after "unintuitive, clunky, difficult to navigate and very busy". Colours and words: `DESIGN.md`. Where the two differ, this file is newer.

**One idea: one picture, one thing to do, one yellow button.** Nothing is taken away. What is not needed now waits behind one plainly named button, and nothing is ever locked.

## Words for places

| Course | Next level | Page |
|---|---|---|
| Radiology physics | chapter (MRI is one, with its own address) | lab, or machine |
| Interventional radiology | module | topic |

Never "chapter" for a lab.

## Frame of every page

1. **Header:** Physics, Interventional radiology, 3D models, Progress, Find anything, lights. About stands in the footer. The run simulator and the 3D vessels belong to Interventional radiology.
2. **Bar under it** (`.cbar`, courses only): `Contents`, then where I am (`.crumbs`, `#where`), and at the right before, "4 of 7", next (`.cpos`).
3. **Menu** (`#nav`): open beside start, module and question pages. Where there is a picture to work with (`body.labbed`) it is closed and slides over the page from `Contents`. It lists chapters or modules with "3 of 7"; only the current one is open.

## A page with a picture (lab, machine, topic)

Picture as large as possible at the left. Under it only the controls of this step, at most six, no scrolling; then `All controls` and `Reset`. At the right a panel: tabs, text, and a foot that never scrolls away with `Back`, the steps, and the yellow button that says what comes next.

A lab goes: **look** (what this is, first part of the text), **predict** (a question whose answer can be watched), **try** (one task per step, with a hint, `Show me`, live numbers, and the explanation once it is done), **check** (three questions). `Read`, `Physics` and `Build it` keep the whole text. What a lab needs for its steps stands in `js/guide.js` of the course; fields in `guide()` of `site/assets/labs/shell.js`; `check-steps.mjs` tries every task.

## Start pages

Title, two lines, one yellow button ("Carry on: ..." or "Start: ..."). Then the chapters or modules as rows (`.chaps`, `.chap`), one open at a time. Then revision. Then how far to trust it. Nothing is listed twice.

## Type

Inter everywhere, from `site/assets/fonts/` (SIL Open Font License). Five sizes, nothing between them:

| Variable | Size | For |
|---|---|---|
| `--t-s` | 13 px | small print, labels, controls under a picture |
| `--t-m` | 15 px | interface, text in panels |
| `--t-l` | 17 px | reading text on pages, headings in panels |
| `--t-xl` | 22 px | headings of sections, title in a panel |
| `--t-xxl` | 36 px | title of a page |

Weights 400 and 600. Headings 600. Lines 1.35 in the interface, 1.6 for reading, at most 75 characters.

## Calm

- Three surfaces: page, panel, picture. Inside a panel separate with space or one thin line, never a box in a box.
- Yellow is for the one next step. Links that set a lab are ink with a dotted line; they turn yellow once pressed.
- Distances from 4, 8, 12, 16, 24, 32, 48.
- No coloured bar on one side of a box. No capitals for labels. No arrows or symbols typed into button text. No middle dots between words.

## Must keep working

Every address and `#...` that worked before. Progress kept in the browser under the same names. Dark and light. Keyboard. The four topics held back (MR safety, contrast doses, pregnancy, UK radiation law) stay out, and so do names of work projects.
