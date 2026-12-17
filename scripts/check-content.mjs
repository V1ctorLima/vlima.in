#!/usr/bin/env node
// Validates every post under content/blog (and every idea under content/ideas)
// before it can be built or merged.
//
// Errors (fail CI): missing or malformed frontmatter, an invalid date, a bad or
// duplicate slug, tags that are not a non-empty list, an unknown illustration,
// a featuredImage that does not exist, or an English post that reads as Portuguese.
// Every post and idea is published in English and Portuguese: index.md needs an
// index.pt.md next to it with the same slug, and that translation is the only
// file allowed to be in Portuguese.
// Warnings (annotated, do not fail): placeholder descriptions, a folder date
// that differs from the frontmatter date.
//
// Usage: node scripts/check-content.mjs [content/blog]

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs"
import { join, relative, dirname, resolve } from "node:path"

const ROOT = resolve(process.argv[2] || "content/blog")
const IDEAS = resolve(process.argv[3] || join(dirname(ROOT), "ideas"))
const STATUSES = ["idea", "exploring", "building", "shipped"]
const AREAS = ["defense", "offense", "purple", "research"]
const ILLUSTRATIONS = ["network", "layers", "signal", "orbit", "grid", "funnel", "radar", "pipeline", "shield", "steps", "terminal"]
const REQUIRED = ["title", "date", "slug", "description", "tags"]
// Common Portuguese function words; English posts almost never use them.
const PT_WORDS = /\b(não|você|também|isso|então|porque|são|está|uma|para|pelo|pela|como|mais|quando)\b/giu

const errors = []
const warnings = []
const gh = Boolean(process.env.GITHUB_ACTIONS)
const report = (list, kind) => (file, msg) => {
  list.push(`${relative(process.cwd(), file)}: ${msg}`)
  if (gh) console.log(`::${kind} file=${relative(process.cwd(), file)}::${msg}`)
}
const error = report(errors, "error")
const warn = report(warnings, "warning")

function walk(dir) {
  return readdirSync(dir).flatMap(name => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return walk(p)
    return /^index(\.pt)?\.mdx?$/.test(name) ? [p] : []
  })
}

function unquote(v) {
  v = v.trim()
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1)
  }
  return v
}

// Small YAML subset: `key: value`, `key: "value"` and `key: [a, b]`.
// Nested keys (indented lines) are kept as raw text under their parent.
function parseFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!m) return null
  const data = {}
  let last = null
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue
    if (/^\s/.test(line) && last) {
      data[last] += "\n" + line
      continue
    }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/)
    if (!kv) return { __invalid: line }
    const [, key, raw] = kv
    last = key
    if (raw.startsWith("[")) {
      data[key] = raw.endsWith("]")
        ? raw.slice(1, -1).split(",").map(unquote).filter(Boolean)
        : { __invalid: raw }
    } else {
      data[key] = unquote(raw)
    }
  }
  return { data, body: src.slice(m[0].length) }
}

if (!existsSync(ROOT)) {
  console.error(`No content folder at ${ROOT}`)
  process.exit(1)
}

const files = [...walk(ROOT), ...(existsSync(IDEAS) ? walk(IDEAS) : [])]
const slugs = new Map()
const isPt = file => /\.pt\.mdx?$/.test(file)
const isIdea = file => file.startsWith(IDEAS + "/")

for (const file of files) {
  const parsed = parseFrontmatter(readFileSync(file, "utf8"))
  if (!parsed) {
    error(file, "missing frontmatter block (--- ... ---)")
    continue
  }
  if (parsed.__invalid) {
    error(file, `frontmatter line not understood: ${parsed.__invalid}`)
    continue
  }
  const { data, body } = parsed

  for (const key of REQUIRED) {
    const v = data[key]
    if (v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) {
      error(file, `frontmatter "${key}" is required`)
    }
  }

  if (data.date) {
    const ok = /^\d{4}-\d{2}-\d{2}$/.test(data.date) && !Number.isNaN(Date.parse(data.date))
    if (!ok) error(file, `date "${data.date}" must be YYYY-MM-DD`)
    const folder = isIdea(file) ? null : relative(ROOT, dirname(file)).match(/^(\d{4})\/(\d{2})\/(\d{2})-/)
    if (ok && folder && data.date !== `${folder[1]}-${folder[2]}-${folder[3]}`) {
      warn(file, `folder date ${folder[1]}-${folder[2]}-${folder[3]} differs from frontmatter date ${data.date}`)
    }
  }

  if (data.slug) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) {
      error(file, `slug "${data.slug}" must be lowercase kebab-case (a-z, 0-9, -)`)
    }
    // A slug is unique per collection and language; a translation reuses its original's slug.
    const key = `${isIdea(file) ? "idea" : "post"}:${isPt(file) ? "pt" : "en"}:${data.slug}`
    if (slugs.has(key)) {
      error(file, `slug "${data.slug}" is also used by ${relative(process.cwd(), slugs.get(key))}`)
    }
    slugs.set(key, file)
    if (!isPt(file) && !["index.pt.md", "index.pt.mdx"].some(n => existsSync(join(dirname(file), n)))) {
      error(file, "missing the Portuguese translation: add index.pt.md next to it, with the same slug (every post and idea is bilingual)")
    }
    if (isPt(file)) {
      const original = ["index.md", "index.mdx"].map(n => join(dirname(file), n)).find(existsSync)
      const originalSlug = original && parseFrontmatter(readFileSync(original, "utf8"))?.data?.slug
      if (!original) error(file, "a translation needs the English index.md next to it")
      else if (originalSlug !== data.slug) error(file, `slug "${data.slug}" must match the English original's slug "${originalSlug}"`)
    }
    if (!isIdea(file) && !isPt(file) && !existsSync(resolve("static", "og", `${data.slug}.png`))) {
      warn(file, `no social card at static/og/${data.slug}.png (run python3 scripts/make-social-cards.py); shares will use the default card`)
    }
  }

  if (data.tags !== undefined && !Array.isArray(data.tags)) {
    error(file, "tags must be a list, e.g. tags: [detection-as-code, engineering]")
  } else if (Array.isArray(data.tags)) {
    for (const t of data.tags) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t)) error(file, `tag "${t}" must be lowercase kebab-case`)
    }
  }

  if (data.illustration && !ILLUSTRATIONS.includes(data.illustration)) {
    error(file, `illustration "${data.illustration}" must be one of: ${ILLUSTRATIONS.join(", ")}`)
  }

  if (data.featuredImage && !existsSync(join(dirname(file), data.featuredImage))) {
    error(file, `featuredImage "${data.featuredImage}" not found next to the post`)
  }

  if (isIdea(file) && !STATUSES.includes(data.status)) {
    error(file, `status "${data.status ?? ""}" must be one of: ${STATUSES.join(", ")}`)
  }
  if (isIdea(file) && !AREAS.includes(data.area)) {
    error(file, `area "${data.area ?? ""}" must be one of: ${AREAS.join(", ")}`)
  }

  const desc = data.description || ""
  if (desc && (desc.length < 40 || /^(tbd|todo|wip)\b/i.test(desc) || /\.\.\.$|…$/.test(desc))) {
    warn(file, `description looks like a placeholder: "${desc}"`)
  }

  // Local images must ship with the post.
  const bodyNoCode = body.replace(/```[\s\S]*?```/g, "")
  const images = [
    ...[...bodyNoCode.matchAll(/!\[[^\]]*\]\(\s*([^)\s]+)/g)].map(m => m[1]),
    ...[...bodyNoCode.matchAll(/<img[^>]*\ssrc=["']([^"']+)["']/gi)].map(m => m[1]),
  ]
  for (const src of images) {
    if (/^(https?:|data:|\/)/.test(src)) continue
    if (!existsSync(join(dirname(file), decodeURIComponent(src)))) {
      warn(file, `image "${src}" is not in the post folder, so it shows as broken`)
    }
  }

  // The title comes from frontmatter; a "# " heading in the body repeats it or breaks the outline.
  for (const m of bodyNoCode.matchAll(/^# (.+)$/gm)) {
    warn(file, `body uses a level-1 heading "# ${m[1].trim()}"; start sections at "##"`)
  }

  // Content is written in English; Portuguese is allowed only in translations (index.pt.md).
  if (isPt(file)) continue
  const prose = body.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "")
  const pt = prose.match(PT_WORDS) || []
  const words = prose.split(/\s+/).filter(Boolean).length
  if (pt.length >= 8 && pt.length / Math.max(words, 1) > 0.02) {
    error(file, `reads as Portuguese (${pt.length} Portuguese words such as "${pt.slice(0, 3).join('", "')}"); write the English original in index.md and put the translation in index.pt.md`)
  }
  if (/[ãõç]/i.test(`${data.title || ""} ${desc}`)) {
    warn(file, "title or description has Portuguese characters (ã, õ, ç); the English original belongs in index.md, translations in index.pt.md")
  }
}

console.log(`Checked ${files.length} file(s): ${errors.length} error(s), ${warnings.length} warning(s).`)
if (!gh) {
  for (const w of warnings) console.log(`  warning  ${w}`)
  for (const e of errors) console.log(`  error    ${e}`)
}
if (files.length === 0) {
  console.error("No posts found: refusing to pass an empty blog.")
  process.exit(1)
}
process.exit(errors.length ? 1 : 0)
