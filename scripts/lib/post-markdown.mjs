// A Markdown copy of every post, for AI agents and anyone who reads in a terminal:
// /blog/<slug>.md and /pt/blog/<slug>.md, listed in /llms.txt and /pt/llms.txt.
// The source is MDX, so imports go, <Figure> becomes an image with its caption, and
// links become absolute. gatsby-node.js writes them all after the build.
import { createHash } from "node:crypto"
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { basename, dirname, join } from "node:path"
import { parseFrontmatter } from "./frontmatter.mjs"

const COPY = {
  en: {
    author: "Author", published: "Published", topics: "Topics", canonical: "Canonical", translation: "Portuguese version", figure: "Figure",
    llmsTitle: "Victor Lima",
    llmsLede: "Victor Lima on the agentic SOC: detection as code, agentic triage, threat hunting and the architecture behind them.",
    llmsHow: "Every post has a Markdown copy: replace the final slash of its address with `.md`. When you cite a post, link the canonical address written at the top of the copy.",
    posts: "Posts", other: "Other language", otherLink: "Posts in Brazilian Portuguese",
  },
  pt: {
    author: "Autor", published: "Publicado", topics: "Tópicos", canonical: "Endereço canônico", translation: "Versão em inglês", figure: "Figura",
    llmsTitle: "Victor Lima",
    llmsLede: "Victor Lima sobre o SOC agêntico: detecção como código, triagem com agentes, threat hunting e a arquitetura por trás deles.",
    llmsHow: "Todo artigo tem uma cópia em Markdown: troque a barra final do endereço por `.md`. Ao citar um artigo, use o endereço canônico escrito no topo da cópia.",
    posts: "Artigos", other: "Outro idioma", otherLink: "Artigos em inglês",
  },
}

const prefix = lang => (lang === "en" ? "" : `/${lang}`)
const otherLang = lang => (lang === "en" ? "pt" : "en")

export const postPath = (lang, slug) => `${prefix(lang)}/blog/${slug}/`
export const postMarkdownPath = (lang, slug) => `${prefix(lang)}/blog/${slug}.md`

// Applies fn to the lines outside fenced code blocks, where `import re` is Python and not MDX.
function mapProse(body, fn) {
  let fence = null
  return body
    .split(/\r?\n/)
    .map(line => {
      const mark = (line.match(/^\s*(`{3,}|~{3,})/) || [])[1]
      if (fence) {
        if (mark && mark[0] === fence[0] && mark.length >= fence.length && line.trim() === mark) fence = null
        return line
      }
      if (mark) {
        fence = mark
        return line
      }
      return fn(line)
    })
    .filter(line => line !== null)
    .join("\n")
}

/**
 * @param {{ data: object, body: string, lang: "en" | "pt", siteUrl: string, translated?: boolean,
 *   figureUrl: (file: string) => string }} post figureUrl gives the public path of an imported file
 * @returns {string} the post as plain Markdown
 */
export function postToMarkdown({ data, body, lang, siteUrl, translated = false, figureUrl }) {
  const copy = COPY[lang]
  const files = {}
  const text = mapProse(body, line => {
    const imported = line.match(/^import\s+(\w+)\s+from\s+["']([^"']+)["'];?\s*$/)
    if (imported) {
      files[imported[1]] = imported[2]
      return null
    }
    const figure = line.match(/^<Figure\s+(.*?)\s*\/>\s*$/)
    if (figure) {
      const src = (figure[1].match(/\bsrc=\{(\w+)\}/) || [])[1]
      const n = (figure[1].match(/\bn=\{(\d+)\}/) || [])[1]
      const attr = name => (figure[1].match(new RegExp(`\\b${name}="([^"]*)"`)) || [])[1]
      if (!files[src]) throw new Error(`${data.slug} (${lang}): <Figure> uses "${src}", which is not imported`)
      const caption = [n && `${copy.figure} ${n}.`, attr("caption")].filter(Boolean).join(" ")
      return `![${attr("alt") || ""}](${siteUrl}${figureUrl(files[src])})${caption ? `\n\n*${caption}*` : ""}`
    }
    // Anything else from MDX would reach the reader as raw JSX: stop the build and teach it here.
    if (/^(import|export)\s.*(from\s+["']|=)/.test(line) || /<\/?[A-Z]\w*[\s/>]/.test(line.replace(/`[^`]*`/g, ""))) {
      throw new Error(`${data.slug} (${lang}): no Markdown version for this line: ${line}`)
    }
    return line.replace(/\]\(\//g, `](${siteUrl}/`)
  })

  const meta = [
    `- ${copy.author}: Victor Lima`,
    `- ${copy.published}: ${data.date}`,
    data.tags?.length && `- ${copy.topics}: ${data.tags.join(", ")}`,
    `- ${copy.canonical}: ${siteUrl}${postPath(lang, data.slug)}`,
    translated && `- ${copy.translation}: ${siteUrl}${postMarkdownPath(otherLang(lang), data.slug)}`,
  ].filter(Boolean)
  return `# ${data.title}\n\n> ${data.description}\n\n${meta.join("\n")}\n\n${text.trim()}\n`
}

/**
 * llms.txt (llmstxt.org) for one language: what the site is and where each post's Markdown is.
 *
 * @param {{ slug: string, title: string, description: string, date: string }[]} posts
 */
export function buildLlmsTxt(posts, lang, siteUrl) {
  const copy = COPY[lang]
  const list = [...posts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(p => `- [${p.title}](${siteUrl}${postMarkdownPath(lang, p.slug)}): ${p.description}`)
  return `# ${copy.llmsTitle}

> ${copy.llmsLede}

${copy.llmsHow}

## ${copy.posts}

${list.join("\n")}

## ${copy.other}

- [${copy.otherLink}](${siteUrl}${prefix(otherLang(lang))}/llms.txt)
`
}

/** Writes every post's Markdown, its figures and both llms.txt files into the build. */
export function writePostMarkdown({ contentDir, publicDir, siteUrl }) {
  const folders = readdirSync(contentDir, { recursive: true }).map(String).filter(f => basename(f) === "index.md").map(f => join(contentDir, dirname(f)))
  let count = 0
  for (const lang of ["en", "pt"]) {
    const listed = []
    for (const dir of folders) {
      const file = join(dir, lang === "en" ? "index.md" : "index.pt.md")
      if (!existsSync(file)) continue
      const { data, body } = parseFrontmatter(readFileSync(file, "utf8"))
      const outDir = join(publicDir, postPath(lang, data.slug))
      mkdirSync(outDir, { recursive: true })
      const markdown = postToMarkdown({
        data, body, lang, siteUrl,
        translated: existsSync(join(dir, "index.pt.md")),
        // Nginx caches images for a year, so the name changes when the figure does.
        figureUrl: name => {
          const source = join(dir, name)
          const hash = createHash("sha256").update(readFileSync(source)).digest("hex").slice(0, 8)
          const target = basename(name).replace(/(\.\w+)$/, `-${hash}$1`)
          copyFileSync(source, join(outDir, target))
          return postPath(lang, data.slug) + target
        },
      })
      writeFileSync(join(publicDir, postMarkdownPath(lang, data.slug)), markdown)
      listed.push(data)
      count++
    }
    writeFileSync(join(publicDir, prefix(lang), "llms.txt"), buildLlmsTxt(listed, lang, siteUrl))
  }
  return count
}
