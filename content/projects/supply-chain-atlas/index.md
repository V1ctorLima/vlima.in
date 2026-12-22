---
title: "Supply-chain attack atlas"
date: "2026-12-17"
updated: "2026-12-20"
slug: "supply-chain-atlas"
description: "Hundreds of public software supply-chain attacks, each one written as a chain of steps, in notebooks you can rerun."
cover: "./cover.svg"
coverAlt: "Three rows of taped boxes joined by chains; the middle box of every row is blue and the last one carries a red seal"
highlight: medium
status: planned
kind: security
repoPrivate: true
posts: []
ideas: [supply-chain-attack-atlas]
order: 2
tags: [research, supply-chain, threat-hunting]
---

import overview from "./figure-1-overview.svg"

## What it is

The project behind the [supply-chain attack atlas idea](/ideas/supply-chain-attack-atlas/): a dataset of public incidents and malicious-package reports, normalised into the same fields and mapped to MITRE ATT&CK, with notebooks that look for the patterns a detection could catch.

<Figure src={overview} n={1} alt="Sources are normalised into attack chains of ATT&CK steps, and shared patterns point to detections" caption="Attacks written as chains of steps can be compared, and what they share points to a detection." />

## Status

Planned, with a first version in a private repository. Work resumes after the security operations maps, and it opens, with a write-up on this blog, once the dataset is clean enough to be useful to someone else.
