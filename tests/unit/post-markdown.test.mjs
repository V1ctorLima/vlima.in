import { test } from "node:test"
import assert from "node:assert/strict"
import { buildLlmsTxt, postToMarkdown } from "../../scripts/lib/post-markdown.mjs"

const SITE = "https://vlima.in"
const data = { title: "A title", description: "What it is.", date: "2026-01-02", slug: "a-post", tags: ["soc", "agents"] }
const convert = (body, extra = {}) =>
  postToMarkdown({ data, body, lang: "en", siteUrl: SITE, figureUrl: f => `/blog/a-post/${f.replace("./", "")}`, ...extra })

test("post Markdown: opens with the title, description, facts and canonical address", () => {
  const md = convert("Hello.", { translated: true })
  assert.ok(md.startsWith("# A title\n\n> What it is.\n\n- Author: Victor Lima\n- Published: 2026-01-02\n- Topics: soc, agents\n"))
  assert.match(md, /^- Canonical: https:\/\/vlima\.in\/blog\/a-post\/$/m)
  assert.match(md, /^- Portuguese version: https:\/\/vlima\.in\/pt\/blog\/a-post\.md$/m)
  assert.ok(md.endsWith("\n\nHello.\n"))
})

test("post Markdown: a figure becomes an image with its caption, and its import goes", () => {
  const md = convert('import map from "./map.svg"\n\n<Figure src={map} n={2} alt="A > B" caption="The map." />')
  assert.ok(md.endsWith("![A > B](https://vlima.in/blog/a-post/map.svg)\n\n*Figure 2. The map.*\n"))
  assert.ok(!md.includes("import map"))
})

test("post Markdown: code blocks are left as they are", () => {
  const code = '```python title="x.py"\nimport re\nfrom a import B\nx = "<Figure />"  # [a](/b)\n\n\ny = 1\n```'
  assert.ok(convert(code).includes(code))
})

test("post Markdown: site links become absolute, others stay", () => {
  const md = convert("[a](/blog/b/) and [c](https://example.com/) and `<user>`")
  assert.ok(md.includes("[a](https://vlima.in/blog/b/) and [c](https://example.com/) and `<user>`"))
})

test("post Markdown: a component it does not know stops the build", () => {
  assert.throws(() => convert('<Chart data={x} />'), /no Markdown version/)
  assert.throws(() => convert('<Figure src={gone} alt="x" />'), /not imported/)
})

test("llms.txt: newest post first, linking the Markdown and the other language", () => {
  const txt = buildLlmsTxt([{ ...data, slug: "old", date: "2025-01-01" }, data], "pt", SITE)
  assert.ok(txt.indexOf("/pt/blog/a-post.md") < txt.indexOf("/pt/blog/old.md"))
  assert.match(txt, /\(https:\/\/vlima\.in\/llms\.txt\)/)
})
