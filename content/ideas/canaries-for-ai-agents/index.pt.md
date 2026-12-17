---
title: "Canários para agentes de IA"
date: "2026-12-17"
updated: "2026-12-17"
slug: "canaries-for-ai-agents"
description: "Credenciais, documentos e ferramentas falsos colocados onde só um agente com comportamento errado tocaria, como alarme antecipado de um agente sequestrado."
status: idea
area: defense
order: 7
tags: [deception, agentic-triage, detection]
---

## Por quê

Deception funciona porque usuários legítimos nunca tocam na isca. Agentes deixam essa propriedade ainda mais forte: eles só veem o que colocamos no contexto e nas ferramentas deles. Uma credencial, um documento ou uma ferramenta de que nenhuma tarefa legítima precisa é um alarme quase perfeito para um agente que foi conduzido para onde não devia.

## O que eu construiria

1. Um conjunto pequeno de canários no formato de agente: um segredo falso no contexto buscado, uma ferramenta isca, um documento que nunca deveria ser lido.
2. Alertas ligados a qualquer uso deles, com as entradas recentes do agente anexadas.
3. Testes com payloads de prompt injection para ver quais canários disparam e quão cedo.

## O que ainda não sei

- Como manter os canários fora da busca normal sem torná-los fáceis de identificar.
- Se um canário disparado deveria parar o agente automaticamente.
