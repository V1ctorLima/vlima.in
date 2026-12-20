// What every map of the process shares: a map is data (stages, boxes, edges in its own
// SVG coordinates) and makeMap() adds the helpers the component and the tests use.
// The maps themselves are src/data/log-pipeline.js (ingestion) and
// src/data/detection-map.js (detection).

export const L = (en, pt) => ({ en, pt })
export const pick = (value, lang) => (value && typeof value === "object" && "en" in value ? value[lang] ?? value.en : value)

/*
 * def: {
 *   id, title, VIEW: { w, h }, STAGES, NODES, EDGES, STAGE_INTROS,
 *   alias: { stage: stop }   stages that belong to another stop (a narrow band, say),
 *   zoomHeight               how much of the map's height a stage zoom shows,
 *   cross: { y, h }          the strip of cross-cutting boxes at the bottom,
 *   level: [nodeId]          edges into or out of these tall boxes stay horizontal,
 *   zooms: { stop: box }     a stop whose zoom is not the usual column window (a lane),
 * }
 */
export function makeMap(def) {
  const { VIEW, STAGES, NODES, EDGES } = def
  const alias = def.alias || {}
  const level = new Set(def.level || [])
  const nodeById = id => NODES.find(n => n.id === id)
  const stageOf = node => alias[node.stage] || node.stage
  // The stops of the stage navigation, in order: the whole map, each column, then the cross-cutting strip.
  const STOPS = ["overview", ...STAGES.filter(s => !alias[s.id]).map(s => s.id), "cross"]

  // The part of the map a stop zooms into, as an SVG viewBox [x, y, w, h]: the stage's
  // column with some of its neighbours, so the arrows in and out stay visible.
  function zoomBox(stop) {
    if (stop === "cross") return [0, def.cross.y, VIEW.w, def.cross.h]
    if (def.zooms && def.zooms[stop]) return def.zooms[stop]
    const nodes = NODES.filter(n => stageOf(n) === stop)
    if (!nodes.length) return [0, 0, VIEW.w, VIEW.h]
    const x0 = Math.min(...nodes.map(n => n.x))
    const x1 = Math.max(...nodes.map(n => n.x + n.w))
    const w = 620
    const x = Math.max(0, Math.min(VIEW.w - w, (x0 + x1) / 2 - w / 2))
    return [x, 0, w, def.zoomHeight]
  }

  // Path of an edge in map coordinates: a curve from the right side of one box
  // to the left side of the next, a straight drop inside a column, or the
  // hand-drawn route. Boxes of one stage side by side (a lane) get a curve too. Edges into and out of a `level` box stay horizontal.
  function edgePath(edge) {
    if (edge.route) return edge.route
    const a = nodeById(edge.from)
    const b = nodeById(edge.to)
    if (a.stage === b.stage && a.x === b.x) {
      const x = a.x + a.w / 2
      return `M${x} ${a.y + a.h} V${b.y}`
    }
    let y1 = a.y + a.h / 2 + (edge.fy || 0)
    let y2 = b.y + b.h / 2 + (edge.ty || 0)
    if (level.has(b.id)) y2 = y1
    if (level.has(a.id)) y1 = y2
    const x1 = a.x + a.w
    const x2 = b.x
    const dx = (x2 - x1) / 2
    return `M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`
  }

  // The neighbours of a node: what feeds it and what it feeds.
  function neighbours(id) {
    const nodes = new Set([id])
    const edges = new Set()
    for (const e of EDGES) {
      if (e.from === id || e.to === id) {
        nodes.add(e.from)
        nodes.add(e.to)
        edges.add(`${e.from}>${e.to}`)
      }
    }
    return { nodes, edges }
  }

  return { ...def, alias, nodeById, stageOf, STOPS, zoomBox, edgePath, neighbours }
}

// Gives every node its link lists (topics, posts, refs) and its tools, from a table
// keyed by node id, without overwriting what the node already says.
export function withLinks(nodes, links) {
  for (const n of nodes) {
    const own = {}
    for (const k of ["topics", "posts", "refs", "tools"]) if (n[k] && n[k].length) own[k] = n[k]
    Object.assign(n, { topics: [], posts: [], refs: [], tools: [] }, links[n.id], own)
  }
  return nodes
}

// The blog posts and tag pages a box links to, from a list of { slug, title, tags }
// posts in one language: the posts it names first, then posts tagged with one of its
// topics, four at most; and the topics that have posts.
export function blogLinks(node, posts) {
  const bySlug = new Map(posts.map(p => [p.slug, p]))
  const out = []
  const add = p => {
    if (p && !out.includes(p) && out.length < 4) out.push(p)
  }
  node.posts.forEach(slug => add(bySlug.get(slug)))
  const tags = node.topics.filter(tag => posts.some(p => (p.tags || []).includes(tag)))
  tags.forEach(tag => posts.filter(p => (p.tags || []).includes(tag)).forEach(add))
  return { posts: out, tags }
}

// How a box is drawn as a card: a coloured kicker with its stage on a tall box, the lead
// tool's logo beside the title, the tech line under it, and the other tools as a row of
// badges. Kept here so the component and the layout tests agree.
export const BADGE = { size: 15, gap: 4, max: 4 }
export const LOGO = 18
export const TALL = 76
// The tool whose logo sits beside the title: the box's `lead`, else its first tool.
export const leadTool = node => (node.h > node.w * 3 ? null : node.lead || node.tools[0] || null)
// The tools shown as badges: all but the lead.
export const badgeTools = node => node.tools.filter(id => id !== leadTool(node))
export function badgeRow(node) {
  const n = Math.min(badgeTools(node).length, BADGE.max)
  const width = n * BADGE.size + Math.max(0, n - 1) * BADGE.gap
  if (node.h >= TALL) return { n, width, x: node.x + 12, y: node.y + node.h - BADGE.size - 9, inline: false }
  return { n, width, x: node.x + node.w - 10 - width, y: node.y + node.h - BADGE.size - 8, inline: true }
}
// Where the kicker, title and tech lines sit, and where the title starts after the logo.
// A tall box has a kicker line on top; a short one does not.
export function textRows(node) {
  const titleX = node.x + 12 + (leadTool(node) ? LOGO + 7 : 0)
  if (node.h >= TALL) return { kicker: node.y + 17, title: node.y + 37, tech: node.y + 53, titleX }
  if (node.h < 56) return { kicker: null, title: node.y + 21, tech: node.y + 39, titleX }
  return { kicker: null, title: node.y + node.h / 2 - 2, tech: node.y + node.h / 2 + 16, titleX }
}
