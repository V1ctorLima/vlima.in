---
title: "Um harness de purple team para o SOC inteiro"
date: "2026-12-17"
updated: "2026-12-17"
slug: "purple-team-harness"
description: "Rodar técnicas reais de ataque num laboratório e pontuar o caminho completo: a regra disparou, o agente investigou, o veredito estava certo?"
status: idea
area: purple
order: 4
tags: [purple-team, detection-engineering, agentic-triage]
---

## Por quê

Testes de detecção normalmente param em "a regra casou com uma linha de log". O que importa é a cadeia inteira: a telemetria chega, a regra dispara, o roteador encaminha, o agente investiga e uma pessoa recebe o veredito certo. Cada elo pode quebrar sozinho, e a maioria dos times só descobre durante um incidente.

## O que eu construiria

1. Emular técnicas com [Atomic Red Team](https://github.com/redcanaryco/atomic-red-team) ou [Caldera](https://github.com/mitre/caldera) num laboratório pequeno, de forma agendada.
2. Marcar cada execução de emulação e segui-la pelo SIEM, pelo agente de triagem e pelo veredito.
3. Pontuar cada técnica em quatro pontos de controle: registrada, detectada, investigada, julgada corretamente.
4. Publicar o placar e o setup do laboratório para outras pessoas rodarem.

| Ponto de controle | Pergunta | Falha quando |
|---|---|---|
| Registrada | A telemetria chegou? | Falta de sensor, erro de parsing |
| Detectada | Alguma regra disparou? | Lacuna de cobertura, limite ruim |
| Investigada | O agente pegou o caso? | O roteador descartou, limite de passos |
| Julgada | O veredito estava certo? | Falta de contexto, saída de ferramenta errada |

## O que ainda não sei

- Quão pequeno o laboratório pode ser e ainda gerar telemetria realista.
- Como pontuar técnicas que só estão parcialmente cobertas.
