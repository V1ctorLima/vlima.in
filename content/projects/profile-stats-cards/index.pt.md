---
title: "Cards de estatísticas de perfil"
date: "2026-12-17"
updated: "2026-12-17"
slug: "profile-stats-cards"
description: "Cards pequenos que mostram números públicos do HackerOne e do GitHub num site estático, buscados no build com um snapshot de reserva, para a página nunca quebrar."
cover: "./cover.pt.svg"
coverAlt: "O build lê as APIs do HackerOne e do GitHub, ou um snapshot se falharem, e gera dois cards de estatísticas"
status: planned
kind: web
posts: []
ideas: [bug-bounty-to-detections]
order: 9
tags: [hackerone, github, open-source]
---

## O que seria

A página Sobre daqui mostra estatísticas públicas do HackerOne e do GitHub. Elas são buscadas quando o site é gerado e caem para um snapshot salvo quando a API está fora, então um build nunca falha por causa delas. Extraído como componente, daria a outros pesquisadores a mesma coisa sem chamada de API em tempo de execução nem serviço de badge de terceiros.

## Status

Planejado.
