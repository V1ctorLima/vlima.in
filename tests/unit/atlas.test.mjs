// Unit tests for the supply chain atlas: the data exported from the atlas repository
// is complete in both languages, and the helpers count and link what the page claims.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import {
  DEFAULT_ROLE, DEFAULT_SOURCES, ECOSYSTEMS, ENTRIES, ROLES, SOURCES, TACTICS,
  coverage, duration, firstTrace, hashFor, liveMinutes, nextBest, parseHash, shortName, sourceTitle, stamp, startOf, techniqueUrl,
} from "../../src/data/atlas.js"

const { incidents, total } = JSON.parse(readFileSync(new URL("../../src/data/atlas.json", import.meta.url), "utf8"))
const bilingual = (v, where) => {
  for (const lang of ["en", "pt"]) assert.ok(typeof v?.[lang] === "string" && v[lang].trim(), `${where}: no ${lang} text`)
  assert.notEqual(v.en, v.pt, `${where}: the same in both languages, is it translated?`)
}

test("every attack is complete, in both languages, with labels for all it uses", () => {
  assert.ok(total >= incidents.length)
  assert.equal(new Set(incidents.map(i => i.id)).size, incidents.length, "repeated id")
  for (const i of incidents) {
    for (const key of ["name", "summary", "impact"]) bilingual(i[key], `${i.id}.${key}`)
    assert.ok(ENTRIES[i.entry], `${i.id}: no label for the way in "${i.entry}"`)
    for (const e of i.ecosystems) assert.ok(ECOSYSTEMS[e], `${i.id}: no label for ecosystem "${e}"`)
    assert.ok(i.sources.length && i.sources.every(u => u.startsWith("https://")), `${i.id}: needs https sources`)
    assert.ok(i.steps.length >= 3, `${i.id}: a chain needs steps`)
    i.steps.forEach((s, n) => {
      const where = `${i.id} step ${n + 1}`
      bilingual(s.what, where)
      assert.ok(TACTICS[s.tactic], `${where}: no label for tactic "${s.tactic}"`)
      if (s.technique) assert.match(s.technique, /^T\d{4}(\.\d{3})?$/, where)
      if (!s.signal) return
      bilingual(s.signal.what, `${where} signal`)
      assert.ok(ROLES.some(r => r.id === s.signal.seenBy), `${where}: unknown side "${s.signal.seenBy}"`)
      assert.ok(s.signal.source === "other" || SOURCES.some(x => x.id === s.signal.source), `${where}: unknown log "${s.signal.source}"`)
    })
  }
})

test("the attacks run from the newest to the oldest", () => {
  const starts = incidents.map(startOf)
  assert.deepEqual(starts, [...starts].sort().reverse())
})

const step = (source, seenBy = "consumer") => ({ signal: { source, seenBy } })
const sample = [
  { steps: [{}, step("endpoint")] },
  { steps: [step("network"), step("endpoint", "publisher")] },
  { steps: [{}, {}] },
]

test("coverage counts only the logs kept, on the reader's side", () => {
  assert.equal(coverage(sample, [], "consumer"), 0)
  assert.equal(coverage(sample, ["endpoint"], "consumer"), 1)
  assert.equal(coverage(sample, ["endpoint", "network"], "consumer"), 2)
  assert.equal(coverage(sample, ["endpoint", "network"], "publisher"), 1)
  assert.equal(firstTrace(sample[0], ["endpoint"], "consumer"), 1)
  assert.equal(firstTrace(sample[2], ["endpoint"], "consumer"), -1)
})

test("nextBest suggests the log that adds most, and nothing when none adds", () => {
  assert.deepEqual(nextBest(sample, ["endpoint"], "consumer"), { id: "network", gain: 1 })
  assert.equal(nextBest(sample, ["endpoint", "network"], "consumer"), null)
  const best = nextBest(incidents, DEFAULT_SOURCES, DEFAULT_ROLE)
  assert.equal(coverage(incidents, [...DEFAULT_SOURCES, best.id], DEFAULT_ROLE), coverage(incidents, DEFAULT_SOURCES, DEFAULT_ROLE) + best.gain)
})

test("dates are shown as precisely as the record has them", () => {
  assert.equal(stamp("2026-03", "en"), "Mar 2026")
  assert.equal(stamp("2026-03-31", "en"), "Mar 31, 2026")
  assert.equal(stamp("2026-03-31T00:21Z", "en"), "Mar 31, 2026, 00:21 UTC")
  assert.match(stamp("2026-03-31T00:21Z", "pt"), /^31 de mar\. de 2026, 00:21 UTC$/)
})

test("time live needs both ends to the minute", () => {
  assert.equal(liveMinutes({ first_malicious: "2026-03-31T00:21Z", contained: "2026-03-31T03:29Z" }), 188)
  assert.equal(liveMinutes({ first_malicious: "2026-03-31", contained: "2026-03-31T03:29Z" }), null)
  assert.equal(liveMinutes(undefined), null)
  assert.equal(duration(188, "en"), "3 h 8 min")
  assert.equal(duration(1500, "pt"), "1 dia 1 h")
  assert.equal(duration(2880, "en"), "2 days")
  for (const i of incidents) assert.ok((liveMinutes(i.timeline) ?? 1) > 0, `${i.id}: contained before it started`)
})

test("deep links open an attack at a step, and ignore what they do not know", () => {
  const { id, steps } = incidents[1]
  assert.deepEqual(parseHash(hashFor(id, 2), incidents), { id, step: 2 })
  assert.deepEqual(parseHash(`#${id}`, incidents), { id, step: 0 })
  assert.deepEqual(parseHash(`#${id}/99`, incidents), { id, step: steps.length - 1 })
  assert.equal(parseHash("#at-how-title", incidents), null)
  assert.equal(parseHash("", incidents), null)
})

test("small helpers", () => {
  assert.equal(shortName("axios hit (CVE-2026-1234)"), "axios hit")
  assert.equal(techniqueUrl("T1195.001"), "https://attack.mitre.org/techniques/T1195/001/")
  assert.equal(sourceTitle("network").en, "Network and DNS")
  assert.equal(sourceTitle("other").en, "Another record")
})
