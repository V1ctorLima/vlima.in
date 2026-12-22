---
title: "Finding duplicate alerts with MinHash and LSH"
date: "2025-06-29"
slug: "finding-duplicate-alerts-with-minhash"
description: "A deterministic, explainable way to collapse thousands of near-identical alerts into a handful of stories, with no LLM and no GPU."
tags: [detection-engineering, machine-learning, soc]
illustration: signal
cover: "./cover.svg"
coverAlt: "3,000 alert cards in a loose heap, then the same cards in 201 groups, 12 tall piles and 189 leftovers, then in 12 neat piles with a yellow card on top"
featuredImage: "./card.webp"
---

import pipeline from "./figure-1-pipeline.svg"
import error from "./figure-2-error.svg"
import queue from "./figure-3-queue.svg"

Most alert queues are not 3,000 problems. They are a dozen problems told 3,000 times, each with a different hostname, IP address or process ID. Before you put an agent, or a person, in front of that queue, it pays to group what is obviously the same. MinHash and locality-sensitive hashing (LSH) do that cheaply, deterministically and in a way you can explain to an auditor.

> [!NOTE]
> This post is not about embeddings or LLMs. Everything here is classic, deterministic hashing that runs on a laptop.

<Figure src={pipeline} n={1} alt="Pipeline: alert, normalise, shingle, MinHash, LSH, groups" caption="The whole method fits in six steps, and only the last one is something an analyst ever sees." />

## The problem: context gets lost between shifts

When the same story arrives as hundreds of alerts, three things go wrong. Analysts close the same thing again and again. The one alert in the batch that is actually different gets closed with the rest. And when the shift changes, the knowledge that "these are all the same thing" leaves with the person who figured it out.

What we want is a function that says: *these alerts describe the same thing*, fast enough to run on every alert as it arrives, and simple enough that anyone can check why two alerts were grouped.

## Jaccard similarity, and why we estimate it

Turn each alert into a set of short pieces of text, then compare sets. The Jaccard similarity of two sets is the size of what they share divided by the size of everything they contain:

```text
J(A, B) = |A ∩ B| / |A ∪ B|
```

Computing that exactly for every pair is fine for 100 alerts and hopeless for 100,000: the number of pairs grows with the square of the queue. MinHash replaces each set with a short signature (128 integers is the common default) whose agreement rate *estimates* the Jaccard similarity. LSH then splits the signature into bands and puts alerts into buckets, so you only compare alerts that already share a bucket.

MinHash has history: it was first used at AltaVista to find near-duplicate web pages. Alert text is a much easier problem than the web.

## Step 1: normalise before you hash

This is the step most write-ups skip, and it matters more than any parameter. Two alerts about the same encoded PowerShell command differ in the host, the user, the process ID and the base64 blob. To a set comparison those look like real differences.

```python title="normalise.py"
import re

NORMALISERS = [
    (re.compile(r"\b\d{1,3}(?:\.\d{1,3}){3}\b"), "<ip>"),
    (re.compile(r"\b0x[0-9a-f]+\b", re.I), "<hex>"),
    (re.compile(r"\b[0-9a-f]{5,}\b", re.I), "<id>"),
    (re.compile(r"\b\d+\b"), "<n>"),
]

def normalise(text: str) -> str:
    text = text.lower()
    for pattern, token in NORMALISERS:
        text = pattern.sub(token, text)
    return text
```

Keep the original values. Normalising is for grouping; the analyst still needs to see which hosts and users are in the group.

## Step 2: shingle and sign

A shingle is a short run of consecutive words. Word pairs work well for alert text: they keep some order ("failed MFA" is not "MFA failed") without making every alert unique.

```python title="signature.py"
from datasketch import MinHash

def shingles(text: str, k: int = 2) -> set[str]:
    tokens = text.split()
    return {" ".join(tokens[i:i + k]) for i in range(len(tokens) - k + 1)}

def signature(text: str, num_perm: int = 128) -> MinHash:
    m = MinHash(num_perm=num_perm, seed=1)
    for s in shingles(normalise(text)):
        m.update(s.encode())
    return m
```

How long should the signature be? I measured the estimation error against the exact Jaccard value on 400 pairs of alerts:

<Figure src={error} n={2} alt="Line chart: estimate error falls as num_perm grows" caption="Mean error drops from about 0.04 at 16 permutations to about 0.01 at 256. At 128, nine pairs in ten are within 0.06 of the true value." />

For grouping, an error of a few hundredths does not change any decision, so 128 is a sensible default. Go to 256 only if you set a tight threshold.

## Step 3: bucket with LSH and group

```python title="group.py"
from datasketch import MinHashLSH

lsh = MinHashLSH(threshold=0.5, num_perm=128)
parent = {}

def find(x):
    while parent.setdefault(x, x) != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x

for alert_id, text in incoming_alerts():
    sig = signature(text)
    for other in lsh.query(sig):          # only alerts in a shared bucket
        parent[find(alert_id)] = find(other)
    lsh.insert(alert_id, sig)
```

Each new alert is either joined to an existing group or starts a new one, in roughly constant time. Union-find keeps the groups consistent when an alert bridges two of them.

## What it does to a queue

To show the effect without using any real data, I generated a synthetic queue of 3,000 alerts from 12 attack stories: encoded PowerShell, impossible travel, MFA fatigue, public S3 buckets, LSASS access and so on, each with random hosts, users, IPs and IDs. The experiment is in the blog's repository (`scripts/figures/minhash_experiment.py`), so the numbers below are reproducible.

<Figure src={queue} n={3} alt="Bar chart: 3,000 alerts become 201 groups, or 12 with normalising" caption="Without normalising, MinHash finds 201 groups. With it, the queue collapses to the 12 stories it really contains." />

Two results matter. Normalising is what turns "fewer alerts" into "the right groups". And in both runs no group mixed two stories, which is the property you need before you let grouping change what analysts see.

Real queues are messier than a synthetic one, so treat 3,000 to 12 as the shape of the effect, not a promise.

## Where this fits

- **Before an agent.** An agentic triage step is the expensive part of the pipeline. Investigating one representative per group, then applying the verdict to the group with a sampled check, cuts cost and makes verdicts consistent.
- **Across shifts.** A group ID is a handle you can write a note against, so the next shift inherits the context.
- **As a detection signal.** A group that suddenly grows, or a new group that appears for a rule that was quiet, is often more interesting than any single alert in it.

## Limits

- MinHash compares *words*, not *meaning*. Two alerts that describe the same activity in different vocabulary will not group. That is where embeddings earn their cost.
- The normalisers encode your judgement. Replacing a username with `<user>` means "same behaviour by different users is the same story", which is not always true. Decide per rule.
- Pick the threshold with labelled pairs from your own queue, not from a blog post.

The appeal is that every grouping decision can be explained in one sentence: *these alerts share most of their normalised word pairs*. In a SOC that is about to hand more decisions to agents, cheap and explainable is a good place to start.
