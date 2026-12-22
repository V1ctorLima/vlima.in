---
title: "Starter de detection as code"
date: "2026-12-17"
updated: "2026-12-17"
slug: "detection-as-code-starter"
description: "Um repositório modelo com regras Sigma, logs de exemplo, testes unitários e um pipeline de CI, para um time começar com detection as code numa tarde."
cover: "./cover.pt.svg"
coverAlt: "Uma caixa aberta com cartões de regras, cartões de testes e ferramentas, e uma seta para uma esteira com um portal de checagem"
status: planned
kind: security
posts: [detection-as-code-from-scratch, detection-engineering-in-the-age-of-agents]
ideas: [detection-coverage-in-ci]
order: 5
tags: [detection-as-code, detection-engineering, ci]
---

import overview from "./figure-1-overview.pt.svg"

## O que seria

O pipeline da série de detection as code como um repositório que você pode copiar: regras em Sigma, uma pasta de exemplos de verdadeiro positivo e falso positivo para cada regra, testes que rodam esses exemplos no CI e um deploy que só roda no merge.

<Figure src={overview} n={1} alt="Esboço da árvore do repositório starter e das checagens que uma regra passa no pull request" caption="O que você teria no primeiro dia: as pastas e as checagens." />

## O que precisa antes

As próximas partes da série, para o starter e os textos baterem, e um relatório de cobertura por técnica do ATT&CK, que é a [ideia de cobertura de detecção no CI](/pt/ideas/detection-coverage-in-ci/).

## Status

Planejado.
