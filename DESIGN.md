# Design rules for matthewbairstow.dev

Every page follows these rules. If a change breaks one, change the rule here first or don't make the change.

## Why these rules exist

AI-generated ("vibe coded") sites converge on the same look: purple/blue gradients, Inter or system fonts,
dark mode with glowing accents, every block in a rounded card that lifts on hover, pill-shaped tags,
fade-in animations, coloured left borders, emoji icons, a centred "Hi, I'm ..." hero, and copy full of
"passionate", "robust", "leverage", "seamless". This site avoids all of them on purpose.

## Feel

Two words: **printed** and **drawn**. A well-set CV on good paper, with engineering drawings pinned to it.
The drawings come from real work (track files, frame trees, pipelines), never stock art or decoration.

## Colour

| Token          | Light     | Dark      | Use                                     |
|----------------|-----------|-----------|-----------------------------------------|
| `--paper`      | `#f5f2eb` | `#1c1c1a` | Page background                         |
| `--ink`        | `#1c1b19` | `#dcd9d2` | Body text                               |
| `--ink-strong` | `#1c1b19` | `#eeebe5` | h1, h3 and the site name                |
| `--ink-2`      | `#5a564e` | `#9b978e` | Dates, secondary text                   |
| `--rule`       | `#d6cfc0` | `#3b3a36` | Hairline dividers, drawing frames, grid |
| `--accent`     | `#9b2c1d` | `#d9957f` | Links, active nav, the line in drawings |
| `--cone-b`     | `#2459a8` | `#7ea3e0` | Blue cones, inside drawings only        |
| `--cone-y`     | `#c99a06` | `#dcb64a` | Yellow cones, inside drawings only      |

One accent colour for text. The cone colours are data (they are the colours of the real cones) and only
ever appear inside an SVG drawing. No gradients, no glows, no shadows.

Dark mode is a neutral charcoal, not black, with off-white text that is not cream. Light text on dark
looks heavier, so dark mode drops the serif weight (400 to 360, 600 to 560) and uses antialiased smoothing.
Link underlines are a faded version of the accent in both themes.

## Type

- **Source Serif 4** for headings and body. Body 1.0625rem / 1.6.
- **IBM Plex Mono** for small metadata only: dates, nav, section labels, figure captions, title blocks, "Built with" lines.
- Heading scale: h1 2.75rem, h2 is a small numbered mono label (`01 / Work`), h3 1.25rem. Nothing else.
- Both fonts are self-hosted in `/fonts`, Latin subset only.

## Layout

- Left-aligned. The page frame is 64rem; running text stays within 44rem. Nothing centred.
- Drawings (`figure.fig`) may use the full 64rem frame. Text never does.
- Corner radius: 0. Containers: none, except a drawing frame (1px `--rule` border) around a figure.
- Every figure has a caption starting with its number: `Fig. 1`. Captions are mono, small, `--ink-2`.
- The hero drawing carries a title block like an engineering drawing: a grid of label and value cells in 1px rules.
- Experience, education and projects use a two-column CV row: date on the left (10rem), content on the right.
  Below 640px the date sits above the content.
- Skills are plain comma-separated lists, never pill tags.

## Motion

One animation on the whole site: the line in the home page track drawing traces itself once on load
(CSS `stroke-dashoffset`, about 2.5 seconds). It is switched off under `prefers-reduced-motion` and in print.
Everything else: link underlines change colour on hover; that's it.

## Print

Every page prints cleanly: no nav or footer, black on white, URLs shown after external links.
The Experience page is written to print as a CV, and `cv.pdf` is generated from it (see `tools/README.md`).

## Copy

- First person, plain, specific. Say what was done and with what, and say what state it is in (merged, on a branch).
- Banned words: passionate, robust, leverage, seamless, empower, unlock, journey, cutting-edge, delve.
- No em-dashes in page copy. No emoji.

## Technical baseline

- Every page: unique `<title>`, meta description, Open Graph tags with `og.png`, favicon, skip link.
- Headings in order (one h1 per page, no skipped levels).
- Visible keyboard focus. Text contrast at least 4.5:1 in both themes.
- Every SVG drawing has `role="img"` and a `<title>` that says what it shows.
- No JavaScript in pages. Drawings are generated ahead of time by scripts in `tools/`.

## Privacy

Email (`general@matthewbairstow.dev`), GitHub and LinkedIn only. No home address, no phone number.
