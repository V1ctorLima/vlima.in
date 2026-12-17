---
title: "Detection coverage you can prove"
date: "2026-12-17"
updated: "2026-12-17"
slug: "detection-coverage-in-ci"
description: "An ATT&CK coverage map built from emulation results in CI, not from tags someone typed on a rule."
status: idea
area: purple
order: 6
tags: [purple-team, detection-as-code, mitre-attack]
---

## Why

Most coverage maps colour a technique green because a rule is tagged with it. That says what someone intended, not what fires. If every technique on the map had to pass an emulation test in CI, the map would mean something.

## What I would build

1. Pair each rule's [ATT&CK](https://attack.mitre.org/) technique with at least one emulation that should trigger it.
2. Run the emulations against a test workspace in CI and record pass or fail per technique.
3. Generate the coverage map from those results, with a date on every cell.
4. Fail the build when a technique that used to pass stops passing.

## What I don't know yet

- How to keep emulation in CI fast enough to run on every pull request.
- Whether to count partial coverage, and how to show it honestly.
