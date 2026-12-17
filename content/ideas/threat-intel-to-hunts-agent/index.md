---
title: "An agent that turns threat intel into hunts"
date: "2026-12-17"
updated: "2026-12-17"
slug: "threat-intel-to-hunts-agent"
description: "Every morning, read the new reports, extract the behaviours, and propose hunts with queries for my data. I pick which ones to run."
status: idea
area: defense
order: 12
tags: [threat-hunting, agentic-triage, threat-intel]
---

## Why

Reading threat reports is valuable and slow. Most of the work is mechanical: pull out the behaviours, map them to techniques, check whether my data could even see them, and draft a query. That is a good job for an agent, as long as a person decides what is worth hunting.

## What I would build

1. A daily digest from a few trusted sources, deduplicated.
2. For each report, the behaviours mapped to [ATT&CK](https://attack.mitre.org/), and whether my log sources cover them.
3. Draft hunt queries with the reasoning attached, ranked by relevance to my environment.
4. A simple way to accept, reject or turn a hunt into a detection, so the agent learns what I care about.

## What I don't know yet

- How to judge source quality automatically.
- How to keep the digest short enough that I actually read it.
