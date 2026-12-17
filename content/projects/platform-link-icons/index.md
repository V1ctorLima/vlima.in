---
title: "Platform icons for Markdown links"
date: "2026-12-17"
updated: "2026-12-17"
slug: "platform-link-icons"
description: "A small remark/MDX plugin that marks each external link with the icon of its platform (GitHub, arXiv, MITRE, HackerOne...) and an arrow."
cover: "./cover.svg"
coverAlt: "Three links rendered plain, then with GitHub, arXiv and MITRE icons and an arrow"
status: planned
kind: tooling
posts: []
ideas: []
order: 8
tags: [mdx, remark, open-source]
---

## What it would be

This site already does it: links to GitHub show the GitHub mark, papers show a paper icon, and everything external gets a small arrow. Packaged as a plugin, with the list of platforms as data, it would work on any MDX or remark site.

## Status

Planned. The logic and its tests already live in this repository, in `src/utils/platforms.js`.
