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
- Blog content is English only.

## Layout

- `src/styles/layout.css` holds the base components; `src/styles/fieldnotes.css` is the theme
  (tokens, dot-grid paper, cobalt ink, highlighter marker, IBM Plex) and loads after it.
- `src/components/Illustration.js` draws the generated per-post figures; colours come from
  `--illo-*` CSS variables.
- Posts live in `content/blog/YYYY/MM/DD-slug/index.md` with `title`, `date`, `slug`,
  `description`, `tags` and optional `illustration` / `featuredImage` frontmatter.

## Checks

- Before pushing, run `node scripts/check-content.mjs`, and after a build run
  `node scripts/check-build.mjs public content/blog`. CI also runs `scripts/smoke-test.sh` on
  the production image. Never weaken or skip a check to get CI green.
- Dependencies are locked: change them with `npm install <pkg>` and commit `package-lock.json`.
