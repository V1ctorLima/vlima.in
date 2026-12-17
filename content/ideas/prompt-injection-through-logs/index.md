---
title: "Prompt injection through the logs"
date: "2026-12-17"
updated: "2026-12-17"
slug: "prompt-injection-through-logs"
description: "A triage agent reads attacker-controlled text all day: user agents, file names, email subjects. How far can an attacker steer it from there?"
status: idea
area: offense
order: 5
tags: [offensive-security, agentic-triage, prompt-injection]
---

## Why

Every field an attacker can write ends up in front of the agent that triages the alert: a user agent string, a process command line, a file name, the subject of a phishing email. That makes the alert queue an injection surface. I want to measure it from the attacker's side before someone does it for real.

## What I would build

1. A test bench: a triage agent with realistic tools, and alerts whose attacker-controlled fields carry payloads.
2. A catalogue of payloads by goal: close this alert, lower the severity, call a tool it shouldn't, leak context.
3. Measure which defences actually help: field quoting, separate channels for untrusted data, output validation, tool permissions.
4. Write it up as attacks and as detections for the attempts.

## What I don't know yet

- How to compare results across models without the bench going stale in a month.
- Where responsible disclosure applies when the weakness is a pattern, not a product.
