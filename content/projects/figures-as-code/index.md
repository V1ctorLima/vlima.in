---
title: "Figures as code"
date: "2026-12-17"
updated: "2026-12-17"
slug: "figures-as-code"
description: "A tiny Python kit, standard library only, that draws every chart and diagram on this site as SVG, in English and Portuguese, in one house style."
cover: "./cover.svg"
coverAlt: "A dark page of code enters a white machine, and the same bar chart comes out twice, on two sheets of paper"
status: released
kind: tooling
repo: "https://github.com/V1ctorLima/vlima.in/tree/main/scripts/figures"
posts: [detection-as-code-from-scratch]
ideas: []
order: 4
tags: [python, svg, writing]
---

import overview from "./figure-1-overview.svg"

## What it is

`figkit.py` holds the palette, type and primitives (boxes, arrows, bars, axes), and `build.py` describes each figure once with both languages side by side. Running it rewrites every figure, so a change of colour or a typo fix is one commit.

<Figure src={overview} n={1} alt="A figure described once in build.py goes through figkit and comes out as an English and a Portuguese SVG" caption="A figure is described once and drawn in both languages." />

## Why it might be useful to you

Most technical blogs mix screenshots, exported slides and hand-drawn diagrams. Keeping figures in code makes them reviewable in a pull request, diffable and easy to translate. It is not security work at all, which is part of the point.

## Status

Released inside this site's repository. It could become a small package if someone else wants it.
