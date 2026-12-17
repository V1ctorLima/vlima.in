// Reads every post, idea and project, in both languages, for the contract tests.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs"
import { join, dirname, relative, resolve } from "node:path"
import { parseFrontmatter } from "../../scripts/lib/frontmatter.mjs"

export const ROOT = resolve(import.meta.dirname, "..", "..")
export const COLLECTIONS = { blog: "content/blog", ideas: "content/ideas", projects: "content/projects" }

function walk(dir) {
  return readdirSync(dir).flatMap(name => {
    const p = join(dir, name)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
}

export const rel = p => relative(ROOT, p)

// [{ collection, dir, en: {file, data, body}, pt: {file, data, body} | null }]
export function entries() {
  const out = []
  for (const [collection, folder] of Object.entries(COLLECTIONS)) {
    const base = join(ROOT, folder)
    if (!existsSync(base)) continue
    for (const file of walk(base).filter(f => /\/index\.mdx?$/.test(f))) {
      const dir = dirname(file)
      const read = f => (existsSync(f) ? { file: f, ...parseFrontmatter(readFileSync(f, "utf8")) } : null)
      out.push({ collection, dir, en: read(file), pt: read(join(dir, "index.pt.md")) || read(join(dir, "index.pt.mdx")) })
    }
  }
  return out
}

export const files = (dir, test) => (existsSync(dir) ? walk(dir).filter(test) : [])
export const source = p => readFileSync(join(ROOT, p), "utf8")
