# 3D covers

Every post and every project opens with a small 3D scene of its idea, modelled in Blender from code. The flat diagrams
and charts (`scripts/figures`) stay in the text: the cover is the highlight, the figure is the detail.

One object, one meaning, in every cover:

| Object | Means |
|---|---|
| paper card | data: an alert, a log line, a rule |
| white machine | deterministic code |
| cobalt desk lamp | the LLM agent |
| yellow stamp (or pencil) | a person |

- `bench.py`: the kit of objects, the light and the camera. `scenes.py`: one scene per cover.
- `renders/`: each scene without text (`.webp`), with its label anchors (`.json`).
- `compose.py`: writes `cover.svg`, `cover.pt.svg` and `card.webp` next to each post (projects have no
  `card.webp`). Labels are
  text over one shared render, so a wording change does not need Blender.
- `minhash_groups.json`: the group sizes behind the queue scene, from the same run as
  `../figures/minhash_experiment.py`, so the piles have their real heights.

## A new cover

Add a scene to `scenes.py`, its labels and folder to `compose.py`, and `cover` and
`coverAlt` (for a post, also `featuredImage: "./card.webp"`) to both language files. Then:

```sh
pip install bpy==5.3.1 pillow fonttools brotli      # Python 3.13; Blender runs without a window
python scripts/figures3d/scenes.py <scene> 50 16    # a quick draft: half size, few samples
python scripts/figures3d/scenes.py <scene>          # the final render, about a minute
python scripts/figures3d/compose.py
python scripts/make-social-cards.py
```

CI checks that every post and project has its covers, not their pixels: Cycles output can differ slightly
between machines.
