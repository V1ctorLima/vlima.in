---
title: "Benchmark: detecções escritas por LLMs e por pessoas"
date: "2026-12-17"
updated: "2026-12-17"
slug: "llm-vs-human-detections-benchmark"
description: "Um dataset fixo, um conjunto fixo de hipóteses e uma comparação justa entre regras escritas por modelos e por engenheiros de detecção."
status: idea
area: research
order: 11
tags: [research, detection-engineering, agentic-triage]
---

## Por quê

Todo mundo tem opinião sobre se modelos escrevem boas detecções. Poucos têm números. Um benchmark pequeno e público deixaria qualquer pessoa comparar rascunhos nos mesmos dados: a regra dispara no ataque, fica quieta em atividade benigna e resiste a evasões simples?

## O que eu construiria

1. Um dataset rotulado com atividade de ataque e benigna, e uma lista de hipóteses em linguagem natural.
2. Regras de vários modelos e de pessoas, todas pontuadas do mesmo jeito.
3. Pontuação de verdadeiros positivos, falsos positivos e resistência a evasão, com o harness aberto.

| Métrica | O que mede |
|---|---|
| Recall | Dispara nas variantes do ataque |
| Precisão | Fica quieta em atividade benigna |
| Resistência a evasão | Continua disparando depois de reescritas simples |
| Tempo de revisão | Minutos para uma pessoa aprovar ou corrigir |

## O que ainda não sei

- Como impedir que o benchmark vaze para os dados de treino dos modelos.
- Como recrutar pessoas suficientes para a comparação ser justa.
