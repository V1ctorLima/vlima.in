import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { GRID, SCENES, sprite } from "../../src/data/pixel-scenes.js"

test("sprite turns rows of text into runs of colour", () => {
  assert.deepEqual(sprite(2, 3, [".kk", "b.y"]), [[3, 3, 2, 1, "ink"], [2, 4, 1, 1, "cobalt"], [4, 4, 1, 1, "marker"]])
})

test("every pixel sits on the grid, with a colour defined in both themes", () => {
  const css = readFileSync(new URL("../../src/styles/fieldnotes.css", import.meta.url), "utf8")
  for (const [name, layers] of Object.entries(SCENES)) {
    for (const { runs, anim } of layers) {
      if (anim) assert.ok(css.includes(`@keyframes px-${anim} `), `${name}: no animation px-${anim}`)
      for (const [x, y, w, h, c] of runs) {
        assert.ok([x, y, w, h].every(Number.isInteger) && w > 0 && h > 0, `${name}: ${[x, y, w, h]} is off the grid`)
        assert.ok(y >= 0 && y + h <= GRID.h, `${name}: row ${y} is outside the scene`)
        assert.equal(css.split(`--px-${c}:`).length - 1, 2, `--px-${c} needs a light and a dark value`)
      }
    }
  }
})
