// The 8-bit scenes of "What I'm focused on now" on the home page. They use the same cast as the
// 3D covers (scripts/figures3d): paper is data, a white machine is code, the cobalt lamp is the
// agent, the yellow stamp is a person. The red bug is the threat.
//
// A scene is a list of layers on a 72 x 45 grid. A layer is a list of runs [x, y, width, height,
// colour]; `anim` names a CSS animation in fieldnotes.css. Colours are CSS variables --px-<name>.
export const GRID = { w: 72, h: 45 }
const FLOOR = 38

/* Sprites are drawn as text: one character per pixel, a dot is empty. */
const KEY = { k: "ink", b: "cobalt", d: "cobalt-dark", y: "marker", o: "marker-dark", w: "white", g: "grey", s: "paper", r: "bug", l: "glow", p: "print" }

export const sprite = (x, y, rows) => {
  const runs = []
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; ) {
      let n = 1
      while (row[i + n] === row[i]) n++
      if (row[i] !== ".") runs.push([x + i, y + j, n, 1, KEY[row[i]]])
      i += n
    }
  })
  return runs
}

const CARD = [
  "kkkkkkkkkkk",
  "ksssssssssk",
  "ksppppppssk",
  "ksssssssssk",
  "kspppppppsk",
  "ksssssssssk",
  "ksppppssssk",
  "kkkkkkkkkkk",
]

const LAMP = [
  "............kkkk........",
  "..........kkbbbbk.......",
  "........kkbbkkbbbkk.....",
  "......kkbbkk.kbbbbbk....",
  "....kkbbkk..kbbbbbbbk...",
  "..kkbbkk...kbbbbbbbddk..",
  ".kbbkk.....kbbbbbbbddk..",
  "kbbk......kbbbbbbbbdddk.",
  "kbbk......kkkkkkkkkkkkk.",
  ".kbbk.......kyyyyyyk....",
  ".kbbk........kkkkkk.....",
  "..kbbk..................",
  "..kbbk..................",
  "...kbbk.................",
  "...kbbk.................",
  "....kbbk................",
  "....kbbk................",
  ".....kbbk...............",
  ".....kbbk...............",
  "..kkkkkkkkkkk...........",
  ".kbbbbbbbbbbbk..........",
  "kbbbbbbbbbbdddk.........",
  "kkkkkkkkkkkkkkk.........",
]

const STAMP = [
  "....kkkkk....",
  "...kyyyyyk...",
  "..kywyyyyok..",
  "..kyyyyyook..",
  "...kyyyook...",
  "....kyyok....",
  "....kyyok....",
  "....kyyok....",
  "...kyyyyok...",
  "kkkkkkkkkkkkk",
  "kyyyyyyyyyook",
  "kyyyyyyyyyook",
  "kkkkkkkkkkkkk",
  ".kkkkkkkkkkk.",
]

const MACHINE = [
  "...kkkkkkkkkkkkk...",
  "....kgggggggggk....",
  ".....kgggggggk.....",
  "......kgggggk......",
  "kkkkkkkkkkkkkkkkkkk",
  "kwwwwwwwwwwwwwwwggk",
  "kwkkkkkkkkkkkkkwggk",
  "kwkkkkkkkkkkkkkwggk",
  "kwkkkkkkkkkkkkkwggk",
  "kwkkkkkkkkkkkkkwggk",
  "kwwwwwwwwwwwwwwwggk",
  "kwwkkkkwkkkkwwwwggk",
  "kwwwwwwwwwwwwwwwggk",
  "kkkkkkkkkkkkkkkkkkk",
  "kkkkkkkkkkkkkkkkkkk",
  "kwwk...........kggk",
  "kwwk...........kggk",
  "kwwk...........kggk",
]

const BUG = [
  "..r.....r..",
  "...r...r...",
  "..rrrrrrr..",
  ".rrwrrrwrr.",
  "rrrkrrrkrrr",
  "r.rrrrrrr.r",
  "r.r.....r.r",
  "...rr.rr...",
]

const GLASS = [
  "......kkkkkkkk........",
  "....kkwwwwwwwwkk......",
  "...kww........wwk.....",
  "..kww..........wwk....",
  ".kww............wwk...",
  ".kw..............wk...",
  "kww..............wwk..",
  "kw................wk..",
  "kw................wk..",
  "kw................wk..",
  "kw................wk..",
  "kww..............wwk..",
  ".kw..............wk...",
  ".kww............wwk...",
  "..kww..........wwk....",
  "...kww........wwkk....",
  "....kkwwwwwwwwkkbbk...",
  "......kkkkkkkk.kbbbk..",
  "................kbbbk.",
  ".................kbbdk",
  "..................kkk.",
]

const floor = [[0, FLOOR, GRID.w, 1, "ink"]]
const speckle = [3, 14, 23, 37, 48, 59, 67].map((x, i) => [x, FLOOR + 2 + (i % 3) * 2, i % 2 ? 3 : 2, 1, "dot"])
const sky = [[8, 5], [21, 9], [34, 4], [47, 7], [63, 5], [68, 14], [3, 17], [57, 12]].map(([x, y]) => [x, y, 1, 1, "dot"])

const light = Array.from({ length: 12 }, (_, i) => [20 - i, 26 + i, 9 + 2 * i, 1, "glow"])

const beltTop = 31
const belt = [
  [0, beltTop, GRID.w, 1, "ink"], [0, beltTop + 1, GRID.w, 3, "rubber"], [0, beltTop + 4, GRID.w, 1, "ink"],
  ...[5, 22, 39, 56, 68].map(x => [x, beltTop + 5, 2, 2, "ink"]),
]
const treads = Array.from({ length: 11 }, (_, i) => [i * 8 - 8, beltTop + 2, 3, 1, "grey"])
const lights = [["cobalt", 0], ["cobalt", 1], ["marker", 2]].map(([c, i]) => [30 + i * 4, 20, 2, 2, c])
const tick = [[60, 13, 1, 1], [61, 14, 1, 1], [62, 15, 1, 1], [63, 14, 1, 1], [64, 13, 1, 1], [65, 12, 1, 1], [66, 11, 1, 1]].map(r => [r[0], r[1], 2, 2, "cobalt"])

const tracks = [[4, 32], [10, 35], [17, 33], [50, 34], [57, 32], [64, 35]].map(([x, y]) => [x, y, 3, 1, "dot"])

export const SCENES = {
  // The agent reads a card under its lamp; a person's stamp comes down on the verdict.
  triage: [
    { runs: [...sky, ...floor, ...speckle] },
    { runs: light, anim: "blink" },
    { runs: sprite(21, 30, CARD) },
    { runs: sprite(5, 15, LAMP) },
    { runs: sprite(50, 30, CARD) },
    { runs: sprite(49, 14, STAMP), anim: "stamp" },
  ],
  // Rules ride the belt through the machine and come out checked.
  code: [
    { runs: [...sky, ...floor, ...speckle, ...belt] },
    { runs: treads, anim: "tread" },
    { runs: [...sprite(-13, 23, CARD), ...sprite(11, 23, CARD), ...sprite(35, 23, CARD), ...sprite(59, 23, CARD)], anim: "belt" },
    { runs: sprite(26, 13, MACHINE) },
    { runs: lights, anim: "blink" },
    { runs: tick, anim: "pop" },
  ],
  // Under the glass, one of the ordinary-looking dots is a bug.
  hunting: [
    { runs: [...sky, ...floor, ...speckle, ...tracks] },
    { runs: [...sprite(2, 30, CARD), ...sprite(15, 30, CARD), ...sprite(47, 30, CARD), ...sprite(60, 30, CARD)] },
    { runs: sprite(27, 18, BUG), anim: "hop" },
    { runs: sprite(23, 11, GLASS) },
  ],
}
