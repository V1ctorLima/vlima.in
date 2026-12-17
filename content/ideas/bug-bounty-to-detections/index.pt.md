---
title: "De relatórios públicos de bug bounty a detecções"
date: "2026-12-17"
updated: "2026-12-17"
slug: "bug-bounty-to-detections"
description: "Pegar relatórios divulgados publicamente, descrever como a exploração apareceria nos logs e transformar os padrões em detecções."
status: idea
area: offense
order: 10
tags: [offensive-security, bug-bounty, detection]
---

## Por quê

Bug bounty fica do lado de quem ataca e detecção do lado de quem defende, e os dois raramente se encontram. Relatórios divulgados publicamente descrevem caminhos de ataque reais em detalhe. Para cada um, quem defende pode perguntar: se alguém explorasse isso, qual log mostraria, e qual regra pegaria?

## O que eu construiria

1. Escolher relatórios divulgados no [HackerOne Hacktivity](https://hackerone.com/hacktivity) por classe: SSRF, IDOR, bypass de autenticação, injeção.
2. Para cada classe, descrever a exploração em termos de logs web, de nuvem e de identidade.
3. Escrever e testar detecções para os padrões que se repetem, e anotar os que nenhum log comum mostraria.

## O que ainda não sei

- O quão genérica uma detecção pode ser antes de ficar ruidosa demais para rodar.
- Quais classes quase não deixam rastro em logs comuns.
