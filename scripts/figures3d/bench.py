"""
The bench: a kit of small 3D objects, modelled in code with Blender (bpy), that stand for the
parts of a security system in the blog's figures. One object, one meaning, in every figure:

  paper card      data (an alert, a log line, a note)
  cobalt lamp     the LLM agent: it only looks, and lights what it looks at
  white machine   deterministic code
  yellow stamp    a person's decision

A scene is rendered once, without text. Labels are drawn later in SVG (compose.py), from the
anchor points saved here, so the same render serves English and Portuguese.
"""
import json
import math
import random
import tempfile
from pathlib import Path

import bpy  # first: it makes bmesh and mathutils importable
import bmesh
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

PAPER, INK, COBALT, SOFT, MARKER, LINE = "#f6f4ee", "#0e1525", "#1f4fd8", "#dfe7fd", "#ffd43b", "#c9d0db"
WHITE, STEEL = "#f3f3f0", "#9aa3b2"


def rgb(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v) + (1,)


_mats = {}


def mat(color, rough=0.55, metal=0.0, emit=0.0):
    key = (color, rough, metal, emit)
    if key not in _mats:
        m = bpy.data.materials.new(f"m{len(_mats)}")
        m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = rgb(color)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal
        if emit:
            b.inputs["Emission Color"].default_value = rgb(color)
            b.inputs["Emission Strength"].default_value = emit
        _mats[key] = m
    return _mats[key]


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    _cards.clear()


def add(mesh, name="o", loc=(0, 0, 0), rot=(0, 0, 0), material=None, bevel=0, smooth=False):
    o = bpy.data.objects.new(name, mesh)
    o.location, o.rotation_euler = loc, rot
    bpy.context.collection.objects.link(o)
    if material and not mesh.materials:
        mesh.materials.append(material)
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = True
    if bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = bevel, 3, "ANGLE"
    return o


def box(size, loc, color=WHITE, rot=(0, 0, 0), bevel=0.04, **kw):
    """A box whose loc is the centre of its bottom face."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bmesh.ops.translate(bm, vec=(0, 0, size[2] / 2), verts=bm.verts)
    me = bpy.data.meshes.new("box")
    bm.to_mesh(me)
    return add(me, "box", loc, rot, mat(color, **kw), bevel)


def lathe(profile, loc, color, rot=(0, 0, 0), steps=64, **kw):
    """Turns a (radius, height) profile around Z."""
    vs, fs, n = [], [], len(profile)
    for i in range(steps):
        a = 2 * math.pi * i / steps
        vs += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
    for i in range(steps):
        j = (i + 1) % steps
        fs += [(i * n + k, j * n + k, j * n + k + 1, i * n + k + 1) for k in range(n - 1)]
    me = bpy.data.meshes.new("lathe")
    me.from_pydata(vs, [], fs)
    o = add(me, "lathe", loc, rot, mat(color, **kw), 0, True)
    me.set_sharp_from_angle(angle=math.radians(35))
    return o


def rod(a, b, r, color, **kw):
    a, b = Vector(a), Vector(b)
    d = b - a
    return lathe([(0, 0), (r, 0), (r, d.length), (0, d.length)], a, color, d.to_track_quat("Z", "Y").to_euler(), 24, **kw)


def curve(points, r, color, handles=True, **kw):
    cu = bpy.data.curves.new("c", "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = "3D", r, 4, 24
    s = cu.splines.new("BEZIER")
    s.bezier_points.add(len(points) - 1)
    for p, co in zip(s.bezier_points, points):
        p.co = co
        p.handle_left_type = p.handle_right_type = "AUTO" if handles else "VECTOR"
    return add(cu, "curve", material=mat(color, **kw))


def ring(loc, R, r, color, rot=(0, 0, 0), **kw):
    n = 24
    return lathe([(R + r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n)) for k in range(n + 1)], loc, color, rot, **kw)


# --- paper -----------------------------------------------------------------
CW, CD, CT = 0.90, 0.60, 0.010
_cards = {}


def card_mesh(base=SOFT, head=COBALT, thick=CT, scale=1.0, seed=0):
    """An alert card: a header bar and a few lines of text, printed on the top face."""
    key = (base, head, thick, scale, seed)
    if key in _cards:
        return _cards[key]
    rnd = random.Random(seed)
    w, d = CW * scale / 2, CD * scale / 2
    me = bpy.data.meshes.new("card")
    vs = [(x, y, z) for z in (0, thick) for x, y in ((-w, -d), (w, -d), (w, d), (-w, d))]
    fs = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    idx = [0] * 6
    me.materials.append(mat(base, 0.8))
    me.materials.append(mat(head, 0.7))
    z = thick + 0.0015

    def ink(x0, x1, y0, y1):
        i = len(vs)
        vs.extend([(-w + 2 * w * x0, d - 2 * d * y1, z), (-w + 2 * w * x1, d - 2 * d * y1, z),
                   (-w + 2 * w * x1, d - 2 * d * y0, z), (-w + 2 * w * x0, d - 2 * d * y0, z)])
        fs.append((i, i + 1, i + 2, i + 3))
        idx.append(1)
    ink(0.09, rnd.uniform(0.4, 0.62), 0.14, 0.29)
    for k in range(3):
        ink(0.09, rnd.uniform(0.55, 0.92), 0.44 + 0.17 * k, 0.50 + 0.17 * k)
    me.from_pydata(vs, [], fs)
    for p, i in zip(me.polygons, idx):
        p.material_index = i
    _cards[key] = me
    return me


def card(loc, rz=0.0, tilt=(0, 0), **kw):
    return add(card_mesh(**kw), "card", loc, (tilt[0], tilt[1], rz))


# --- the characters ----------------------------------------------------------
def lamp(base, head, elbow, s=1.0):
    """The agent: a cobalt desk lamp bent over what it is reading."""
    b, h, e = Vector(base), Vector(head), Vector(elbow)
    k = dict(rough=0.32)
    lathe([(0, 0), (.62 * s, 0), (.64 * s, .05 * s), (.60 * s, .15 * s), (.16 * s, .20 * s), (.12 * s, .34 * s), (0, .34 * s)], b, COBALT, **k)
    foot = b + Vector((0, 0, .32 * s))
    side = Vector((0, .085 * s, 0))
    for p, q in ((foot, e), (e, h)):
        for sgn in (-1, 1):
            rod(p + side * sgn, q + side * sgn, .035 * s, COBALT, **k)
        u = (q - p).normalized()
        a, c = p + u * .22 * s, p + u * .95 * s
        t = u.orthogonal().normalized()
        t = u.cross(Vector((0, 1, 0))).normalized()
        turns, pts = 15, []
        for i in range(turns * 8 + 1):
            f, g = i / (turns * 8), 2 * math.pi * i / 8
            pts.append(a.lerp(c, f) + (t * math.cos(g) + Vector((0, 1, 0)) * math.sin(g)) * .055 * s)
        curve(pts, .011 * s, STEEL, metal=1.0, rough=.3)
    for j in (foot, e, h):
        rod(j - side * 1.7, j + side * 1.7, .10 * s, INK, rough=.4)
    return b, h


def lamp_head(at, target, s=1.0, power=60):
    at, target = Vector(at), Vector(target)
    q = (at - target).to_track_quat("Z", "Y")
    rot = q.to_euler()
    outer = [(0, .10), (.16, .10), (.19, .06), (.20, -.16), (.30, -.24), (.56, -.72), (.58, -.76)]
    inner = [(.55, -.75), (.28, -.26), (.0, -.20)]
    lathe([(r * s, z * s) for r, z in outer], at, COBALT, rot, rough=.32)
    lathe([(r * s, z * s) for r, z in [(.58, -.76)] + inner], at, "#fff7dc", rot, rough=.4)
    bulb = at + q @ Vector((0, 0, -.50 * s))
    lathe([(.17 * s * math.sin(a), .17 * s * math.cos(a)) for a in [math.pi * i / 16 for i in range(17)]], bulb, "#ffe9a8", emit=5)
    l = bpy.data.lights.new("spot", "SPOT")
    l.energy, l.spot_size, l.spot_blend, l.shadow_soft_size = power, math.radians(82), .35, .12
    l.color = (1, .86, .55)
    o = bpy.data.objects.new("spot", l)
    o.location, o.rotation_euler = at + q @ Vector((0, 0, -.72 * s)), rot
    bpy.context.collection.objects.link(o)


def stamp(loc, s=1.0, tilt=0.0):
    """The person: a yellow rubber stamp. Nothing passes without it."""
    m = Matrix.Translation(loc) @ Matrix.Rotation(tilt, 4, "Y")
    rot = m.to_euler()
    at = lambda z: m @ Vector((0, 0, z * s))
    box((1.25 * s, .85 * s, .10 * s), at(0), INK, rot, .015, rough=.7)
    box((1.32 * s, .92 * s, .26 * s), at(.10), MARKER, rot, .05 * s, rough=.35)
    prof = [(0, .36), (.30, .36), (.30, .42), (.17, .52), (.13, .72), (.15, .92), (.27, 1.10), (.33, 1.30), (.29, 1.50), (.16, 1.62), (0, 1.65)]
    lathe([(r * s, z * s) for r, z in prof], loc, MARKER, rot, rough=.35)


def belt(x0, x1, y, width=1.0, z=.42):
    """A conveyor: deterministic plumbing between steps."""
    r = .13
    pts = [(x0, z)] + [(x1, z)] + [(x1 + r * math.sin(a), z - r + r * math.cos(a)) for a in [math.pi * i / 12 for i in range(1, 13)]]
    pts += [(x0 - r * math.sin(a), z - r - r * math.cos(a)) for a in [math.pi * i / 12 for i in range(12)]]
    n, w = len(pts), width / 2
    vs = [(px, y - w, pz) for px, pz in pts] + [(px, y + w, pz) for px, pz in pts]
    fs = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    me = bpy.data.meshes.new("belt")
    me.from_pydata(vs, [], fs)
    add(me, "belt", material=mat("#2a3348", .75))
    for sgn in (-1, 1):
        yy = y + sgn * (w + .06)
        box((x1 - x0 + .12, .07, .22), ((x0 + x1) / 2, yy, z - .22), WHITE, bevel=.02)
        x = x0 + .35
        while x < x1:
            rod((x, yy + sgn * .02, z - .11), (x, yy + sgn * .06, z - .11), .045, STEEL, metal=.6, rough=.35)
            box((.10, .07, z - .2), (x, yy, 0), WHITE, bevel=.01)
            x += .7
    x = x0 + .2
    while x < x1:
        box((.02, width, .006), (x, y, z), "#48546e", bevel=0)
        x += .35
    return z + .006


def tape(points, width=.09, color=INK, dash=None, z=.004, arrow=True):
    """A strip of tape on the table: the arrows of the figure."""
    P = [Vector(p).to_3d() for p in points]
    segs = []
    for a, b in zip(P, P[1:]):
        L, u = (b - a).length, (b - a).normalized()
        if b == P[-1] and arrow:
            L -= width * 2.4
        t = 0
        while t < L:
            e = min(L, t + (dash[0] if dash else L))
            segs.append((a + u * t, a + u * e, u))
            t = e + (dash[1] if dash else 0)
    vs, fs = [], []
    for a, b, u in segs:
        s = Vector((-u.y, u.x, 0)) * width / 2
        i, k = len(vs), u * (0 if dash else width / 2)
        vs += [a - s - k, b - s + k, b + s + k, a + s - k]
        fs.append((i, i + 1, i + 2, i + 3))
    if arrow:
        u = (P[-1] - P[-2]).normalized()
        s, i, c = Vector((-u.y, u.x, 0)) * width * 1.7, len(vs), P[-1] - u * width * 3
        vs += [c - s, P[-1], c + s]
        fs.append((i, i + 1, i + 2))
    me = bpy.data.meshes.new("tape")
    me.from_pydata([(v.x, v.y, z) for v in vs], [], fs)
    return add(me, "tape", material=mat(color, .8))


def desk_lamp(x, y, look, s=1.25, power=170):
    """A lamp standing behind `look`, bent over it."""
    k = s / 1.25
    head = (x + 1.2 * k, y - .83 * k, 2.75 * k)
    lamp((x, y, 0), (head[0], head[1] + .03, head[2]), (x - .8 * k, y - .2 * k, 2.35 * k), s)
    lamp_head(head, look, s, power)


def sorter(x, y=0.0):
    """Deterministic code: a white machine with a hopper and three indicator lights."""
    for sy in (-1, 1):
        box((1.60, .30, 1.0), (x, y + sy * .84, 0), WHITE, bevel=.03)
    box((1.7, 2.1, .85), (x, y, .95), WHITE, bevel=.08)
    lathe([(0, 0), (.30, 0), (.34, .25), (.62, .62), (.66, .62), (.60, .55), (.28, .2), (0, .2)], (x, y + .25, 1.78), INK, rough=.45)
    box((1.15, .04, .42), (x, y - 1.05, 1.18), INK, bevel=.02)
    for i in range(3):
        rod((x - .36 + i * .36, y - 1.05, 1.39), (x - .36 + i * .36, y - 1.12, 1.39), .10, WHITE if i else STEEL, rough=.4)
        box((.30, .05, .06), (x - .42 + i * .42, y - 1.0, .45), INK, bevel=.01)


def magnifier(m, s=1.0):
    """A magnifying glass; m places it, with the handle along -Y."""
    rot, at = m.to_euler(), lambda *p: m @ Vector([v * s for v in p])
    ring(at(0, 0, 0), .36 * s, .055 * s, INK, rot, rough=.35)
    lathe([(0, -.01), (.33 * s, -.01), (.33 * s, .01), (0, .01)], at(0, 0, 0), "#cfdcff", rot, rough=.08)
    rod(at(0, -.38, 0), at(0, -1.05, 0), .07 * s, INK)


def pegboard(px, py, s=1.0):
    """Tools: read-only instruments on a peg board."""
    box((2.9 * s, .12 * s, 2.1 * s), (px, py, .1 * s), WHITE, bevel=.04 * s)
    box((3.1 * s, .7 * s, .12 * s), (px, py, 0), WHITE, bevel=.03 * s)
    for i in range(11):
        for j in range(7):
            x, z = px + (-1.25 + i * .25) * s, (.45 + j * .25) * s
            rod((x, py - .055 * s, z), (x, py - .068 * s, z), .025 * s, STEEL)
    f = py - .16 * s
    magnifier(Matrix.Translation((px - .75 * s, f, 1.55 * s)) @ Matrix.Rotation(math.pi / 2, 4, "X"), s)
    rod((px + .1 * s, f, 1.9 * s), (px + .1 * s, f, 1.25 * s), .035 * s, STEEL, metal=.9, rough=.3)
    rod((px + .1 * s, f, 1.25 * s), (px + .1 * s, f, .55 * s), .10 * s, INK)
    box((.10 * s, .06 * s, 1.35 * s), (px + .75 * s, f, .55 * s), STEEL, metal=.8, rough=.35, bevel=.01)
    for z in (1.80, 1.35):
        box((.48 * s, .06 * s, .10 * s), (px + .92 * s, f, z * s), STEEL, metal=.8, rough=.35, bevel=.01)


def binder(x, y, h=1.75, color=WHITE, lean=0.0, s=1.0):
    m = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(lean, 4, "Y")
    rot, at = m.to_euler(), lambda *p: m @ Vector([v * s for v in p])
    box((.42 * s, 1.25 * s, h * s), at(0, 0, 0), color, rot, .03 * s)
    box((.25 * s, .02 * s, .5 * s), at(0, -.635, .95 * h / 1.75), WHITE if color == INK else SOFT, rot, 0)
    rod(at(0, -.62, .3), at(0, -.645, .3), .08 * s, STEEL, metal=.8, rough=.3)


def mat_paper(x, y, w=3.2, d=2.4):
    box((w, d, .06), (x, y, 0), WHITE, bevel=.03, rough=.7)


def tray(x, y, n, rnd, s=1.0):
    box((2.0 * s, 1.72 * s, .10 * s), (x, y, 0), WHITE)
    for sx, sy, w, d in ((-.97, 0, .08, 1.52), (0, .81, 2.04, .08), (0, -.81, 2.04, .08)):
        box((w * s, d * s, .42 * s), (x + sx * s, y + sy * s, 0), WHITE, bevel=.02)
    for i in range(n):
        card((x + rnd.gauss(0, .24) * s, y + rnd.gauss(0, .2) * s, (.11 + i * .0165) * s), rnd.gauss(0, .45), (rnd.gauss(0, .03), rnd.gauss(0, .03)), scale=1.1 * s, seed=i % 5)


def rack(x, y, s=1.0, units=5):
    """Production: a small server cabinet."""
    box((1.7 * s, 1.5 * s, (.3 + units * .42) * s), (x, y, 0), INK, bevel=.05 * s)
    for i in range(units):
        z = (.2 + i * .42) * s
        box((1.46 * s, .05 * s, .32 * s), (x, y - .75 * s, z), "#dfe3ea", bevel=.015)
        for j in range(4):
            box((.13 * s, .03 * s, .06 * s), (x + (-.05 + j * .19) * s, y - .775 * s, z + .13 * s), STEEL, bevel=0)
        rod((x - .55 * s, y - .77 * s, z + .16 * s), (x - .55 * s, y - .80 * s, z + .16 * s), .06 * s, COBALT, rough=.3)


def dial(x, y, s=1.0, turn=.6):
    """A measurement: a round gauge on a stand, tilted to the reader."""
    m = Matrix.Translation((x, y, 1.0 * s)) @ Matrix.Rotation(math.radians(68), 4, "X")
    rot, at = m.to_euler(), lambda *p: m @ Vector([v * s for v in p])
    box((1.1 * s, .7 * s, .12 * s), (x, y + .1 * s, 0), WHITE, bevel=.03 * s)
    box((.24 * s, .2 * s, .7 * s), (x, y + .12 * s, .1 * s), WHITE, bevel=.03 * s)
    lathe([(r * s, z * s) for r, z in [(0, -.12), (.86, -.12), (.9, -.06), (.9, .08), (.80, .08), (.80, .02), (0, .02)]], at(0, 0, 0), WHITE, rot)
    for i in range(9):
        a = math.radians(210 - i * 30)
        rod(at(.58 * math.cos(a), .58 * math.sin(a), .035), at(.72 * math.cos(a), .72 * math.sin(a), .035), .02 * s, INK)
    a = math.radians(90) - turn
    rod(at(-.15 * math.cos(a), -.15 * math.sin(a), .06), at(.60 * math.cos(a), .60 * math.sin(a), .06), .03 * s, COBALT)
    lathe([(0, .10 * s), (.09 * s, .10 * s), (.09 * s, 0)], at(0, 0, 0), INK, rot)


def balance(x, y, s=1.0, tilt=.10):
    """Evaluation: the same cases weighed again and again."""
    lathe([(r * s, z * s) for r, z in [(0, 0), (.5, 0), (.5, .08), (.12, .16), (.07, .3), (.06, 1.7), (.12, 1.76), (0, 1.86)]], (x, y, 0), INK, rough=.4)
    ends = [Vector((x + k * 1.0 * s, y, (1.66 - k * tilt) * s)) for k in (-1, 1)]
    rod(ends[0], ends[1], .045 * s, STEEL, metal=.8, rough=.3)
    for e in ends:
        p = e - Vector((0, 0, 1.0 * s))
        for k in range(3):
            a = 2 * math.pi * k / 3 + .5
            rod(e, p + Vector((.42 * math.cos(a), .42 * math.sin(a), .06)) * s, .012 * s, INK)
        lathe([(r * s, z * s) for r, z in [(0, 0), (.38, 0), (.48, .08), (.45, .08), (.36, .03), (0, .03)]], p, WHITE)
        for i in range(5 if e is ends[1] else 3):
            card(p + Vector((0, 0, (.04 + i * .02) * s)), .3 * i, scale=.75 * s, thick=.018, seed=i)


def letters(text, m, size=.6, color=COBALT, depth=.05):
    """Solid letters, for the few scenes where a word is the object. Names stay out: they are not translated."""
    cu = bpy.data.curves.new("t", "FONT")
    if "plex" not in bpy.data.fonts:
        from fontTools.ttLib import TTFont
        from fontTools.varLib.instancer import instantiateVariableFont
        f = TTFont(Path(__file__).parent / "fonts" / "ibm-plex-sans-latin-wght-normal.woff2")
        f = instantiateVariableFont(f, {"wght": 700})
        f.flavor = None
        path = Path(tempfile.mkdtemp()) / "plex.ttf"
        f.save(path)
        bpy.data.fonts.load(str(path)).name = "plex"
    cu.font = bpy.data.fonts["plex"]
    cu.body, cu.size, cu.extrude, cu.align_x, cu.align_y = text, size, depth, "CENTER", "CENTER"
    return add(cu, "letters", m.to_translation(), m.to_euler(), mat(color, .4))


def standing(x, y, z=0.0, turn=0.0):
    """Places a flat thing upright, facing the reader."""
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Rotation(math.radians(90), 4, "X")


def crate(x, y, z=0.0, s=1.0, color=WHITE, mark=None):
    """A software package: a taped box, with a coloured seal when something is wrong or shared."""
    box((1.0 * s, 1.0 * s, .8 * s), (x, y, z), color, bevel=.04 * s)
    box((.2 * s, 1.012 * s, .812 * s), (x, y, z - .001), LINE if color == WHITE else "#4d74e6", bevel=0)
    if mark:
        rod((x, y - .5 * s, z + .4 * s), (x, y - .56 * s, z + .4 * s), .22 * s, mark, rough=.35)


def button(x, y, s=1.0):
    """One command: a big round button."""
    box((1.5 * s, 1.5 * s, .28 * s), (x, y, 0), WHITE, bevel=.06 * s)
    lathe([(r * s, z * s) for r, z in [(0, .28), (.58, .28), (.58, .34), (0, .34)]], (x, y, 0), INK)
    lathe([(r * s, z * s) for r, z in [(.48, .30), (.48, .52), (.44, .58), (0, .60)]], (x, y, 0), COBALT, rough=.3)


def sheet(m, w, h, lines=5, head=COBALT, base="#fbfbf8", seed=0):
    """A larger page with a heading and lines, placed by a matrix."""
    rnd = random.Random(seed)
    rot = m.to_euler()
    box((w, h, .05), m @ Vector((0, 0, 0)), base, rot, .02, rough=.7)
    step = h * .74 / (lines + 1)
    for k in range(lines + 1):
        lw = w * (.45 if k == 0 else rnd.uniform(.5, .8))
        box((lw, step * (.38 if k == 0 else .2), .008), m @ Vector((-w * .4 + lw / 2, h * .36 - k * step, .05)), head if k == 0 else "#7b8699", rot, 0)


# --- stage, light, camera ------------------------------------------------------
def table(pitch=.55, dot=.028):
    me = bpy.data.meshes.new("table")
    S = 80
    me.from_pydata([(-S, -S, 0), (S, -S, 0), (S, S, 0), (-S, S, 0)], [], [(0, 1, 2, 3)])
    m = bpy.data.materials.new("paper")
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = N["Principled BSDF"]
    b.inputs["Roughness"].default_value = .9
    geo, mod, dist, less, mix = N.new("ShaderNodeNewGeometry"), N.new("ShaderNodeVectorMath"), N.new("ShaderNodeVectorMath"), N.new("ShaderNodeMath"), N.new("ShaderNodeMix")
    mod.operation, dist.operation, less.operation = "WRAP", "LENGTH", "LESS_THAN"
    mod.inputs[1].default_value = (pitch / 2, pitch / 2, 1)
    mod.inputs[2].default_value = (-pitch / 2, -pitch / 2, -1)
    less.inputs[1].default_value = dot
    mix.data_type = "RGBA"
    cols = [i for i in mix.inputs if i.type == "RGBA"]
    cols[0].default_value, cols[1].default_value = rgb(PAPER), rgb("#c3cad8")
    L.new(geo.outputs["Position"], mod.inputs[0])
    L.new(mod.outputs[0], dist.inputs[0])
    L.new(dist.outputs["Value"], less.inputs[0])
    L.new(less.outputs[0], mix.inputs[0])
    L.new([o for o in mix.outputs if o.type == "RGBA"][0], b.inputs["Base Color"])
    add(me, "table", material=m)


def stage(target, width, size, yaw=-20, elev=38, key=2.35, sky=.47):
    """Orthographic camera: parallel lines stay parallel, as in a technical drawing."""
    sc = bpy.context.scene
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (.90, .94, 1, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = sky
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy, sun.angle, sun.color = key, math.radians(5), (1, .965, .90)
    so = bpy.data.objects.new("sun", sun)
    so.rotation_euler = Vector((-.55, .62, 1.05)).to_track_quat("Z", "Y").to_euler()
    bpy.context.collection.objects.link(so)
    a, e = math.radians(yaw), math.radians(elev)
    d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    cam = bpy.data.cameras.new("cam")
    cam.type, cam.ortho_scale, cam.clip_end = "ORTHO", width, 200
    co = bpy.data.objects.new("cam", cam)
    co.location, co.rotation_euler = Vector(target) + d * 60, d.to_track_quat("Z", "Y").to_euler()
    bpy.context.collection.objects.link(co)
    sc.camera = co
    r = sc.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = *size, 100


def render(out, anchors, focus, samples=96, scale=100):
    """Writes <out>.png, and <out>.json with the label anchors and the square crop used on cards."""
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device, c.samples, c.use_denoising, c.denoiser = "CPU", samples, True, "OPENIMAGEDENOISE"
    c.use_adaptive_sampling, c.adaptive_threshold, c.max_bounces, c.seed = True, .03, 5, 7
    sc.view_settings.view_transform = "Standard"
    sc.render.resolution_percentage = scale
    sc.render.image_settings.file_format = "PNG"
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    sc.render.filepath = str(out.with_suffix(".png").resolve())
    bpy.context.view_layer.update()
    W, H = sc.render.resolution_x, sc.render.resolution_y

    def at(p):
        v = world_to_camera_view(sc, sc.camera, Vector(p))
        return [round(v.x * W, 1), round((1 - v.y) * H, 1)]
    meta = {"size": [W, H], "anchors": {k: at(p) for k, p in anchors.items()}}
    if focus:
        meta["focus"] = [*at(focus[0]), round(focus[1] * W / sc.camera.data.ortho_scale)]
    out.with_suffix(".json").write_text(json.dumps(meta, indent=1) + "\n")
    bpy.ops.render.render(write_still=True)
