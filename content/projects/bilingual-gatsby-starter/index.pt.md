---
title: "Starter bilíngue para Gatsby"
date: "2026-12-17"
updated: "2026-12-17"
slug: "bilingual-gatsby-starter"
description: "O esquema bilíngue deste site, extraído como starter: um arquivo Markdown por língua, um seletor de idioma, hreflang e checagens que mantêm as duas línguas em dia."
cover: "./cover.pt.svg"
coverAlt: "Duas páginas em pé, uma marcada EN em azul e outra PT em amarelo, com uma chave deslizante entre elas"
status: planned
kind: web
posts: []
ideas: []
order: 7
tags: [gatsby, i18n, open-source]
---

import overview from "./figure-1-overview.pt.svg"

## O que seria

A maioria dos plugins de i18n para Gatsby é mais pesada do que um site pessoal precisa. Este site resolve com um prefixo `/pt/`, uma convenção de nome de arquivo (`index.pt.md`), um arquivo pequeno de textos e uma checagem no build. Um starter deixaria qualquer pessoa que escreve em duas línguas começar dali, em vez de começar do zero.

<Figure src={overview} n={1} alt="Um Markdown em inglês e outro em português geram duas páginas com seletor de idioma; faltar um quebra o build" caption="Um arquivo por idioma, e um build que falha quando falta o par." />

## Status

Planejado. Não é segurança, só algo útil para devolver.
