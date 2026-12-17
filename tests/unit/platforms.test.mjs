// Unit tests for the Markdown helpers: link platforms, numeric cells, code fences.
import { test } from "node:test"
import assert from "node:assert/strict"
import { platformOf, isExternal, isOwnSite, isNumeric, parseFence } from "../../src/utils/platforms.js"

test("platformOf recognises the platforms links point to", () => {
  const cases = {
    "https://github.com/V1ctorLima/vlima.in": "github",
    "https://gist.github.com/x/1": "github",
    "https://someone.github.io/page": "github",
    "https://gitlab.com/x/y": "gitlab",
    "https://hackerone.com/v1ctorlima": "hackerone",
    "https://www.linkedin.com/in/someone": "linkedin",
    "https://youtu.be/abc": "youtube",
    "https://twitter.com/x": "x",
    "https://en.wikipedia.org/wiki/MinHash": "wikipedia",
    "https://arxiv.org/abs/1234.5678": "paper",
    "https://attack.mitre.org/techniques/T1195/": "mitre",
    "https://www.npmjs.com/package/gatsby": "package",
    "https://pypi.org/project/datasketch/": "package",
    "https://docs.github.com/en": "github", // GitHub wins over the generic docs rule: first match
    "https://learn.microsoft.com/x": "docs",
  }
  for (const [href, key] of Object.entries(cases)) assert.equal(platformOf(href)?.key, key, href)
})

test("platformOf returns null for unknown hosts and bad input", () => {
  assert.equal(platformOf("https://example.com/"), null)
  assert.equal(platformOf("not a url"), null)
  assert.equal(platformOf(""), null)
  // Look-alike hosts are not the platform.
  assert.equal(platformOf("https://github.com.evil.example/"), null)
  assert.equal(platformOf("https://notgithub.com/"), null)
})

test("isExternal is true only for other sites", () => {
  assert.equal(isExternal("https://github.com/"), true)
  assert.equal(isExternal("http://example.com"), true)
  assert.equal(isExternal("/blog/"), false)
  assert.equal(isExternal("#top"), false)
  assert.equal(isExternal("mailto:someone@example.com"), false)
  assert.equal(isExternal("https://vlima.in/about/"), false)
  assert.equal(isExternal("https://www.vlima.in"), false)
  assert.equal(isOwnSite("https://vlima.in.example.com/"), false)
  assert.equal(isExternal(undefined), false)
})

test("isNumeric picks the cells that should align right", () => {
  for (const v of ["12", "0.92", "3,000", "3.000", "41%", "~2 s", "+18 ms", "5x", "−3", "$40", " 7 "]) {
    assert.equal(isNumeric(v), true, v)
  }
  for (const v of ["Sigma", "v1.2 beta", "T1195", "", "n/a", "2 rules"]) {
    assert.equal(isNumeric(v), false, v)
  }
})

test("parseFence reads language, title and highlighted lines", () => {
  const f = parseFence("language-python", 'title="build.py" {2,4-6}')
  assert.equal(f.language, "python")
  assert.equal(f.title, "build.py")
  assert.deepEqual([...f.highlight], [2, 4, 5, 6])
})

test("parseFence has safe defaults", () => {
  const f = parseFence()
  assert.equal(f.language, "text")
  assert.equal(f.title, undefined)
  assert.equal(f.highlight.size, 0)
  // Braces inside the title are not line numbers.
  assert.equal(parseFence("language-js", 'title="a{1}.js"').highlight.size, 0)
})
