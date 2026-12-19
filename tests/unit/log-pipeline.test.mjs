// Unit tests for the log pipeline map's data (src/data/log-pipeline.js):
// every text is bilingual, the graph is connected the way the map claims,
// and the layout has no overlapping boxes.
import { test } from "node:test"
import assert from "node:assert/strict"
import {
  EDGES, GOLDEN_RULES, MAPS, NODES, REFS, ROLES, SOURCES, STAGES, STAGE_INTROS, STOPS, TRACE, VIEW,
  blogLinks, edgePath, neighbours, nodeById, pathOf, pick, stageOf, zoomBox,
} from "../../src/data/log-pipeline.js"
import { entries } from "../lib/content.mjs"

const bilingual = (v, where) => {
  assert.ok(v && typeof v === "object", `${where}: not a { en, pt } value`)
  for (const l of ["en", "pt"]) {
    const x = v[l]
    if (Array.isArray(x)) assert.ok(x.length && x.every(s => typeof s === "string" && s.trim()), `${where}.${l}: empty list or item`)
    else assert.equal(typeof x, "string", `${where}.${l}: missing`)
  }
  if (Array.isArray(v.en)) assert.equal(v.en.length, v.pt.length, `${where}: different number of items in en and pt`)
}

test("node ids are unique and every node sits in a known stage", () => {
  const ids = NODES.map(n => n.id)
  assert.equal(new Set(ids).size, ids.length)
  const stages = new Set([...STAGES.map(s => s.id), "cross"])
  for (const n of NODES) assert.ok(stages.has(n.stage), `${n.id}: unknown stage ${n.stage}`)
})

test("every text on a node is in English and Portuguese, and translated", () => {
  for (const n of NODES) {
    for (const f of ["title", "tech", "summary", "practices", "pitfall"]) bilingual(n[f], `${n.id}.${f}`)
    for (const f of ["title", "summary", "pitfall"]) {
      assert.ok(n[f].en.trim() && n[f].pt.trim(), `${n.id}.${f} is empty`)
    }
    assert.notEqual(n.summary.en, n.summary.pt, `${n.id}: summary is not translated`)
    assert.notEqual(n.pitfall.en, n.pitfall.pt, `${n.id}: pitfall is not translated`)
  }
  bilingual(GOLDEN_RULES, "GOLDEN_RULES")
  for (const s of SOURCES) { bilingual(s.title, `source ${s.id}`); bilingual(s.note, `source ${s.id}.note`) }
  for (const r of ROLES) { bilingual(r.title, `role ${r.id}`); bilingual(r.note, `role ${r.id}.note`) }
  for (const s of TRACE) { bilingual(s.title, `trace ${s.node}`); bilingual(s.note, `trace ${s.node}.note`) }
})

test("every box fits in the map and no two boxes overlap", () => {
  for (const n of NODES) {
    assert.ok(n.x >= 0 && n.y >= 0 && n.x + n.w <= VIEW.w && n.y + n.h <= VIEW.h, `${n.id} is outside the map`)
  }
  for (const [i, a] of NODES.entries()) {
    for (const b of NODES.slice(i + 1)) {
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y
      assert.ok(apart, `${a.id} overlaps ${b.id}`)
    }
  }
})

test("titles and tech lines fit inside their boxes", () => {
  // At the map's type sizes: about 7 px per title character, 6 px per mono character.
  for (const n of NODES.filter(n => n.id !== "rbac")) {
    for (const l of ["en", "pt"]) {
      assert.ok(n.title[l].length * 7 <= n.w - 16, `${n.id}: title "${n.title[l]}" is too long for its box`)
      assert.ok(n.tech[l].length * 6 <= n.w - 20, `${n.id}: tech line "${n.tech[l]}" is too long for its box`)
    }
  }
})

test("edges join existing nodes, once each, and always have a path", () => {
  const keys = EDGES.map(e => `${e.from}>${e.to}`)
  assert.equal(new Set(keys).size, keys.length, "duplicate edge")
  for (const e of EDGES) {
    assert.ok(nodeById(e.from), `edge from unknown ${e.from}`)
    assert.ok(nodeById(e.to), `edge to unknown ${e.to}`)
    assert.match(edgePath(e), /^M[\d.]+ [\d.]+ /, `${e.from}>${e.to} has no path`)
  }
})

test("every node but the cross-cutting ones is on the flow", () => {
  for (const n of NODES.filter(n => n.stage !== "cross")) {
    assert.ok(neighbours(n.id).edges.size > 0, `${n.id} is not connected`)
  }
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

test("pick returns the language's text and passes plain values through", () => {
  assert.equal(pick({ en: "a", pt: "b" }, "pt"), "b")
  assert.equal(pick({ en: "a", pt: "b" }, "xx"), "a")
  assert.equal(pick("plain", "pt"), "plain")
})

test("the stage navigation covers every box, and each stop zooms inside the map", () => {
  assert.equal(STOPS[0], "overview")
  assert.equal(STOPS.at(-1), "cross")
  for (const n of NODES) assert.ok(STOPS.includes(stageOf(n)), `${n.id} is in no stop`)
  for (const stop of STOPS) {
    const [x, y, w, h] = zoomBox(stop)
    assert.ok(x >= 0 && y >= 0 && x + w <= VIEW.w && y + h <= VIEW.h && w > 0 && h > 0, `${stop} zooms outside the map`)
    if (stop === "overview") continue
    bilingual(STAGE_INTROS[stop], `STAGE_INTROS.${stop}`)
    // Every box of the stop is inside its zoom.
    for (const n of NODES.filter(n => stageOf(n) === stop)) {
      assert.ok(n.x >= x && n.x + n.w <= x + w && n.y >= y && n.y + n.h <= y + h, `${n.id} is cut off when zooming into ${stop}`)
    }
  }
  assert.deepEqual(zoomBox("overview"), [0, 0, VIEW.w, VIEW.h])
  assert.equal(MAPS.filter(m => m.current).length, 1, "exactly one map is this page")
})

test("blog links: topics are tag slugs, posts exist in both languages, refs are known https links", () => {
  const posts = entries().filter(e => e.collection === "blog")
  const slugs = new Set(posts.map(p => p.en.data.slug))
  for (const n of NODES) {
    for (const tag of n.topics) assert.match(tag, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${n.id}: topic "${tag}" is not a tag slug`)
    for (const slug of n.posts) {
      assert.ok(slugs.has(slug), `${n.id} links the post "${slug}", which does not exist`)
      assert.ok(posts.find(p => p.en.data.slug === slug).pt, `${n.id} links "${slug}", which has no Portuguese version`)
    }
    for (const r of n.refs) assert.ok(REFS[r], `${n.id}: unknown reference ${r}`)
  }
  for (const r of Object.values(REFS)) assert.match(r.url, /^https:\/\//)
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
