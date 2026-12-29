// Functional tests on the built site (public/): what a visitor and a search
// engine get. Run after `npm run build`: npm run test:site
// PUBLIC_DIR points at another build, e.g. one copied out of the Docker image.
import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { STRINGS } from "../../src/i18n.js"
import { ROOT, entries, files, rel } from "../lib/content.mjs"

const PUBLIC = resolve(process.env.PUBLIC_DIR || join(ROOT, "public"))
const SITE = "https://vlima.in"
const built = existsSync(join(PUBLIC, "index.html"))

test("the site was built", () => {
  assert.ok(built, `no build at ${PUBLIC}: run npm run build first, or set PUBLIC_DIR`)
})

// Every page a visitor can reach, without Gatsby's internal ones.
const pages = built
  ? files(PUBLIC, f => f.endsWith("/index.html") || f.endsWith("/404.html"))
      .map(f => f.slice(PUBLIC.length))
      .filter(p => !/^\/(dev-404-page|404)\//.test(p) && !/^\/page-data\//.test(p))
  : []
const html = p => readFileSync(join(PUBLIC, p), "utf8")
const urlOf = p => p.replace(/index\.html$/, "")
const fileOf = path => join(PUBLIC, path.replace(/^https:\/\/vlima\.in/, ""), path.endsWith(".html") ? "" : "index.html")
const isPt = p => p.startsWith("/pt/")
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i")) || [])[1]
const tags = (src, re) => [...src.matchAll(re)].map(m => m[0])
const decode = s => s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">")

test("there are pages in both languages", () => {
  assert.ok(pages.filter(isPt).length >= 20, "too few Portuguese pages")
  assert.ok(pages.filter(p => !isPt(p)).length >= 20, "too few English pages")
})

for (const page of pages) {
  const src = built ? html(page) : ""
  const lang = isPt(page) ? "pt" : "en"
  const head = src.split("</head>")[0]
  const isNotFound = page.endsWith("404.html")

  test(`${page}: html lang, title and description match the language`, () => {
    assert.match(src, new RegExp(`<html[^>]*\\slang="${lang === "pt" ? "pt-BR" : "en"}"`), "wrong <html lang>")
    const title = (head.match(/<title[^>]*>([^<]*)<\/title>/) || [])[1]
    assert.ok(title && title.trim(), "no <title>")
    const desc = tags(head, /<meta[^>]+name="description"[^>]*>/g)
    assert.equal(desc.length, 1, "needs exactly one meta description")
    assert.ok((attr(desc[0], "content") || "").length >= 30, "meta description is too short")
  })

  test(`${page}: no NUL bytes in the HTML`, () => {
    assert.ok(!src.includes("\u0000"), "the page has a NUL byte (a server-render chunk artefact)")
  })

  test(`${page}: one h1, and no broken values in the text`, () => {
    assert.equal((src.match(/<h1[\s>]/g) || []).length, 1, "a page needs exactly one <h1>")
    const text = src.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ")
    for (const bad of ["undefined", "[object Object]", "NaN", "Invalid Date"]) {
      assert.ok(!new RegExp(`(^|[\\s>])${bad.replace(/[[\]]/g, "\\$&")}([\\s<.,]|$)`).test(text), `page text shows "${bad}"`)
    }
    // A UI key that was never translated shows as its raw name, e.g. "projects.status.planned".
    const raw = Object.keys(STRINGS.en).filter(k => k.includes(".") && text.includes(` ${k} `))
    assert.deepEqual(raw, [], "raw string keys on the page")
  })

  if (!isNotFound) {
    test(`${page}: canonical points at itself`, () => {
      const canonical = tags(head, /<link[^>]+rel="canonical"[^>]*>/g)
      assert.equal(canonical.length, 1, "needs exactly one canonical link")
      assert.equal(attr(canonical[0], "href"), SITE + urlOf(page))
    })
  }

  test(`${page}: hreflang alternates exist and point back`, () => {
    const alternates = tags(head, /<link[^>]+rel="alternate"[^>]+hreflang[^>]*>/gi)
    for (const link of alternates) {
      const href = attr(link, "href")
      const hl = attr(link, "hreflang")
      assert.ok(["en", "pt-BR"].includes(hl), `unknown hreflang ${hl}`)
      assert.ok(existsSync(fileOf(href)), `hreflang ${hl} points to ${href}, which was not built`)
      if (href !== SITE + urlOf(page)) {
        const back = html(fileOf(href).slice(PUBLIC.length))
        assert.ok(back.includes(`href="${SITE + urlOf(page)}"`), `${href} does not point back to this page`)
      }
    }
  })

  test(`${page}: navigation stays in the page's language`, () => {
    const nav = (src.match(/<nav class="site-nav"[\s\S]*?<\/nav>/) || [])[0]
    assert.ok(nav, "no main navigation")
    const links = [...nav.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m => [m[1], decode(m[2].replace(/<[^>]+>/g, "").trim())])
    const want = ["home", "blog", "ideas", "projects", "about"].map(k => STRINGS[lang][`nav.${k}`])
    assert.deepEqual(links.map(([, label]) => label), want, "nav labels or order differ from the agreement")
    for (const [href] of links) {
      assert.equal(isPt(href), lang === "pt", `nav link ${href} is in the other language`)
      assert.ok(existsSync(fileOf(href)), `nav link ${href} was not built`)
    }
  })

  test(`${page}: the language switch leads to a page that exists`, () => {
    const sw = (src.match(/<span class="lang-switch"[\s\S]*?<\/span>\s*<\/span>|<span class="lang-switch"[\s\S]*?<\/a>/) || [])[0]
    assert.ok(sw, "no language switch")
    const href = (sw.match(/<a [^>]*href="([^"]+)"/) || [])[1]
    assert.ok(href, "the switch has no link to the other language")
    assert.equal(isPt(href), lang === "en", "the switch points to the same language")
    assert.ok(existsSync(fileOf(href)), `the switch points to ${href}, which was not built`)
  })
}

test("each post, idea and project page is built in both languages and linked as a pair", () => {
  const base = { blog: "blog", ideas: "ideas", projects: "projects" }
  for (const e of entries()) {
    const slug = e.en.data.slug
    const en = `/${base[e.collection]}/${slug}/`
    const pt = `/pt${en}`
    assert.ok(existsSync(fileOf(en)), `${rel(e.dir)}: ${en} not built`)
    assert.ok(existsSync(fileOf(pt)), `${rel(e.dir)}: ${pt} not built`)
    assert.ok(html(en + "index.html").includes(`hrefLang="pt-BR"`) || html(en + "index.html").includes(`hreflang="pt-BR"`), `${en} has no pt-BR alternate`)
  }
})

test("project pages link the posts and ideas they list, and those link back", () => {
  for (const p of entries().filter(e => e.collection === "projects")) {
    for (const lang of ["en", "pt"]) {
      const prefix = lang === "pt" ? "/pt" : ""
      const page = `${prefix}/projects/${p.en.data.slug}/`
      const src = html(page + "index.html")
      for (const [kind, folder] of [["posts", "blog"], ["ideas", "ideas"]]) {
        for (const slug of p.en.data[kind] || []) {
          const target = `${prefix}/${folder}/${slug}/`
          assert.ok(src.includes(`href="${target}"`), `${page} does not link ${target}`)
          assert.ok(html(target + "index.html").includes(`href="${page}"`), `${target} does not link back to ${page}`)
        }
      }
      if (p.en.data.repoPrivate === "true") {
        assert.ok(!/href="https:\/\/github\.com\/[^"]*supply-chain/i.test(src), `${page} links a private repository`)
        assert.ok(src.includes(STRINGS[lang]["projects.repoPrivate"]), `${page} does not say the repository opens later`)
      }
    }
  }
})

test("the home page shows its focus in three 8-bit scenes", () => {
  for (const prefix of ["", "/pt"]) {
    assert.equal(tags(html(`${prefix}/index.html`), /<svg class="pixel-scene"/g).length, 3)
  }
})

test("every post opens with its 3D cover, in the page's language", () => {
  for (const p of entries().filter(e => e.collection === "blog")) {
    for (const [prefix, e] of [["", p.en], ["/pt", p.pt]]) {
      const src = html(`${prefix}/blog/${p.en.data.slug}/index.html`)
      const img = (src.match(/<figure class="post__cover">\s*<img [^>]*>/) || [])[0]
      assert.ok(img, `${prefix}/blog/${p.en.data.slug}/ has no cover`)
      assert.ok(img.includes(`alt="${e.data.coverAlt}"`), `${prefix}/blog/${p.en.data.slug}/ has the wrong cover text`)
    }
  }
})

test("every project shows its overview figure, in the page's language, on its page and on its medium card", () => {
  for (const p of entries().filter(e => e.collection === "projects")) {
    for (const prefix of ["", "/pt"]) {
      const src = html(`${prefix}/projects/${p.en.data.slug}/index.html`)
      const fig = (src.match(/<figure class="project__cover">\s*<a [^>]*>\s*<img [^>]*>/) || [])[0]
      assert.ok(fig, `${prefix}/projects/${p.en.data.slug}/ has no cover figure`)
      const img = attr(fig.slice(fig.indexOf("<img")), "src")
      assert.ok(existsSync(join(PUBLIC, img)), `cover ${img} was not built`)
      assert.equal(/\/cover\.pt(-[^/]*)?\.svg$/.test(img), prefix === "/pt", `${prefix || "/"} page shows the other language's cover (${img})`)
      assert.ok((attr(fig.slice(fig.indexOf("<img")), "alt") || "").length >= 20, "the cover needs alt text")
      if (p.en.data.highlight !== "medium") continue
      const index = html(`${prefix}/projects/index.html`)
      assert.ok(index.includes(`src="${img}"`), `${prefix}/projects/ card for ${p.en.data.slug} has no cover`)
    }
  }
})

test("the projects index has one large project with its screenshot, medium cards and lines", () => {
  const projects = entries().filter(e => e.collection === "projects")
  const count = size => projects.filter(p => p.en.data.highlight === size).length
  for (const [lang, prefix] of [["en", ""], ["pt", "/pt"]]) {
    const src = html(`${prefix}/projects/index.html`)
    assert.equal(tags(src, /<article class="project-feature">/g).length, 1)
    assert.equal(tags(src, /<li class="idea-card">/g).length, count("medium"))
    assert.equal(tags(src, /class="entry-row entry-row--slim"/g).length, count(undefined))
    const large = projects.find(p => p.en.data.highlight === "large")
    const img = (src.match(/class="project-feature__picture"[^>]*>\s*(<img [^>]*>)/) || [])[1]
    assert.ok(img, `${prefix}/projects/ has no large picture`)
    assert.ok(existsSync(join(PUBLIC, attr(img, "src"))), "the screenshot was not built")
    assert.equal(/\/screenshot\.pt(-[^/]*)?\.webp$/.test(attr(img, "src")), lang === "pt", "the screenshot is in the other language")
    assert.equal(decode(attr(img, "alt")), large[lang].data.screenshotAlt)
    assert.ok(src.includes(`href="${prefix}/projects/${large.en.data.slug}/"`), "the large project does not link its page")
  }
})

test("the ideas index lists every idea on a line, with its description", () => {
  const ideas = entries().filter(e => e.collection === "ideas")
  for (const [lang, prefix] of [["en", ""], ["pt", "/pt"]]) {
    const src = html(`${prefix}/ideas/index.html`)
    const rows = tags(src, /<a class="entry-row" [\s\S]*?<\/a>/g)
    assert.equal(rows.length, ideas.length)
    for (const i of ideas) {
      const row = rows.find(r => r.includes(`href="${prefix}/ideas/${i.en.data.slug}/"`))
      assert.ok(row, `${prefix}/ideas/ does not list ${i.en.data.slug}`)
      assert.ok(decode(row).includes(i[lang].data.description), `${i.en.data.slug} has no description on its line`)
    }
  }
})

test("the projects index lists every project in both languages", () => {
  const projects = entries().filter(e => e.collection === "projects")
  for (const prefix of ["", "/pt"]) {
    const src = html(`${prefix}/projects/index.html`)
    // A project with a demo on this site opens it straight from its card; the others open their page.
    for (const p of projects) {
      const target = p.en.data.demo ? `${prefix}${p.en.data.demo}` : `${prefix}/projects/${p.en.data.slug}/`
      assert.ok(src.includes(`href="${target}"`), `${prefix}/projects/ card for ${p.en.data.slug} does not link ${target}`)
    }
  }
})

test("Portuguese pages carry no English interface text", () => {
  // Interface strings that differ between the languages must not leak into /pt/.
  const leaks = Object.entries(STRINGS.en)
    .filter(([k, v]) => typeof v === "string" && v.length > 14 && v !== STRINGS.pt[k] && !/^[A-Z][a-z]+$/.test(v))
    .map(([, v]) => v)
  for (const page of pages.filter(isPt)) {
    const chrome = html(page).replace(/<article[\s\S]*<\/article>/, "")
    for (const s of leaks) assert.ok(!chrome.includes(`>${s}<`), `${page} shows the English "${s}"`)
  }
})

test("the RSS feed has English posts only, each one built", () => {
  const rss = readFileSync(join(PUBLIC, "rss.xml"), "utf8")
  const links = [...rss.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map(m => m[1])
  const posts = entries().filter(e => e.collection === "blog")
  assert.equal(links.length, posts.length, "one item per English post")
  for (const link of links) {
    assert.ok(link.startsWith(`${SITE}/blog/`), `${link} is not an English post`)
    assert.ok(existsSync(fileOf(link)), `${link} was not built`)
  }
})

test("every post has a Markdown copy in its language, linked from its page and listed in llms.txt", () => {
  for (const e of entries().filter(x => x.collection === "blog")) {
    for (const lang of ["en", "pt"]) {
      const base = `${lang === "pt" ? "/pt" : ""}/blog/${e.en.data.slug}`
      const md = readFileSync(join(PUBLIC, `${base}.md`), "utf8")
      assert.ok(md.startsWith(`# ${e[lang].data.title}\n`), `${base}.md does not open with its title`)
      assert.ok(md.includes(`${SITE}${base}/\n`), `${base}.md does not name its canonical page`)
      assert.doesNotMatch(md, /^<Figure|^import \w+ from "\.|\]\(\//m, `${base}.md has MDX or relative links left`)
      for (const [, src] of md.matchAll(/!\[[^\]]*\]\(https:\/\/vlima\.in([^)]+)\)/g)) assert.ok(existsSync(join(PUBLIC, src)), `${base}.md shows ${src}, which was not built`)
      const page = html(`${base}/index.html`)
      const link = tags(page.split("</head>")[0], /<link[^>]+type="text\/markdown"[^>]*>/g)
      assert.deepEqual(link.map(l => attr(l, "href")), [`${SITE}${base}.md`])
      assert.ok(page.includes(`<a href="${base}.md"`), `${base}/ has no visible link to its Markdown copy`)
      const llms = readFileSync(join(PUBLIC, lang === "pt" ? "pt/llms.txt" : "llms.txt"), "utf8")
      assert.ok(llms.includes(`(${SITE}${base}.md)`), `llms.txt (${lang}) does not list ${base}.md`)
    }
  }
})

test("the About timeline dates every step, in both languages, ending now", () => {
  for (const [prefix, now] of [["", "Now"], ["/pt", "Agora"]]) {
    const src = html(`${prefix}/about/index.html`)
    const path = (src.match(/<ol class="about-path">([\s\S]*?)<\/ol>/) || [])[1] || ""
    const steps = [...path.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(m => m[1])
    assert.ok(steps.length >= 4, `${prefix}/about/ has too few timeline steps`)
    for (const step of steps) assert.match(step, /class="about-path__when">[^<]+</, `${prefix}/about/ has a step without a period`)
    assert.ok(steps.at(-1).includes(`>${now}<`), `${prefix}/about/ timeline does not end at "${now}"`)
  }
})

test("projects with a demo link it, in the page's language, and the demo was built", () => {
  for (const p of entries().filter(e => e.collection === "projects" && e.en.data.demo)) {
    for (const prefix of ["", "/pt"]) {
      const target = `${prefix}${p.en.data.demo}`
      const src = html(`${prefix}/projects/${p.en.data.slug}/index.html`)
      assert.ok(src.includes(`class="project-demo" href="${target}"`), `${prefix}/projects/${p.en.data.slug}/ does not link its demo ${target}`)
      assert.ok(existsSync(fileOf(target)), `demo ${target} was not built`)
    }
  }
})

test("the log pipeline map renders the map and the whole cheat sheet of every map, in both languages", async () => {
  const { NODES, TRACE, pick } = await import("../../src/data/log-pipeline.js")
  const { AWESOME, MAP_LIST, MATURITY } = await import("../../src/data/process-maps.js")
  const { DAC_REPOS, TOOLS } = await import("../../src/data/tools.js")
  const all = MAP_LIST.flatMap(m => m.NODES)
  for (const [prefix, lang] of [["", "en"], ["/pt", "pt"]]) {
    const src = html(`${prefix}/log-pipeline/index.html`)
    assert.match(src, /<svg class="pl-map"/, `${prefix}/log-pipeline/ has no map`)
    // The page opens on the ingestion map; the detection map is drawn when you zoom into it.
    const boxes = [...src.matchAll(/data-node="([\w-]+)"/g)].map(m => m[1])
    assert.deepEqual(boxes, NODES.map(n => n.id), `${prefix}/log-pipeline/ map does not draw every box`)
    assert.match(src, /data-node="next-detection" data-opens="detection"/, `${prefix}/log-pipeline/ has no way into the detection map`)
    // The queue and the stream each have a door into the map of their inside.
    assert.match(src, /data-node="msg-queue" data-opens="queue"/, `${prefix}/log-pipeline/ has no door into the queue`)
    assert.match(src, /data-node="msg-stream" data-opens="stream"/, `${prefix}/log-pipeline/ has no door into the stream`)
    // The hand-off to triage opens the triage map, which leads on to response.
    assert.match(src, /data-node="next-triage" data-opens="triage"/, `${prefix}/log-pipeline/ has no way into the triage map`)
    // Cards: a kicker with the stage and the lead tool's logo; and the story bar under the map.
    assert.match(src, /class="pl-node__kicker"/, `${prefix}/log-pipeline/ cards have no kicker`)
    assert.match(src, /class="pl-node__logo"/, `${prefix}/log-pipeline/ cards have no logo`)
    assert.match(src, /class="pl-story"/, `${prefix}/log-pipeline/ has no story bar`)
    assert.match(src, /class="pl-mapbar"/, `${prefix}/log-pipeline/ has no map bar`)
    const text = decode(src.replace(/<[^>]+>/g, " "))
    const card = id => {
      const start = src.indexOf(`id="sheet-${id}"`)
      const end = src.indexOf('class="pl-sheet__card"', start + 1)
      return start < 0 ? "" : src.slice(start, end < 0 ? undefined : end)
    }
    for (const n of all) {
      assert.ok(src.includes(`id="sheet-${n.id}"`), `${prefix}/log-pipeline/ cheat sheet misses ${n.id}`)
      assert.ok(text.includes(pick(n.title, lang)), `${prefix}/log-pipeline/ does not show "${pick(n.title, lang)}"`)
      assert.ok(text.includes(pick(n.pitfall, lang)), `${prefix}/log-pipeline/ misses the pitfall of ${n.id}`)
      if (n.why) assert.ok(text.includes(pick(n.why, lang)), `${prefix}/log-pipeline/ does not say why for ${n.id}`)
      // Each card names its tools with their links, and links the posts it names in the page's language.
      for (const id of n.tools) assert.ok(card(n.id).includes(`href="${TOOLS[id].url.replace(/&/g, "&amp;")}"`), `${prefix}/log-pipeline/ ${n.id} does not link the tool ${id}`)
      for (const slug of n.posts) assert.ok(card(n.id).includes(`href="${prefix}/blog/${slug}/"`), `${prefix}/log-pipeline/ ${n.id} does not link ${slug}`)
    }
    assert.ok(text.includes(STRINGS[lang]["pipeline.trace.title"]), `${prefix}/log-pipeline/ has no event trace`)
    assert.ok(TRACE.length > 0)
    for (const r of DAC_REPOS) assert.ok(src.includes(`href="${r.url}"`), `${prefix}/log-pipeline/ does not link the repository ${r.repo}`)
    for (const m of [...MATURITY, ...AWESOME]) assert.ok(src.includes(`href="${m.url}"`), `${prefix}/log-pipeline/ does not link ${m.url}`)
    // Every map has its part of the cheat sheet, triage and response included.
    for (const m of MAP_LIST) assert.ok(src.includes(`id="sheet-map-${m.id}"`), `${prefix}/log-pipeline/ cheat sheet has no part for ${m.id}`)
    for (const id of ["pl-target-title", "pl-dac-title", "pl-refs-title", "pl-awesome-title"]) {
      assert.ok(src.includes(`id="${id}"`), `${prefix}/log-pipeline/ has no section ${id}`)
    }
    assert.ok(src.includes(`href="${prefix}/projects/log-pipeline-map/"`), `${prefix}/log-pipeline/ does not link its project`)
  }
})

test("sitemap.xml lists every page, and robots.txt points to it", () => {
  const listed = [...readFileSync(join(PUBLIC, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  const expected = pages.filter(p => !p.endsWith("404.html")).map(p => SITE + urlOf(p))
  assert.deepEqual([...listed].sort(), [...expected].sort())
  assert.match(readFileSync(join(PUBLIC, "robots.txt"), "utf8"), /^Sitemap: https:\/\/vlima\.in\/sitemap\.xml$/m)
})

test("the supply chain atlas renders the walk, the log picker and every attack in text, in both languages", async () => {
  const { SOURCES } = await import("../../src/data/atlas.js")
  const { incidents } = JSON.parse(readFileSync(join(ROOT, "src/data/atlas.json"), "utf8"))
  for (const [prefix, lang] of [["", "en"], ["/pt", "pt"]]) {
    const page = `${prefix}/supply-chain-atlas/`
    const src = html(`${page}index.html`)
    assert.equal(tags(src, /<input [^>]*type="checkbox"/g).length, SOURCES.length, `${page} does not offer every log`)
    assert.deepEqual([...src.matchAll(/data-attack="([^"]+)"/g)].map(m => m[1]), incidents.map(i => i.id), `${page} does not list every attack`)
    assert.match(src, /class="at-step is-current/, `${page} opens with no step`)
    for (const i of incidents) {
      const block = src.split(`id="text-${i.id}"`)[1]?.split("</details>")[0]
      assert.ok(block, `${page} has no text for ${i.id}`)
      assert.equal(tags(block, /<li>/g).length, i.steps.length, `${page} text of ${i.id} misses steps`)
      for (const url of i.sources) assert.ok(block.includes(`href="${url}"`), `${page} ${i.id} does not link ${url}`)
    }
    assert.ok(src.includes(`href="${prefix}/projects/supply-chain-atlas/"`), `${page} does not link its project`)
    assert.ok(!/github\.com\/v1ctorlima\/supply-chain-atlas/i.test(src), `${page} links a private repository`)
    const card = `/og/supply-chain-atlas${lang === "pt" ? ".pt" : ""}.png`
    assert.ok(src.includes(`${SITE}${card}`) && existsSync(join(PUBLIC, card)), `${page} has no social card of its own`)
  }
})
