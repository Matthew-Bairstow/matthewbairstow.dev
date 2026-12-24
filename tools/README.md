# Tools

The site has no build step: every page is plain HTML and is served as it is. These scripts only
regenerate the drawings and files that are checked in. They need Node 18 or later and nothing else.

## Track drawings

```sh
node tools/track-svg.mjs path/to/usim/tracks/FSE24.yaml --id=fse24 --class=trace > drawings/fse24.svg
node tools/track-svg.mjs path/to/usim/tracks/FSUK23.yaml --id=fsuk23 --class=quiet > drawings/fsuk23.svg
node tools/inline-drawings.mjs
```

`track-svg.mjs` reads a USiM (PacSim) track file, rotates the track to fit a wide frame, and draws the
cones plus a centre line. `inline-drawings.mjs` copies each `drawings/*.svg` into every page between
`<!-- drawing:name -->` and `<!-- /drawing -->`. Drawings are inlined so the page's CSS colours,
dark mode and the trace animation reach them.

If the drawing changes, update the numbers in the title block on `index.html` (the script prints them).

## og.png and cv.pdf

Serve the site locally (any static server from the repo root), then with Chrome or Edge:

```sh
# social preview card, 1200 x 630, from tools/og-card.html
msedge --headless=new --window-size=1200,630 --screenshot=og.png http://localhost:8137/tools/og-card.html

# one-page CV from the Experience page's print styles
msedge --headless=new --no-pdf-header-footer --print-to-pdf=cv.pdf http://localhost:8137/experience.html
```

`og-card.html` holds its own copy of the FSE24 drawing; paste in the new SVG if that changes.
Check that `cv.pdf` is still one page after editing `experience.html`.
