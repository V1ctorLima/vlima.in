---
title: "A supply-chain attack atlas, as notebooks"
date: "2026-12-17"
updated: "2026-12-17"
slug: "supply-chain-attack-atlas"
description: "Collect hundreds of public software supply-chain attacks, describe each as a chain of steps, and look for the patterns a detection could catch."
status: exploring
area: research
order: 2
tags: [research, supply-chain, threat-hunting]
---

## Why

Supply-chain attacks get written up one at a time: a malicious package here, a hijacked maintainer account there. Read enough of them and they start to rhyme. I want to put them side by side and check whether the rhymes are real, with data and charts rather than impressions.

## What I would build

1. **A dataset.** Public incidents and malicious-package reports (for example the [OpenSSF malicious packages](https://github.com/ossf/malicious-packages) repository and [OSV](https://osv.dev/)), each one normalised into the same fields: ecosystem, entry point, technique, payload, time to detection.
2. **Chains, not labels.** Each incident written as an ordered list of steps mapped to [MITRE ATT&CK](https://attack.mitre.org/), so two attacks can be compared by shape.
3. **Notebooks.** One per question, with the code and the charts in the open: which entry points dominate, how long malicious packages stay up, which steps repeat across ecosystems.
4. **Detections.** For each pattern that holds, a rule or a hunt that would have caught it, tested against the dataset.

## Questions I want to answer

| Question | Why it matters for defenders |
|---|---|
| Which entry point is most common per ecosystem? | Tells you where to put the first control |
| How long is a malicious package live before takedown? | Sets the window a detection has to work in |
| Which steps repeat across npm, PyPI and others? | Those are the cheapest detections to write once |

## What I don't know yet

- How consistent public reports are, and how much cleaning that takes.
- Where to draw the line between a supply-chain attack and an ordinary compromise.
