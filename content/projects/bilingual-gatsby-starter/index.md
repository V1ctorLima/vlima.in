---
title: "Bilingual Gatsby starter"
date: "2026-12-17"
updated: "2026-12-17"
slug: "bilingual-gatsby-starter"
description: "The bilingual setup of this site, pulled out as a starter: one Markdown file per language, a language switch, hreflang, and checks that keep both languages in step."
cover: "./cover.svg"
coverAlt: "Two standing pages, one marked EN in blue and one marked PT in yellow, with a sliding switch between them"
status: planned
kind: web
posts: []
ideas: []
order: 7
tags: [gatsby, i18n, open-source]
---

import overview from "./figure-1-overview.svg"

## What it would be

Most i18n plugins for Gatsby are heavier than a personal site needs. This site does it with a `/pt/` prefix, a file name convention (`index.pt.md`), a small strings file and a build check. A starter would let anyone writing in two languages start there instead of from scratch.

<Figure src={overview} n={1} alt="An English and a Portuguese Markdown file build into two pages with a language switch; a missing file fails the build" caption="One file per language, and a build that fails when a twin is missing." />

## Status

Planned. Not security, just a useful thing to give back.
