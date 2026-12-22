# Figure standard

Every post has figures, and every figure follows the same house style, so the
blog reads as one notebook. Figures are drawn in code by
`scripts/figures/figkit.py`, never by hand in a drawing tool, so they stay
consistent and can be rebuilt.

## The card

- A standalone SVG, 800 px wide (height as needed, usually 320–520).
- Warm paper `#fbfaf6` with a faint dot grid. The card is the same in light
  and dark mode, like a page pinned to the screen.
- Title top-left in Inter 17 px semibold: the point of the figure, not its
  topic ("More permutations, smaller error", not "Error by num_perm").
- Subtitle under it in IBM Plex Mono 11.5 px, muted: what is measured and on
  what data.
- Box labels and notes in Inter; axis ticks, legends and zone labels in IBM Plex Mono. A note, if any, sits bottom-left in
  italics and says what to take away.

## Colour has a meaning

| Colour | Hex | Means |
|---|---|---|
| Ink | `#0e1525` | text, outlines, deterministic systems |
| Cobalt | `#1f4fd8` | the main series; an agent or automated step |
| Cobalt soft | `#e6ecfd` | data, logs, context (dashed border) |
| Marker | `#ffe066` | a human, or the one thing to look at |
| Muted | `#677185` | secondary series, axes, feedback loops (dashed) |
| Line | `#c9d0db` | gridlines, de-emphasised bars, out-of-scope boxes |
| Red | `#c2410c` | risk or failure, only when the figure is about it |

At most one highlight per figure. If everything is cobalt, nothing is.

## Diagrams

- Boxes are `Canvas.node(...)` with a `kind`: `system`, `agent`, `human`,
  `data`, `risk` or `ghost`. The kind sets the colour, so a reader learns the
  legend once for the whole blog.
- Flow runs left to right; a deep chain runs top to bottom.
- Solid arrows are the main path. Dashed muted arrows are feedback or
  optional paths.
- Group stages with `Canvas.zone(...)` (dashed outline, uppercase label).
- Add a legend when more than two kinds appear.

## Charts

- Use `Plot` for axes: dashed gridlines, muted tick labels, the unit in the
  y-axis label.
- Lines are 2.4 px with hollow dots; label series at the line end, not in a
  separate legend.
- Bars: grey for context, cobalt for the bar that carries the point.
- Numbers come from a data file produced by a script in `scripts/figures/`
  (for example `minhash_experiment.py` → `minhash_results.json`). Never type a
  chart's numbers by hand. Say in the subtitle when data is synthetic.

## Files and use in a post

- Name files `figure-N-short-name.svg`, next to the post's `index.md`.
- Add the figure's code to `scripts/figures/build.py` and run
  `python3 scripts/figures/build.py`.
- In the post:

```mdx
import pipeline from "./figure-1-pipeline.svg"

<Figure src={pipeline} n={1} alt="Pipeline: rule, pull request, CI, deploy" caption="One sentence that says what the reader should see." />
```

- `alt` describes what is drawn; `caption` says why it matters.
- Videos are rare: when one is needed, keep it under 60 seconds, without
  sound, and give it a poster frame in the same card style.

## Post structure

- No `#` heading in the body: the title comes from frontmatter. Sections
  start at `##`.
- Open with the point in two or three sentences, then a figure within the
  first screen.
- `description` is one sentence that would work as a LinkedIn hook.
- Never name an employer, customer or internal project. Talk about patterns
  and architecture; use synthetic data for anything measured.

## Translated figures

A post with a Portuguese translation (`index.pt.md`) gets its figures in
Portuguese too. Write the figure function with `T = tr(lang)` and
`T("English", "Português")` for every string, add the post to `TRANSLATED`,
and call it with `"pt"` in `build.py`: the file is saved as
`figure-N-name.pt.svg` next to the English one, and `index.pt.md` imports it.

## Covers

The cover at the top of a post or a project is a 3D scene, not a figure from this kit: see
`scripts/figures3d/README.md`.

## Project overviews

Every project shows one overview figure in its text, `figure-1-overview.svg` and
`figure-1-overview.pt.svg`, drawn in
`scripts/figures/projects.py` (800 px wide, same card and colours). It is the project at a
glance, not decoration:

- A project with a result shows the result: a small dashboard of the key numbers and the chart
  that carries the finding, read from the same data file as the post.
- A project that is a screen or a tool shows what it looks like: a window mock-up with its real
  fields or files, marked "illustrative" or "sample" in the note when they are not real data.
- A project that is a system shows how it works: the flow, left to right.

Never invent numbers about a person or a profile; show the fields without values.
