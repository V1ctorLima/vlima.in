---
title: "Mapeando ataques contra e com agentes de LLM"
date: "2026-12-17"
updated: "2026-12-17"
slug: "mapping-attacks-on-llm-agents"
description: "Atacantes agora miram os agentes que colocamos em produção e usam modelos nas próprias operações. O que seria preciso para ver os dois nos nossos logs?"
status: idea
area: research
order: 3
tags: [research, agentic-triage, detection]
---

## Por quê

Há dois tipos novos de ataque na fila. Alguns miram os agentes que colocamos em produção: prompt injection por um ticket ou um e-mail, uma chamada de ferramenta que ele não deveria fazer, dados que ele não deveria devolver. Outros usam modelos do lado do atacante, para escrever phishing, scripts ou fazer reconhecimento mais rápido. Os dois deixam rastros, mas nem sempre nos logs que já coletamos.

## O que eu faria

- Reunir casos públicos de cada tipo e mapeá-los no [MITRE ATLAS](https://atlas.mitre.org/) e no [ATT&CK](https://attack.mitre.org/).
- Para cada caso, fazer uma pergunta: **qual log teria mostrado isso?** Logs de chamadas de ferramenta do agente, logs do gateway de modelos, os logs de sempre de endpoint e identidade.
- Escrever as detecções que a resposta sugerir, e anotar os casos em que nenhum log que temos hoje ajudaria.

## O que ainda não sei

- Quantos casos reais e bem documentados existem, em vez de demonstrações.
- Como é um log de auditoria mínimo e útil para um agente, e quem deveria ser dono dele.
