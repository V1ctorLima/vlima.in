---
title: "Detection-as-code starter"
date: "2026-12-17"
updated: "2026-12-17"
slug: "detection-as-code-starter"
description: "A template repository with Sigma rules, sample logs, unit tests and a CI pipeline, so a team can start detection as code in an afternoon."
cover: "./cover.svg"
coverAlt: "Mock-up of the starter repository tree and the pull request checks a rule passes"
status: planned
kind: security
posts: [detection-as-code-from-scratch, detection-engineering-in-the-age-of-agents]
ideas: [detection-coverage-in-ci]
order: 5
tags: [detection-as-code, detection-engineering, ci]
---

## What it would be

The pipeline from the detection-as-code series as a repository you can fork: rules in Sigma, a folder of true-positive and false-positive samples for each rule, tests that run them in CI, and a deploy step that only runs on merge.

## What it needs first

The later parts of the series, so the starter and the writing agree, and a coverage report per ATT&CK technique, which is the [detection coverage in CI idea](/ideas/detection-coverage-in-ci/).

## Status

Planned.
