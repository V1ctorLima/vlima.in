# 3D figures (experiment)

A test of figures modelled in Blender instead of flat boxes and arrows. Nothing here is used by the
site yet: `samples/` holds two figures, each in two finishes and two languages.

- `bench.py`: the kit. One object, one meaning: paper is data, a white machine is fixed code, the
  cobalt lamp is the LLM agent, the yellow stamp is a person.
- `scenes.py`: the scenes. `finish.py`: the `studio` and `riso` finishes of the same render.
- `compose.py`: labels in English and Portuguese, as text over one shared render.
- `minhash_groups.json`: the group sizes behind the queue figure, from the same run as
  `../figures/minhash_experiment.py`, so the piles have their real heights.

Blender runs without a window, as a Python package (Python 3.13):

```sh
pip install bpy==5.3.1 OpenEXR numpy pillow fonttools brotli
python scripts/figures3d/scenes.py triage renders
python scripts/figures3d/scenes.py queue renders
python scripts/figures3d/compose.py renders scripts/figures3d/samples
```

A render takes under a minute on 4 CPU cores. CI cannot compare these byte by byte the way it does for
the flat figures: Cycles output can differ slightly between machines.
