<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img src=".github/assets/logo-light.svg" alt="vlima.in: field notes on detection engineering and security automation" width="560">
  </picture>
</p>

<p align="center">
  <a href="https://vlima.in"><strong>vlima.in</strong></a> ·
  <a href="https://vlima.in/blog/">Writing</a> ·
  <a href="https://vlima.in/tags/">Topics</a> ·
  <a href="https://vlima.in/about/">About</a> ·
  <a href="https://vlima.in/rss.xml">RSS</a>
</p>

<p align="center">
  <a href="https://github.com/V1ctorLima/vlima.in/actions/workflows/ci-cd.yml"><img src="https://github.com/V1ctorLima/vlima.in/actions/workflows/ci-cd.yml/badge.svg?branch=main" alt="CI/CD"></a>
</p>

## What this is

The personal blog of **Victor Lima**, a security engineer working on detection and response.
It is a notebook of things built and learned in practice, written in English, about two posts a month:

- **Agentic workflows for alert triage**: using LLM agents to enrich, group and explain alerts.
- **Detection as code**: versioned rules, tests on real telemetry and review gates.
- **Threat hunting and threat detection**: hypotheses, queries and what they found.

The goal is writing that is quick to scan and easy to trust: short sections, a table of contents
beside every post, real code, and no filler.

## How it looks

The design is called **Field notes**: dot-grid paper, cobalt ink and a highlighter marker.

- IBM Plex Sans for text, IBM Plex Mono for code and labels, self-hosted (no font CDN).
- Every post gets a numbered table of contents, a reading-progress bar, reading time and a word count.
- Every post opens with a 3D cover modelled in Blender from code (`scripts/figures3d`).
- Markdown is first-class:
  - Syntax-highlighted code with a file title and a copy button.
  - GFM tables, footnotes and task lists.
  - GitHub-style `> [!NOTE]` alerts.
  - Heading anchors and image captions.
- Public HackerOne numbers (reputation, rank, impact, signal) in the home profile. They are
  pulled at build time, with `src/data/hackerone.json` as the fallback when HackerOne is unreachable.
  Set `HACKERONE_OFFLINE=1` to skip the request.
- Every post gets a 1200×630 social preview card (`og:image`, large Twitter card) in the same style.
- Light and dark mode, responsive, with an RSS feed.
- Every post also comes as Markdown for AI agents (`/blog/<slug>.md`, `/pt/blog/<slug>.md`), listed in
  `/llms.txt` and `/pt/llms.txt`. `scripts/lib/post-markdown.mjs` writes them after the build.

## Stack

| Layer | What |
| --- | --- |
| Site | [Gatsby 5](https://www.gatsbyjs.com/), React 18, MDX 2 (`gatsby-plugin-mdx`, `remark-gfm`) |
| Styles | Plain CSS: `src/styles/layout.css` (components) + `src/styles/fieldnotes.css` (theme) |
| Code blocks | `prism-react-renderer` + Prism grammars |
| Serving | Nginx in Docker (multi-stage build: Node 22 builds, `nginx:alpine` serves) |
| Hosting | A VPS behind Cloudflare; only Cloudflare IPs may reach the origin |
| CI/CD | GitHub Actions: every change is checked, merging to `main` deploys |

## Writing a post

Posts live in `content/blog/YYYY/MM/DD-slug/index.md`:

```md
---
title: "Detection as code: a pipeline you can trust"
date: "2026-12-01"
slug: "detection-as-code-pipeline"
description: "Versioned rules, tests on real telemetry and a review gate."
tags: [detection-as-code, engineering]
illustration: layers        # optional: network | layers | signal | orbit | grid
cover: "./cover.svg"        # the 3D cover (./cover.pt.svg in index.pt.md), see scripts/figures3d
coverAlt: "What the cover shows"
featuredImage: "./card.webp" # its square crop, for the lists
---
```

Then run `python3 scripts/make-social-cards.py` to draw its social preview card (`static/og/<slug>.png`,
the image LinkedIn and X show when the post is shared), and `node scripts/check-content.mjs` to validate
it before you push. CI runs the same check.

## Preview locally (Docker)

The site is always previewed the way it runs in production: built inside Docker and served by Nginx.

```bash
./preview.sh                     # build and serve on http://localhost:8080 (Ctrl+C to stop)
PREVIEW_PORT=9000 ./preview.sh   # another port
./preview.sh down                # remove the preview container
```

This uses `docker-compose.preview.yml` and `nginx/preview.conf` (plain HTTP, no TLS, no Cloudflare
allow-list). Nothing is deployed.

Without Docker you need Node 18 to 25 (`.nvmrc` pins 22; Gatsby 5 does not run on Node 26):
`npm ci && npm run develop`.

## Guardrails: what must pass before production

Every pull request and every push to `main` runs [`ci-cd.yml`](.github/workflows/ci-cd.yml).
Deploy runs only on `main`, and only when every job before it is green.

| Job | Checks | Fails when |
| --- | --- | --- |
| **build** | `scripts/check-content.mjs` | A post has missing or invalid frontmatter, a bad or duplicate slug, an unknown illustration, a missing cover image, an English `index.md` that reads as Portuguese, a translation (`index.pt.md`) without a matching original, an idea with an unknown status or area, or a project with an unknown status or kind, a link to a post or idea that does not exist, or a private repository linked |
| | `scripts/figures/build.py` | A committed figure (post figure or project cover, EN or PT) differs from what the code draws |
| | `npm ci` | `package-lock.json` is out of sync with `package.json` |
| | `npm audit --omit=dev` | A runtime dependency has a **critical** advisory |
| | `npm run lint` | ESLint (with the React, hooks and accessibility rules) reports any error or warning in `src`, `scripts`, `tests` or the Gatsby config |
| | `npm test`: unit tests (`tests/unit`) | The language helpers (`/pt/` paths, dates) or the Markdown helpers (link platforms, numeric cells, code-fence highlights) change behaviour |
| | `npm test`: contract tests (`tests/contract`) | One of the rules we agreed on breaks: a post, idea or project without its translation, a translation whose slug, date, tags, status or links differ from the original, a different outline or code blocks between languages, a figure without its `.pt.svg`, a Portuguese text linking to an English page, a UI string missing in one language, a page or nav item without its `/pt/` version, or status lists that disagree between the content check, the components and the strings |
| | `npm run build` | Gatsby cannot build the site |
| | `scripts/check-build.mjs` | A key page (English or `/pt/`), a post, idea, project or translation page, `404.html` or `rss.xml` is missing, or any internal link or asset is broken |
| | `npm run test:site`: functional tests (`tests/functional`) | On the built site: wrong `<html lang>`, missing title, description or canonical, not exactly one `<h1>`, hreflang pairs that do not exist or do not point back, a nav in the wrong language or order, a language switch to a missing page, English interface text on a `/pt/` page, project pages that do not link their posts and ideas (or are not linked back), or an RSS feed with anything but English posts |
| **docker** | `scripts/smoke-test.sh` | The production image does not build, or `nginx -t` rejects the production config, or a key page or post is not 200, or CSS has the wrong type, or the origin stops refusing non-Cloudflare clients |
| **deploy** | SSH to the VPS, `deploy.sh`, then a server-side check | The container is not running, the home page is not 200, or a page from `src/pages` was not built |

Placeholder descriptions and folder dates that differ from the post date are reported as warnings.

To make these checks block merging, protect `main` in **Settings → Branches** and require the
`build` and `docker` checks.

## Deployment

Merging to `main` is the deploy. There is no manual step and no direct deploy to the server.

On the VPS, `deploy.sh`:

1. Builds the image with `docker-compose build --no-cache`. If the build fails, the old container keeps serving.
2. Replaces the container.
3. Checks that the site answers.

`setup-service.sh` installs a systemd unit so the site comes back after a reboot:

```bash
sudo systemctl status vlimain.service
sudo journalctl -u vlimain.service -f
```

## Repository map

```
content/blog/            posts (Markdown / MDX); index.pt.md is the Portuguese translation
content/ideas/           ideas: projects and research I want to do
content/projects/        projects: code and data, linked to the posts and ideas behind them, each with a cover figure
tests/                   unit, contract and functional tests (node:test, no extra dependencies)
src/components/          Layout, CodeBlock, Illustration, TableOfContents, …
src/pages/               home, blog, ideas, projects, tags, about, privacy, 404 (all but 404 also at /pt/)
src/templates/           blog post, idea, project, tag and page templates
src/i18n.js              languages, /pt/ paths and UI strings
src/styles/              layout.css + fieldnotes.css
nginx/                   production config (conf.d) and preview.conf
scripts/                 content, build and Docker checks; static preview; logo generator
.github/workflows/       CI/CD
```
