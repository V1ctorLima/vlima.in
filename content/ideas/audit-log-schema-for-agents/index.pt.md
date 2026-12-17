---
title: "Um schema de log de auditoria para agentes"
date: "2026-12-17"
updated: "2026-12-17"
slug: "audit-log-schema-for-agents"
description: "Um schema pequeno e aberto para o que um agente fez: entradas, chamadas de ferramenta, saídas e aprovações, para monitorar agentes como qualquer outro sistema."
status: idea
area: defense
order: 9
tags: [agentic-triage, logging, detection]
---

## Por quê

Ninguém colocaria um serviço em produção sem logs, mas a maioria dos agentes registra, no máximo, a transcrição de um chat. Para detectar um agente sendo mal usado, ou só para revisar o trabalho dele, precisamos de registros estruturados: o que pediram para ele, o que ele leu, quais ferramentas chamou com quais argumentos e quem aprovou o resultado.

## O que eu construiria

1. Um schema mínimo, próximo de padrões de log que já existem, com exemplos.
2. Loggers de referência para dois ou três frameworks de agentes comuns.
3. Um primeiro conjunto de detecções escritas em cima dele: sequências estranhas de ferramentas, entrada não confiável seguida de uma chamada sensível, aprovações puladas.

## O que ainda não sei

- Quanto da entrada do modelo guardar sem registrar segredos ou dados pessoais.
- Se isso cabe num padrão existente em vez de um novo.
