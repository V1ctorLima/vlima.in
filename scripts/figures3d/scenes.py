"""Usage: python scripts/figures3d/scenes.py <scene> <out-dir> [scale%] [samples]"""
import json
import math
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from bench import *  # noqa: E402,F403


def triage():
    """An agentic triage pipeline: figure 1 of the anatomy post."""
    rnd = random.Random(4)
    table()
    A = {}
    # Detections: an in-tray that overflows
    tx = -7.6
    box((2.0, 1.72, .10), (tx, 0, 0), WHITE)
    for sx, sy, w, d in ((-.97, 0, .08, 1.52), (0, .81, 2.04, .08), (0, -.81, 2.04, .08)):
        box((w, d, .42), (tx + sx, sy, 0), WHITE, bevel=.02)
    for i in range(70):
        card((tx + rnd.gauss(0, .24), rnd.gauss(0, .2), .11 + i * .0165), rnd.gauss(0, .45), (rnd.gauss(0, .03), rnd.gauss(0, .03)), scale=1.1, seed=i % 5)
    for x, y, r in ((-9.2, -.9, .5), (-8.4, 1.75, 1.1), (-9.35, .7, -.2)):
        card((x, y, .006), r, scale=1.1, seed=int(r * 10) % 5)
    A["detections"] = (tx, -.85, 0)
    # The belt, and the router it runs through
    z = belt(-6.2, 4.1, 0, 1.15)
    rx = -4.1
    for sy in (-1, 1):
        box((1.60, .30, 1.0), (rx, sy * .84, 0), WHITE, bevel=.03)
    box((1.7, 2.1, .85), (rx, 0, .95), WHITE, bevel=.08)
    lathe([(0, 0), (.30, 0), (.34, .25), (.62, .62), (.66, .62), (.60, .55), (.28, .2), (0, .2)], (rx, .25, 1.78), INK, rough=.45)
    box((1.15, .04, .42), (rx, -1.05, 1.18), INK, bevel=.02)
    for i in range(3):
        rod((rx - .36 + i * .36, -1.05, 1.39), (rx - .36 + i * .36, -1.12, 1.39), .10, WHITE if i else STEEL, rough=.4)
        box((.30, .05, .06), (rx - .42 + i * .42, -1.0, .45), INK, bevel=.01)
    A["router"] = (rx, -1.05, 0)
    for x, s in ((-5.75, 1), (-2.55, 2), (-1.35, 3)):
        card((x, rnd.uniform(-.08, .08), z), rnd.uniform(-.12, .12), scale=1.1, seed=s)
    # The agent
    look = (.55, 0, z)
    card((.55, 0, z), .05, scale=1.25, seed=4)
    lamp((-.95, 1.55, 0), (.25, .75, 2.75), (-1.75, 1.35, 2.35), 1.25)
    lamp_head((.25, .72, 2.75), look, 1.25, 170)
    A["agent"] = (.1, -1.55, 0)
    # Tools: read-only instruments on a peg board
    px, py = -2.2, 4.3
    box((2.9, .12, 2.1), (px, py, .1), WHITE, bevel=.04)
    box((3.1, .7, .12), (px, py, 0), WHITE, bevel=.03)
    for i in range(11):
        for j in range(7):
            rod((px - 1.25 + i * .25, py - .055, .45 + j * .25), (px - 1.25 + i * .25, py - .068, .45 + j * .25), .025, STEEL)
    f = py - .16
    q = (math.pi / 2, 0, 0)
    ring((px - .75, f, 1.55), .36, .055, INK, q, rough=.35)
    lathe([(0, -.01), (.33, -.01), (.33, .01), (0, .01)], (px - .75, f, 1.55), "#cfdcff", q, rough=.08)
    rod((px - .75, f, 1.17), (px - .75, f, .50), .07, INK)
    rod((px + .1, f, 1.9), (px + .1, f, 1.25), .035, STEEL, metal=.9, rough=.3)
    rod((px + .1, f, 1.25), (px + .1, f, .55), .10, INK)
    box((.10, .06, 1.35), (px + .75, f, .55), STEEL, metal=.8, rough=.35, bevel=.01)
    for zz in (1.80, 1.35):
        box((.48, .06, .10), (px + .92, f, zz), STEEL, metal=.8, rough=.35, bevel=.01)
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
    notes = []
    for i in range(16):
        notes.append(box((.62, .012, .46 + (.12 if i in (5, 11) else 0)), (cx, cy - .72 - i * .064, .78), SOFT if i not in (5, 11) else COBALT, (rnd.uniform(-.05, .16), 0, 0), 0, rough=.8))
    group(notes, 1)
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
    for i, (c, h) in enumerate(((WHITE, 1.75), (INK, 1.75), (WHITE, 1.75), (WHITE, 1.6))):
        x, lean = bx - .75 + i * .46, (0, .0, 0) if i < 3 else (0, .20, 0)
        x += .14 if i == 3 else 0
        box((.42, 1.25, h), (x, by, 0), c, lean, .03)
        box((.25, .02, .5), (x + (.18 if i == 3 else 0), by - .635, .95), SOFT if c != INK else WHITE, lean, 0)
        rod((x + (.05 if i == 3 else 0), by - .62, .3), (x + (.05 if i == 3 else 0), by - .645, .3), .08, STEEL, metal=.8, rough=.3)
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
    stage((-.55, .0, .4), 19.4, (1600, 1080))
    return A


def queue():
    """The queue before and after grouping: figure 3 of the MinHash post. Every card is one alert."""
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

    piles = []

    def pile(x, y, n, top, jitter=.02):
        sheets = []
        piles.append(sheets)
        for i in range(n):
            last = i == n - 1
            kw = dict(base=top, head=INK if top == MARKER else "#ffffff") if last else {}
            sheets.append(card((x + rnd.gauss(0, jitter), y + rnd.gauss(0, jitter), i * CT * 1.15), rnd.gauss(0, .035), seed=i % 5, **kw))
        group(sheets, len(piles))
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
    stage((.45, .1, .2), 34, (1600, 960))
    return A


if __name__ == "__main__":
    name, outdir = sys.argv[1], Path(sys.argv[2])
    scale = int(sys.argv[3]) if len(sys.argv) > 3 else 100
    samples = int(sys.argv[4]) if len(sys.argv) > 4 else 96
    reset()
    render(outdir / name, {"triage": triage, "queue": queue}[name](), samples, scale)
