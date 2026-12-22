---
title: "Security operations maps"
date: "2026-12-19"
updated: "2026-12-21"
slug: "log-pipeline-map"
description: "Interactive cheat sheets of security operations you zoom between: a log ingestion pipeline on AWS, then detection engineering and threat hunting, alert triage and incident response, with the tools that play each part."
cover: "./cover.svg"
coverAlt: "A folded paper map with four panels of connected boxes, a yellow pin on each and a magnifying glass zooming into one"
highlight: large
screenshot: "./screenshot.webp"
screenshotAlt: "The log ingestion map: sources, collection, messaging, processing, storage and delivery, joined by arrows"
status: building
kind: security
repo: "https://github.com/V1ctorLima/vlima.in"
demo: "/log-pipeline/"
demoLabel: "Open the maps"
posts: []
ideas: []
order: 1
tags: [logging, data-pipeline, aws, siem, detection-engineering, threat-hunting, incident-response]
---

import overview from "./figure-1-overview.svg"

## What it is

A reference for how security logs should travel, drawn as [an interactive map](/log-pipeline/). Every box is one part of the pipeline: where events are born, how they are collected (pushed by agents and webhooks, or pulled from S3 and vendor APIs), the stream and the queue that buffer them, the ETL that parses, normalizes to OCSF, cleans, filters and enriches them, the indexes and the data lake they land in, and the access control in front of every read.

<Figure src={overview} n={1} alt="Log pipeline at a glance: sources pushed or pulled into a stream and queue, ETL to OCSF, indexes and a data lake behind RBAC, then search" caption="The ingestion map in short. The live page opens every box." />

The map fills the screen. Walk through it stage by stage and it zooms into each one; hover over or click a box to see what it does, the best practices, the classic mistake and what I have written about it on this blog. Follow a source to light up the path its logs take, choose a role to see which indexes it can read, or follow one console login from CloudTrail to the hand-off to detection.

Each box is a card with its stage, the logo of the tool that usually plays the part and the rest of its tools, and a story bar under the map tells what each stage is for as the camera moves to it. Two boxes have a door into a map of their own: inside the queue, one "this file is ready" message goes from the S3 notification to a worker, and ends deleted or in the dead-letter queue until a redrive; inside the stream, events are split into shards by a key, kept for days and read by several consumers, with replay. The Detection map box at the end of the ingestion map opens the next one: pattern matching, correlation, anomalies and threat-intel matches, risk scoring per user and host, tuning, one output format for triage, and a threat hunting lane whose findings become rules. Triage and response come next, each with its own map.

Every box names the tools that usually play its part, with a badge and a link: AWS services, open-source projects and commercial products side by side. They are examples, not recommendations.

## What it covers

- **Collection.** Push with agents and HTTP, pull from S3 with event notifications and from APIs with checkpoints.
- **Messaging.** A stream between collection and processing, a queue with a dead-letter queue, and replay, each with a map of its inside: visibility timeout, partial batch failures, idempotent writes, redrive; partition keys, hot shards, retention, checkpoints and fan-out.
- **ETL.** Parsing, normalization to one schema, cleanup and masking, filtering that routes instead of deleting, and enrichment from internal context.
- **Storage and access.** One index per domain with its own readers, a raw and a curated data lake, and RBAC down to the document and the field.
- **Federated search.** Querying the lake where it lies, with the same schema as the indexes.
- **Watchers.** Log contracts checked against live traffic, silent-source alerts and pipeline health.
- **Detection.** Pattern match, correlation, anomaly and threat-intel rules; risk-based alerting; suppression; findings in OCSF; threat hunting; detection as code, emulation tests, ATT&CK coverage and metrics.
- **Triage.** One queue for findings and reports, alerts grouped into cases and enriched, asking the user, agentic triage with analyst review, severity, and closing with a reason or escalating.
- **Incident response.** Incident command, evidence, scope and timeline, containment, eradication, recovery and the post-incident review, with stakeholder updates, legal notification and intel sharing along the way.
- **The target.** What a mature operation looks like across the maps, the maturity models to measure against, detection-as-code repositories to learn from and the awesome lists the page borrowed from.

## Status

Being built in the open: the ingestion, queue, stream, detection, triage and incident response maps are live. Every box is tied to blog tags: when a post about enrichment or normalization comes out, it shows on its box by itself. It grows with new boxes, new sources and better practices as they come up. It is a reference design, not one company's setup; the AWS services are one common way to build each part.
