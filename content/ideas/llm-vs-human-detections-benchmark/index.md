---
title: "Benchmark: detections drafted by LLMs vs people"
date: "2026-12-17"
updated: "2026-12-17"
slug: "llm-vs-human-detections-benchmark"
description: "A fixed dataset, a fixed set of hypotheses, and a fair comparison of rules written by models and by detection engineers."
status: idea
area: research
order: 11
tags: [research, detection-engineering, agentic-triage]
---

## Why

Everyone has an opinion on whether models write good detections. Few have numbers. A small, public benchmark would let anyone compare drafts on the same data: does the rule fire on the attack, stay quiet on benign activity, and survive simple evasions?

## What I would build

1. A labelled dataset with attack and benign activity, and a list of hypotheses in plain language.
2. Rules from several models and from people, all scored the same way.
3. Scores for true positives, false positives and evasion resistance, with the harness in the open.

| Metric | What it measures |
|---|---|
| Recall | Fires on the attack variants |
| Precision | Stays quiet on benign activity |
| Evasion survival | Still fires after simple rewrites |
| Review time | Minutes for a person to approve or fix it |

## What I don't know yet

- How to stop the benchmark leaking into model training data.
- How to recruit enough human baselines to be fair.
