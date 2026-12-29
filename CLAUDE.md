# vlima.in

Personal blog of Victor Lima, built with Gatsby 5 + MDX and served by Nginx in Docker.

## Rules

- Always preview and test changes with Docker, never with a host `npm run develop`:
  `./preview.sh` builds with the production Dockerfile and serves http://localhost:8080.
  Confirm the key pages return 200 (`/`, `/blog/`, a post, `/tags/`, `/about/`).
- Never send Victor a preview link that you have not opened and checked yourself. `localhost`
  in a cloud session is not his machine. To share a preview, build the Docker image, copy
  `/app/public` out of the container, run `python3 scripts/static-preview.py <public> <out>`
  (relative paths, no Gatsby runtime) and publish `<out>` as an artifact, then check that it
  renders and that links navigate before sending the link.
- Never deploy to the server directly. CI deploys on push to `main`, so merging is the deploy.
- **Everything is bilingual, always.** Any content you create or change ships in English and
  Brazilian Portuguese in the same pull request: posts, ideas, figures, pages and UI strings.
  English is written first and is the default at the root URLs; Portuguese is served under `/pt/`.
  - A post or idea: `index.md` (English) plus `index.pt.md` (Portuguese) in the same folder, with
    the same slug. `check-content.mjs` fails when either is missing.
  - Figures: build every figure in both languages in `scripts/figures/build.py`
    (`T("English", "Português")`); the Portuguese file is `figure-N-name.pt.svg` and
    `index.pt.md` imports it. Use Portuguese number formats there (3.000, 0,02).
  - Pages in `src/pages/` read `pageContext.lang` and keep their copy for both languages;
    UI strings live in `src/i18n.js` with an `en` and a `pt` entry. A new page also needs its
    `/pt/` version created in `gatsby-node.js`.
  - Links inside a Portuguese text point to the Portuguese version (`/pt/blog/...`).
  - Translate naturally for a Brazilian reader; keep code, field names and commands as they are.

## Layout

- `src/styles/layout.css` holds the base components; `src/styles/fieldnotes.css` is the theme
  (tokens, dot-grid paper, cobalt ink, highlighter marker, IBM Plex) and loads after it.
- `src/components/Illustration.js` draws the generated per-post figures; colours come from
  `--illo-*` CSS variables.
- Posts live in `content/blog/YYYY/MM/DD-slug/index.md` with `title`, `date`, `slug`,
  `description`, `tags`, `cover`, `coverAlt`, `featuredImage` and optional `illustration` frontmatter.
  Every post opens with a 3D cover (`cover.svg` / `cover.pt.svg`) modelled in Blender by
  `scripts/figures3d` (read its README: one object, one meaning), with a square crop, `card.webp`,
  for the lists and the social card. The flat diagrams and charts stay in the text.
- Ideas live in `content/ideas/<slug>/index.md` with `title`, `date`, `updated`, `slug`,
  `description`, `status` (idea, exploring, building, shipped), `area` (defense, offense, purple,
  research), `order` and `tags`.
- Projects live in `content/projects/<slug>/index.md` with `title`, `date`, `updated`, `slug`,
  `description`, `status` (planned, building, released, archived), `kind` (security, tooling, web),
  `repo` (a public GitHub URL; required when released), `repoPrivate: true` instead of `repo` for a
  repository that is not public yet (never link it), `posts` and `ideas` (slugs it connects to),
  `order` and `tags`. Posts and ideas a project lists show a "Part of the project" link back.
  Every project opens with a 3D cover, `cover: "./cover.svg"` (`./cover.pt.svg` in `index.pt.md`) with a
  `coverAlt`, from `scripts/figures3d`; it shows at the top of its page and on its medium card. Its flat
  overview, `figure-1-overview.svg`, is drawn in `scripts/figures/projects.py` and stays in the text: the
  result for a project that has one (a chart from real data), or how it works for one that does not yet.
  The projects page has three sizes, set by `highlight`: one `large` (the maps), with a real
  `screenshot: "./screenshot.webp"` (`./screenshot.pt.webp` in `index.pt.md`), a `screenshotAlt` and a
  `demoLabel` for its button; two `medium` cards with the cover; and, without `highlight`, a line in the
  list. Take the screenshots again when the maps page changes visibly.
- Any cover, of any kind of content, is a Blender scene from `scripts/figures3d`. The three pictures of
  "What I'm focused on now" on the home page are 8-bit scenes with the same cast of objects
  (`src/data/pixel-scenes.js`, sprites drawn as text), light and dark, still with reduced motion.
- The ideas page lists ideas in lines (`EntryRows`), grouped by area, never as side-by-side cards.
- The maps page (`src/pages/log-pipeline.js`) shows the maps of the process and zooms between them:
  ingestion (`src/data/log-pipeline.js`), the two maps inside it, the queue (`src/data/queue-map.js`) and
  the stream (`src/data/stream-map.js`), and detection (`src/data/detection-map.js`), listed in
  `src/data/process-maps.js`; `src/data/maps.js` holds what they share. A box with `opens: "<map>"`
  has a door that zooms into that map; a map inside a box has `parent` in `MAPS` and a door back.
  Boxes are drawn as cards: the stage's `tone` as a kicker, the lead tool's logo (`lead`, else the first
  tool) beside the title, the other tools as badges, and a story bar under the map for each stop. Each box links to the blog: `posts` names posts that already cover it, and
  `topics` are blog tags, so a new post tagged with a box's topic (e.g. `enrichment`) shows on that box
  with no code change. `tools` are keys of `src/data/tools.js` (AWS, open source, commercial, each with
  a link); brand glyphs come from Simple Icons (CC0) in `src/data/tool-icons.js`, and AWS services use
  a monogram. Deep links: a box `#<box-id>` (e.g. `#etl-enrich`, `#det-risk`), an ingestion stage
  `#stage-<id>`, another map `#map-detection` and its stages `#map-detection/stage-<id>`.
- The atlas page (`src/pages/supply-chain-atlas.js`, `src/components/AttackAtlas.js`) draws
  `src/data/atlas.json`, written by `python scripts/export_site.py` in the private `supply-chain-atlas`
  repository: change the incidents there and export again, never edit the JSON by hand. Yellow on that page
  means only "a step the reader's logs would show". Deep links: `#<incident>` or `#<incident>/<step>`.
- The top nav is Home, Blog, Ideas, Projects, About, in that order (a contract test holds it).
- Home (`src/pages/index.js`) is the introduction; About (`src/pages/about.js`) is the longer
  reference page. Every page in `src/pages/` but 404 is built for `/` and `/pt/` from gatsby-node.
- Every post is also served as Markdown (`/blog/<slug>.md`, `/pt/blog/<slug>.md`, listed in `/llms.txt` and
  `/pt/llms.txt`), written after the build by `scripts/lib/post-markdown.mjs`. It knows `<Figure>` only: a new
  component in a post fails the build until it is given a Markdown form there.
- In Markdown, external links get the icon of their platform automatically (GitHub, HackerOne,
  MITRE, arXiv...), numeric table cells right-align, and code fences take `title="x"` and
  line highlights like `{2,4-6}`.

## Checks

- Before pushing, run `node scripts/check-content.mjs`, `npm run lint` and `npm test` (unit and
  contract tests), and after a build run `node scripts/check-build.mjs public content/blog` and
  `npm run test:site` (functional tests on `public/`; `PUBLIC_DIR=<dir>` for a build copied out
  of Docker). CI runs all of them on every pull request, plus `scripts/smoke-test.sh` on the
  production image. Never weaken or skip a check or a test to get CI green.
- CI reruns `python3 scripts/figures/build.py` and fails if any committed figure differs from
  what the code draws: change figures in code, never by hand, and commit the regenerated SVGs.
- A new rule we agree on gets a contract test in `tests/contract/`; a new helper gets unit tests
  in `tests/unit/`; a new page or section gets covered by `tests/functional/site.test.mjs`.
- Dependencies are locked: change them with `npm install <pkg>` and commit `package-lock.json`.
