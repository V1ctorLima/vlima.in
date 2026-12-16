import React from "react"

/*
 * Generated notebook illustrations.
 *
 * Every post gets a small technical drawing that is derived
 * deterministically from a seed (usually the post slug), so the same post
 * always renders the same picture and no image files need to be produced.
 *
 * A post can pin the look through frontmatter:
 *   illustration: network | layers | signal | orbit | grid | funnel | radar |
 *                 pipeline | shield | steps | terminal
 */

// Notebook style: cobalt ink on dot-grid paper with a highlighter accent.
// Colours come from CSS variables so the drawings follow light and dark mode.
const NOTEBOOK = {
  bg: "var(--illo-bg)",
  ink: "var(--illo-ink)",
  paper: "var(--illo-paper)",
  pop: "var(--illo-pop)",
}

// Random picks stay within the original five so existing posts keep their look.
export const MOTIFS = ["network", "layers", "signal", "orbit", "grid"]
export const ALL_MOTIFS = [...MOTIFS, "funnel", "radar", "pipeline", "shield", "steps", "terminal"]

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
  const bend = (rand() - 0.5) * amount * 0.15
  const mx = (x1 + x2) / 2 + bend
  const my = (y1 + y2) / 2 + bend
  return `M${round(x1)} ${round(y1)} Q${round(mx)} ${round(my)} ${round(x2)} ${round(y2)}`
}

// A circle drawn as a slightly irregular closed curve.
const wobblyCircle = (rand, cx, cy, r, jitter = 0.06) => {
  const steps = 8
  const pts = []
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2
    const rr = r * (1 + (rand() - 0.5) * jitter * 0.1)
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


// Many alerts poured into a funnel, one verdict out: triage.
const Funnel = ({ rand, c }) => {
  const cx = 200 + (rand() - 0.5) * 30
  return (
    <>
      <path d={wobblyCircle(rand, cx + 70, 70, 52)} fill={c.pop} opacity="0.85" />
      {Array.from({ length: 9 }).map((_, i) => {
        const x = cx - 105 + i * 26 + (rand() - 0.5) * 8
        const y = 42 + rand() * 22
        return <rect key={i} x={x} y={y} width="16" height="11" rx="3" fill={i % 3 === 0 ? c.ink : c.paper} stroke={c.ink} strokeWidth="2.5" />
      })}
      <path d={`M${cx - 120} 82 L${cx + 120} 82 L${cx + 22} 160 L${cx + 22} 196 L${cx - 22} 196 L${cx - 22} 160 Z`} fill={c.paper} stroke={c.ink} strokeWidth="3" strokeLinejoin="round" />
      <path d={wobblyLine(rand, cx - 80, 104, cx + 80, 104, 3)} stroke={c.ink} strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" fill="none" />
      <path d={wobblyCircle(rand, cx, 222, 13)} fill={c.ink} />
    </>
  )
}

// Concentric sweep with a few blips, one of them flagged: the SOC watching.
const Radar = ({ rand, c }) => {
  const cx = 200
  const cy = 128
  const a = -0.6 - rand() * 0.6
  return (
    <>
      {[36, 70, 102].map((r, i) => (
        <path key={i} d={wobblyCircle(rand, cx, cy, r, 0.03)} fill={i === 2 ? c.paper : "none"} stroke={c.ink} strokeWidth={i === 2 ? 3 : 2} opacity={i === 2 ? 1 : 0.6} />
      ))}
      <path d={`M${cx} ${cy} L${round(cx + Math.cos(a) * 102)} ${round(cy + Math.sin(a) * 102)} A102 102 0 0 1 ${round(cx + Math.cos(a + 0.7) * 102)} ${round(cy + Math.sin(a + 0.7) * 102)} Z`} fill={c.pop} opacity="0.8" />
      <path d={wobblyLine(rand, cx, cy, cx + Math.cos(a + 0.7) * 102, cy + Math.sin(a + 0.7) * 102, 2)} stroke={c.ink} strokeWidth="3" strokeLinecap="round" fill="none" />
      {[0, 1, 2, 3].map(i => {
        const ang = rand() * Math.PI * 2
        const r = 30 + rand() * 65
        const hot = i === 0
        return <path key={i} d={wobblyCircle(rand, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, hot ? 9 : 5)} fill={hot ? c.ink : c.paper} stroke={c.ink} strokeWidth="2.5" />
      })}
      <path d={wobblyCircle(rand, cx, cy, 5)} fill={c.ink} />
    </>
  )
}

// Boxes joined by arrows ending in a check: a delivery pipeline.
const Pipeline = ({ rand, c }) => {
  const y = 110 + (rand() - 0.5) * 20
  const xs = [48, 148, 248]
  return (
    <>
      <path d={wobblyCircle(rand, 330, y + 10, 44)} fill={c.pop} />
      {xs.map((x, i) => (
        <g key={i}>
          <rect x={x} y={y - 30} width="68" height="60" rx="10" fill={i === 1 ? c.bg : c.paper} stroke={c.ink} strokeWidth="3" />
          <path d={wobblyLine(rand, x + 14, y - 8, x + 52, y - 8, 2)} stroke={c.ink} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d={wobblyLine(rand, x + 14, y + 8, x + 40, y + 8, 2)} stroke={c.ink} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d={`M${x + 72} ${y} L${x + 96} ${y} M${x + 88} ${y - 7} L${x + 96} ${y} L${x + 88} ${y + 7}`} stroke={c.ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      ))}
      <path d={`M315 ${y + 8} l12 12 l22 -26`} stroke={c.ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={wobblyLine(rand, 48, y + 64, 316, y + 64, 6)} stroke={c.ink} strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" fill="none" />
    </>
  )
}

// A shield with a rule inside it: detection engineering.
const Shield = ({ rand, c }) => {
  const cx = 200 + (rand() - 0.5) * 40
  const top = 40
  return (
    <>
      <path d={wobblyCircle(rand, cx - 80, 90, 50)} fill={c.pop} opacity="0.9" />
      <path d={`M${cx} ${top} L${cx + 78} ${top + 26} L${cx + 72} ${top + 112} Q${cx + 60} ${top + 160} ${cx} ${top + 182} Q${cx - 60} ${top + 160} ${cx - 72} ${top + 112} L${cx - 78} ${top + 26} Z`} fill={c.paper} stroke={c.ink} strokeWidth="3.5" strokeLinejoin="round" />
      {[0, 1, 2].map(i => (
        <path key={i} d={wobblyLine(rand, cx - 40, top + 58 + i * 26, cx + (i === 1 ? 20 : 40), top + 58 + i * 26, 2)} stroke={c.ink} strokeWidth="3" strokeLinecap="round" fill="none" opacity={i === 1 ? 0.55 : 1} />
      ))}
      <path d={wobblyCircle(rand, cx + 36, top + 84, 9)} fill={c.ink} />
      {[0, 1, 2].map(i => (
        <circle key={`d${i}`} cx={cx + 110 + i * 18} cy={top + 150} r="3.5" fill={c.ink} />
      ))}
    </>
  )
}

// Steps climbing to a flag: a career path.
const Steps = ({ rand, c }) => {
  const ox = 70
  const oy = 206
  const step = 52
  let d = `M${ox} ${oy}`
  for (let i = 0; i < 5; i++) d += ` l${step} 0 l0 -30`
  return (
    <>
      <path d={wobblyCircle(rand, 300, 72, 48)} fill={c.pop} />
      <path d={`${d} L${ox + step * 5} ${oy} Z`} fill={c.paper} stroke={c.ink} strokeWidth="3" strokeLinejoin="round" />
      <path d={`M${ox + step * 5 - 8} ${oy - 150} l0 -48 l34 12 l-34 12`} stroke={c.ink} strokeWidth="3" fill={c.ink} strokeLinejoin="round" />
      {[0, 1, 2, 3].map(i => (
        <path key={i} d={wobblyCircle(rand, ox + 26 + i * step, oy - 30 * i - 46, 7)} fill={i === 3 ? c.ink : c.paper} stroke={c.ink} strokeWidth="2.5" />
      ))}
    </>
  )
}

// A terminal window with a prompt and output: code and machine learning work.
const Terminal = ({ rand, c }) => {
  const x = 60 + rand() * 30
  const y = 44
  return (
    <>
      <path d={wobblyCircle(rand, 320, 180, 54)} fill={c.pop} />
      <rect x={x} y={y} width="250" height="164" rx="14" fill={c.paper} stroke={c.ink} strokeWidth="3" />
      <path d={`M${x} ${y + 30} L${x + 250} ${y + 30}`} stroke={c.ink} strokeWidth="2.5" />
      {[0, 1, 2].map(i => <circle key={i} cx={x + 18 + i * 16} cy={y + 15} r="4" fill={i === 0 ? c.ink : "none"} stroke={c.ink} strokeWidth="2" />)}
      <path d={`M${x + 20} ${y + 54} l12 9 l-12 9`} stroke={c.ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={wobblyLine(rand, x + 44, y + 63, x + 150, y + 63, 2)} stroke={c.ink} strokeWidth="3" strokeLinecap="round" fill="none" />
      {[0, 1, 2].map(i => (
        <rect key={`b${i}`} x={x + 24 + i * 34} y={y + 140 - (20 + rand() * 40)} width="22" height={round(20 + rand() * 40)} rx="3" fill={i === 1 ? c.ink : c.bg} stroke={c.ink} strokeWidth="2.5" />
      ))}
    </>
  )
}

const RENDERERS = {
  network: Network,
  layers: Layers,
  signal: Signal,
  orbit: Orbit,
  grid: Grid,
  funnel: Funnel,
  radar: Radar,
  pipeline: Pipeline,
  shield: Shield,
  steps: Steps,
  terminal: Terminal,
}

// One drawing per topic, so the topics page never repeats a figure.
export const TOPIC_MOTIFS = {
  "agentic-triage": "funnel",
  soc: "radar",
  architecture: "layers",
  "detection-as-code": "pipeline",
  "detection-engineering": "shield",
  "machine-learning": "terminal",
  career: "steps",
  "threat-hunting": "signal",
  "threat-detection": "network",
  cybersecurity: "orbit",
  "blue-team": "grid",
}

/* Picks a motif per topic: its own when it has one, otherwise the first motif
   not yet used on the page, so a list of topics shows no repeats. */
export const motifsForTopics = topics => {
  const used = new Set()
  const out = {}
  for (const t of topics) {
    const own = TOPIC_MOTIFS[t]
    if (own && !used.has(own)) out[t] = own
  }
  Object.values(out).forEach(m => used.add(m))
  for (const t of topics) {
    if (out[t]) continue
    const free = ALL_MOTIFS.find(m => !used.has(m)) || MOTIFS[hashString(t) % MOTIFS.length]
    out[t] = free
    used.add(free)
  }
  return out
}

const Illustration = ({ seed = "vlima", motif, className = "", title }) => {
  const rand = makeRandom(seed)
  rand() // keep the sequence stable for existing seeds
  const chosenPalette = NOTEBOOK
  const figure = String((hashString(seed) % 97) + 1).padStart(2, "0")
  const gridId = `dots-${hashString(seed).toString(36)}`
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
      <defs>
        <pattern id={gridId} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="var(--illo-dot)" />
        </pattern>
      </defs>
      <rect x="-400" y="-400" width="1200" height="1050" fill={`url(#${gridId})`} />
      <Motif rand={rand} c={chosenPalette} />
      <text x="14" y={H - 12} className="illustration__fig">fig. {figure}</text>
    </svg>
  )
}

export default Illustration
