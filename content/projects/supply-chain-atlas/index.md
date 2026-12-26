---
title: "Supply-chain attack atlas"
date: "2026-12-17"
updated: "2026-12-23"
slug: "supply-chain-atlas"
description: "Public software supply-chain attacks written as chains of steps, with the log that would show each one, on an interactive page."
cover: "./cover.svg"
coverAlt: "Three rows of taped boxes joined by chains; the middle box of every row is blue and the last one carries a red seal"
highlight: medium
status: building
kind: security
repoPrivate: true
demo: "/supply-chain-atlas/"
posts: []
ideas: [supply-chain-attack-atlas]
order: 2
tags: [research, supply-chain, threat-hunting]
---

import overview from "./figure-1-overview.svg"

## What it is

The project behind the [supply-chain attack atlas idea](/ideas/supply-chain-attack-atlas/): a dataset of public incidents and malicious-package reports, normalised into the same fields and mapped to MITRE ATT&CK, with notebooks that look for the patterns a detection could catch.

<Figure src={overview} n={1} alt="Sources are normalised into attack chains of ATT&CK steps, and shared patterns point to detections" caption="Attacks written as chains of steps can be compared, and what they share points to a detection." />

## The page

[The interactive atlas](/supply-chain-atlas/) has 31 attacks from 2024 to 2026. You say which logs you keep, it shows which attacks would leave a trace in them and from which step, and you can walk any attack from the way in to the impact. The steps come from public sources, listed in each attack. Which log would show each step is my own reading.

## Status

Building. The dataset has 112 incidents: 31 written as full chains and 81 imported from the CNCF catalog, waiting for the same treatment. It lives in a private repository, and it opens, with a write-up on this blog, once it is clean enough to be useful to someone else.
