"""
figkit: the house style for every figure on vlima.in.

Every figure is a standalone SVG that sits on a "notebook card": warm paper,
a faint dot grid, ink lines and the same small set of colours. Posts embed the
files with the <Figure> MDX component, so the card looks the same in light
and dark mode. See docs/FIGURES.md for the rules.

Only the standard library is used, so `python3 scripts/figures/build.py`
runs anywhere.
"""

from html import escape

# ---------------------------------------------------------------- palette ---
# Same tokens as src/styles/fieldnotes.css (light theme).
PAPER = "#fbfaf6"   # card background
DOT = "#e4e6ea"     # dot grid
INK = "#0e1525"     # text and outlines
SOFT = "#2b3445"    # secondary text
MUTED = "#677185"   # captions, axes, notes
LINE = "#c9d0db"    # gridlines, quiet borders
COBALT = "#1f4fd8"  # primary series, automated or agent steps
COBALT_SOFT = "#e6ecfd"
MARKER = "#ffe066"  # highlight: the one thing the reader should look at, humans in the loop
MARKER_SOFT = "#fff4bf"
RED = "#c2410c"     # risk, failure, "bad" outcome. Use sparingly.
RED_SOFT = "#fde8dc"

SERIES = [COBALT, INK, MUTED, RED]

FONT = "'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
SANS = "'Inter Variable', Inter, -apple-system, 'Segoe UI', sans-serif"

# Node kinds for diagrams: (fill, stroke, text, dash)
KINDS = {
    "system": (PAPER, INK, INK, None),         # a service, store or tool
    "agent": (COBALT, COBALT, "#ffffff", None),  # an LLM agent or automated step
    "human": (MARKER, INK, INK, None),          # a person or a human decision
    "data": (COBALT_SOFT, COBALT, INK, "5 4"),  # data, logs, context
    "risk": (RED_SOFT, RED, INK, None),          # a failure mode or a threat
    "ghost": (PAPER, LINE, MUTED, "4 4"),        # out of scope, optional
}


def _attrs(**kw):
    out = []
    for k, v in kw.items():
        if v is None:
            continue
        out.append(f'{k.rstrip("_").replace("_", "-")}="{escape(str(v), quote=True)}"')
    return " ".join(out)


class Canvas:
    """An SVG card. Coordinates are in px of a 800-wide viewBox."""

    def __init__(self, width=800, height=450, title="", subtitle=""):
        self.w, self.h = width, height
        self.title, self.subtitle = title, subtitle
        self.parts = []
        self.top = 28
        if title:
            self.text(32, 44, title, size=17, weight=600, family=SANS, fill=INK)
            self.top = 60
        if subtitle:
            self.text(32, 66 if title else 44, subtitle, size=12, fill=MUTED, family=SANS)
            self.top = 84

    # primitives ------------------------------------------------------------
    def add(self, s):
        self.parts.append(s)

    def text(self, x, y, s, size=12, fill=INK, anchor="start", weight=400, family=FONT, italic=False):
        lines = str(s).split("\n")
        if len(lines) == 1:
            self.add(f'<text {_attrs(x=x, y=y, fill=fill, font_size=size, font_weight=weight, font_family=family, text_anchor=anchor, font_style="italic" if italic else None)}>{escape(lines[0])}</text>')
            return
        lh = size * 1.3
        y0 = y - (len(lines) - 1) * lh / 2
        spans = "".join(f'<tspan x="{x}" y="{round(y0 + i * lh, 1)}">{escape(l)}</tspan>' for i, l in enumerate(lines))
        self.add(f'<text {_attrs(fill=fill, font_size=size, font_weight=weight, font_family=family, text_anchor=anchor, font_style="italic" if italic else None)}>{spans}</text>')

    def rect(self, x, y, w, h, fill=PAPER, stroke=INK, sw=1.6, rx=6, dash=None):
        self.add(f'<rect {_attrs(x=x, y=y, width=w, height=h, rx=rx, fill=fill, stroke=stroke, stroke_width=sw, stroke_dasharray=dash)}/>')

    def line(self, x1, y1, x2, y2, stroke=INK, sw=1.6, dash=None, arrow=False):
        self.add(f'<line {_attrs(x1=x1, y1=y1, x2=x2, y2=y2, stroke=stroke, stroke_width=sw, stroke_dasharray=dash, stroke_linecap="round", marker_end="url(#arrow)" if arrow else None)}/>')

    def path(self, d, stroke=INK, sw=1.6, fill="none", dash=None, arrow=False):
        self.add(f'<path {_attrs(d=d, stroke=stroke, stroke_width=sw, fill=fill, stroke_dasharray=dash, stroke_linecap="round", stroke_linejoin="round", marker_end="url(#arrow)" if arrow else None)}/>')

    def circle(self, cx, cy, r, fill=INK, stroke=None, sw=1.6):
        self.add(f'<circle {_attrs(cx=cx, cy=cy, r=r, fill=fill, stroke=stroke, stroke_width=sw if stroke else None)}/>')

    # diagram helpers --------------------------------------------------------
    def node(self, x, y, w, h, label, kind="system", sub=None, size=12.5):
        fill, stroke, tc, dash = KINDS[kind]
        self.rect(x, y, w, h, fill=fill, stroke=stroke, dash=dash)
        cx = x + w / 2
        if sub:
            self.text(cx, y + h / 2 - 3, label, size=size, fill=tc, anchor="middle", weight=600, family=SANS)
            self.text(cx, y + h / 2 + 14, sub, size=10.5, fill=tc if kind == "agent" else MUTED, anchor="middle", family=SANS)
        else:
            self.text(cx, y + h / 2 + 4, label, size=size, fill=tc, anchor="middle", weight=600, family=SANS)
        return (x, y, w, h)

    def arrow(self, a, b, label=None, color=INK, dash=None, side="auto", label_dy=-6):
        """Arrow between two node boxes (x, y, w, h), edge to edge."""
        ax, ay, aw, ah = a
        bx, by, bw, bh = b
        acx, acy, bcx, bcy = ax + aw / 2, ay + ah / 2, bx + bw / 2, by + bh / 2
        horizontal = side == "h" or (side == "auto" and abs(bcx - acx) >= abs(bcy - acy))
        if horizontal:
            x1 = ax + aw if bcx > acx else ax
            x2 = bx - 4 if bcx > acx else bx + bw + 4
            y1, y2 = acy, bcy
        else:
            y1 = ay + ah if bcy > acy else ay
            y2 = by - 4 if bcy > acy else by + bh + 4
            x1, x2 = acx, bcx
        if x1 == x2 or y1 == y2:
            self.line(x1, y1, x2, y2, stroke=color, dash=dash, arrow=True)
        elif horizontal:
            mx = (x1 + x2) / 2
            self.path(f"M{x1} {y1} H{mx} V{y2} H{x2}", stroke=color, dash=dash, arrow=True)
        else:
            my = (y1 + y2) / 2
            self.path(f"M{x1} {y1} V{my} H{x2} V{y2}", stroke=color, dash=dash, arrow=True)
        if label:
            self.text((x1 + x2) / 2, (y1 + y2) / 2 + label_dy, label, size=10.5, fill=MUTED, anchor="middle")

    def zone(self, x, y, w, h, label):
        """A dashed region that groups nodes, labelled in the top-left corner."""
        self.rect(x, y, w, h, fill="none", stroke=LINE, sw=1.2, rx=10, dash="6 5")
        self.text(x + 12, y + 18, label.upper(), size=10, fill=MUTED, weight=600)

    def legend(self, items, x=None, y=None):
        """items: list of (kind_or_colour, label). Drawn bottom-left by default."""
        x = 32 if x is None else x
        y = self.h - 22 if y is None else y
        for kind, label in items:
            if kind in KINDS:
                fill, stroke, _, dash = KINDS[kind]
                self.rect(x, y - 9, 14, 11, fill=fill, stroke=stroke, sw=1.2, rx=2, dash=dash)
            else:
                self.rect(x, y - 9, 14, 11, fill=kind, stroke=kind, sw=1.2, rx=2)
            self.text(x + 20, y, label, size=10.5, fill=SOFT)
            x += 34 + len(label) * 6.6

    def note(self, x, y, s, anchor="start"):
        self.text(x, y, s, size=11, fill=MUTED, anchor=anchor, italic=True, family=SANS)

    # output -----------------------------------------------------------------
    def svg(self, alt=""):
        defs = (
            '<defs>'
            f'<pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.9" fill="{DOT}"/></pattern>'
            f'<marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="context-stroke"/></marker>'
            '</defs>'
        )
        bg = (
            f'<rect width="{self.w}" height="{self.h}" fill="{PAPER}"/>'
            f'<rect width="{self.w}" height="{self.h}" fill="url(#dots)"/>'
        )
        head = (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" '
            f'width="{self.w}" height="{self.h}" role="img" aria-label="{escape(alt or self.title, quote=True)}">'
        )
        return head + f"<title>{escape(alt or self.title)}</title>" + defs + bg + "".join(self.parts) + "</svg>\n"

    def save(self, path, alt=""):
        with open(path, "w", encoding="utf-8") as f:
            f.write(self.svg(alt))


# ------------------------------------------------------------------ charts ---
def _nice_ticks(lo, hi, n=5):
    import math

    span = hi - lo or 1
    raw = span / n
    mag = 10 ** math.floor(math.log10(raw))
    step = min((s * mag for s in (1, 2, 2.5, 5, 10) if s * mag >= raw), default=mag * 10)
    start = math.floor(lo / step) * step
    ticks, v = [], start
    while v <= hi + step * 0.001:
        ticks.append(round(v, 10))
        v += step
    return ticks


def _fmt(v):
    if abs(v) >= 1000:
        return f"{v / 1000:g}k"
    return f"{v:g}"


class Plot:
    """Chart area inside a Canvas, with the house axis style."""

    def __init__(self, canvas, x0=None, y0=None, x1=None, y1=None):
        self.c = canvas
        self.x0 = 84 if x0 is None else x0
        self.x1 = canvas.w - 40 if x1 is None else x1
        self.y0 = canvas.top + 24 if y0 is None else y0
        self.y1 = canvas.h - 64 if y1 is None else y1

    def y_axis(self, lo, hi, label=None, fmt=_fmt, ticks=None):
        self.ylo, self.yhi = lo, hi
        for t in ticks or _nice_ticks(lo, hi):
            if t < lo - 1e-9 or t > hi + 1e-9:
                continue
            y = self.sy(t)
            self.c.line(self.x0, y, self.x1, y, stroke=LINE, sw=1, dash=None if t == lo else "2 4")
            self.c.text(self.x0 - 10, y + 4, fmt(t), size=10.5, fill=MUTED, anchor="end")
        if label:
            self.c.text(self.x0, self.y0 - 12, label, size=10.5, fill=MUTED)

    def sy(self, v):
        return self.y1 - (v - self.ylo) / (self.yhi - self.ylo) * (self.y1 - self.y0)

    def x_numeric(self, lo, hi, label=None, ticks=None, fmt=_fmt):
        self.xlo, self.xhi = lo, hi
        for t in ticks or _nice_ticks(lo, hi):
            if t < lo - 1e-9 or t > hi + 1e-9:
                continue
            x = self.sx(t)
            self.c.line(x, self.y1, x, self.y1 + 5, stroke=MUTED, sw=1)
            self.c.text(x, self.y1 + 20, fmt(t), size=10.5, fill=MUTED, anchor="middle")
        if label:
            self.c.text(self.x1, self.y1 + 40, label, size=10.5, fill=MUTED, anchor="end")

    def sx(self, v):
        return self.x0 + (v - self.xlo) / (self.xhi - self.xlo) * (self.x1 - self.x0)

    def line_series(self, xs, ys, color=COBALT, label=None, dots=True, dash=None, label_at="end"):
        pts = [(self.sx(x), self.sy(y)) for x, y in zip(xs, ys)]
        d = "M" + " L".join(f"{round(px, 1)} {round(py, 1)}" for px, py in pts)
        self.c.path(d, stroke=color, sw=2.4, dash=dash)
        if dots:
            for px, py in pts:
                self.c.circle(px, py, 3.4, fill=PAPER, stroke=color, sw=2)
        if label:
            px, py = pts[-1] if label_at == "end" else pts[0]
            self.c.text(px + 8, py + 4, label, size=11, fill=color, weight=600)

    def band(self, xs, lo, hi, color=COBALT_SOFT):
        top = [(self.sx(x), self.sy(y)) for x, y in zip(xs, hi)]
        bot = [(self.sx(x), self.sy(y)) for x, y in zip(xs, lo)][::-1]
        d = "M" + " L".join(f"{round(a, 1)} {round(b, 1)}" for a, b in top + bot) + " Z"
        self.c.path(d, stroke="none", fill=color, sw=0)

    def bars(self, labels, values, colors=None, fmt=_fmt, highlight=None, value_labels=True):
        n = len(labels)
        slot = (self.x1 - self.x0) / n
        bw = min(64, slot * 0.56)
        for i, (lab, v) in enumerate(zip(labels, values)):
            cx = self.x0 + slot * (i + 0.5)
            col = (colors[i] if colors else (COBALT if highlight is None or i == highlight else LINE))
            y = self.sy(v)
            self.c.rect(cx - bw / 2, y, bw, self.y1 - y, fill=col, stroke="none", sw=0, rx=2)
            if value_labels:
                self.c.text(cx, y - 8, fmt(v), size=11, fill=INK, anchor="middle", weight=600)
            self.c.text(cx, self.y1 + 20, lab, size=10.5, fill=SOFT, anchor="middle")
