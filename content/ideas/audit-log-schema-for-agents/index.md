---
title: "An audit log schema for agents"
date: "2026-12-17"
updated: "2026-12-17"
slug: "audit-log-schema-for-agents"
description: "A small, open schema for what an agent did: inputs, tool calls, outputs and approvals, so agents can be monitored like any other system."
status: idea
area: defense
order: 9
tags: [agentic-triage, logging, detection]
---

## Why

We would never run a service in production without logs, yet most agents log a chat transcript at best. To detect an agent being misused, or just to review its work, we need structured records: what it was asked, what it read, which tools it called with which arguments, and who approved the result.

## What I would build

1. A minimal schema, close to existing log standards, with examples.
2. Reference loggers for two or three common agent frameworks.
3. A first set of detections written against it: unusual tool sequences, untrusted input followed by a sensitive tool call, approvals skipped.

## What I don't know yet

- How much of the model's input to keep without logging secrets or personal data.
- Whether this belongs in an existing standard rather than a new one.
