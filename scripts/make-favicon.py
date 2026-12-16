"""Regenerate the favicon set in static/ (cobalt tile with a white §, IBM Plex Mono 600).

Writes favicon.svg, then favicon-32.png, apple-touch-icon.png (180) and
icon-512.png through sharp, and favicon.ico (16/32/48) through Pillow.
Needs `npm install` and `pip install fonttools brotli pillow`.
"""
import io, os, subprocess
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATIC = os.path.join(ROOT, "static")
FONT = os.path.join(ROOT, "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2")

ACCENT, MARKER, FG = "#1f4fd8", "#ffe066", "#ffffff"
S = 64  # viewBox


def glyph_path(ch, box):
    f = TTFont(FONT)
    gs = f.getGlyphSet()
    g = gs[f.getBestCmap()[ord(ch)]]
    bp = BoundsPen(gs)
    g.draw(bp)
    x0, y0, x1, y1 = bp.bounds
    sc = box / max(x1 - x0, y1 - y0)
    # centre the glyph's ink box in the tile (font y axis points up)
    dx = S / 2 - (x0 + x1) / 2 * sc
    dy = S / 2 - 4 + (y0 + y1) / 2 * sc  # sit above the marker
    pen = SVGPathPen(gs, ntos=lambda v: ("%.2f" % v).rstrip("0").rstrip("."))
    g.draw(TransformPen(pen, (sc, 0, 0, -sc, dx, dy)))
    return pen.getCommands()


def svg(full_bleed=False):
    rx = 0 if full_bleed else 14
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}">
  <rect width="{S}" height="{S}" rx="{rx}" fill="{ACCENT}"/>
  <rect x="16" y="49" width="32" height="6" rx="2" fill="{MARKER}"/>
  <path fill="{FG}" d="{glyph_path("§", 36)}"/>
</svg>
'''


def raster(src, size, out):
    script = "require('sharp')(Buffer.from(process.argv[1])).resize(+process.argv[2]).png().toFile(process.argv[3])"
    subprocess.run(["node", "-e", script, src, str(size), out], check=True, cwd=ROOT)


os.makedirs(STATIC, exist_ok=True)
open(os.path.join(STATIC, "favicon.svg"), "w").write(svg())
raster(svg(), 32, os.path.join(STATIC, "favicon-32.png"))
raster(svg(full_bleed=True), 180, os.path.join(STATIC, "apple-touch-icon.png"))
raster(svg(), 512, os.path.join(STATIC, "icon-512.png"))
big = Image.open(os.path.join(STATIC, "icon-512.png"))
big.save(os.path.join(STATIC, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])
print("favicon set written to", STATIC)
