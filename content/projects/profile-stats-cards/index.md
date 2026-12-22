---
title: "Profile stats cards"
date: "2026-12-17"
updated: "2026-12-17"
slug: "profile-stats-cards"
description: "Small cards that show public HackerOne and GitHub numbers on a static site, fetched at build time with a snapshot fallback, so the page never breaks."
cover: "./cover.svg"
coverAlt: "A white machine feeds two standing cards, one with bars and one with a grid of squares, with a drawer of saved cards below"
status: planned
kind: web
posts: []
ideas: [bug-bounty-to-detections]
order: 9
tags: [hackerone, github, open-source]
---

import overview from "./figure-1-overview.svg"

## What it would be

The About page here shows public HackerOne and GitHub stats. They are fetched when the site builds and fall back to a saved snapshot when the API is down, so a build never fails because of them. Pulled out as a component, it would give other researchers the same thing without a runtime API call or a third-party badge service.

<Figure src={overview} n={1} alt="Build reads the HackerOne and GitHub APIs, or a snapshot if they fail, and renders two stat cards" caption="The numbers are read at build time, with a saved copy for the day an API is down." />

## Status

Planned.
