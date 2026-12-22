---
title: "Agentic SOC lab"
date: "2026-12-17"
updated: "2026-12-17"
slug: "agentic-soc-lab"
description: "A lab you can bring up with one command: a log pipeline, a few detections, a triage agent with read-only tools, and a harness that replays attacks against it."
cover: "./cover.svg"
coverAlt: "A board holding a tray of logs, a sorting machine, a blue desk lamp and a yellow stamp, wired to one big blue button"
status: planned
kind: security
posts: [anatomy-of-an-agentic-triage-pipeline, new-roles-for-the-agentic-soc]
ideas: [open-source-agentic-soc, purple-team-harness]
order: 6
tags: [agentic-triage, purple-team, lab]
---

import overview from "./figure-1-overview.svg"

## What it would be

The smallest setup where the ideas from the agentic SOC posts can be tried for real: alerts come in, an agent investigates with read-only tools, a person accepts or rejects the verdict, and every step is logged. A purple-team harness replays known attacks so you can measure what the agent catches and what it gets wrong.

<Figure src={overview} n={1} alt="Lab loop from harness to logs, detections, agent and analyst, with a scoreboard of agent verdicts" caption="The loop the lab would run, from a replayed attack to a scored verdict." />

## Status

Planned. It grows out of two ideas, linked below, and will be the place where they get tested.
