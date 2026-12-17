---
title: "From disclosed bug bounty reports to detections"
date: "2026-12-17"
updated: "2026-12-17"
slug: "bug-bounty-to-detections"
description: "Take publicly disclosed reports, write down what exploitation would look like in logs, and turn the patterns into detections."
status: idea
area: offense
order: 10
tags: [offensive-security, bug-bounty, detection]
---

## Why

Bug bounty sits on the attacker's side and detection on the defender's, and they rarely meet. Publicly disclosed reports describe real attack paths in detail. For each one, a defender can ask: if someone exploited this, which log would show it, and what rule would catch it?

## What I would build

1. Pick disclosed reports from [HackerOne Hacktivity](https://hackerone.com/hacktivity) by class: SSRF, IDOR, auth bypass, injection.
2. For each class, describe the exploitation in terms of web, cloud and identity logs.
3. Write and test detections for the patterns that repeat, and note the ones no common log would show.

## What I don't know yet

- How generic a detection can be before it is too noisy to run.
- Which classes leave almost no trace in standard logs.
