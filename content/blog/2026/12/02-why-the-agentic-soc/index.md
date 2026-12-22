---
title: "Why I'm writing about the agentic SOC"
date: "2026-12-02"
slug: "why-the-agentic-soc"
description: "Agents are moving into security operations faster than the practices around them. This blog is my notebook for building that part well."
tags: [agentic-triage, architecture, soc]
illustration: network
cover: "./cover.svg"
coverAlt: "An open notebook on a workbench, surrounded by a rule machine, a magnifying glass over loose cards, a blue desk lamp reading a card and a yellow stamp"
featuredImage: "./card.webp"
---

import map from "./figure-1-map.svg"

Security operations is going through its biggest change since the SIEM. Agents can now read an alert, query five systems, compare the result with last month's cases and write a verdict with evidence, in under a minute. That part is no longer the hard part.

The hard part is everything around it: which alerts an agent should see, what it is allowed to touch, who checks its work, how you know it is still right next month, and what happens to the people whose job used to be the first look. Most of what is published about this comes from vendors. I want to write about it from the engineering side.

<Figure src={map} n={1} alt="Map of the blog's topics around the agentic SOC" caption="Detection as code and threat hunting feed the system; agents and analysts share the work inside it." />

## What you will find here

**Agentic triage.** How to design a triage pipeline where an agent does the investigation and a person owns the decision. Architecture, routing, evaluation, failure modes, and the new roles that appear around it.

**Detection as code.** Detections are software and deserve the same tooling: version control, tests, review, CI and metrics. An agent can only be as good as the alerts it is handed.

**Threat hunting and detection.** Where good detections come from: hypotheses, hunts, and the path from "that looks odd" to a rule that fires on it next time.

**Engineering and architecture.** The parts underneath: data pipelines, context stores, tool design, cost, and the trade-offs between them. Sometimes with a bit of maths, like [grouping duplicate alerts with MinHash](/blog/finding-duplicate-alerts-with-minhash/).

## How I write

- **From practice, at the level of patterns.** I work on these systems day to day. I will never name an employer or describe internal projects; I will describe the shapes that work and the ones that do not.
- **With figures.** Every post has diagrams or charts in the same style, drawn from code. When I measure something, the data is synthetic and the script is in the [blog's repository](https://github.com/V1ctorLima/vlima.in).
- **Short when it can be, long when it has to be.** Field notes for one idea, deep dives when a topic needs the whole argument.

## Where to start

1. [Anatomy of an agentic triage pipeline](/blog/anatomy-of-an-agentic-triage-pipeline/): the reference architecture the rest of the posts build on.
2. [New roles for the agentic SOC](/blog/new-roles-for-the-agentic-soc/): who owns what when an agent does the first look.
3. [Detection as code from scratch](/blog/detection-as-code-from-scratch/): the pipeline that feeds it all.

If you are building something similar, I would like to hear what is working for you. I am on [LinkedIn](https://www.linkedin.com/in/victorlimasec/) and [GitHub](https://github.com/V1ctorLima), and new posts go out on the [RSS feed](/rss.xml).
