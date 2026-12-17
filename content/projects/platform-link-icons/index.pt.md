---
title: "Ícones de plataforma em links Markdown"
date: "2026-12-17"
updated: "2026-12-17"
slug: "platform-link-icons"
description: "Um plugin pequeno de remark/MDX que marca cada link externo com o ícone da plataforma (GitHub, arXiv, MITRE, HackerOne...) e uma seta."
cover: "./cover.pt.svg"
coverAlt: "Três links, primeiro simples, depois com ícones do GitHub, arXiv e MITRE e uma seta"
status: planned
kind: tooling
posts: []
ideas: []
order: 8
tags: [mdx, remark, open-source]
---

## O que seria

Este site já faz isso: links para o GitHub mostram o símbolo do GitHub, artigos mostram um ícone de papel e tudo que é externo ganha uma setinha. Empacotado como plugin, com a lista de plataformas como dados, funcionaria em qualquer site com MDX ou remark.

## Status

Planejado. A lógica e os testes já estão neste repositório, em `src/utils/platforms.js`.
