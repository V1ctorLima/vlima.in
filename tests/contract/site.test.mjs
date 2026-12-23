// Contract: the pieces of the site agree with each other. UI strings exist in
// both languages, every page and nav item has a Portuguese version, and the
// lists of statuses, areas and kinds are the same in the content check, the
// components and the strings.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readdirSync } from "node:fs"
import { join } from "node:path"
import { STRINGS } from "../../src/i18n.js"
import { ROOT, entries, files, source } from "../lib/content.mjs"

const list = (src, name) => {
  const m = src.match(new RegExp(`(?:export )?const ${name} = \\[([^\\]]*)\\]`))
  assert.ok(m, `no ${name} list found`)
  return JSON.parse(`[${m[1]}]`)
}
const sorted = a => [...a].sort()

test("UI strings: English and Portuguese have the same keys", () => {
  const en = Object.keys(STRINGS.en)
  const pt = Object.keys(STRINGS.pt)
  assert.deepEqual(en.filter(k => !pt.includes(k)), [], "keys missing in pt")
  assert.deepEqual(pt.filter(k => !en.includes(k)), [], "keys missing in en")
})

test("UI strings: same type and arguments in both languages, never empty", () => {
  for (const [key, v] of Object.entries(STRINGS.en)) {
    const p = STRINGS.pt[key]
    assert.equal(typeof p, typeof v, `${key}: string in one language, function in the other`)
    if (typeof v === "function") assert.equal(p.length, v.length, `${key}: different number of arguments`)
    else {
      assert.ok(v.trim(), `${key}: empty in en`)
      assert.ok(p.trim(), `${key}: empty in pt`)
    }
  }
})

test("UI strings: every key the code asks for exists", () => {
  const js = files(join(ROOT, "src"), f => f.endsWith(".js"))
  const used = new Set()
  for (const f of js) {
    const src = source(f.slice(ROOT.length + 1))
    for (const m of src.matchAll(/\bt\([^,()]+,\s*"([\w.]+)"/g)) used.add(m[1])
    for (const m of src.matchAll(/\bkey: "(\w+\.[\w.]+)"/g)) used.add(m[1])
  }
  assert.ok(used.size > 30, "found too few keys: has the t() call changed shape?")
  for (const key of used) assert.ok(key in STRINGS.en, `the code uses "${key}", which is not in src/i18n.js`)
})

test("statuses, areas and kinds: the check, the components and the strings agree", () => {
  const check = source("scripts/check-content.mjs")
  const ideaList = source("src/components/IdeaList.js")
  const projectList = source("src/components/ProjectList.js")
  const pairs = [
    ["idea status", list(check, "STATUSES"), list(ideaList, "STATUSES"), "ideas.status."],
    ["idea area", list(check, "AREAS"), list(ideaList, "AREAS"), "ideas.area."],
    ["project status", list(check, "PROJECT_STATUSES"), list(projectList, "PROJECT_STATUSES"), "projects.status."],
    ["project kind", list(check, "PROJECT_KINDS"), list(check, "PROJECT_KINDS"), "projects.kind."],
  ]
  for (const [name, inCheck, inComponent, prefix] of pairs) {
    assert.deepEqual(sorted(inComponent), sorted(inCheck), `${name}: component and content check differ`)
    for (const v of inCheck) {
      assert.ok(STRINGS.en[prefix + v], `${name} "${v}" has no English label`)
      assert.ok(STRINGS.pt[prefix + v], `${name} "${v}" has no Portuguese label`)
    }
  }
  // And the content only uses values from those lists.
  for (const e of entries()) {
    if (e.collection === "ideas") {
      assert.ok(list(check, "STATUSES").includes(e.en.data.status), `${e.dir}: unknown status`)
      assert.ok(list(check, "AREAS").includes(e.en.data.area), `${e.dir}: unknown area`)
    }
    if (e.collection === "projects") {
      assert.ok(list(check, "PROJECT_STATUSES").includes(e.en.data.status), `${e.dir}: unknown status`)
      assert.ok(list(check, "PROJECT_KINDS").includes(e.en.data.kind), `${e.dir}: unknown kind`)
    }
  }
})

test("every page in src/pages has a Portuguese version in gatsby-node.js", () => {
  const node = source("gatsby-node.js")
  const block = node.match(/Portuguese versions of the section pages[\s\S]*?for \(const \[p, file\] of (\[[\s\S]*?\]\])\) \{/)
  assert.ok(block, "could not find the list of Portuguese section pages")
  const pt = JSON.parse(block[1])
  const pages = readdirSync(join(ROOT, "src/pages")).filter(f => f.endsWith(".js")).map(f => f.replace(/\.js$/, ""))
  for (const page of pages.filter(p => p !== "404")) {
    assert.ok(pt.some(([, file]) => file === page), `src/pages/${page}.js has no /pt/ version`)
  }
  for (const [path, file] of pt) {
    assert.equal(path, file === "index" ? "/" : `/${file}/`, `${file} is mounted at ${path}`)
  }
})

test("every top navigation item is a page that exists in both languages", () => {
  const layout = source("src/components/Layout.js")
  const nav = [...layout.match(/const NAV = \[([\s\S]*?)\n\]/)[1].matchAll(/path: "([^"]+)"/g)].map(m => m[1])
  assert.deepEqual(nav, ["/", "/blog/", "/ideas/", "/projects/", "/about/"], "the agreed order is Home, Blog, Ideas, Projects, About")
  const pages = readdirSync(join(ROOT, "src/pages")).map(f => f.replace(/\.js$/, ""))
  for (const path of nav) {
    const page = path === "/" ? "index" : path.replaceAll("/", "")
    assert.ok(pages.includes(page), `nav links to ${path}, which has no page`)
  }
})

test("ideas are listed in lines, not cards", () => {
  // Agreed with Victor: one idea under the other, by area, with the description on the line.
  const page = source("src/pages/ideas.js")
  assert.match(page, /<IdeaRows ideas=\{group\.ideas\}/)
  assert.doesNotMatch(page, /<IdeaList/)
})

test("a project card with a demo on this site opens the demo, not the project page", () => {
  // Agreed with Victor: the maps' card goes straight to the map, with no page in between.
  const list = source("src/components/ProjectList.js")
  assert.match(list, /projectHref = \(fm, lang\) => localePath\(lang, fm\.demo \|\| `\/projects\/\$\{fm\.slug\}\/`\)/)
  assert.match(list, /<Link to=\{projectHref\(fm, lang\)\} className="project-feature__picture">/)
  assert.match(list, /<Link to=\{projectHref\(fm, lang\)\} className="button button--primary">/)
  assert.match(list, /<Link to=\{projectHref\(fm, lang\)\} className="idea-card__link">/)
  assert.match(list, /href: projectHref\(fm, lang\),/)
  assert.match(list, /\n\s+demo\n/, "the card's query does not read demo")
  const maps = entries().find(e => e.collection === "projects" && e.en.data.slug === "log-pipeline-map")
  assert.equal(maps.en.data.demo, "/log-pipeline/")
  assert.equal(maps.pt.data.demo, "/log-pipeline/")
})

test("every collection is sourced and gets its own pages", () => {
  const config = source("gatsby-config.mjs")
  const node = source("gatsby-node.js")
  for (const c of ["blog", "ideas", "projects"]) {
    assert.match(config, new RegExp(`content/${c}`), `gatsby-config does not read content/${c}`)
    assert.match(node, new RegExp(`collection: \\{ eq: "${c}" \\}`), `gatsby-node does not query ${c}`)
  }
})

test("the RSS feed carries English posts only", () => {
  const config = source("gatsby-config.mjs")
  assert.match(config, /collection: \{ eq: "blog" \}, lang: \{ eq: "en" \}/)
})

test("the atlas says which part is the sources' and which is a reading of ours", () => {
  // Which log would show a step is an opinion: the page must never present it as a fact from a source.
  assert.match(source("src/pages/supply-chain-atlas.js"), /atlas\.how\.signals/)
  for (const f of ["index.md", "index.pt.md"]) {
    assert.match(source(`content/projects/supply-chain-atlas/${f}`), /my own reading|leitura minha/)
  }
})
