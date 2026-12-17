---
title: "Mapping attacks on and with LLM agents"
date: "2026-12-17"
updated: "2026-12-17"
slug: "mapping-attacks-on-llm-agents"
description: "Attackers now target the agents we deploy and use models in their own operations. What would it take to see both in our logs?"
status: idea
area: research
order: 3
tags: [research, agentic-triage, detection]
---

## Why

There are two new kinds of attack in the queue. Some target the agents we deploy: prompt injection through a ticket or an email, a tool call it should not make, data it should not return. Others use models on the attacker's side, to write phishing, scripts or recon faster. Both leave traces, but not always in the logs we already collect.

## What I would do

- Collect public cases of each kind and map them to [MITRE ATLAS](https://atlas.mitre.org/) and [ATT&CK](https://attack.mitre.org/).
- For each case, ask one question: **which log would have shown it?** Agent tool-call logs, model gateway logs, the usual endpoint and identity logs.
- Write the detections that the answer suggests, and note the cases where no log we have today would help.

## What I don't know yet

- How many real, well-documented cases exist, as opposed to demos.
- What a minimal useful audit log for an agent looks like, and who should own it.
