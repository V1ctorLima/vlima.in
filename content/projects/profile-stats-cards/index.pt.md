---
title: "Cards de estatísticas de perfil"
date: "2026-12-17"
updated: "2026-12-17"
slug: "profile-stats-cards"
description: "Cards pequenos que mostram números públicos do HackerOne e do GitHub num site estático, buscados no build com um snapshot de reserva, para a página nunca quebrar."
cover: "./cover.pt.svg"
coverAlt: "Uma máquina branca alimenta dois cartões em pé, um com barras e outro com uma grade de quadrados, com uma gaveta de cartões guardados abaixo"
status: planned
kind: web
posts: []
ideas: [bug-bounty-to-detections]
order: 9
tags: [hackerone, github, open-source]
---

import overview from "./figure-1-overview.pt.svg"

## O que seria

A página Sobre daqui mostra estatísticas públicas do HackerOne e do GitHub. Elas são buscadas quando o site é gerado e caem para um snapshot salvo quando a API está fora, então um build nunca falha por causa delas. Extraído como componente, daria a outros pesquisadores a mesma coisa sem chamada de API em tempo de execução nem serviço de badge de terceiros.

<Figure src={overview} n={1} alt="O build lê as APIs do HackerOne e do GitHub, ou um snapshot se falharem, e gera dois cards de estatísticas" caption="Os números são lidos no build, com uma cópia guardada para o dia em que uma API cair." />

## Status

Planejado.
