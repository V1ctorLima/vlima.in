// Unit tests for the log pipeline map's data (src/data/log-pipeline.js):
// every text is bilingual, the graph is connected the way the map claims,
// and the layout has no overlapping boxes.
import { test } from "node:test"
import assert from "node:assert/strict"
import {
  GOLDEN_RULES, MAPS, ROLES, SOURCES, STOPS, TRACE, VIEW,
  blogLinks, nodeById, pathOf, pick, stageOf, zoomBox,
} from "../../src/data/log-pipeline.js"
import { BADGE, TALL, badgeRow, textRows } from "../../src/data/maps.js"
import { ALL_REFS, AWESOME, MAP_LIST, MATURITY, TARGET, findNode, hashFor, mapById, parseHash } from "../../src/data/process-maps.js"
import { DAC_REPOS, TOOLS, awsIcon, toolIcon } from "../../src/data/tools.js"
import { AWS_ICONS } from "../../src/data/aws-icons.js"
import { ICONS } from "../../src/data/tool-icons.js"
import { entries } from "../lib/content.mjs"

const ALL_NODES = MAP_LIST.flatMap(m => m.NODES)

const bilingual = (v, where) => {
  assert.ok(v && typeof v === "object", `${where}: not a { en, pt } value`)
  for (const l of ["en", "pt"]) {
    const x = v[l]
    if (Array.isArray(x)) assert.ok(x.length && x.every(s => typeof s === "string" && s.trim()), `${where}.${l}: empty list or item`)
    else assert.equal(typeof x, "string", `${where}.${l}: missing`)
  }
  if (Array.isArray(v.en)) assert.equal(v.en.length, v.pt.length, `${where}: different number of items in en and pt`)
}

test("node ids are unique across every map and every node sits in a known stage", () => {
  const ids = ALL_NODES.map(n => n.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const map of MAP_LIST) {
    const stages = new Set([...map.STAGES.map(s => s.id), "cross"])
    for (const n of map.NODES) assert.ok(stages.has(n.stage), `${n.id}: unknown stage ${n.stage}`)
    for (const s of map.STAGES) { bilingual(s.title, `${map.id} stage ${s.id}`); bilingual(s.sub, `${map.id} stage ${s.id}.sub`) }
  }
})

test("every text on a node is in English and Portuguese, and translated", () => {
  for (const n of ALL_NODES) {
    for (const f of ["title", "tech", "summary", "practices", "pitfall"]) bilingual(n[f], `${n.id}.${f}`)
    for (const f of ["title", "summary", "pitfall"]) {
      assert.ok(n[f].en.trim() && n[f].pt.trim(), `${n.id}.${f} is empty`)
    }
    assert.notEqual(n.summary.en, n.summary.pt, `${n.id}: summary is not translated`)
    assert.notEqual(n.pitfall.en, n.pitfall.pt, `${n.id}: pitfall is not translated`)
    if (n.why) {
      bilingual(n.why, `${n.id}.why`)
      assert.notEqual(n.why.en, n.why.pt, `${n.id}: why is not translated`)
    }
  }
  bilingual(GOLDEN_RULES, "GOLDEN_RULES")
  for (const s of SOURCES) { bilingual(s.title, `source ${s.id}`); bilingual(s.note, `source ${s.id}.note`) }
  for (const r of ROLES) { bilingual(r.title, `role ${r.id}`); bilingual(r.note, `role ${r.id}.note`) }
  for (const s of TRACE) { bilingual(s.title, `trace ${s.node}`); bilingual(s.note, `trace ${s.node}.note`) }
})

test("every box fits in its map and no two boxes overlap", () => {
  for (const { VIEW: view, NODES: nodes, id } of MAP_LIST) {
    for (const n of nodes) {
      assert.ok(n.x >= 0 && n.y >= 0 && n.x + n.w <= view.w && n.y + n.h <= view.h, `${id}: ${n.id} is outside the map`)
    }
    for (const [i, a] of nodes.entries()) {
      for (const b of nodes.slice(i + 1)) {
        const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y
        assert.ok(apart, `${id}: ${a.id} overlaps ${b.id}`)
      }
    }
  }
})

test("titles, tech lines and tool badges fit inside their boxes", () => {
  // At the map's type sizes: about 7 px per title character, 6 px per mono character.
  for (const n of ALL_NODES.filter(n => n.h <= n.w * 3)) {
    const row = badgeRow(n)
    const text = textRows(n)
    for (const l of ["en", "pt"]) {
      // The title starts after the lead tool's logo.
      assert.ok(n.title[l].length * 7 <= n.x + n.w - 8 - text.titleX, `${n.id}: title "${n.title[l]}" is too long for its box`)
      // Badges at the end of the tech line leave it less room.
      const room = row.inline && row.n ? n.w - 20 - row.width - 6 : n.w - 20
      assert.ok(n.tech[l].length * 6 <= room, `${n.id}: tech line "${n.tech[l]}" is too long for its box and badges`)
    }
    // The badge row is inside the box, under the text when it has a row of its own.
    assert.ok(row.x >= n.x && row.x + row.width <= n.x + n.w && row.y >= n.y && row.y + BADGE.size <= n.y + n.h, `${n.id}: badges outside the box`)
    if (!row.inline) assert.ok(row.y >= text.tech + 2, `${n.id}: badges overlap the tech line`)
    // A tall box shows its stage as a kicker above the title.
    if (n.h >= TALL) assert.ok(text.kicker && text.kicker < text.title - 12, `${n.id}: no room for the kicker`)
    if (n.h >= TALL) assert.equal(row.inline, false)
  }
})

test("every tool a box names is known, linked over https and has a badge", () => {
  for (const n of ALL_NODES) {
    assert.equal(new Set(n.tools).size, n.tools.length, `${n.id}: a tool is listed twice`)
    for (const id of n.tools) assert.ok(TOOLS[id], `${n.id}: unknown tool ${id}`)
  }
  for (const [id, tool] of Object.entries(TOOLS)) {
    assert.match(tool.url, /^https:\/\//, `${id}: link is not https`)
    assert.ok(["aws", "oss", "vendor"].includes(tool.kind), `${id}: unknown kind ${tool.kind}`)
    assert.ok(tool.name && tool.mark && tool.mark.length <= 4, `${id}: needs a name and a mark of 1 to 4 characters`)
    if (tool.icon) assert.ok(ICONS[tool.icon], `${id}: unknown icon ${tool.icon}`)
    if (tool.icon) assert.equal(toolIcon(id), ICONS[tool.icon])
    if (tool.kind === "aws") {
      // AWS services show the official architecture icon.
      assert.ok(!tool.icon, `${id}: AWS services use the AWS icon, not a brand glyph`)
      assert.ok(AWS_ICONS[id], `${id}: no official AWS icon`)
      assert.equal(awsIcon(id), AWS_ICONS[id])
    } else assert.equal(awsIcon(id), null)
  }
  for (const [id, icon] of Object.entries(AWS_ICONS)) {
    assert.equal(TOOLS[id]?.kind, "aws", `${id}: AWS icon for a tool that is not an AWS service`)
    assert.match(icon.viewBox, /^0 0 \d+ \d+$/)
    // Static markup only: nothing that could run, link out or clash with another badge's ids.
    assert.doesNotMatch(icon.body, /<script|on\w+=|href|id=|url\(/i, `${id}: unsafe markup in the icon`)
  }
  for (const icon of Object.values(ICONS)) {
    assert.match(icon.hex, /^#[0-9A-F]{6}$/i)
    assert.match(icon.path, /^M[\d.-]/)
  }
  // Every tool is used somewhere, so the list does not rot.
  const used = new Set(ALL_NODES.flatMap(n => n.tools))
  assert.deepEqual(Object.keys(TOOLS).filter(id => !used.has(id)), [], "tools no box uses")
  assert.equal(toolIcon("nope"), null)
})

test("edges join existing nodes of the same map, once each, and always have a path", () => {
  for (const map of MAP_LIST) {
    const keys = map.EDGES.map(e => `${e.from}>${e.to}`)
    assert.equal(new Set(keys).size, keys.length, `${map.id}: duplicate edge`)
    for (const e of map.EDGES) {
      assert.ok(map.nodeById(e.from), `${map.id}: edge from unknown ${e.from}`)
      assert.ok(map.nodeById(e.to), `${map.id}: edge to unknown ${e.to}`)
      assert.match(map.edgePath(e), /^M[\d.]+ [\d.]+ /, `${e.from}>${e.to} has no path`)
    }
  }
  // A lane: boxes of one stage side by side get a curve, not a drop.
  const det = mapById("detection")
  assert.match(det.edgePath({ from: "det-hunt-hypo", to: "det-hunt-query" }), / C/)
  assert.match(det.edgePath({ from: "det-risk", to: "det-tune" }), /^M[\d.]+ [\d.]+ V[\d.]+$/)
})

test("every node but the cross-cutting ones is on the flow", () => {
  for (const map of MAP_LIST) {
    for (const n of map.NODES.filter(n => n.stage !== "cross")) {
      assert.ok(map.neighbours(n.id).edges.size > 0, `${n.id} is not connected`)
    }
  }
})

test("maps open into each other through a box, both ways", () => {
  for (const n of ALL_NODES.filter(n => n.opens)) {
    const to = mapById(n.opens)
    assert.ok(to, `${n.id} opens an unknown map ${n.opens}`)
    assert.ok(MAPS.find(m => m.id === n.opens).ready, `${n.id} opens a map that is not ready`)
  }
  const ready = MAPS.filter(m => m.ready)
  assert.deepEqual(ready.map(m => m.id), MAP_LIST.map(m => m.id), "ready maps and built maps differ")
  // A map inside another one opens from a box of its parent, and leads back to it.
  for (const m of ready.filter(m => m.parent)) {
    const parent = mapById(m.parent)
    assert.ok(parent, `${m.id}: unknown parent ${m.parent}`)
    assert.ok(parent.NODES.some(n => n.opens === m.id), `nothing on ${m.parent} opens ${m.id}`)
    assert.ok(mapById(m.id).NODES.some(n => n.opens === m.parent), `nothing on ${m.id} leads back to ${m.parent}`)
  }
  // Every other ready map but the first is reachable from the one before it, and leads back.
  const top = ready.filter(m => !m.parent)
  for (const [i, m] of top.entries()) {
    if (i === 0) continue
    const prev = mapById(top[i - 1].id)
    assert.ok(prev.NODES.some(n => n.opens === m.id), `nothing on ${prev.id} opens ${m.id}`)
    assert.ok(mapById(m.id).NODES.some(n => n.opens === prev.id), `nothing on ${m.id} leads back to ${prev.id}`)
  }
  for (const m of MAPS) bilingual(m.title, `map ${m.id}`)
})

test("the address names a map, a stage or a box, and reads back the same", () => {
  assert.deepEqual(parseHash(""), { map: "ingestion", stop: "overview", pinned: null })
  assert.deepEqual(parseHash("#stage-etl"), { map: "ingestion", stop: "etl", pinned: null })
  assert.deepEqual(parseHash("#etl-enrich"), { map: "ingestion", stop: "etl", pinned: "etl-enrich" })
  assert.deepEqual(parseHash("#map-detection"), { map: "detection", stop: "overview", pinned: null })
  assert.deepEqual(parseHash("#map-detection/stage-cross"), { map: "detection", stop: "cross", pinned: null })
  assert.deepEqual(parseHash("#det-risk"), { map: "detection", stop: "d-scoring", pinned: "det-risk" })
  assert.deepEqual(parseHash("#nothing-here"), { map: "ingestion", stop: "overview", pinned: null })
  assert.deepEqual(parseHash("#map-nope"), { map: "ingestion", stop: "overview", pinned: null })
  for (const map of MAP_LIST) {
    for (const stop of map.STOPS) assert.deepEqual(parseHash(`#${hashFor(map.id, stop, null)}`), { map: map.id, stop, pinned: null })
    for (const n of map.NODES) assert.deepEqual(parseHash(`#${hashFor(map.id, "overview", n.id)}`), { map: map.id, stop: map.stageOf(n), pinned: n.id })
  }
  assert.equal(findNode("det-dac").map.id, "detection")
  assert.deepEqual(parseHash("#map-queue"), { map: "queue", stop: "overview", pinned: null })
  assert.deepEqual(parseHash("#qr-dlq"), { map: "queue", stop: "q-result", pinned: "qr-dlq" })
  assert.deepEqual(parseHash("#map-stream/stage-s-keep"), { map: "stream", stop: "s-keep", pinned: null })
  assert.equal(findNode("nope"), null)
  // Triage and response, the maps after detection.
  assert.deepEqual(parseHash("#map-triage"), { map: "triage", stop: "overview", pinned: null })
  assert.deepEqual(parseHash("#tri-agent"), { map: "triage", stop: "t-decide", pinned: "tri-agent" })
  assert.deepEqual(parseHash("#map-response/stage-r-comms"), { map: "response", stop: "r-comms", pinned: null })
  assert.deepEqual(parseHash("#res-contain"), { map: "response", stop: "r-contain", pinned: "res-contain" })
})

test("the process runs from detection to triage to response, and back", () => {
  const order = MAP_LIST.filter(m => !MAPS.find(x => x.id === m.id).parent).map(m => m.id)
  assert.deepEqual(order, ["ingestion", "detection", "triage", "response"])
  // The hand-off boxes that used to say "next map" now open it.
  assert.equal(findNode("det-next-triage").node.opens, "triage")
  assert.equal(findNode("next-triage").node.opens, "triage")
  assert.equal(findNode("tri-next-response").node.opens, "response")
  // Each map's first box leads back to the one before.
  assert.equal(findNode("tri-findings").node.opens, "detection")
  assert.equal(findNode("res-incident").node.opens, "triage")
  // Response loops: what eradication turns up goes back to scoping, and every verdict goes back to detection.
  const res = mapById("response")
  assert.ok(res.EDGES.some(e => e.from === "res-eradicate" && e.to === "res-scope" && e.kind === "route"))
  assert.ok(mapById("triage").EDGES.some(e => e.from === "tri-close" && e.to === "tri-feedback"))
  // The communication lane is a band under the columns, with a wide, short zoom.
  const [, y, w, h] = res.zoomBox("r-comms")
  assert.ok(w > h * 3 && y > 400, "the lane's zoom is not a wide band")
})

test("each source's path is connected from its source box to every use", () => {
  for (const s of SOURCES) {
    const { nodes, edges } = pathOf(s.id)
    for (const id of nodes) assert.ok(nodeById(id), `${s.id}: unknown node ${id}`)
    // Walk the path's own edges from its first node: every node must be reachable.
    const reached = new Set([s.path[0]])
    let grew = true
    while (grew) {
      grew = false
      for (const k of edges) {
        const [from, to] = k.split(">")
        if (reached.has(from) && !reached.has(to)) { reached.add(to); grew = true }
      }
    }
    assert.deepEqual([...nodes].filter(id => !reached.has(id)), [], `${s.id}: nodes on the path that its edges never reach`)
    assert.equal(nodeById(s.path[0]).stage, "sources", `${s.id}: path must start at a source`)
  }
  assert.equal(pathOf("nope"), null)
})

test("roles only read storage boxes, and the trace walks real edges", () => {
  for (const r of ROLES.filter(r => r.reads)) {
    for (const id of r.reads) assert.equal(nodeById(id)?.stage, "store", `${r.id} reads ${id}, which is not storage`)
  }
  assert.ok(TRACE.length >= 5)
  for (const s of TRACE) assert.ok(nodeById(s.node), `trace step on unknown ${s.node}`)
  // Each step follows from the previous one, directly or through the source's path.
  const cloud = pathOf("cloud").nodes
  for (const s of TRACE) assert.ok(cloud.has(s.node), `trace step ${s.node} is not on the CloudTrail path`)
})

test("the boxes where a choice is not obvious say why", () => {
  // A queue next to a stream, push next to pull, risk next to pattern match: each explains itself.
  for (const id of ["msg-queue", "msg-stream", "col-s3", "col-agent", "col-api", "etl-filter", "lake-raw", "det-risk", "det-pattern", "det-dac",
    "qq-main", "qw-lambda", "qr-dlq", "ss-shards", "sk-retention", "sr-second",
    "tri-group", "tri-ask", "tri-agent", "tri-close", "res-command", "res-evidence", "res-contain", "res-notify"]) {
    assert.ok(findNode(id).node.why, `${id} does not say why`)
  }
})

test("pick returns the language's text and passes plain values through", () => {
  assert.equal(pick({ en: "a", pt: "b" }, "pt"), "b")
  assert.equal(pick({ en: "a", pt: "b" }, "xx"), "a")
  assert.equal(pick("plain", "pt"), "plain")
})

test("the stage navigation covers every box, and each stop zooms inside the map", () => {
  for (const map of MAP_LIST) {
    const { STOPS: stops, VIEW: view } = map
    assert.equal(stops[0], "overview")
    assert.equal(stops.at(-1), "cross")
    for (const n of map.NODES) assert.ok(stops.includes(map.stageOf(n)), `${n.id} is in no stop`)
    for (const stop of stops) {
      const [x, y, w, h] = map.zoomBox(stop)
      assert.ok(x >= 0 && y >= 0 && x + w <= view.w && y + h <= view.h && w > 0 && h > 0, `${map.id}: ${stop} zooms outside the map`)
      if (stop === "overview") continue
      bilingual(map.STAGE_INTROS[stop], `${map.id} STAGE_INTROS.${stop}`)
      // Every box of the stop is inside its zoom.
      for (const n of map.NODES.filter(n => map.stageOf(n) === stop)) {
        assert.ok(n.x >= x && n.x + n.w <= x + w && n.y >= y && n.y + n.h <= y + h, `${n.id} is cut off when zooming into ${stop}`)
      }
    }
    assert.deepEqual(map.zoomBox("overview"), [0, 0, view.w, view.h])
  }
  // The old names still point at the ingestion map.
  assert.equal(STOPS, mapById("ingestion").STOPS)
  assert.deepEqual(zoomBox("etl"), mapById("ingestion").zoomBox("etl"))
  assert.equal(stageOf(nodeById("rbac")), "store")
  assert.equal(VIEW, mapById("ingestion").VIEW)
})

test("blog links: topics are tag slugs, posts exist in both languages, refs are known https links", () => {
  const posts = entries().filter(e => e.collection === "blog")
  const slugs = new Set(posts.map(p => p.en.data.slug))
  for (const n of ALL_NODES) {
    for (const tag of n.topics) assert.match(tag, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${n.id}: topic "${tag}" is not a tag slug`)
    for (const slug of n.posts) {
      assert.ok(slugs.has(slug), `${n.id} links the post "${slug}", which does not exist`)
      assert.ok(posts.find(p => p.en.data.slug === slug).pt, `${n.id} links "${slug}", which has no Portuguese version`)
    }
    for (const r of n.refs) assert.ok(ALL_REFS[r], `${n.id}: unknown reference ${r}`)
  }
  for (const r of Object.values(ALL_REFS)) assert.match(r.url, /^https:\/\//)
})

test("blogLinks puts named posts first, adds tagged ones, and stops at four", () => {
  const posts = [
    { slug: "a", tags: ["x"] }, { slug: "b", tags: ["enrichment"] }, { slug: "c", tags: ["enrichment"] },
    { slug: "d", tags: ["enrichment"] }, { slug: "e", tags: ["enrichment"] }, { slug: "f", tags: ["enrichment"] },
  ]
  const node = { posts: ["a", "missing"], topics: ["enrichment", "nothing-yet"] }
  const out = blogLinks(node, posts)
  assert.deepEqual(out.posts.map(p => p.slug), ["a", "b", "c", "d"])
  assert.deepEqual(out.tags, ["enrichment"])
  assert.deepEqual(blogLinks({ posts: [], topics: ["nothing-yet"] }, posts), { posts: [], tags: [] })
})

test("the page's lists: the target, maturity models, detection-as-code repositories and awesome lists", () => {
  bilingual(TARGET, "TARGET")
  for (const m of MATURITY) assert.match(m.url, /^https:\/\//)
  const repos = DAC_REPOS.map(r => r.repo)
  assert.equal(new Set(repos).size, repos.length, "a repository is listed twice")
  for (const r of DAC_REPOS) {
    assert.equal(r.url, `https://github.com/${r.repo}`, `${r.id}: link does not match the repository`)
    assert.ok(["rules", "tooling", "testing", "coverage"].includes(r.kind), `${r.id}: unknown kind`)
    bilingual(r.note, `repo ${r.id}`)
    assert.notEqual(r.note.en, r.note.pt, `${r.id}: note is not translated`)
  }
  for (const a of AWESOME) {
    assert.equal(a.url, `https://github.com/${a.repo}`)
    bilingual(a.note, `awesome ${a.repo}`)
  }
})
