---
title: "Duplicate alerts with MinHash"
date: "2026-12-17"
updated: "2026-12-17"
slug: "alert-dedup-minhash"
description: "A reproducible experiment that groups near-duplicate alerts with MinHash and LSH, on a synthetic queue you can generate yourself."
cover: "./cover.svg"
coverAlt: "Dashboard: 3,000 alerts become 12 groups; bar chart of raw, MinHash and normalised"
highlight: medium
status: released
kind: security
repo: "https://github.com/V1ctorLima/vlima.in/blob/main/scripts/figures/minhash_experiment.py"
posts: [finding-duplicate-alerts-with-minhash]
ideas: []
order: 3
tags: [minhash, alert-triage, python]
---

## What it is

One Python script that builds a synthetic alert queue (no real data), then measures how close MinHash gets to the exact Jaccard similarity and how many groups LSH finds, with and without normalising entity values. The numbers and charts in the post come from it.

## Run it

```bash title="terminal"
pip install datasketch
python3 scripts/figures/minhash_experiment.py
```

## Status

Released with the post. A next step would be a small library with the normalisation rules, so it can sit in front of a real queue.
