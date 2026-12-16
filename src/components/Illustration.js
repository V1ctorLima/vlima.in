import React from "react"
import DESIGN from "../design"

/*
 * Generative editorial illustrations.
 *
 * Every post gets a flat, hand-drawn-feeling illustration that is derived
 * deterministically from a seed (usually the post slug), so the same post
 * always renders the same picture and no image files need to be produced.
 *
 * A post can pin the look through frontmatter:
 *   illustration: network | layers | signal | orbit | grid
 *   palette: clay | sage | sky | sand | lilac | coral
 */

export const PALETTES = {
  clay: { bg: "#d9a483", ink: "#1f1e1d", paper: "#f6f1e7", pop: "#f0d9b5" },
  sage: { bg: "#a9b796", ink: "#1f1e1d", paper: "#f6f1e7", pop: "#e3cf9e" },
  sky: { bg: "#a3bccb", ink: "#1f1e1d", paper: "#f6f1e7", pop: "#e9b38f" },
  sand: { bg: "#e2d3b3", ink: "#1f1e1d", paper: "#faf7f0", pop: "#c8553d" },
  lilac: { bg: "#c3b6d1", ink: "#1f1e1d", paper: "#f6f1e7", pop: "#e8c37b" },
  coral: { bg: "#e39572", ink: "#1f1e1d", paper: "#f6f1e7", pop: "#a9b796" },
}

// The other design directions re-ink every illustration in their own style.
const DESIGN_PALETTES = {
  // Monochrome paper with a single warm accent.
  fieldnotes: base => ({ bg: "#efece4", ink: "#1a1a1a", paper: "#fbfaf6", pop: base.bg }),
  // Line art glowing on a dark console.
  lab: () => ({ bg: "#121821", ink: "#5ee6a8", paper: "#0d1218", pop: "#183a2d" }),
}

export const MOTIFS = ["network", "layers", "signal", "orbit", "grid"]

// Small deterministic PRNG (mulberry32) seeded from a string hash.
const hashString = str => {
  let h = 1779033703 ^ str.length
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return h >>> 0
}

const makeRandom = seed => {
  let a = hashString(seed)
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const round = n => Math.round(n * 10) / 10

// A line with a gentle bow so strokes feel drawn rather than ruled.
const wobblyLine = (rand, x1, y1, x2, y2, amount = 6) => {
  const mx = (x1 + x2) / 2 + (rand() - 0.5) * amount
  const my = (y1 + y2) / 2 + (rand() - 0.5) * amount
  return `M${round(x1)} ${round(y1)} Q${round(mx)} ${round(my)} ${round(x2)} ${round(y2)}`
}

// A circle drawn as a slightly irregular closed curve.
const wobblyCircle = (rand, cx, cy, r, jitter = 0.06) => {
  const steps = 8
  const pts = []
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2
    const rr = r * (1 + (rand() - 0.5) * jitter)
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr])
  }
  let d = `M${round((pts[0][0] + pts[1][0]) / 2)} ${round((pts[0][1] + pts[1][1]) / 2)}`
  for (let i = 1; i <= steps; i++) {
    const p = pts[i % steps]
    const n = pts[(i + 1) % steps]
    d += ` Q${round(p[0])} ${round(p[1])} ${round((p[0] + n[0]) / 2)} ${round((p[1] + n[1]) / 2)}`
  }
  return d + "Z"
}

const W = 400
const H = 250

const Network = ({ rand, c }) => {
  const nodes = []
  const count = 6 + Math.floor(rand() * 3)
  for (let tries = 0; nodes.length < count && tries < 500; tries++) {
    const n = { x: 60 + rand() * 280, y: 45 + rand() * 160 }
    if (nodes.every(m => Math.hypot(m.x - n.x, m.y - n.y) > 55)) nodes.push(n)
  }
  const edges = []
  nodes.forEach((n, i) => {
    const near = nodes
      .map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y) }))
      .filter(e => e.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
    near.forEach(({ j }) => {
      if (!edges.some(e => (e[0] === j && e[1] === i) || (e[0] === i && e[1] === j))) edges.push([i, j])
    })
  })
  const hot = Math.floor(rand() * nodes.length)
  const sun = { x: 80 + rand() * 240, y: 70 + rand() * 110 }
  return (
    <>
      <path d={wobblyCircle(rand, sun.x, sun.y, 78)} fill={c.pop} opacity="0.85" />
      {edges.map(([a, b], i) => (
        <path key={i} d={wobblyLine(rand, nodes[a].x, nodes[a].y, nodes[b].x, nodes[b].y, 14)} stroke={c.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      ))}
      {nodes.map((n, i) => (
        <path key={i} d={wobblyCircle(rand, n.x, n.y, i === hot ? 17 : 10)} fill={i === hot ? c.ink : c.paper} stroke={c.ink} strokeWidth="3" />
      ))}
      <path d={wobblyCircle(rand, nodes[hot].x, nodes[hot].y, 32)} fill="none" stroke={c.ink} strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />
    </>
  )
}

const Layers = ({ rand, c }) => {
  const baseX = 110 + rand() * 60
  const baseY = 60 + rand() * 20
  const layers = [0, 1, 2]
  return (
    <>
      <path d={wobblyCircle(rand, 300 - rand() * 40, 80 + rand() * 40, 60)} fill={c.pop} />
      {layers.map(i => {
        const x = baseX + i * 26
        const y = baseY + i * 30
        return (
          <g key={i}>
            <rect x={x} y={y} width="150" height="96" rx="14" fill={i === 2 ? c.paper : c.bg} stroke={c.ink} strokeWidth="3" />
            {i === 2 && (
              <>
                <path d={wobblyLine(rand, x + 22, y + 30, x + 118, y + 30, 3)} stroke={c.ink} strokeWidth="3" strokeLinecap="round" fill="none" />
                <path d={wobblyLine(rand, x + 22, y + 50, x + 90, y + 50, 3)} stroke={c.ink} strokeWidth="3" strokeLinecap="round" fill="none" />
                <path d={wobblyCircle(rand, x + 122, y + 66, 11)} fill={c.ink} />
              </>
            )}
          </g>
        )
      })}
      {[0, 1, 2, 3].map(i => (
        <circle key={i} cx={60 + rand() * 40} cy={60 + i * 38} r="3.5" fill={c.ink} />
      ))}
    </>
  )
}

const Signal = ({ rand, c }) => {
  const waves = [0, 1, 2]
  const focus = 130 + rand() * 140
  const wave = (offsetY, amp, freq, phase) => {
    let d = `M30 ${offsetY}`
    for (let x = 30; x <= 370; x += 10) {
      const spike = Math.abs(x - focus) < 24 ? 2.2 : 1
      const y = offsetY + Math.sin(x * freq + phase) * amp * spike
      d += ` L${x} ${round(y)}`
    }
    return d
  }
  return (
    <>
      <rect x="30" y="34" width="340" height="182" rx="18" fill={c.paper} stroke={c.ink} strokeWidth="3" />
      {waves.map(i => (
        <path key={i} d={wave(80 + i * 45, 7 + rand() * 6, 0.04 + rand() * 0.03, rand() * 6)} stroke={c.ink} strokeWidth={i === 1 ? 3.5 : 2.5} fill="none" strokeLinejoin="round" opacity={i === 1 ? 1 : 0.55} />
      ))}
      <path d={wobblyCircle(rand, focus, 125, 46)} fill={c.pop} opacity="0.55" stroke={c.ink} strokeWidth="3" />
      <path d={wobblyLine(rand, focus + 33, 158, focus + 66, 196, 4)} stroke={c.ink} strokeWidth="8" strokeLinecap="round" fill="none" />
    </>
  )
}

const Orbit = ({ rand, c }) => {
  const cx = 170 + rand() * 60
  const cy = 125
  const rings = [44, 78, 112]
  return (
    <>
      {rings.map((r, i) => (
        <path key={i} d={wobblyCircle(rand, cx, cy, r, 0.04)} fill="none" stroke={c.ink} strokeWidth="2.5" strokeDasharray={i === 1 ? "1 9" : undefined} strokeLinecap="round" />
      ))}
      <path d={wobblyCircle(rand, cx, cy, 26)} fill={c.pop} stroke={c.ink} strokeWidth="3" />
      {rings.map((r, i) => {
        const a = rand() * Math.PI * 2
        return <path key={`p${i}`} d={wobblyCircle(rand, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 8 + i * 2)} fill={i === 2 ? c.ink : c.paper} stroke={c.ink} strokeWidth="3" />
      })}
    </>
  )
}

const Grid = ({ rand, c }) => {
  const cols = 9
  const rows = 5
  const cell = 32
  const ox = (W - cols * cell) / 2
  const oy = (H - rows * cell) / 2
  const hits = new Set()
  while (hits.size < 4) hits.add(Math.floor(rand() * cols * rows))
  const target = [...hits][0]
  const tx = ox + (target % cols) * cell + cell / 2
  const ty = oy + Math.floor(target / cols) * cell + cell / 2
  return (
    <>
      {Array.from({ length: cols * rows }).map((_, i) => {
        const x = ox + (i % cols) * cell + cell / 2
        const y = oy + Math.floor(i / cols) * cell + cell / 2
        return hits.has(i) ? (
          <rect key={i} x={x - 11} y={y - 11} width="22" height="22" rx="5" fill={i === target ? c.ink : c.pop} stroke={c.ink} strokeWidth="2.5" />
        ) : (
          <circle key={i} cx={x} cy={y} r="3" fill={c.ink} opacity="0.7" />
        )
      })}
      <path d={`M${tx + 6} ${ty + 6} l26 10 l-10 4 l8 14 l-6 3 l-8 -14 l-8 8 z`} fill={c.paper} stroke={c.ink} strokeWidth="2.5" strokeLinejoin="round" />
    </>
  )
}

const RENDERERS = { network: Network, layers: Layers, signal: Signal, orbit: Orbit, grid: Grid }

const Illustration = ({ seed = "vlima", motif, palette, className = "", title }) => {
  const rand = makeRandom(seed)
  const paletteKeys = Object.keys(PALETTES)
  const basePalette = PALETTES[palette] || PALETTES[paletteKeys[Math.floor(rand() * paletteKeys.length)]]
  const chosenPalette = DESIGN_PALETTES[DESIGN] ? DESIGN_PALETTES[DESIGN](basePalette) : basePalette
  const chosenMotif = RENDERERS[motif] ? motif : MOTIFS[Math.floor(rand() * MOTIFS.length)]
  const Motif = RENDERERS[chosenMotif]
  return (
    <svg
      className={`illustration ${className}`}
      viewBox={`0 0 ${W} ${H}`}
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      preserveAspectRatio="xMidYMid meet"
      style={{ background: chosenPalette.bg }}
    >
      <Motif rand={rand} c={chosenPalette} />
    </svg>
  )
}

export default Illustration
