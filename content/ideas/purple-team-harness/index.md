---
title: "A purple-team harness for the whole SOC"
date: "2026-12-17"
updated: "2026-12-17"
slug: "purple-team-harness"
description: "Run real attack techniques against a lab and score the full path: did a rule fire, did the agent investigate, was the verdict right?"
status: idea
area: purple
order: 4
tags: [purple-team, detection-engineering, agentic-triage]
---

## Why

Detection tests usually stop at "the rule matched a log line". What matters is the whole chain: telemetry arrives, the rule fires, the router passes it on, the agent investigates and a person gets the right verdict. Each link can break on its own, and most teams only find out during an incident.

## What I would build

1. Emulate techniques with [Atomic Red Team](https://github.com/redcanaryco/atomic-red-team) or [Caldera](https://github.com/mitre/caldera) in a small lab, on a schedule.
2. Tag every emulation run, then follow it through the SIEM, the triage agent and the verdict.
3. Score each technique on four checkpoints: logged, detected, investigated, judged correctly.
4. Publish the scorecard and the lab setup so others can run it.

| Checkpoint | Question | Fails when |
|---|---|---|
| Logged | Did the telemetry arrive? | Sensor gap, parsing error |
| Detected | Did a rule fire? | Coverage gap, bad threshold |
| Investigated | Did the agent pick it up? | Router dropped it, step cap hit |
| Judged | Was the verdict right? | Missing context, wrong tool output |

## What I don't know yet

- How small the lab can be and still produce realistic telemetry.
- How to score techniques that are only partly covered.
