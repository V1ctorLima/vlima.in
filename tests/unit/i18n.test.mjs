// Unit tests for the language helpers every page uses.
import { test } from "node:test"
import assert from "node:assert/strict"
import { localePath, swapLang, formatDate, t, LANGS, DEFAULT_LANG } from "../../src/i18n.js"

test("English is the default and lives at the root", () => {
  assert.equal(DEFAULT_LANG, "en")
  assert.deepEqual(LANGS, ["en", "pt"])
  assert.equal(localePath("en", "/blog/"), "/blog/")
  assert.equal(localePath(undefined, "/blog/"), "/blog/")
})

test("Portuguese paths get the /pt prefix", () => {
  assert.equal(localePath("pt", "/"), "/pt/")
  assert.equal(localePath("pt", "/blog/some-post/"), "/pt/blog/some-post/")
  assert.equal(localePath("pt", "ideas/"), "/pt/ideas/")
})

test("swapLang moves a path between languages and back", () => {
  assert.equal(swapLang("/blog/x/", "pt"), "/pt/blog/x/")
  assert.equal(swapLang("/pt/blog/x/", "en"), "/blog/x/")
  assert.equal(swapLang("/pt/", "en"), "/")
  assert.equal(swapLang("/pt", "en"), "/")
  assert.equal(swapLang("/pt/projects/", "pt"), "/pt/projects/")
  // A path that only starts with "pt" is not Portuguese.
  assert.equal(swapLang("/ptolemy/", "pt"), "/pt/ptolemy/")
})

test("formatDate writes dates the way each language reads them", () => {
  assert.equal(formatDate("2026-12-02", "en"), "December 2, 2026")
  assert.equal(formatDate("2026-12-02", "pt"), "2 de dezembro de 2026")
  assert.equal(formatDate("2026-01-01", "pt"), "1 de janeiro de 2026") // no time-zone drift
  assert.equal(formatDate("", "en"), "")
})

test("t falls back to English, then to the key itself", () => {
  assert.equal(t("en", "nav.blog"), "Blog")
  assert.equal(t("pt", "nav.projects"), "Projetos")
  assert.equal(t("xx", "nav.projects"), "Projects")
  assert.equal(t("pt", "no.such.key"), "no.such.key")
})

test("counts on project cards agree in number", () => {
  assert.equal(t("en", "projects.countPosts", 1), "1 post")
  assert.equal(t("en", "projects.countIdeas", 2), "2 ideas")
  assert.equal(t("pt", "projects.countIdeas", 1), "1 ideia")
  assert.equal(t("pt", "projects.countIdeas", 3), "3 ideias")
})
