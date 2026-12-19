---
title: "Log ingestion map"
date: "2026-12-19"
updated: "2026-12-19"
slug: "log-pipeline-map"
description: "An interactive cheat sheet of a security log pipeline on AWS, from push and S3 pull collection through a stream, ETL to OCSF and indexes with RBAC, to a data lake and federated search."
cover: "./cover.svg"
coverAlt: "Log pipeline at a glance: sources pushed or pulled into a stream and queue, ETL to OCSF, indexes and a data lake behind RBAC, then search"
status: released
kind: security
repo: "https://github.com/V1ctorLima/vlima.in"
demo: "/log-pipeline/"
posts: []
ideas: []
order: 2
tags: [logging, data-pipeline, aws, siem]
---

## What it is

A reference for how security logs should travel, drawn as [an interactive map](/log-pipeline/). Every box is one part of the pipeline: where events are born, how they are collected (pushed by agents and webhooks, or pulled from S3 and vendor APIs), the stream and the queue that buffer them, the ETL that parses, normalizes to OCSF, cleans, filters and enriches them, the indexes and the data lake they land in, and the access control in front of every read.

The map fills the screen. Walk through it stage by stage and it zooms into each one; hover over or click a box to see what it does, the best practices, the classic mistake and what I have written about it on this blog. Follow a source to light up the path its logs take, choose a role to see which indexes it can read, or follow one console login from CloudTrail to the hand-off to detection.

It is the first of several maps. Detection engineering and triage come next, each with its own drawing, and the hand-off boxes at the end of this one are where they will connect.

## What it covers

- **Collection.** Push with agents and HTTP, pull from S3 with event notifications and from APIs with checkpoints.
- **Messaging.** A stream between collection and processing, a queue with a dead-letter queue, and replay.
- **ETL.** Parsing, normalization to one schema, cleanup and masking, filtering that routes instead of deleting, and enrichment from internal context.
- **Storage and access.** One index per domain with its own readers, a raw and a curated data lake, and RBAC down to the document and the field.
- **Federated search.** Querying the lake where it lies, with the same schema as the indexes.
- **Watchers.** Log contracts checked against live traffic, silent-source alerts and pipeline health.

## Status

Released as a first version, and meant to grow. Every box is tied to blog tags: when a post about enrichment or normalization comes out, it shows on its box by itself. It grows with new boxes, new sources and better practices as they come up. It is a reference design, not one company's setup; the AWS services are one common way to build each part.
