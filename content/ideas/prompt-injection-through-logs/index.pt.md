---
title: "Prompt injection pelos logs"
date: "2026-12-17"
updated: "2026-12-17"
slug: "prompt-injection-through-logs"
description: "Um agente de triagem lê texto controlado pelo atacante o dia inteiro: user agents, nomes de arquivo, assuntos de e-mail. Até onde um atacante consegue conduzi-lo a partir daí?"
status: idea
area: offense
order: 5
tags: [offensive-security, agentic-triage, prompt-injection]
---

## Por quê

Todo campo que um atacante consegue escrever acaba na frente do agente que faz a triagem do alerta: uma string de user agent, a linha de comando de um processo, um nome de arquivo, o assunto de um e-mail de phishing. Isso transforma a fila de alertas numa superfície de injeção. Quero medir isso do lado de quem ataca antes que alguém faça de verdade.

## O que eu construiria

1. Uma bancada de testes: um agente de triagem com ferramentas realistas e alertas cujos campos controlados pelo atacante carregam payloads.
2. Um catálogo de payloads por objetivo: fechar este alerta, baixar a severidade, chamar uma ferramenta que não devia, vazar contexto.
3. Medir quais defesas ajudam de verdade: citar os campos, canais separados para dado não confiável, validação de saída, permissões de ferramentas.
4. Escrever o resultado como ataques e como detecções para as tentativas.

## O que ainda não sei

- Como comparar resultados entre modelos sem a bancada ficar velha em um mês.
- Onde entra divulgação responsável quando a fraqueza é um padrão, não um produto.
