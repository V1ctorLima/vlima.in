"""
The cover scenes, one per post. Usage: python scripts/figures3d/scenes.py <scene> [scale%] [samples]

Writes renders/<scene>.webp and .json, without text; compose.py adds the labels.
Each scene returns its label anchors, and the centre and side of the square crop used on cards.
"""
import json
import math
import random
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from bench import *  # noqa: E402,F403

OUT = Path(__file__).parent / "renders"


def why():
    """What the blog is about: a notebook, and the four things it writes about."""
    rnd = random.Random(8)
    table()
    A = {}
    # The notebook, open
    for sgn in (-1, 1):
        box((2.35, 3.2, .16), (sgn * 1.2, 0, .04), "#fbfaf6", bevel=.03, rough=.8)
        for k in range(8):
            if sgn > 0 and 1 < k < 6:
                continue
            w = rnd.uniform(1.2, 1.75)
            box((w, .045, .004), (sgn * 1.2 - .85 + w / 2, 1.15 - k * .32, .20), "#5a6579" if k else COBALT, bevel=0)
    box((4.95, 3.4, .06), (0, 0, 0), COBALT, bevel=.03, rough=.4)
    for k in range(9):
        ring((0, -1.36 + k * .34, .20), .13, .022, STEEL, (math.pi / 2, 0, 0), metal=.9, rough=.3)
    for x, y in ((.62, .15), (1.75, .42), (1.75, -.22)):
        box((.46, .30, .012), (x, y, .20), COBALT if x < 1 else MARKER, bevel=0)
    for y in (.42, -.22):
        rod((.87, .15, .21), (1.5, y, .21), .016, INK)
    # The pencil: a person writes this
    p, q = Vector((.75, -1.35, .30)), Vector((2.75, -.55, .30))
    u = (q - p).normalized()
    rod(p + u * .32, q, .085, MARKER, rough=.35)
    lathe([(0, 0), (.085, .32)], p, "#ecd9b4", u.to_track_quat("Z", "Y").to_euler())
    rod(q, q + u * .16, .09, STEEL, metal=.8, rough=.3)
    A["notebook"] = (0, -1.75, 0)
    # Detection as code: the machine
    z = belt(-7.6, -3.6, 2.6, 1.15)
    sorter(-5.8, 2.6)
    for x, s in ((-7.2, 1), (-4.35, 2)):
        card((x, 2.6, z), rnd.uniform(-.1, .1), scale=1.1, seed=s)
    A["code"] = (-5.6, 1.55, 0)
    # Threat hunting: a glass over loose events
    for i in range(16):
        card((-5.4 + rnd.gauss(0, .85), -2.3 + rnd.gauss(0, .55), .006 + i * .012), rnd.uniform(0, 3), scale=1.1, seed=i % 5)
    magnifier(Matrix.Translation((-5.2, -1.95, .62)) @ Matrix.Rotation(.7, 4, "Z") @ Matrix.Rotation(-.28, 4, "X"), 1.7)
    A["hunt"] = (-5.3, -3.35, 0)
    # Agentic triage: the lamp
    card((5.55, 2.0, .006), .05, scale=1.5, seed=4)
    desk_lamp(4.0, 3.35, (5.55, 2.0, 0), 1.25, 150)
    A["triage"] = (5.5, 1.35, 0)
    # Analysts: the stamp
    box((2.2, 1.7, .08), (5.8, -3.0, 0), WHITE, bevel=.03)
    card((5.7, -3.18, .085), .06, scale=1.7, seed=1, base="#fbfbf8", head=INK)
    stamp((5.92, -2.88, .11), 1.18, .20)
    A["analysts"] = (5.8, -3.85, 0)
    stage((-.15, .15, .5), 17.6, (1600, 1000))
    return A, ((.1, 0, .1), 5.4)


def roles():
    """Four people around one agent. Each one has a stamp, and the thing they own."""
    rnd = random.Random(5)
    table()
    A = {}
    mat_paper(0, -.1, 3.0, 2.2)
    card((.35, -.35, .066), .05, scale=1.6, seed=4)
    desk_lamp(-1.0, 1.1, (.35, -.35, 0), 1.35, 190)
    A["agent"] = (.1, -1.2, 0)
    at = {"detection": (-5.6, 2.9), "engineer": (5.2, 2.9), "analyst": (-5.0, -2.9), "evals": (5.6, -2.9)}
    for k, (x, y) in at.items():
        mat_paper(x, y, 3.8, 2.3)
        A[k] = (x, y - 1.2, 0)
        A[k + "_top"] = (x, y + 1.2, 1.6)
    s = .95
    x, y = at["detection"]                      # rules, in binders
    for i in range(3):
        binder(x - 1.35 + i * .46, y + .2, 1.75, INK if i == 1 else WHITE)
    stamp((x + 1.0, y - .2, .07), s, .12)
    x, y = at["engineer"]                       # tools
    pegboard(x - .65, y + .55, .78)
    stamp((x + 1.15, y - .35, .07), s, .12)
    x, y = at["analyst"]                        # verdicts to review
    for i in range(16):
        card((x - .95 + rnd.gauss(0, .05), y + rnd.gauss(0, .05), .066 + i * .013), rnd.gauss(0, .10), scale=1.55, seed=i % 5, base="#fbfbf8", head=INK)
    stamp((x + .95, y - .1, .07), s, .12)
    x, y = at["evals"]                          # the same cases, weighed again
    balance(x - .65, y + .25, .95)
    stamp((x + 1.2, y - .35, .07), s, .12)
    tape([(-3.5, 1.75), (-1.75, .75)])
    tape([(3.1, 1.75), (1.75, .75)])
    tape([(-1.75, -1.0), (-3.0, -1.75)])
    tape([(-2.9, -3.5), (3.5, -3.5)])
    tape([(7.0, -1.55), (7.0, 1.6)], dash=(.24, .16))
    tape([(-6.6, -1.55), (-6.6, 1.6)], dash=(.24, .16))
    stage((.1, -.1, .5), 18.2, (1600, 1000))
    return A, ((.1, .2, 1.4), 5.4)


def pipeline():
    """Detection as code: a rule rides the same belt as any other code."""
    rnd = random.Random(6)
    table()
    A = {}
    z = belt(-6.6, 5.0, 0, 1.15)
    for i in range(22):                         # rules, in a stack
        card((-8.0 + rnd.gauss(0, .03), rnd.gauss(0, .03), .004 + i * .022), rnd.gauss(0, .05), scale=1.45, thick=.018, seed=i % 5)
    A["rule"] = (-8.0, -.6, 0)
    card((-6.0, 0, z), .06, scale=1.1, seed=1)
    card((-4.4, -.05, z), -.03, scale=1.35, seed=2, base="#fbfbf8", head=INK)
    stamp((-4.35, .05, z + .02), .92, .16)
    A["review"] = (-4.4, -.65, 0)
    for i, x in enumerate((-1.7, .7, 3.1)):     # three gates
        for sy in (-1, 1):
            box((.7, .26, 1.6), (x, sy * .86, 0), WHITE, bevel=.03)
        box((.8, 2.06, .55), (x, 0, 1.5), WHITE, bevel=.06)
        box((.84, 1.3, .30), (x, 0, 1.63), INK, bevel=.02)
        for k in range(3):
            rod((x + (k - 1) * .22, -1.03, 1.77), (x + (k - 1) * .22, -1.07, 1.77), .075, COBALT if k <= i else LINE, rough=.35)
        A[f"gate{i}"] = (x, -1.0, 0)
        card((x + 1.15, rnd.uniform(-.06, .06), z), rnd.uniform(-.08, .08), scale=1.1, seed=i + 1)
    tape([(-2.5, -2.15), (3.9, -2.15)], dash=(.24, .16), arrow=False)
    A["ci"], A["ci_end"] = (.7, -2.15, 0), (3.9, -2.15, 0)
    tape([(5.35, 0), (6.0, 0)])
    rack(7.1, .1, 1.05)
    A["deploy"] = (7.1, -.7, 0)
    A["deploy_top"] = (7.1, .1, 2.55)
    tape([(7.1, -.9), (7.1, -2.3)])
    dial(6.5, -4.7, 1.0)
    A["monitor"] = (6.5, -5.2, 0)
    tape([(5.4, -4.6), (-8.0, -4.6), (-8.0, -2.6)], dash=(.12, .16), width=.07)
    A["loop"], A["loop_end"] = (-1.6, -4.6, 0), (5.4, -4.6, 0)
    stage((-.35, -.9, .5), 19.8, (1600, 920))
    return A, ((-3.3, 0, .9), 5.4)


def lifecycle():
    """Six steps of a detection's life: a small lamp behind five of them, a stamp in front of all six."""
    rnd = random.Random(9)
    table()
    A = {}
    for i in range(6):
        x = -7.5 + i * 3.0
        mat_paper(x, 0, 2.5, 4.6)
        c = (x, .15, .066)
        if i == 0:                              # hypothesis
            for k in range(4):
                card((x + rnd.gauss(0, .2), .2 + rnd.gauss(0, .15), .066 + k * .012), rnd.uniform(-.6, .6), scale=1.2, seed=k)
            magnifier(Matrix.Translation((x + .1, .35, .42)) @ Matrix.Rotation(.6, 4, "Z") @ Matrix.Rotation(-.25, 4, "X"), 1.1)
        elif i == 1:                            # rule
            card(c, .04, scale=1.75, seed=2)
        elif i == 2:                            # tests: what must match, what must not
            card((x - .1, .42, .066), .05, scale=1.25, seed=1, base=COBALT, head="#ffffff")
            card((x + .1, -.28, .066), -.05, scale=1.25, seed=3, base="#fbfbf8", head=INK)
        elif i == 3:                            # deploy
            rack(x, .55, .85, 4)
        elif i == 4:                            # triage
            tray(x, .15, 34, rnd, .85)
        else:                                   # tuning
            dial(x + .25, .1, .85, -.5)
        if i != 3:
            desk_lamp(x - .75, 1.65, (x + .1, .2, 0), .85, 42)
        stamp((x + .1, -1.5, .07), .82, .14)
        A[f"step{i}"] = (x, -2.3, 0)
        A[f"lamp{i}"] = (x, 1.6, 2.6)
        if i < 5:
            tape([(x + 1.28, 0), (x + 1.74, 0)], width=.08)
    stage((.05, -.3, .6), 19.6, (1600, 880))
    return A, ((-4.4, -.2, .8), 5.0)


def anatomy():
    """An agentic triage pipeline."""
    rnd = random.Random(4)
    table()
    A = {}
    # Detections: an in-tray that overflows
    tx = -7.6
    tray(tx, 0, 70, rnd)
    for x, y, r in ((-9.2, -.9, .5), (-8.4, 1.75, 1.1), (-9.35, .7, -.2)):
        card((x, y, .006), r, scale=1.1, seed=int(r * 10) % 5)
    A["detections"] = (tx, -.85, 0)
    # The belt, and the router it runs through
    z = belt(-6.2, 4.1, 0, 1.15)
    rx = -4.1
    sorter(rx)
    A["router"] = (rx, -1.05, 0)
    for x, s in ((-5.75, 1), (-2.55, 2), (-1.35, 3)):
        card((x, rnd.uniform(-.08, .08), z), rnd.uniform(-.12, .12), scale=1.1, seed=s)
    # The agent
    look = (.55, 0, z)
    card((.55, 0, z), .05, scale=1.25, seed=4)
    desk_lamp(-.95, 1.55, look)
    A["agent"] = (.1, -1.55, 0)
    # Tools: read-only instruments on a peg board
    px, py = -2.2, 4.3
    pegboard(px, py)
    A["tools"] = (px, py - .35, 0)
    A["tools_top"] = (px, py, 2.2)
    # Context: the card catalogue
    cx, cy = 2.5, 4.1
    box((2.6, 1.3, 1.85), (cx, cy, 0), WHITE, bevel=.05)
    for i in range(3):
        for j in range(3):
            if (i, j) == (1, 1):
                continue
            x, zz = cx - .84 + i * .84, .10 + j * .58
            box((.76, .06, .50), (x, cy - .66, zz), "#e6e8ec", bevel=.02)
            box((.34, .03, .14), (x, cy - .70, zz + .25), SOFT, bevel=0)
            rod((x, cy - .69, zz + .13), (x, cy - .77, zz + .13), .045, INK)
    box((.72, 1.2, .06), (cx, cy - 1.2, .72), WHITE, bevel=.01)
    for s in (-.36, .36):
        box((.05, 1.2, .40), (cx + s, cy - 1.2, .70), WHITE, bevel=.01)
    box((.78, .07, .50), (cx, cy - 1.82, .68), "#e6e8ec", bevel=.02)
    box((.34, .03, .14), (cx, cy - 1.87, .93), SOFT, bevel=0)
    rod((cx, cy - 1.86, .81), (cx, cy - 1.94, .81), .045, INK)
    for i in range(16):
        box((.62, .012, .46 + (.12 if i in (5, 11) else 0)), (cx, cy - .72 - i * .064, .78), SOFT if i not in (5, 11) else COBALT, (rnd.uniform(-.05, .16), 0, 0), 0, rough=.8)
    A["context"] = (cx, cy - 1.9, 0)
    A["context_top"] = (cx, cy, 1.85)
    # The agent is wired to both
    curve([(-1.0, 2.25, .06), (-1.1, 2.8, .06), (-2.0, 3.0, .06), (-2.2, 3.95, .08)], .045, COBALT, rough=.4)
    curve([(-.55, 2.15, .06), (.2, 2.75, .06), (1.0, 2.65, .06), (1.35, 3.6, .08)], .045, COBALT, rough=.4)
    # Verdict: a folder with its evidence
    vx = 3.1
    box((1.35, .95, .03), (vx, 0, z), WHITE, (0, 0, -.06), .008, rough=.7)
    card((vx + .03, 0, z + .035), -.10, scale=1.2, seed=2, base="#fbfbf8", head=INK)
    box((.30, .16, .07), (vx - .05, .36, z + .03), INK, (0, 0, -.06), .02)
    A["verdict"] = (vx, -.65, 0)
    # Review gate: the stamp, over a stamped case
    gx = 6.3
    box((2.2, 1.7, .08), (gx, 0, 0), WHITE, bevel=.03)
    card((gx - .1, -.18, .085), .06, scale=1.7, seed=1, base="#fbfbf8", head=INK)
    stamp((gx + .12, .12, .11), 1.18, .20)
    A["gate"] = (gx, -.85, 0)
    # Case / action: binders behind it
    bx, by = 7.0, 3.6
    for i in range(4):
        binder(bx - .75 + i * .46 + (.14 if i == 3 else 0), by, 1.6 if i == 3 else 1.75, INK if i == 1 else WHITE, .20 if i == 3 else 0)
    A["case"] = (bx, by - .65, 0)
    A["case_top"] = (bx, by, 1.75)
    # Auto-close: a closed box with a slot
    ax, ay = 4.5, -4.3
    box((1.8, 1.3, .95), (ax, ay, 0), "#dfe3ea", bevel=.04)
    box((1.9, 1.4, .16), (ax, ay, .95), "#dfe3ea", bevel=.04)
    box((1.15, .10, .012), (ax, ay, 1.108), INK, bevel=0)
    add(card_mesh(scale=1.1, seed=3), "card", (ax, ay, 1.24), (math.radians(82), 0, 0))
    A["close"] = (ax, ay - .65, 0)
    # Tape on the table: the flow after the belt, and the feedback loop
    tape([(4.45, 0), (5.1, 0)])
    tape([(6.75, 1.0), (6.75, 2.75)])
    tape([(3.3, -.8), (3.3, -4.3), (3.55, -4.3)], dash=(.24, .16))
    tape([(4.5, -5.1), (4.5, -6.9), (-4.1, -6.9), (-4.1, -3.05)], dash=(.12, .16), width=.07)
    A["feedback"] = (.2, -6.9, 0)
    A["feedback_end"] = (4.5, -6.9, 0)
    stage((-.55, .1, .5), 19.6, (1600, 1040))
    return A, ((.1, .9, 1.4), 5.6)


def queue():
    """The queue before and after grouping. Every card is one alert."""
    data = json.loads(Path(__file__).with_name("minhash_groups.json").read_text())
    rnd = random.Random(11)
    table(pitch=.8, dot=.04)
    A = {}
    # 3,000 loose cards, dropped one by one on a height map
    import numpy as np
    g, half = 24, 7
    hm = np.zeros((2 * half * g, 2 * half * g))
    ox, oy = -12.2, 0
    for i in range(data["n_alerts"]):
        a, r = rnd.uniform(0, 2 * math.pi), 9
        while r > 4.1:
            r = abs(rnd.gauss(0, 1)) * 1.8
        x, y, rz = r * math.cos(a), r * math.sin(a) * .95, rnd.uniform(0, math.pi)
        R = .30
        i0, i1, j0, j1 = [int((v + half) * g) for v in (x - R, x + R, y - R, y + R)]
        p = hm[i0:i1, j0:j1]
        top = float(np.percentile(p, 80))
        k = p.shape[0] // 2
        sx = float(p[k:].mean() - p[:k].mean()) / R
        sy = float(p[:, k:].mean() - p[:, :k].mean()) / R
        tx, ty = max(-.5, min(.5, sy)), max(-.5, min(.5, -sx))
        o = card((ox + x, oy + y, top + .004), 0, seed=i % 5)
        o.rotation_euler = (Matrix.Rotation(ty, 4, "Y") @ Matrix.Rotation(tx, 4, "X") @ Matrix.Rotation(rz, 4, "Z")).to_euler()
        hm[i0:i1, j0:j1] = np.maximum(p, p * .55 + (top + CT * 1.7) * .45 + .0005)
    A["raw"] = (ox, -4.6, 0)
    print("heap height", hm.max())

    def pile(x, y, n, top, jitter=.02):
        for i in range(n):
            last = i == n - 1
            kw = dict(base=top, head=INK if top == MARKER else "#ffffff") if last else {}
            card((x + rnd.gauss(0, jitter), y + rnd.gauss(0, jitter), i * CT * 1.15), rnd.gauss(0, .035), seed=i % 5, **kw)
    # 201 piles with their real sizes, tallest at the back: 12 stories and 189 leftovers
    sizes = data["raw"]["sizes"]
    cols, x0 = 13, -4.7
    for k, n in enumerate(sizes):
        pile(x0 + (k % cols) * 1.02, 5.3 - (k // cols) * .74, n, COBALT)
    A["groups"] = (x0 + 6 * 1.02, -6.3, 0)
    # 12 piles
    for k, n in enumerate(data["normalised"]["sizes"]):
        pile(11.6 + (k % 3) * 1.55, 2.9 - (k // 3) * 1.75, n, MARKER, .025)
    A["stories"] = (13.15, -3.6, 0)
    tape([(-7.7, -.4), (-6.2, -.4)], width=.16)
    tape([(8.7, -.4), (10.2, -.4)], width=.16)
    stage((.45, -1.0, .2), 34, (1600, 880))
    return A, ((13.0, .6, 1.0), 9.5)


SCENES = {"why": why, "anatomy": anatomy, "roles": roles, "pipeline": pipeline, "lifecycle": lifecycle, "queue": queue}

if __name__ == "__main__":
    name = sys.argv[1]
    scale = int(sys.argv[2]) if len(sys.argv) > 2 else 100
    samples = int(sys.argv[3]) if len(sys.argv) > 3 else 96
    reset()
    anchors, focus = SCENES[name]()
    render(OUT / name, anchors, focus, samples, scale)
    png = OUT / f"{name}.png"
    Image.open(png).convert("RGB").save(OUT / f"{name}.webp", quality=84, method=6)
    png.unlink()
