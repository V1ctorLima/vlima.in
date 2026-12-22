"""
Turns a render into the final picture. Two finishes of the same scene:

  studio  the photograph: soft light, painted parts on paper
  riso    a two-colour print: cobalt and yellow halftone plates, slightly out of register,
          with an ink line drawn from the 3D geometry
"""
import numpy as np
import OpenEXR
from PIL import Image, ImageChops, ImageFilter

PAPER = np.array([0xFB, 0xFA, 0xF6], "f4") / 255
INKS = {"cobalt": (0x1F, 0x4F, 0xD8), "yellow": (0xFF, 0xD0, 0x2E), "ink": (0x0E, 0x15, 0x25)}


def load(exr):
    ch = {k: v.pixels for p in OpenEXR.File(str(exr)).parts for k, v in p.channels.items()}
    pick = lambda s: next(v for k, v in ch.items() if s in k)
    a = pick("Combined")[..., :3].astype("f4")
    srgb = np.where(a <= .0031308, a * 12.92, 1.055 * np.clip(a, 1e-6, None) ** (1 / 2.4) - .055)
    normal = np.stack([pick(f"Normal.{c}") for c in "XYZ"], -1).astype("f4")
    return np.clip(srgb, 0, 1), normal, pick("Depth").astype("f4"), pick("Object Index").astype("f4")


def studio(exr, line=None):
    rgb, _, _, _ = load(exr)
    return Image.fromarray((rgb * 255).astype("u1"))


def edges(normal, depth, index, line):
    """Outlines around every object, and where its surface turns. A group gets the outer line only."""
    e = np.zeros(depth.shape, "f4")
    for ax in (0, 1):
        dn = 1 - np.clip((normal * np.roll(normal, 1, ax)).sum(-1), -1, 1)
        dz = np.abs(np.roll(depth, 1, ax) - 2 * depth + np.roll(depth, -1, ax))
        inner = np.maximum(np.clip((dn - .25) * 3, 0, 1), np.clip((dz - .06) * 8, 0, 1))
        outer = np.abs(np.roll(index, 1, ax) - index) > .5
        e = np.maximum(e, np.where(outer, 1, np.where(index >= 20000, 0, inner)))
    e[:2], e[-2:], e[:, :2], e[:, -2:] = 0, 0, 0, 0
    return Image.fromarray((e * 255).astype("u1")).filter(ImageFilter.MaxFilter(line)).filter(ImageFilter.GaussianBlur(.6))


def halftone(cover, angle, cell):
    """Round dots on a rotated screen; the dot grows with the coverage."""
    h, w = cover.shape
    y, x = np.mgrid[0:h, 0:w].astype("f4")
    a = np.radians(angle)
    u, v = (x * np.cos(a) + y * np.sin(a)) / cell, (y * np.cos(a) - x * np.sin(a)) / cell
    t = .5 - .25 * (np.cos(2 * np.pi * u) + np.cos(2 * np.pi * v))
    out = np.clip((cover - t) * cell * .9 + .5, 0, 1)
    out[cover < .035] = 0
    out[cover > .96] = 1
    return out


def riso(exr, cell=5.0, line=3):
    rgb, normal, depth, index = load(exr)
    lum = rgb @ np.array([.3, .59, .11], "f4")
    mx, mn = rgb.max(-1), rgb.min(-1)
    blue = np.clip((rgb[..., 2] - np.maximum(rgb[..., 0], rgb[..., 1])) / np.maximum(mx, .05), 0, 1)
    warm = np.clip((np.minimum(rgb[..., 0], rgb[..., 1]) - rgb[..., 2]) / np.maximum(mx, .05), 0, 1)
    shade = np.clip((.86 - lum) / .80, 0, 1)
    shade[shade < .12] = 0
    dark = np.clip((.47 - mx) / .08, 0, 1)
    # Cobalt prints blue things solid and every shadow as a screen; yellow prints only yellow things.
    yellow = np.clip((warm - .12) * 4, 0, 1)
    cobalt = np.clip(np.maximum(np.clip((blue - .14) * 3.2, 0, 1), shade * 1.05 * (1 - .75 * yellow)), 0, 1)
    cobalt = np.where(yellow > .3, np.clip((.62 - lum) * 1.3, 0, 1), cobalt)
    plates = [("yellow", halftone(yellow, 0, cell), (3, -2)), ("cobalt", halftone(cobalt, 45, cell), (0, 0)),
              ("ink", np.maximum(dark, np.asarray(edges(normal, depth, index, line), "f4") / 255 * .92), (0, 0))]
    rnd = np.random.default_rng(3)
    grain = np.asarray(Image.fromarray(rnd.integers(0, 255, (depth.shape[0] // 2, depth.shape[1] // 2), "u1")).resize(depth.shape[::-1], Image.BILINEAR), "f4") / 255
    page = np.broadcast_to(PAPER, rgb.shape).copy()
    for name, k, (dx, dy) in plates:
        k = np.roll(k, (dy, dx), (0, 1)) * (.90 + .10 * np.clip(grain * 1.8, 0, 1))
        ink = np.array(INKS[name], "f4") / 255
        page *= 1 - k[..., None] * (1 - ink)
    return Image.fromarray((np.clip(page, 0, 1) * 255).astype("u1"))


FINISHES = {"studio": studio, "riso": riso}
