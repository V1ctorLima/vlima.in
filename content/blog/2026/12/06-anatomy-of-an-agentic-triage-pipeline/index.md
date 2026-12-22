---
title: "Anatomy of an agentic triage pipeline"
date: "2026-12-06"
slug: "anatomy-of-an-agentic-triage-pipeline"
description: "A reference architecture for putting an LLM agent in front of your alert queue: what it reads, what it may touch, who checks it and how it gets better."
tags: [agentic-triage, architecture, soc]
illustration: layers
cover: "./cover.svg"
coverAlt: "A miniature workbench: alert cards pass through a sorting machine and a conveyor belt, a blue desk lamp reads one, and a yellow stamp decides what happens to the verdict"
featuredImage: "./card.webp"
---

import architecture from "./figure-1-architecture.svg"
import routing from "./figure-2-routing.svg"

An agent that triages alerts is not a chatbot with SIEM access. It is a production system with inputs, permissions, outputs and failure modes, and it needs the same design care as any other one. This post is the reference architecture I keep coming back to. Later posts go deeper into each part.

<Figure src={architecture} n={1} alt="Architecture: detections, router, triage agent with tools and context, verdict, review gate, actions, feedback loop" caption="Three zones. Deterministic code decides what the agent sees and what happens to its verdict; the agent only investigates." />

The most important property of this design is visible in the colours: the agent is one blue box in the middle. Everything that decides *whether* it runs and *what happens* with its output is deterministic code or a person.

## The router: decide what the agent sees

Not every alert deserves an agent's time. The router sits between detections and the agent and does three cheap things first:

- **Deduplicates.** Near-identical alerts are grouped (for example [with MinHash](/blog/finding-duplicate-alerts-with-minhash/)) and the agent investigates one representative per group.
- **Enriches.** Asset owner, user role, criticality, known-good lists. Deterministic lookups are faster, cheaper and more reliable than asking the agent to find them.
- **Applies hard rules.** Some alerts always go straight to a person (anything touching production secrets, for example). Some are always closed (a known scanner). Write those as rules, not as instructions in a prompt.

## The agent: investigate, do not act

The agent gets an alert, a goal ("decide whether this is malicious, benign or needs a human, and show your evidence") and two things to work with.

**Tools.** Small, typed, read-only functions: run this query in the SIEM, get the process tree from EDR, look up this user's recent sign-ins, check this hash against intel. Each tool has a narrow schema and a time and row limit. The agent does not get a raw query console.

**Context.** Runbooks for the rule that fired, the last few verdicts on similar alerts, and notes analysts left on them. Context is retrieved per alert, not stuffed into one giant prompt.

> [!IMPORTANT]
> Read-only by default. An agent that can contain a host is an agent that can be talked into containing the wrong one. Actions belong after the review gate.

The investigation is a loop: plan, call a tool, read the result, decide the next step. Cap it, both in steps and in cost, and treat hitting the cap as a signal ("this one needs a human"), not as an error.

## The verdict: structured, with evidence

The agent's output is not prose. It is a record:

```json title="verdict.json"
{
  "alert_group": "grp_7f3a",
  "verdict": "benign",
  "confidence": 0.86,
  "summary": "Encoded PowerShell from the patch-management agent on a managed workstation.",
  "evidence": [
    {"tool": "edr.process_tree", "finding": "parent is the patch agent, signed"},
    {"tool": "siem.query", "finding": "same command on 214 hosts in the last 7 days"}
  ],
  "open_questions": [],
  "steps": 4
}
```

Structure does three jobs. The review gate can route on it. Analysts can check the evidence instead of re-reading a story. And every record is a future test case.

## The review gate: route by risk and confidence

Who looks at a verdict should depend on two things at once: how bad it would be if the agent is wrong, and how sure it is.

<Figure src={routing} n={2} alt="2x2: impact if wrong against agent confidence decides who reviews a verdict" caption="Only the bottom-right corner closes without a person, and even there every closure is logged and sampled." />

Confidence alone is not enough: a confident agent can be confidently wrong about a domain admin. Impact alone is not enough either: routing every high-impact alert to a person, even when the evidence is overwhelming, rebuilds the queue you were trying to shrink. Start with the top row large and the bottom-right corner small, then move the line as the evaluation data earns it.

## The feedback loop: every review is a test case

When an analyst approves or corrects a verdict, that decision is the most valuable data the system produces. Store it with the alert, the agent's evidence and the correction. Over time this becomes an evaluation set, and every change to prompts, tools or models runs against it before it ships.

Without this loop you cannot answer the only question that matters: *is the agent still right?* Models change, detections change, attackers change. A triage agent without evaluation is a system that degrades silently.

## Design checklist

- [ ] Deterministic router in front of the agent: dedupe, enrich, hard rules.
- [ ] Tools are typed, read-only and limited in time and rows.
- [ ] Context is retrieved per alert, with runbooks and past verdicts.
- [ ] Step and cost caps; hitting a cap routes to a person.
- [ ] Verdicts are structured records with evidence.
- [ ] Review routing uses impact *and* confidence.
- [ ] Actions happen only after the gate.
- [ ] Every reviewed verdict lands in an evaluation set.
- [ ] Every tool call and verdict is logged and searchable.

The next post looks at the people in this picture: [the new roles that appear around a triage agent](/blog/new-roles-for-the-agentic-soc/).
