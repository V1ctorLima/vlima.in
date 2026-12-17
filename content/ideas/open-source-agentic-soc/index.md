---
title: "An open-source SOC with agentic triage built in"
date: "2026-12-17"
updated: "2026-12-17"
slug: "open-source-agentic-soc"
description: "A small, self-hostable SOC where every alert gets a first look from an agent with read-only tools, and every verdict goes to a person who owns it."
status: exploring
area: defense
order: 1
tags: [agentic-triage, detection-as-code, open-source]
---

## Why

Most of what I write here describes an architecture: detections as code, a router, a triage agent with read-only tools, a review gate. Describing it is not the same as running it. I want a version anyone can stand up on a laptop, point at sample logs, and watch work end to end.

## What I would build

| Part | What it does | Starting point |
|---|---|---|
| Detections | Rules in git, tested in CI | [Sigma](https://github.com/SigmaHQ/sigma) rules plus log fixtures |
| Router | Dedupes, enriches, applies hard rules | MinHash grouping from [the similarity post](/blog/finding-duplicate-alerts-with-minhash/) |
| Triage agent | Investigates one alert with read-only queries | A small tool set: search logs, look up asset, look up user |
| Review gate | Routes by impact and confidence | The 2×2 from [the anatomy post](/blog/anatomy-of-an-agentic-triage-pipeline/) |
| Evaluation | Scores verdicts against labelled cases | A synthetic attack dataset with known answers |

The first milestone is boring on purpose: one log source, five rules, one agent, and a report that says how often the agent agreed with the label.

```yaml title="triage.yaml" {4-6}
agent:
  model: any            # bring your own; the harness is the point
  max_steps: 12
  tools: [search_logs, asset_lookup, user_lookup]
  write_access: false   # the agent never acts, it recommends
  verdicts: [malicious, benign, needs_human]
```

## What I don't know yet

- Which open log stack is light enough to run on a laptop and still feel real.
- How to ship a labelled evaluation set that is honest about what it does not cover.
- Whether to build the harness model-agnostic from day one, or pick one model and keep it simple.
