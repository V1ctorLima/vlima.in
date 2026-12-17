---
title: "Canaries for AI agents"
date: "2026-12-17"
updated: "2026-12-17"
slug: "canaries-for-ai-agents"
description: "Fake credentials, documents and tools placed where only a misbehaving agent would touch them, as an early alarm for a hijacked agent."
status: idea
area: defense
order: 7
tags: [deception, agentic-triage, detection]
---

## Why

Deception works because legitimate users never touch the bait. Agents make that property sharper: they only see what we put in their context and their tools. A credential, a document or a tool that no legitimate task needs is a near-perfect tripwire for an agent that has been steered somewhere it shouldn't go.

## What I would build

1. A small set of agent-shaped canaries: a fake secret in retrieved context, a decoy tool, a document that should never be read.
2. Alerts wired to any use of them, with the agent's recent inputs attached.
3. Tests with prompt-injection payloads to see which canaries trip and how early.

## What I don't know yet

- How to keep canaries out of normal retrieval without making them easy to spot.
- Whether a tripped canary should stop the agent automatically.
