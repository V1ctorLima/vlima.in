"""Generate the social preview cards (og:image) for every post.

Writes static/og/<slug>.png (1200x630) for each post under content/blog, plus
static/og/default.png for the other pages. LinkedIn, X, Slack and the like show
this image when someone shares a link to the site.

The cards follow the figure standard (docs/FIGURES.md): warm paper with a dot
grid, ink text, cobalt for the drawing and one highlighter mark.

Needs `npm ci` (for the Fontsource files) and `pip install pillow fonttools brotli`.
Run it after adding a post or changing a title or description:

    python3 scripts/make-social-cards.py
"""
import hashlib
import io
import math
import os
import random
import re
import sys

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLOG = os.path.join(ROOT, "content", "blog")
OUT = os.path.join(ROOT, "static", "og")
FS = os.path.join(ROOT, "node_modules", "@fontsource-variable", "ibm-plex-sans", "files")
MONO = os.path.join(ROOT, "node_modules", "@fontsource", "ibm-plex-mono", "files")

W, H = 1200, 630
SCALE = 2  # draw at 2x, downsample for smooth edges
PAPER = "#fbfaf6"
DOT = "#dcdfe6"
INK = "#0e1525"
COBALT = "#1f4fd8"
COBALT_SOFT = "#e6ecfd"
MARKER = "#ffe066"
MUTED = "#677185"
LINE = "#c9d0db"


def woff2_bytes(path):
    """Fontsource ships woff2; Pillow wants a plain sfnt."""
    f = TTFont(path)
    f.flavor = None
    buf = io.BytesIO()
    f.save(buf)
    return buf.getvalue()


_cache = {}


def sans(size, weight):
    key = ("sans", size, weight)
    if key not in _cache:
        data = woff2_bytes(os.path.join(FS, "ibm-plex-sans-latin-wght-normal.woff2"))
        font = ImageFont.truetype(io.BytesIO(data), size * SCALE)
        font.set_variation_by_axes([weight])
        _cache[key] = font
    return _cache[key]


def mono(size, weight=500):
    key = ("mono", size, weight)
    if key not in _cache:
        data = woff2_bytes(os.path.join(MONO, f"ibm-plex-mono-latin-{weight}-normal.woff2"))
        _cache[key] = ImageFont.truetype(io.BytesIO(data), size * SCALE)
    return _cache[key]


def frontmatter(path):
    src = open(path, encoding="utf-8").read()
    m = re.match(r"^---\r?\n([\s\S]*?)\r?\n---", src)
    data = {}
    if not m:
        return data
    for line in m.group(1).splitlines():
        kv = re.match(r"^([A-Za-z_][\w-]*):\s*(.*)$", line)
        if not kv:
            continue
        k, v = kv.group(1), kv.group(2).split(" #")[0].strip()
        if v.startswith("[") and v.endswith("]"):
            v = [t.strip().strip("\"'") for t in v[1:-1].split(",") if t.strip()]
        elif len(v) > 1 and v[0] == v[-1] and v[0] in "\"'":
            v = v[1:-1]
        data[k] = v
    return data


def posts():
    for dirpath, _, files in os.walk(BLOG):
        for name in files:
            if re.match(r"^index\.mdx?$", name):
                fm = frontmatter(os.path.join(dirpath, name))
                if fm.get("slug") and fm.get("title"):
                    fm["picture"] = os.path.join(dirpath, fm["featuredImage"]) if fm.get("featuredImage") else None
                    yield fm


def wrap(draw, text, font, width, max_lines):
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if draw.textlength(trial, font=font) <= width:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        last = lines[-1]
        while last and draw.textlength(last + "…", font=font) > width:
            last = last.rsplit(" ", 1)[0] if " " in last else last[:-1]
        lines[-1] = last.rstrip(",.;:") + "…"
    return lines


def s(v):
    return int(round(v * SCALE))


def network(draw, rnd, x0, y0, w, h):
    """A small cobalt graph seeded from the slug, one node in marker."""
    nodes = []
    cols, rows = 4, 4
    for i in range(cols):
        for j in range(rows):
            if rnd.random() < 0.72:
                nodes.append((x0 + (i + 0.5) * w / cols + rnd.uniform(-22, 22),
                              y0 + (j + 0.5) * h / rows + rnd.uniform(-22, 22)))
    # A spanning tree keeps the graph in one piece; a few extra links make loops.
    edges, seen = set(), {0}
    while len(seen) < len(nodes):
        a, b = min(((a, b) for a in seen for b in range(len(nodes)) if b not in seen),
                   key=lambda e: math.dist(nodes[e[0]], nodes[e[1]]))
        edges.add(tuple(sorted((a, b))))
        seen.add(b)
    for a, p in enumerate(nodes):
        if rnd.random() < 0.3:
            b = sorted(range(len(nodes)), key=lambda b: math.dist(p, nodes[b]))[2]
            edges.add(tuple(sorted((a, b))))
    for a, b in edges:
        (x1, y1), (x2, y2) = nodes[a], nodes[b]
        draw.line([(s(x1), s(y1)), (s(x2), s(y2))], fill=COBALT, width=s(2.4))
    hot = rnd.randrange(len(nodes))
    for k, (x, y) in enumerate(nodes):
        r = 13 if k == hot else rnd.choice([7, 8, 10])
        fill = MARKER if k == hot else (COBALT_SOFT if rnd.random() < 0.5 else PAPER)
        draw.ellipse([s(x - r), s(y - r), s(x + r), s(y + r)], fill=fill, outline=INK if k == hot else COBALT, width=s(2.4))


def card(title, kicker, description, tags, seed, picture=None):
    img = Image.new("RGB", (W * SCALE, H * SCALE), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(24, W, 24):
        for y in range(24, H, 24):
            d.ellipse([s(x - 1.1), s(y - 1.1), s(x + 1.1), s(y + 1.1)], fill=DOT)

    # Frame and the drawing on the right.
    d.rectangle([s(0), s(0), s(W), s(10)], fill=INK)
    rnd = random.Random(int(hashlib.sha1(seed.encode()).hexdigest()[:12], 16))
    gx, gy, gw, gh = 830, 110, 300, 340
    d.rounded_rectangle([s(gx - 20), s(gy - 20), s(gx + gw + 20), s(gy + gh + 20)], radius=s(14),
                        fill=PAPER, outline=LINE, width=s(1.5))
    if picture:  # the post's 3D cover
        box = (s(gx - 20), s(gy - 20), s(gx + gw + 20), s(gy + gh + 20))
        size = (box[2] - box[0], box[3] - box[1])
        mask = Image.new("L", size, 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=s(14), fill=255)
        img.paste(ImageOps.fit(Image.open(picture).convert("RGB"), size, Image.LANCZOS), box[:2], mask)
        d.rounded_rectangle(box, radius=s(14), outline=LINE, width=s(1.5))
    else:
        network(d, rnd, gx, gy, gw, gh)

    # Brand mark: section sign tile + vlima.in with a highlighter on ".in".
    left = 72
    d.rounded_rectangle([s(left), s(56), s(left + 44), s(100)], radius=s(8), fill=COBALT)
    sec = mono(28, 500)
    tw = d.textlength("§", font=sec) / SCALE
    d.text((s(left + 22 - tw / 2), s(60)), "§", font=sec, fill="#ffffff")
    brand = mono(24, 500)
    bx = left + 60
    vw = d.textlength("vlima", font=brand) / SCALE
    iw = d.textlength(".in", font=brand) / SCALE
    d.rectangle([s(bx + vw - 2), s(80), s(bx + vw + iw + 4), s(96)], fill=MARKER)
    d.text((s(bx), s(62)), "vlima.in", font=brand, fill=INK)
    if kicker:
        kf = mono(18, 400)
        d.text((s(bx + vw + iw + 28), s(67)), kicker, font=kf, fill=MUTED)

    # Title: as large as fits in three lines.
    text_w = gx - 40 - left - 20
    for size in (68, 62, 56, 50, 46):
        tf = sans(size, 700)
        lines = wrap(d, title, tf, s(text_w), 3)
        if not lines[-1].endswith("…"):
            break
    y = 150
    for line in lines:
        d.text((s(left), s(y)), line, font=tf, fill=INK)
        y += size * 1.12
    y += 18
    if description:
        df = sans(26, 400)
        for line in wrap(d, description, df, s(text_w), 3 if len(lines) < 3 else 2):
            d.text((s(left), s(y)), line, font=df, fill=MUTED)
            y += 36

    # Footer: author and tags.
    ff = mono(19, 500)
    d.line([(s(left), s(H - 92)), (s(W - 72), s(H - 92))], fill=LINE, width=s(1.5))
    d.text((s(left), s(H - 72)), "Victor Lima", font=ff, fill=INK)
    tx = left + d.textlength("Victor Lima", font=ff) / SCALE + 28
    tf2 = mono(18, 400)
    for t in tags[:4]:
        label = "#" + t
        lw = d.textlength(label, font=tf2) / SCALE
        if tx + lw > W - 72:
            break
        d.text((s(tx), s(H - 71)), label, font=tf2, fill=COBALT)
        tx += lw + 22
    return img.resize((W, H), Image.LANCZOS)


def save(img, path):
    img.save(path, "PNG", optimize=True)


PAGES = [
    ("supply-chain-atlas", "Which logs would show a supply chain attack?", "interactive atlas",
     "Real attacks, step by step. Pick the logs you keep and see which ones would leave a trace.",
     ["supply-chain", "detection-engineering"]),
    ("supply-chain-atlas.pt", "Quais logs mostrariam um ataque à cadeia de suprimentos?", "atlas interativo",
     "Ataques reais, passo a passo. Escolha os logs que você guarda e veja quais deixariam rastro.",
     ["supply-chain", "detection-engineering"]),
]


def main():
    os.makedirs(OUT, exist_ok=True)
    made = []
    for fm in sorted(posts(), key=lambda f: f["slug"]):
        tags = fm.get("tags") or []
        if isinstance(tags, str):
            tags = [tags]
        img = card(fm["title"], "field notes", fm.get("description", ""), tags, fm["slug"], fm["picture"])
        save(img, os.path.join(OUT, f"{fm['slug']}.png"))
        made.append(fm["slug"])
    save(card("Notes from building the agentic SOC", "",
              "Detection as code, agentic triage, threat hunting and the architecture behind them.",
              ["detection-engineering", "agentic-triage", "threat-hunting"], "vlima.in"),
         os.path.join(OUT, "default.png"))
    # Interactive pages with a card of their own, one per language.
    for name, title, kicker, text, tags in PAGES:
        save(card(title, kicker, text, tags, name), os.path.join(OUT, f"{name}.png"))
        made.append(name)
    print(f"wrote {len(made) + 1} cards to {os.path.relpath(OUT, ROOT)}: default, {', '.join(made)}")


if __name__ == "__main__":
    sys.exit(main())
