---
title: "Laboratório de SOC agêntico"
date: "2026-12-17"
updated: "2026-12-17"
slug: "agentic-soc-lab"
description: "Um laboratório que sobe com um comando: um pipeline de logs, algumas detecções, um agente de triagem com ferramentas só de leitura e um harness que repete ataques contra ele."
cover: "./cover.pt.svg"
coverAlt: "Uma placa com uma bandeja de logs, uma máquina, uma luminária azul e um carimbo amarelo, ligada a um único botão azul"
status: planned
kind: security
posts: [anatomy-of-an-agentic-triage-pipeline, new-roles-for-the-agentic-soc]
ideas: [open-source-agentic-soc, purple-team-harness]
order: 6
tags: [agentic-triage, purple-team, lab]
---

import overview from "./figure-1-overview.pt.svg"

## O que seria

O menor ambiente onde as ideias dos posts sobre SOC agêntico podem ser testadas de verdade: os alertas chegam, um agente investiga com ferramentas só de leitura, uma pessoa aceita ou rejeita o veredito, e todo passo fica registrado. Um harness de purple team repete ataques conhecidos para medir o que o agente pega e onde ele erra.

<Figure src={overview} n={1} alt="Ciclo do laboratório do harness a logs, detecções, agente e analista, com um placar dos vereditos do agente" caption="O ciclo que o laboratório rodaria, de um ataque reproduzido a um veredito avaliado." />

## Status

Planejado. Ele nasce de duas ideias, linkadas abaixo, e vai ser o lugar onde elas são testadas.
