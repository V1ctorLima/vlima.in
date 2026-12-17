---
title: "Um agente que transforma threat intel em caçadas"
date: "2026-12-17"
updated: "2026-12-17"
slug: "threat-intel-to-hunts-agent"
description: "Toda manhã, ler os relatórios novos, extrair os comportamentos e propor caçadas com consultas para os meus dados. Eu escolho quais rodar."
status: idea
area: defense
order: 12
tags: [threat-hunting, agentic-triage, threat-intel]
---

## Por quê

Ler relatórios de ameaças é valioso e lento. A maior parte do trabalho é mecânica: extrair os comportamentos, mapeá-los em técnicas, checar se os meus dados conseguiriam vê-los e rascunhar uma consulta. É um bom trabalho para um agente, desde que uma pessoa decida o que vale caçar.

## O que eu construiria

1. Um resumo diário de algumas fontes confiáveis, sem duplicatas.
2. Para cada relatório, os comportamentos mapeados no [ATT&CK](https://attack.mitre.org/), e se as minhas fontes de log os cobrem.
3. Rascunhos de consultas de caçada com o raciocínio anexado, ordenados por relevância para o meu ambiente.
4. Um jeito simples de aceitar, rejeitar ou transformar uma caçada em detecção, para o agente aprender o que me importa.

## O que ainda não sei

- Como julgar a qualidade das fontes automaticamente.
- Como manter o resumo curto o bastante para eu realmente ler.
