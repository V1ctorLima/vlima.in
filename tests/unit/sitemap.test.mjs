import { test } from "node:test"
import assert from "node:assert/strict"
import { createRequire } from "node:module"

const { buildSitemap } = createRequire(import.meta.url)("../../scripts/lib/sitemap.cjs")
const SITE = "https://vlima.in"

test("sitemap: lists each page once and leaves out the 404 pages", () => {
  const xml = buildSitemap(["/", "/blog/", "/blog/", "/404/", "/dev-404-page/"], SITE)
  assert.deepEqual([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]), [`${SITE}/`, `${SITE}/blog/`])
})

test("sitemap: both languages point at each other", () => {
  const xml = buildSitemap(["/", "/pt/"], SITE)
  assert.equal(xml.split(`hreflang="pt-BR" href="${SITE}/pt/"`).length - 1, 2)
  assert.equal(xml.split(`hreflang="en" href="${SITE}/"`).length - 1, 2)
})

test("sitemap: a page without a translation has no alternates", () => {
  assert.ok(!buildSitemap(["/blog/"], SITE).includes("<xhtml:link"))
})
