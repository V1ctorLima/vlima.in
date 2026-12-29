#!/usr/bin/env node
// Checks a finished Gatsby build (public/) before it can be deployed.
//
// - Every key page and every post from content/blog was built.
// - Every internal link and asset (href, src, srcset) points at a file that exists.
// - No page links to localhost or carries "undefined"/"null" in a URL.
//
// Usage: node scripts/check-build.mjs [public] [content/blog]

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs"
import { join, relative, resolve } from "node:path"

const PUBLIC = resolve(process.argv[2] || "public")
const CONTENT = resolve(process.argv[3] || "content/blog")
const IDEAS = resolve(process.argv[4] || join(CONTENT, "..", "ideas"))
const PROJECTS = resolve(process.argv[5] || join(CONTENT, "..", "projects"))
const REQUIRED = [
  "index.html", "404.html", "blog/index.html", "tags/index.html", "about/index.html", "ideas/index.html", "projects/index.html", "privacy/index.html",
  "pt/index.html", "pt/blog/index.html", "pt/about/index.html", "pt/ideas/index.html", "pt/projects/index.html", "pt/tags/index.html", "pt/privacy/index.html", "supply-chain-atlas/index.html", "pt/supply-chain-atlas/index.html",
  "rss.xml", "llms.txt", "pt/llms.txt", "sitemap.xml", "robots.txt", "version.txt", "favicon.ico", "favicon.svg", "apple-touch-icon.png",
]

const errors = []
const gh = Boolean(process.env.GITHUB_ACTIONS)
const fail = msg => {
  errors.push(msg)
  if (gh) console.log(`::error::${msg}`)
}

function walk(dir, filter) {
  return readdirSync(dir).flatMap(name => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return walk(p, filter)
    return filter(name) ? [p] : []
  })
}

if (!existsSync(PUBLIC)) {
  console.error(`No build at ${PUBLIC}: run npm run build first.`)
  process.exit(1)
}

// 1. Key pages and one page per post.
for (const page of REQUIRED) {
  if (!existsSync(join(PUBLIC, page))) fail(`missing ${page}`)
}
// Every post, idea and project, and every translation (index.pt.md) under /pt/.
const entries = [
  ...(existsSync(CONTENT) ? walk(CONTENT, n => /^index(\.pt)?\.mdx?$/.test(n)).map(f => [f, "blog"]) : []),
  ...(existsSync(IDEAS) ? walk(IDEAS, n => /^index(\.pt)?\.mdx?$/.test(n)).map(f => [f, "ideas"]) : []),
  ...(existsSync(PROJECTS) ? walk(PROJECTS, n => /^index(\.pt)?\.mdx?$/.test(n)).map(f => [f, "projects"]) : []),
]
const posts = entries.filter(([, kind]) => kind === "blog")
for (const [file, kind] of entries) {
  const slug = (readFileSync(file, "utf8").match(/^slug:\s*["']?([^"'\n]+)["']?\s*$/m) || [])[1]
  const base = /\.pt\.mdx?$/.test(file) ? join("pt", kind) : kind
  if (slug && !existsSync(join(PUBLIC, base, slug, "index.html"))) {
    fail(`${relative(process.cwd(), file)} has no page at /${base}/${slug}/`)
  }
  if (slug && kind === "blog" && !existsSync(join(PUBLIC, base, `${slug}.md`))) {
    fail(`${relative(process.cwd(), file)} has no Markdown copy at /${base}/${slug}.md`)
  }
}

// Every English page has a Portuguese twin under /pt/ (the site is bilingual).
for (const page of walk(PUBLIC, n => n === "index.html")) {
  const rel = relative(PUBLIC, page)
  if (rel.startsWith("pt/") || rel.startsWith("404/") || rel === "pt/index.html") continue
  if (!existsSync(join(PUBLIC, "pt", rel))) fail(`/${rel.replace(/index\.html$/, "")} has no Portuguese version at /pt/${rel.replace(/index\.html$/, "")}`)
}

// 2. Internal links and assets.
const resolves = url => {
  let path = decodeURIComponent(url.split(/[?#]/)[0])
  if (!path || path === "/") return existsSync(join(PUBLIC, "index.html"))
  const target = join(PUBLIC, path)
  if (!target.startsWith(PUBLIC)) return false
  return (
    (existsSync(target) && statSync(target).isFile()) ||
    existsSync(join(target, "index.html")) ||
    existsSync(`${target}.html`)
  )
}

const pages = walk(PUBLIC, n => n.endsWith(".html"))
const ATTR = /\s(href|src|srcset|poster)=("([^"]*)"|'([^']*)')/g
let checked = 0
const broken = new Map()

for (const page of pages) {
  const html = readFileSync(page, "utf8")
  const where = "/" + relative(PUBLIC, page)
  if (/(href|src)=["']https?:\/\/(localhost|127\.0\.0\.1)/.test(html)) fail(`${where} links to localhost`)
  for (const m of html.matchAll(ATTR)) {
    const value = m[3] ?? m[4]
    const urls = m[1] === "srcset" ? value.split(",").map(s => s.trim().split(/\s+/)[0]) : [value]
    for (const url of urls) {
      if (/\b(undefined|null)\b/.test(url) && !/^https?:/.test(url)) fail(`${where} has a broken URL: ${url}`)
      if (!url.startsWith("/") || url.startsWith("//")) continue
      checked++
      if (!resolves(url)) {
        if (!broken.has(url)) broken.set(url, new Set())
        broken.get(url).add(where)
      }
    }
  }
}
for (const [url, from] of broken) {
  const list = [...from]
  fail(`broken internal link ${url} (on ${list.slice(0, 3).join(", ")}${list.length > 3 ? ` and ${list.length - 3} more` : ""})`)
}

console.log(`Checked ${pages.length} page(s), ${posts.length} post(s) and ${checked} internal link(s): ${errors.length} problem(s).`)
if (!gh) for (const e of errors) console.log(`  error  ${e}`)
process.exit(errors.length ? 1 : 0)
