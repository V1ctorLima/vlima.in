---
title: "Detection as code from scratch, part 1: the pipeline"
date: "2026-12-14"
slug: "detection-as-code-from-scratch"
description: "Rules in git, tests in CI, deployment by merge: a minimal detection-as-code setup you can build in a week, and why agents make it urgent."
tags: [detection-as-code, detection-engineering, architecture]
illustration: grid
cover: "./cover.svg"
coverAlt: "Rule cards on a conveyor belt pass under a yellow stamp and three white gates, reach a server cabinet, and a gauge sends them back to the start"
featuredImage: "./card.webp"
---

import pipeline from "./figure-1-pipeline.svg"

Detection as code means treating detections the way we treat software: written in files, kept in version control, reviewed, tested automatically and deployed by a pipeline instead of by hand in a console. None of that is new. What is new is the pressure: when an agent investigates every alert your rules produce, a bad rule no longer costs one analyst ten minutes. It costs a confident, wrong verdict at machine speed.

This first part is the minimal pipeline. Part 2 goes deep on testing with attack simulation.

<Figure src={pipeline} n={1} alt="Pipeline: rule, pull request, lint, test, convert, deploy, monitor, back to a pull request" caption="A rule takes the same path code does. The loop at the bottom is what turns tuning into reviewed changes instead of console edits." />

## The repository

Start with one repository and a boring layout. Boring is good: anyone on the team should find a rule in seconds.

```text title="detections/"
detections/
├── rules/
│   ├── identity/
│   │   └── mfa_fatigue.yml
│   └── endpoint/
│       └── encoded_powershell.yml
├── tests/
│   ├── identity/mfa_fatigue/
│   │   ├── true_positive.jsonl
│   │   └── false_positive.jsonl
│   └── endpoint/encoded_powershell/
├── schema/rule.schema.json
└── tools/
    ├── lint.py
    ├── test.py
    └── deploy.py
```

## The rule format

Use [Sigma](https://github.com/SigmaHQ/sigma) if your SIEM has a good backend for it; otherwise a small YAML format of your own that wraps native queries is fine. Either way, a rule carries more than its query. It carries the intent that people and agents need later.

```yaml title="rules/identity/mfa_fatigue.yml"
id: 3c1e9a52-6b0f-4d1e-9a6f-0f6f3f0c2b11
title: MFA fatigue - many push denials for one user
status: stable
severity: high
owner: detection-engineering
attack: [T1621]
query: |
  auth_logs
  | where event == "mfa_push" and result == "denied"
  | summarize denials = count() by user, bin(time, 10m)
  | where denials >= 5
intent: >
  An attacker with a valid password is spamming push requests until the user
  accepts one. Benign when a user's device is misconfigured and retries.
triage:
  - Did any push get approved after the denials?
  - Is the source IP new for this user?
  - Did the user report it?
```

The `intent` and `triage` fields are what make the rule usable by a [triage agent](/blog/anatomy-of-an-agentic-triage-pipeline/). They also make it usable by the analyst on call at 3 a.m.

## CI: three gates

**Lint.** Validate every rule against the schema: required fields, valid ATT&CK IDs, an owner, a severity from the allowed list, no duplicate IDs. This catches most mistakes and runs in seconds.

**Test.** Every rule has at least one true-positive and one false-positive fixture: a few lines of log that should and should not match. The test runner executes the query against the fixtures, in a local engine or a test workspace, and fails the build when expectations break.

```python title="tools/test.py"
def test_rule(rule, engine):
    for case, should_match in [("true_positive", True), ("false_positive", False)]:
        events = load_fixture(rule, case)
        hits = engine.run(rule.query, events)
        assert bool(hits) == should_match, f"{rule.id}: {case} expected match={should_match}"
```

**Convert.** If you write Sigma, convert to your SIEM's query language in CI and fail on conversion errors. Store the converted query as a build artifact so reviewers can see exactly what will run.

## Deploy by merge

Merging to `main` deploys. A small script calls the SIEM's API, creates or updates each rule by its stable `id`, and disables rules whose files were deleted. Nobody edits a production rule in the console, and if they must during an incident, the next step is a pull request that makes git match reality again.

> [!TIP]
> Make the console read-only for detections once the pipeline works. Drift between git and production is the most common way detection as code quietly stops being true.

## Monitor and loop back

After deployment, track three numbers per rule: how often it fires, what share of its alerts end up as real findings, and whether its data source is still arriving. A rule whose volume jumps or whose precision falls gets a tuning pull request, with a new false-positive fixture that captures why.

That loop, from production signal back to a reviewed change with a test, is the real payoff. It is also exactly where the corrections from analysts reviewing agent verdicts should flow.

## A week-one plan

1. Export your existing rules into files, even if they are messy.
2. Add the schema and the linter; fix what it finds.
3. Write fixtures for your ten noisiest and ten most important rules.
4. Wire CI to run lint and tests on every pull request.
5. Add deploy-by-merge for one rule category, then expand.

Part 2 replaces hand-written fixtures with attack simulation, so the tests prove that a rule fires on the real technique and not just on a log line someone typed.
