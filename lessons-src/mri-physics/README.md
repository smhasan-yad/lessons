# Inside the magnet (MRI hardware and physics)

The lesson lives in `site/mri-physics/`. Its files are generated; do not edit them by hand.

| File | What it is |
|---|---|
| `index.html` | Page shell: the shared header from `lessons-src/site-tools/header-snippet.html`, plus a chapters button for small screens |
| `atlas.js` | The app, bundled and minified (includes three.js, MIT; see `CREDITS.txt`) |
| `atlas.css` | The app's styles, on the `--rdy-*` tokens of `site/assets/radyssey.css` |
| `card.png` | 1200 x 630 share card, drawn from the live 3D scanner in the dark theme |

The source is a separate private project with its own build (`node build.mjs radyssey` writes this folder,
`node card.mjs` redraws the card). After changing `header-snippet.html`, rebuild the lesson so its header matches.

Everything on the page is original and generated in the browser: the 3D scanner, the plots and the digital
brain phantom. No patient images are used. Tissue T1 values follow Rooney et al., Magn Reson Med 2007;57:308-318;
the lesson's Reference chapter lists the figures that were not checked against a primary source.

Registered in `site/_quarto.yml` (`resources:`), `site/index.qmd` (Library row) and
`lessons-src/site-tools/sitemap_extra.py`.
