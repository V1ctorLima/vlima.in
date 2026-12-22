---
title: "This site, in the open"
date: "2026-12-17"
updated: "2026-12-17"
slug: "vlima-in"
description: "The blog you are reading: Gatsby, MDX, figures generated as code, English and Portuguese, served by Nginx in Docker and deployed by merging to main."
cover: "./cover.svg"
coverAlt: "Two sheets of paper in two languages ride a conveyor belt through four white gates and appear on a computer screen"
status: released
kind: web
repo: "https://github.com/V1ctorLima/vlima.in"
posts: [why-the-agentic-soc]
ideas: []
order: 1
tags: [gatsby, open-source, writing]
---

import overview from "./figure-1-overview.svg"

## What it is

The source of vlima.in, published as is. Every post, figure and page lives in the repository, and a pull request is the only way anything reaches the server.

<Figure src={overview} n={1} alt="Pipeline: a post in two languages passes content, lint, contract and built-site checks, then merges to the live site" caption="Four kinds of checks stand between a change and the live site." />

## What is worth borrowing

- **Bilingual by rule.** English at the root, Portuguese under `/pt/`, and checks that fail the build when a page, post or figure is missing its twin.
- **Checks as contracts.** Content lint, ESLint, unit and contract tests, and a functional test over the built site run on every pull request.
- **Figures as code.** Every chart is an SVG built by a Python script, in both languages.

## Status

Released, and changing every week.
