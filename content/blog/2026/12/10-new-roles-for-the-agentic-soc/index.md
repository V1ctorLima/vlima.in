---
title: "New roles for the agentic SOC"
date: "2026-12-10"
slug: "new-roles-for-the-agentic-soc"
description: "When an agent does the first look at every alert, the work does not disappear. It moves. Here is who owns what."
tags: [agentic-triage, soc, career]
illustration: orbit
cover: "./cover.svg"
coverAlt: "A blue desk lamp reading an alert at the centre of a table, with four yellow stamps around it, each beside its own tools: binders, a tool board, a stack of verdicts and a balance"
featuredImage: "./card.webp"
---

import roles from "./figure-1-roles.svg"

The usual question about agents in the SOC is "how many analysts will we need?". It is the wrong first question. When an agent takes the first look at every alert, the work does not vanish; it changes shape. Someone has to decide what the agent sees, what it can do, whether its verdicts are right and whether they stay right. Those are jobs, and if nobody owns them, the system quietly decays.

This is the split of responsibilities I have found useful. The titles matter less than the ownership.

<Figure src={roles} n={1} alt="Four human roles around a triage agent and what flows between them" caption="Four roles around one agent. The dashed arrows are the feedback that keeps the system honest." />

## Detection engineer: what fires, and why

The detection engineer's job gets more important, not less. An agent amplifies whatever it is given: a noisy rule becomes a noisy rule with a confident paragraph attached.

What changes is the contract. A detection now ships with **intent** the agent can use: what the rule is looking for, what benign looks like, which fields matter and what a good investigation checks first. In practice that is a runbook section written for two readers, a person and an agent.

**Owns:** detection quality, rule intent, the "noisy rules" signal coming back from reviewers.

## Agent engineer: tools, context and behaviour

This is the genuinely new role. The agent engineer builds and maintains what the agent can do: the tool functions and their limits, the context it retrieves, the instructions it follows, the step and cost caps, and the structured output it produces.

It is an engineering role, not a prompt-writing one. Most of the work is software: typed tool interfaces, retrieval, logging, permissions and tests. Prompts are a small part, and they are versioned and reviewed like code.

**Owns:** agent capabilities, permissions, cost, and fixing regressions the evaluation finds.

## Analyst reviewer: judgement and ownership of the decision

The analyst moves from doing every first look to reviewing verdicts and handling what the agent hands over: the high-impact, low-confidence and genuinely novel cases. That is more interesting work, and it is also where judgement matters most.

A good reviewer does two things with each verdict: decides, and **labels**. Approving is a label. Correcting, with a one-line reason, is a better one. Those labels are the raw material for everything else in the loop.

**Owns:** final decisions on routed alerts, corrections, and flagging rules that waste everyone's time.

## Eval owner: is it still right?

Somebody has to own the question nobody asks until something goes wrong. The eval owner curates the set of labelled cases, runs it against every change to the agent, the model or the detections, and tracks agreement with reviewers over time.

In a small team this is a hat, not a headcount: often the agent engineer or a senior analyst wears it. What matters is that it has a name next to it and a regular rhythm.

**Owns:** the evaluation set, regression reports, and the evidence for moving the auto-close line.

## Who does what

| Activity | Detection eng. | Agent eng. | Analyst | Eval owner |
|---|---|---|---|---|
| Write and tune a rule | **Owns** | consulted | informs | informs |
| Add a tool or data source | consulted | **Owns** | informs | consulted |
| Decide on a routed alert | | | **Owns** | |
| Correct a verdict | | informed | **Owns** | uses it |
| Change prompts or model | | **Owns** | | must pass evals |
| Move the auto-close threshold | consulted | consulted | consulted | **Owns** the evidence |

## What this means for careers

- **Analysts** who learn to read and challenge an agent's evidence, and to write good corrections, become the people the system depends on. Investigation skill becomes review skill.
- **Detection engineers** who can describe intent clearly, for people and machines, get far more leverage out of every rule.
- **Engineers** who understand both security and how agents fail are rare. The agent engineer role is a real path for people who like building systems more than working queues.

The agent changes who does the first look. It does not change who is accountable. Write down who owns each part of the loop before you turn it on, not after the first bad auto-close.

For the system these roles work around, see [Anatomy of an agentic triage pipeline](/blog/anatomy-of-an-agentic-triage-pipeline/).
