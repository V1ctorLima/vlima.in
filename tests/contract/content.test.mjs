// Contract: a translation is the same entry in another language. Everything that
// is not prose (slug, date, tags, status, links between entries) must match, and
// the two files must have the same shape.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { entries, rel } from "../lib/content.mjs"

const all = entries()
const SHARED = {
  blog: ["slug", "date", "tags", "illustration", "featuredImage"],
  ideas: ["slug", "date", "updated", "status", "area", "order", "tags"],
  projects: ["slug", "date", "updated", "status", "kind", "repo", "repoPrivate", "highlight", "demo", "posts", "ideas", "order", "tags"],
}
const TRANSLATED = { blog: ["title", "description", "coverAlt"], ideas: ["title", "description"], projects: ["title", "description", "coverAlt"] }

test("there is content in every collection", () => {
  for (const c of ["blog", "ideas", "projects"]) {
    assert.ok(all.some(e => e.collection === c), `no entries in ${c}`)
  }
})

for (const e of all) {
  const name = rel(e.dir)

  test(`${name}: has a Portuguese translation`, () => {
    assert.ok(e.pt, `${name} has no index.pt.md`)
  })
  if (!e.pt) continue

  test(`${name}: translation shares the non-prose frontmatter`, () => {
    for (const key of SHARED[e.collection]) {
      assert.deepEqual(e.pt.data[key], e.en.data[key], `"${key}" differs between index.md and index.pt.md`)
    }
  })

  test(`${name}: translation translates its prose fields`, () => {
    for (const key of TRANSLATED[e.collection]) {
      assert.ok(e.pt.data[key], `index.pt.md has no ${key}`)
      assert.notEqual(e.pt.data[key], e.en.data[key], `${key} is the same in both languages: is it translated?`)
    }
  })

  test(`${name}: translation keeps the outline and the code`, () => {
    const outline = b => [...b.matchAll(/^(#{2,4}) /gm)].map(m => m[1])
    const fences = b => [...b.matchAll(/^```(\S*)/gm)].map(m => m[1])
    assert.deepEqual(outline(e.pt.body), outline(e.en.body), "different number or level of headings")
    assert.deepEqual(fences(e.pt.body), fences(e.en.body), "different code blocks")
  })

  test(`${name}: links stay in their own language`, () => {
    const internal = b => [...b.replace(/```[\s\S]*?```/g, "").matchAll(/\]\((\/[^)\s]*)\)|href="(\/[^"]*)"/g)].map(m => m[1] || m[2])
    const sections = /^\/(blog|ideas|projects|tags|about|privacy|log-pipeline)(\/|$)|^\/$/
    for (const href of internal(e.pt.body)) {
      assert.ok(!sections.test(href), `index.pt.md links to the English page ${href}; use /pt${href}`)
    }
    for (const href of internal(e.en.body)) {
      assert.ok(!href.startsWith("/pt/"), `index.md links to the Portuguese page ${href}`)
    }
  })

  test(`${name}: every figure exists in both languages`, () => {
    const svgs = readdirSync(e.dir).filter(f => /^(figure-.*|cover)\.svg$/.test(f) || /^(figure-.*|cover)\.pt\.svg$/.test(f))
    for (const f of svgs.filter(f => !f.endsWith(".pt.svg"))) {
      assert.ok(svgs.includes(f.replace(/\.svg$/, ".pt.svg")), `${f} has no Portuguese version`)
    }
    for (const f of svgs.filter(f => f.endsWith(".pt.svg"))) {
      assert.ok(svgs.includes(f.replace(/\.pt\.svg$/, ".svg")), `${f} has no English version`)
    }
    const imports = b => [...b.matchAll(/^import \w+ from "\.\/(figure-[^"]+\.svg)"/gm)].map(m => m[1])
    const en = imports(e.en.body)
    const pt = imports(e.pt.body)
    assert.ok(en.every(f => !f.endsWith(".pt.svg")), "index.md imports a Portuguese figure")
    assert.ok(pt.every(f => f.endsWith(".pt.svg")), "index.pt.md imports an English figure")
    assert.deepEqual(pt.map(f => f.replace(/\.pt\.svg$/, ".svg")), en, "the two files import different figures")
    for (const f of [...en, ...pt]) assert.ok(svgs.includes(f), `imports ${f}, which is not in the folder`)
  })
}

test("projects only link to posts and ideas that exist", () => {
  const slugs = c => new Set(all.filter(e => e.collection === c).map(e => e.en.data.slug))
  const known = { posts: slugs("blog"), ideas: slugs("ideas") }
  for (const p of all.filter(e => e.collection === "projects")) {
    for (const kind of ["posts", "ideas"]) {
      for (const slug of p.en.data[kind] || []) {
        assert.ok(known[kind].has(slug), `${rel(p.dir)} lists ${kind} "${slug}", which does not exist`)
      }
    }
  }
})

test("every project has an overview figure, in its own language", () => {
  for (const p of all.filter(e => e.collection === "projects")) {
    assert.equal(p.en.data.cover, "./cover.svg", `${rel(p.dir)}: index.md needs cover: "./cover.svg"`)
    assert.equal(p.pt?.data.cover, "./cover.pt.svg", `${rel(p.dir)}: index.pt.md needs cover: "./cover.pt.svg"`)
    for (const f of ["cover.svg", "cover.pt.svg"]) {
      const svg = readFileSync(join(p.dir, f), "utf8")
      assert.match(svg, /^<svg [^>]*role="img"[^>]*aria-label="[^"]{20,}"/, `${f} is not a figkit figure with a label`)
    }
  }
})

test("every post opens with a 3D cover and keeps its flat figures in the text", () => {
  // Agreed with Victor: the 3D scene is the highlight at the top, the diagrams and charts stay in the body.
  for (const p of all.filter(e => e.collection === "blog")) {
    assert.equal(p.en.data.cover, "./cover.svg", `${rel(p.dir)}: index.md needs cover: "./cover.svg"`)
    assert.equal(p.pt?.data.cover, "./cover.pt.svg", `${rel(p.dir)}: index.pt.md needs cover: "./cover.pt.svg"`)
    assert.equal(p.en.data.featuredImage, "./card.webp", `${rel(p.dir)}: the lists need the square crop, card.webp`)
    for (const [f, e] of [["cover.svg", p.en], ["cover.pt.svg", p.pt]]) {
      const label = readFileSync(join(p.dir, f), "utf8").match(/^<svg [^>]*role="img"[^>]*aria-label="([^"]+)"/)
      assert.equal(label?.[1], e.data.coverAlt, `${f} is out of date: run python3 scripts/figures3d/compose.py`)
    }
    assert.match(p.en.body, /<Figure src=/, `${rel(p.dir)} has no diagram or chart in the text`)
  }
})

test("projects come in three sizes: one large, two medium, the rest in the list", () => {
  // Agreed with Victor: the projects he prefers stand out, and the maps are the large one.
  const sized = size => all.filter(e => e.collection === "projects" && e.en.data.highlight === size)
  assert.deepEqual(sized("large").map(e => e.en.data.slug), ["log-pipeline-map"])
  assert.equal(sized("medium").length, 2, "two medium cards fill the row")
  for (const p of sized("large")) {
    for (const key of ["screenshotAlt", "demoLabel"]) {
      assert.ok(p.en.data[key] && p.pt.data[key], `${rel(p.dir)}: the large project needs ${key} in both languages`)
      assert.notEqual(p.en.data[key], p.pt.data[key], `${rel(p.dir)}: ${key} is not translated`)
    }
    assert.equal(p.en.data.screenshot, "./screenshot.webp")
    assert.equal(p.pt.data.screenshot, "./screenshot.pt.webp")
  }
})

test("a private repository is never linked", () => {
  for (const p of all.filter(e => e.collection === "projects")) {
    assert.ok(!(p.en.data.repoPrivate === "true" && p.en.data.repo), `${rel(p.dir)} links a private repository`)
  }
})

test("slugs are unique in each collection", () => {
  for (const c of ["blog", "ideas", "projects"]) {
    const list = all.filter(e => e.collection === c).map(e => e.en.data.slug)
    assert.equal(new Set(list).size, list.length, `duplicate slug in ${c}`)
  }
})

test("each entry folder holds only its own files", () => {
  for (const e of all) {
    for (const f of readdirSync(e.dir)) {
      assert.match(f, /^(index(\.pt)?\.mdx?|(figure-[\w-]+|cover)(\.pt)?\.svg|screenshot(\.pt)?\.webp|[\w-]+\.(png|jpe?g|webp|gif|svg))$/, `unexpected file ${join(rel(e.dir), f)}`)
    }
  }
})
